"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TABS, resolveCategoryTab, tabInfo } from "@/lib/themes";
import type { Category } from "@/lib/types";
import { toSlug } from "@/lib/vietnamese";

type CategoryForm = {
  name: string;
  slug: string;
  order_index: number;
  tab: string;
};

const emptyForm: CategoryForm = {
  name: "",
  slug: "",
  order_index: 0,
  tab: "tram",
};

/**
 * Quản lý danh mục: thêm mới bằng khung riêng, sửa ngay trên dòng đang
 * chọn (không phải cuộn lên đầu trang), xóa có xác nhận kèm số prompt
 * đang gắn (prompt không bị xóa, chỉ gỡ liên kết).
 */
export function CategoryManager() {
  const [items, setItems] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState<CategoryForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<CategoryForm>(emptyForm);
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
    setEditForm({
      name: c.name,
      slug: c.slug,
      order_index: c.order_index,
      tab: resolveCategoryTab(c),
    });
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm(emptyForm);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.slug.trim()) {
      setError("Vui lòng nhập tên và slug.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("categories").insert({
        name: addForm.name.trim(),
        slug: addForm.slug.trim(),
        order_index: Number(addForm.order_index) || 0,
        tab: addForm.tab,
      });
      if (error) throw error;
      setAddForm(emptyForm);
      setAdding(false);
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} (Nếu báo lỗi policy, hãy chạy tệp supabase/admin.sql trong SQL Editor để cấp quyền admin.)`
          : "Không thêm được danh mục.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(id: string) {
    if (!editForm.name.trim() || !editForm.slug.trim()) {
      setError("Vui lòng nhập tên và slug.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("categories")
        .update({
          name: editForm.name.trim(),
          slug: editForm.slug.trim(),
          order_index: Number(editForm.order_index) || 0,
          tab: editForm.tab,
        })
        .eq("id", id);
      if (error) throw error;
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
      if (editingId === c.id) cancelEdit();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không xóa được danh mục.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="min-w-0 flex-1 text-lg font-bold text-slate-900">
          Quản lý Danh mục
        </h2>
        <button
          type="button"
          onClick={() => {
            setAdding((v) => !v);
            setAddForm(emptyForm);
            setError(null);
          }}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-sky-600 px-4 text-base font-semibold text-white hover:bg-sky-700"
        >
          {adding ? (
            <><X className="h-5 w-5" aria-hidden /> Đóng</>
          ) : (
            <><Plus className="h-5 w-5" aria-hidden /> Thêm danh mục</>
          )}
        </button>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
          {error}
        </p>
      )}

      {/* Khung thêm mới */}
      {adding && (
        <form
          onSubmit={handleAdd}
          className="mt-4 grid grid-cols-1 gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1 text-base">
            <span className="text-sm font-medium text-slate-600">
              Tên danh mục
            </span>
            <input
              value={addForm.name}
              onChange={(e) => {
                const name = e.target.value;
                setAddForm((f) => ({ ...f, name, slug: toSlug(name) }));
              }}
              placeholder="VD: Tiêm chủng mở rộng"
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-sky-600 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-base">
            <span className="text-sm font-medium text-slate-600">Slug</span>
            <input
              value={addForm.slug}
              onChange={(e) =>
                setAddForm((f) => ({ ...f, slug: e.target.value }))
              }
              placeholder="tiem-chung-mo-rong"
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-sky-600 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-base">
            <span className="text-sm font-medium text-slate-600">Thứ tự</span>
            <input
              type="number"
              value={addForm.order_index}
              onChange={(e) =>
                setAddForm((f) => ({ ...f, order_index: Number(e.target.value) }))
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-sky-600 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-base">
            <span className="text-sm font-medium text-slate-600">Tab lớn</span>
            <select
              value={addForm.tab}
              onChange={(e) =>
                setAddForm((f) => ({ ...f, tab: e.target.value }))
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2 text-base focus:border-sky-600 focus:outline-none"
            >
              {TABS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-sky-600 px-5 text-base font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
            >
              <Plus className="h-5 w-5" aria-hidden />
              {busy ? "Đang thêm…" : "Thêm"}
            </button>
          </div>
        </form>
      )}

      {/* Danh sách (sửa ngay trên dòng) */}
      {loading ? (
        <p className="mt-4 text-base text-slate-600">Đang tải…</p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-200">
          {items.map((c) => {
            const isEditing = editingId === c.id;
            return (
              <li
                key={c.id}
                className={
                  isEditing
                    ? "rounded-lg bg-amber-50 py-3 ring-1 ring-inset ring-amber-200"
                    : "py-3"
                }
              >
                {isEditing ? (
                  <div className="grid grid-cols-1 gap-3 px-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1 text-base">
                      <span className="text-sm font-medium text-slate-600">
                        Tên danh mục
                      </span>
                      <input
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, name: e.target.value }))
                        }
                        className="min-h-[44px] rounded-lg border border-amber-300 bg-white px-3 text-base focus:border-amber-500 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-base">
                      <span className="text-sm font-medium text-slate-600">
                        Slug
                      </span>
                      <input
                        value={editForm.slug}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, slug: e.target.value }))
                        }
                        className="min-h-[44px] rounded-lg border border-amber-300 bg-white px-3 text-base focus:border-amber-500 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-base">
                      <span className="text-sm font-medium text-slate-600">
                        Thứ tự
                      </span>
                      <input
                        type="number"
                        value={editForm.order_index}
                        onChange={(e) =>
                          setEditForm((f) => ({
                            ...f,
                            order_index: Number(e.target.value),
                          }))
                        }
                        className="min-h-[44px] rounded-lg border border-amber-300 bg-white px-3 text-base focus:border-amber-500 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-base">
                      <span className="text-sm font-medium text-slate-600">
                        Tab lớn
                      </span>
                      <select
                        value={editForm.tab}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, tab: e.target.value }))
                        }
                        className="min-h-[44px] rounded-lg border border-amber-300 bg-white px-2 text-base focus:border-amber-500 focus:outline-none"
                      >
                        {TABS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex gap-2 sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(c.id)}
                        disabled={busy}
                        className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-600 px-5 text-base font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                      >
                        {busy ? "Đang lưu…" : "Lưu"}
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 text-base font-medium text-slate-700"
                      >
                        <X className="h-5 w-5" aria-hidden /> Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="w-10 shrink-0 text-center font-mono text-sm text-slate-500">
                      {c.order_index}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">
                        {c.name}
                      </p>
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
                  </div>
                )}
              </li>
            );
          })}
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
