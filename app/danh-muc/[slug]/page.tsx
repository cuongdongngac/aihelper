import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, House } from "lucide-react";
import { CategoryNav } from "@/components/CategoryNav";
import { PromptCard } from "@/components/PromptCard";
import {
  getCategoriesWithCounts,
  getCategoryWithPrompts,
} from "@/lib/queries";
import { tabInfo, themeOf } from "@/lib/themes";

export const revalidate = 60;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await getCategoryWithPrompts(params.slug);
  return {
    title: result?.category ? result.category.name : "Nhóm công việc",
  };
}

export default async function CategoryPage({ params }: Props) {
  const [result, categories] = await Promise.all([
    getCategoryWithPrompts(params.slug),
    getCategoriesWithCounts(),
  ]);

  if (result === null) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-lg text-slate-600">
          Ứng dụng chưa kết nối được với cơ sở dữ liệu.
        </p>
      </main>
    );
  }
  if (!result.category) notFound();

  const { category, prompts } = result;
  const theme = themeOf(category.slug, category.order_index);
  const tab = tabInfo(theme.tab);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
      {/* Đường dẫn + tiêu đề */}
      <nav
        className="flex flex-wrap items-center gap-1.5 pt-5 text-base text-slate-500"
        aria-label="Đường dẫn"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 hover:text-teal-700"
        >
          <House className="h-4 w-4" aria-hidden />
          Trang chủ
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden />
        <Link
          href={`/?tab=${tab.id}`}
          className="hover:text-teal-700"
        >
          {tab.name}
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden />
        <span aria-current="page" className="font-medium text-slate-800">
          {category.name}
        </span>
      </nav>

      <div className="mt-3">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          {category.name}
        </h1>
        <p className="mt-1 text-base text-slate-600">
          {theme.name} • {prompts.length} câu lệnh — bấm nút sao chép ở góc
          phải mỗi thẻ rồi dán vào AI.
        </p>
      </div>

      <div className="mt-5 lg:flex lg:items-start lg:gap-8">
        <CategoryNav categories={categories} activeSlug={category.slug} />

        <div className="mt-5 min-w-0 flex-1 lg:mt-0">
          {prompts.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <p className="text-lg font-semibold text-slate-800">
                Nhóm này chưa có câu lệnh
              </p>
              <p className="text-base text-slate-600">
                Quản trị viên có thể bổ sung trong{" "}
                <Link href="/admin" className="font-medium text-teal-700 underline">
                  trang quản trị
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {prompts.map((p) => (
                <PromptCard key={p.id} prompt={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
