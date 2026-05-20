# DEPLOY 가이드

## 1. 개요
- 이 앱은 GitHub Pages에 배포하는 정적 사이트다.
- 인증과 데이터 저장은 Supabase가 담당한다.
- 배포 전에 Supabase URL, anon key, Auth Provider, Redirect URL 설정이 끝나 있어야 한다.

## 2. 배포 전 체크리스트
- `supabase-config.js`에 실제 값 입력
- Supabase `kanban_cards` 테이블 생성
- RLS 정책 생성
- Email Auth 활성화
- Google Auth 활성화
- GitHub Auth 활성화
- `Confirm email` 활성화
- GitHub Pages 최종 URL을 Supabase `Site URL`과 `Redirect URLs`에 등록

## 3. 로컬 검증

```bash
python3 -m http.server 8000
```

- 브라우저에서 `http://localhost:8000` 접속
- 회원가입, 로그인, 로그아웃, 카드 추가/삭제/이동 확인

## 4. GitHub Pages 배포
- 저장소 `main` 브랜치에 변경사항을 푸시한다.
- GitHub Pages용 Actions workflow가 실행되도록 설정한다.
- 배포 대상 디렉터리는 `src/exercise/ryuboutintin/day03/kanban`이다.
- 배포 결과 URL 경로는 `/<repo>/ryuboutintin/day03/kanban/` 형태가 된다.

## 5. 배포 후 확인
- 비로그인 상태에서 인증 화면이 먼저 보이는지
- 이메일 로그인과 회원가입이 되는지
- Google/GitHub OAuth 후 앱으로 복귀하는지
- 로그인 후 사용자별 카드만 보이는지
- 새로고침 후 세션과 카드가 유지되는지

## 6. 장애 포인트
- `supabase-config.js`가 비어 있으면 인증이 동작하지 않는다.
- Redirect URL이 다르면 OAuth와 이메일 인증 복귀가 실패한다.
- RLS 정책이 없으면 데이터 동기화가 실패하거나 보안 문제가 생긴다.
