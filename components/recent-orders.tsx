import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SalesRow } from "@/lib/dashboard";

interface RecentOrdersProps {
  data: SalesRow[];
}

/** 카테고리별 배지 색상 */
function getCategoryVariant(
  category: string
): "default" | "secondary" | "outline" {
  switch (category) {
    case "컨설팅":
      return "default";
    case "강의":
      return "secondary";
    case "광고":
      return "outline";
    default:
      return "secondary";
  }
}

/** 날짜 포맷 (YYYY-MM-DD → YYYY.MM.DD) */
function formatDate(dateStr: string): string {
  return dateStr.replace(/-/g, ".");
}

/** 금액 포맷 (원화, 콤마 포함) */
function formatCurrency(value: number): string {
  return `₩${value.toLocaleString()}`;
}

/**
 * 최근 주문 테이블 (서버 컴포넌트)
 * shadcn/ui Table 사용
 */
export function RecentOrders({ data }: RecentOrdersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">최근 주문</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>날짜</TableHead>
              <TableHead>카테고리</TableHead>
              <TableHead>상품명</TableHead>
              <TableHead>고객</TableHead>
              <TableHead className="text-right">수량</TableHead>
              <TableHead className="text-right">금액</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                  {formatDate(order.order_date)}
                </TableCell>
                <TableCell>
                  <Badge variant={getCategoryVariant(order.category)}>
                    {order.category}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium max-w-[200px] truncate">
                  {order.product_name}
                </TableCell>
                <TableCell className="text-sm">
                  {order.customer_name ?? "-"}
                </TableCell>
                <TableCell className="text-right text-sm">
                  {order.quantity}
                </TableCell>
                <TableCell className="text-right font-medium whitespace-nowrap">
                  {formatCurrency(order.total_amount)}
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-8"
                >
                  주문 데이터가 없습니다
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
