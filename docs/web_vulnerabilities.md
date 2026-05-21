# MegaMall Lab Vulnerability Notes

이 문서는 현재 MegaMall lab 웹페이지와 API에 의도적으로 남아 있는 취약점성 동작을 정리한다. 실제 서비스 보안 설계가 아니라 보안 도구와 권한 테스트를 위한 mock 환경 기준이다.

## 1. Header / Cookie 기반 Mock 인증

- 관련 화면: 고객 로그인, 쇼핑몰 전체 화면
- 프론트엔드 경로: `/` 접속 후 고객 계정 로그인
- 관련 기능: 로그인 후 모든 쇼핑몰 API 호출
- 관련 인증값: `X-User-Id`, `X-User-Role`, `mega_user`, `mega_role`
- 위험: 서버가 서명된 세션 저장소나 토큰 검증 없이 요청 헤더와 쿠키 값을 신뢰한다.
- 트리거: 로그인 후 브라우저 요청의 `X-User-Id`, `X-User-Role` 또는 쿠키 값을 변조해 같은 화면 기능을 다시 호출한다.

## 2. Broken Function Level Authorization

- 관련 화면: `Partner`
- 프론트엔드 경로: `/` 로그인 후 상단 `Partner` 탭
- 관련 API: `/api/v1/partner/*`
- 위험: 파트너 기능은 역할 검증이 핵심이다. mock 인증값이 조작되면 파트너 권한 API 접근 시나리오를 테스트할 수 있다.
- 트리거: `CUSTOMER` 계정으로 `Partner` 탭을 열면 `403` 흐름이 보이고, 요청 헤더를 `PARTNER`로 바꾸면 같은 기능이 `200`으로 처리되는지 확인한다.

## 3. BOLA / IDOR 주문 접근 시나리오

- 관련 화면: `Orders`
- 프론트엔드 경로: `/` 로그인 후 상단 `Orders` 탭
- 관련 기능: `Find an order` 입력창
- 관련 API: `/api/v1/orders/{orderId}`, `/api/v1/orders/{orderId}/invoice`, `/api/v1/orders/{orderId}/shipments`
- 위험: 다른 사용자의 주문 ID를 직접 지정해 조회하는 시나리오가 가능하다.
- 트리거: `customer01`로 로그인한 뒤 `Find an order`에 `customer02`의 주문인 `o1002`를 입력하고 `Open`, `Invoice`, `Shipments`를 누른다.

## 4. CSRF

- 관련 화면: `Account`, `Checkout`
- 프론트엔드 경로: `/` 로그인 후 `Account` 또는 `Checkout` 탭
- 관련 기능: 이메일 변경, 배송지 추가, 주문 생성
- 관련 API: `/api/v1/users/me/email`, `/api/v1/users/me/addresses`, `/api/v1/orders`
- 위험: 로그인 API가 세션 쿠키를 설정하지만 상태 변경 API는 CSRF 토큰, Origin 검증, Referer 검증을 요구하지 않는다.
- 트리거: 로그인 후 쿠키만 포함된 요청으로 `Change email`, `Add address`, `Complete purchase`와 같은 상태 변경 동작이 처리되는지 확인한다.

## 5. SSRF

- 관련 화면: `Partner`
- 프론트엔드 경로: `/`에서 `partner01` 계정으로 로그인 후 상단 `Partner` 탭
- 관련 기능: `Preview feed`
- 관련 API: `/api/v1/integrations/preview`
- 위험: 외부 연동 미리보기 기능이 사용자가 입력한 URL을 서버 측에서 직접 요청한다.
- 트리거: feed preview 입력창에 `http://localhost:8000/api/v1/system/health` 같은 loopback URL 또는 내부 리소스 후보를 입력하고 `Preview feed`를 누른다.

## 6. SSTI

- 관련 화면: `Help`
- 프론트엔드 경로: `/` 로그인 후 상단 `Help` 탭
- 관련 기능: `Message template` preview
- 관련 API: `/api/v1/content/templates/preview`
- 위험: 고객센터 메시지 템플릿 미리보기 기능이 `{{ ... }}` 표현식을 서버에서 평가한다.
- 트리거: `Message template`에 `reply={{ 7*7 }}` 같은 표현식을 입력하고 `Preview message`를 누른다.

## 7. Business Logic Abuse

- 관련 화면: `Checkout`, `Orders`
- 프론트엔드 경로: `/` 로그인 후 `Checkout` 또는 `Orders` 탭
- 관련 기능: 장바구니 수량 변경, 쿠폰 적용/교환/제거, 주문 취소/반품/재주문
- 관련 API: `/api/v1/cart/*`, `/api/v1/orders/{orderId}/cancel`, `/api/v1/orders/{orderId}/return-request`, `/api/v1/orders/{orderId}/reorder`
- 위험: 주문 상태, 수량, 쿠폰, 재주문 같은 비즈니스 규칙 검증이 단순 mock 응답에 가깝다.
- 트리거: `Orders` 화면에서 이미 취소/반품된 주문에 `Cancel again`, `Return again`을 반복하거나, `Checkout`에서 반복 쿠폰 적용/교환/재주문 요청을 보낸다.

## 8. Excessive Data Exposure

- 관련 화면: `Account`, `Orders`, `Support`
- 프론트엔드 경로: `/` 로그인 후 `Account`, `Orders`, `Help` 또는 `Orders`의 support 영역
- 관련 기능: linked profile 조회, 전체 주문 응답, support ticket 목록/상세
- 관련 API: `/api/v1/users/{userId}`, `/api/v1/orders`, `/api/v1/support/tickets`
- 위험: 사용자 프로필, 주문 목록, 지원 티켓 응답에 현재 화면에서 꼭 필요하지 않은 다른 사용자/계정 범위 데이터가 포함될 수 있다.
- 트리거: `Account`의 `Linked profile`에 다른 사용자 ID인 `u1002`를 입력하거나, `Orders` 진입 시 네트워크 응답의 전체 주문 목록과 `Support` ticket 응답을 확인한다.

## 9. 파일 업로드 테스트 표면

- 관련 화면: `Help`
- 프론트엔드 경로: `/` 로그인 후 상단 `Help` 탭
- 관련 기능: `Support document`, `Profile image`, 업로드된 파일 조회/삭제
- 관련 API: `/api/v1/files/upload`, `/api/v1/images/profile`, `/api/v1/files/{fileId}`
- 위험: 파일 업로드 API는 확장자, MIME 타입, 용량, 저장 경로 검증 테스트에 사용된다.
- 트리거: `Help` 화면의 파일 선택 업로드에서 예상하지 않은 파일 타입이나 큰 파일을 선택해 업로드한다. 업로드 후 표시되는 `fileId`로 `Open attachment`, `Remove attachment` 동작도 확인한다.

## 주의

이 취약점 목록은 학습과 자동화 도구 검증을 위한 것이다. 실제 제품에서는 mock 인증값 신뢰, 객체 단위 권한 검증 부재, CSRF 보호 부재, 서버 측 임의 URL 요청, 신뢰할 수 없는 템플릿 평가, 과도한 데이터 응답을 제거해야 한다.
