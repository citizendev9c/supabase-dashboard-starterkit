# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

Supabase 기반 대시보드 스타터킷. Next.js 16 App Router + Tailwind CSS v4 + shadcn/ui (new-york 스타일) + Recharts 차트 + Supabase Auth/DB.

## 개발 명령어

```bash
npm run dev      # 개발 서버 (http://localhost:3000)
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버
npm run lint     # ESLint 실행
```

테스트 프레임워크 미설정 상태.

## 아키텍처

### 라우팅 구조
- `/` → `/dashboard`로 리다이렉트
- `/auth/*` → 인증 관련 (login, sign-up, callback, forgot-password, update-password, confirm, error, sign-up-success)
- `/dashboard` → 메인 대시보드 (인증 필요)
- `/protected` → 보호된 페이지 예시

### 인증 흐름 (Supabase Auth)
- **프록시 기반 인증**: `proxy.ts` (루트) → `lib/supabase/proxy.ts`로 모든 요청 인터셉트 (Next.js 16에서 middleware 대체)
- **공개 경로**: `/`, `/auth/*` — 나머지는 인증 필요
- **서버 클라이언트**: `lib/supabase/server.ts` — SSR에서 쿠키 기반 세션
- **브라우저 클라이언트**: `lib/supabase/client.ts` — 클라이언트 컴포넌트용
- **인증 방식**: Google OAuth + 이메일/비밀번호
- 환경 변수(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) 미설정 시 인증 체크 스킵 + mock 데이터 fallback

### 데이터 패턴
- `lib/dashboard.ts`: Supabase에서 데이터 fetch, 실패 시 mock 데이터 fallback
- 서버 컴포넌트에서 `Promise.all`로 병렬 데이터 로드 + `Suspense`로 스켈레톤 UI

### 서버/클라이언트 컴포넌트 분리
- **서버 컴포넌트**: 페이지(`app/*/page.tsx`), 레이아웃, KPI 카드, 최근 주문 테이블
- **클라이언트 컴포넌트** (`"use client"`): 사이드바(`dashboard-shell.tsx`, `sidebar.tsx`), 헤더, 차트(Recharts), 로그인 폼, 테마 전환

### UI 시스템
- shadcn/ui 컴포넌트는 `components/ui/`에 위치 (Radix UI 기반)
- 새 컴포넌트 추가: `npx shadcn@latest add <component>`
- 스타일 유틸리티: `lib/utils.ts`의 `cn()` (clsx + tailwind-merge)
- Tailwind CSS v4 사용 — `tailwind.config.ts` 없이 `app/globals.css`에서 `@theme` 블록으로 테마 설정

### 상태 관리
- 외부 상태 관리 라이브러리 없음 — `useState`로 로컬 상태만 관리
- 테마: `next-themes` 사용
- 세션: Supabase Auth 쿠키 기반
