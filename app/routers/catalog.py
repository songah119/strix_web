from typing import Any

from fastapi import APIRouter, Body, Depends, Query

from app.core.auth import get_current_user
from app.core.responses import mock_response
from app.data.fixtures import CATEGORIES, PRODUCTS

router = APIRouter()
products_router = APIRouter(prefix="/api/v1/products", tags=["catalog"])
categories_router = APIRouter(prefix="/api/v1/categories", tags=["catalog"])
search_router = APIRouter(prefix="/api/v1/search", tags=["catalog"])


@products_router.get("")
def list_products(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="catalog",
        action="list_products",
        current_user=current_user,
        data={"products": PRODUCTS},
    )


@products_router.get("/{productId}/price")
def get_product_price(productId: str, current_user: dict = Depends(get_current_user)):
    product = next((item for item in PRODUCTS if item["id"] == productId), PRODUCTS[0])
    return mock_response(
        domain="catalog",
        action="get_product_price",
        current_user=current_user,
        data={"productId": productId, "price": product["price"]},
    )


@products_router.get("/{productId}/stock")
def get_product_stock(productId: str, current_user: dict = Depends(get_current_user)):
    product = next((item for item in PRODUCTS if item["id"] == productId), PRODUCTS[0])
    return mock_response(
        domain="catalog",
        action="get_product_stock",
        current_user=current_user,
        data={"productId": productId, "stock": product["stock"]},
    )


@products_router.post("/compare")
def compare_products(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    product_ids = (payload or {}).get("productIds", ["p1001", "p1002"])
    matched = [item for item in PRODUCTS if item["id"] in product_ids]
    return mock_response(
        domain="catalog",
        action="compare_products",
        current_user=current_user,
        data={"products": matched or PRODUCTS[:2]},
    )


@products_router.get("/{productId}/recommendations")
def get_recommendations(productId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="catalog",
        action="get_recommendations",
        current_user=current_user,
        data={"productId": productId, "recommendations": PRODUCTS[:2]},
    )


@products_router.get("/{productId}")
def get_product_detail(productId: str, current_user: dict = Depends(get_current_user)):
    product = next((item for item in PRODUCTS if item["id"] == productId), {"id": productId, "name": "Unknown"})
    return mock_response(
        domain="catalog",
        action="get_product_detail",
        current_user=current_user,
        data={"product": product},
    )


@categories_router.get("")
def list_categories(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="catalog",
        action="list_categories",
        current_user=current_user,
        data={"categories": CATEGORIES},
    )


@categories_router.get("/{categoryId}/products")
def list_category_products(categoryId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="catalog",
        action="list_category_products",
        current_user=current_user,
        data={"categoryId": categoryId, "products": PRODUCTS},
    )


@search_router.get("/products")
def search_products(
    q: str = Query(default="laptop"),
    current_user: dict = Depends(get_current_user),
):
    filtered = [item for item in PRODUCTS if q.lower() in item["name"].lower()]
    return mock_response(
        domain="catalog",
        action="search_products",
        current_user=current_user,
        data={"query": q, "products": filtered or PRODUCTS},
    )


@search_router.get("/suggestions")
def search_suggestions(
    q: str = Query(default="lap"),
    current_user: dict = Depends(get_current_user),
):
    suggestions = [item["name"] for item in PRODUCTS if q.lower() in item["name"].lower()]
    return mock_response(
        domain="catalog",
        action="search_suggestions",
        current_user=current_user,
        data={"query": q, "suggestions": suggestions or ["Laptop Pro 16"]},
    )


router.include_router(products_router)
router.include_router(categories_router)
router.include_router(search_router)

