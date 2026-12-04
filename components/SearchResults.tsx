"use client";

import { useMemo, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import type { PromptWithCategories } from "@/lib/types";
import { toSearchKey } from "@/lib/vietnamese";
import { PromptCard } from "./PromptCard";

type Props = {
  prompts: PromptWithCategories[];
  initialQuery: string;
};

export function SearchResults({ prompts, initialQuery }: Props) {
  const [query, setQuery] = useState(initialQuery);

  const filtered = useMemo(() => {
    const key = toSearchKey(query.trim());
    if (!key) return prompts;
    return prompts.filter((p) => {
      const haystack = toSearchKey(
        `${p.title}\n${p.prompt_content}\n${p.required_docs ?? ""}`,
      );
      return key
        .split(/\s+/)
        .filter(Boolean)
        .every((word) => haystack.includes(word));
    });
  }, [prompts, query]);

  return (
    <div>
      <div className="relative mx-auto max-w-2xl">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo tên, nội dung, tài liệu… (gõ không dấu vẫn tìm được)"
          aria-label="Tìm kiếm câu lệnh"
          autoFocus
          className="min-h-[52px] w-full rounded-xl border border-slate-300 bg-white pl-12 pr-12 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Xóa tìm kiếm"
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        )}
      </div>

      <p className="mt-4 text-center text-base text-slate-600" aria-live="polite">
        Tìm thấy <strong>{filtered.length}</strong> / {prompts.length} câu lệnh
        {query.trim() && (
          <>
            {" "}
            khớp với “<span className="font-medium">{query.trim()}</span>”
          </>
        )}
      </p>

      {filtered.length === 0 ? (
        <div className="mx-auto mt-6 flex max-w-xl flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <SearchX className="h-10 w-10 text-slate-400" aria-hidden />
          <p className="text-lg font-semibold text-slate-800">
            Không tìm thấy câu lệnh phù hợp
          </p>
          <p className="text-base text-slate-600">
            Thử từ khóa khác hoặc gõ không dấu.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-1 min-h-[44px] rounded-lg bg-teal-600 px-5 py-2 text-base font-semibold text-white hover:bg-teal-700"
          >
            Xem tất cả
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((p) => (
            <PromptCard key={p.id} prompt={p} />
          ))}
        </div>
      )}
    </div>
  );
}
