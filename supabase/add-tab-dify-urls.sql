-- URL App Dify nội bộ theo từng tab lớn (nút "Dùng với AI").
-- Mỗi tab (tram / chuyen-mon / ubnd-xa) gắn một App Dify riêng.
-- Chạy 1 lần trong Supabase SQL Editor, SAU admin.sql (cần hàm is_admin()).
-- Chạy lại nhiều lần an toàn.
--
-- Ghi chú: bản nháp trước đó gắn URL theo từng danh mục
-- (cột categories.dify_app_url) nhưng chưa triển khai; lệnh dưới dọn
-- cột đó nếu đã lỡ chạy.

ALTER TABLE public.categories DROP COLUMN IF EXISTS dify_app_url;

CREATE TABLE IF NOT EXISTS public.tab_dify_apps (
  tab_id TEXT PRIMARY KEY,
  dify_app_url TEXT
);

INSERT INTO public.tab_dify_apps (tab_id, dify_app_url) VALUES
  ('tram', NULL),
  ('chuyen-mon', NULL),
  ('ubnd-xa', NULL)
ON CONFLICT (tab_id) DO NOTHING;

ALTER TABLE public.tab_dify_apps ENABLE ROW LEVEL SECURITY;

-- Người đăng nhập được xem (API /api/dify-urls dùng session user).
-- Khách (anon) không có quyền: link nội bộ không lọt ra ngoài.
DROP POLICY IF EXISTS "Người đăng nhập xem link Dify theo tab" ON public.tab_dify_apps;
CREATE POLICY "Người đăng nhập xem link Dify theo tab"
ON public.tab_dify_apps FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Admin toàn quyền link Dify theo tab" ON public.tab_dify_apps;
CREATE POLICY "Admin toàn quyền link Dify theo tab"
ON public.tab_dify_apps FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());
