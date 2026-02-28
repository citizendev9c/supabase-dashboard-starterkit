# Supabase Dashboard Starter Kit

Supabase + Next.js 16 기반의 모던 웹 대시보드 스타터킷입니다.
클론 후 몇 가지 설정만 하면 바로 사용할 수 있습니다.

## 기술 스택

| 카테고리 | 기술 |
|---------|------|
| 프레임워크 | Next.js 16 (App Router) |
| 스타일링 | Tailwind CSS v4 |
| UI 컴포넌트 | shadcn/ui (new-york) |
| 아이콘 | lucide-react |
| 차트 | Recharts |
| 인증 | Supabase Auth (Google OAuth + 이메일/비밀번호) |
| 데이터베이스 | Supabase (PostgreSQL) |
| 테마 | next-themes (다크모드/라이트모드) |

## 주요 기능

- **반응형 사이드바** - 데스크톱: 접기/펼치기, 모바일: 슬라이드 메뉴
- **Google OAuth 로그인** - 한 번의 클릭으로 로그인
- **Invite Only 모드** - 관리자가 초대한 사용자만 접속 가능
- **KPI 카드** - 총매출, 주문수, 평균단가, 전월 대비 성장률
- **매출 추이 차트** - 월별 매출 라인 차트
- **카테고리 분석** - 카테고리별 매출 비중 파이 차트
- **최근 주문 테이블** - 최신 10건 주문 목록
- **다크모드** - 라이트/다크/시스템 테마 전환
- **Mock 데이터 Fallback** - Supabase 미연결 시에도 샘플 데이터로 동작

---

## 시작하기

### 1단계: 스타터킷 다운로드

이 저장소를 내 프로젝트로 복사합니다.

```bash
# 스타터킷 클론
git clone <이 저장소 URL> my-dashboard
cd my-dashboard
```

> `my-dashboard` 부분을 원하는 프로젝트 폴더명으로 변경하세요.

### 2단계: Git 초기화 (내 프로젝트로 전환)

스타터킷의 git 히스토리를 제거하고, 내 프로젝트의 새로운 git을 시작합니다.

```bash
# 기존 git 히스토리 삭제
rm -rf .git

# 새로운 git 저장소 시작
git init

# 첫 번째 커밋
git add .
git commit -m "init: 대시보드 스타터킷 기반 프로젝트 시작"
```

내 GitHub 저장소에 연결하려면:

```bash
# GitHub에서 새 저장소를 먼저 만든 후
git remote add origin https://github.com/내계정/내저장소.git
git push -u origin main
```

### 3단계: 프로젝트 정보 수정

내 프로젝트에 맞게 아래 파일들을 수정합니다.

#### 3-1. package.json - 프로젝트 이름

`package.json`을 열고 프로젝트 이름과 설명을 수정합니다.

```jsonc
{
  "name": "my-dashboard",          // ← 내 프로젝트 이름으로 변경
  "description": "내 서비스 대시보드", // ← 원하는 설명 추가
  "private": true,
  // ... 나머지는 그대로
}
```

> **수정할 곳**: `name`만 변경하면 됩니다. 나머지(`scripts`, `dependencies` 등)는 건드리지 마세요.

#### 3-2. app/layout.tsx - 사이트 제목

`app/layout.tsx`에서 메타데이터를 수정합니다.

```typescript
export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "내 대시보드",                    // ← 브라우저 탭에 표시되는 제목
  description: "내 서비스 관리 대시보드",    // ← SEO 설명
};
```

#### 3-3. components/sidebar.tsx - 사이드바 로고 텍스트

`components/sidebar.tsx`에서 사이드바 상단 텍스트를 변경합니다.

```typescript
// 데스크톱 사이드바 (약 35번째 줄)
<Link href="/dashboard" className="font-semibold text-sm truncate">
  내 대시보드    {/* ← 변경 */}
</Link>

// 모바일 사이드바 (약 90번째 줄)
<Link href="/dashboard" className="font-semibold text-sm" ...>
  내 대시보드    {/* ← 변경 */}
</Link>
```

### 4단계: 의존성 설치

```bash
npm install
```

### 5단계: Supabase 프로젝트 생성

