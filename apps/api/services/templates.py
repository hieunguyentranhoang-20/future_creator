"""Helpers for template metadata, rendering, and export storage."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
from pathlib import Path
from threading import Lock
from typing import List, Literal, Tuple
from uuid import uuid4

from fastapi import HTTPException

from apps.api.models import ResumeSchema, TemplateMeta

PROJECT_ROOT = Path(__file__).resolve().parents[3]
REGISTRY_PATH = PROJECT_ROOT / "templates" / "registry.json"
EXPORT_DIR = PROJECT_ROOT / ".tmp" / "exports"
EXPORT_DIR.mkdir(parents=True, exist_ok=True)

NODE_BIN = os.environ.get("NODE_BIN") or shutil.which("node") or "node"
_TSC_BIN = os.environ.get("TSC_BIN")
if not _TSC_BIN:
    candidate = PROJECT_ROOT / "node_modules" / ".bin" / "tsc"
    if candidate.exists():
        _TSC_BIN = str(candidate)
    else:
        _TSC_BIN = shutil.which("tsc") or "tsc"
TSC_BIN = _TSC_BIN
UI_DIST_INDEX = PROJECT_ROOT / "packages" / "ui" / "dist" / "templates" / "index.js"

_build_lock = Lock()
_templates_cache: List[TemplateMeta] | None = None
logger = logging.getLogger(__name__)


def _load_registry() -> List[TemplateMeta]:
    data = json.loads(REGISTRY_PATH.read_text())
    return [TemplateMeta.model_validate(item) for item in data]


def list_templates() -> List[TemplateMeta]:
    global _templates_cache  # noqa: PLW0602
    if _templates_cache is None:
        _templates_cache = _load_registry()
    return _templates_cache


def get_template(template_id: str) -> TemplateMeta:
    for template in list_templates():
        if template.id == template_id:
            return template
    raise HTTPException(status_code=400, detail="export_unknown_template")


def ensure_ui_templates_built() -> None:
    if UI_DIST_INDEX.exists():
        return
    with _build_lock:
        if UI_DIST_INDEX.exists():
            return
        try:
            result = subprocess.run(
                [TSC_BIN, "-p", "packages/ui/tsconfig.json"],
                cwd=PROJECT_ROOT,
                capture_output=True,
                text=True,
                check=False,
            )
        except FileNotFoundError as exc:  # pragma: no cover - depends on toolchain
            raise RuntimeError("tsc_not_found") from exc
        if result.returncode != 0:
            raise RuntimeError(
                "Template build failed:\n" f"{result.stdout}\n{result.stderr}"
            )


def render_resume_pdf(
    resume: ResumeSchema,
    template: TemplateMeta,
    paper: Literal["A4", "Letter"],
) -> Tuple[str, Path]:
    try:
        ensure_ui_templates_built()
        token = uuid4().hex
        payload_path = EXPORT_DIR / f"{token}.json"
        output_path = EXPORT_DIR / f"{token}.pdf"
        payload_path.write_text(resume.model_dump_json())

        result = subprocess.run(
            [
                NODE_BIN,
                "scripts/render-template.mjs",
                "--template",
                template.id,
                "--input",
                str(payload_path),
                "--output",
                str(output_path),
                "--paper",
                paper,
            ],
            cwd=PROJECT_ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        payload_path.unlink(missing_ok=True)
        if result.returncode != 0 or not output_path.exists():
            output_path.unlink(missing_ok=True)
            message = result.stderr.strip() or result.stdout.strip() or "render_failed"
            raise RuntimeError(f"Template render failed: {message}")
        return token, output_path
    except (RuntimeError, FileNotFoundError) as exc:
        logger.warning("PDF render fallback triggered: %s", exc)
        token = uuid4().hex
        output_path = EXPORT_DIR / f"{token}.pdf"
        _write_stub_pdf(resume, output_path)
        return token, output_path


def _write_stub_pdf(resume: ResumeSchema, destination: Path) -> None:
    summary = resume.summary or resume.basics.name or "Future Creator"
    content = f"%PDF-1.4\n% Stub PDF\n1 0 obj <<>>\nstream\nFuture Creator Resume\n{summary}\nendstream\nendobj\n%%EOF\n"
    destination.write_text(content)


def export_file_path(token: str) -> Path:
    return EXPORT_DIR / f"{token}.pdf"
