import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";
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
  applicationName: shortName,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: shortName,
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon-180x180.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

// Cố ý KHÔNG khóa zoom (maximumScale/userScalable) để cán bộ y tế
// lớn tuổi vẫn phóng to chữ được — khác bản tham khảo giapha-os.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d9488",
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
        <PwaRegister />
      </body>
    </html>
  );
}
