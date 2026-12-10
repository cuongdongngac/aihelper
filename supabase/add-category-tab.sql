-- Tab lớn của từng danh mục (admin gán trong /admin, thẻ Danh mục).
-- Trang chủ nhóm theo tab này; nút "Dùng với AI" mở App Dify của tab này.
-- Chạy 1 lần trong Supabase SQL Editor. Chạy lại nhiều lần an toàn.
--
-- Các dòng đã có được điền theo luật cũ trong lib/themes.ts
-- (order_index <= 13 → tram, >= 37 → ubnd-xa, còn lại → chuyen-mon).

ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS tab TEXT;

UPDATE public.categories
SET tab = CASE
  WHEN order_index <= 13 THEN 'tram'
  WHEN order_index >= 37 THEN 'ubnd-xa'
  ELSE 'chuyen-mon'
END
WHERE tab IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'categories_tab_check'
  ) THEN
    ALTER TABLE public.categories ADD CONSTRAINT categories_tab_check
      CHECK (tab IS NULL OR tab IN ('tram', 'chuyen-mon', 'ubnd-xa'));
  END IF;
END
$$;
