import { redirect } from "next/navigation";

/**
 * 루트 페이지
 * 접속 시 대시보드로 자동 리다이렉트합니다.
 */
export default function Home() {
  redirect("/dashboard");
}
