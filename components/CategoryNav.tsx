import Link from "next/link";
import type { CategoryWithCount } from "@/lib/types";

type Props = {
  categories: CategoryWithCount[];
  activeSlug: string;
};

/**
 * Điều hướng giữa các danh mục: thanh bên cố định trên máy tính,
 * dãy nút vuốt ngang trên điện thoại và máy tính bảng.
 */
export function CategoryNav({ categories, activeSlug }: Props) {
  return (
    <>
      {/* Thanh bên máy tính */}
      <aside
        className="hidden w-72 shrink-0 lg:block"
        aria-label="Danh sách nhóm công việc"
      >
        <nav className="sticky top-24 flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          {categories.map((c) => {
            const active = c.slug === activeSlug;
            return (
              <Link
                key={c.id}
                href={`/danh-muc/${c.slug}`}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[48px] items-center gap-3 rounded-lg px-3 py-2 text-base transition-colors ${
                  active
                    ? "bg-teal-600 font-semibold text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-teal-50 text-teal-700"
                  }`}
                >
                  {c.order_index || "•"}
                </span>
                <span className="min-w-0 flex-1 leading-snug">{c.name}</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-sm font-medium ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {c.prompt_count}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Dãy nút vuốt ngang trên điện thoại / máy tính bảng */}
      <div className="lg:hidden">
        <div
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
          role="tablist"
          aria-label="Danh sách nhóm công việc"
        >
          {categories.map((c) => {
            const active = c.slug === activeSlug;
            return (
              <Link
                key={c.id}
                href={`/danh-muc/${c.slug}`}
                role="tab"
                aria-selected={active}
                className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-base font-medium transition-colors ${
                  active
                    ? "bg-teal-600 text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:border-teal-600 hover:text-teal-700"
                }`}
              >
                {c.name} ({c.prompt_count})
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
