from datetime import date, datetime, time
from typing import Optional

from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True, min_length=3, max_length=50)
    password_hash: str = Field(min_length=1, max_length=255)
    created_at: datetime = Field(default_factory=datetime.utcnow, nullable=False)


class Event(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: Optional[int] = Field(default=None, index=True, foreign_key="user.id")
    title: str = Field(index=True, min_length=1, max_length=120)
    priority: str = Field(default="normal", max_length=20)
    start_date: date
    start_time: time
    end_date: date
    end_time: time
    location: str = Field(default="", max_length=120)
    notes: str = Field(default="", max_length=2000)
