# MegaMall Enterprise

MegaMall enterprise API + React 쇼핑몰 프론트엔드.

## 실행

```bash
docker compose up --build
```

## 접속

- Frontend Console: http://localhost:8000/
- Health: http://localhost:8000/api/v1/system/health
- API inventory: [docs/api_inventory.md](docs/api_inventory.md)

## 프론트엔드 기능

- 상품 목록, 검색, 상세 보기, 장바구니, 쿠폰, 결제, 주문, 고객 지원 플로우
- 고객 계정 선택 및 계정별 장바구니/주문 분리
- 별도 Admin Portal 진입 및 관리자 권한 검증
- Admin Office 사용자 목록/상세 정보 확인

상세 기능과 계정 정보는 [docs/frontend_features.md](docs/frontend_features.md)에 정리되어 있다.

## Admin Portal

프론트엔드 관리자 화면은 쇼핑몰 헤더의 `Admin Portal` 버튼으로 진입한다. 관리자 계정은 아래 조합만 허용한다.

- `admin01` / `ADMIN` / access code `MEGAMALL-ADMIN`
- `superadmin` / `SUPER_ADMIN` / access code `MEGAMALL-ADMIN`

## API 인증 헤더

```bash
curl -H "X-User-Id: admin01" \
     -H "X-User-Role: ADMIN" \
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

## 구성

- REST endpoint inventory는 `docs/api_inventory.md` 기준으로 관리
- Docker Compose 단일 실행
- 런타임 Swagger/ReDoc/OpenAPI 서비스 비활성화
- 정적 API inventory 문서 제공
- 관리자/파트너/API inventory
- 파일 업로드 API
