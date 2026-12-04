"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, LogOut, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "register";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <p className="text-base text-slate-600">Đang tải trang đăng nhập…</p>
        </main>
      }
    >
      <LoginPageInner />
    </Suspense>
  );
}

/** Logo Google nhiều màu cho nút đăng nhập OAuth. */
function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.3H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l-.1.2 3.4 2.7.2.1c2.2-2 3.9-5 3.9-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.8-2.9c-1 .7-2.4 1.2-4.1 1.2-3.2 0-5.9-2.1-6.8-5l-.2.1-3.6 2.8v.2C3.4 21.5 7.4 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-.1-.2-3.5-2.7-.1.1C.5 8.7 0 10.3 0 12s.5 3.3 1.5 4.9l3.7-2.5z"
      />
      <path
        fill="#EA4335"
        d="M12 4.6c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.4 0 3.4 2.5 1.5 6.3l3.7 2.9c.9-2.9 3.6-4.6 6.8-4.6z"
      />
    </svg>
  );
}

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [oauthBusy, setOauthBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [forbiddenEmail, setForbiddenEmail] = useState<string | null>(null);
  // true = hệ thống chưa có người dùng nào → hiện tab Đăng ký (tạo admin đầu).
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);

  // Lỗi OAuth do route /auth/callback chuyển về (?error=...).
  useEffect(() => {
    const oauthError = searchParams.get("error");
    if (oauthError) setError(oauthError);
  }, [searchParams]);

  // Nếu đã đăng nhập: admin -> /admin, user thường -> thông báo + nút đăng xuất.
  useEffect(() => {
    async function checkSession() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setChecking(false);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profile?.role === "admin") {
        router.replace("/admin");
      } else {
        setForbiddenEmail(user.email ?? "");
        setChecking(false);
      }
    }
    checkSession();
  }, [router]);

  // Tab Đăng ký chỉ tồn tại khi hệ thống chưa có người dùng nào.
  useEffect(() => {
    async function checkNeedsSetup() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.rpc("needs_setup");
        if (error) throw error;
        setNeedsSetup(data === true);
      } catch (err) {
        // Mở khi không kiểm tra được (VD chưa chạy lại admin.sql):
        // vẫn hiện tab Đăng ký để không khóa bước tạo admin đầu tiên.
        console.warn(
          "Không kiểm tra được needs_setup, mặc định hiện tab Đăng ký:",
          err instanceof Error ? err.message : err,
        );
        setNeedsSetup(true);
      }
    }
    checkNeedsSetup();
  }, []);

  // Hệ thống đã có người dùng → ép về tab Đăng nhập.
  useEffect(() => {
    if (needsSetup === false) setMode("login");
  }, [needsSetup]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "register" && needsSetup === false) {
      setError("Hệ thống đã có người dùng, không thể tự đăng ký thêm.");
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const supabase = createClient();
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (!data.session) {
          setMessage(
            "Đăng ký thành công! Vui lòng kiểm tra email để xác nhận tài khoản, sau đó đăng nhập.",
          );
          setMode("login");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user?.id ?? "")
        .single();
      if (profile?.role === "admin") {
        router.replace("/admin");
      } else {
        setForbiddenEmail(user?.email ?? email.trim());
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleLogin() {
    setOauthBusy(true);
    setError(null);
    setMessage(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/login`,
        },
      });
      if (error) throw error;
      // Trình duyệt chuyển sang trang Google; giữ trạng thái busy.
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không đăng nhập được bằng Google, vui lòng thử lại.",
      );
      setOauthBusy(false);
    }
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setForbiddenEmail(null);
    setEmail("");
    setPassword("");
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p className="text-base text-slate-600">Đang kiểm tra đăng nhập…</p>
      </main>
    );
  }

  if (forbiddenEmail) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <ShieldAlert
            className="mx-auto h-12 w-12 text-amber-500"
            aria-hidden
          />
          <h1 className="mt-3 text-xl font-bold text-slate-900">
            Không có quyền quản trị
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Tài khoản <strong>{forbiddenEmail}</strong> của bạn không có quyền
            quản trị.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-base font-semibold text-white hover:bg-sky-700"
            >
              <LogOut className="h-5 w-5" aria-hidden />
              Đăng xuất
            </button>
            <a
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-base font-medium text-slate-700 hover:border-sky-600 hover:text-sky-700"
            >
              Về trang công khai
            </a>
          </div>
        </div>
      </main>
    );
  }

  const showRegister = needsSetup === true;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <KeyRound className="mx-auto h-10 w-10 text-sky-600" aria-hidden />
        <h1 className="mt-2 text-center text-xl font-bold text-slate-900">
          Quản trị Cẩm nang AI Y tế
        </h1>

        {showRegister ? (
          <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            {(["login", "register"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError(null);
                  setMessage(null);
                }}
                className={`min-h-[44px] rounded-md text-base font-medium transition-colors ${
                  mode === m
                    ? "bg-white text-sky-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {m === "login" ? "Đăng nhập" : "Đăng ký"}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-center text-base font-medium text-slate-700">
            Đăng nhập
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-base">
            <span className="font-medium text-slate-700">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="min-h-[48px] rounded-lg border border-slate-300 px-4 text-base focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
          </label>
          <label className="flex flex-col gap-1 text-base">
            <span className="font-medium text-slate-700">Mật khẩu</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="min-h-[48px] rounded-lg border border-slate-300 px-4 text-base focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-base text-green-800">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || oauthBusy}
            className="min-h-[48px] rounded-lg bg-sky-600 px-4 text-base font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
          >
            {busy
              ? "Đang xử lý…"
              : mode === "login"
                ? "Đăng nhập"
                : "Đăng ký tài khoản"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-sm text-slate-400">
          <span className="h-px flex-1 bg-slate-200" aria-hidden />
          hoặc
          <span className="h-px flex-1 bg-slate-200" aria-hidden />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={busy || oauthBusy}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 text-base font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <GoogleIcon />
          {oauthBusy ? "Đang chuyển sang Google…" : "Đăng nhập bằng Google"}
        </button>

        {mode === "register" && showRegister && (
          <p className="mt-3 text-center text-sm italic text-slate-500">
            Tài khoản đăng ký đầu tiên trên hệ thống sẽ tự động được cấp quyền
            Quản trị viên.
          </p>
        )}
        <p className="mt-3 text-center text-sm">
          <a href="/" className="text-sky-700 underline">
            ← Về trang công khai
          </a>
        </p>
      </div>
    </main>
  );
}
