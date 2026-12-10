"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Category, PromptWithCategories } from "@/lib/types";
import { PromptForm, toFormValue, type PromptFormValue } from "./PromptForm";

export function PromptManager() {
  const [prompts, setPrompts] = useState<PromptWithCategories[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PromptWithCategories | null>(null);
  const [formInitial, setFormInitial] = useState<PromptFormValue | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const [{ data: cats }, { data, error }] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name, slug, order_index, tab")
          .order("order_index"),
        supabase
          .from("prompts")
          .select(
            "id, title, prompt_content, guide_text, required_docs, sample_file_url, recommended_ai, is_published, order_index, prompt_categories(categories(id, name, slug, order_index, tab))",
          )
          .order("order_index"),
      ]);
      if (error) throw error;
      setCategories(((cats ?? []) as Category[]).sort((a, b) => a.order_index - b.order_index));
      setPrompts(
        ((data ?? []) as {
          prompt_categories: { categories: Category | Category[] | null }[] | null;
        }[]).map((row) => {
          const cats: Category[] = [];
          for (const link of row.prompt_categories ?? []) {
            if (Array.isArray(link.categories)) cats.push(...link.categories);
            else if (link.categories) cats.push(link.categories);
          }
          const { prompt_categories: _omit, ...rest } = row as Record<string, unknown>;
          void _omit;
          return { ...(rest as unknown as PromptWithCategories), categories: cats };
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tải được kho prompt.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    const maxOrder = prompts.reduce((m, p) => Math.max(m, p.order_index), 0);
    setEditing(null);
    setFormInitial(toFormValue(null, maxOrder + 1));
    setFormOpen(true);
  }

  function openEdit(p: PromptWithCategories) {
    setEditing(p);
    setFormInitial(toFormValue(p));
    setFormOpen(true);
  }

  async function togglePublish(p: PromptWithCategories) {
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("prompts")
        .update({ is_published: !p.is_published })
        .eq("id", p.id);
      if (error) throw error;
      setPrompts((list) =>
        list.map((x) =>
          x.id === p.id ? { ...x, is_published: !x.is_published } : x,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đổi được trạng thái.");
    }
  }

  async function handleDelete(p: PromptWithCategories) {
    if (!confirm(`Xóa prompt “${p.title}”? Hành động này không thể hoàn tác.`)) {
      return;
    }
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("prompts").delete().eq("id", p.id);
      if (error) throw error;
      setPrompts((list) => list.filter((x) => x.id !== p.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không xóa được prompt.");
    }
  }

  const publishedCount = prompts.filter((p) => p.is_published).length;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Quản lý Kho Prompt</h2>
          <p className="text-base text-slate-600">
            {publishedCount} đã xuất bản · {prompts.length - publishedCount} bản
            nháp · tổng {prompts.length}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-base font-semibold text-white hover:bg-sky-700"
        >
          <Plus className="h-5 w-5" aria-hidden />
          Thêm prompt
        </button>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-4 text-base text-slate-600">Đang tải…</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {prompts.map((p) => (
            <li
              key={p.id}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={p.is_published}
                  aria-label={`${p.is_published ? "Gỡ" : "Xuất bản"} “${p.title}”`}
                  onClick={() => togglePublish(p)}
                  className={`relative mt-1 h-7 w-12 shrink-0 rounded-full transition-colors ${
                    p.is_published ? "bg-green-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                      p.is_published ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-medium leading-snug text-slate-900">
                    <span className="mr-2 font-mono text-sm text-slate-400">
                      #{p.order_index}
                    </span>
                    {p.title}
                  </p>
                  <p className="mt-1 flex flex-wrap gap-1.5 text-sm">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-medium ${
                        p.is_published
                          ? "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20"
                          : "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20"
                      }`}
                    >
                      {p.is_published ? "Đã xuất bản" : "Bản nháp"}
                    </span>
                    {p.categories.map((c) => (
                      <span
                        key={c.id}
                        className="rounded-full bg-teal-50 px-2.5 py-0.5 text-teal-700 ring-1 ring-inset ring-teal-600/20"
                      >
                        {c.name}
                      </span>
                    ))}
                    {p.categories.length === 0 && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700 ring-1 ring-inset ring-amber-600/20">
                        Chưa gắn danh mục
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Sửa ${p.title}`}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:border-sky-600 hover:text-sky-700"
                  >
                    <Pencil className="h-5 w-5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    aria-label={`Xóa ${p.title}`}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:border-red-500 hover:text-red-600"
                  >
                    <Trash2 className="h-5 w-5" aria-hidden />
                  </button>
                </div>
              </div>
            </li>
          ))}
          {prompts.length === 0 && (
            <li className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-base text-slate-500">
              Chưa có prompt nào. Bấm “Thêm prompt” để tạo mới.
            </li>
          )}
        </ul>
      )}

      {formOpen && formInitial && (
        <PromptForm
          categories={categories}
          initial={formInitial}
          editingId={editing?.id ?? null}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            load();
          }}
        />
      )}
    </section>
  );
}
