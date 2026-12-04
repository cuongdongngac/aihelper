-- ============================================================
-- Cẩm nang AI Y tế — Quản lý người dùng cho Quản trị viên
-- Chạy 1 lần trong Supabase Dashboard → SQL Editor.
-- File này an toàn khi chạy lại nhiều lần (idempotent).
-- Yêu cầu: đã chạy schema.sql và supabase/admin.sql trước đó
-- (cần bảng public.profiles và extension pgcrypto).
-- Tham khảo mô hình quản lý user của dự án holegiapha.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Kiểu trả về cho get_admin_users ------------------------------
DROP TYPE IF EXISTS public.admin_user_data CASCADE;
CREATE TYPE public.admin_user_data AS (
  id uuid,
  email text,
  role text,
  created_at timestamptz
);

-- 1. Danh sách người dùng (chỉ admin được gọi) -----------------
CREATE OR REPLACE FUNCTION public.get_admin_users()
RETURNS SETOF public.admin_user_data
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') THEN
    RAISE EXCEPTION 'Access denied.';
  END IF;

  RETURN QUERY
  SELECT au.id, au.email::text, COALESCE(p.role, 'user'), au.created_at
  FROM auth.users au
  LEFT JOIN public.profiles p ON au.id = p.id
  ORDER BY au.created_at DESC;
END;
$$;

-- 2. Đổi vai trò người dùng ------------------------------------
CREATE OR REPLACE FUNCTION public.set_user_role(target_user_id uuid, new_role text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') THEN
    RAISE EXCEPTION 'Access denied.';
  END IF;

  IF new_role NOT IN ('admin', 'user') THEN
    RAISE EXCEPTION 'Vai trò không hợp lệ.';
  END IF;

  IF auth.uid() = target_user_id AND new_role <> 'admin' THEN
    RAISE EXCEPTION 'Không thể tự gỡ quyền quản trị của chính mình.';
  END IF;

  UPDATE public.profiles
  SET role = new_role
  WHERE id = target_user_id;
END;
$$;

-- 3. Xóa tài khoản người dùng ----------------------------------
CREATE OR REPLACE FUNCTION public.delete_user(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') THEN
    RAISE EXCEPTION 'Access denied.';
  END IF;

  IF auth.uid() = target_user_id THEN
    RAISE EXCEPTION 'Không thể tự xóa chính mình.';
  END IF;

  -- Xóa auth.users sẽ tự cascade sang public.profiles.
  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$;

-- 4. Admin tạo tài khoản mới -----------------------------------
-- LƯU Ý: các cột token/string BẮT BUỘC để '' (chuỗi rỗng),
-- KHÔNG để NULL — Supabase Auth sẽ lỗi "converting NULL to
-- string is unsupported" nếu có trường NULL.
CREATE OR REPLACE FUNCTION public.admin_create_user(
  new_email text,
  new_password text,
  new_role text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth', 'extensions'
AS $function$
DECLARE
  new_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') THEN
    RAISE EXCEPTION 'Access denied.';
  END IF;

  IF new_role NOT IN ('admin', 'user') THEN
    RAISE EXCEPTION 'Vai trò không hợp lệ.';
  END IF;

  IF new_email IS NULL OR new_email NOT LIKE '%@%.%' THEN
    RAISE EXCEPTION 'Email không hợp lệ.';
  END IF;

  IF new_password IS NULL OR char_length(new_password) < 6 THEN
    RAISE EXCEPTION 'Mật khẩu phải từ 6 ký tự trở lên.';
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE email = new_email) THEN
    RAISE EXCEPTION 'Email này đã được sử dụng.';
  END IF;

  new_id := gen_random_uuid();

  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at,          -- Tự xác thực: bỏ qua bước xác nhận email
    confirmation_token,          -- Phải là '' chứ không phải NULL
    recovery_token,              -- Phải là '' chứ không phải NULL
    email_change_token_new,      -- Phải là '' chứ không phải NULL
    email_change_token_current,  -- Phải là '' chứ không phải NULL
    reauthentication_token,      -- Phải là '' chứ không phải NULL
    email_change,                -- Phải là '' chứ không phải NULL
    phone_change,                -- Phải là '' chứ không phải NULL
    phone_change_token,          -- Phải là '' chứ không phải NULL
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  VALUES (
    new_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    new_email, crypt(new_password, gen_salt('bf')),
    now(),
    '', '', '', '', '', '', '', '',
    '{"provider":"email","providers":["email"]}', '{}', now(), now()
  );

  -- Trigger on_auth_user_created đã tự tạo profile (role 'user');
  -- câu lệnh này chốt lại email + vai trò mà admin đã chọn.
  INSERT INTO public.profiles (id, email, role)
  VALUES (new_id, new_email, new_role)
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, role = EXCLUDED.role;

  RETURN new_id;
END;
$function$;
