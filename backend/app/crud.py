from datetime import datetime
from typing import Optional

from fastapi import HTTPException
from sqlmodel import Session, select

from .models import Event, User
from .schemas import EventCreate, EventUpdate, UserRegister
from .security import hash_password, verify_password


def _validate_event_window(event: Event) -> None:
    start_dt = datetime.combine(event.start_date, event.start_time)
    end_dt = datetime.combine(event.end_date, event.end_time)
    if end_dt < start_dt:
        raise HTTPException(status_code=400, detail="end datetime must be greater than or equal to start datetime")


def create_user(session: Session, user_in: UserRegister) -> User:
    username = user_in.username.strip().lower()
    existing_user = session.exec(select(User).where(User.username == username)).first()
    if existing_user:
        raise HTTPException(status_code=409, detail="username already exists")

    user = User(username=username, password_hash=hash_password(user_in.password))
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


def authenticate_user(session: Session, username: str, password: str) -> Optional[User]:
    normalized_username = username.strip().lower()
    user = session.exec(select(User).where(User.username == normalized_username)).first()
    if not user:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user


def create_event(session: Session, user: User, event_in: EventCreate) -> Event:
    event = Event.model_validate(event_in)
    event.user_id = user.id
    session.add(event)
    session.commit()
    session.refresh(event)
    return event


def list_events(session: Session, user: User, priority: Optional[str] = None) -> list[Event]:
    query = select(Event).where(Event.user_id == user.id)
    if priority:
        query = query.where(Event.priority == priority)

    events = session.exec(query).all()
    return sorted(
        events,
        key=lambda event: datetime.combine(event.start_date, event.start_time),
    )


def get_event_or_404(session: Session, user: User, event_id: int) -> Event:
    event = session.get(Event, event_id)
    if not event or event.user_id != user.id:
        raise HTTPException(status_code=404, detail="event not found")
    return event


def update_event(session: Session, event: Event, event_in: EventUpdate) -> Event:
    data = event_in.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(event, key, value)

    _validate_event_window(event)
    session.add(event)
    session.commit()
    session.refresh(event)
    return event


def delete_event(session: Session, event: Event) -> None:
    session.delete(event)
    session.commit()
