/**
 * Nút "Dùng với AI" (mở App Dify nội bộ của từng tab lớn).
 *
 * Mỗi tab (tram / chuyen-mon / ubnd-xa / doi-chieu) gắn một App Dify riêng trong
 * bảng `tab_dify_apps` (admin nhập trong /admin, thẻ App Dify). Link
 * chỉ trả cho người đã đăng nhập qua API /api/dify-urls, nên khách
 * không bao giờ thấy link trong mã nguồn HTML.
 *
 * Biến môi trường:
 * - NEXT_PUBLIC_DEFAULT_DIFY_URL: URL Dify mặc định, dùng khi tab của
 *   prompt chưa gắn App riêng. Để trống = ẩn nút.
 * - NEXT_PUBLIC_DIFY_CHAT_URL: tên cũ (bản demo 1 App chung), vẫn được
 *   chấp nhận làm dự phòng để không gãy cấu hình cũ.
 */

/** Chỉ chấp nhận URL http(s) để tránh javascript:/data: từ dữ liệu lạ. */
export function isDifyUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\//i.test(value.trim());
}

/** URL Dify mặc định từ biến môi trường (đã kiểm tra http(s)). */
export function getDefaultDifyUrl(): string | null {
  const primary = (process.env.NEXT_PUBLIC_DEFAULT_DIFY_URL ?? "").trim();
  if (isDifyUrl(primary)) return primary;
  const legacy = (process.env.NEXT_PUBLIC_DIFY_CHAT_URL ?? "").trim();
  if (isDifyUrl(legacy)) return legacy;
  return null;
}

/**
 * Chọn App Dify cho một prompt: URL gắn ở tab của nó; nếu tab chưa gắn
 * thì dùng URL mặc định; không có gì thì null (= ẩn nút).
 */
export function resolveDifyAppUrl(
  tabId: string,
  tabUrls: Record<string, string>,
): string | null {
  const url = tabUrls[tabId];
  if (isDifyUrl(url)) return url.trim();
  return getDefaultDifyUrl();
}
