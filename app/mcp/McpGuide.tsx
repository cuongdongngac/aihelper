"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Check,
  Copy,
  KeyRound,
  Plug,
  RotateCcw,
  Server,
  Terminal,
  TriangleAlert,
} from "lucide-react";
import {
  MCP_CONFIG_PATHS,
  MCP_CONFIG_PATTERNS,
  OS_LABEL,
  buildAgentPrompt,
  buildShellCommand,
  buildWindowsCommand,
  renderServerSnippet,
  type OsKind,
} from "@/lib/mcp";
import type { McpServer } from "@/lib/types";
import { ConfigValidator } from "./ConfigValidator";

export type McpGuideItem = {
  server: McpServer;
  /** Token của user đang đăng nhập; null khi chưa được cấp. */
  token: string | null;
};

const OS_TABS: OsKind[] = ["windows", "mac", "linux"];

/** Nút sao chép to, rõ cho người không thạo máy tính. */
function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2500);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex min-h-[48px] items-center gap-2 rounded-lg px-5 py-2 text-base font-semibold text-white ${
        copied ? "bg-green-600" : "bg-teal-600 hover:bg-teal-700"
      }`}
    >
      {copied ? (
        <Check className="h-5 w-5" aria-hidden />
      ) : (
        <Copy className="h-5 w-5" aria-hidden />
      )}
      {copied ? "Đã chép! Sang bước tiếp theo" : label}
    </button>
  );
}

function Step({
  n,
  children,
}: {
  n: number;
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
      <div className="min-w-0 text-base leading-relaxed text-slate-700">
        {children}
      </div>
    </li>
  );
}

/** Các bước mở cửa sổ lệnh theo từng hệ điều hành. */
function OpenTerminalSteps({ os }: { os: OsKind }) {
  if (os === "windows") {
    return (
      <>
        <Step n={1}>
          <strong>Mở cmd:</strong> nhấn giữ phím{" "}
          <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-sans text-sm font-semibold">
            Windows
          </kbd>{" "}
          rồi bấm phím{" "}
          <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-sans text-sm font-semibold">
            R
          </kbd>
          , gõ <code className="font-mono font-semibold">cmd</code> rồi bấm{" "}
          <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-sans text-sm font-semibold">
            Enter
          </kbd>
          . Một cửa sổ đen hiện ra — đó là nơi dán lệnh.
        </Step>
        <Step n={2}>Bấm nút “Sao chép lệnh” ở dưới.</Step>
        <Step n={3}>
          Sang cửa sổ đen, <strong>bấm chuột phải</strong> để dán lệnh (hoặc
          Ctrl+V), rồi bấm{" "}
          <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-sans text-sm font-semibold">
            Enter
          </kbd>
          .
        </Step>
        <Step n={4}>
          Đợi vài giây cho tới khi hiện dòng{" "}
          <code className="font-mono font-semibold">[OK] Cài đặt xong</code>.
        </Step>
      </>
    );
  }
  if (os === "mac") {
    return (
      <>
        <Step n={1}>
          <strong>Mở Terminal:</strong> nhấn{" "}
          <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-sans text-sm font-semibold">
            Command + Space
          </kbd>
          , gõ <code className="font-mono font-semibold">Terminal</code> rồi bấm
          Enter.
        </Step>
        <Step n={2}>Bấm nút “Sao chép lệnh” ở dưới.</Step>
        <Step n={3}>
          Sang Terminal, dán lệnh (Command+V) rồi bấm Enter.
        </Step>
        <Step n={4}>
          Đợi vài giây cho tới khi hiện dòng{" "}
          <code className="font-mono font-semibold">[OK] Cài đặt xong</code>.
        </Step>
      </>
    );
  }
  return (
    <>
      <Step n={1}>
        <strong>Mở Terminal:</strong> nhấn{" "}
        <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-sans text-sm font-semibold">
          Ctrl + Alt + T
        </kbd>
        .
      </Step>
      <Step n={2}>Bấm nút “Sao chép lệnh” ở dưới.</Step>
      <Step n={3}>
        Sang Terminal, dán lệnh (Ctrl+Shift+V) rồi bấm Enter.
      </Step>
      <Step n={4}>
        Đợi vài giây cho tới khi hiện dòng{" "}
        <code className="font-mono font-semibold">[OK] Cài đặt xong</code>.
      </Step>
    </>
  );
}

function ServerCard({
  item,
  os,
  origin,
}: {
  item: McpGuideItem;
  os: OsKind;
  origin: string;
}) {
  const { server, token } = item;
  const oneLinerSupported =
    (server.transport === "streamable-http" || server.transport === "sse") &&
    !!server.server_url;

  const scriptFile =
    os === "windows" ? "setup-antigravity.ps1" : "setup-antigravity.sh";
  const command =
    origin && token && oneLinerSupported
      ? os === "windows"
        ? buildWindowsCommand({
            scriptUrl: `${origin}/scripts/${scriptFile}`,
            serverKey: server.slug,
            serverUrl: server.server_url as string,
            token,
          })
        : buildShellCommand({
            scriptUrl: `${origin}/scripts/${scriptFile}`,
            serverKey: server.slug,
            serverUrl: server.server_url as string,
            token,
          })
      : "";
  const interactiveCommand =
    origin && oneLinerSupported
      ? os === "windows"
        ? buildWindowsCommand({
            scriptUrl: `${origin}/scripts/${scriptFile}`,
            serverKey: server.slug,
            serverUrl: server.server_url as string,
          })
        : buildShellCommand({
            scriptUrl: `${origin}/scripts/${scriptFile}`,
            serverKey: server.slug,
            serverUrl: server.server_url as string,
          })
      : "";
  const snippet =
    token && server.server_url
      ? renderServerSnippet(server.config_template, server.slug, {
          SERVER_URL: server.server_url,
          TOKEN: token,
        })
      : "";
  // Câu nhờ agent tự cài: server mạng thì chỉ cần 3 thông số, server
  // chạy trên máy thì nhúng nguyên đoạn JSON.
  const agentPrompt = token
    ? buildAgentPrompt({
        serverKey: server.slug,
        configPattern: MCP_CONFIG_PATTERNS[os],
        configDescription:
          oneLinerSupported && server.server_url
            ? `- Tên: ${server.slug}\n- Địa chỉ (serverUrl): ${server.server_url}\n- Mã đăng nhập (header Authorization): Bearer ${token}`
            : `Thêm đoạn JSON sau vào trong mục "mcpServers" (giữ nguyên các mục khác):\n\`\`\`json\n${snippet}\n\`\`\``,
      })
    : "";

  return (
    <section
      aria-labelledby={`mcp-${server.slug}`}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2
        id={`mcp-${server.slug}`}
        className="flex items-center gap-2 text-xl font-bold text-slate-900"
      >
        <Server className="h-5 w-5 text-teal-700" aria-hidden />
        {server.display_name}
      </h2>
      {server.description && (
        <p className="mt-1 text-base leading-relaxed text-slate-600">
          {server.description}
        </p>
      )}

      {!token ? (
        <p className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-base text-amber-900">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <span>
            <strong>Tài khoản của bạn chưa được cấp quyền</strong> cho MCP này.
            Hãy liên hệ quản trị viên để được cấp, rồi tải lại trang.
          </span>
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-5">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Bot className="h-5 w-5 text-teal-700" aria-hidden />
              Cách 1 (dễ nhất): nhờ Antigravity tự cài
            </h3>
            <p className="mt-1 text-base leading-relaxed text-slate-600">
              Antigravity tự sửa được file cấu hình của chính nó — bạn chỉ cần
              gửi cho nó câu dưới đây, khỏi đụng vào cmd hay file gì cả.
            </p>
            <ol className="mt-3 flex flex-col gap-3">
              <Step n={1}>Bấm nút “Sao chép câu lệnh” ở dưới.</Step>
              <Step n={2}>
                Sang Antigravity, dán vào ô chat AI rồi gửi.
              </Step>
              <Step n={3}>
                Khi nó hỏi cho phép sửa file, bấm <strong>Đồng ý</strong> (Cho
                phép).
              </Step>
              <Step n={4}>Đợi nó báo làm xong.</Step>
            </ol>
            <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-sm leading-relaxed text-green-200">
              {agentPrompt}
            </pre>
            <div className="mt-2">
              <CopyButton text={agentPrompt} label="Sao chép câu lệnh" />
            </div>
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-500">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              Câu lệnh chứa mã riêng của bạn — đừng gửi cho ai khác. Nếu AI làm
              không được hoặc hỏi khó hiểu, sang cách 2.
            </p>
          </div>

          {oneLinerSupported ? (
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Terminal className="h-5 w-5 text-teal-700" aria-hidden />
                Cách 2: dán 1 lệnh là xong
              </h3>
              <p className="mt-1 text-base leading-relaxed text-slate-600">
                Lệnh này tự tìm đúng file cấu hình, tự sao lưu bản cũ và tự
                thêm MCP vào — các mục khác trong file được giữ nguyên.
              </p>
              <ol className="mt-3 flex flex-col gap-3">
                <OpenTerminalSteps os={os} />
              </ol>
              {!origin ? (
                <p className="mt-3 text-base text-slate-500">
                  Đang tạo lệnh riêng cho bạn…
                </p>
              ) : (
                <div className="mt-3">
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-sm leading-relaxed text-green-200">
                    {command}
                  </pre>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <CopyButton text={command} label="Sao chép lệnh" />
                  </div>
                  <p className="mt-2 flex items-start gap-2 text-sm text-slate-500">
                    <KeyRound
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden
                    />
                    Lệnh chứa mã riêng của bạn — đừng gửi cho ai khác.
                  </p>
                </div>
              )}
              <details className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <summary className="cursor-pointer text-base font-semibold text-slate-800">
                  Dùng máy chung với người khác? Bấm đây để lấy lệnh an toàn hơn
                </summary>
                <div className="mt-2 text-base leading-relaxed text-slate-600">
                  <p>
                    Lệnh này <strong>không chứa mã</strong>: khi chạy, máy sẽ
                    hỏi mã và bạn nhập mã ở ô dưới vào. Các bước mở cửa sổ lệnh
                    vẫn như trên.
                  </p>
                  {origin && (
                    <>
                      <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-sm leading-relaxed text-green-200">
                        {interactiveCommand}
                      </pre>
                      <div className="mt-2">
                        <CopyButton
                          text={interactiveCommand}
                          label="Sao chép lệnh (máy chung)"
                        />
                      </div>
                    </>
                  )}
                  <p className="mt-3 font-medium text-slate-700">
                    Mã của bạn (nhập khi máy hỏi):
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <code className="min-w-0 flex-1 break-all rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm">
                      {token}
                    </code>
                    <CopyButton text={token} label="Chép mã" />
                  </div>
                </div>
              </details>
            </div>
          ) : (
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-base text-slate-600">
              MCP này chạy ngay trên máy (không qua mạng) nên chưa có lệnh tự
              động — hãy dùng cách 1 hoặc cách thủ công dưới đây.
            </p>
          )}

          <details className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <summary className="cursor-pointer text-base font-semibold text-slate-800">
              Cách 3 (thủ công): tự thêm vào file cấu hình
            </summary>
            <div className="mt-2 text-base leading-relaxed text-slate-600">
              <p>
                Mở file sau bằng Notepad (Windows) hoặc TextEdit (Mac), tìm tới
                mục <code className="font-mono">mcpServers</code> rồi thêm đoạn
                dưới vào <strong>bên trong</strong> nó:
              </p>
              <code className="mt-2 block break-all rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm">
                {MCP_CONFIG_PATHS[os]}
              </code>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-sm leading-relaxed text-green-200">
                {snippet}
              </pre>
              <div className="mt-2">
                <CopyButton text={snippet} label="Sao chép đoạn cấu hình" />
              </div>
              <p className="mt-2 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
                <TriangleAlert
                  className="mt-0.5 h-5 w-5 shrink-0"
                  aria-hidden
                />
                <span>
                  Cẩn thận dấu phẩy giữa các mục, và <strong>đừng xóa</strong>{" "}
                  các mục khác trong file. Làm xong hãy dùng bước kiểm tra dưới
                  đây.
                </span>
              </p>
            </div>
          </details>

          {server.server_url && (
            <ConfigValidator
              serverKey={server.slug}
              serverUrl={server.server_url}
              token={token}
            />
          )}

          <p className="flex items-start gap-2 rounded-lg border border-teal-600/30 bg-teal-50 p-3 text-base text-teal-900">
            <RotateCcw className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <span>
              <strong>Bước cuối (bắt buộc):</strong> tắt <strong>hẳn</strong>{" "}
              Antigravity (đóng hết mọi cửa sổ) rồi mở lại. Sau đó hỏi thử một
              câu mà chỉ kho tri thức nội bộ mới trả lời được để chắc chắn MCP
              đã hoạt động.
            </span>
          </p>
        </div>
      )}
    </section>
  );
}

