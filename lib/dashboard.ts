import { createClient } from "@/lib/supabase/server";
import { hasEnvVars } from "@/lib/utils";

// ─── 타입 정의 ────────────────────────────────────────────

/** sales 테이블 행 타입 */
export interface SalesRow {
  id: number;
  order_date: string;
  category: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  customer_name: string | null;
  created_at: string;
}

/** KPI 데이터 */
export interface KPIData {
  totalRevenue: number; // 총매출
  orderCount: number; // 주문 수
  avgOrderValue: number; // 평균 단가
  growthRate: number; // 전월 대비 성장률 (%)
  // 전월 대비 증감률 (개별)
  revenueChange: number;
  orderCountChange: number;
  avgOrderValueChange: number;
}

/** 월별 매출 데이터 */
export interface MonthlySales {
  month: string; // "2025-03" 형태
  label: string; // "3월" 형태
  revenue: number;
}

/** 카테고리별 매출 데이터 */
export interface CategorySales {
  category: string;
  revenue: number;
  percentage: number;
}

// ─── 데이터 fetching 함수 ──────────────────────────────────

/**
 * 전체 매출 데이터 조회
 * 서버 컴포넌트에서 호출
 */
export async function getSalesData(): Promise<SalesRow[]> {
  if (!hasEnvVars) return getMockSalesData();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("sales")
      .select("*")
      .order("order_date", { ascending: false });

    if (error) throw error;
    return data ?? [];
  } catch (e) {
    console.error("매출 데이터 조회 실패, mock 데이터 사용:", e);
    return getMockSalesData();
  }
}

/**
 * KPI 집계 데이터
 * 총매출, 주문수, 평균단가, 전월 대비 성장률 계산
 */
export async function getKPIData(): Promise<KPIData> {
  if (!hasEnvVars) return getMockKPIData();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("sales")
      .select("order_date, total_amount, quantity, unit_price");

    if (error) throw error;
    if (!data || data.length === 0) return getMockKPIData();

    return calculateKPI(data);
  } catch (e) {
    console.error("KPI 데이터 조회 실패, mock 데이터 사용:", e);
    return getMockKPIData();
  }
}

/**
 * 월별 매출 집계
 * Recharts LineChart용 데이터
 */
export async function getMonthlySales(): Promise<MonthlySales[]> {
  if (!hasEnvVars) return getMockMonthlySales();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("sales")
      .select("order_date, total_amount")
      .order("order_date", { ascending: true });

    if (error) throw error;
    if (!data || data.length === 0) return getMockMonthlySales();

    return aggregateMonthly(data);
  } catch (e) {
    console.error("월별 매출 조회 실패, mock 데이터 사용:", e);
    return getMockMonthlySales();
  }
}

/**
 * 카테고리별 매출 집계
 * Recharts PieChart용 데이터
 */
export async function getCategorySales(): Promise<CategorySales[]> {
  if (!hasEnvVars) return getMockCategorySales();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("sales")
      .select("category, total_amount");

    if (error) throw error;
    if (!data || data.length === 0) return getMockCategorySales();

    return aggregateByCategory(data);
  } catch (e) {
    console.error("카테고리별 매출 조회 실패, mock 데이터 사용:", e);
    return getMockCategorySales();
  }
}

/**
 * 최근 주문 N건 조회
 * 테이블 표시용 데이터
 */
export async function getRecentOrders(limit = 10): Promise<SalesRow[]> {
  if (!hasEnvVars) return getMockSalesData().slice(0, limit);

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("sales")
      .select("*")
      .order("order_date", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data ?? [];
  } catch (e) {
    console.error("최근 주문 조회 실패, mock 데이터 사용:", e);
    return getMockSalesData().slice(0, limit);
  }
}

// ─── 집계 유틸리티 함수 ────────────────────────────────────

/** KPI 계산 */
function calculateKPI(
  data: { order_date: string; total_amount: number; quantity: number; unit_price: number }[]
): KPIData {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;

  // 이번 달 데이터
  const currentData = data.filter((d) => d.order_date.startsWith(currentMonth));
  // 지난 달 데이터
  const prevData = data.filter((d) => d.order_date.startsWith(prevMonth));

  const totalRevenue = data.reduce((sum, d) => sum + d.total_amount, 0);
  const orderCount = data.length;
  const avgOrderValue = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;

  const currentRevenue = currentData.reduce((sum, d) => sum + d.total_amount, 0);
  const prevRevenue = prevData.reduce((sum, d) => sum + d.total_amount, 0);

  const currentOrderCount = currentData.length;
  const prevOrderCount = prevData.length;

  const currentAvg = currentOrderCount > 0 ? Math.round(currentRevenue / currentOrderCount) : 0;
  const prevAvg = prevOrderCount > 0 ? Math.round(prevRevenue / prevOrderCount) : 0;

  // 성장률 계산 (전월 대비)
  const growthRate = prevRevenue > 0 ? ((currentRevenue - prevRevenue) / prevRevenue) * 100 : 0;
  const revenueChange = prevRevenue > 0 ? ((currentRevenue - prevRevenue) / prevRevenue) * 100 : 0;
  const orderCountChange =
    prevOrderCount > 0 ? ((currentOrderCount - prevOrderCount) / prevOrderCount) * 100 : 0;
  const avgOrderValueChange = prevAvg > 0 ? ((currentAvg - prevAvg) / prevAvg) * 100 : 0;

  return {
    totalRevenue,
    orderCount,
    avgOrderValue,
    growthRate: Math.round(growthRate * 10) / 10,
    revenueChange: Math.round(revenueChange * 10) / 10,
    orderCountChange: Math.round(orderCountChange * 10) / 10,
    avgOrderValueChange: Math.round(avgOrderValueChange * 10) / 10,
  };
}

