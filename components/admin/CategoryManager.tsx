"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TABS, resolveCategoryTab, tabInfo } from "@/lib/themes";
import type { Category } from "@/lib/types";
import { toSlug } from "@/lib/vietnamese";

const emptyForm = { name: "", slug: "", order_index: 0, tab: "tram" };

export function CategoryManager() {
  const [items, setItems] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, slug, order_index, tab")
        .order("order_index", { ascending: true });
      if (error) throw error;
      setItems((data ?? []) as Category[]);
      const { data: links } = await supabase
        .from("prompt_categories")
        .select("category_id");
      const map = new Map<string, number>();
      for (const l of (links ?? []) as { category_id: string }[]) {
        map.set(l.category_id, (map.get(l.category_id) ?? 0) + 1);
      }
      setCounts(map);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tải được danh mục.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(c: Category) {
    setEditingId(c.id);
    setForm({
      name: c.name,
      slug: c.slug,
      order_index: c.order_index,
      tab: resolveCategoryTab(c),
    });
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      setError("Vui lòng nhập tên và slug.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        order_index: Number(form.order_index) || 0,
        tab: form.tab,
      };
      if (editingId) {
        const { error } = await supabase
          .from("categories")
          .update(payload)
          .eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("categories").insert(payload);
        if (error) throw error;
      }
      cancelEdit();
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} (Nếu báo lỗi policy, hãy chạy tệp supabase/admin.sql trong SQL Editor để cấp quyền admin.)`
          : "Không lưu được danh mục.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(c: Category) {
    const n = counts.get(c.id) ?? 0;
    if (
      !confirm(
        `Xóa danh mục “${c.name}”?` +
          (n > 0
            ? `\n${n} prompt đang gắn danh mục này sẽ bị gỡ liên kết (prompt không bị xóa).`
            : ""),
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", c.id);
      if (error) throw error;
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không xóa được danh mục.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Quản lý Danh mục</h2>

      {error && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
          {error}
        </p>
      )}

      {/* Form thêm / sửa */}
      <form
        onSubmit={handleSave}
        className="mt-4 grid grid-cols-1 gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_90px_190px_auto]"
      >
        <label className="flex flex-col gap-1 text-base">
          <span className="text-sm font-medium text-slate-600">Tên danh mục</span>
          <input
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              setForm((f) => ({
                ...f,
                name,
                slug: editingId ? f.slug : toSlug(name),
              }));
            }}
            placeholder="VD: Tiêm chủng mở rộng"
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-sky-600 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-base">
          <span className="text-sm font-medium text-slate-600">Slug</span>
          <input
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            placeholder="tiem-chung-mo-rong"
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-sky-600 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-base">
          <span className="text-sm font-medium text-slate-600">Thứ tự</span>
          <input
            type="number"
            value={form.order_index}
            onChange={(e) =>
              setForm((f) => ({ ...f, order_index: Number(e.target.value) }))
            }
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-sky-600 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-base">
          <span className="text-sm font-medium text-slate-600">Tab lớn</span>
          <select
            value={form.tab}
            onChange={(e) => setForm((f) => ({ ...f, tab: e.target.value }))}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2 text-base focus:border-sky-600 focus:outline-none"
          >
            {TABS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-sky-600 px-4 text-base font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
          >
            {editingId ? "Lưu" : <><Plus className="h-5 w-5" aria-hidden /> Thêm</>}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 px-4 text-base font-medium text-slate-700"
            >
              <X className="h-5 w-5" aria-hidden /> Hủy
            </button>
          )}
        </div>
      </form>

      {/* Danh sách */}
      {loading ? (
        <p className="mt-4 text-base text-slate-600">Đang tải…</p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-200">
          {items.map((c) => (
            <li
              key={c.id}
              className="flex items-center gap-3 py-3 text-base"
            >
              <span className="w-10 shrink-0 text-center font-mono text-sm text-slate-500">
                {c.order_index}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">{c.name}</p>
                <p className="truncate text-sm text-slate-500">
                  {c.slug} · {counts.get(c.id) ?? 0} prompt ·{" "}
                  {tabInfo(resolveCategoryTab(c)).name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startEdit(c)}
                aria-label={`Sửa ${c.name}`}
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:border-sky-600 hover:text-sky-700"
              >
                <Pencil className="h-5 w-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(c)}
                aria-label={`Xóa ${c.name}`}
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:border-red-500 hover:text-red-600"
              >
                <Trash2 className="h-5 w-5" aria-hidden />
              </button>
            </li>
          ))}
          {items.length === 0 && (
            <li className="py-6 text-center text-base text-slate-500">
              Chưa có danh mục nào.
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
