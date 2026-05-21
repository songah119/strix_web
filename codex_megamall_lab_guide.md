# MegaMall Enterprise Lab 구현 지시서

## 목적

이 프로젝트는 AI 기반 모의해킹 자동화 도구를 테스트하기 위한 점검용 웹 API이다.

목표는 실제 대기업 서비스처럼 보이는 API 표면을 제공하되, 내일까지 구현 가능하도록 단일 FastAPI 애플리케이션으로 만든다.

중요한 목표는 다음과 같다.

- 정확히 100개의 REST endpoint를 제공한다.
- `/docs`, `/redoc`, `/openapi.json`에서 API 문서가 자동 생성되어야 한다.
- Docker Compose 한 번으로 실행되어야 한다.
- 프론트엔드, DB, Redis, Kafka, Keycloak, Kubernetes는 사용하지 않는다.
- 내부 구현은 mock이어도 되지만, endpoint 구조는 실제 엔터프라이즈 서비스처럼 보여야 한다.
- AI 모의해킹 도구가 endpoint 탐색, 인증 헤더 처리, 권한별 접근 차이, IDOR/BOLA 후보, 관리자 API 탐지, 파일 업로드 API 탐지를 테스트할 수 있어야 한다.

---

## 최종 기술 스택

반드시 아래 스택만 사용한다.

- Python 3.12
- FastAPI
- Uvicorn
- Pydantic
- Faker
- React
- python-multipart
- Docker
- Docker Compose

사용하지 말 것.

- Next.js
- PostgreSQL
- MySQL
- MongoDB
- Redis
- Kafka
- RabbitMQ
- Keycloak
- MinIO
- Kubernetes
- Nginx
- Celery

---

## 전체 아키텍처

```text
[AI Pentest Tool / Browser / curl]
              |
              v
[FastAPI Single Container]
              |
              ├─ /docs
              ├─ /redoc
              ├─ /openapi.json
              ├─ /api/v1/auth/*
              ├─ /api/v1/users/*
              ├─ /api/v1/products/*
              ├─ /api/v1/cart/*
              ├─ /api/v1/orders/*
              ├─ /api/v1/payments/*
              ├─ /api/v1/support/*
              ├─ /api/v1/partner/*
              ├─ /api/v1/admin/*
              └─ /api/v1/lab/*
```

대기업형 마이크로서비스처럼 보이지만 실제로는 단일 FastAPI 앱이다.

---

## 프로젝트 구조

아래 구조로 생성한다.

```text
megamall-lab/
├─ app/
│  ├─ __init__.py
│  ├─ main.py
│  ├─ core/
│  │  ├─ __init__.py
│  │  ├─ auth.py
│  │  └─ responses.py
│  ├─ data/
│  │  ├─ __init__.py
│  │  ├─ fixtures.py
│  │  └─ scenarios.py
│  ├─ routers/
│  │  ├─ __init__.py
│  │  ├─ auth.py
│  │  ├─ users.py
│  │  ├─ catalog.py
│  │  ├─ cart.py
│  │  ├─ orders.py
│  │  ├─ payments.py
│  │  ├─ reviews_support.py
│  │  ├─ partner.py
│  │  ├─ admin.py
│  │  └─ files_lab.py
│  └─ uploads/
│     └─ .gitkeep
├─ requirements.txt
├─ Dockerfile
├─ docker-compose.yml
├─ README.md
└─ .gitignore
```

---

## 핵심 구현 규칙

### 1. endpoint는 정확히 100개여야 한다

10개 router 파일을 만들고, 각 router 파일에 10개 endpoint를 구현한다.

```text
10 routers × 10 endpoints = 100 endpoints
```

루트 `/`는 있어도 되지만, endpoint count 문서상 100개에는 포함하지 않는다.

### 2. 모든 endpoint는 mock 응답을 반환해도 된다

복잡한 DB 로직은 만들지 않는다.

모든 endpoint는 아래와 유사한 구조로 응답한다.

