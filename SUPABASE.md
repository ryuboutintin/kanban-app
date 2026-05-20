# SUPABASE 구성 가이드

## 1. 현재 앱 역할
- 인증은 Supabase Auth를 사용한다.
- 칸반 카드 저장은 Supabase `public.kanban_cards` 테이블을 사용한다.
- 프론트엔드는 정적 `HTML`, `CSS`, `JavaScript`만 사용한다.

## 2. 필요한 설정값
- `supabase-config.js`에 아래 값을 넣어야 한다.
  - `supabaseUrl`
  - `supabaseAnonKey`

예시:

```js
window.KANBAN_CONFIG = {
  supabaseUrl: "https://your-project-id.supabase.co",
  supabaseAnonKey: "your-anon-key",
};
```

## 3. Auth Provider 설정
- `Authentication > Providers > Email` 활성화
- `Confirm email` 활성화
- `Authentication > Providers > Google` 활성화
- `Authentication > Providers > GitHub` 활성화

## 4. URL Configuration
- `Authentication > URL Configuration`에서 `Site URL`과 `Redirect URLs`를 등록한다.
- 최소 등록 대상
  - 로컬: `http://localhost:8000`
  - 배포: `https://<github-username>.github.io/<repo>/ryuboutintin/day03/kanban/`

참고:
- Supabase는 `redirectTo` URL이 허용 목록에 있어야 OAuth와 이메일 인증 리다이렉트를 허용한다.
- 프로덕션에서는 정확한 URL 경로를 등록하는 것이 권장된다.

## 5. SQL Schema

```sql
create extension if not exists pgcrypto;

create table if not exists public.kanban_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null default 'to-do',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint kanban_cards_title_not_blank
    check (char_length(trim(title)) > 0),

  constraint kanban_cards_status_check
    check (status in ('to-do', 'in-progress', 'done'))
);

create index if not exists kanban_cards_user_id_idx
on public.kanban_cards (user_id);

create index if not exists kanban_cards_user_status_order_idx
on public.kanban_cards (user_id, status, display_order);

alter table public.kanban_cards enable row level security;
```

## 6. RLS Policies

```sql
create policy "Users can view their own kanban cards"
on public.kanban_cards
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert their own kanban cards"
on public.kanban_cards
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their own kanban cards"
on public.kanban_cards
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own kanban cards"
on public.kanban_cards
for delete
to authenticated
using (auth.uid() = user_id);
```

## 7. `updated_at` 트리거

```sql
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_kanban_cards_updated_at on public.kanban_cards;

create trigger set_kanban_cards_updated_at
before update on public.kanban_cards
for each row
execute function public.set_updated_at();
```

## 8. 주의사항
- anon key는 클라이언트에 노출될 수 있으므로 RLS가 필수다.
- 기본 메일 발송 한도가 낮을 수 있으므로 테스트 중 메일 제한에 걸릴 수 있다.
- GitHub Pages URL과 로컬 URL 모두 Redirect URLs에 등록하지 않으면 OAuth가 실패할 수 있다.
