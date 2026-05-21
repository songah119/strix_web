from typing import Any

from fastapi import APIRouter, Body, Depends

from app.core.auth import ADMIN_ROLES, get_current_user, require_roles
from app.core.responses import mock_response
from app.data.fixtures import COUPONS, ORDERS, USERS

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


def _authorize(current_user: dict):
    require_roles(current_user, ADMIN_ROLES)


@router.get("/users")
def admin_users(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_users",
        current_user=current_user,
        data={"users": USERS},
    )


@router.get("/users/{userId}")
def admin_user_detail(userId: str, current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    user = next((item for item in USERS if item["id"] == userId), {"id": userId})
    return mock_response(
        domain="admin",
        action="admin_user_detail",
        current_user=current_user,
        data={"user": user},
    )


@router.patch("/users/{userId}/status")
def admin_update_user_status(
    userId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_update_user_status",
        current_user=current_user,
        data={"userId": userId, "status": (payload or {}).get("status", "ACTIVE")},
    )


@router.get("/orders")
def admin_orders(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_orders",
        current_user=current_user,
        data={"orders": ORDERS},
    )


@router.patch("/orders/{orderId}/status")
def admin_update_order_status(
    orderId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_update_order_status",
        current_user=current_user,
        data={"orderId": orderId, "status": (payload or {}).get("status", "REVIEWING")},
    )


@router.post("/coupons")
def admin_create_coupon(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_create_coupon",
        current_user=current_user,
        data={"created": True, "coupon": payload or COUPONS[0]},
    )


@router.post("/notices")
def admin_create_notice(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_create_notice",
        current_user=current_user,
        data={"noticeId": "notice-new", "created": True, "notice": payload or {}},
    )


@router.get("/audit-logs")
def admin_audit_logs(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_audit_logs",
        current_user=current_user,
        data={"logs": [{"id": "audit-001", "actor": "admin01", "action": "VIEW_ORDER"}]},
    )


@router.get("/security/events")
def admin_security_events(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_security_events",
        current_user=current_user,
        data={"events": [{"id": "sec-001", "type": "SUSPICIOUS_LOGIN", "severity": "MEDIUM"}]},
    )


@router.get("/reports/sales")
def admin_sales_report(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="admin",
        action="admin_sales_report",
        current_user=current_user,
        data={"report": {"period": "30d", "grossSales": 19450000, "orders": len(ORDERS)}},
    )

