# Design System

## 1. Visual Direction
- 방향성: 생산성 도구와 인증 앱의 중간 톤
- 키워드: clean, calm, trustworthy, structured

## 2. Color Tokens
- `--color-bg`: `#f4f7fb`
- `--color-surface`: `#ffffff`
- `--color-surface-muted`: `#e9eef5`
- `--color-border`: `#d6deea`
- `--color-text-primary`: `#1f2937`
- `--color-text-secondary`: `#5b6472`
- `--color-todo`: `#2563eb`
- `--color-progress`: `#f59e0b`
- `--color-done`: `#16a34a`
- `--color-danger`: `#b91c1c`

## 3. Typography
- Base font: `'Segoe UI', 'Noto Sans KR', sans-serif`
- Hero title: `32px` 이상
- Auth section title: `24px`
- Column title: `18px`
- Body text: `14px` to `16px`

## 4. Components
- Auth Switcher
  - 로그인/회원가입 화면 전환 버튼
- Auth Panel
  - 소셜 로그인 버튼, 이메일 폼, 상태 메시지 포함
- Session Bar
  - 로그인 계정 정보와 로그아웃 버튼 포함
- Kanban Column
  - 상태명, 카드 수, 카드 추가 폼, 카드 리스트 포함
- Task Card
  - 상태 배지, 제목, 설명, 삭제 버튼 포함

## 5. Interaction States
- Auth Mode Active
  - 선택된 인증 탭 강조
- Form Focus
  - 입력 필드 포커스 강조
- Dragging
  - 카드 반투명 처리
- Drop Target
  - 드롭 컬럼 강조
- Sync Status
  - 정보/성공/경고/오류 메시지 색상 구분

## 6. Layout Rules
- 인증 화면과 보드 화면은 한 페이지 안에서 상태 기반 전환
- 데스크톱에서는 3열 보드
- 모바일에서는 1열 스택

## 7. Accessibility Basics
- 인증 필드는 보이지 않는 레이블을 포함한다.
- 색상뿐 아니라 텍스트와 위치로도 상태를 구분한다.
- 버튼 텍스트는 동작을 직접 설명해야 한다.
