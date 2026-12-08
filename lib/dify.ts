/**
 * Cấu hình nút "Chat với Dify" (demo).
 * Mọi thông số đọc từ biến môi trường, không cứng trong code:
 * - NEXT_PUBLIC_DIFY_CHAT_URL: URL public của Dify chatbot app.
 *   Để trống = chưa cấu hình = ẩn nút.
 * - NEXT_PUBLIC_DIFY_PROMPT_PARAM: tên tham số query chứa nội dung
 *   prompt (khớp với bản patch dify/web phía Dify). Mặc định "prefill".
 * - NEXT_PUBLIC_DIFY_EXTRA_QUERY: query tĩnh bổ sung, VD "auto_send=1".
 */
export function getDifyChatConfig(): {
  chatUrl: string;
  promptParam: string;
  extraQuery: string;
} {
  const chatUrl = (process.env.NEXT_PUBLIC_DIFY_CHAT_URL ?? "").trim();
  const promptParam =
    (process.env.NEXT_PUBLIC_DIFY_PROMPT_PARAM ?? "").trim() || "prefill";
  const extraQuery = (process.env.NEXT_PUBLIC_DIFY_EXTRA_QUERY ?? "").trim();
  return { chatUrl, promptParam, extraQuery };
}

/** Chỉ chấp nhận URL http(s) để tránh javascript:/data: từ env lạ. */
export function isDifyChatConfigured(): boolean {
  const { chatUrl } = getDifyChatConfig();
  return /^https?:\/\//i.test(chatUrl);
}

/**
 * Dựng URL sang Dify kèm nội dung prompt.
 * Trả về null khi Dify chưa được cấu hình.
 */
export function buildDifyChatUrl(promptContent: string): string | null {
  const { chatUrl, promptParam, extraQuery } = getDifyChatConfig();
  if (!isDifyChatConfigured()) return null;
  const sep = chatUrl.includes("?") ? "&" : "?";
  let url = `${chatUrl}${sep}${encodeURIComponent(promptParam)}=${encodeURIComponent(promptContent)}`;
  if (extraQuery) {
    url += `&${extraQuery.replace(/^[?&]+/, "")}`;
  }
  return url;
}
