from typing import Any

from fastapi import APIRouter, Body, Depends

from app.core.auth import get_current_user
from app.core.responses import mock_response
from app.data.fixtures import COUPONS

router = APIRouter()
methods_router = APIRouter(prefix="/api/v1/payment-methods", tags=["payments"])
payments_router = APIRouter(prefix="/api/v1/payments", tags=["payments"])
coupons_router = APIRouter(prefix="/api/v1/coupons", tags=["payments"])


@methods_router.get("")
def list_payment_methods(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="payments",
        action="list_payment_methods",
        current_user=current_user,
        data={"methods": [{"id": "pm-001", "type": "CARD", "last4": "4242"}]},
    )


@methods_router.post("")
def create_payment_method(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    method_type = (payload or {}).get("type", "CARD")
    token = (payload or {}).get("token", "tok_test")
    return mock_response(
        domain="payments",
        action="create_payment_method",
        current_user=current_user,
        data={
            "method": {
                "id": f"pm-{str(token)[-4:]}",
                "type": method_type,
                "label": "Personal card",
                "last4": "4242",
                "default": False,
            }
        },
    )


@methods_router.delete("/{methodId}")
def delete_payment_method(methodId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="payments",
        action="delete_payment_method",
        current_user=current_user,
        data={"methodId": methodId, "deleted": True},
    )


@payments_router.post("/authorize")
def authorize_payment(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    request = payload or {}
    amount = int(request.get("amount", 2490000) or 0)
    return mock_response(
        domain="payments",
        action="authorize_payment",
        current_user=current_user,
        data={
            "payment": {
                "id": "pay-001",
                "status": "AUTHORIZED",
                "amount": amount,
                "methodId": request.get("methodId", "pm-001"),
            }
        },
    )


@payments_router.post("/capture")
def capture_payment(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    request = payload or {}
    payment_id = request.get("paymentId", "pay-001")
    return mock_response(
        domain="payments",
        action="capture_payment",
        current_user=current_user,
        data={
            "payment": {
                "id": payment_id,
                "status": "PAID",
                "amount": int(request.get("amount", 2490000) or 0),
            }
        },
    )


@payments_router.post("/{paymentId}/refund")
def refund_payment(paymentId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="payments",
        action="refund_payment",
        current_user=current_user,
        data={"payment": {"id": paymentId, "status": "REFUNDED", "amount": 2490000}},
    )


@payments_router.get("/{paymentId}")
def get_payment(paymentId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="payments",
        action="get_payment",
        current_user=current_user,
        data={"payment": {"id": paymentId, "status": "AUTHORIZED", "amount": 2490000, "methodId": "pm-001"}},
    )


@coupons_router.get("")
def list_coupons(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="payments",
        action="list_coupons",
        current_user=current_user,
        data={"coupons": COUPONS},
    )


@coupons_router.post("/redeem")
def redeem_coupon(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    code = str((payload or {}).get("code", COUPONS[0]["code"])).upper()
    coupon = next((coupon for coupon in COUPONS if coupon["code"] == code), COUPONS[0])
    return mock_response(
        domain="payments",
        action="redeem_coupon",
        current_user=current_user,
        data={"coupon": coupon, "message": f"{coupon['code']} is available at checkout."},
    )


@payments_router.post("/webhook/pg")
def payment_webhook(payload: dict[str, Any] | None = Body(default=None)):
    event = payload or {}
    return mock_response(
        domain="payments",
        action="payment_webhook",
        data={
            "payment": {
                "id": event.get("paymentId", "pay-001"),
                "status": event.get("status", "PAID"),
            },
            "event": event,
        },
    )


router.include_router(methods_router)
router.include_router(payments_router)
router.include_router(coupons_router)
