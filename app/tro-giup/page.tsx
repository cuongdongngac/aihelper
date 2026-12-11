import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  ClipboardCopy,
  Home,
  KeyRound,
  LogIn,
  MousePointerClick,
  Search,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Trợ giúp & cách hệ thống hoạt động",
  description:
    "Nguyên tắc hoạt động của Cẩm nang AI Y tế: hỏi tổng quát không cần đăng nhập và hỏi chuyên sâu có quy chiếu qua chat Dify.",
};

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-base font-bold text-white"
        aria-hidden
      >
        {n}
      </span>
      <div className="min-w-0">
        <p className="text-base font-semibold text-slate-900">{title}</p>
        <div className="mt-0.5 text-base leading-relaxed text-slate-600">
          {children}
        </div>
      </div>
    </li>
  );
}

export default function HelpPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 sm:px-6">
      {/* Tiêu đề */}
      <div className="py-8 text-center sm:py-10">
        <h1 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
          Trợ giúp: hệ thống này hoạt động thế nào?
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">
          Đây là <strong className="text-slate-900">thư viện câu lệnh AI mẫu</strong>{" "}
          cho cán bộ y tế tuyến cơ sở: thay vì tự nghĩ câu hỏi cho AI, anh/chị
          chọn mẫu có sẵn, điền thông tin của mình vào, rồi gửi cho AI trả lời.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {/* 1. Mục đích */}
        <section
          aria-labelledby="muc-dich"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2
            id="muc-dich"
            className="flex items-center gap-2 text-xl font-bold text-slate-900"
          >
            <Home className="h-5 w-5 text-teal-700" aria-hidden />
            1. Hệ thống này để làm gì?
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-700">
            <li>
              Gom sẵn hàng trăm <strong>câu lệnh mẫu</strong> theo đúng việc của
              trạm: tư vấn, tiêm chủng, khám chữa bệnh, sổ sách, tham mưu UBND
              xã…
            </li>
            <li>
              Mỗi mẫu đã được soạn theo “khung chuẩn” để AI hiểu đúng ý, anh/chị
              chỉ cần thay phần trong{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm font-semibold text-teal-800">
                [ngoặc vuông]
              </code>{" "}
              bằng thông tin thật (ví dụ: [tuổi], [triệu chứng]).
            </li>
            <li>
              Có 2 cách dùng: <strong>hỏi tổng quát</strong> trên ChatGPT/Gemini
              (không cần đăng nhập) và <strong>hỏi chuyên sâu có quy chiếu</strong>{" "}
              trên chat Dify nội bộ (cần đăng nhập). Chi tiết ở mục 3 và 4.
            </li>
          </ul>
        </section>

        {/* 2. Nguyên tắc chung */}
        <section
          aria-labelledby="nguyen-tac"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2
            id="nguyen-tac"
            className="flex items-center gap-2 text-xl font-bold text-slate-900"
          >
            <MousePointerClick className="h-5 w-5 text-teal-700" aria-hidden />
            2. Nguyên tắc chung (áp dụng cho cả 2 cách)
          </h2>
          <ol className="mt-4 flex flex-col gap-4">
            <Step n={1} title="Chọn mẫu đúng việc cần làm">
              Duyệt theo 4 mảng công việc trên trang chủ (
              <em>
                Việc trạm hằng ngày • Tra cứu chuyên môn • Tham mưu UBND xã •
                Đối chiếu hồ sơ, văn bản
              </em>
              ) hoặc gõ từ khóa vào ô{" "}
              <Link href="/tim-kiem" className="font-medium text-teal-700 underline">
                tìm kiếm
              </Link>{" "}
              — gõ không dấu vẫn tìm được.
            </Step>
            <Step n={2} title="Sao chép và điền thông tin của mình">
              Bấm nút <strong>sao chép</strong>, rồi thay các chỗ trong [ngoặc]
              bằng tình huống thật. Phần nào in đậm/tô màu trong mẫu chính là
              chỗ cần sửa.
            </Step>
            <Step n={3} title="Dán vào AI và đọc kỹ câu trả lời">
              Dán câu lệnh vào ChatGPT/Gemini (cách 1) hoặc vào chat Dify (cách
              2). AI chỉ <strong>hỗ trợ tham khảo</strong> — quyết định chuyên
              môn cuối cùng luôn thuộc về cán bộ y tế.
            </Step>
          </ol>
          <p className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-base text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <span>
              <strong>An toàn dữ liệu:</strong> không nhập họ tên, địa chỉ, số
              điện thoại người bệnh vào bất kỳ AI nào. Cần tải hồ sơ lên thì
              che/xóa thông tin định danh trước.
            </span>
          </p>
        </section>

        {/* 3. Cách 1 */}
        <section
          aria-labelledby="cach-1"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2
            id="cach-1"
            className="flex items-center gap-2 text-xl font-bold text-slate-900"
          >
            <User className="h-5 w-5 text-teal-700" aria-hidden />
            3. Cách 1 — Hỏi tổng quát, không cần đăng nhập
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-700">
            Dành cho khách truy cập và các câu hỏi thường ngày: soạn bài truyền
            thông, tra cứu kiến thức chung, viết dự thảo báo cáo…
          </p>
          <ol className="mt-4 flex flex-col gap-4">
            <Step n={1} title="Mở một thẻ câu lệnh mẫu">
              Tìm đúng mẫu trên trang chủ hoặc trang{" "}
              <Link href="/tim-kiem" className="font-medium text-teal-700 underline">
                tìm kiếm
              </Link>
              .
            </Step>
            <Step n={2} title="Bấm nút sao chép">
              Nút có biểu tượng{" "}
              <ClipboardCopy className="inline h-4 w-4 text-slate-500" aria-hidden />{" "}
              ở góc phải tiêu đề. Nút sẽ báo “Đã chép!” trong vài giây.
            </Step>
            <Step n={3} title="Dán vào ChatGPT / Gemini / AI bất kỳ">
              Mở ứng dụng AI quen thuộc, dán câu lệnh vào, sửa các chỗ [ngoặc]
              rồi gửi. Mỗi thẻ mẫu đều gợi ý công cụ phù hợp ở nhãn{" "}
              <Sparkles className="inline h-4 w-4 text-sky-600" aria-hidden />{" "}
              (ví dụ: “Khuyên dùng: ChatGPT, Gemini”).
            </Step>
          </ol>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            <strong className="text-slate-900">Lưu ý:</strong> AI công cộng trả
            lời theo kiến thức chung, không biết văn bản nội bộ của ngành và đôi
            khi “bịa” rất tự tin. Với việc cần căn cứ văn bản, hãy dùng cách 2.
          </p>
        </section>

        {/* 4. Cách 2 */}
        <section
          aria-labelledby="cach-2"
          className="rounded-xl border border-teal-600/30 bg-teal-50/50 p-5 shadow-sm sm:p-6"
        >
          <h2
            id="cach-2"
            className="flex items-center gap-2 text-xl font-bold text-slate-900"
          >
            <Bot className="h-5 w-5 text-teal-700" aria-hidden />
            4. Cách 2 — Hỏi chuyên sâu có quy chiếu (chat Dify)
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-700">
            <strong>Dify</strong> là các phòng chat AI chuyên biệt do đơn vị
            dựng riêng: mỗi phòng đã được “nạp” sẵn kho văn bản của đúng mảng
            việc đó (ví dụ: Thông tư 43/2025, Quyết định 5904, 2919, 4128 của Bộ
            Y tế), nên câu trả lời bám văn bản và nêu được căn cứ — thay vì trả
            lời chung chung như AI công cộng.
          </p>
          <p className="mt-2 text-base leading-relaxed text-slate-700">
            Mỗi mảng công việc lớn có <strong>một App Dify riêng</strong> (4
            mảng = 4 App). Hệ thống tự mở đúng App của mẫu đang xem, anh/chị
            không cần nhớ địa chỉ nào cả.
          </p>
          <ol className="mt-4 flex flex-col gap-4">
            <Step n={1} title="Đăng nhập">
              Bấm <strong>Đăng nhập</strong> trong menu góc phải trên cùng (hoặc
              tại{" "}
              <Link href="/login" className="font-medium text-teal-700 underline">
                trang đăng nhập
              </Link>
              ). Chỉ tài khoản đã đăng nhập mới thấy nút “Dùng với AI”.
            </Step>
            <Step n={2} title="Bấm nút “Dùng với AI” (hình robot)">
              Nút{" "}
              <Bot className="inline h-4 w-4 text-slate-500" aria-hidden /> nằm
              cạnh nút sao chép trên mỗi thẻ mẫu. Bấm một lần, hệ thống tự sao
              chép câu lệnh, hiện thông báo “Đã sao chép câu lệnh!”, rồi mở App
              Dify của đúng mảng việc trong tab mới.
            </Step>
            <Step n={3} title="Dán vào ô Prompt Mẫu bên Dify và gửi">
              Trong phòng chat Dify, dán (Ctrl+V) câu lệnh vào ô{" "}
              <strong>Prompt Mẫu</strong>, điền các chỗ [ngoặc], rồi gửi. AI sẽ
              trả lời dựa trên kho văn bản đã nạp, kèm quy chiếu để đối chiếu
              lại.
            </Step>
          </ol>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            <strong className="text-slate-900">Bảo mật:</strong> địa chỉ các App
            Dify nội bộ chỉ gửi cho người đã đăng nhập, khách chưa đăng nhập
            không thấy nút này và cũng không thấy địa chỉ trong mã trang.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-teal-600 px-5 py-2 text-base font-semibold text-white hover:bg-teal-700"
          >
            <LogIn className="h-5 w-5" aria-hidden />
            Đăng nhập để dùng chat Dify
          </Link>
        </section>

        {/* 5. So sánh */}
        <section
          aria-labelledby="so-sanh"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2
            id="so-sanh"
            className="flex items-center gap-2 text-xl font-bold text-slate-900"
          >
            <ShieldCheck className="h-5 w-5 text-teal-700" aria-hidden />
            5. Nên dùng cách nào? So sánh nhanh
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-base">
              <thead>
                <tr className="bg-slate-50 text-slate-700">
                  <th className="rounded-l-lg px-3 py-2.5 font-semibold">Tiêu chí</th>
                  <th className="px-3 py-2.5 font-semibold">
                    Cách 1: ChatGPT/Gemini
                  </th>
                  <th className="rounded-r-lg px-3 py-2.5 font-semibold">
                    Cách 2: Chat Dify
                  </th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                <tr className="border-t border-slate-100">
                  <td className="px-3 py-2.5 font-medium">Đăng nhập</td>
                  <td className="px-3 py-2.5">Không cần</td>
                  <td className="px-3 py-2.5">Bắt buộc</td>
                </tr>
                <tr className="border-t border-slate-100">
                  <td className="px-3 py-2.5 font-medium">Câu trả lời dựa trên</td>
                  <td className="px-3 py-2.5">Kiến thức chung của AI</td>
                  <td className="px-3 py-2.5">Kho văn bản ngành đã nạp sẵn</td>
                </tr>
                <tr className="border-t border-slate-100">
                  <td className="px-3 py-2.5 font-medium">Có nêu căn cứ văn bản</td>
                  <td className="px-3 py-2.5">Thường không</td>
                  <td className="px-3 py-2.5">Có, để đối chiếu lại</td>
                </tr>
                <tr className="border-t border-slate-100">
                  <td className="px-3 py-2.5 font-medium">Phù hợp khi</td>
                  <td className="px-3 py-2.5">
                    Hỏi nhanh, soạn thảo, truyền thông
                  </td>
                  <td className="px-3 py-2.5">
                    Tra cứu quy định, đối chiếu hồ sơ
                  </td>
                </tr>
                <tr className="border-t border-slate-100">
                  <td className="px-3 py-2.5 font-medium">Thao tác</td>
                  <td className="px-3 py-2.5">Tự sao chép rồi mở AI khác</td>
                  <td className="px-3 py-2.5">
                    Một nút: tự chép + mở đúng App
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. FAQ */}
        <section
          aria-labelledby="faq"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2
            id="faq"
            className="flex items-center gap-2 text-xl font-bold text-slate-900"
          >
            <Search className="h-5 w-5 text-teal-700" aria-hidden />
            6. Câu hỏi thường gặp
          </h2>
          <dl className="mt-3 flex flex-col gap-4 text-base leading-relaxed">
            <div>
              <dt className="font-semibold text-slate-900">
                Vì sao tôi không thấy nút “Dùng với AI” (hình robot)?
              </dt>
              <dd className="mt-0.5 text-slate-600">
                Có 2 lý do: anh/chị <strong>chưa đăng nhập</strong>, hoặc mảng
                việc đó <strong>chưa được gắn App Dify</strong> (quản trị viên
                cấu hình trong trang quản trị, thẻ App Dify). Hãy đăng nhập
                trước, nếu vẫn không thấy thì báo quản trị viên.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">
                Sang Dify rồi thì dán câu lệnh ở đâu?
              </dt>
              <dd className="mt-0.5 text-slate-600">
                Dán vào ô <strong>Prompt Mẫu</strong> trong phòng chat Dify, điền
                các chỗ [ngoặc] rồi gửi. Câu lệnh đã được tự sao chép khi anh/chị
                bấm nút, chỉ cần Ctrl+V (dán) là xong.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">
                Dùng Dify có cần tạo thêm tài khoản không?
              </dt>
              <dd className="mt-0.5 text-slate-600">
                Không cần nhớ thêm địa chỉ hay cài thêm gì — chỉ cần đăng nhập
                vào web này, bấm nút robot là App đúng mảng việc tự mở trong tab
                mới.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">
                Câu trả lời của Dify có tin được hoàn toàn không?
              </dt>
              <dd className="mt-0.5 text-slate-600">
                Dify bám kho văn bản nên ít “bịa” hơn AI công cộng, nhưng vẫn có
                thể sai. Luôn <strong>đối chiếu lại với văn bản gốc</strong> nêu
                trong câu trả lời trước khi áp dụng.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">
                Tôi quên mật khẩu / chưa có tài khoản thì sao?
              </dt>
              <dd className="mt-0.5 text-slate-600">
                Trang đăng nhập cũng hỗ trợ <strong>đăng nhập bằng Google</strong>.
                Tài khoản mới do quản trị viên tạo trong trang quản trị (thẻ
                Người dùng) — hãy liên hệ quản trị viên của đơn vị mình.
              </dd>
            </div>
          </dl>
        </section>

        {/* Điều hướng cuối trang */}
        <nav
          aria-label="Liên kết nhanh sau trợ giúp"
          className="flex flex-col gap-3 sm:flex-row"
        >
          <Link
            href="/"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700"
          >
            <Home className="h-5 w-5" aria-hidden />
            Về trang chủ
          </Link>
          <Link
            href="/tim-kiem"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700"
          >
            <Search className="h-5 w-5" aria-hidden />
            Tìm câu lệnh mẫu
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-base font-semibold text-white hover:bg-teal-700"
          >
            <KeyRound className="h-5 w-5" aria-hidden />
            Đăng nhập
          </Link>
        </nav>
      </div>
    </main>
  );
}