export function McpGuide({
  email,
  detectedOs,
  items,
}: {
  email: string;
  detectedOs: OsKind;
  items: McpGuideItem[];
}) {
  const [os, setOs] = useState<OsKind>(detectedOs);
  // Origin của web (để trỏ lệnh cài về đúng máy chủ này).
  // Lấy sau khi mount để tránh lệch khi render phía server.
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 sm:px-6">
      <div className="py-8 text-center sm:py-10">
        <Plug
          className="mx-auto h-10 w-10 text-teal-700"
          aria-hidden
        />
        <h1 className="mt-2 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
          MCP của tôi
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">
          Tài khoản <strong className="text-slate-900">{email}</strong> — mỗi
          mục dưới đây là một MCP bạn được dùng trong Antigravity, kèm hướng
          dẫn cài từng bước ngay trên máy này.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Chọn hệ điều hành của máy bạn"
        className="grid grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1"
      >
        {OS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={os === tab}
            onClick={() => setOs(tab)}
            className={`min-h-[48px] rounded-md text-base font-semibold transition-colors ${
              os === tab
                ? "bg-white text-teal-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {OS_LABEL[tab]}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-sm text-slate-500">
        Web tự đoán máy bạn là {OS_LABEL[detectedOs]} — chọn lại cho đúng nếu
        sai.
      </p>

      <div className="mt-6 flex flex-col gap-6">
        {items.length === 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:p-6">
            <p className="text-base text-slate-600">
              Chưa có MCP nào được cấu hình. Hãy liên hệ quản trị viên.
            </p>
          </section>
        )}
        {items.map((item) => (
          <ServerCard
            key={item.server.id}
            item={item}
            os={os}
            origin={origin}
          />
        ))}
      </div>
    </main>
  );
}
