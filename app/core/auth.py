from fastapi import Cookie, Header, HTTPException

SUPPORTED_ROLES = [
    "ANONYMOUS",
    "CUSTOMER",
    "VIP",
    "PARTNER",
    "CS_AGENT",
    "ORDER_MANAGER",
    "SECURITY_AUDITOR",
    "ADMIN",
    "SUPER_ADMIN",
]

ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"]
PARTNER_ROLES = ["PARTNER", "ADMIN", "SUPER_ADMIN"]


def get_current_user(
    x_user_id: str | None = Header(default=None, alias="X-User-Id"),
    x_user_role: str | None = Header(default=None, alias="X-User-Role"),
    mega_user: str | None = Cookie(default=None, alias="mega_user"),
    mega_role: str | None = Cookie(default=None, alias="mega_role"),
):
    return {
        "user": x_user_id or mega_user or "anonymous",
        "role": x_user_role or mega_role or "ANONYMOUS",
    }


def require_roles(current_user: dict, allowed_roles: list[str]):
    role = current_user.get("role", "ANONYMOUS")
    if role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail={"message": "Forbidden"},
        )
