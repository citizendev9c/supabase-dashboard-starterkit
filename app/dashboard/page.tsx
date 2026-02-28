import { Suspense } from "react";
import { KPICards } from "@/components/kpi-cards";
import { SalesChart } from "@/components/sales-chart";
import { CategoryChart } from "@/components/category-chart";
import { RecentOrders } from "@/components/recent-orders";
import {
  getKPIData,
  getMonthlySales,
  getCategorySales,
  getRecentOrders,
} from "@/lib/dashboard";

/** 로딩 스켈레톤 */
function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-lg bg-muted" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 h-[380px] rounded-lg bg-muted" />
        <div className="h-[380px] rounded-lg bg-muted" />
      </div>
      <div className="h-[400px] rounded-lg bg-muted" />
    </div>
  );
}

/**
 * 대시보드 데이터 컴포넌트 (서버 컴포넌트)
 * Suspense 내부에서 데이터를 가져옵니다.
 */
async function DashboardContent() {
  // 서버에서 데이터 병렬 조회
  const [kpiData, monthlySales, categorySales, recentOrders] =
    await Promise.all([
      getKPIData(),
      getMonthlySales(),
      getCategorySales(),
      getRecentOrders(10),
    ]);

  return (
    <div className="space-y-6">
      {/* KPI 카드 */}
      <KPICards data={kpiData} />

      {/* 차트 영역: 라인 차트 + 파이 차트 */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SalesChart data={monthlySales} />
        </div>
        <div>
          <CategoryChart data={categorySales} />
        </div>
      </div>

      {/* 최근 주문 테이블 */}
      <RecentOrders data={recentOrders} />
    </div>
  );
}

/**
 * 대시보드 메인 페이지
 * Suspense로 감싸서 데이터 로딩 중 스켈레톤 표시
 */
export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
