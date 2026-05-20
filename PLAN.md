# 인증 기반 칸반 보드 구현 계획

## Summary
정적 웹 앱을 GitHub Pages에 배포 가능한 구조로 유지하면서, Supabase Auth와 Supabase Database를 연동한 개인용 칸반 보드로 확장한다. 사용자는 로그인 페이지와 회원가입 페이지를 통해 Google, GitHub, 이메일로 인증할 수 있고, 로그인 후에만 자신의 칸반 보드를 볼 수 있다.

## Key Changes
- `index.html`
  - 로그인/회원가입 전환 UI와 로그인 후 세션 바, 칸반 보드 영역을 함께 가진다.
  - 보드는 `to-do`, `in-progress`, `done` 3개 컬럼을 유지한다.
  - 컬럼별 카드 추가 폼과 카드 리스트 영역을 제공한다.

- `style.css`
  - 인증 화면, 세션 바, 보드 화면을 모두 포함하는 스타일로 확장한다.
  - 소셜 로그인 버튼, 이메일 인증 폼, 상태 메시지, 보드 상태 스타일을 정의한다.
  - 데스크톱과 모바일 모두 대응한다.

- `script.js`
  - Supabase 클라이언트를 초기화한다.
  - 이메일 회원가입, 이메일 로그인, Google/GitHub OAuth 로그인을 처리한다.
  - 로그인 상태를 감시해 인증 전 화면과 보드 화면을 전환한다.
  - 사용자별 칸반 카드를 Supabase `kanban_cards` 테이블에서 조회, 추가, 삭제, 이동, 재정렬 저장한다.

- 배포 및 설정 파일
  - `supabase-config.js`, `supabase-config.example.js`를 추가한다.
  - GitHub Pages 배포 워크플로를 추가한다.
  - Supabase와 배포 설정 문서를 추가/갱신한다.

## Test Plan
- 비로그인 상태에서 로그인/회원가입 화면만 표시된다.
- 이메일 회원가입 후 인증 안내 메시지가 표시된다.
- 이메일 로그인 성공 시 칸반 보드가 표시된다.
- Google/GitHub 로그인 후 앱으로 복귀해 보드가 열린다.
- 로그인한 사용자만 자신의 카드 목록을 본다.
- 카드 추가, 삭제, 컬럼 간 드래그 이동이 저장된다.
- 새로고침 후 세션과 카드 상태가 복구된다.
- 로그아웃 시 인증 화면으로 돌아간다.

## Assumptions
- Supabase 프로젝트와 GitHub 저장소는 사용자가 이미 보유하고 있다.
- Supabase URL과 anon key는 `supabase-config.js`에 직접 채운다.
- GitHub Pages는 정적 파일 호스팅만 담당하고, 인증과 데이터 저장은 Supabase가 담당한다.
