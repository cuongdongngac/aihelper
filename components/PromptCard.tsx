import Link from "next/link";
import { AlertTriangle, Download, Sparkles } from "lucide-react";
import type { PromptWithCategories } from "@/lib/types";
import { tabOfCategory } from "@/lib/themes";
import { ChatWithDifyButton } from "./ChatWithDifyButton";
import { CopyIconButton } from "./CopyIconButton";
import { GuideAccordion } from "./GuideAccordion";
import { HighlightPrompt } from "./HighlightPrompt";
import { QuickEditPromptButton } from "./QuickEditPromptButton";

export function PromptCard({ prompt }: { prompt: PromptWithCategories }) {
  // Tab của prompt = tab của danh mục đầu tiên (xếp theo order_index).
  const first = [...prompt.categories].sort(
    (a, b) => a.order_index - b.order_index,
  )[0];
  const tabId = first ? tabOfCategory(first.slug, first.order_index) : "";
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      {/* Tiêu đề + nút sửa nhanh (admin) + nút sao chép gọn */}
      <div className="flex items-start gap-2">
        <h2 className="min-w-0 flex-1 text-lg font-bold leading-snug text-slate-900">
          {prompt.title}
        </h2>
        <div className="flex shrink-0 gap-2">
          <QuickEditPromptButton prompt={prompt} />
          <CopyIconButton text={prompt.prompt_content} label={prompt.title} />
          <ChatWithDifyButton
            text={prompt.prompt_content}
            label={prompt.title}
            tabId={tabId}
          />
        </div>
      </div>

      {/* Nhãn danh mục + AI khuyên dùng */}
      <div className="flex flex-wrap items-center gap-2">
        {prompt.categories.map((c) => (
          <Link
            key={c.id}
            href={`/danh-muc/${c.slug}`}
            className="rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-700 ring-1 ring-inset ring-teal-600/20 transition-colors hover:bg-teal-100"
          >
            {c.name}
          </Link>
        ))}
        {prompt.recommended_ai && (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-sm font-medium text-sky-700 ring-1 ring-inset ring-sky-600/20">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {prompt.recommended_ai}
          </span>
        )}
      </div>

      {/* Tài liệu cần chuẩn bị */}
      {prompt.required_docs && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
          <p className="flex items-start gap-2 text-base">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <span>
              <span className="font-semibold">Tài liệu cần chuẩn bị: </span>
              {prompt.required_docs}
            </span>
          </p>
          <p className="mt-1.5 text-sm italic">
            Lưu ý: Che/xóa thông tin định danh cá nhân bệnh nhân trước khi tải
            lên.
          </p>
          {prompt.sample_file_url && (
            <a
              href={prompt.sample_file_url}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2 text-base font-medium text-amber-900 hover:bg-amber-100"
            >
              <Download className="h-5 w-5" aria-hidden />
              Tải file mẫu
            </a>
          )}
        </div>
      )}

      {/* Nội dung câu lệnh */}
      <p className="whitespace-pre-line rounded-lg bg-slate-100 p-4 text-base leading-relaxed text-slate-800">
        <HighlightPrompt text={prompt.prompt_content} />
      </p>

      {/* Hướng dẫn sử dụng */}
      {prompt.guide_text && <GuideAccordion guideText={prompt.guide_text} />}
    </article>
  );
}
