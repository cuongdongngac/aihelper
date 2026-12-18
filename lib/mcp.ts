/**
 * Logic dùng chung cho trang "MCP của tôi" (/mcp): đoán hệ điều hành,
 * dựng lệnh cài một dòng, dựng đoạn JSON mẫu và kiểm tra config.
 * File này thuần logic (không React) để dùng được cả phía server.
 */

export type OsKind = "windows" | "mac" | "linux";

/** Đoán OS từ User-Agent. Không chắc thì mặc định Windows (máy đa số). */
export function detectOsFromUserAgent(ua: string): OsKind {
  if (/windows/i.test(ua)) return "windows";
  if (/macintosh|mac os/i.test(ua)) return "mac";
  if (/linux/i.test(ua)) return "linux";
  return "windows";
}

export const OS_LABEL: Record<OsKind, string> = {
  windows: "Windows",
  mac: "Mac",
  linux: "Linux",
};

/** Đường dẫn file config Antigravity hiển thị cho user (minh họa). */
export const MCP_CONFIG_PATHS: Record<OsKind, string> = {
  windows: String.raw`C:\Users\<tên đăng nhập>\.gemini\config\mcp_config.json`,
  mac: "/Users/<tên đăng nhập>/.gemini/config/mcp_config.json",
  linux: "/home/<tên đăng nhập>/.gemini/config/mcp_config.json",
};

/** Đường dẫn dạng biến môi trường để dặn agent (không cần tên user). */
export const MCP_CONFIG_PATTERNS: Record<OsKind, string> = {
  windows: String.raw`%USERPROFILE%\.gemini\config\mcp_config.json`,
  mac: "~/.gemini/config/mcp_config.json",
  linux: "~/.gemini/config/mcp_config.json",
};

/**
 * Câu prompt để user dán vào chat Antigravity, nhờ chính nó tự cài.
 * Giữ tối giản: chỉ đưa thông số + gợi ý đường dẫn một dòng, vì
 * agent thường đã biết file config của mình ở đâu.
 */
export function buildAgentPrompt(opts: {
  serverKey: string;
  configPattern: string;
  /** Mô tả cấu hình cần thêm: vài dòng thông số hoặc một khối JSON. */
  configDescription: string;
}): string {
  const { serverKey, configPattern, configDescription } = opts;
  return (
    `Hãy thêm MCP server sau vào cấu hình Antigravity trên máy này giúp tôi:\n` +
    `${configDescription}\n` +
    `\n` +
    `(File config thường nằm ở ${configPattern}. Hãy: sao lưu file cũ trước khi sửa; ` +
    `chỉ thêm/cập nhật đúng mục "${serverKey}", giữ nguyên các mục khác; ` +
    `ghi file xong đọc lại để kiểm tra. Nếu file hiện tại không đúng định dạng JSON ` +
    `thì dừng lại và báo tôi, không ghi đè. Làm xong báo tôi tắt hẳn Antigravity rồi mở lại.)`
  );
}

/** Thay các chỗ đặt {{TOKEN}}, {{SERVER_URL}}... trong mẫu JSON của admin. */
function replacePlaceholders(
  value: unknown,
  vars: Record<string, string>,
): unknown {
  if (typeof value === "string") {
    return value.replace(/\{\{(\w+)\}\}/g, (m, key: string) => vars[key] ?? m);
  }
  if (Array.isArray(value)) {
    return value.map((item) => replacePlaceholders(item, vars));
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        k,
        replacePlaceholders(v, vars),
      ]),
    );
  }
  return value;
}

/**
 * Dựng đoạn JSON của một server để user sao chép thủ công.
 * Ví dụ: { "dify-rag": { "serverUrl": "...", "headers": {...} } }
 */
export function renderServerSnippet(
  template: unknown,
  serverKey: string,
  vars: Record<string, string>,
): string {
  const rendered = replacePlaceholders(template, vars);
  return JSON.stringify({ [serverKey]: rendered }, null, 2);
}

export type InstallCommandInput = {
  /** URL tuyệt đối tới script cài, VD https://aihelper.../scripts/setup-antigravity.ps1 */
  scriptUrl: string;
  serverKey: string;
  serverUrl: string;
  /** Token đã nhúng sẵn. Bỏ trống để script hỏi lúc chạy (máy dùng chung). */
  token?: string;
};

