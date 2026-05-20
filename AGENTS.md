# AGENTS.md

이 디렉터리는 Supabase 인증과 사용자별 카드 저장을 포함한 정적 칸반 앱이다. 구현과 문서 작업은 아래 규칙을 따른다.

## 1. 목표
- GitHub Pages에 배포 가능한 정적 앱이어야 한다.
- 로그인 전에는 인증 화면만 보여야 한다.
- 로그인 후에만 칸반 보드가 보여야 한다.
- 인증은 Supabase Email, Google, GitHub를 사용한다.
- 카드 데이터는 Supabase `kanban_cards` 테이블에 사용자별로 저장한다.

## 2. 문서 우선순위
1. [PRD.md](./PRD.md)
2. [TED.md](./TED.md)
3. [Database-Design.md](./Database-Design.md)
4. [PLAN.md](./PLAN.md)
5. [TASKS.md](./TASKS.md)
6. [SUPABASE.md](./SUPABASE.md)
7. [DEPLOY.md](./DEPLOY.md)
8. [Design-System.md](./Design-System.md)
9. [Coding-Convention-and-Collaboration-Guide.md](./Coding-Convention-and-Collaboration-Guide.md)
10. [UserFlow.md](./UserFlow.md)

## 3. 구현 범위
- 정적 HTML, CSS, JS만 사용한다.
- 런타임 인증/데이터 저장은 Supabase가 담당한다.
- 직접 백엔드 서버를 추가하지 않는다.
- 고정 컬럼은 `to-do`, `in-progress`, `done`만 사용한다.
- 카드 수정 기능은 현재 범위 밖이다.

## 4. 필수 구현 요소
- 로그인 화면
- 회원가입 화면
- Google/GitHub OAuth
- 이메일 회원가입/로그인
- 세션 복구
- 로그아웃
- 사용자별 카드 조회/추가/삭제/이동
- GitHub Pages 배포 설정

## 5. 설정 규칙
- 실제 Supabase 값은 `supabase-config.js`에 넣는다.
- 샘플 값은 `supabase-config.example.js`에 유지한다.
- 설정이 비어 있으면 앱은 설정 오류 메시지를 보여야 한다.

## 6. 완료 기준
- 인증 흐름이 동작한다.
- 로그인 후 보드가 열린다.
- 카드 변경이 사용자별로 저장된다.
- 문서가 현재 구현과 일치한다.
