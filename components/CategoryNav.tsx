"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CategoryWithCount } from "@/lib/types";
import { groupByTheme, tabOfCategory, type TabId } from "@/lib/themes";

type Props = {
  categories: CategoryWithCount[];
  activeSlug: string;
};

/**
 * Điều hướng giữa các danh mục, gom theo tab + chủ đề:
 * - Máy tính: thanh bên với tiêu đề tab/chủ đề.
 * - Điện thoại/máy tính bảng: các nút chọn tab + dãy pill của tab đang xem.
 */
export function CategoryNav({ categories, activeSlug }: Props) {
  const groups = useMemo(() => groupByTheme(categories), [categories]);
  const activeCategory = categories.find((c) => c.slug === activeSlug);
  const [mobileTab, setMobileTab] = useState<TabId>(
    activeCategory
      ? tabOfCategory(activeCategory)
      : "tram",
  );
  const mobileGroup =
    groups.find((g) => g.tab.id === mobileTab) ?? groups[0];

  const renderSidebarLink = (c: CategoryWithCount) => {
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
            active ? "bg-white/20 text-white" : "bg-teal-50 text-teal-700"
          }`}
        >
          {c.order_index || "•"}
        </span>
        <span className="min-w-0 flex-1 leading-snug">{c.name}</span>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-sm font-medium ${
            active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
          }`}
        >
          {c.prompt_count}
        </span>
      </Link>
    );
  };

  return (
    <>
      {/* Thanh bên máy tính */}
      <aside
        className="hidden w-72 shrink-0 lg:block"
        aria-label="Danh sách nhóm công việc"
      >
        <nav className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          {groups.map((g) => (
            <div key={g.tab.id}>
              <p className="px-3 pb-1 pt-2 text-sm font-bold uppercase tracking-wide text-teal-700">
                {g.tab.name}
              </p>
              {g.themes.map((t) => (
                <div key={t.theme.id}>
                  <p className="px-3 pb-1 pt-2 text-sm font-semibold text-slate-500">
                    {t.theme.name}
                  </p>
                  {t.categories.map(renderSidebarLink)}
                </div>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      {/* Điện thoại / máy tính bảng: chọn tab + dãy pill */}
      <div className="lg:hidden">
        <div
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
          role="tablist"
          aria-label="Chọn mảng công việc"
        >
          {groups.map((g) => {
            const selected = g.tab.id === mobileTab;
            return (
              <button
                key={g.tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setMobileTab(g.tab.id)}
                className={`flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-base font-semibold transition-colors ${
                  selected
                    ? "bg-teal-600 text-white"
                    : "border border-slate-300 bg-white text-slate-700"
                }`}
              >
                {g.tab.name} ({g.categoryCount})
              </button>
            );
          })}
        </div>
        {mobileGroup && (
          <div
            className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1"
            role="tablist"
            aria-label="Danh sách nhóm công việc"
          >
            {mobileGroup.themes.flatMap((t) =>
              t.categories.map((c) => {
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
              }),
            )}
          </div>
        )}
      </div>
    </>
  );
}