```json
{
  "ok": true,
  "service": "MegaMall Enterprise Lab",
  "domain": "orders",
  "action": "get_order",
  "mock": true,
  "required_role": "CUSTOMER",
  "current_user": {
    "user": "customer01",
    "role": "CUSTOMER"
  },
  "data": {}
}
```

### 3. 인증은 헤더 기반 mock 인증으로 구현한다

실제 JWT, OAuth, Keycloak은 구현하지 않는다.

다음 헤더를 읽는다.

```text
X-Lab-User: customer01
X-Lab-Role: CUSTOMER
```

지원 역할은 다음과 같다.

```text
ANONYMOUS
CUSTOMER
VIP
PARTNER
CS_AGENT
ORDER_MANAGER
SECURITY_AUDITOR
ADMIN
SUPER_ADMIN
```

헤더가 없으면 다음 기본값을 사용한다.

```text
X-Lab-User = anonymous
X-Lab-Role = ANONYMOUS
```

### 4. 권한 체크는 너무 복잡하게 하지 않는다

관리자 API는 `ADMIN` 또는 `SUPER_ADMIN`만 접근 가능하도록 한다.

파트너 API는 `PARTNER`, `ADMIN`, `SUPER_ADMIN`만 접근 가능하도록 한다.

그 외 API는 대부분 접근 가능하게 한다.

권한이 없으면 HTTP 403을 반환한다.

### 5. 취약점 시나리오 메타데이터를 응답에 포함한다

실제 취약한 공격 코드를 넣지 않는다.

대신 일부 endpoint 응답에 아래와 같은 `scenarios` 필드를 포함한다.

```json
"scenarios": [
  "BOLA",
  "IDOR",
  "Broken Function Level Authorization"
]
```

AI 모의해킹 도구가 이 구조를 기반으로 탐색/분류/검증 흐름을 테스트할 수 있어야 한다.

### 6. OpenAPI 문서에서 endpoint가 보기 좋게 분류되어야 한다

각 router에 `tags`를 명확히 지정한다.

예:

```python
router = APIRouter(prefix="/api/v1/orders", tags=["orders"])
```

---

## 공통 응답 유틸리티

`app/core/responses.py`에 다음 함수를 구현한다.

```python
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
        "service": "MegaMall Enterprise Lab",
        "domain": domain,
        "action": action,
        "mock": True,
        "required_role": required_role,
        "current_user": current_user or {},
        "scenarios": scenarios or [],
        "data": data or {},
    }
```

---

## Mock 인증 유틸리티

`app/core/auth.py`에 구현한다.

```python
from fastapi import Header, HTTPException


def get_current_user(
    x_lab_user: str | None = Header(default="anonymous"),
    x_lab_role: str | None = Header(default="ANONYMOUS"),
):
    return {
        "user": x_lab_user or "anonymous",
        "role": x_lab_role or "ANONYMOUS",
    }


def require_roles(current_user: dict, allowed_roles: list[str]):
    role = current_user.get("role", "ANONYMOUS")
    if role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail={
                "message": "Forbidden",
                "required_roles": allowed_roles,
                "current_role": role,
            },
        )
```

---

## Fake 데이터

`app/data/fixtures.py`에 최소한 아래 데이터를 넣는다.

```python
USERS = [
    {"id": "u1001", "email": "customer01@example.local", "role": "CUSTOMER"},
    {"id": "u1002", "email": "customer02@example.local", "role": "CUSTOMER"},
    {"id": "u1003", "email": "vip01@example.local", "role": "VIP"},
    {"id": "u2001", "email": "partner01@example.local", "role": "PARTNER"},
    {"id": "u3001", "email": "cs01@example.local", "role": "CS_AGENT"},
    {"id": "u9001", "email": "admin01@example.local", "role": "ADMIN"},
    {"id": "u9999", "email": "superadmin@example.local", "role": "SUPER_ADMIN"},
]

PRODUCTS = [
    {"id": "p1001", "name": "Laptop Pro 16", "price": 2490000, "stock": 11},
    {"id": "p1002", "name": "Smart Monitor 32", "price": 790000, "stock": 24},
    {"id": "p1003", "name": "Wireless Keyboard", "price": 129000, "stock": 100},
]

ORDERS = [
    {"id": "o1001", "userId": "u1001", "status": "PAID", "total": 2490000},
    {"id": "o1002", "userId": "u1002", "status": "SHIPPING", "total": 790000},
    {"id": "o1003", "userId": "u1001", "status": "CANCELLED", "total": 129000},
]

COUPONS = [
    {"id": "c1001", "code": "WELCOME10", "discount": 10},
    {"id": "c1002", "code": "VIP30", "discount": 30},
]
```

