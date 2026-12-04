Bạn là một chuyên gia phát triển Web (Next.js App Router, TypeScript, Tailwind CSS) và chuyên gia thiết kế UX/UI cho lĩnh vực Y tế. Hãy xây dựng cho tôi một ứng dụng web công khai (không cần đăng nhập) mang tên: **"Cẩm nang Ứng dụng AI cho Cán bộ Y tế Tuyến cơ sở"**.

### 1. Tech Stack yêu cầu
- **Framework:** Next.js 14+ (App Router), TypeScript.
- **Styling:** Tailwind CSS, thư viện icon `lucide-react`.
- **Database:** Supabase (`@supabase/supabase-js`). Sử dụng biến môi trường `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **Render:** Server Component để fetch dữ liệu ban đầu từ Supabase (đảm bảo SEO và tốc độ tải nhanh trên mạng 4G yếu), kết hợp Client Component để xử lý tìm kiếm, lọc và sao chép tức thì.

### 2. Cấu trúc Database hiện có trên Supabase
Tôi đã tạo sẵn 3 bảng với quan hệ nhiều - nhiều (Many-to-Many) như sau. Hãy viết code query khớp chính xác với tên bảng và tên cột này:

1. `categories`: `id` (uuid), `name` (text), `slug` (text), `order_index` (int).
2. `prompts`: `id` (uuid), `title` (text), `prompt_content` (text), `guide_text` (text, nullable), `required_docs` (text, nullable), `sample_file_url` (text, nullable), `recommended_ai` (text, nullable), `is_published` (boolean), `order_index` (int).
3. `prompt_categories`: `prompt_id` (uuid), `category_id` (uuid).

*Lưu ý khi query:* Chỉ lấy các bản ghi có `is_published = true`, sắp xếp theo `order_index` tăng dần. Query lồng nhau để lấy kèm danh sách `categories` của từng `prompt`.

### 3. Yêu cầu Thiết kế Giao diện & Trải nghiệm (UI/UX)
Đối tượng sử dụng là bác sĩ, điều dưỡng, cán bộ trạm y tế xã/phường (thường dùng điện thoại di động, cần sự rõ ràng, chữ to, thao tác ít bước nhất).

- **Phong cách & Màu sắc:** Sạch sẽ, tin cậy chuẩn y tế. Nền trang màu xám nhạt (`bg-slate-50`), thẻ nội dung màu trắng (`bg-white`) có viền mảnh (`border-slate-200`). Màu chủ đạo là Xanh dương y tế (`sky-600` / `teal-600`). Cỡ chữ tối thiểu `16px` cho nội dung đọc.
- **Header (Cố định hoặc gọn gàng ở trên cùng):**
  - Tên ứng dụng + Mô tả ngắn 1 dòng.
  - **Thanh tìm kiếm lớn:** Tìm kiếm theo thời gian thực (client-side search) theo tiêu đề, nội dung prompt và cả tài liệu cần chuẩn bị. Hỗ trợ tìm kiếm không dấu tiếng Việt càng tốt.
- **Thanh lọc Danh mục (Filter Bar):**
  - Danh sách các nút (Pills) nằm ngang, hỗ trợ vuốt ngang trên điện thoại (`overflow-x-auto`).
  - Nút đầu tiên luôn là **"Tất cả"** (kèm số lượng prompt), tiếp theo là danh sách `categories` lấy từ database. Bấm vào danh mục nào thì lọc ngay các prompt thuộc danh mục đó.
- **Danh sách Thẻ Prompt (Prompt Cards):**
  - Hiển thị dạng lưới: 1 cột trên điện thoại, 2 cột trên máy tính (`grid-cols-1 lg:grid-cols-2 gap-6`).
  - Mỗi thẻ hiển thị theo đúng luồng 4 phần từ trên xuống dưới:
    1. **Phần đầu thẻ:** Các nhãn (badges) hiển thị tên `categories` mà prompt thuộc về + Nhãn nhỏ hiển thị `recommended_ai` (VD: Khuyên dùng: ChatGPT, Gemini). Tiêu đề `title` in đậm, rõ ràng.
    2. **Khối Tài liệu cần chuẩn bị (Chỉ hiển thị nếu `required_docs` có dữ liệu):** Đặt trong một khung màu vàng nhạt (`bg-amber-50 border-amber-200 text-amber-900`) với icon cảnh báo/tài liệu. Hiển thị rõ cần tải file gì lên AI, kèm lời nhắc nhỏ: *"Lưu ý: Che/xóa thông tin định danh cá nhân bệnh nhân trước khi tải lên"*. Nếu có `sample_file_url`, hiển thị thêm nút **"Tải file mẫu"** dẫn tới link đó.
    3. **Khối Nội dung Câu lệnh (`prompt_content`):** Đặt trong khung xám nhẹ (`bg-slate-100 rounded-lg p-4`). Các từ nằm trong ngoặc vuông như `[Tuổi]`, `[Triệu chứng]` được tự động highlight (in đậm hoặc tô màu xanh) để người dùng dễ nhận biết chỗ cần sửa.
       - **Nút Copy nổi bật:** Đặt nút **"Sao chép câu lệnh"** to, dễ bấm (`min-h-[44px]`). Khi bấm vào, copy toàn bộ `prompt_content` vào clipboard, đổi trạng thái nút sang màu xanh lá với chữ **"Đã chép! Hãy dán vào AI"** trong 2.5 giây.
    4. **Phần Hướng dẫn sử dụng (`guide_text` - Chỉ hiển thị nếu có dữ liệu):** Thiết kế dạng Accordion (Thu gọn/Mở rộng) với tiêu đề *"Xem hướng dẫn thao tác chi tiết"* để giữ giao diện thẻ gọn gàng. Khi bấm mở ra sẽ hiển thị rõ ràng từng bước (giữ nguyên định dạng xuống dòng `\n`).

### 4. Yêu cầu bổ sung
- Nếu chưa cấu hình biến môi trường Supabase hoặc database trống, hãy hiển thị thông báo hướng dẫn thân thiện thay vì làm sập trang (crash).
- Tối ưu hóa hoàn toàn cho thiết bị di động (Mobile-first).
- Hãy tạo đầy đủ các file cần thiết (cấu hình Supabase client, định nghĩa TypeScript types, trang chủ `page.tsx`, và các component con tách bạch rõ ràng).
### 5. Hệ thống Xác thực & Trang Quản trị (`/admin`)
Tôi đã cập nhật database trên Supabase với bảng `profiles` (`id`, `email`, `role` - giá trị `'admin'` hoặc `'user'`). Hệ thống database đã có sẵn Trigger tự động gán `role = 'admin'` cho người dùng đăng ký tài khoản đầu tiên. Hãy xây dựng thêm phần quản trị như sau:

1. **Trang Đăng nhập / Đăng ký (`/login`):**
   - Giao diện tối giản sử dụng Supabase Auth (Email + Mật khẩu).
   - Cho phép chuyển đổi giữa tab **Đăng nhập** và **Đăng ký** (kèm dòng ghi chú nhỏ: *"Tài khoản đăng ký đầu tiên trên hệ thống sẽ tự động được cấp quyền Quản trị viên"*).
   - Sau khi đăng nhập thành công, kiểm tra cột `role` trong bảng `profiles`: nếu là `'admin'` thì chuyển hướng vào `/admin`, nếu không thì thông báo *"Tài khoản của bạn không có quyền quản trị"* và nút đăng xuất.

2. **Trang Quản trị (`/admin`):**
   - Bảo vệ route này: Nếu chưa đăng nhập hoặc `role !== 'admin'`, tự động đẩy về `/login`.
   - **Quản lý Danh mục (`categories`):** Thêm, sửa, xóa danh mục và chỉnh số thứ tự hiển thị (`order_index`).
   - **Quản lý Kho Prompt (`prompts`):** 
     - Danh sách tất cả prompt (bao gồm cả bài đã xuất bản và bài nháp `is_published = false`), có nút gạt nhanh (Toggle) để Bật/Tắt xuất bản.
     - Form Thêm / Sửa Prompt đầy đủ các trường: Tiêu đề, Chọn nhiều danh mục cùng lúc (checkboxes/multi-select lưu vào bảng `prompt_categories`), Nội dung Prompt, Tài liệu cần chuẩn bị (`required_docs`), Link file mẫu (`sample_file_url` - hỗ trợ upload trực tiếp lên bucket `samples` của Supabase Storage rồi tự điền link), Công cụ AI khuyên dùng, Hướng dẫn thao tác (`guide_text`), và Thứ tự hiển thị.
   - **Giao diện đồng bộ:** Giữ phong cách sạch sẽ, dễ thao tác giống trang chủ, có nút **"Xem trang công khai"** để tiện kiểm tra thành quả sau khi nhập liệu.
