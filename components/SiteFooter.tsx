"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Chân trang chung cho các trang công khai. Tự ẩn ở /login và /admin. */
export function SiteFooter({ siteName }: { siteName: string }) {
  const pathname = usePathname();
  if (pathname === "/login" || pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 text-center sm:px-6 lg:px-8">
        <p className="text-base text-slate-600">
          Dữ liệu sức khỏe là dữ liệu nhạy cảm — không nhập họ tên, địa chỉ,
          số điện thoại người bệnh vào AI.
        </p>
        <nav
          className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-base"
          aria-label="Liên kết chân trang"
        >
          <Link href="/" className="text-slate-600 underline-offset-2 hover:text-teal-700 hover:underline">
            Trang chủ
          </Link>
          <Link
            href="/tim-kiem"
            className="text-slate-600 underline-offset-2 hover:text-teal-700 hover:underline"
          >
            Tìm kiếm
          </Link>
          <Link
            href="/tro-giup"
            className="text-slate-600 underline-offset-2 hover:text-teal-700 hover:underline"
          >
            Trợ giúp & cách dùng
          </Link>
          <Link
            href="/login"
            className="text-slate-600 underline-offset-2 hover:text-teal-700 hover:underline"
          >
            Đăng nhập quản trị
          </Link>
        </nav>
        <p className="mt-3 text-sm text-slate-400">
          © {new Date().getFullYear()} {siteName}
        </p>
      </div>
    </footer>
  );
}
