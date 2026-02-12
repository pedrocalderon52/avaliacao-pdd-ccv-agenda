from datetime import date, datetime, time
from typing import Optional

from pydantic import BaseModel, Field, field_validator, model_validator


PRIORITY_VALUES = {"low", "normal", "high", "critical"}


class UserRegister(BaseModel):
    username: str = Field(min_length=3, max_length=50, pattern=r"^[a-zA-Z0-9_.-]+$")
    password: str = Field(min_length=8, max_length=72)


class UserLogin(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=1, max_length=72)


class UserRead(BaseModel):
    id: int
    username: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class EventBase(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    priority: str = "normal"
    start_date: date
    start_time: time
    end_date: date
    end_time: time
    location: str = Field(default="", max_length=120)
    notes: str = Field(default="", max_length=2000)

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, value: str) -> str:
        if value not in PRIORITY_VALUES:
            raise ValueError(f"priority must be one of: {', '.join(sorted(PRIORITY_VALUES))}")
        return value

    @model_validator(mode="after")
    def validate_datetime_window(self) -> "EventBase":
        start_dt = datetime.combine(self.start_date, self.start_time)
        end_dt = datetime.combine(self.end_date, self.end_time)
        if end_dt < start_dt:
            raise ValueError("end datetime must be greater than or equal to start datetime")
        return self


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=120)
    priority: Optional[str] = None
    start_date: Optional[date] = None
    start_time: Optional[time] = None
    end_date: Optional[date] = None
    end_time: Optional[time] = None
    location: Optional[str] = Field(default=None, max_length=120)
    notes: Optional[str] = Field(default=None, max_length=2000)

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, value: Optional[str]) -> Optional[str]:
        if value is not None and value not in PRIORITY_VALUES:
            raise ValueError(f"priority must be one of: {', '.join(sorted(PRIORITY_VALUES))}")
        return value


class EventRead(EventBase):
    id: int