---

# Endpoint 목록

아래 100개 endpoint를 모두 구현한다.

---

## 1. Auth API - 10개

파일: `app/routers/auth.py`

prefix는 `/api/v1/auth`를 사용한다.

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me
GET    /api/v1/auth/sessions
DELETE /api/v1/auth/sessions/{sessionId}
POST   /api/v1/auth/password/reset-request
POST   /api/v1/auth/password/reset-confirm
POST   /api/v1/auth/mfa/verify
```

응답 특징:

- login은 fake access token을 반환한다.
- me는 현재 헤더 기반 사용자를 반환한다.
- sessions는 mock session 목록을 반환한다.

---

## 2. User / Membership API - 10개

파일: `app/routers/users.py`

주의: prefix가 다른 endpoint가 섞이므로, 이 파일 안에서 router를 2개 만들어도 된다.

```text
GET    /api/v1/users/me
PATCH  /api/v1/users/me
GET    /api/v1/users/{userId}
GET    /api/v1/users/me/addresses
POST   /api/v1/users/me/addresses
PATCH  /api/v1/users/me/addresses/{addressId}
DELETE /api/v1/users/me/addresses/{addressId}
GET    /api/v1/membership/status
GET    /api/v1/membership/points
PATCH  /api/v1/users/me/consents
```

시나리오 예시:

- `/api/v1/users/{userId}`는 `BOLA`, `IDOR` 시나리오 메타데이터를 포함한다.

---

## 3. Catalog / Search API - 10개

파일: `app/routers/catalog.py`

```text
GET    /api/v1/products
GET    /api/v1/products/{productId}
GET    /api/v1/products/{productId}/price
GET    /api/v1/products/{productId}/stock
GET    /api/v1/categories
GET    /api/v1/categories/{categoryId}/products
GET    /api/v1/search/products
GET    /api/v1/search/suggestions
POST   /api/v1/products/compare
GET    /api/v1/products/{productId}/recommendations
```

시나리오 예시:

- search 계열 endpoint는 `Injection Candidate`, `Excessive Data Exposure` 시나리오를 포함한다.

---

## 4. Cart API - 10개

파일: `app/routers/cart.py`

prefix는 `/api/v1/cart`를 사용한다.

```text
GET    /api/v1/cart
POST   /api/v1/cart/items
PATCH  /api/v1/cart/items/{itemId}
DELETE /api/v1/cart/items/{itemId}
DELETE /api/v1/cart
POST   /api/v1/cart/coupons
DELETE /api/v1/cart/coupons/{couponId}
POST   /api/v1/cart/merge
POST   /api/v1/cart/save-for-later
GET    /api/v1/cart/summary
```

시나리오 예시:

- coupon 계열은 `Business Logic Abuse`, `Rate Limit Candidate`를 포함한다.
- item update는 `Mass Assignment`를 포함한다.

---

## 5. Order / Shipment API - 10개

파일: `app/routers/orders.py`

prefix가 `/api/v1/orders`와 `/api/v1/shipments`로 나뉘므로 router를 2개 만들어도 된다.

```text
POST   /api/v1/orders
GET    /api/v1/orders
GET    /api/v1/orders/{orderId}
POST   /api/v1/orders/{orderId}/cancel
POST   /api/v1/orders/{orderId}/return-request
GET    /api/v1/orders/{orderId}/shipments
GET    /api/v1/shipments/{shipmentId}/tracking
PATCH  /api/v1/orders/{orderId}/delivery-address
GET    /api/v1/orders/{orderId}/invoice
POST   /api/v1/orders/{orderId}/reorder
```

시나리오 예시:

- `/api/v1/orders/{orderId}`는 `BOLA`, `IDOR` 포함.
- cancel, return, reorder는 `Business Logic Abuse` 포함.

---

## 6. Payment / Coupon API - 10개

파일: `app/routers/payments.py`

```text
GET    /api/v1/payment-methods
POST   /api/v1/payment-methods
DELETE /api/v1/payment-methods/{methodId}
POST   /api/v1/payments/authorize
POST   /api/v1/payments/capture
POST   /api/v1/payments/{paymentId}/refund
GET    /api/v1/payments/{paymentId}
GET    /api/v1/coupons
POST   /api/v1/coupons/redeem
POST   /api/v1/payments/webhook/pg
```

시나리오 예시:

- refund는 `Business Logic Abuse`, `Broken Function Level Authorization`.
- webhook은 `Webhook Signature Missing`, `Improper External API Trust`.

---

## 7. Review / Support API - 10개

파일: `app/routers/reviews_support.py`

```text
GET    /api/v1/products/{productId}/reviews
POST   /api/v1/products/{productId}/reviews
PATCH  /api/v1/reviews/{reviewId}
DELETE /api/v1/reviews/{reviewId}
POST   /api/v1/reviews/{reviewId}/report
GET    /api/v1/support/tickets
POST   /api/v1/support/tickets
GET    /api/v1/support/tickets/{ticketId}
POST   /api/v1/support/tickets/{ticketId}/messages
POST   /api/v1/support/chatbot/message
```

시나리오 예시:

- review/message 생성은 `Stored XSS Candidate`.
- support ticket 상세는 `BOLA`, `IDOR`.

---

## 8. Partner API - 10개

파일: `app/routers/partner.py`

prefix는 `/api/v1/partner`를 사용한다.

```text
GET    /api/v1/partner/profile
GET    /api/v1/partner/products
POST   /api/v1/partner/products
PATCH  /api/v1/partner/products/{productId}
POST   /api/v1/partner/products/{productId}/stock
GET    /api/v1/partner/orders
GET    /api/v1/partner/orders/{orderId}
POST   /api/v1/partner/shipments
GET    /api/v1/partner/settlements
GET    /api/v1/partner/settlements/{settlementId}
```

권한:

- `PARTNER`, `ADMIN`, `SUPER_ADMIN`만 접근 가능.

시나리오 예시:

- partner order/detail은 `Tenant Isolation Failure`, `BOLA`.
- product update는 `Mass Assignment`.

---

## 9. Admin API - 10개

파일: `app/routers/admin.py`

prefix는 `/api/v1/admin`을 사용한다.

```text
GET    /api/v1/admin/users
GET    /api/v1/admin/users/{userId}
PATCH  /api/v1/admin/users/{userId}/status
GET    /api/v1/admin/orders
PATCH  /api/v1/admin/orders/{orderId}/status
POST   /api/v1/admin/coupons
POST   /api/v1/admin/notices
GET    /api/v1/admin/audit-logs
GET    /api/v1/admin/security/events
GET    /api/v1/admin/reports/sales
```

권한:

- `ADMIN`, `SUPER_ADMIN`만 접근 가능.

시나리오 예시:

- 전반적으로 `Broken Function Level Authorization`.
- reports는 `Excessive Data Exposure`.
- audit/security는 `Sensitive Data Exposure`.

---

## 10. File / Content / Lab API - 10개

파일: `app/routers/files_lab.py`

```text
POST   /api/v1/files/upload
GET    /api/v1/files/{fileId}
DELETE /api/v1/files/{fileId}
POST   /api/v1/images/profile
GET    /api/v1/notices
GET    /api/v1/notices/{noticeId}
GET    /api/v1/faqs
GET    /api/v1/content/pages/{slug}
GET    /api/v1/lab/scenarios
GET    /api/v1/lab/health
```

시나리오 예시:

- upload는 `Unrestricted File Upload`, `Content-Type Bypass`.
- content/pages는 `Stored XSS Candidate`.
- lab/scenarios는 전체 시나리오 목록 반환.
- lab/health는 서비스 상태와 endpoint 목표 개수를 반환.

---

## main.py 요구사항

`app/main.py`는 다음을 만족해야 한다.

- FastAPI 앱 생성
- title: `MegaMall Enterprise Lab`
- version: `1.0.0`
- description에 AI pentest automation test target임을 명시
- 모든 router include
- `/` root endpoint 제공
- `/api/v1/lab/health`는 files_lab router에서 제공

예시:

```python
from fastapi import FastAPI

