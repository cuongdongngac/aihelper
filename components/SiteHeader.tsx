"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  ChevronDown,
  CircleHelp,
  FolderOpen,
  Home,
  LogIn,
  LogOut,
  MessagesSquare,
  Plug,
  Search,
  Settings2,
  Stethoscope,
  UserCircle,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { InstallAppButton } from "./InstallAppButton";

type Account = { email: string; isAdmin: boolean } | null;

const PUBLIC_LINKS = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/tim-kiem", label: "Tìm kiếm câu lệnh", icon: Search },
  { href: "/tro-giup", label: "Trợ giúp & cách dùng", icon: CircleHelp },
];

const ADMIN_LINKS = [
  { href: "/admin?tab=prompts", label: "Kho Prompt", icon: MessagesSquare },
  { href: "/admin?tab=categories", label: "Danh mục", icon: FolderOpen },
  { href: "/admin?tab=dify", label: "App Dify", icon: Bot },
  { href: "/admin?tab=users", label: "Người dùng", icon: Users },
  { href: "/admin?tab=mcp", label: "MCP", icon: Plug },
];

/**
 * Thanh điều hướng chung cho các trang công khai (kiểu holegiapha:
 * một nút menu ngữ cảnh duy nhất, nội dung thay đổi theo vai trò:
 * khách / người dùng / quản trị viên). Tự ẩn ở /login và /admin.
 */
export function SiteHeader({ siteName }: { siteName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState<Account | undefined>(undefined);

  useEffect(() => {
    async function loadAccount() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setAccount(null);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      setAccount({
        email: user.email ?? "",
        isAdmin: profile?.role === "admin",
      });
    }
    loadAccount();
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => loadAccount());
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setAccount(null);
    setOpen(false);
    router.replace("/");
    router.refresh();
  }

  if (pathname === "/login" || pathname.startsWith("/admin")) return null;

  const initial = account?.email ? account.email.charAt(0).toUpperCase() : "?";
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white transition-colors group-hover:bg-teal-700">
            <Stethoscope className="h-6 w-6" aria-hidden />
          </span>
          <span
            className="truncate text-lg font-bold text-slate-900 transition-colors group-hover:text-teal-700 sm:text-xl"
            title={siteName}
          >
            {siteName}
          </span>
        </Link>

        {/* Nút trợ giúp (luôn hiện) + nút cài app (PWA) + menu ngữ cảnh */}
        <div className="relative flex items-center gap-2">
          <Link
            href="/tro-giup"
            aria-current={isActive("/tro-giup") ? "page" : undefined}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-base font-semibold transition-colors sm:px-4 ${
              isActive("/tro-giup")
                ? "border-teal-600 bg-teal-600 text-white"
                : "border-slate-300 bg-white text-teal-700 hover:border-teal-600 hover:bg-teal-50"
            }`}
          >
            <CircleHelp className="h-5 w-5" aria-hidden />
            Trợ giúp
          </Link>
          <InstallAppButton appName={siteName} />
          {account === undefined ? (
            <span className="block h-10 w-16 animate-pulse rounded-full bg-slate-100" />
          ) : (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={account ? "Menu tài khoản" : "Mở menu"}
              className="flex items-center gap-1.5 rounded-full border border-transparent py-1.5 pl-1.5 pr-3 transition-colors hover:border-slate-200 hover:bg-slate-100"
            >
              {account ? (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-lg font-bold text-teal-800 ring-1 ring-teal-600/20">
                  {initial}
                </span>
              ) : (
                <UserCircle className="h-9 w-9 text-slate-400" aria-hidden />
              )}
              <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
                aria-hidden
              />
            </button>
          )}

          {open && account !== undefined && (
            <>
              <button
                type="button"
                aria-hidden
                tabIndex={-1}
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-40 cursor-default"
              />
              <div className="absolute right-0 z-50 mt-2 max-h-[80vh] w-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white py-2 shadow-xl">
                {account && (
                  <div className="border-b border-slate-100 bg-slate-50/60 px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Tài khoản
                    </p>
                    <p className="truncate text-sm font-medium text-slate-900">
                      {account.email}
                    </p>
                  </div>
                )}

                <div className="py-1">
                  {PUBLIC_LINKS.map(({ href, label, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      aria-current={isActive(href) ? "page" : undefined}
                      className={`flex items-center gap-2.5 px-4 py-2.5 text-base font-medium transition-colors ${
                        isActive(href)
                          ? "bg-teal-50 text-teal-800"
                          : "text-slate-700 hover:bg-teal-50 hover:text-teal-800"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                      {label}
                    </Link>
                  ))}

                  {account && (
                    <Link
                      href="/mcp"
                      aria-current={isActive("/mcp") ? "page" : undefined}
                      className={`flex items-center gap-2.5 px-4 py-2.5 text-base font-medium transition-colors ${
                        isActive("/mcp")
                          ? "bg-teal-50 text-teal-800"
                          : "text-slate-700 hover:bg-teal-50 hover:text-teal-800"
                      }`}
                    >
                      <Plug className="h-4 w-4" aria-hidden />
                      MCP của tôi
                    </Link>
                  )}

                  {account?.isAdmin && (
                    <>
                      <div className="px-4 pb-1 pt-3">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-600">
                          <Settings2 className="h-3.5 w-3.5" aria-hidden />
                          Quản trị viên
                        </p>
                      </div>
                      {ADMIN_LINKS.map(({ href, label, icon: Icon }) => (
                        <Link
                          key={href}
                          href={href}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-base font-medium text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-800"
                        >
                          <Icon className="h-4 w-4" aria-hidden />
                          {label}
                        </Link>
                      ))}
                    </>
                  )}

                  <div className="mx-4 my-1 h-px bg-slate-100" />

                  {account ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-base font-medium text-slate-700 transition-colors hover:bg-red-50 hover:text-red-700"
                    >
                      <LogOut className="h-4 w-4" aria-hidden />
                      Đăng xuất
                    </button>
                  ) : (
                    <Link
                      href={`/login?next=${encodeURIComponent(pathname)}`}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-base font-medium text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-800"
                    >
                      <LogIn className="h-4 w-4" aria-hidden />
                      Đăng nhập
                    </Link>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
