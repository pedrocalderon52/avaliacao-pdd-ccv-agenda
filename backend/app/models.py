from datetime import date, time
from typing import Optional

from sqlmodel import Field, SQLModel


class Event(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(index=True, min_length=1, max_length=120)
    priority: str = Field(default="normal", max_length=20)
    start_date: date
    start_time: time
    end_date: date
    end_time: time
    location: str = Field(default="", max_length=120)
    notes: str = Field(default="", max_length=2000)
