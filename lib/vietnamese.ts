/** Chuẩn hóa chuỗi tiếng Việt để tìm kiếm không dấu. */
export function toSearchKey(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d");
}

/** Tạo slug không dấu từ tên danh mục. */
export function toSlug(value: string): string {
  return toSearchKey(value)
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}
