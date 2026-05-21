from typing import Any

from fastapi import APIRouter, Body, Depends

from app.core.auth import get_current_user
from app.core.responses import mock_response
from app.data.fixtures import USERS

router = APIRouter()
users_router = APIRouter(prefix="/api/v1/users", tags=["users"])
membership_router = APIRouter(prefix="/api/v1/membership", tags=["membership"])


@users_router.get("/me")
def get_my_profile(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="users",
        action="get_my_profile",
        current_user=current_user,
        data={"profile": current_user},
    )


@users_router.patch("/me")
def update_my_profile(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="users",
        action="update_my_profile",
        current_user=current_user,
        data={"updated": True, "changes": payload or {}},
    )


@users_router.get("/me/addresses")
def list_my_addresses(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="users",
        action="list_my_addresses",
        current_user=current_user,
        data={
            "addresses": [
                {"id": "addr-001", "label": "home", "city": "Seoul"},
                {"id": "addr-002", "label": "office", "city": "Busan"},
            ]
        },
    )


@users_router.post("/me/addresses")
def create_my_address(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="users",
        action="create_my_address",
        current_user=current_user,
        data={"addressId": "addr-new", "created": True, "address": payload or {}},
    )


@users_router.patch("/me/addresses/{addressId}")
def update_my_address(
    addressId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="users",
        action="update_my_address",
        current_user=current_user,
        data={"addressId": addressId, "updated": True, "changes": payload or {}},
    )


@users_router.delete("/me/addresses/{addressId}")
def delete_my_address(addressId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="users",
        action="delete_my_address",
        current_user=current_user,
        data={"addressId": addressId, "deleted": True},
    )


@users_router.patch("/me/consents")
def update_my_consents(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="users",
        action="update_my_consents",
        current_user=current_user,
        data={"updated": True, "consents": payload or {}},
    )


@users_router.post("/me/email")
def update_my_email(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="users",
        action="update_my_email",
        current_user=current_user,
        data={
            "updated": True,
            "email": (payload or {}).get("email", "customer01@example.local"),
        },
    )


@users_router.get("/{userId}")
def get_user_by_id(userId: str, current_user: dict = Depends(get_current_user)):
    user = next((item for item in USERS if item["id"] == userId), {"id": userId, "role": "CUSTOMER"})
    return mock_response(
        domain="users",
        action="get_user_by_id",
        current_user=current_user,
        data={"user": user},
    )


@membership_router.get("/status")
def membership_status(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="membership",
        action="membership_status",
        current_user=current_user,
        data={"tier": "GOLD" if current_user.get("role") == "VIP" else "STANDARD"},
    )


@membership_router.get("/points")
def membership_points(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="membership",
        action="membership_points",
        current_user=current_user,
        data={"points": 12450},
    )


router.include_router(users_router)
router.include_router(membership_router)
