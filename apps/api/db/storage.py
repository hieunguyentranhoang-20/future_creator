"""Lightweight SQLite persistence helpers."""

from __future__ import annotations

import json
import os
import sqlite3
from pathlib import Path
from threading import Lock
from typing import Optional

DB_PATH = Path(os.getenv("FUTURE_CREATOR_DB", "future_creator.db"))
_LOCK = Lock()


def init_db() -> None:
    """Ensure the SQLite database and tables exist."""

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE,
                name TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS resumes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                payload TEXT NOT NULL,
                source TEXT NOT NULL,
                filename TEXT,
                locale TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS import_jobs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                resume_id INTEGER NOT NULL,
                source TEXT NOT NULL,
                filename TEXT,
                status TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (resume_id) REFERENCES resumes(id)
            )
            """
        )


def _connect() -> sqlite3.Connection:
    return sqlite3.connect(DB_PATH)


def record_resume_import(payload: dict, source: str, filename: Optional[str], locale: str) -> int:
    """Persist the resume payload and return the import job ID."""

    with _LOCK, _connect() as conn:
        user_id = _ensure_user(conn, payload)
        resume_id = _insert_resume(conn, user_id, payload, source, filename, locale)
        job_id = _insert_import_job(conn, resume_id, source, filename)
        conn.commit()
        return job_id


def _ensure_user(conn: sqlite3.Connection, payload: dict) -> Optional[int]:
    email = payload.get("basics", {}).get("email", "")
    name = payload.get("basics", {}).get("name", "")
    if not email:
        return None
    row = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if row:
        return int(row[0])
    cursor = conn.execute("INSERT INTO users (email, name) VALUES (?, ?)", (email, name))
    return int(cursor.lastrowid)


def _insert_resume(
    conn: sqlite3.Connection,
    user_id: Optional[int],
    payload: dict,
    source: str,
    filename: Optional[str],
    locale: str,
) -> int:
    cursor = conn.execute(
        """
        INSERT INTO resumes (user_id, payload, source, filename, locale)
        VALUES (?, ?, ?, ?, ?)
        """,
        (user_id, json.dumps(payload), source, filename, locale),
    )
    return int(cursor.lastrowid)


def _insert_import_job(
    conn: sqlite3.Connection,
    resume_id: int,
    source: str,
    filename: Optional[str],
) -> int:
    cursor = conn.execute(
        """
        INSERT INTO import_jobs (resume_id, source, filename, status)
        VALUES (?, ?, ?, ?)
        """,
        (resume_id, source, filename, "completed"),
    )
    return int(cursor.lastrowid)