/**
 * Lệnh dán vào cmd (Command Prompt) trên Windows — KHÔNG yêu cầu
 * user biết PowerShell, vì lệnh tự gọi powershell.exe với tham số
 * Bypass để khỏi vướng chính sách thực thi script.
 */
export function buildWindowsCommand(input: InstallCommandInput): string {
  const { scriptUrl, serverKey, serverUrl, token } = input;
  const args =
    `& $env:TEMP\\ag-mcp.ps1 -ServerKey '${serverKey}' -ServerUrl '${serverUrl}'` +
    (token ? ` -Token '${token}'` : "");
  // Qua if ($?) để khi tải script thất bại (mất mạng…) thì dừng với
  // thông báo rõ ràng, thay vì chạy nhầm file cũ còn sót trong TEMP.
  // (&& không có trên Windows PowerShell 5.1 nên phải dùng if.)
  return (
    `powershell -NoProfile -ExecutionPolicy Bypass -Command ` +
    `"iwr -useb '${scriptUrl}' -OutFile $env:TEMP\\ag-mcp.ps1; ` +
    `if ($?) { ${args} } else { Write-Host '[LOI] Khong tai duoc script cai dat. Hay kiem tra mang roi chay lai lenh.' }"`
  );
}

/** Lệnh dán vào Terminal trên Mac/Linux (cần python3, có sẵn trên Mac). */
export function buildShellCommand(input: InstallCommandInput): string {
  const { scriptUrl, serverKey, serverUrl, token } = input;
  const args =
    `bash /tmp/ag-mcp.sh --server '${serverKey}' --url '${serverUrl}'` +
    (token ? ` --token '${token}'` : "");
  return `curl -fsSL '${scriptUrl}' -o /tmp/ag-mcp.sh && ${args}`;
}

export type ConfigCheck = {
  ok: boolean;
  label: string;
  detail?: string;
};

/**
 * Kiểm tra nội dung mcp_config.json mà user dán lại (chạy hoàn toàn
 * phía trình duyệt, không gửi đi đâu).
 */
export function validateMcpConfig(
  input: string,
  opts: { serverKey: string; serverUrl: string; token: string },
): ConfigCheck[] {
  const { serverKey, serverUrl, token } = opts;
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch {
    return [
      {
        ok: false,
        label: "File là JSON hợp lệ",
        detail: "Nội dung dán vào chưa đúng định dạng JSON.",
      },
    ];
  }
  const checks: ConfigCheck[] = [
    { ok: true, label: "File là JSON hợp lệ" },
  ];
  const servers =
    parsed !== null && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)["mcpServers"]
      : undefined;
  const entry =
    servers !== null && typeof servers === "object"
      ? (servers as Record<string, unknown>)[serverKey]
      : undefined;
  if (entry === undefined) {
    checks.push({
      ok: false,
      label: `Có mục "${serverKey}"`,
      detail: `Chưa thấy khóa "${serverKey}" trong mcpServers — lệnh cài có thể chưa chạy thành công.`,
    });
    return checks;
  }
  checks.push({ ok: true, label: `Có mục "${serverKey}"` });

  const record = entry as Record<string, unknown>;
  if (record["serverUrl"] === serverUrl) {
    checks.push({ ok: true, label: "Địa chỉ server đúng" });
  } else {
    checks.push({
      ok: false,
      label: "Địa chỉ server đúng",
      detail: `Đang là "${String(record["serverUrl"] ?? "thiếu")}", cần là "${serverUrl}".`,
    });
  }

  const headers = record["headers"];
  const auth =
    headers !== null && typeof headers === "object"
      ? (headers as Record<string, unknown>)["Authorization"]
      : undefined;
  if (typeof auth !== "string" || !auth.startsWith("Bearer ")) {
    checks.push({
      ok: false,
      label: "Có token đăng nhập",
      detail: "Thiếu dòng Authorization dạng “Bearer …”.",
    });
  } else if (auth.slice("Bearer ".length).trim() === token) {
    checks.push({ ok: true, label: "Token khớp với tài khoản của bạn" });
  } else {
    checks.push({
      ok: false,
      label: "Token khớp với tài khoản của bạn",
      detail: "Token trong file khác với token web cấp — hãy chạy lại lệnh cài.",
    });
  }
  return checks;
}
