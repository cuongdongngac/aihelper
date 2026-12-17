"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TABS, type TabId } from "@/lib/themes";
import type { TabDifyApp } from "@/lib/types";

const emptyUrls: Record<TabId, string> = {
  tram: "",
  "chuyen-mon": "",
  "ubnd-xa": "",
  "doi-chieu": "",
};

/** Gợi ý chạy migration khi lỗi do thiếu bảng tab_dify_apps. */
function withMigrationHint(message: string): string {
  if (message.includes("tab_dify_apps")) {
    return `${message} (Thiếu bảng tab_dify_apps — hãy chạy tệp supabase/add-tab-dify-urls.sql trong SQL Editor rồi tải lại trang.)`;
  }
  return message;
}

/**
 * Gắn mỗi tab lớn với một App Dify nội bộ (nút "Dùng với AI" trên thẻ
 * prompt mở đúng App của tab đó). Tab nào để trống thì dùng URL mặc định
 * NEXT_PUBLIC_DEFAULT_DIFY_URL, không có nữa thì ẩn nút.
 */
export function TabDifyManager() {
  const [urls, setUrls] = useState<Record<TabId, string>>(emptyUrls);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("tab_dify_apps")
          .select("tab_id, dify_app_url");
        if (error) throw error;
        const next: Record<TabId, string> = { ...emptyUrls };
        for (const row of (data ?? []) as TabDifyApp[]) {
          if (row.tab_id in next) {
            next[row.tab_id as TabId] = row.dify_app_url ?? "";
          }
        }
        setUrls(next);
      } catch (err) {
        setError(
          err instanceof Error
            ? withMigrationHint(err.message)
            : "Không tải được cấu hình Dify.",
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("tab_dify_apps").upsert(
        (Object.keys(urls) as TabId[]).map((tab_id) => ({
          tab_id,
          dify_app_url: urls[tab_id].trim() || null,
        })),
        { onConflict: "tab_id" },
      );
      if (error) throw error;
      setSaved(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? withMigrationHint(err.message)
          : "Không lưu được cấu hình Dify.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">App Dify theo tab</h2>
      <p className="mt-1 text-base text-slate-600">
        Mỗi tab lớn gắn một App nội bộ (web Dify hoặc Antigravity Desktop).
        Tab nào để trống thì dùng URL mặc định, không có nữa thì ẩn nút.
        Link Antigravity khai dạng gọn như{" "}
        <code className="rounded bg-slate-100 px-1">antigravity://chat</code> —
        nội dung prompt sẽ tự gắn vào ô chat khi bấm nút.
      </p>

      {error && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
          {error}
        </p>
      )}
      {saved && (
        <p className="mt-3 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-base text-teal-900">
          Đã lưu. Người dùng tải lại trang là thấy nút trỏ sang App mới.
        </p>
      )}

      {loading ? (
        <p className="mt-4 text-base text-slate-600">Đang tải…</p>
      ) : (
        <form onSubmit={handleSave} className="mt-4 flex flex-col gap-4">
          {TABS.map((tab) => (
            <label key={tab.id} className="flex flex-col gap-1 text-base">
              <span className="text-sm font-medium text-slate-600">
                {tab.name}
                <span className="font-normal text-slate-400">
                  {" "}
                  — {tab.description}
                </span>
              </span>
              <input
                value={urls[tab.id]}
                onChange={(e) =>
                  setUrls((u) => ({ ...u, [tab.id]: e.target.value }))
                }
                placeholder="https://dify.noi-bo.vn/chat/xxx hoặc antigravity://chat"
                inputMode="url"
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-sky-600 focus:outline-none"
              />
            </label>
          ))}
          <div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-sky-600 px-5 text-base font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
            >
              {busy ? "Đang lưu…" : "Lưu cấu hình"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
