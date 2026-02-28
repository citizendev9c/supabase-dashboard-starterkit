import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { hasEnvVars } from "@/lib/utils";

/**
 * 인증 + 쉘 래퍼 (서버 컴포넌트)
 * Suspense 내부에서 인증 확인 후 쉘 렌더링
 * 환경 변수 미설정 시 인증 체크 스킵 (mock 모드)
 */
async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  // 환경 변수 미설정 → 인증 스킵, mock 모드로 동작
  if (!hasEnvVars) {
    return <DashboardShell>{children}</DashboardShell>;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  const userEmail = (data.claims as { email?: string }).email;

  return <DashboardShell userEmail={userEmail}>{children}</DashboardShell>;
}

/**
 * 대시보드 레이아웃
 * Suspense 경계로 감싸서 인증 확인 동안 로딩 표시
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <div className="animate-pulse text-muted-foreground">
            로딩 중...
          </div>
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
