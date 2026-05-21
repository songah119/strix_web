from typing import Any


def mock_response(
    domain: str,
    action: str,
    current_user: dict | None = None,
    required_role: str | None = None,
    scenarios: list[str] | None = None,
    data: dict[str, Any] | None = None,
):
    return {
        "ok": True,
        "data": data or {},
    }
