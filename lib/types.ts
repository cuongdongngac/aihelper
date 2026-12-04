export type Category = {
  id: string;
  name: string;
  slug: string;
  order_index: number;
};

export type Prompt = {
  id: string;
  title: string;
  prompt_content: string;
  guide_text: string | null;
  required_docs: string | null;
  sample_file_url: string | null;
  recommended_ai: string | null;
  is_published: boolean;
  order_index: number;
};

/** Prompt kèm danh sách categories (query lồng qua bảng prompt_categories). */
export type PromptWithCategories = Prompt & {
  categories: Category[];
};

export type Profile = {
  id: string;
  email: string;
  role: "admin" | "user";
};

/** Danh mục kèm số lượng prompt đã xuất bản (đếm ở server). */
export type CategoryWithCount = Category & {
  prompt_count: number;
};

/** Một dòng trong danh sách người dùng (trả về từ RPC get_admin_users). */
export type AdminUser = {
  id: string;
  email: string;
  role: "admin" | "user";
  created_at: string;
};
