/**
 * Nút "Dùng với AI" (mở App AI nội bộ của từng tab lớn).
 *
 * Mỗi tab (tram / chuyen-mon / ubnd-xa / doi-chieu) gắn một App riêng trong
 * bảng `tab_dify_apps` (admin nhập trong /admin, thẻ App Dify). Link
 * chỉ trả cho người đã đăng nhập qua API /api/dify-urls, nên khách
 * không bao giờ thấy link trong mã nguồn HTML.
 *
 * Hai loại link được chấp nhận:
 * - Web http(s) (App Dify): mở trong tab trình duyệt mới, nội dung
 *   prompt đã chép sẵn vào clipboard để dán tay.
 * - Desktop `antigravity://...` (App Antigravity trên Windows/macOS):
 *   nội dung prompt được gắn thẳng vào link qua `?prompt=...` để app
 *   tự điền vào ô chat.
 *
 * Biến môi trường:
 * - NEXT_PUBLIC_DEFAULT_DIFY_URL: URL mặc định, dùng khi tab của
 *   prompt chưa gắn App riêng. Để trống = ẩn nút.
 * - NEXT_PUBLIC_DIFY_CHAT_URL: tên cũ (bản demo 1 App chung), vẫn được
 *   chấp nhận làm dự phòng để không gãy cấu hình cũ.
 */

/** Chỉ chấp nhận URL http(s) để tránh javascript:/data: từ dữ liệu lạ. */
export function isDifyUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\//i.test(value.trim());
}

/** Link mở app Antigravity Desktop (Windows/macOS). */
export function isAntigravityUrl(value: unknown): value is string {
  return (
    typeof value === "string" && /^antigravity:\/\/.+/i.test(value.trim())
  );
}

/** Mọi URL mà nút "Dùng với AI" chấp nhận: web http(s) hoặc antigravity://. */
export function isAiAppUrl(value: unknown): value is string {
  return isDifyUrl(value) || isAntigravityUrl(value);
}

/** URL mặc định từ biến môi trường (http(s) hoặc antigravity://). */
export function getDefaultDifyUrl(): string | null {
  const primary = (process.env.NEXT_PUBLIC_DEFAULT_DIFY_URL ?? "").trim();
  if (isAiAppUrl(primary)) return primary;
  const legacy = (process.env.NEXT_PUBLIC_DIFY_CHAT_URL ?? "").trim();
  if (isAiAppUrl(legacy)) return legacy;
  return null;
}

/**
 * Chọn App cho một prompt: URL gắn ở tab của nó; nếu tab chưa gắn
 * thì dùng URL mặc định; không có gì thì null (= ẩn nút).
 */
export function resolveDifyAppUrl(
  tabId: string,
  tabUrls: Record<string, string>,
): string | null {
  const url = tabUrls[tabId];
  if (isAiAppUrl(url)) return url.trim();
  return getDefaultDifyUrl();
}

/**
 * Độ dài an toàn tối đa của deep-link mở app desktop. Windows và macOS
 * đều nuốt trôi link ngắn hơn ngưỡng này; dài hơn dễ bị cắt cụt thầm lặng.
 */
export const MAX_APP_LINK_LENGTH = 2000;

/**
 * Gắn nội dung prompt vào link Antigravity (`?prompt=...` hoặc
 * `&prompt=...` nếu link gốc đã có query). Link gốc nên khai dạng gọn
 * như `antigravity://chat`, không kèm sẵn prompt; nếu lỡ khai kèm thì
 * giá trị cũ bị thay bằng nội dung thật (không gắn trùng).
 *
 * Nếu prompt dài quá ngưỡng an toàn thì cắt bớt phần tự điền
 * (`truncated: true`) — phía gọi vẫn chép TOÀN BỘ nội dung vào
 * clipboard để người dùng dán bù bằng tay.
 */
export function buildAntigravityUrl(
  baseUrl: string,
  prompt: string,
): { url: string; truncated: boolean } {
  const base = baseUrl.trim();
  // Link khai đã có sẵn prompt= thì THAY giá trị của nó, không gắn thêm
  // tham số thứ hai (app nhận 2 prompt sẽ mở 2 lần).
  const prefix = /([?&])prompt=[^&]*/i.test(base)
    ? base.replace(/([?&])prompt=[^&]*/i, "$1prompt=")
    : `${base}${base.includes("?") ? "&" : "?"}prompt=`;
  const room = MAX_APP_LINK_LENGTH - prefix.length;
  const full = encodeURIComponent(prompt);
  if (full.length <= room) return { url: prefix + full, truncated: false };
  // Tìm tiền tố dài nhất mà bản encode vẫn vừa khít chỗ còn lại.
  let lo = 0;
  let hi = prompt.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (encodeURIComponent(prompt.slice(0, mid)).length <= room) lo = mid;
    else hi = mid - 1;
  }
  return {
    url: prefix + encodeURIComponent(prompt.slice(0, lo)),
    truncated: true,
  };
}
