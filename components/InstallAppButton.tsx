"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Download, PlusSquare, Share, X } from "lucide-react";

// Sự kiện Chrome/Edge/Samsung Internet trên Android bắn ra khi web cài được.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Platform = "server" | "installed" | "ios" | "other";

function readPlatform(): Platform {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "installed";
  const ua = navigator.userAgent;
  const ios =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "other";
}

function subscribe(cb: () => void) {
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/**
 * Nút "Cài ứng dụng" trên thanh đầu trang (phỏng theo giapha-os).
 * - Android (Chrome…): bấm là hiện hộp thoại cài của hệ điều hành.
 * - iPhone/iPad: Safari không cho nút cài tự động → hiện hướng dẫn
 *   "Chia sẻ → Thêm vào MH chính".
 * - Đã mở dưới dạng app (standalone) hoặc trình duyệt không hỗ trợ: không hiện gì.
 */
export function InstallAppButton({
  appName = "Cẩm nang AI",
  className = "",
}: {
  appName?: string;
  className?: string;
}) {
  const platform = useSyncExternalStore<Platform>(
    subscribe,
    readPlatform,
    () => "server",
  );
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setDeferred(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (platform === "server" || platform === "installed") return null;

  const btnCls = `inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-teal-600 px-4 text-sm font-bold text-white shadow-lg shadow-teal-600/20 transition-all hover:bg-teal-700 active:scale-95 ${className}`;

  if (platform === "ios") {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIosHelp(true)}
          className={`${btnCls} md:hidden`}
        >
          <Download className="h-4 w-4" aria-hidden />
          Cài ứng dụng
        </button>
        {/* Gắn vào <body>: thanh đầu trang dùng backdrop-blur sẽ "nhốt" phần tử fixed nếu để bên trong */}
        {showIosHelp &&
          createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/50 p-3"
              onClick={() => setShowIosHelp(false)}
            >
              <div
                className="w-full max-w-sm rounded-3xl bg-white p-6 text-left shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-start justify-between">
                  <h3 className="font-bold text-slate-900">
                    Cài lên màn hình chính
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowIosHelp(false)}
                    aria-label="Đóng"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
                  >
                    <X className="h-5 w-5" aria-hidden />
                  </button>
                </div>
                <ol className="space-y-3 text-sm text-slate-600">
                  <li className="flex gap-2">
                    <span className="font-bold">1.</span>
                    <span>
                      Mở trang này bằng <b>Safari</b>, bấm nút <b>Chia sẻ</b>{" "}
                      <Share className="inline h-4 w-4 -mt-1" aria-hidden /> ở
                      thanh dưới.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold">2.</span>
                    <span>
                      Chọn <b>Thêm vào MH chính</b>{" "}
                      <PlusSquare
                        className="inline h-4 w-4 -mt-1"
                        aria-hidden
                      />{" "}
                      rồi bấm <b>Thêm</b>.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold">3.</span>
                    <span>
                      Mở biểu tượng <b>{appName}</b> trên màn hình chính để
                      dùng như ứng dụng.
                    </span>
                  </li>
                </ol>
              </div>
            </div>,
            document.body,
          )}
      </>
    );
  }

  if (!deferred) return null;
  return (
    <button
      type="button"
      onClick={async () => {
        await deferred.prompt();
        await deferred.userChoice;
        setDeferred(null);
      }}
      className={btnCls}
    >
      <Download className="h-4 w-4" aria-hidden />
      Cài ứng dụng
    </button>
  );
}
