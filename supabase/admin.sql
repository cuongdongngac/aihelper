-- ============================================================
-- Cẩm nang AI Y tế — Quyền quản trị, profiles, trigger, Storage
-- Chạy 1 lần trong Supabase Dashboard → SQL Editor.
-- File này an toàn khi chạy lại nhiều lần (idempotent).
-- Yêu cầu: đã chạy schema.sql trước đó.
-- ============================================================

-- 1. Bảng profiles (nếu chưa có) --------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Người dùng xem được hồ sơ của mình" ON public.profiles;
CREATE POLICY "Người dùng xem được hồ sơ của mình"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- 2. Hàm kiểm tra quyền admin (dùng trong các policy bên dưới) ---
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

DROP POLICY IF EXISTS "Admin xem mọi hồ sơ" ON public.profiles;
CREATE POLICY "Admin xem mọi hồ sơ"
ON public.profiles FOR SELECT
TO authenticated
USING (public.is_admin());

-- 3. Trigger: tự tạo profile khi đăng ký; tài khoản ĐẦU TIÊN làm admin
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_count INT;
BEGIN
  SELECT COUNT(*) INTO user_count FROM public.profiles;
  INSERT INTO public.profiles (id, email, role)
  VALUES (
    NEW.id,
    NEW.email,
    CASE WHEN user_count = 0 THEN 'admin' ELSE 'user' END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Quyền đầy đủ cho admin trên 3 bảng --------------------------
DROP POLICY IF EXISTS "Admin toàn quyền danh mục" ON public.categories;
CREATE POLICY "Admin toàn quyền danh mục"
ON public.categories FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin toàn quyền prompt" ON public.prompts;
CREATE POLICY "Admin toàn quyền prompt"
ON public.prompts FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin toàn quyền liên kết" ON public.prompt_categories;
CREATE POLICY "Admin toàn quyền liên kết"
ON public.prompt_categories FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 5. Bucket Storage "samples" chứa file mẫu ----------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('samples', 'samples', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Ai cũng đọc được file mẫu" ON storage.objects;
CREATE POLICY "Ai cũng đọc được file mẫu"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'samples');

DROP POLICY IF EXISTS "Admin tải file mẫu lên" ON storage.objects;
CREATE POLICY "Admin tải file mẫu lên"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'samples' AND public.is_admin());

DROP POLICY IF EXISTS "Admin sửa file mẫu" ON storage.objects;
CREATE POLICY "Admin sửa file mẫu"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'samples' AND public.is_admin())
WITH CHECK (bucket_id = 'samples' AND public.is_admin());

DROP POLICY IF EXISTS "Admin xóa file mẫu" ON storage.objects;
CREATE POLICY "Admin xóa file mẫu"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'samples' AND public.is_admin());

-- 6. Kiểm tra hệ thống đã có người dùng chưa -----------------------
-- Trang /login gọi hàm này để ẩn/hiện tab Đăng ký: tab chỉ hiện khi
-- chưa có người dùng nào (tạo tài khoản admin đầu tiên).
CREATE OR REPLACE FUNCTION public.needs_setup()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles);
$$;

GRANT EXECUTE ON FUNCTION public.needs_setup() TO anon, authenticated;
