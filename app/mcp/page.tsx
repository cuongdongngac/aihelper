import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { detectOsFromUserAgent } from "@/lib/mcp";
import type { McpCredential, McpServer } from "@/lib/types";
import { McpGuide } from "./McpGuide";

export const metadata: Metadata = {
  title: "MCP của tôi",
  description:
    "Danh sách MCP được cấp cho tài khoản của bạn và hướng dẫn cài từng bước cho Antigravity.",
};

/**
 * Trang riêng của từng người dùng: liệt kê MCP được cấp kèm token
 * của chính họ. Khách chưa đăng nhập bị đẩy về /login.
 */
export default async function McpPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/mcp");

  // Đoán sẵn hệ điều hành từ trình duyệt để mở đúng tab hướng dẫn.
  const detectedOs = detectOsFromUserAgent(headers().get("user-agent") ?? "");

  const [{ data: servers }, { data: credentials }] = await Promise.all([
    supabase
      .from("mcp_servers")
      .select(
        "id, slug, display_name, description, transport, server_url, config_template, order_index",
      )
      .eq("is_active", true)
      .order("order_index"),
    // Policy RLS chỉ cho đọc dòng của chính mình và chưa thu hồi.
    supabase
      .from("mcp_credentials")
      .select("server_id, token, label")
      .eq("revoked", false)
      .order("updated_at", { ascending: false }),
  ]);

  const typedServers = (servers ?? []) as McpServer[];
  const tokenByServer = new Map<string, string>();
  for (const cred of (credentials ?? []) as McpCredential[]) {
    if (!tokenByServer.has(cred.server_id)) {
      tokenByServer.set(cred.server_id, cred.token);
    }
  }

  return (
    <McpGuide
      email={user.email ?? ""}
      detectedOs={detectedOs}
      items={typedServers.map((server) => ({
        server,
        token: tokenByServer.get(server.id) ?? null,
      }))}
    />
  );
}
