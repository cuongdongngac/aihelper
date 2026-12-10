-- 1. Tạo bảng danh mục (categories)
CREATE TABLE public.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  order_index INT DEFAULT 0,
  tab TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Tạo bảng kho prompt (prompts) - Đã bỏ cột category_id
CREATE TABLE public.prompts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  prompt_content TEXT NOT NULL,
  guide_text TEXT,
  required_docs TEXT,
  sample_file_url TEXT,
  recommended_ai TEXT DEFAULT 'ChatGPT, Gemini',
  is_published BOOLEAN DEFAULT false,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Tạo bảng trung gian cho quan hệ nhiều - nhiều (prompt_categories)
CREATE TABLE public.prompt_categories (
  prompt_id UUID REFERENCES public.prompts(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (prompt_id, category_id) -- Khóa chính kép chống trùng lặp
);

-- 4. Tạo index tối ưu tốc độ truy vấn
CREATE INDEX idx_prompt_categories_prompt ON public.prompt_categories(prompt_id);
CREATE INDEX idx_prompt_categories_category ON public.prompt_categories(category_id);
CREATE INDEX idx_prompts_published ON public.prompts(is_published);

-- 5. Bật Row Level Security (RLS) cho cả 3 bảng
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_categories ENABLE ROW LEVEL SECURITY;

-- 6. Tạo Policy cho phép đọc công khai (anon)
CREATE POLICY "Cho phép xem danh mục công khai" 
ON public.categories FOR SELECT 
TO anon, authenticated 
USING (true);

CREATE POLICY "Chỉ cho phép xem prompt đã xuất bản" 
ON public.prompts FOR SELECT 
TO anon, authenticated 
USING (is_published = true);

CREATE POLICY "Cho phép xem liên kết danh mục công khai" 
ON public.prompt_categories FOR SELECT 
TO anon, authenticated 
USING (true);

-- 7. Thêm dữ liệu mẫu & gán 1 prompt vào 2 danh mục để test
WITH inserted_cats AS (
  INSERT INTO public.categories (name, slug, order_index) VALUES
  ('Khám & Tư vấn bệnh nhân', 'kham-tu-van', 1),
  ('Báo cáo & Thống kê y tế', 'bao-cao-thong-ke', 2),
  ('Truyền thông giáo dục sức khỏe', 'truyen-thong-gdsk', 3)
  RETURNING id, slug
),
inserted_prompt AS (
  INSERT INTO public.prompts (
    title, 
    prompt_content, 
    guide_text, 
    required_docs, 
    recommended_ai, 
    is_published
  ) VALUES (
    'Giải thích kết quả xét nghiệm máu dễ hiểu cho người cao tuổi',
    'Đóng vai bác sĩ tuyến cơ sở tận tâm. Hãy giải thích các chỉ số xét nghiệm máu trong tài liệu đính kèm bằng ngôn ngữ bình dân, dễ hiểu cho bệnh nhân [Tuổi] tuổi, bị [Bệnh nền nếu có]. Chỉ rõ chỉ số nào bất thường, nguy cơ là gì và 3 lời khuyên ăn uống, sinh hoạt cụ thể tại nhà.',
    '1. Chụp ảnh phiếu xét nghiệm (Lưu ý: Che phần Họ tên, SĐT, Địa chỉ của bệnh nhân).\n2. Tải ảnh lên khung chat của AI.\n3. Dán câu lệnh này vào và bấm gửi.',
    'Ảnh chụp phiếu kết quả xét nghiệm (đã che thông tin định danh cá nhân)',
    'ChatGPT, Gemini',
    true
  )
  RETURNING id
)
-- Gán prompt mẫu này vào cả 2 danh mục: 'kham-tu-van' và 'truyen-thong-gdsk'
INSERT INTO public.prompt_categories (prompt_id, category_id)
SELECT inserted_prompt.id, inserted_cats.id
FROM inserted_prompt, inserted_cats
WHERE inserted_cats.slug IN ('kham-tu-van', 'truyen-thong-gdsk');
