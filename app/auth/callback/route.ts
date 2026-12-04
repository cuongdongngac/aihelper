import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Đích redirect sau khi đăng nhập OAuth (Google): đổi `code` lấy session
 * rồi chuyển về trang nội bộ (`?next=`, mặc định /login để phân quyền tiếp).
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/login";
  // Chỉ cho redirect nội bộ để tránh open-redirect.
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") ? next : "/login";

  function backToLogin(message: string) {
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(message)}`, url.origin),
    );
  }

  if (!code) {
    return backToLogin("Thiếu mã xác thực từ Google, vui lòng thử lại.");
  }

  const supabase = createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return backToLogin(`Đăng nhập Google thất bại: ${error.message}`);
  }
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
