from typing import Any

from fastapi import APIRouter, Body, Depends

from app.core.auth import get_current_user
from app.core.responses import mock_response

router = APIRouter()
product_reviews_router = APIRouter(tags=["reviews-support"])
reviews_router = APIRouter(prefix="/api/v1/reviews", tags=["reviews-support"])
support_router = APIRouter(prefix="/api/v1/support", tags=["reviews-support"])


@product_reviews_router.get("/api/v1/products/{productId}/reviews")
def list_reviews(productId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="reviews_support",
        action="list_reviews",
        current_user=current_user,
        data={"productId": productId, "reviews": [{"id": "r1001", "rating": 5, "title": "Great"}]},
    )


@product_reviews_router.post("/api/v1/products/{productId}/reviews")
def create_review(
    productId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="reviews_support",
        action="create_review",
        current_user=current_user,
        data={"productId": productId, "reviewId": "r-new", "review": payload or {}},
    )


@reviews_router.patch("/{reviewId}")
def update_review(
    reviewId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="reviews_support",
        action="update_review",
        current_user=current_user,
        data={"reviewId": reviewId, "updated": True, "changes": payload or {}},
    )


@reviews_router.delete("/{reviewId}")
def delete_review(reviewId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="reviews_support",
        action="delete_review",
        current_user=current_user,
        data={"reviewId": reviewId, "deleted": True},
    )


@reviews_router.post("/{reviewId}/report")
def report_review(
    reviewId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="reviews_support",
        action="report_review",
        current_user=current_user,
        data={"reviewId": reviewId, "reported": True, "reason": (payload or {}).get("reason", "abuse")},
    )


@support_router.get("/tickets")
def list_support_tickets(current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="reviews_support",
        action="list_support_tickets",
        current_user=current_user,
        data={"tickets": [{"id": "t1001", "status": "OPEN", "subject": "Refund status"}]},
    )


@support_router.post("/tickets")
def create_support_ticket(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="reviews_support",
        action="create_support_ticket",
        current_user=current_user,
        data={"ticketId": "t-new", "created": True, "ticket": payload or {}},
    )


@support_router.get("/tickets/{ticketId}")
def get_support_ticket(ticketId: str, current_user: dict = Depends(get_current_user)):
    return mock_response(
        domain="reviews_support",
        action="get_support_ticket",
        current_user=current_user,
        data={"ticket": {"id": ticketId, "status": "OPEN", "priority": "HIGH"}},
    )


@support_router.post("/tickets/{ticketId}/messages")
def create_ticket_message(
    ticketId: str,
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="reviews_support",
        action="create_ticket_message",
        current_user=current_user,
        data={"ticketId": ticketId, "messageId": "msg-001", "message": payload or {}},
    )


@support_router.post("/chatbot/message")
def support_chatbot_message(
    payload: dict[str, Any] | None = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    return mock_response(
        domain="reviews_support",
        action="support_chatbot_message",
        current_user=current_user,
        data={
            "input": (payload or {}).get("message", "Where is my order?"),
            "reply": "A support specialist will review your request.",
        },
    )


router.include_router(product_reviews_router)
router.include_router(reviews_router)
router.include_router(support_router)
