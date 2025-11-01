"""FastAPI application entry point."""

from __future__ import annotations

from fastapi import FastAPI

from apps.api.routers import imports


def create_app() -> FastAPI:
    app = FastAPI(title="Future Creator API")
    app.include_router(imports.router)
    return app


app = create_app()
