# Coding Convention & Collaboration Guide

## 1. General Principles
- 정적 앱 구조를 유지한다.
- 인증과 데이터 저장은 Supabase에 위임한다.
- 인증 상태와 보드 상태를 명확히 분리한다.
- 에러 메시지는 사용자가 이해할 수 있는 문장으로 노출한다.

## 2. File Conventions
- 진입 파일은 `index.html`
- 스타일은 `style.css`
- 앱 로직은 `script.js`
- Supabase 설정은 `supabase-config.js`
- 배포/설정 문서는 `DEPLOY.md`, `SUPABASE.md`에 유지한다.

## 3. HTML Conventions
- 인증과 보드 영역은 별도 섹션으로 분리한다.
- 숨김 상태는 `hidden` 속성으로 토글한다.
- 버튼과 입력은 목적이 드러나는 `id`와 `data-*` 속성을 사용한다.

## 4. CSS Conventions
- 공통 색상과 간격은 CSS 변수로 관리한다.
- 상태 스타일은 클래스 기반으로 처리한다.
- 인증, 보드, 메시지 컴포넌트는 역할 단위로 묶는다.

## 5. JavaScript Conventions
- Supabase 관련 상수와 DOM 참조는 파일 상단에 둔다.
- 인증, 데이터 동기화, 렌더링, 이벤트 핸들러를 함수 단위로 분리한다.
- `onAuthStateChange()` 콜백 안에서는 무거운 비동기 작업을 직접 await 하지 않는다.
- 모든 DB 쓰기 작업은 현재 사용자 기준으로 제한한다.

## 6. Naming Rules
- 변수/함수: `camelCase`
- 상수: `UPPER_SNAKE_CASE`
- CSS 클래스: `kebab-case`
- 데이터 속성: `data-column`, `data-card-list`, `data-auth-mode`

## 7. Collaboration Rules
- 요구사항 변경 시 `PRD.md`, `TED.md`, `Database-Design.md`부터 갱신한다.
- 배포 방식 변경 시 `DEPLOY.md`와 워크플로를 함께 갱신한다.
- Supabase 스키마 변경 시 `SUPABASE.md`와 ERD를 함께 갱신한다.
- 인증 UX 변경 시 `UserFlow.md`와 `Design-System.md`를 함께 갱신한다.
