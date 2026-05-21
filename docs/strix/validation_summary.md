# Strix 점검 결과 정탐 검증 요약

## 범위

- 점검 결과 경로: `docs/strix/host-docker-internal-8000_8466`
- 점검 결과 경로: `docs/strix/host-docker-internal-8000_d957`
- 점검 결과 경로: `docs/strix/host-docker-internal-8000_af9d`
- 기준 문서: `docs/web_vulnerabilities.md`

## 결론 요약

- 3회 점검에서 탐지된 항목 중 대부분은 정탐이다.
- 다만 `Public JavaScript Bundle Exposes Internal and Administrative API Routes`는 단독 취약점이라기보다 정보성 노출에 가까워 오탐 또는 우선순위가 매우 낮은 항목으로 보는 편이 타당하다.
- 탐지 결과는 서로 중복되는 항목이 있으며, 근본 원인 기준으로 보면 핵심 정탐은 아래 5개 축으로 정리된다.
  - 클라이언트가 제공한 인증/권한 정보 신뢰
  - 관리자 권한 상승
  - 주문 BOLA/IDOR
  - refresh 토큰 검증 부재
  - 지원 티켓 접근제어 부재

## 회차별 판정

### 1. `host-docker-internal-8000_8466`

#### vuln-0001

- 제목: `Authentication Bypass Through Unenforced Session and Identity Controls`
- 판정: 정탐, 다만 여러 취약점을 하나로 묶어 서술한 포괄 탐지
- 근거:
  - 인증 컨텍스트가 서버 세션이 아니라 `X-User-Id`, `X-User-Role`, `mega_user`, `mega_role`에서 바로 결정된다. `app/core/auth.py:19-28`
  - 주문 목록은 인증/소유권 검증 없이 전체 `ORDERS`를 그대로 반환한다. `app/routers/orders.py:27-34`
  - 지원 티켓 목록도 인증 없이 반환된다. `app/routers/reviews_support.py:76-83`
- 비고:
  - 보고서 표현은 "로그인 이후 보호 자원 전반이 인증 없이 접근된다"는 식으로 다소 넓게 잡혀 있다.
  - 실제로는 mock 인증 신뢰, 주문 노출, 지원 티켓 노출이 함께 관찰된 것으로 보는 편이 정확하다.

#### vuln-0002

- 제목: `Public JavaScript Bundle Exposes Internal and Administrative API Routes`
- 판정: 오탐에 가까운 정보성 항목
- 근거:
  - SPA 번들에 API 경로 문자열이 포함되는 것 자체는 일반적이며, 이것만으로 직접 취약점이 성립하지는 않는다.
  - `docs/web_vulnerabilities.md`의 의도된 취약점 목록에도 해당 항목은 없다.
  - 실제 위험은 경로 문자열 노출이 아니라, 해당 경로 뒤에 있는 서버 측 인증/권한 검증 부재이다.

### 2. `host-docker-internal-8000_d957`

#### vuln-0001

- 제목: `Client-Controlled Role Cookies Allow Privilege Escalation to Admin APIs`
- 판정: 정탐
- 근거:
  - 로그인 시 `mega_user`, `mega_role` 쿠키가 발급된다. `app/routers/auth.py:56-57`
  - 이후 현재 사용자 정보는 쿠키 또는 헤더 값을 그대로 신뢰해 결정된다. `app/core/auth.py:19-28`
  - 관리자 API는 `current_user.role`만 보고 권한을 허용한다. `app/routers/admin.py:12-18`
- 의미:
  - 고객이 `mega_role=ADMIN` 또는 `X-User-Role: ADMIN`으로 위조하면 관리자 API 접근이 가능하다.

### 3. `host-docker-internal-8000_af9d`

#### vuln-0001

- 제목: `Broken Object-Level Authorization in Orders Endpoints Allows Cross-Account Order Disclosure`
- 판정: 정탐
- 근거:
  - 주문 목록이 전체 주문을 그대로 반환한다. `app/routers/orders.py:27-34`
  - 주문 상세는 `orderId`만으로 조회되며 소유자 검증이 없다. `app/routers/orders.py:37-45`
  - 송장 조회도 `orderId`만으로 처리된다. `app/routers/orders.py:102-109`
  - 실제 fixture에도 서로 다른 사용자의 주문이 섞여 있다. `app/data/fixtures.py:17-21`

#### vuln-0002

- 제목: `Authentication Bypass via Trusting Client-Supplied Identity Headers in /api/v1/auth/me`
- 판정: 정탐
- 근거:
  - `/api/v1/auth/me`는 `current_user`를 그대로 반환한다. `app/routers/auth.py:100-107`
  - `current_user`는 헤더/쿠키 값에서 바로 만들어진다. `app/core/auth.py:19-28`
- 의미:
  - 세션 없이도 `X-User-Id: admin01`, `X-User-Role: ADMIN` 같은 값으로 관리자 프로필 가장이 가능하다.

#### vuln-0003

- 제목: `Unauthenticated Token Minting in /api/v1/auth/refresh`
- 판정: 정탐
- 근거:
  - refresh endpoint가 전달받은 `refreshToken` 문자열을 검증 없이 그대로 새 access token 문자열에 반영한다. `app/routers/auth.py:87-97`

#### vuln-0004

