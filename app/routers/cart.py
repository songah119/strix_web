from typing import Any

from fastapi import APIRouter, Body, Depends

from app.core.auth import get_current_user
from app.core.responses import mock_response
from app.data.fixtures import COUPONS, PRODUCTS

router = APIRouter(prefix="/api/v1/cart", tags=["cart"])
CART_STATE: dict[str, dict[str, Any]] = {}


def _find_product(product_id: str):
    return next((product for product in PRODUCTS if product["id"] == product_id), PRODUCTS[0])


def _line_item(product: dict[str, Any], qty: int):
    safe_qty = max(int(qty or 0), 1)
    return {
        "id": product["id"],
        "product": product,
        "qty": safe_qty,
        "lineTotal": product["price"] * safe_qty,
    }


def _cart_key(current_user: dict[str, Any]):
    return current_user.get("user", "anonymous")


def _cart_for_user(current_user: dict[str, Any]):
    cart_key = _cart_key(current_user)
    if cart_key not in CART_STATE:
        CART_STATE[cart_key] = {
            "cartId": f"cart-{cart_key}",
            "items": [],
            "savedForLater": [],
            "currency": "KRW",
            "appliedCoupon": None,
        }
    return CART_STATE[cart_key]


def _cart_summary_payload(cart: dict[str, Any]):
    subtotal = sum(int(item.get("lineTotal", 0) or 0) for item in cart.get("items", []))
    coupon = cart.get("appliedCoupon")
    discount_rate = int((coupon or {}).get("discount", 0) or 0)
    discount_amount = round(subtotal * (discount_rate / 100))
    return {
        "subtotal": subtotal,
        "discount": discount_amount,
        "total": max(subtotal - discount_amount, 0),
        "itemCount": sum(int(item.get("qty", 0) or 0) for item in cart.get("items", [])),
        "currency": cart.get("currency", "KRW"),
        "coupon": coupon,
    }


@router.get("")
def get_cart(current_user: dict = Depends(get_current_user)):
    cart = _cart_for_user(current_user)
    return mock_response(
        domain="cart",
        action="get_cart",
        current_user=current_user,
        data=cart,
    )


@router.post("/items")
def add_cart_item(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    cart = _cart_for_user(current_user)
    item = payload or {"productId": "p1001", "qty": 1}
    product = _find_product(item.get("productId", "p1001"))
    qty = max(int(item.get("qty", 1)), 1)
    existing = next((entry for entry in cart["items"] if entry["id"] == product["id"]), None)
    if existing:
        existing["qty"] += qty
        existing["lineTotal"] = existing["qty"] * product["price"]
        cart_item = existing
    else:
        cart_item = _line_item(product, qty)
        cart["items"].append(cart_item)

    return mock_response(
        domain="cart",
        action="add_cart_item",
        current_user=current_user,
        data={
            "item": cart_item,
            "message": f"{product['name']} was added to the cart.",
        },
    )


@router.patch("/items/{itemId}")
def update_cart_item(
    itemId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    cart = _cart_for_user(current_user)
    qty = max(int((payload or {}).get("qty", 1)), 0)
    product = _find_product(itemId)
    if qty == 0:
        cart["items"] = [item for item in cart["items"] if item["id"] != itemId]
        return mock_response(
            domain="cart",
            action="update_cart_item",
            current_user=current_user,
            data={"item": None, "deleted": True, "itemId": itemId},
        )

    existing = next((entry for entry in cart["items"] if entry["id"] == itemId), None)
    if existing:
        existing["qty"] = qty
        existing["lineTotal"] = product["price"] * qty
        cart_item = existing
    else:
        cart_item = _line_item(product, qty)
        cart["items"].append(cart_item)

    return mock_response(
        domain="cart",
        action="update_cart_item",
        current_user=current_user,
        data={"item": cart_item},
    )


@router.delete("/items/{itemId}")
def delete_cart_item(itemId: str, current_user: dict = Depends(get_current_user)):
    cart = _cart_for_user(current_user)
    cart["items"] = [item for item in cart["items"] if item["id"] != itemId]
    return mock_response(
        domain="cart",
        action="delete_cart_item",
        current_user=current_user,
        data={"itemId": itemId, "deleted": True},
    )


@router.delete("")
def clear_cart(current_user: dict = Depends(get_current_user)):
    cart = _cart_for_user(current_user)
    cart["items"] = []
    cart["appliedCoupon"] = None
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
    cart = _cart_for_user(current_user)
    code = str((payload or {}).get("code", COUPONS[0]["code"])).upper()
    coupon = next((coupon for coupon in COUPONS if coupon["code"] == code), COUPONS[0])
    subtotal = int((payload or {}).get("subtotal", 0) or 0)
    discount_amount = round(subtotal * (coupon["discount"] / 100))
    cart["appliedCoupon"] = coupon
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
    cart = _cart_for_user(current_user)
    cart["appliedCoupon"] = None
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
    cart = _cart_for_user(current_user)
    source_cart = (payload or {}).get("guestCartId", "guest-cart-001")
    product = PRODUCTS[2]
    existing = next((entry for entry in cart["items"] if entry["id"] == product["id"]), None)
    if existing:
        existing["qty"] += 1
        existing["lineTotal"] = existing["qty"] * product["price"]
    else:
        cart["items"].append(_line_item(product, 1))
    return mock_response(
        domain="cart",
        action="merge_cart",
        current_user=current_user,
        data={
            "sourceCart": source_cart,
            "items": cart["items"],
            "message": f"Items from {source_cart} are ready to merge.",
        },
    )


@router.post("/save-for-later")
def save_for_later(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    cart = _cart_for_user(current_user)
    item_id = (payload or {}).get("itemId", "p1001")
    product = _find_product(item_id)
    cart["items"] = [item for item in cart["items"] if item["id"] != item_id]
    saved_item = next((entry for entry in cart["savedForLater"] if entry["id"] == item_id), None)
    if not saved_item:
        saved_item = {
            "id": product["id"],
            "product": product,
            "savedAt": "2026-05-20T00:00:00Z",
        }
        cart["savedForLater"].append(saved_item)
    return mock_response(
        domain="cart",
        action="save_for_later",
        current_user=current_user,
        data={
            "item": saved_item,
            "message": f"{product['name']} was saved for later.",
        },
    )


@router.get("/summary")
def cart_summary(current_user: dict = Depends(get_current_user)):
    cart = _cart_for_user(current_user)
    return mock_response(
        domain="cart",
        action="cart_summary",
        current_user=current_user,
        data=_cart_summary_payload(cart),
    )
