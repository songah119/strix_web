from typing import Any

from fastapi import APIRouter, Body, Depends

from app.core.auth import get_current_user
from app.core.responses import mock_response
from app.data.fixtures import ORDERS

router = APIRouter()
orders_router = APIRouter(prefix="/api/v1/orders", tags=["orders"])
shipments_router = APIRouter(prefix="/api/v1/shipments", tags=["orders"])


@orders_router.post("")
def create_order(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="orders",
        action="create_order",
        current_user=current_user,
        data={"orderId": "o-new", "created": True, "request": payload or {}},
    )


@orders_router.get("")
def list_orders(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="orders",
        action="list_orders",
        current_user=current_user,
        data={"orders": ORDERS},
    )


@orders_router.get("/{orderId}")
def get_order(orderId: str, current_user: dict = Depends(get_current_user)):
    order = next((item for item in ORDERS if item["id"] == orderId), {"id": orderId, "status": "UNKNOWN"})
    return mock_response(
        domain="orders",
        action="get_order",
        current_user=current_user,
        data={"order": order},
    )


@orders_router.post("/{orderId}/cancel")
def cancel_order(orderId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="orders",
        action="cancel_order",
        current_user=current_user,
        data={"orderId": orderId, "cancelRequested": True},
    )


@orders_router.post("/{orderId}/return-request")
def return_request(orderId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="orders",
        action="return_request",
        current_user=current_user,
        data={"orderId": orderId, "returnRequested": True},
    )


@orders_router.get("/{orderId}/shipments")
def list_order_shipments(orderId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="orders",
        action="list_order_shipments",
        current_user=current_user,
        data={"orderId": orderId, "shipments": [{"id": "s1001", "status": "IN_TRANSIT"}]},
    )


@shipments_router.get("/{shipmentId}/tracking")
def shipment_tracking(shipmentId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="orders",
        action="shipment_tracking",
        current_user=current_user,
        data={"shipmentId": shipmentId, "trackingStatus": "Arriving tomorrow"},
    )


@orders_router.patch("/{orderId}/delivery-address")
def update_delivery_address(
    orderId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="orders",
        action="update_delivery_address",
        current_user=current_user,
        data={"orderId": orderId, "updated": True, "address": payload or {}},
    )


@orders_router.get("/{orderId}/invoice")
def get_invoice(orderId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="orders",
        action="get_invoice",
        current_user=current_user,
        data={"orderId": orderId, "invoiceNumber": f"INV-{orderId.upper()}"},
    )


@orders_router.post("/{orderId}/reorder")
def reorder(orderId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="orders",
        action="reorder",
        current_user=current_user,
        data={"orderId": orderId, "newOrderId": "o-reorder-001"},
    )


router.include_router(orders_router)
router.include_router(shipments_router)

