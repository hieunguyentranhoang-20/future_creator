"""FastAPI application entry point."""

from __future__ import annotations

from fastapi import FastAPI

from apps.api.db import init_db
from apps.api.routers import ai as ai_router
from apps.api.routers import billing, core, exports, imports, linkedin, templates


def create_app() -> FastAPI:
    init_db()
    app = FastAPI(title="Future Creator API")
    app.include_router(core.router)
    app.include_router(imports.router)
    app.include_router(ai_router.router)
    app.include_router(linkedin.router)
    app.include_router(templates.router)
    app.include_router(exports.router)
    app.include_router(billing.router)
    return app


app = create_app()
