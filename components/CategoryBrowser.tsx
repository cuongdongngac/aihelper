"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CategoryWithCount } from "@/lib/types";
import { groupByTheme, type TabId } from "@/lib/themes";

type Props = {
  categories: CategoryWithCount[];
  initialTab: TabId;
};

/**
 * Duyệt kho câu lệnh theo các tab lớn, mỗi tab gom các nhóm công việc
 * theo chủ đề (số tab lấy động từ dữ liệu).
 */
export function CategoryBrowser({ categories, initialTab }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);
  const groups = useMemo(() => groupByTheme(categories), [categories]);
  const active = groups.find((g) => g.tab.id === activeTab) ?? groups[0];
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  // Nút mũi tên chỉ sáng khi dãy tab còn phần chưa hiện.
  function updateArrows() {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  useEffect(updateArrows, [groups.length]);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, []);

  const switchTab = (id: TabId, el: HTMLElement | null) => {
    setActiveTab(id);
    // Giữ tab trên URL để chia sẻ link và quay lại đúng tab (không tải lại trang).
    const url = new URL(window.location.href);
    url.searchParams.set("tab", id);
    window.history.replaceState(null, "", url.toString());
    // Cuộn cho thẻ đang chọn hiện rõ trong hàng.
    el?.scrollIntoView({
      inline: "nearest",
      block: "nearest",
      behavior: "smooth",
    });
  };

  function scrollTabs(dir: 1 | -1) {
    scrollerRef.current?.scrollBy({
      left: (dir * (scrollerRef.current?.clientWidth ?? 0) * 4) / 5,
      behavior: "smooth",
    });
  }

  if (!active) return null;

  const arrowClass =
    "flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-sm transition-opacity hover:border-teal-600 hover:text-teal-700 disabled:cursor-default disabled:opacity-30 disabled:hover:border-slate-300 disabled:hover:text-slate-600";

  return (
    <div>
      {/* Các tab lớn: một hàng duy nhất, trượt ngang khi tràn */}
      <div className="flex items-stretch gap-2">
        <button
          type="button"
          onClick={() => scrollTabs(-1)}
          disabled={!canLeft}
          aria-label="Cuộn dãy tab sang trái"
          className={arrowClass}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <div
          ref={scrollerRef}
          onScroll={updateArrows}
          className="no-scrollbar flex min-w-0 flex-1 gap-3 overflow-x-auto scroll-smooth py-1"
          role="tablist"
          aria-label="Chọn mảng công việc"
        >
          {groups.map((g) => {
            const Icon = g.tab.icon;
            const selected = g.tab.id === active.tab.id;
            return (
              <button
                key={g.tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={(e) => switchTab(g.tab.id, e.currentTarget)}
                className={`flex min-h-[76px] w-64 shrink-0 items-center gap-4 rounded-xl border p-4 text-left shadow-sm transition-all sm:w-72 ${
                  selected
                    ? "border-teal-600 bg-teal-600 text-white shadow-md"
                    : "border-slate-200 bg-white hover:border-teal-600/40 hover:shadow-md"
                }`}
              >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${
                  selected
                    ? "bg-white/20 text-white ring-white/30"
                    : "bg-teal-50 text-teal-700 ring-teal-600/20"
                }`}
              >
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-lg font-bold leading-snug ${
                    selected ? "text-white" : "text-slate-900"
                  }`}
                >
                  {g.tab.name}
                </span>
                <span
                  className={`mt-0.5 block text-base ${
                    selected ? "text-teal-50" : "text-slate-500"
                  }`}
                >
                  {g.categoryCount} nhóm • {g.promptCount} câu lệnh
                </span>
              </span>
            </button>
          );
        })}
        </div>
        <button
          type="button"
          onClick={() => scrollTabs(1)}
          disabled={!canRight}
          aria-label="Cuộn dãy tab sang phải"
          className={arrowClass}
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {/* Các chủ đề trong tab đang chọn */}
      <div className="mt-8 flex flex-col gap-8">
        {active.themes.map((t) => {
          const ThemeIcon = t.theme.icon;
          return (
            <section key={t.theme.id} aria-label={t.theme.name}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20">
                  <ThemeIcon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold leading-snug text-slate-900">
                    {t.theme.name}
                  </h2>
                  <p className="text-base text-slate-500">
                    {t.categories.length} nhóm • {t.promptCount} câu lệnh
                  </p>
                </div>
              </div>
              <nav
                className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                aria-label={`Các nhóm thuộc ${t.theme.name}`}
              >
                {t.categories.map((c) => (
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
            </section>
          );
        })}
      </div>
    </div>
  );
}
