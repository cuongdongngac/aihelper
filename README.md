# Cẩm nang Ứng dụng AI cho Cán bộ Y tế Tuyến cơ sở

Ứng dụng web công khai (không cần đăng nhập) giúp bác sĩ, điều dưỡng, cán bộ
trạm y tế xã/phường tra cứu và sao chép các câu lệnh AI mẫu theo từng nhóm
công việc. Kèm trang quản trị `/admin` để nhập liệu.

Tech stack: Next.js 14 (App Router) + TypeScript + Tailwind CSS +
`lucide-react` + Supabase.

## Chạy dự án

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trong trình duyệt.

## Cấu hình Supabase

1. Tạo tệp `.env.local` theo mẫu `.env.example` với 2 biến:
   `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (chấp nhận cả tên key mới `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`).
2. Chạy `schema.sql` trong Supabase SQL Editor (tạo 3 bảng + RLS đọc công khai).
3. Chạy `supabase/admin.sql` (tạo bảng `profiles`, trigger gán admin đầu tiên,
   policy ghi cho admin, bucket Storage `samples`).
   Chạy tiếp `supabase/users.sql` (các hàm quản lý người dùng cho admin:
   xem danh sách, tạo tài khoản, đổi vai trò, xóa tài khoản).
4. Nạp dữ liệu 1 trong 2 cách (chạy đủ 4 file seed theo thứ tự):
   - **Cách A (khuyên dùng):** chạy lần lượt `supabase/seed.sql`,
     `supabase/seed-guideline.sql`, `supabase/seed-clinical.sql`,
     `supabase/seed-ubnd.sql` trong SQL Editor.
   - **Cách B:** thêm `SUPABASE_SERVICE_ROLE_KEY` vào `.env.local` rồi chạy
     `npm run seed`, `npm run seed:guideline`, `npm run seed:clinical`,
     `npm run seed:ubnd` (mỗi lệnh vừa tái sinh file SQL từ file `prompt*.md`
     tương ứng vừa nạp thẳng vào DB).

## Tài khoản quản trị

- Tab **Đăng ký** trên `/login` chỉ hiện khi hệ thống chưa có người dùng nào
  (hàm `needs_setup()` trong `supabase/admin.sql` — nhớ chạy lại file này).
  Tài khoản đầu tiên tự động thành Quản trị viên (nhờ trigger); từ tài
  khoản thứ hai trở đi không thể tự đăng ký email nữa.
- Nút **Đăng nhập bằng Google** luôn hiện. Tài khoản Google đăng nhập lần
  đầu cũng tạo hồ sơ qua trigger (tài khoản đầu tiên vẫn thành admin).
- Đăng nhập bằng tài khoản admin sẽ vào `/admin`: quản lý Danh mục, thêm/sửa
  prompt, gạt xuất bản, tải file mẫu lên bucket `samples`.
- Tab **Người dùng** trong `/admin`: thêm tài khoản cho chuyên gia y tế
  (chọn vai trò Quản trị viên để họ hiệu chỉnh kho câu lệnh), đổi vai trò
  hoặc xóa tài khoản. Tài khoản mới được tự xác thực email, đăng nhập được
  ngay.
- Tài khoản thường đăng nhập xong quay về trang công khai (`?next=`), và
  thấy thêm nút **Chat với Dify** (icon robot) cạnh nút sao chép trên mỗi
  thẻ prompt. Khách chưa đăng nhập không thấy nút này.
- Trang `/login` hỗ trợ `?next=` (chỉ cho redirect nội bộ): admin luôn về
  `/admin`, user thường về đúng trang đã bấm Đăng nhập.

## Nút "Chat với Dify" (demo)

Khai 3 biến môi trường trong `.env.local` (xem `.env.example`):

- `NEXT_PUBLIC_DIFY_CHAT_URL` — URL public của Dify chatbot app sau khi
  Publish. Để trống = ẩn nút.
- `NEXT_PUBLIC_DIFY_PROMPT_PARAM` — tên tham số query chứa nội dung prompt
  (mặc định `prefill`, phải khớp bản patch prefill phía `dify/web`).
- `NEXT_PUBLIC_DIFY_EXTRA_QUERY` — query tĩnh bổ sung (không bắt buộc).

Khi bấm nút, web mở Dify ở tab mới kèm nội dung prompt, đồng thời chép
prompt vào clipboard để dự phòng khi Dify chưa có prefill.

## Bật đăng nhập Google (Supabase Dashboard)

1. Google Cloud Console → Credentials → tạo **OAuth client ID** (loại Web):
   Authorized redirect URI là
   `https://<project-ref>.supabase.co/auth/v1/callback`.
