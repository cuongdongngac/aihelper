import Link from "next/link";
import { ChevronRight, Database, Search, Settings2 } from "lucide-react";
import { getCategoriesWithCounts } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const revalidate = 60;

export default async function HomePage() {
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
      </div>

      {/* Lưới danh mục */}
      <nav
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Danh sách nhóm công việc"
      >
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/danh-muc/${c.slug}`}
            className="group flex min-h-[88px] items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-600/40 hover:shadow-md"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-xl font-bold text-teal-700 ring-1 ring-inset ring-teal-600/20 transition-colors group-hover:bg-teal-600 group-hover:text-white">
              {c.order_index || "•"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-lg font-semibold leading-snug text-slate-900">
                {c.name}
              </span>
              <span className="mt-0.5 block text-base text-slate-500">
                {c.prompt_count} câu lệnh
              </span>
            </span>
            <ChevronRight
              className="h-6 w-6 shrink-0 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-teal-600"
              aria-hidden
            />
          </Link>
        ))}
      </nav>
    </main>
  );
}
