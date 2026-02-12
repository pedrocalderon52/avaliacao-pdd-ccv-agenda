from typing import Optional

from fastapi import Depends, FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session

from . import crud
from .database import create_db_and_tables, get_session
from .schemas import EventCreate, EventRead, EventUpdate


app = FastAPI(title="Agenda API", version="1.0.0")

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


@app.post("/events", response_model=EventRead, status_code=201)
def create_event(event_in: EventCreate, session: Session = Depends(get_session)) -> EventRead:
    return crud.create_event(session, event_in)


@app.get("/events", response_model=list[EventRead])
def list_events(priority: Optional[str] = None, session: Session = Depends(get_session)) -> list[EventRead]:
    return crud.list_events(session, priority)


@app.get("/events/{event_id}", response_model=EventRead)
def get_event(event_id: int, session: Session = Depends(get_session)) -> EventRead:
    return crud.get_event_or_404(session, event_id)


@app.put("/events/{event_id}", response_model=EventRead)
def update_event(event_id: int, event_in: EventUpdate, session: Session = Depends(get_session)) -> EventRead:
    event = crud.get_event_or_404(session, event_id)
    return crud.update_event(session, event, event_in)


@app.delete("/events/{event_id}", status_code=204)
def delete_event(event_id: int, session: Session = Depends(get_session)) -> Response:
    event = crud.get_event_or_404(session, event_id)
    crud.delete_event(session, event)
    return Response(status_code=204)
