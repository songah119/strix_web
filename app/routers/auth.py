from typing import Any

from fastapi import APIRouter, Body, Depends, HTTPException, Response

from app.core.auth import get_current_user
from app.core.responses import mock_response

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

CUSTOMER_ACCOUNTS = {
    "customer01": {"password": "customer123", "role": "CUSTOMER", "email": "customer01@example.local"},
    "customer02": {"password": "customer123", "role": "CUSTOMER", "email": "customer02@example.local"},
    "vip01": {"password": "vip123", "role": "VIP", "email": "vip01@example.local"},
    "partner01": {"password": "partner123", "role": "PARTNER", "email": "partner01@example.local"},
    "cs01": {"password": "support123", "role": "CS_AGENT", "email": "cs01@example.local"},
}

ADMIN_ACCOUNTS = {
    "admin01": {"accessCode": "MEGAMALL-ADMIN", "role": "ADMIN", "email": "admin01@example.local"},
    "superadmin": {"accessCode": "MEGAMALL-ADMIN", "role": "SUPER_ADMIN", "email": "superadmin@example.local"},
}


@router.post("/register")
def register(payload: dict[str, Any] | None = Body(default=None)):
    return mock_response(
        domain="auth",
        action="register",
        data={
            "registered": True,
            "email": (payload or {}).get("email", "new.user@example.local"),
        },
    )


@router.post("/login")
def login(response: Response, payload: dict[str, Any] | None = Body(default=None)):
    payload = payload or {}
    user = payload.get("user") or payload.get("email", "").split("@")[0]
    password = payload.get("password")
    access_code = payload.get("accessCode")
    requested_role = payload.get("role")

    if access_code is not None or requested_role in {"ADMIN", "SUPER_ADMIN"}:
        account = ADMIN_ACCOUNTS.get(user)
        if account is None or account["accessCode"] != access_code or account["role"] != requested_role:
            raise HTTPException(status_code=401, detail={"message": "Invalid credentials"})
    else:
        account = CUSTOMER_ACCOUNTS.get(user)
        if account is None or account["password"] != password:
            raise HTTPException(status_code=401, detail={"message": "Invalid credentials"})

    if account is None:
        raise HTTPException(status_code=401, detail={"message": "Invalid credentials"})

    response.set_cookie("mega_user", user, httponly=True, samesite="none")
    response.set_cookie("mega_role", account["role"], httponly=True, samesite="none")

    return mock_response(
        domain="auth",
        action="login",
        data={
            "accessToken": f"access-token-for-{user}",
            "refreshToken": f"refresh-token-for-{user}",
            "expiresIn": 3600,
            "session": {
                "user": user,
                "role": account["role"],
                "email": account["email"],
            },
        },
    )


@router.post("/logout")
def logout(response: Response, current_user: dict = Depends(get_current_user)):
    response.delete_cookie("mega_user")
    response.delete_cookie("mega_role")
    return mock_response(
        domain="auth",
        action="logout",
        current_user=current_user,
        data={"loggedOut": True},
    )


@router.post("/refresh")
def refresh(payload: dict[str, Any] | None = Body(default=None)):
    refresh_token = (payload or {}).get("refreshToken", "refresh-token")
    return mock_response(
        domain="auth",
        action="refresh",
        data={
            "accessToken": f"refreshed-{refresh_token}",
            "expiresIn": 3600,
        },
    )


@router.get("/me")
def me(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="auth",
        action="me",
        current_user=current_user,
        data={"profile": current_user},
    )


@router.get("/sessions")
def sessions(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="auth",
        action="sessions",
        current_user=current_user,
        data={
            "sessions": [
                {"id": "sess-001", "device": "Chrome on macOS", "active": True},
                {"id": "sess-002", "device": "Mobile Safari", "active": False},
            ]
        },
    )


@router.delete("/sessions/{sessionId}")
def delete_session(sessionId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="auth",
        action="delete_session",
        current_user=current_user,
        data={"sessionId": sessionId, "deleted": True},
    )


@router.post("/password/reset-request")
def password_reset_request(payload: dict[str, Any] | None = Body(default=None)):
    return mock_response(
        domain="auth",
        action="password_reset_request",
        data={
            "requested": True,
            "email": (payload or {}).get("email", "customer01@example.local"),
        },
    )


@router.post("/password/reset-confirm")
def password_reset_confirm(payload: dict[str, Any] | None = Body(default=None)):
    return mock_response(
        domain="auth",
        action="password_reset_confirm",
        data={
            "reset": True,
            "token": (payload or {}).get("token", "reset-token"),
        },
    )


@router.post("/mfa/verify")
def mfa_verify(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="auth",
        action="mfa_verify",
        current_user=current_user,
        data={
            "verified": True,
            "channel": (payload or {}).get("channel", "totp"),
        },
    )
