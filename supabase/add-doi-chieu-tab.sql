-- Tab lớn thứ 4 "doi-chieu" (Đối chiếu hồ sơ, văn bản) cho App Dify
-- đặc thù nhận văn bản tải lên để đối chiếu.
-- Chạy 1 lần trong Supabase SQL Editor, SAU add-category-tab.sql và
-- add-tab-dify-urls.sql. Chạy lại nhiều lần an toàn.

-- 1. Nới CHECK cho phép id tab mới.
ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_tab_check;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'categories_tab_check'
  ) THEN
    ALTER TABLE public.categories ADD CONSTRAINT categories_tab_check
      CHECK (tab IS NULL OR tab IN ('tram', 'chuyen-mon', 'ubnd-xa', 'doi-chieu'));
  END IF;
END
$$;

-- 2. Dòng App Dify của tab mới (admin nhập URL sau trong /admin).
INSERT INTO public.tab_dify_apps (tab_id, dify_app_url) VALUES
  ('doi-chieu', NULL)
ON CONFLICT (tab_id) DO NOTHING;

-- 3. Chuyển 2 nhóm hiển nhiên nhất sang tab mới: thẩm định hồ sơ trợ
-- cấp (UB.1–UB.3) và xử lý văn bản đến (UB.17–UB.18). Các nhóm khác
-- admin chuyển thủ công trong /admin khi có phản hồi người dùng.
UPDATE public.categories
SET tab = 'doi-chieu'
WHERE slug IN ('tro-giup-xa-hoi-huu-tri', 'tiep-nhan-trien-khai-van-ban');
