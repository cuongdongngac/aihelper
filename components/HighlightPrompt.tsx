import { Fragment } from "react";

/** Tô sáng các chỗ cần sửa dạng [Tuổi], [Triệu chứng] trong câu lệnh. */
export function HighlightPrompt({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((part, i) =>
        /^\[[^\]]+\]$/.test(part) ? (
          <strong key={i} className="font-semibold text-sky-700">
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
