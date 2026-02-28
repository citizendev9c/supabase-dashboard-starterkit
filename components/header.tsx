"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut } from "lucide-react";
import { MobileSidebar } from "@/components/sidebar";

interface HeaderProps {
  /** 유저 이메일 (서버에서 전달) */
  userEmail?: string;
}

/** 상단 헤더: 모바일 메뉴 + 페이지 타이틀 + 유저 아바타/로그아웃 */
export function Header({ userEmail }: HeaderProps) {
  const router = useRouter();

  // 이메일에서 이니셜 추출 (예: "user@email.com" → "U")
  const initials = userEmail
    ? userEmail.charAt(0).toUpperCase()
    : "?";

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
      {/* 모바일 사이드바 토글 */}
      <MobileSidebar />

      {/* 페이지 타이틀 */}
      <div className="flex-1">
        <h1 className="text-lg font-semibold md:text-xl">대시보드</h1>
      </div>

      {/* 유저 아바타 + 드롭다운 메뉴 */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">계정</p>
              <p className="text-xs leading-none text-muted-foreground">
                {userEmail ?? "알 수 없음"}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
            <LogOut className="mr-2 h-4 w-4" />
            <span>로그아웃</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
