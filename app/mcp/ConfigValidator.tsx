"use client";

import { useState } from "react";
import { CheckCircle2, ClipboardCheck, XCircle } from "lucide-react";
import { validateMcpConfig, type ConfigCheck } from "@/lib/mcp";

/**
 * Bước tự kiểm tra: user mở file mcp_config.json bằng Notepad/TextEdit,
 * sao chép toàn bộ nội dung vào ô dưới, web chấm từng mục. Chạy hoàn
 * toàn phía trình duyệt, không gửi config đi đâu.
 */
export function ConfigValidator({
  serverKey,
  serverUrl,
  token,
}: {
  serverKey: string;
  serverUrl: string;
  token: string;
}) {
  const [input, setInput] = useState("");
  const [checks, setChecks] = useState<ConfigCheck[] | null>(null);

  const passed = checks !== null && checks.every((c) => c.ok);

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <ClipboardCheck className="h-5 w-5 text-teal-700" aria-hidden />
        Bước kiểm tra: file của bạn đã đúng chưa?
      </p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-base leading-relaxed text-slate-600">
        <li>Mở file cấu hình ở đường dẫn trong hướng dẫn thủ công.</li>
        <li>Sao chép toàn bộ nội dung file (Ctrl+A rồi Ctrl+C).</li>
        <li>Dán vào ô dưới rồi bấm nút kiểm tra.</li>
      </ol>
      <textarea
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setChecks(null);
        }}
        rows={6}
        spellCheck={false}
        placeholder='Dán toàn bộ nội dung file mcp_config.json vào đây…'
        className="mt-3 min-h-[120px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
      />
      <button
        type="button"
        disabled={!input.trim()}
        onClick={() =>
          setChecks(validateMcpConfig(input, { serverKey, serverUrl, token }))
        }
        className="mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-teal-600 px-5 py-2 text-base font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
      >
        <ClipboardCheck className="h-5 w-5" aria-hidden />
        Kiểm tra
      </button>
      {checks && (
        <ul className="mt-3 flex flex-col gap-2">
          {checks.map((check) => (
            <li
              key={check.label}
              className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-base ${
                check.ok
                  ? "border-green-200 bg-green-50 text-green-900"
                  : "border-red-200 bg-red-50 text-red-900"
              }`}
            >
              {check.ok ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              )}
              <span>
                <strong>{check.label}.</strong>
                {check.detail ? ` ${check.detail}` : ""}
              </span>
            </li>
          ))}
          {passed && (
            <li className="rounded-lg border border-teal-600/30 bg-teal-50 px-3 py-2 text-base text-teal-900">
              <strong>Xong!</strong> Nhớ tắt hẳn Antigravity rồi mở lại thì cấu
              hình mới có tác dụng.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
