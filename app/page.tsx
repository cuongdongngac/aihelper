import { CircleHelp, Database, Search, Settings2 } from "lucide-react";
import { CategoryBrowser } from "@/components/CategoryBrowser";
import { getCategoriesWithCounts } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { TabId } from "@/lib/themes";

export const revalidate = 60;

type Props = { searchParams?: { tab?: string } };

export default async function HomePage({ searchParams }: Props) {
  const tabParam = searchParams?.tab;
  const initialTab: TabId =
    tabParam === "chuyen-mon" ||
    tabParam === "ubnd-xa" ||
    tabParam === "doi-chieu"
      ? tabParam
      : "tram";
  const siteName =
    process.env.SITE_NAME ?? "Cẩm nang Ứng dụng AI cho Cán bộ Y tế Tuyến cơ sở";

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <Settings2 className="h-12 w-12 text-teal-600" aria-hidden />
        <h1 className="text-2xl font-bold text-slate-900">{siteName}</h1>
        <p className="text-base leading-relaxed text-slate-600">
          Ứng dụng chưa kết nối được với cơ sở dữ liệu. Vui lòng tạo tệp{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
            .env.local
          </code>{" "}
          với 2 biến{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          và{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{" "}
          (lấy từ Supabase Dashboard → Project Settings → API), sau đó khởi
          động lại ứng dụng.
        </p>
      </main>
    );
  }

  const categories = await getCategoriesWithCounts();
  const total = categories.reduce((sum, c) => sum + c.prompt_count, 0);

  if (categories.length === 0) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <Database className="h-12 w-12 text-teal-600" aria-hidden />
        <h1 className="text-2xl font-bold text-slate-900">{siteName}</h1>
        <p className="text-base leading-relaxed text-slate-600">
          Kho câu lệnh chưa có dữ liệu. Quản trị viên vui lòng đăng nhập trang{" "}
          <a href="/admin" className="font-medium text-teal-700 underline">
            quản trị
          </a>{" "}
          để thêm danh mục và câu lệnh, hoặc chạy tệp{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
            supabase/seed.sql
          </code>{" "}
          trong Supabase SQL Editor để nạp bộ câu lệnh mẫu.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
      {/* Giới thiệu + tìm kiếm */}
      <div className="mx-auto max-w-3xl py-8 text-center sm:py-12">
        <h1 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
          {siteName}
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Chọn nhóm công việc bên dưới để xem câu lệnh mẫu — bấm nút sao chép,
          thay phần trong [ngoặc], dán vào ChatGPT / Gemini để làm việc nhanh
          hơn.
        </p>
        <p className="mt-2 text-base font-medium text-teal-700">
          {categories.length} nhóm công việc • {total} câu lệnh
        </p>
        <form
          action="/tim-kiem"
          method="get"
          role="search"
          className="relative mx-auto mt-6 max-w-xl"
        >
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            name="q"
            placeholder="Tìm câu lệnh theo tên, nội dung… (gõ không dấu vẫn tìm được)"
            aria-label="Tìm kiếm câu lệnh"
            className="min-h-[52px] w-full rounded-xl border border-slate-300 bg-white pl-12 pr-4 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </form>
        <a
          href="/tro-giup"
          className="mx-auto mt-4 flex max-w-xl items-center gap-3 rounded-xl border border-teal-600/25 bg-teal-50 px-4 py-3 text-left transition-colors hover:border-teal-600/50 hover:bg-teal-100/60"
        >
          <CircleHelp className="h-8 w-8 shrink-0 text-teal-700" aria-hidden />
          <span className="text-base leading-snug text-slate-700">
            <strong className="text-teal-800">Mới dùng lần đầu?</strong> Xem cách
            hệ thống hoạt động: hỏi tổng quát không cần đăng nhập, hỏi chuyên
            sâu có quy chiếu qua chat Dify →
          </span>
        </a>
      </div>

      {/* Duyệt theo tab + chủ đề */}
      <CategoryBrowser categories={categories} initialTab={initialTab} />
    </main>
  );
}
