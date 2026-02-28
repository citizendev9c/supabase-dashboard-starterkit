"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";

interface DashboardShellProps {
  children: React.ReactNode;
  userEmail?: string;
}

/**
 * 대시보드 쉘 (클라이언트 컴포넌트)
 * 사이드바 접기/펼치기 상태를 관리합니다.
 * Notion의 사이드바처럼 토글 가능합니다.
 */
export function DashboardShell({ children, userEmail }: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* 좌측 사이드바 (데스크톱만) */}
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      {/* 우측 메인 영역 */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* 상단 헤더 */}
        <Header userEmail={userEmail} />

        {/* 콘텐츠 영역 */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
