-- ============================================================
-- Cẩm nang AI Y tế — "MCP của tôi" (danh mục server + token theo user)
-- Chạy 1 lần trong Supabase Dashboard → SQL Editor.
-- File này an toàn khi chạy lại nhiều lần (idempotent).
-- Yêu cầu: đã chạy schema.sql và supabase/admin.sql trước đó
-- (cần bảng public.profiles và hàm public.is_admin()).
-- Tham khảo mô hình RLS của supabase/add-tab-dify-urls.sql.
-- ============================================================

-- 1. Danh mục MCP server ---------------------------------------
-- Mỗi dòng là một MCP mà web hướng dẫn cài (vd dify-rag).
-- config_template là mẫu JSON chèn vào mcp_config.json, dùng 2
-- chỗ đặt: {{SERVER_URL}} và {{TOKEN}} — web thay bằng giá trị
-- thật của từng user khi hiển thị nút copy / lệnh 1 dòng.
CREATE TABLE IF NOT EXISTS public.mcp_servers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  transport TEXT NOT NULL DEFAULT 'streamable-http'
    CHECK (transport IN ('streamable-http', 'sse', 'stdio')),
  server_url TEXT,
  config_template JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  order_index INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.mcp_servers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Người đăng nhập xem MCP đang bật" ON public.mcp_servers;
CREATE POLICY "Người đăng nhập xem MCP đang bật"
ON public.mcp_servers FOR SELECT
TO authenticated
USING (is_active = true);

DROP POLICY IF EXISTS "Admin toàn quyền MCP" ON public.mcp_servers;
CREATE POLICY "Admin toàn quyền MCP"
ON public.mcp_servers FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 2. Token MCP theo từng user ----------------------------------
-- Mỗi user có 1 dòng cho mỗi MCP được cấp. User chỉ đọc được
-- dòng của chính mình và chỉ khi chưa bị thu hồi (revoked).
-- Admin cấp/thu hồi bằng SQL bên dưới (mục 4) hoặc trang /admin
-- (làm sau). Token là Bearer token mà server MCP chấp nhận.
CREATE TABLE IF NOT EXISTS public.mcp_credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  server_id UUID NOT NULL REFERENCES public.mcp_servers(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  label TEXT,
  revoked BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, server_id, label)
);

ALTER TABLE public.mcp_credentials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Người dùng xem token MCP của mình" ON public.mcp_credentials;
CREATE POLICY "Người dùng xem token MCP của mình"
ON public.mcp_credentials FOR SELECT
TO authenticated
USING (auth.uid() = user_id AND revoked = false);

DROP POLICY IF EXISTS "Admin toàn quyền token MCP" ON public.mcp_credentials;
CREATE POLICY "Admin toàn quyền token MCP"
ON public.mcp_credentials FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 3. Seed server dify-rag --------------------------------------
-- Khớp mẫu trong mcp_config.json (khóa "dify-rag").
INSERT INTO public.mcp_servers (slug, display_name, description, transport, server_url, config_template, is_active, order_index)
VALUES (
  'dify-rag',
  'Dify RAG',
  'Hỏi đáp tri thức Dify ngay trong Antigravity.',
  'streamable-http',
  'https://mcp.learning.io.vn/mcp',
  '{"serverUrl": "{{SERVER_URL}}", "headers": {"Authorization": "Bearer {{TOKEN}}"}}'::jsonb,
  true,
  1
)
ON CONFLICT (slug) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  transport = EXCLUDED.transport,
  server_url = EXCLUDED.server_url,
  config_template = EXCLUDED.config_template,
  is_active = EXCLUDED.is_active,
  order_index = EXCLUDED.order_index,
  updated_at = now();

-- 4. Cấp / thu hồi token (admin chạy khi có user mới) -----------
-- Cấp cho 1 user theo email:
--   INSERT INTO public.mcp_credentials (user_id, server_id, token, label)
--   SELECT p.id, s.id, '<bearer-token-cua-user>', 'Mặc định'
--   FROM public.profiles p, public.mcp_servers s
--   WHERE p.email = '<email-user>' AND s.slug = 'dify-rag'
--   ON CONFLICT (user_id, server_id, label) DO UPDATE
--   SET token = EXCLUDED.token, revoked = false, updated_at = now();
--
-- Thu hồi (user mất quyền xem ngay nhờ policy revoked = false):
--   UPDATE public.mcp_credentials c
--   SET revoked = true, updated_at = now()
--   FROM public.profiles p, public.mcp_servers s
--   WHERE c.user_id = p.id AND c.server_id = s.id
--     AND p.email = '<email-user>' AND s.slug = 'dify-rag';