1. [Supabase 대시보드](https://supabase.com/dashboard)에 접속
2. **New Project** 클릭하여 새 프로젝트 생성
3. 프로젝트 생성 후 **Project Settings > API** 에서 아래 값을 확인:
   - `Project URL` (예: `https://abc123.supabase.co`)
   - `anon / public` 키 (publishable key)

### 6단계: 환경 변수 설정

`.env.example`을 복사하여 `.env.local` 파일을 생성하고, Supabase 값을 입력합니다.

```bash
cp .env.example .env.local
```

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key
```

> **참고**: Supabase 대시보드에서 `NEXT_PUBLIC_SUPABASE_ANON_KEY`로 표시될 수 있습니다. 같은 값입니다.

### 7단계: 데이터베이스 테이블 생성

Supabase 대시보드에서 **SQL Editor**를 열고, 아래 SQL을 전체 복사하여 **Run** 버튼을 클릭합니다.
테이블 생성 + 보안 정책 + 샘플 데이터 24건이 한 번에 설정됩니다.

```sql
-- 매출 데이터 테이블
create table sales (
  id bigint primary key generated always as identity,
  order_date date not null,
  category text not null,
  product_name text not null,
  quantity int not null,
  unit_price int not null,
  total_amount int generated always as (quantity * unit_price) stored,
  customer_name text,
  created_at timestamptz default now()
);

-- RLS 정책: 인증된 사용자만 읽기
alter table sales enable row level security;
create policy "authenticated users can read sales"
on public.sales for select to authenticated using (true);

-- 샘플 데이터 삽입 (최근 12개월)
insert into sales (order_date, category, product_name, quantity, unit_price, customer_name)
values
  ('2025-03-05', '컨설팅', 'AI 자동화 컨설팅', 1, 3000000, '김대표'),
  ('2025-03-12', '강의', '업무자동화 워크숍', 5, 500000, '이매니저'),
  ('2025-04-01', '컨설팅', 'n8n 워크플로우 구축', 1, 5000000, '박사장'),
  ('2025-04-18', '광고', '유튜브 브랜디드 콘텐츠', 1, 2000000, '최마케터'),
  ('2025-05-02', '강의', 'Claude 활용법 강의', 10, 300000, '정팀장'),
  ('2025-05-20', '컨설팅', 'Make 시나리오 설계', 1, 2500000, '한대표'),
  ('2025-06-08', '광고', '툴 리뷰 협찬', 1, 1500000, '오담당'),
  ('2025-06-15', '강의', 'AI 자동화 부트캠프', 20, 200000, '송매니저'),
  ('2025-07-03', '컨설팅', '사내 자동화 진단', 1, 4000000, '윤대표'),
  ('2025-07-22', '강의', 'Supabase 입문 강의', 8, 400000, '장팀장'),
  ('2025-08-10', '광고', '뉴스레터 스폰서', 1, 800000, '임매니저'),
  ('2025-08-25', '컨설팅', 'AI 챗봇 구축', 1, 6000000, '강사장'),
  ('2025-09-05', '강의', 'n8n 마스터클래스', 15, 350000, '조매니저'),
  ('2025-09-18', '컨설팅', '업무 프로세스 자동화', 1, 3500000, '배대표'),
  ('2025-10-01', '광고', '유튜브 브랜디드 콘텐츠', 1, 2500000, '최마케터'),
  ('2025-10-15', '강의', 'Claude 고급 활용', 12, 450000, '정팀장'),
  ('2025-11-02', '컨설팅', 'Supabase 대시보드 구축', 1, 4500000, '김대표'),
  ('2025-11-20', '광고', '툴 리뷰 협찬', 1, 1800000, '오담당'),
  ('2025-12-05', '강의', 'AI 자동화 연말 특강', 25, 250000, '송매니저'),
  ('2025-12-18', '컨설팅', '2026 자동화 전략 수립', 1, 5000000, '윤대표'),
  ('2026-01-10', '강의', 'Make 시나리오 워크숍', 8, 500000, '이매니저'),
  ('2026-01-25', '컨설팅', 'CRM 자동화 구축', 1, 4000000, '박사장'),
  ('2026-02-03', '광고', '뉴스레터 스폰서', 1, 1000000, '임매니저'),
  ('2026-02-14', '강의', 'n8n + Supabase 통합 강의', 10, 400000, '장팀장');
```

> **이 단계를 건너뛰어도 됩니다.** 테이블이 없으면 내장된 mock 데이터로 대시보드가 표시됩니다.

### 8단계: Google OAuth 설정 (선택)

Google 로그인을 사용하려면 아래 설정이 필요합니다.
이메일/비밀번호 로그인만 사용한다면 건너뛰세요.

#### 8-1. Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 프로젝트를 선택하거나 새로 생성
3. **API 및 서비스 > 사용자 인증 정보**로 이동
4. **사용자 인증 정보 만들기 > OAuth 클라이언트 ID** 클릭
5. 애플리케이션 유형: **웹 애플리케이션**
6. **승인된 리디렉션 URI**에 아래 추가:
   ```
   https://<SUPABASE_PROJECT_ID>.supabase.co/auth/v1/callback
   ```
7. 생성된 **Client ID**와 **Client Secret**을 복사

#### 8-2. Supabase Auth 설정

1. Supabase 대시보드 > **Authentication > Providers**
2. **Google** 항목을 찾아 활성화
3. 위에서 복사한 **Client ID**와 **Client Secret**을 입력
4. **Save** 클릭

### 9단계: Invite Only 모드 설정 (선택)

초대받은 사용자만 접속할 수 있도록 제한하려면:

1. Supabase 대시보드 > **Authentication > Settings**
2. **User Signups** 섹션에서 **Allow new users to sign up** 비활성화
3. 사용자 초대 방법:
   - **Authentication > Users** 에서 **Invite user** 클릭
   - 이메일 주소 입력 후 초대 발송
   - 초대받은 사용자는 이메일의 링크를 통해 접속

### 10단계: 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 대시보드를 확인할 수 있습니다.

---

## 설정 요약 체크리스트

```
필수 설정:
  [ ] 스타터킷 클론
  [ ] rm -rf .git && git init (Git 초기화)
  [ ] package.json name 변경
  [ ] app/layout.tsx 제목 변경
  [ ] components/sidebar.tsx 로고 텍스트 변경
  [ ] npm install
  [ ] Supabase 프로젝트 생성
  [ ] .env.local 환경 변수 설정

선택 설정:
  [ ] SQL Editor에서 테이블 + 샘플 데이터 생성
  [ ] Google OAuth 설정 (GCP + Supabase)
  [ ] Invite Only 모드 활성화
  [ ] GitHub 저장소 연결 및 push
```

---

## 프로젝트 구조

```
app/
  layout.tsx                 # 루트 레이아웃 (ThemeProvider)
  page.tsx                   # / → /dashboard 리다이렉트
  globals.css                # Tailwind v4 테마 설정
  auth/
    login/page.tsx           # 로그인 페이지 (Google + 이메일)
    callback/route.ts        # OAuth 콜백 핸들러
    confirm/route.ts         # 이메일 확인 핸들러
    forgot-password/         # 비밀번호 찾기
    update-password/         # 비밀번호 변경
  dashboard/
    layout.tsx               # 사이드바 + 헤더 레이아웃
    page.tsx                 # KPI + 차트 + 테이블

components/
  dashboard-shell.tsx        # 대시보드 쉘 (사이드바 상태 관리)
  sidebar.tsx                # 반응형 사이드바
  header.tsx                 # 상단 헤더 + 유저 메뉴
  kpi-cards.tsx              # KPI 카드 4개
  sales-chart.tsx            # 월별 매출 라인 차트
  category-chart.tsx         # 카테고리별 파이 차트
  recent-orders.tsx          # 최근 주문 테이블
  login-form.tsx             # 로그인 폼 (Google + 이메일)
  theme-switcher.tsx         # 다크모드 전환
  ui/                        # shadcn/ui 컴포넌트

lib/
  dashboard.ts               # 대시보드 데이터 fetching + mock fallback
  utils.ts                   # cn() 유틸리티
  supabase/
    server.ts                # 서버 사이드 Supabase 클라이언트
    client.ts                # 클라이언트 사이드 Supabase 클라이언트
    proxy.ts                 # 세션 관리 + 보호 라우트

proxy.ts                     # Next.js 16 프록시 (middleware 대체)
```

## 커스터마이징 가이드

### 색상 변경

`app/globals.css`의 `:root` 블록에서 HSL 값을 수정합니다.

```css
:root {
  --primary: 0 0% 9%;          /* 메인 색상 */
  --chart-1: 12 76% 61%;       /* 차트 색상 1 */
  /* ... */
}
```

### 사이드바 메뉴 추가

`components/sidebar.tsx`의 `menuItems` 배열에 항목을 추가합니다.

```typescript
const menuItems = [
  { label: "대시보드", href: "/dashboard", icon: LayoutDashboard },
  { label: "새 메뉴",  href: "/dashboard/new", icon: Plus },  // 추가
];
```

### 데이터 소스 변경

`lib/dashboard.ts`의 함수들을 수정하여 자체 테이블 구조에 맞게 조정합니다.

---

## 라이선스

MIT
