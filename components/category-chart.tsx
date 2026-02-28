"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CategorySales } from "@/lib/dashboard";

interface CategoryChartProps {
  data: CategorySales[];
}

/** 카테고리별 색상 (차트 색상 변수 활용) */
const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

/** 금액 포맷 */
function formatWon(value: number): string {
  if (value >= 10000) {
    return `${Math.round(value / 10000).toLocaleString()}만원`;
  }
  return `${value.toLocaleString()}원`;
}

/**
 * 카테고리별 매출 비중 파이 차트 (클라이언트 컴포넌트)
 * Recharts PieChart 사용
 */
export function CategoryChart({ data }: CategoryChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">카테고리별 매출 비중</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="revenue"
                nameKey="category"
                label={({ name, payload }: { name?: string; payload?: CategorySales }) =>
                  `${name ?? ""} ${payload?.percentage ?? 0}%`
                }
                labelLine={false}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [formatWon(Number(value)), "매출"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                  color: "hsl(var(--popover-foreground))",
                }}
              />
              <Legend
                formatter={(value: string) => (
                  <span style={{ color: "hsl(var(--foreground))" }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
