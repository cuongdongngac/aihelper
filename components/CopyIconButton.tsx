"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Nút sao chép gọn kiểu chatbot: icon nhỏ, bấm xong đổi sang dấu
 * tick xanh trong 2 giây.
 */
export function CopyIconButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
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
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Đã chép! Hãy dán vào AI" : `Sao chép: ${label}`}
      aria-label={copied ? "Đã sao chép" : `Sao chép: ${label}`}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
        copied
          ? "border-green-300 bg-green-50 text-green-700"
          : "border-slate-200 bg-white text-slate-500 hover:border-teal-600 hover:text-teal-700"
      }`}
    >
      {copied ? (
        <Check className="h-5 w-5" aria-hidden />
      ) : (
        <Copy className="h-5 w-5" aria-hidden />
      )}
    </button>
  );
}
