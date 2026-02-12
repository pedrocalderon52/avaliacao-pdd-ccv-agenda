import os
from typing import Generator

from sqlalchemy import inspect, text
from sqlmodel import Session, SQLModel, create_engine

from .models import Event, User


DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./agenda.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, echo=False, connect_args=connect_args)


def create_db_and_tables() -> None:
    SQLModel.metadata.create_all(engine)
    _run_lightweight_migrations()


def _run_lightweight_migrations() -> None:
    inspector = inspect(engine)
    if not inspector.has_table("event"):
        return

    columns = {column["name"] for column in inspector.get_columns("event")}
    if "user_id" in columns:
        return

    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE event ADD COLUMN user_id INTEGER"))


def get_session() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
