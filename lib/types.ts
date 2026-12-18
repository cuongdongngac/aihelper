export type Category = {
  id: string;
  name: string;
  slug: string;
  order_index: number;
  /** Tab lớn chứa danh mục ('tram' | 'chuyen-mon' | 'ubnd-xa' | 'doi-chieu'). */
  tab: string | null;
};

/**
 * Một dòng trong bảng tab_dify_apps: link App Dify nội bộ của một tab
 * lớn. Chỉ trang /admin và API /api/dify-urls (yêu cầu đăng nhập) đọc
 * bảng này, nên link không lọt vào HTML của khách.
 */
export type TabDifyApp = {
  tab_id: string;
  dify_app_url: string | null;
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

/** Một dòng trong bảng mcp_servers: MCP mà web hướng dẫn cài. */
export type McpServer = {
  id: string;
  slug: string;
  display_name: string;
  description: string | null;
  transport: string;
  server_url: string | null;
  /** Mẫu JSON do admin dán, chứa chỗ đặt {{SERVER_URL}}, {{TOKEN}}. */
  config_template: unknown;
  is_active: boolean;
  order_index: number;
};

/** Token của user đang đăng nhập cho một MCP (bảng mcp_credentials). */
export type McpCredential = {
  server_id: string;
  token: string;
  label: string | null;
};
