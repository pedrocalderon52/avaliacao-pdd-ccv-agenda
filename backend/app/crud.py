from datetime import datetime
from typing import Optional

from fastapi import HTTPException
from sqlmodel import Session, select

from .models import Event
from .schemas import EventCreate, EventUpdate


def _validate_event_window(event: Event) -> None:
    start_dt = datetime.combine(event.start_date, event.start_time)
    end_dt = datetime.combine(event.end_date, event.end_time)
    if end_dt < start_dt:
        raise HTTPException(status_code=400, detail="end datetime must be greater than or equal to start datetime")


def create_event(session: Session, event_in: EventCreate) -> Event:
    event = Event.model_validate(event_in)
    session.add(event)
    session.commit()
    session.refresh(event)
    return event


def list_events(session: Session, priority: Optional[str] = None) -> list[Event]:
    query = select(Event)
    if priority:
        query = query.where(Event.priority == priority)

    events = session.exec(query).all()
    return sorted(
        events,
        key=lambda event: datetime.combine(event.start_date, event.start_time),
    )


def get_event_or_404(session: Session, event_id: int) -> Event:
    event = session.get(Event, event_id)
    if not event:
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
