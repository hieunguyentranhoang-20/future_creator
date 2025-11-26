"""Database facade exposing storage helpers."""

from .storage import init_db, record_resume_import

__all__ = ["init_db", "record_resume_import"]
