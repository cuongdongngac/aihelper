"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Category, PromptWithCategories } from "@/lib/types";
import { PromptForm, toFormValue } from "./admin/PromptForm";

// Cache dùng chung giữa mọi thẻ trên trang để không gọi profiles N lần.
let cachedIsAdmin: boolean | null = null;
let pendingAdminCheck: Promise<boolean> | null = null;

async function fetchIsAdmin(): Promise<boolean> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    return profile?.role === "admin";
  } catch {
    return false;
  }
}

function getIsAdmin(): Promise<boolean> {
  if (cachedIsAdmin !== null) return Promise.resolve(cachedIsAdmin);
  if (!pendingAdminCheck) {
    pendingAdminCheck = fetchIsAdmin().then((value) => {
      cachedIsAdmin = value;
      pendingAdminCheck = null;
      return value;
    });
  }
  return pendingAdminCheck;
}

/**
 * Nút sửa nhanh hiện cạnh tiêu đề prompt, chỉ admin mới thấy.
 * Bấm vào bật popup dùng chung PromptForm của trang /admin,
 * lưu xong tự refresh trang công khai (không cần vào /admin).
 */
export function QuickEditPromptButton({
  prompt,
}: {
  prompt: PromptWithCategories;
}) {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [catsError, setCatsError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getIsAdmin().then((value) => {
      if (alive) setIsAdmin(value);
    });
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      cachedIsAdmin = null;
      getIsAdmin().then((value) => {
        if (alive) setIsAdmin(value);
      });
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  // Mở popup mới tải danh mục (luôn tươi), kèm ESC + khóa cuộn nền.
  useEffect(() => {
    if (!open) return;
    let alive = true;
    setCategories(null);
    setCatsError(null);
    (async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("categories")
          .select("id, name, slug, order_index, tab")
          .order("order_index");
        if (error) throw error;
        if (alive) setCategories((data ?? []) as Category[]);
      } catch (err) {
        if (alive)
          setCatsError(
            err instanceof Error ? err.message : "Không tải được danh mục.",
          );
      }
    })();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      alive = false;
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open ]);

  if (isAdmin !== true) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={`Sửa nhanh: ${prompt.title}`}
        aria-label={`Sửa nhanh: ${prompt.title}`}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-sky-600 hover:text-sky-700"
      >
        <Pencil className="h-5 w-5" aria-hidden />
      </button>

      {open &&
        (categories ? (
          <PromptForm
            categories={categories}
            initial={toFormValue(prompt)}
            editingId={prompt.id}
            onClose={() => setOpen(false)}
            onSaved={() => {
              setOpen(false);
              router.refresh();
            }}
          />
        ) : (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-lg">
              {catsError ? (
                <>
                  <p className="text-base text-red-800">{catsError}</p>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="mt-4 min-h-[44px] rounded-lg border border-slate-300 px-5 text-base font-medium text-slate-700"
                  >
                    Đóng
                  </button>
                </>
              ) : (
                <p className="text-base text-slate-600">
                  Đang tải form sửa…
                </p>
              )}
            </div>
          </div>
        ))}
    </>
  );
}
