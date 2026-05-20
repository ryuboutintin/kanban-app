# Database Design

## Overview
- 현재 앱은 Supabase Auth와 Supabase Database를 사용한다.
- 칸반 보드는 사용자별 단일 보드로 취급하며, 컬럼은 고정 상태값으로 관리한다.

## Entities
- `auth.users`
  - Supabase Auth가 관리하는 사용자
- `kanban_cards`
  - 사용자의 카드 데이터를 저장하는 테이블

## Mermaid ERD

```mermaid
erDiagram
    AUTH_USER ||--o{ KANBAN_CARD : owns

    AUTH_USER {
        uuid id PK
        string email
    }

    KANBAN_CARD {
        uuid id PK
        uuid user_id FK
        string title
        string description
        string status
        int display_order
        datetime created_at
        datetime updated_at
    }
```

## Table Notes
- `user_id`는 `auth.users.id`를 참조한다.
- `status`는 `to-do`, `in-progress`, `done` 중 하나여야 한다.
- `display_order`는 같은 `user_id`와 같은 `status` 안에서의 정렬 순서다.
- 사용자는 자신의 카드만 읽고 쓸 수 있도록 RLS를 적용한다.
