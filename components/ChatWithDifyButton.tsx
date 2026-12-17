"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  buildAntigravityUrl,
  isAiAppUrl,
  isAntigravityUrl,
  resolveDifyAppUrl,
} from "@/lib/dify";

// Cache dùng chung giữa mọi thẻ trên trang.
let cachedLoggedIn: boolean | null = null;
let pendingLoginCheck: Promise<boolean> | null = null;
let cachedTabUrls: Record<string, string> | null = null;
let pendingTabUrlsFetch: Promise<Record<string, string>> | null = null;

async function fetchLoggedIn(): Promise<boolean> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user !== null;
  } catch {
    return false;
  }
}

function getLoggedIn(): Promise<boolean> {
  if (cachedLoggedIn !== null) return Promise.resolve(cachedLoggedIn);
  if (!pendingLoginCheck) {
    pendingLoginCheck = fetchLoggedIn().then((value) => {
      cachedLoggedIn = value;
      pendingLoginCheck = null;
      return value;
    });
  }
  return pendingLoginCheck;
}

/** Map tab_id -> dify_app_url (chỉ session đăng nhập mới lấy được). */
async function fetchTabUrls(): Promise<Record<string, string>> {
  try {
    const res = await fetch("/api/dify-urls", { credentials: "same-origin" });
    if (!res.ok) return {};
    const body = (await res.json()) as { tabs?: unknown };
    if (!body.tabs || typeof body.tabs !== "object") return {};
    const clean: Record<string, string> = {};
    for (const [id, url] of Object.entries(
      body.tabs as Record<string, unknown>,
    )) {
      if (isAiAppUrl(url)) clean[id] = url.trim();
    }
    return clean;
  } catch {
    return {};
  }
}

function getTabUrls(): Promise<Record<string, string>> {
  if (cachedTabUrls !== null) return Promise.resolve(cachedTabUrls);
  if (!pendingTabUrlsFetch) {
    pendingTabUrlsFetch = fetchTabUrls().then((value) => {
      cachedTabUrls = value;
      pendingTabUrlsFetch = null;
      return value;
    });
  }
  return pendingTabUrlsFetch;
}

async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Dự phòng cho trình duyệt cũ / không có quyền clipboard.
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

/**
 * Nút "Dùng với AI" (icon robot) đặt cạnh nút sao chép trên mỗi thẻ prompt.
 * Chỉ hiện khi đã đăng nhập (mọi vai trò) VÀ tab của prompt gắn được một
 * App (URL riêng của tab, hoặc URL mặc định từ biến môi trường).
 * Khách chưa đăng nhập hoặc không có URL → không render gì.
 *
 * Khi bấm: chép TOÀN BỘ nội dung prompt vào clipboard, hiện toast 4 giây,
 * rồi mở App:
 * - Link antigravity:// → mở app Antigravity Desktop (Windows/macOS) với
 *   prompt điền sẵn vào ô chat; prompt dài thì phần tự điền bị cắt bớt
 *   nhưng bản đầy đủ vẫn nằm trong clipboard để dán bù.
 * - Link http(s) (Dify) → mở trong tab trình duyệt mới để dán tay.
 */
export function ChatWithDifyButton({
  text,
  label,
  tabId,
}: {
  text: string;
  label: string;
  tabId: string;
}) {
  const [targetUrl, setTargetUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    async function resolve() {
      const loggedIn = await getLoggedIn();
      if (!loggedIn) {
        if (alive) setTargetUrl(null);
        return;
      }
      const tabUrls = await getTabUrls();
      if (alive) setTargetUrl(resolveDifyAppUrl(tabId, tabUrls));
    }
    resolve();
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      cachedLoggedIn = null;
      cachedTabUrls = null;
      resolve();
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [tabId]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (targetUrl === null) return null;

  async function handleClick() {
    // Luôn chép TOÀN BỘ nội dung trước (không chặn mở app nếu clipboard lỗi).
    await copyToClipboard(text).catch(() => {});
    const url = targetUrl as string;
    if (isAntigravityUrl(url)) {
      const { url: deepLink, truncated } = buildAntigravityUrl(url, text);
      setToast(
        truncated
          ? "Câu lệnh dài nên phần tự điền bị cắt bớt — toàn bộ đã sao chép, bạn dán (Ctrl+V / Cmd+V) bù vào ô chat Antigravity nhé."
          : "Đã mở Antigravity với câu lệnh điền sẵn (bản đầy đủ cũng đã sao chép).",
      );
      // Mở app desktop qua protocol: bấm một thẻ <a> tạm để chạy ổn trên
      // Chrome/Edge/Safari cả Windows lẫn macOS.
      const a = document.createElement("a");
      a.href = deepLink;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    setToast(
      "✅ Đã sao chép câu lệnh! Hãy dán (Ctrl+V) vào ô Prompt Mẫu bên Dify nhé.",
    );
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const isDesktop = isAntigravityUrl(targetUrl);
  const action = isDesktop ? "Mở trong Antigravity" : "Dùng với AI";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title={`${action}: ${label}`}
        aria-label={`${action}: ${label}`}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-teal-600 hover:text-teal-700"
      >
        <Bot className="h-5 w-5" aria-hidden />
      </button>
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[60] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-left text-base text-teal-900 shadow-lg"
        >
          {toast}
        </div>
      )}
    </>
  );
}
