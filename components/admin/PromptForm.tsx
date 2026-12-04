"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Category, PromptWithCategories } from "@/lib/types";

export type PromptFormValue = {
  title: string;
  categoryIds: string[];
  prompt_content: string;
  required_docs: string;
  sample_file_url: string;
  recommended_ai: string;
  guide_text: string;
  order_index: number;
  is_published: boolean;
};

export function toFormValue(
  p?: PromptWithCategories | null,
  nextOrder = 0,
): PromptFormValue {
  return {
    title: p?.title ?? "",
    categoryIds: p?.categories.map((c) => c.id) ?? [],
    prompt_content: p?.prompt_content ?? "",
    required_docs: p?.required_docs ?? "",
    sample_file_url: p?.sample_file_url ?? "",
    recommended_ai: p?.recommended_ai ?? "ChatGPT, Gemini",
    guide_text: p?.guide_text ?? "",
    order_index: p?.order_index ?? nextOrder,
    is_published: p?.is_published ?? true,
  };
}

type Props = {
  categories: Category[];
  initial: PromptFormValue;
  editingId: string | null;
  onClose: () => void;
  onSaved: () => void;
};

const inputCls =
  "min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20";

export function PromptForm({ categories, initial, editingId, onClose, onSaved }: Props) {
  const [form, setForm] = useState<PromptFormValue>(initial);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof PromptFormValue>(key: K, value: PromptFormValue[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleCategory(id: string) {
    setForm((f) => ({
      ...f,
      categoryIds: f.categoryIds.includes(id)
        ? f.categoryIds.filter((c) => c !== id)
        : [...f.categoryIds, id],
    }));
  }

  async function handleUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const supabase = createClient();
      const safe = file.name.replace(/[^\w.\-]+/g, "_");
      const path = `${Date.now()}-${safe}`;
      const { error } = await supabase.storage
        .from("samples")
        .upload(path, file);
      if (error) throw error;
      const { data } = supabase.storage.from("samples").getPublicUrl(path);
      set("sample_file_url", data.publicUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Tải file thất bại: ${err.message} (Cần bucket “samples” — hãy chạy supabase/admin.sql để tạo.)`
          : "Tải file thất bại.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.prompt_content.trim()) {
      setError("Vui lòng nhập tiêu đề và nội dung câu lệnh.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const payload = {
        title: form.title.trim(),
        prompt_content: form.prompt_content.trim(),
        required_docs: form.required_docs.trim() || null,
        sample_file_url: form.sample_file_url.trim() || null,
        recommended_ai: form.recommended_ai.trim() || null,
        guide_text: form.guide_text.trim() || null,
        order_index: Number(form.order_index) || 0,
        is_published: form.is_published,
      };
      let promptId = editingId;
      if (promptId) {
        const { error } = await supabase
          .from("prompts")
          .update(payload)
          .eq("id", promptId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("prompts")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        promptId = (data as { id: string }).id;
      }
      // Đồng bộ danh mục trong bảng trung gian.
      const { error: delError } = await supabase
        .from("prompt_categories")
        .delete()
        .eq("prompt_id", promptId as string);
      if (delError) throw delError;
      if (form.categoryIds.length > 0) {
        const { error: linkError } = await supabase
          .from("prompt_categories")
          .insert(
            form.categoryIds.map((category_id) => ({
              prompt_id: promptId as string,
              category_id,
            })),
          );
        if (linkError) throw linkError;
      }
      onSaved();
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} (Nếu báo lỗi policy, hãy chạy tệp supabase/admin.sql trong SQL Editor để cấp quyền admin.)`
          : "Không lưu được prompt.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 p-4">
      <form
        onSubmit={handleSave}
        className="mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-xl bg-white p-5 shadow-lg"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {editingId ? "Sửa prompt" : "Thêm prompt mới"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
            {error}
          </p>
        )}

        <label className="flex flex-col gap-1 text-base">
          <span className="font-medium text-slate-700">Tiêu đề *</span>
          <input
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="VD: Giải thích kết quả xét nghiệm cho người cao tuổi"
            className={inputCls}
          />
        </label>

        <fieldset>
          <legend className="text-base font-medium text-slate-700">
            Danh mục (chọn nhiều)
          </legend>
          <div className="mt-1 flex max-h-44 flex-wrap gap-2 overflow-y-auto rounded-lg border border-slate-300 p-3">
            {categories.map((c) => (
              <label
                key={c.id}
                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 text-base ${
                  form.categoryIds.includes(c.id)
                    ? "border-sky-600 bg-sky-50 text-sky-800"
                    : "border-slate-300 text-slate-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={form.categoryIds.includes(c.id)}
                  onChange={() => toggleCategory(c.id)}
                  className="h-4 w-4 accent-sky-600"
                />
                {c.name}
              </label>
            ))}
            {categories.length === 0 && (
              <span className="text-base text-slate-500">
                Chưa có danh mục — hãy tạo danh mục trước.
              </span>
            )}
          </div>
        </fieldset>

        <label className="flex flex-col gap-1 text-base">
          <span className="font-medium text-slate-700">
            Nội dung câu lệnh * (chỗ cần sửa đặt trong [ngoặc vuông])
          </span>
          <textarea
            value={form.prompt_content}
            onChange={(e) => set("prompt_content", e.target.value)}
            rows={6}
            className={inputCls}
          />
        </label>

        <label className="flex flex-col gap-1 text-base">
          <span className="font-medium text-slate-700">
            Tài liệu cần chuẩn bị (để trống nếu không cần)
          </span>
          <textarea
            value={form.required_docs}
            onChange={(e) => set("required_docs", e.target.value)}
            rows={2}
            placeholder="VD: Ảnh chụp phiếu xét nghiệm (đã che thông tin cá nhân)"
            className={inputCls}
          />
        </label>

        <div className="flex flex-col gap-1 text-base">
          <span className="font-medium text-slate-700">File mẫu</span>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={form.sample_file_url}
              onChange={(e) => set("sample_file_url", e.target.value)}
              placeholder="https://… hoặc tải file lên"
              className={`${inputCls} flex-1`}
            />
            <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 font-medium text-slate-700 hover:border-sky-600 hover:text-sky-700">
              <Upload className="h-5 w-5" aria-hidden />
              {uploading ? "Đang tải…" : "Tải file lên"}
              <input
                type="file"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-base">
            <span className="font-medium text-slate-700">AI khuyên dùng</span>
            <input
              value={form.recommended_ai}
              onChange={(e) => set("recommended_ai", e.target.value)}
              placeholder="ChatGPT, Gemini"
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1 text-base">
            <span className="font-medium text-slate-700">Thứ tự hiển thị</span>
            <input
              type="number"
              value={form.order_index}
              onChange={(e) => set("order_index", Number(e.target.value))}
              className={inputCls}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-base">
          <span className="font-medium text-slate-700">
            Hướng dẫn thao tác (mỗi bước 1 dòng)
          </span>
          <textarea
            value={form.guide_text}
            onChange={(e) => set("guide_text", e.target.value)}
            rows={4}
            className={inputCls}
          />
        </label>

        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 text-base font-medium text-slate-700">
          <input
            type="checkbox"
            checked={form.is_published}
            onChange={(e) => set("is_published", e.target.checked)}
            className="h-5 w-5 accent-sky-600"
          />
          Xuất bản ngay (hiển thị ở trang công khai)
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={busy || uploading}
            className="min-h-[48px] flex-1 rounded-lg bg-sky-600 px-4 text-base font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
          >
            {busy ? "Đang lưu…" : editingId ? "Lưu thay đổi" : "Thêm prompt"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] rounded-lg border border-slate-300 px-5 text-base font-medium text-slate-700"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
}