2. Supabase Dashboard → Authentication → Providers → **Google**: Enable,
   dán Client ID + Client Secret vừa tạo, Save.
3. Authentication → URL Configuration: `Site URL` là domain chạy thật của
   web (bản dev thêm `http://localhost:3000` vào Redirect URLs).
4. Không cần biến môi trường mới — code dùng chung URL/anon key đã có.

## Cấu trúc thư mục

- `app/page.tsx` — trang chủ: lưới danh mục kèm số lượng prompt.
- `app/danh-muc/[slug]/page.tsx` — danh sách prompt trong một danh mục
  (thanh bên trên máy tính, dãy nút vuốt ngang trên điện thoại).
- `app/tim-kiem/page.tsx`, `components/SearchResults.tsx` — tìm kiếm không
  dấu toàn bộ kho câu lệnh.
- `components/SiteHeader.tsx`, `SiteFooter.tsx` — khung chung: header dính
  với một nút menu ngữ cảnh duy nhất (nội dung đổi theo khách / người
  dùng / quản trị viên, mục quản trị trỏ thẳng từng thẻ `/admin?tab=`).
- `components/PromptCard.tsx`, `CopyIconButton.tsx`, `GuideAccordion.tsx`,
  `HighlightPrompt.tsx`, `CategoryNav.tsx` — thẻ prompt và các khối con.
- `app/login/page.tsx`, `app/admin/page.tsx`,
  `components/admin/*` — xác thực và quản trị.
- `app/auth/callback/route.ts` — đổi mã OAuth (Google) lấy session.

## Cài như ứng dụng (PWA)

Web đạt chuẩn cài đặt của Android/iOS (phỏng theo dự án giapha-os):

- `public/manifest.webmanifest` + icon trong `public/icons/` (sinh bằng
  `node scripts/generate-pwa-icons.mjs`, thuần Node.js không cần thêm gói).
- `public/sw.js` chỉ cache tài nguyên tĩnh có mã băm và icon, không cache
  dữ liệu; mất mạng hiện `public/offline.html`. Service worker chỉ đăng ký
  ở bản production (`components/PwaRegister.tsx`).
- Nút **Cài ứng dụng** trên thanh đầu trang (`components/InstallAppButton.tsx`):
  Android bấm là cài, iPhone mở hướng dẫn "Chia sẻ → Thêm vào MH chính".
- `next.config.mjs` ép đúng Content-Type và chống cache cho manifest/SW.

Lưu ý: trình duyệt chỉ cho cài PWA qua **HTTPS** (hoặc `localhost` lúc dev).
Sau khi đổi icon/manifest, tăng `VERSION` trong `public/sw.js` để xóa cache cũ.
- `lib/` — Supabase client/server, types, query, chuẩn hóa tiếng Việt.
- `scripts/seed.mjs` — bóc tách `prompt.md` → `supabase/seed.sql` + seed trực tiếp.
- `scripts/seed-guideline.mjs`, `scripts/seed-clinical.mjs`,
  `scripts/seed-ubnd.mjs` — tương tự cho 3 bộ câu lệnh GL, clinical, UB
  (từ `prompt-guideline-2020.md`, `prompt-clinical-guidelines.md`,
  `prompt-ubnd-xa.md`).
- `supabase/admin.sql` — policy admin, profiles, trigger, bucket.
- `components/admin/UserManager.tsx`, `supabase/users.sql` — quản lý người
  dùng (thêm tài khoản admin, đổi vai trò, xóa).
- `schema.sql`, `guide.md`, `prompt.md` — tài liệu gốc của dự án.
