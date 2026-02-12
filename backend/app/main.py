from typing import Optional

import jwt
from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlmodel import Session
from sqlmodel import select

from . import crud
from .database import create_db_and_tables, get_session
from .models import User
from .schemas import EventCreate, EventRead, EventUpdate, TokenResponse, UserLogin, UserRead, UserRegister
from .security import create_access_token, decode_access_token


app = FastAPI(title="Agenda API", version="1.0.0")
bearer_scheme = HTTPBearer()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    create_db_and_tables()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    session: Session = Depends(get_session),
) -> User:
    token = credentials.credentials
    try:
        payload = decode_access_token(token)
        username = payload.get("sub")
        if not username:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="invalid token")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="invalid token")

    user = session.exec(select(User).where(User.username == username)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="user not found")
    return user


@app.post("/auth/register", response_model=UserRead, status_code=201)
def register(user_in: UserRegister, session: Session = Depends(get_session)) -> UserRead:
    return crud.create_user(session, user_in)


@app.post("/auth/login", response_model=TokenResponse)
def login(user_in: UserLogin, session: Session = Depends(get_session)) -> TokenResponse:
    user = crud.authenticate_user(session, user_in.username, user_in.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="invalid credentials")
    token = create_access_token(user.username)
    return TokenResponse(access_token=token, user=UserRead(id=user.id, username=user.username))


@app.get("/auth/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)) -> UserRead:
    return UserRead(id=current_user.id, username=current_user.username)


@app.post("/events", response_model=EventRead, status_code=201)
def create_event(
    event_in: EventCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> EventRead:
    return crud.create_event(session, current_user, event_in)


@app.get("/events", response_model=list[EventRead])
def list_events(
    priority: Optional[str] = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> list[EventRead]:
    return crud.list_events(session, current_user, priority)


@app.get("/events/{event_id}", response_model=EventRead)
def get_event(
    event_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> EventRead:
    return crud.get_event_or_404(session, current_user, event_id)


@app.put("/events/{event_id}", response_model=EventRead)
def update_event(
    event_id: int,
    event_in: EventUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> EventRead:
    event = crud.get_event_or_404(session, current_user, event_id)
    return crud.update_event(session, event, event_in)


@app.delete("/events/{event_id}", status_code=204)
def delete_event(
    event_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> Response:
    event = crud.get_event_or_404(session, current_user, event_id)
    crud.delete_event(session, event)
    return Response(status_code=204)