/** 월별 매출 집계 */
function aggregateMonthly(
  data: { order_date: string; total_amount: number }[]
): MonthlySales[] {
  const monthMap = new Map<string, number>();

  for (const row of data) {
    const month = row.order_date.slice(0, 7); // "2025-03"
    monthMap.set(month, (monthMap.get(month) ?? 0) + row.total_amount);
  }

  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, revenue]) => ({
      month,
      label: `${parseInt(month.split("-")[1])}월`,
      revenue,
    }));
}

/** 카테고리별 매출 집계 */
function aggregateByCategory(
  data: { category: string; total_amount: number }[]
): CategorySales[] {
  const categoryMap = new Map<string, number>();

  for (const row of data) {
    categoryMap.set(row.category, (categoryMap.get(row.category) ?? 0) + row.total_amount);
  }

  const total = Array.from(categoryMap.values()).reduce((sum, v) => sum + v, 0);

  return Array.from(categoryMap.entries())
    .map(([category, revenue]) => ({
      category,
      revenue,
      percentage: total > 0 ? Math.round((revenue / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

// ─── Mock 데이터 (Supabase 미연결 시 fallback) ─────────────

function getMockSalesData(): SalesRow[] {
  return [
    { id: 1, order_date: "2026-02-14", category: "강의", product_name: "n8n + Supabase 통합 강의", quantity: 10, unit_price: 400000, total_amount: 4000000, customer_name: "장팀장", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 2, order_date: "2026-02-03", category: "광고", product_name: "뉴스레터 스폰서", quantity: 1, unit_price: 1000000, total_amount: 1000000, customer_name: "임매니저", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 3, order_date: "2026-01-25", category: "컨설팅", product_name: "CRM 자동화 구축", quantity: 1, unit_price: 4000000, total_amount: 4000000, customer_name: "박사장", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 4, order_date: "2026-01-10", category: "강의", product_name: "Make 시나리오 워크숍", quantity: 8, unit_price: 500000, total_amount: 4000000, customer_name: "이매니저", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 5, order_date: "2025-12-18", category: "컨설팅", product_name: "2026 자동화 전략 수립", quantity: 1, unit_price: 5000000, total_amount: 5000000, customer_name: "윤대표", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 6, order_date: "2025-12-05", category: "강의", product_name: "AI 자동화 연말 특강", quantity: 25, unit_price: 250000, total_amount: 6250000, customer_name: "송매니저", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 7, order_date: "2025-11-20", category: "광고", product_name: "툴 리뷰 협찬", quantity: 1, unit_price: 1800000, total_amount: 1800000, customer_name: "오담당", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 8, order_date: "2025-11-02", category: "컨설팅", product_name: "Supabase 대시보드 구축", quantity: 1, unit_price: 4500000, total_amount: 4500000, customer_name: "김대표", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 9, order_date: "2025-10-15", category: "강의", product_name: "Claude 고급 활용", quantity: 12, unit_price: 450000, total_amount: 5400000, customer_name: "정팀장", created_at: "2026-02-28T00:00:00.000Z" },
    { id: 10, order_date: "2025-10-01", category: "광고", product_name: "유튜브 브랜디드 콘텐츠", quantity: 1, unit_price: 2500000, total_amount: 2500000, customer_name: "최마케터", created_at: "2026-02-28T00:00:00.000Z" },
  ];
}

function getMockKPIData(): KPIData {
  return {
    totalRevenue: 78750000,
    orderCount: 24,
    avgOrderValue: 3281250,
    growthRate: 12.5,
    revenueChange: 12.5,
    orderCountChange: 0,
    avgOrderValueChange: 12.5,
  };
}

function getMockMonthlySales(): MonthlySales[] {
  return [
    { month: "2025-03", label: "3월", revenue: 5500000 },
    { month: "2025-04", label: "4월", revenue: 7000000 },
    { month: "2025-05", label: "5월", revenue: 5500000 },
    { month: "2025-06", label: "6월", revenue: 5500000 },
    { month: "2025-07", label: "7월", revenue: 7200000 },
    { month: "2025-08", label: "8월", revenue: 6800000 },
    { month: "2025-09", label: "9월", revenue: 8750000 },
    { month: "2025-10", label: "10월", revenue: 7900000 },
    { month: "2025-11", label: "11월", revenue: 6300000 },
    { month: "2025-12", label: "12월", revenue: 11250000 },
    { month: "2026-01", label: "1월", revenue: 8000000 },
    { month: "2026-02", label: "2월", revenue: 5000000 },
  ];
}

function getMockCategorySales(): CategorySales[] {
  return [
    { category: "컨설팅", revenue: 41500000, percentage: 52.7 },
    { category: "강의", revenue: 27150000, percentage: 34.5 },
    { category: "광고", revenue: 10100000, percentage: 12.8 },
  ];
}