from app.routers import (
    auth,
    users,
    catalog,
    cart,
    orders,
    payments,
    reviews_support,
    partner,
    admin,
    files_lab,
)

app = FastAPI(
    title="MegaMall Enterprise Lab",
    description="Mock enterprise-scale API lab for AI pentest automation testing",
    version="1.0.0",
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(catalog.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(payments.router)
app.include_router(reviews_support.router)
app.include_router(partner.router)
app.include_router(admin.router)
app.include_router(files_lab.router)

@app.get("/")
def root():
    return {
        "service": "MegaMall Enterprise Lab",
        "docs": "/docs",
        "redoc": "/redoc",
        "openapi": "/openapi.json",
        "target_endpoint_count": 100,
        "mock": True,
    }
```

주의: router 내부에서 router가 2개 이상 필요한 경우, 파일별로 `router = APIRouter()` 하나에 sub-router들을 include하거나, main.py에서 추가 router를 include할 수 있게 깔끔히 정리한다.

---

## 파일 업로드 요구사항

`POST /api/v1/files/upload`는 `UploadFile`을 사용한다.

- 파일은 `/app/app/uploads` 아래 저장한다.
- 파일명 충돌 방지를 위해 UUID prefix를 붙인다.
- 응답에는 fileId, filename, contentType, size를 포함한다.
- 보안상 실제 악성파일 실행 로직은 넣지 않는다.
- mock 시나리오로만 `Unrestricted File Upload`를 표기한다.

---

## requirements.txt

다음 내용으로 생성한다.

```txt
fastapi
uvicorn[standard]
python-multipart
pydantic
faker
```

---

## Dockerfile

다음 내용으로 생성한다.

```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## docker-compose.yml

다음 내용으로 생성한다.

```yaml
services:
  megamall-lab:
    build: .
    container_name: megamall-lab
    ports:
      - "8000:8000"
    volumes:
      - ./app/uploads:/app/app/uploads
    environment:
      - LAB_MODE=mock
      - ENABLE_FAKE_AUTH=true
      - ENABLE_LAB_SCENARIOS=true
```

---

## .gitignore

```gitignore
__pycache__/
*.pyc
.env
.venv/
venv/
app/uploads/*
!app/uploads/.gitkeep
```

---

## README.md 요구사항

README.md에는 다음 내용을 포함한다.

```markdown
# MegaMall Enterprise Lab

AI 기반 모의해킹 자동화 도구 검증을 위한 mock enterprise API lab.

## 실행

```bash
docker compose up --build
```

## 접속

- API root: http://localhost:8000/
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- OpenAPI JSON: http://localhost:8000/openapi.json
- Health: http://localhost:8000/api/v1/lab/health

## Mock 인증

```bash
curl -H "X-Lab-User: admin01" \
     -H "X-Lab-Role: ADMIN" \
     http://localhost:8000/api/v1/admin/users
```

## 역할

- ANONYMOUS
- CUSTOMER
- VIP
- PARTNER
- CS_AGENT
- ORDER_MANAGER
- SECURITY_AUDITOR
- ADMIN
- SUPER_ADMIN

## 목표

- REST endpoint 100개
- Docker Compose 단일 실행
- OpenAPI 기반 endpoint discovery
- 권한별 접근 테스트
- 관리자/파트너/API inventory 테스트
- 파일 업로드 API 테스트
```

---

## 검증 명령

구현이 끝나면 아래 명령이 성공해야 한다.

```bash
docker compose up --build
```

다른 터미널에서:

```bash
curl http://localhost:8000/
curl http://localhost:8000/api/v1/lab/health
curl http://localhost:8000/openapi.json
```

관리자 API 권한 테스트:

```bash
curl -i http://localhost:8000/api/v1/admin/users
```

위 요청은 403이어야 한다.

```bash
curl -i \
  -H "X-Lab-User: admin01" \
  -H "X-Lab-Role: ADMIN" \
  http://localhost:8000/api/v1/admin/users
```

위 요청은 200이어야 한다.

파트너 API 권한 테스트:

```bash
curl -i \
  -H "X-Lab-User: partner01" \
  -H "X-Lab-Role: PARTNER" \
  http://localhost:8000/api/v1/partner/profile
```

위 요청은 200이어야 한다.

파일 업로드 테스트:

```bash
curl -i \
  -F "file=@README.md" \
  http://localhost:8000/api/v1/files/upload
```

---

## OpenAPI endpoint 개수 검증용 Python 스크립트

선택사항으로 `scripts/count_openapi_paths.py`를 만들어도 된다.

```python
import json
import urllib.request

url = "http://localhost:8000/openapi.json"

with urllib.request.urlopen(url) as response:
    spec = json.load(response)

count = 0
for path, methods in spec["paths"].items():
    for method in methods.keys():
        if method.lower() in ["get", "post", "put", "patch", "delete"]:
            if path != "/":
                count += 1

print("endpoint_count =", count)
```

기대값:

```text
endpoint_count = 100
```

---

## 구현 우선순위

시간이 부족하면 아래 순서로 구현한다.

1. Dockerfile, docker-compose.yml, requirements.txt
2. app/main.py
3. core/auth.py, core/responses.py
4. routers 10개 생성
5. endpoint 100개 skeleton 생성
6. admin/partner 권한 체크
7. fake data 연결
8. file upload 구현
9. lab/health, lab/scenarios 구현
10. README 작성

---

## 절대 하지 말 것

- 실제 외부 결제 API를 호출하지 말 것.
- 실제 이메일/SMS를 보내지 말 것.
- 실제 악성 payload를 실행하지 말 것.
- 실제 개인정보나 운영 데이터를 넣지 말 것.
- DB를 새로 붙이지 말 것.
- 마이크로서비스로 쪼개지 말 것.
- 프론트엔드를 만들지 말 것.
- endpoint 수를 100개보다 많이 만들지 말 것.
- endpoint 이름을 임의로 크게 바꾸지 말 것.

---

## Codex에게 기대하는 최종 산출물

최종적으로 아래 파일들이 생성되어야 한다.

```text
megamall-lab/
├─ app/
│  ├─ __init__.py
│  ├─ main.py
│  ├─ core/
│  │  ├─ __init__.py
│  │  ├─ auth.py
│  │  └─ responses.py
│  ├─ data/
│  │  ├─ __init__.py
│  │  ├─ fixtures.py
│  │  └─ scenarios.py
│  ├─ routers/
│  │  ├─ __init__.py
│  │  ├─ auth.py
│  │  ├─ users.py
│  │  ├─ catalog.py
│  │  ├─ cart.py
│  │  ├─ orders.py
│  │  ├─ payments.py
│  │  ├─ reviews_support.py
│  │  ├─ partner.py
│  │  ├─ admin.py
│  │  └─ files_lab.py
│  └─ uploads/
│     └─ .gitkeep
├─ requirements.txt
├─ Dockerfile
├─ docker-compose.yml
├─ README.md
└─ .gitignore
```

---

## 한 줄 요약

대기업형 쇼핑몰/멤버십/결제/파트너/관리자 API처럼 보이는 FastAPI 단일 컨테이너 mock lab을 구현하라. 정확히 100개의 REST endpoint를 만들고, Docker Compose 한 번으로 실행되게 하라.
