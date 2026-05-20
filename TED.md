# TED (Technical Requirements Document)

## 1. Technical Scope
- 정적 프론트엔드 구조를 유지한다.
- 인증은 Supabase Auth를 사용한다.
- 데이터 저장은 Supabase Database를 사용한다.
- 배포 대상은 GitHub Pages다.
- 백엔드 서버는 직접 구현하지 않는다.

## 2. Architecture
- `index.html`
  - 인증 UI와 로그인 후 보드 UI를 함께 가진 단일 진입점
- `style.css`
  - 인증 화면, 세션 바, 칸반 보드, 상태 메시지 스타일 정의
- `script.js`
  - Supabase 인증, 세션 복구, 사용자별 카드 CRUD 및 드래그 저장 처리
- `supabase-config.js`
  - Supabase URL, anon key 주입
- GitHub Actions workflow
  - 현재 디렉터리를 GitHub Pages 산출물로 배포

## 3. UI Structure Requirements
- 인증 셸 1개
- 로그인 패널 1개
- 회원가입 패널 1개
- 세션 바 1개
- 보드 래퍼 1개
- 고정 컬럼 3개: `to-do`, `in-progress`, `done`
- 컬럼별 추가 폼 1개씩
- 컬럼별 카드 리스트 1개씩

## 4. Auth Requirements
- Supabase JavaScript SDK v2를 브라우저에서 사용한다.
- 이메일 회원가입은 `signUp()`을 사용한다.
- 이메일 로그인은 `signInWithPassword()`를 사용한다.
- Google/GitHub 로그인은 `signInWithOAuth()`를 사용한다.
- 로그아웃은 `signOut({ scope: "local" })`를 사용한다.
- 세션 복구는 `getSession()`과 `onAuthStateChange()`로 처리한다.
- OAuth와 이메일 인증 리다이렉트는 현재 앱 URL로 되돌아와야 한다.

## 5. Data Requirements
- Supabase 테이블명은 `kanban_cards`로 한다.
- 필수 컬럼
  - `id`
  - `user_id`
  - `title`
  - `description`
  - `status`
  - `display_order`
  - `created_at`
  - `updated_at`
- `status`는 `to-do`, `in-progress`, `done`만 허용한다.
- 모든 조회/수정/삭제는 현재 로그인 사용자 `user_id` 기준으로 제한한다.

## 6. State Handling
- 클라이언트 상태는 현재 사용자 정보, 카드 배열, 현재 드래그 카드 ID만 유지한다.
- 컬럼별 순서는 `display_order`로 정규화한다.
- 카드 이동 후 각 상태 컬럼에서 연속된 `display_order`를 다시 계산한다.

## 7. Interaction Requirements
- 로그인 전에는 보드 DOM을 숨긴다.
- 로그인 후에는 인증 DOM을 숨긴다.
- 카드 추가는 컬럼 폼 `submit`으로 처리한다.
- 카드 삭제는 카드 내부 삭제 버튼 클릭으로 처리한다.
- 카드 이동은 HTML5 Drag and Drop API로 처리한다.
- 드롭 시 대상 컬럼 마지막 위치로 append 한다.
- 이동 후 변경된 카드 순서를 Supabase에 `upsert` 한다.

## 8. Deployment Requirements
- GitHub Pages는 정적 파일만 배포한다.
- 배포 URL은 Supabase `Site URL`과 `Redirect URLs`에 등록되어야 한다.
- 로컬 개발 URL도 Redirect URLs에 등록되어야 한다.
- `supabase-config.js`가 비어 있으면 앱은 설정 오류 메시지를 보여야 한다.

## 9. Browser Requirements
- 최신 Chromium 기반 브라우저에서 정상 동작해야 한다.
- `file://` 직접 실행은 OAuth 검증용으로 지원하지 않는다.
- `http://` 또는 `https://` 환경에서 실행해야 한다.

## 10. Technical Acceptance Criteria
- 설정이 올바르면 세션 복구 후 자동 로그인 상태가 반영된다.
- 인증 성공 시 사용자별 보드 데이터만 로드된다.
- 카드 추가, 삭제, 이동 후 DB와 UI가 동기화된다.
- RLS 정책이 없는 경우 앱은 동기화 오류를 표시한다.
- `node --check script.js`가 통과한다.
