from typing import Any

from fastapi import APIRouter, Body, Depends

from app.core.auth import get_current_user
from app.core.responses import mock_response
from app.data.fixtures import COUPONS, PRODUCTS

router = APIRouter(prefix="/api/v1/cart", tags=["cart"])


@router.get("")
def get_cart(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("user", "anonymous")
    return mock_response(
        domain="cart",
        action="get_cart",
        current_user=current_user,
        data={
            "cartId": f"cart-{user_id}",
            "items": [],
            "savedForLater": [],
            "currency": "KRW",
        },
    )


@router.post("/items")
def add_cart_item(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    item = payload or {"productId": "p1001", "qty": 1}
    product = next((product for product in PRODUCTS if product["id"] == item.get("productId")), PRODUCTS[0])
    qty = max(int(item.get("qty", 1)), 1)
    return mock_response(
        domain="cart",
        action="add_cart_item",
        current_user=current_user,
        data={
            "item": {
                "id": product["id"],
                "product": product,
                "qty": qty,
                "lineTotal": product["price"] * qty,
            },
            "message": f"{product['name']} was added to the cart.",
        },
    )


@router.patch("/items/{itemId}")
def update_cart_item(
    itemId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    qty = max(int((payload or {}).get("qty", 1)), 0)
    product = next((product for product in PRODUCTS if product["id"] == itemId), PRODUCTS[0])
    return mock_response(
        domain="cart",
        action="update_cart_item",
        current_user=current_user,
        data={
            "item": {
                "id": itemId,
                "product": product,
                "qty": qty,
                "lineTotal": product["price"] * qty,
            }
        },
    )


@router.delete("/items/{itemId}")
def delete_cart_item(itemId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="cart",
        action="delete_cart_item",
        current_user=current_user,
        data={"itemId": itemId, "deleted": True},
    )


@router.delete("")
def clear_cart(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="cart",
        action="clear_cart",
        current_user=current_user,
        data={"cleared": True},
    )


@router.post("/coupons")
def apply_coupon(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    code = str((payload or {}).get("code", COUPONS[0]["code"])).upper()
    coupon = next((coupon for coupon in COUPONS if coupon["code"] == code), COUPONS[0])
    subtotal = int((payload or {}).get("subtotal", 0) or 0)
    discount_amount = round(subtotal * (coupon["discount"] / 100))
    return mock_response(
        domain="cart",
        action="apply_coupon",
        current_user=current_user,
        data={
            "coupon": coupon,
            "discountAmount": discount_amount,
            "message": f"{coupon['code']} applied for {coupon['discount']}% off.",
        },
    )


@router.delete("/coupons/{couponId}")
def remove_coupon(couponId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="cart",
        action="remove_coupon",
        current_user=current_user,
        data={"couponId": couponId, "removed": True},
    )


@router.post("/merge")
def merge_cart(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    source_cart = (payload or {}).get("guestCartId", "guest-cart-001")
    return mock_response(
        domain="cart",
        action="merge_cart",
        current_user=current_user,
        data={
            "sourceCart": source_cart,
            "items": [{"id": "p1003", "product": PRODUCTS[2], "qty": 1}],
            "message": f"Items from {source_cart} are ready to merge.",
        },
    )


@router.post("/save-for-later")
def save_for_later(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    item_id = (payload or {}).get("itemId", "p1001")
    product = next((product for product in PRODUCTS if product["id"] == item_id), PRODUCTS[0])
    return mock_response(
        domain="cart",
        action="save_for_later",
        current_user=current_user,
        data={
            "item": {
                "id": product["id"],
                "product": product,
                "savedAt": "2026-05-20T00:00:00Z",
            },
            "message": f"{product['name']} was saved for later.",
        },
    )


@router.get("/summary")
def cart_summary(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="cart",
        action="cart_summary",
        current_user=current_user,
        data={"subtotal": 2490000, "discount": 100000, "total": 2390000},
    )
