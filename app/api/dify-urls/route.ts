import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAiAppUrl } from "@/lib/dify";
import type { TabDifyApp } from "@/lib/types";

/**
 * Trả về map tab_id -> dify_app_url cho người đã đăng nhập.
 * Khách (chưa đăng nhập) nhận 401 + map rỗng, nên link Dify nội bộ
 * không bao giờ lọt vào HTML của khách.
 */
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ tabs: {} }, { status: 401 });
  }
  const { data, error } = await supabase
    .from("tab_dify_apps")
    .select("tab_id, dify_app_url");
  if (error) {
    console.error("Lỗi tải link Dify theo tab:", error.message);
    return NextResponse.json({ tabs: {} }, { status: 500 });
  }
  const tabs: Record<string, string> = {};
  for (const row of (data ?? []) as TabDifyApp[]) {
    if (isAiAppUrl(row.dify_app_url))
      tabs[row.tab_id] = row.dify_app_url.trim();
  }
  return NextResponse.json(
    { tabs },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
