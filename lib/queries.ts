import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  Category,
  CategoryWithCount,
  PromptWithCategories,
} from "@/lib/types";

type PromptRow = {
  id: string;
  title: string;
  prompt_content: string;
  guide_text: string | null;
  required_docs: string | null;
  sample_file_url: string | null;
  recommended_ai: string | null;
  is_published: boolean;
  order_index: number;
  prompt_categories: { categories: Category | Category[] | null }[] | null;
};

function toCategories(
  rows: PromptRow["prompt_categories"],
): Category[] {
  if (!rows) return [];
  const list: Category[] = [];
  for (const row of rows) {
    const c = row.categories;
    if (Array.isArray(c)) list.push(...c);
    else if (c) list.push(c);
  }
  return list.sort((a, b) => a.order_index - b.order_index);
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, order_index, tab")
    .order("order_index", { ascending: true });
  if (error) {
    console.error("Lỗi tải danh mục:", error.message);
    return [];
  }
  return (data ?? []) as Category[];
}

/** Danh mục kèm số lượng prompt đã xuất bản trong từng mục. */
export async function getCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  const [categories, prompts] = await Promise.all([
    getCategories(),
    getPublishedPrompts(),
  ]);
  const counts = new Map<string, number>();
  for (const p of prompts) {
    for (const c of p.categories) {
      counts.set(c.slug, (counts.get(c.slug) ?? 0) + 1);
    }
  }
  return categories.map((c) => ({
    ...c,
    prompt_count: counts.get(c.slug) ?? 0,
  }));
}

/** Một danh mục (tìm theo slug) kèm các prompt đã xuất bản thuộc về nó. */
export async function getCategoryWithPrompts(slug: string): Promise<{
  category: Category | null;
  prompts: PromptWithCategories[];
} | null> {
  if (!isSupabaseConfigured()) return null;
  const [categories, prompts] = await Promise.all([
    getCategories(),
    getPublishedPrompts(),
  ]);
  const category = categories.find((c) => c.slug === slug) ?? null;
  if (!category) return { category: null, prompts: [] };
  return {
    category,
    prompts: prompts.filter((p) => p.categories.some((c) => c.slug === slug)),
  };
}

export async function getPublishedPrompts(): Promise<PromptWithCategories[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from("prompts")
    .select(
      "id, title, prompt_content, guide_text, required_docs, sample_file_url, recommended_ai, is_published, order_index, prompt_categories(categories(id, name, slug, order_index, tab))",
    )
    .eq("is_published", true)
    .order("order_index", { ascending: true });
  if (error) {
    console.error("Lỗi tải prompt:", error.message);
    return [];
  }
  return ((data ?? []) as PromptRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    prompt_content: row.prompt_content,
    guide_text: row.guide_text,
    required_docs: row.required_docs,
    sample_file_url: row.sample_file_url,
    recommended_ai: row.recommended_ai,
    is_published: row.is_published,
    order_index: row.order_index,
    categories: toCategories(row.prompt_categories),
  }));
}
