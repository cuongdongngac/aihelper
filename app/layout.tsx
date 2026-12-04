import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const siteName =
  process.env.SITE_NAME ?? "Cẩm nang Ứng dụng AI cho Cán bộ Y tế Tuyến cơ sở";
const shortName = process.env.SITE_SHORT_NAME ?? siteName;

export const metadata: Metadata = {
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description:
    "Thư viện câu lệnh AI mẫu cho bác sĩ, điều dưỡng, cán bộ trạm y tế xã/phường: tra cứu, tiêm chủng, truyền thông, báo cáo.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <SiteHeader siteName={shortName} />
        <div className="flex-1">{children}</div>
        <SiteFooter siteName={siteName} />
      </body>
    </html>
  );
}
