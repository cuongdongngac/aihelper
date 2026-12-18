"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bot, ExternalLink, FolderOpen, LogOut, MessagesSquare, Plug, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { McpManager } from "@/components/admin/McpManager";
import { PromptManager } from "@/components/admin/PromptManager";
import { TabDifyManager } from "@/components/admin/TabDifyManager";
import { UserManager } from "@/components/admin/UserManager";

type Tab = "prompts" | "categories" | "dify" | "users" | "mcp";

function isTab(value: string | null): value is Tab {
  return (
    value === "prompts" ||
    value === "categories" ||
    value === "dify" ||
    value === "users" ||
    value === "mcp"
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <p className="text-base text-slate-600">Đang tải trang quản trị…</p>
        </main>
      }
    >
      <AdminPageInner />
    </Suspense>
  );
}

function AdminPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [allowed, setAllowed] = useState(false);
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState<Tab>("prompts");

  // Cho phép menu trỏ thẳng từng thẻ qua /admin?tab=prompts|categories|dify|users|mcp.
  useEffect(() => {
    const t = searchParams.get("tab");
    if (isTab(t)) setTab(t);
  }, [searchParams]);

  function changeTab(next: Tab) {
    setTab(next);
    router.replace(`/admin?tab=${next}`);
  }

  useEffect(() => {
    async function guard() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/admin");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profile?.role !== "admin") {
        router.replace("/login?next=/admin");
        return;
      }
      setEmail(user.email ?? "");
      setAllowed(true);
    }
    guard();
  }, [router]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (!allowed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p className="text-base text-slate-600">Đang kiểm tra quyền quản trị…</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-4">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold text-slate-900">
              Trang Quản trị
            </h1>
            <p className="truncate text-sm text-slate-500">
              Đăng nhập: {email}
            </p>
          </div>
          <a
            href="/tro-giup"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-base font-medium text-slate-700 hover:border-teal-600 hover:text-teal-700"
          >
            Trợ giúp
          </a>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-base font-semibold text-white hover:bg-teal-700"
          >
            <ExternalLink className="h-5 w-5" aria-hidden />
            Xem trang công khai
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-base font-medium text-slate-700 hover:border-red-500 hover:text-red-600"
          >
            <LogOut className="h-5 w-5" aria-hidden />
            Đăng xuất
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6">
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm sm:grid-cols-5">
          <button
            type="button"
            onClick={() => changeTab("prompts")}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg text-base font-semibold ${
              tab === "prompts"
                ? "bg-sky-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <MessagesSquare className="h-5 w-5" aria-hidden />
            Kho Prompt
          </button>
          <button
            type="button"
            onClick={() => changeTab("categories")}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg text-base font-semibold ${
              tab === "categories"
                ? "bg-sky-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FolderOpen className="h-5 w-5" aria-hidden />
            Danh mục
          </button>
          <button
            type="button"
            onClick={() => changeTab("dify")}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg text-base font-semibold ${
              tab === "dify"
                ? "bg-sky-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Bot className="h-5 w-5" aria-hidden />
            App Dify
          </button>
          <button
            type="button"
            onClick={() => changeTab("users")}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg text-base font-semibold ${
              tab === "users"
                ? "bg-sky-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Users className="h-5 w-5" aria-hidden />
            Người dùng
          </button>
          <button
            type="button"
            onClick={() => changeTab("mcp")}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg text-base font-semibold ${
              tab === "mcp"
                ? "bg-sky-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Plug className="h-5 w-5" aria-hidden />
            MCP
          </button>
        </div>

        {tab === "prompts" ? (
          <PromptManager />
        ) : tab === "categories" ? (
          <CategoryManager />
        ) : tab === "dify" ? (
          <TabDifyManager />
        ) : tab === "users" ? (
          <UserManager />
        ) : (
          <McpManager />
        )}
      </main>
    </div>
  );
}
