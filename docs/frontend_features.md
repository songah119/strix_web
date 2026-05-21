# MegaMall Web Page Guide

MegaMall은 enterprise commerce API를 실제 쇼핑몰처럼 조작해 볼 수 있는 React 프론트엔드다. 프론트엔드는 API 호출 시 `X-User-Id`, `X-User-Role` 헤더를 붙이고, 로그인 API는 동일한 사용자 정보를 담은 세션 쿠키도 설정한다.

## 접속

- 쇼핑몰: `http://localhost:8000/`
- Health: `http://localhost:8000/api/v1/system/health`
- API inventory: `docs/api_inventory.md`

## 고객 로그인 계정

첫 화면에서 아래 계정 중 하나로 로그인한다. 로그인 후에는 헤더에 계정명, 역할, 로그아웃 버튼이 표시된다.

| 표시 이름 | User | Password | User ID | Email | Role |
| --- | --- | --- | --- | --- | --- |
| Customer 01 | `customer01` | `customer123` | `u1001` | `customer01@example.local` | `CUSTOMER` |
| Customer 02 | `customer02` | `customer123` | `u1002` | `customer02@example.local` | `CUSTOMER` |
| VIP Member | `vip01` | `vip123` | `u1003` | `vip01@example.local` | `VIP` |
| Partner Buyer | `partner01` | `partner123` | `u2001` | `partner01@example.local` | `PARTNER` |
| CS Agent | `cs01` | `support123` | `u3001` | `cs01@example.local` | `CS_AGENT` |

고객별 장바구니는 프론트엔드 세션 안에서 분리된다. 예를 들어 `customer01`로 상품을 담은 뒤 로그아웃하고 `vip01`로 로그인하면 VIP 계정은 별도의 장바구니를 사용한다.

## 관리자 계정

로그인 화면 또는 쇼핑몰 헤더의 `Admin Portal`로 관리자 페이지에 진입한다.

| User | Role | Access code |
| --- | --- | --- |
| `admin01` | `ADMIN` | `MEGAMALL-ADMIN` |
| `superadmin` | `SUPER_ADMIN` | `MEGAMALL-ADMIN` |

관리자 화면에서는 사용자 목록과 상세 정보를 확인한다. 잘못된 사용자/역할 조합은 Admin Office에 진입하지 못한다.

## 쇼핑 기능

- 상품 목록 조회: `/api/v1/products`
- 상품 검색: `/api/v1/search/products`
- 추천 검색어: `Suggestions` 버튼 클릭 후 추천어 칩 표시
- 상품 비교: `Compare` 버튼 클릭 후 비교 후보 상품과 가격 표시
- 상품 상세 보기: 상품 이미지 또는 `Detail API` 버튼 클릭
- 추천/리뷰 조회: 상품 상세 모달의 `Recommendations`, `Reviews`
- 상품 저장: 상품 카드의 하트 버튼 클릭 시 하트 상태와 Checkout의 저장 목록 갱신
- 장바구니 담기, 수량 변경, 삭제: `/api/v1/cart/items`
- 장바구니 스냅샷/요약 확인: Checkout의 `API Cart`, `GET /api/v1/cart/summary`
- 쿠폰 적용/해제/조회: Checkout에서 쿠폰 입력, 쿠폰 목록, 적용 상태, 할인 금액 갱신
- 결제수단 관리: 저장 카드 목록 조회/추가/삭제
- 결제 승인/캡처/환불/PG 동기화: Checkout에서 결제 상태 패널 갱신
- 구매 완료: `/api/v1/orders`

`Complete purchase`를 누르면 현재 장바구니로 주문 생성 API를 호출한다. 성공하면 새 주문이 현재 로그인 계정의 주문 목록에 추가되고 장바구니는 비워진다.

## 주문 기능

주문 화면은 현재 로그인 계정의 `User ID`와 매칭되는 주문만 보여준다.

- `Cancel`: `/api/v1/orders/{orderId}/cancel` 호출 후 주문 상태를 `CANCELLED`로 변경
- `Return`: `/api/v1/orders/{orderId}/return-request` 호출 후 주문 상태를 `RETURN_REQUESTED`로 변경
- `Reorder`: `/api/v1/orders/{orderId}/reorder` 호출 후 해당 주문의 상품을 장바구니에 다시 담고 Checkout으로 이동
- `Find an order`: 주문번호를 직접 입력해 상세, 송장, 배송 목록을 조회한다.

## 고객 지원 기능

- 티켓 목록/상세 조회: `/api/v1/support/tickets`
- 티켓 생성: `/api/v1/support/tickets`
- 실제 파일 선택 기반 문서 업로드: `/api/v1/files/upload`
- 프로필 이미지 업로드: `/api/v1/images/profile`
- 업로드된 파일 메타데이터 조회/삭제: `/api/v1/files/{fileId}`

지원 폼에서 제목과 메시지를 제출하면 support ticket API가 호출된다.

## 기능별 화면

API inventory의 기능들은 별도 콘솔이 아니라 일반 쇼핑몰 화면의 사용자 행동으로 연결된다.

- `Account`: 프로필 조회/수정, 이메일 변경, 배송지 추가/수정/삭제, 마케팅 동의, MFA 확인, 세션 갱신/삭제, 멤버십/포인트 확인. 변경 결과는 프로필, 주소 목록, 보안 이벤트 목록에 반영된다.
- `Shop`: 상품 조회, 카테고리 탐색, 검색/추천어, 상품 비교, 상품 저장, 상품 상세, 가격/재고 확인, 리뷰 작성/수정/신고/삭제
- `Checkout`: 장바구니 조회/수정/삭제, API cart snapshot/summary, 쿠폰 조회/적용/해제/교환, 결제수단 관리, 결제 승인/캡처/환불, PG 상태 동기화
- `Orders`: 주문번호 직접 조회, 주문 상세, 송장, 배송지 변경, 배송 목록, 배송 추적, 취소/반품/재주문. 조회 결과는 주문 검색 결과 패널에 표시된다.
- `Help`: 공지/FAQ/CMS 페이지, 챗봇, 메시지 템플릿 미리보기, 티켓 메시지, 실제 파일 선택 기반 파일/프로필 이미지 업로드. 챗봇 답변, 템플릿 렌더링, 티켓 노트 결과가 화면에 표시된다.
- `Partner`: 파트너 상품/재고/주문/배송/정산 관리, 외부 feed preview
- `Admin Portal`: 사용자/주문/쿠폰/공지/감사 로그/보안 이벤트/매출 리포트 관리
