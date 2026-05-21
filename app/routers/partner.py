from typing import Any

from fastapi import APIRouter, Body, Depends

from app.core.auth import PARTNER_ROLES, get_current_user, require_roles
from app.core.responses import mock_response
from app.data.fixtures import ORDERS, PRODUCTS

router = APIRouter(prefix="/api/v1/partner", tags=["partner"])


def _authorize(current_user: dict):
    require_roles(current_user, PARTNER_ROLES)


@router.get("/profile")
def partner_profile(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="partner_profile",
        current_user=current_user,
        data={"partnerId": "partner-001", "name": "Acme Marketplace Seller"},
    )


@router.get("/products")
def partner_products(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="partner_products",
        current_user=current_user,
        data={"products": PRODUCTS},
    )


@router.post("/products")
def create_partner_product(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="create_partner_product",
        current_user=current_user,
        data={"created": True, "product": payload or {}},
    )


@router.patch("/products/{productId}")
def update_partner_product(
    productId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="update_partner_product",
        current_user=current_user,
        data={"productId": productId, "updated": True, "changes": payload or {}},
    )


@router.post("/products/{productId}/stock")
def update_partner_stock(
    productId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="update_partner_stock",
        current_user=current_user,
        data={"productId": productId, "stockUpdate": payload or {"delta": 10}},
    )


@router.get("/orders")
def partner_orders(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="partner_orders",
        current_user=current_user,
        data={"orders": ORDERS},
    )


@router.get("/orders/{orderId}")
def partner_order_detail(orderId: str, current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    order = next((item for item in ORDERS if item["id"] == orderId), {"id": orderId})
    return mock_response(
        domain="partner",
        action="partner_order_detail",
        current_user=current_user,
        data={"order": order},
    )


@router.post("/shipments")
def create_partner_shipment(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="create_partner_shipment",
        current_user=current_user,
        data={"shipmentId": "ps-001", "request": payload or {}},
    )


@router.get("/settlements")
def partner_settlements(current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="partner_settlements",
        current_user=current_user,
        data={"settlements": [{"id": "st-001", "amount": 1200000, "status": "READY"}]},
    )


@router.get("/settlements/{settlementId}")
def partner_settlement_detail(settlementId: str, current_user: dict = Depends(get_current_user)):
    _authorize(current_user)
    return mock_response(
        domain="partner",
        action="partner_settlement_detail",
        current_user=current_user,
        data={"settlement": {"id": settlementId, "amount": 1200000, "status": "READY"}},
    )

