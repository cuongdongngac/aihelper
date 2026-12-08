"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buildDifyChatUrl, isDifyChatConfigured } from "@/lib/dify";

// Cache dùng chung giữa mọi thẻ trên trang để không gọi getUser N lần.
let cachedLoggedIn: boolean | null = null;
let pendingLoginCheck: Promise<boolean> | null = null;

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
 * Nút "Chat với Dify" đặt cạnh nút sao chép trên mỗi thẻ prompt.
 * Ràng buộc hiển thị: chỉ khi đã đăng nhập (mọi vai trò) VÀ Dify
 * đã được cấu hình qua biến môi trường (NEXT_PUBLIC_DIFY_CHAT_URL).
 * Khách chưa đăng nhập hoặc Dify chưa cấu hình → không render gì.
 *
 * Khi bấm: vừa mở Dify ở tab mới (kèm nội dung prompt theo env),
 * vừa chép prompt vào clipboard để dự phòng khi Dify chưa có prefill.
 */
export function ChatWithDifyButton({
  text,
  label,
}: {
  text: string;
  label: string;
}) {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    getLoggedIn().then((value) => {
      if (alive) setLoggedIn(value);
    });
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      cachedLoggedIn = null;
      getLoggedIn().then((value) => {
        if (alive) setLoggedIn(value);
      });
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  if (loggedIn !== true || !isDifyChatConfigured()) return null;

  function handleClick() {
    const url = buildDifyChatUrl(text);
    if (!url) return;
    // Chép dự phòng (không chặn mở tab nếu clipboard lỗi).
    void copyToClipboard(text).catch(() => {});
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Chat với Dify: ${label}`}
      aria-label={`Chat với Dify: ${label}`}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-teal-600 hover:text-teal-700"
    >
      <Bot className="h-5 w-5" aria-hidden />
    </button>
  );
}
