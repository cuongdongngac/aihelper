"use client";

import { useState } from "react";
import { ChevronDown, ListChecks } from "lucide-react";

export function GuideAccordion({ guideText }: { guideText: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-slate-200">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full items-center gap-2 px-4 py-3 text-left text-base font-medium text-sky-700"
      >
        <ListChecks className="h-5 w-5 shrink-0" aria-hidden />
        <span className="flex-1">Xem hướng dẫn thao tác chi tiết</span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      {open && (
        <p className="whitespace-pre-line border-t border-slate-200 px-4 py-3 text-base leading-relaxed text-slate-700">
          {guideText}
        </p>
      )}
    </div>
  );
}
