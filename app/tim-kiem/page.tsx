import type { Metadata } from "next";
import { SearchResults } from "@/components/SearchResults";
import { getPublishedPrompts } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Tìm kiếm câu lệnh",
};

type Props = {
  searchParams: { q?: string };
};

export default async function SearchPage({ searchParams }: Props) {
  const initialQuery = searchParams.q ?? "";

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-lg text-slate-600">
          Ứng dụng chưa kết nối được với cơ sở dữ liệu.
        </p>
      </main>
    );
  }

  const prompts = await getPublishedPrompts();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
        Tìm kiếm câu lệnh
      </h1>
      <div className="mt-5">
        <SearchResults prompts={prompts} initialQuery={initialQuery} />
      </div>
    </main>
  );
}
