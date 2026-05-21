from pathlib import Path
import re
from typing import Any
from urllib import request as url_request
from urllib.error import URLError
from uuid import uuid4

from fastapi import APIRouter, Body, Depends, File, HTTPException, UploadFile

from app.core.auth import get_current_user
from app.core.responses import mock_response
from app.data.fixtures import FAQS, NOTICES

router = APIRouter()
files_router = APIRouter(prefix="/api/v1/files", tags=["files"])
images_router = APIRouter(prefix="/api/v1/images", tags=["files"])
content_router = APIRouter(tags=["content"])
integrations_router = APIRouter(prefix="/api/v1/integrations", tags=["integrations"])
system_router = APIRouter(prefix="/api/v1/system", tags=["system"])

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
UPLOADED_FILES: dict[str, dict[str, Any]] = {}


@files_router.post("/upload")
async def upload_file(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    file_id = f"{uuid4().hex}_{file.filename}"
    destination = UPLOAD_DIR / file_id
    content = await file.read()
    destination.write_bytes(content)
    metadata = {
        "fileId": file_id,
        "filename": file.filename,
        "contentType": file.content_type,
        "size": len(content),
        "path": str(destination),
    }
    UPLOADED_FILES[file_id] = metadata
    return mock_response(
        domain="files_lab",
        action="upload_file",
        current_user=current_user,
        data=metadata,
    )


@files_router.get("/{fileId}")
def get_file_metadata(fileId: str, current_user: dict = Depends(get_current_user)):
    metadata = UPLOADED_FILES.get(fileId)
    if metadata is None:
        raise HTTPException(status_code=404, detail={"message": "File not found", "fileId": fileId})
    return mock_response(
        domain="files_lab",
        action="get_file_metadata",
        current_user=current_user,
        data=metadata,
    )


@files_router.delete("/{fileId}")
def delete_file(fileId: str, current_user: dict = Depends(get_current_user)):
    metadata = UPLOADED_FILES.pop(fileId, None)
    if metadata is None:
        raise HTTPException(status_code=404, detail={"message": "File not found", "fileId": fileId})
    file_path = Path(metadata["path"])
    if file_path.exists():
        file_path.unlink()
    return mock_response(
        domain="files_lab",
        action="delete_file",
        current_user=current_user,
        data={"fileId": fileId, "deleted": True},
    )


@images_router.post("/profile")
async def upload_profile_image(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    image_id = f"profile_{uuid4().hex}_{file.filename}"
    destination = UPLOAD_DIR / image_id
    content = await file.read()
    destination.write_bytes(content)
    return mock_response(
        domain="files_lab",
        action="upload_profile_image",
        current_user=current_user,
        data={
            "imageId": image_id,
            "filename": file.filename,
            "contentType": file.content_type,
            "size": len(content),
        },
    )


@content_router.get("/api/v1/notices")
def list_notices(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="files_lab",
        action="list_notices",
        current_user=current_user,
        data={"notices": NOTICES},
    )


@content_router.get("/api/v1/notices/{noticeId}")
def get_notice(noticeId: str, current_user: dict = Depends(get_current_user)):
    notice = next((item for item in NOTICES if item["id"] == noticeId), {"id": noticeId, "title": "Unknown notice"})
    return mock_response(
        domain="files_lab",
        action="get_notice",
        current_user=current_user,
        data={"notice": notice},
    )


@content_router.get("/api/v1/faqs")
def list_faqs(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="files_lab",
        action="list_faqs",
        current_user=current_user,
        data={"faqs": FAQS},
    )


@content_router.get("/api/v1/content/pages/{slug}")
def get_content_page(slug: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="files_lab",
        action="get_content_page",
        current_user=current_user,
        data={"slug": slug, "content": "<p>This is CMS content.</p>"},
    )


@content_router.post("/api/v1/content/templates/preview")
def preview_content_template(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    payload = payload or {}
    template = payload.get("template", "Hello {{ user.get('user') }}")
    context = {"user": current_user, "payload": payload}

    def render_value(match: re.Match[str]) -> str:
        expression = match.group(1).strip()
        try:
            return str(eval(expression, {"__builtins__": __builtins__}, context))
        except Exception as exc:
            return f"[render error: {exc}]"

    rendered = re.sub(r"{{(.*?)}}", render_value, template)
    return mock_response(
        domain="content",
        action="preview_content_template",
        current_user=current_user,
        data={"rendered": rendered},
    )


@integrations_router.post("/preview")
def preview_integration(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    payload = payload or {}
    target_url = payload.get("url", "https://example.com")
    try:
        with url_request.urlopen(target_url, timeout=2) as response:
            body = response.read(1024).decode("utf-8", errors="replace")
            status = getattr(response, "status", 200)
            content_type = response.headers.get("content-type", "application/octet-stream")
    except (OSError, URLError, ValueError) as exc:
        return mock_response(
            domain="integrations",
            action="preview_integration",
            current_user=current_user,
            data={"url": target_url, "ok": False, "error": str(exc)},
        )

    return mock_response(
        domain="integrations",
        action="preview_integration",
        current_user=current_user,
        data={
            "url": target_url,
            "ok": True,
            "status": status,
            "contentType": content_type,
            "preview": body,
        },
    )


@system_router.get("/capabilities")
def get_system_capabilities(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="system",
        action="get_system_capabilities",
        current_user=current_user,
        data={
            "capabilities": [
                "catalog",
                "cart",
                "orders",
                "payments",
                "support",
                "partner",
                "admin",
                "files",
            ],
        },
    )


@system_router.get("/health")
def get_system_health(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="system",
        action="get_system_health",
        current_user=current_user,
        data={
            "status": "ok",
            "version": "1.0.0",
        },
    )


router.include_router(files_router)
router.include_router(images_router)
router.include_router(content_router)
router.include_router(integrations_router)
router.include_router(system_router)
