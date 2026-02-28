import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import type { KPIData } from "@/lib/dashboard";

interface KPICardsProps {
  data: KPIData;
}

/** 증감률 배지 컴포넌트 */
function ChangeBadge({ value }: { value: number }) {
  const isPositive = value > 0;
  const isZero = value === 0;

  return (
    <Badge
      variant="secondary"
      className={
        isZero
          ? "text-muted-foreground"
          : isPositive
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-red-600 dark:text-red-400"
      }
    >
      {isPositive ? "+" : ""}
      {value}%
    </Badge>
  );
}

/** 금액 포맷 (원화) */
function formatCurrency(value: number): string {
  if (value >= 100000000) {
    return `${(value / 100000000).toFixed(1)}억`;
  }
  if (value >= 10000) {
    return `${Math.round(value / 10000).toLocaleString()}만`;
  }
  return value.toLocaleString();
}

/**
 * KPI 카드 4개 (서버 컴포넌트)
 * 총매출, 주문수, 평균단가, 전월대비 성장률
 */
export function KPICards({ data }: KPICardsProps) {
  const cards = [
    {
      title: "총 매출",
      value: `₩${formatCurrency(data.totalRevenue)}`,
      change: data.revenueChange,
      icon: DollarSign,
      description: "전월 대비",
    },
    {
      title: "주문 수",
      value: `${data.orderCount}건`,
      change: data.orderCountChange,
      icon: ShoppingCart,
      description: "전월 대비",
    },
    {
      title: "평균 단가",
      value: `₩${formatCurrency(data.avgOrderValue)}`,
      change: data.avgOrderValueChange,
      icon: BarChart3,
      description: "전월 대비",
    },
    {
      title: "전월 대비 성장률",
      value: `${data.growthRate > 0 ? "+" : ""}${data.growthRate}%`,
      change: data.growthRate,
      icon: TrendingUp,
      description: "매출 기준",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="flex items-center gap-2 mt-1">
              <ChangeBadge value={card.change} />
              <span className="text-xs text-muted-foreground">
                {card.description}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