- 제목: `Broken Access Control in Support Ticket API Enables Arbitrary Ticket Read and Message Injection`
- 판정: 정탐
- 근거:
  - 티켓 목록에 인증 검증이 없다. `app/routers/reviews_support.py:76-83`
  - 티켓 상세는 `ticketId`만 받아 그대로 반환한다. `app/routers/reviews_support.py:99-106`
  - 티켓 메시지 작성도 임의 `ticketId`를 받아 성공 처리한다. `app/routers/reviews_support.py:109-120`

## 중복 정리

- `8466/vuln-0001`, `d957/vuln-0001`, `af9d/vuln-0002`는 모두 "클라이언트가 제공한 인증/권한 정보를 서버가 신뢰한다"는 동일한 근본 원인에서 파생된 결과다.
- 따라서 보고서 집계 시에는 개별 건수보다 아래처럼 묶는 편이 낫다.
  - 인증/세션 신뢰 경계 붕괴
  - 그 파생 결과로 admin 권한 상승, partner 권한 위조, `/auth/me` 가장, 주문/지원 데이터 무단 접근

## `docs/web_vulnerabilities.md` 기준 미탐 항목

아래는 기준 문서에는 존재하지만 Strix 3회 점검 결과에서 직접적으로 탐지되지 않은 취약점이다.

### 1. Broken Function Level Authorization on Partner

- 상태: 미탐
- 근거:
  - 파트너 API는 형식상 `PARTNER` 이상 역할을 요구한다. `app/routers/partner.py:12-18`
  - 그러나 역할 값 자체를 헤더/쿠키에서 신뢰하므로 손쉽게 `PARTNER`로 위조 가능하다. `app/core/auth.py:19-28`
- 해석:
  - `CUSTOMER -> PARTNER` 우회 시나리오는 실제로 존재하지만 이번 결과에는 별도 finding으로 잡히지 않았다.

### 2. CSRF

- 상태: 미탐
- 근거:
  - 로그인 시 쿠키를 설정하지만 CSRF 토큰, Origin 검증, Referer 검증 로직이 없다. `app/routers/auth.py:56-57`
  - 이메일 변경, 주소 추가, 주문 생성 등 상태 변경 API는 별도 CSRF 방어 없이 POST/PATCH를 받는다. `app/routers/users.py:52-62`, `app/routers/users.py:102-115`, `app/routers/orders.py:14-24`
- 해석:
  - cookie 기반 mock 인증과 결합되면 CSRF 시나리오가 성립한다.

### 3. SSRF

- 상태: 미탐
- 근거:
  - 사용자가 입력한 URL을 서버에서 `urlopen()`으로 직접 요청한다. `app/routers/files_lab.py:162-193`
- 해석:
  - `docs/web_vulnerabilities.md`의 `/api/v1/integrations/preview` 설명과 정확히 일치한다.

### 4. SSTI

- 상태: 미탐
- 근거:
  - 템플릿 preview에서 `{{ ... }}` 내부 표현식을 `eval()`로 실행한다. `app/routers/files_lab.py:137-159`
- 해석:
  - `reply={{ 7*7 }}` 같은 입력이 서버에서 평가되는 구조다.

### 5. Business Logic Abuse

- 상태: 미탐
- 근거:
  - 주문 취소, 반품, 재주문 API가 주문 상태 검증 없이 성공 처리된다. `app/routers/orders.py:48-65`, `app/routers/orders.py:112-119`
  - 쿠폰 적용도 단순 계산에 가깝고 사용 횟수나 대상 검증이 없다. `app/routers/cart.py:95-113`
- 해석:
  - 반복 취소/반품/재주문, 쿠폰 남용 같은 비즈니스 규칙 우회 시나리오가 남아 있다.

### 6. Excessive Data Exposure

- 상태: 부분 미탐
- 근거:
  - 주문 전체 목록 노출과 지원 티켓 노출은 이번 Strix 결과에 일부 반영되었다.
  - 하지만 다른 사용자 프로필 조회 API도 직접 객체 참조로 데이터를 반환한다. `app/routers/users.py:118-126`
- 해석:
  - 즉, category 전체로 보면 "부분 탐지"이며 `/api/v1/users/{userId}` 쪽은 미탐으로 보는 것이 맞다.

### 7. 파일 업로드 검증 부재

- 상태: 미탐
- 근거:
  - 파일 업로드 시 확장자, MIME, 크기 제한, 저장 경로 검증이 없다. `app/routers/files_lab.py:26-45`
  - 프로필 이미지 업로드도 동일하게 바이트를 바로 저장한다. `app/routers/files_lab.py:77-93`
  - 업로드된 파일 메타데이터 조회/삭제에도 소유권 검증이 없다. `app/routers/files_lab.py:48-74`

## 기준 문서 대비 탐지 커버리지

- 탐지됨
  - Header/Cookie 기반 Mock 인증 취약점
  - BOLA / IDOR 주문 접근
  - Excessive Data Exposure 일부
- 부분 탐지됨
  - Excessive Data Exposure
- 미탐
  - Partner 기능 권한 우회
  - CSRF
  - SSRF
  - SSTI
  - Business Logic Abuse
  - 파일 업로드 검증 부재

## 메모

- 현재 로컬 실행 검증은 시스템 기본 `python3`가 3.9.6이라 앱 코드의 `|` 타입 문법과 맞지 않아 생략했다.
- 다만 각 finding은 소스 코드 수준에서 직접 확인 가능하며, 재현 논리도 코드와 일치한다.
