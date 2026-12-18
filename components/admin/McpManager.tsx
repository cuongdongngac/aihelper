"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AdminUser, McpServer } from "@/lib/types";

type GrantRow = {
  id: string;
  user_id: string;
  server_id: string;
  token: string;
  label: string | null;
  revoked: boolean;
  updated_at: string;
};

const emptyServerForm = {
  slug: "",
  display_name: "",
  description: "",
  transport: "streamable-http",
  server_url: "",
  templateText: "",
  is_active: true,
  order_index: "0",
};

const emptyGrantForm = {
  userId: "",
  serverId: "",
  token: "",
  label: "Mặc định",
};

/** Gợi ý chạy migration khi lỗi do thiếu bảng hoặc hàm. */
function withMigrationHint(message: string): string {
  if (message.includes("mcp_servers") || message.includes("mcp_credentials")) {
    return `${message} (Thiếu bảng MCP — hãy chạy tệp supabase/mcp.sql trong SQL Editor rồi tải lại trang.)`;
  }
  if (message.includes("get_admin_users")) {
    return `${message} (Thiếu hàm quản lý người dùng — hãy chạy tệp supabase/users.sql rồi tải lại trang.)`;
  }
  return message;
}

function friendlyError(err: unknown): string {
  return err instanceof Error
    ? withMigrationHint(err.message)
    : "Đã xảy ra lỗi.";
}

function maskToken(token: string): string {
  if (token.length <= 8) return "••••••••";
  return `${token.slice(0, 4)}••••${token.slice(-2)}`;
}

/**
 * Thẻ "MCP" trong trang quản trị: khai báo server (phần JSON mẫu do
 * admin dán) và cấp/thu hồi token cho từng người dùng.
 */
export function McpManager() {
  const [servers, setServers] = useState<McpServer[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [grants, setGrants] = useState<GrantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [shownTokens, setShownTokens] = useState<Set<string>>(new Set());

  // Form server (modal thêm/sửa).
  const [serverModalOpen, setServerModalOpen] = useState(false);
  const [editingServerId, setEditingServerId] = useState<string | null>(null);
  const [serverForm, setServerForm] = useState(emptyServerForm);

  // Form cấp token (hiện thẳng trên trang).
  const [grantForm, setGrantForm] = useState(emptyGrantForm);

  const emailById = new Map(users.map((u) => [u.id, u.email]));
  const serverById = new Map(servers.map((s) => [s.id, s]));

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const [serverRes, userRes, grantRes] = await Promise.all([
        supabase
          .from("mcp_servers")
          .select(
            "id, slug, display_name, description, transport, server_url, config_template, is_active, order_index",
          )
          .order("order_index"),
        supabase.rpc("get_admin_users"),
        supabase
          .from("mcp_credentials")
          .select("id, user_id, server_id, token, label, revoked, updated_at")
          .order("updated_at", { ascending: false }),
      ]);
      if (serverRes.error) throw serverRes.error;
      if (userRes.error) throw userRes.error;
      if (grantRes.error) throw grantRes.error;
      // Policy "Admin toàn quyền MCP" cho thấy cả server đang tắt.
      setServers((serverRes.data ?? []) as McpServer[]);
      setUsers((userRes.data ?? []) as AdminUser[]);
      setGrants((grantRes.data ?? []) as GrantRow[]);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreateServer() {
    setEditingServerId(null);
    setServerForm(emptyServerForm);
    setError(null);
    setNotice(null);
    setServerModalOpen(true);
  }

  function openEditServer(server: McpServer) {
    setEditingServerId(server.id);
    setServerForm({
      slug: server.slug,
      display_name: server.display_name,
      description: server.description ?? "",
      transport: server.transport,
      server_url: server.server_url ?? "",
      templateText: JSON.stringify(server.config_template ?? {}, null, 2),
      is_active: server.is_active,
      order_index: String(server.order_index ?? 0),
    });
    setError(null);
    setNotice(null);
    setServerModalOpen(true);
  }

  async function handleSaveServer(e: React.FormEvent) {
    e.preventDefault();
    const slug = serverForm.slug.trim();
    if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
      setError(
        "Khóa (slug) chỉ gồm chữ thường, số và gạch ngang, ví dụ: dify-rag.",
      );
      return;
    }
    if (!serverForm.display_name.trim()) {
      setError("Vui lòng nhập tên hiển thị.");
      return;
    }
    let template: unknown;
    try {
      template = JSON.parse(serverForm.templateText || "{}");
    } catch {
      setError("Mẫu JSON chưa đúng định dạng — hãy kiểm tra lại.");
      return;
    }
    if (template === null || typeof template !== "object") {
      setError("Mẫu JSON phải là một object {…}.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      const row = {
        slug,
        display_name: serverForm.display_name.trim(),
        description: serverForm.description.trim() || null,
        transport: serverForm.transport,
        server_url: serverForm.server_url.trim() || null,
        config_template: template,
        is_active: serverForm.is_active,
        order_index: Number(serverForm.order_index) || 0,
      };
      if (editingServerId) {
        const { error } = await supabase
          .from("mcp_servers")
          .update(row)
          .eq("id", editingServerId);
        if (error) throw error;
        setNotice(`Đã cập nhật MCP "${slug}".`);
      } else {
        const { error } = await supabase.from("mcp_servers").insert(row);
        if (error) throw error;
        setNotice(`Đã thêm MCP "${slug}".`);
      }
      setServerModalOpen(false);
      await load();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteServer(server: McpServer) {
    if (
      !window.confirm(
        `Xóa MCP "${server.slug}"? Token đã cấp cho người dùng của MCP này cũng bị xóa theo.`,
      )
    ) {
      return;
    }
    setBusyId(server.id);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("mcp_servers")
        .delete()
        .eq("id", server.id);
      if (error) throw error;
      setNotice(`Đã xóa MCP "${server.slug}".`);
      await load();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveGrant(e: React.FormEvent) {
    e.preventDefault();
    if (!grantForm.userId || !grantForm.serverId || !grantForm.token.trim()) {
      setError("Vui lòng chọn người dùng, chọn MCP và nhập token.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      // Trùng người + MCP + nhãn thì ghi đè token và mở lại (cấp lại).
      const { error } = await supabase.from("mcp_credentials").upsert(
        {
          user_id: grantForm.userId,
          server_id: grantForm.serverId,
          token: grantForm.token.trim(),
          label: grantForm.label.trim() || "Mặc định",
          revoked: false,
        },
        { onConflict: "user_id,server_id,label" },
      );
      if (error) throw error;
      setNotice("Đã cấp token. Người dùng tải lại trang “MCP của tôi” là thấy.");
      setGrantForm({ ...emptyGrantForm, serverId: grantForm.serverId });
      await load();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleRevoke(grant: GrantRow) {
    setBusyId(grant.id);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("mcp_credentials")
        .update({ revoked: !grant.revoked })
        .eq("id", grant.id);
      if (error) throw error;
      setNotice(
        grant.revoked ? "Đã cấp lại token." : "Đã thu hồi token.",
      );
      await load();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteGrant(grant: GrantRow) {
    const email = emailById.get(grant.user_id) ?? grant.user_id;
    const slug = serverById.get(grant.server_id)?.slug ?? "";
    if (
      !window.confirm(
        `Xóa hẳn token của ${email} cho MCP "${slug}"? Người dùng sẽ mất quyền ngay.`,
      )
    ) {
      return;
    }
    setBusyId(grant.id);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("mcp_credentials")
        .delete()
        .eq("id", grant.id);
      if (error) throw error;
      setNotice("Đã xóa token.");
      await load();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusyId(null);
    }
  }

  function toggleTokenShown(id: string) {
    setShownTokens((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {notice && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-emerald-900"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800"
        >
          {error}
        </p>
      )}

      {/* 1. Khai báo MCP server */}
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-slate-900">
              Danh sách MCP ({servers.length})
            </h2>
            <p className="text-sm text-slate-500">
              Mỗi dòng là một MCP hiện trong trang “MCP của tôi”. Dán nguyên
              đoạn JSON mẫu vào ô mẫu, thay token thật bằng {"{{TOKEN}}"} (và
              địa chỉ bằng {"{{SERVER_URL}}"}) nếu có).
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateServer}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-base font-semibold text-white hover:bg-teal-700"
          >
            <Plus className="h-5 w-5" aria-hidden />
            Thêm MCP
          </button>
        </div>

        {loading ? (
          <p className="py-6 text-center text-base text-slate-500">Đang tải…</p>
        ) : servers.length === 0 ? (
          <p className="py-6 text-center text-base text-slate-500">
            Chưa có MCP nào. Bấm “Thêm MCP” để khai báo.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[640px] text-left text-base">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                    MCP
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Loại
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {servers.map((s) => {
                  const active = s.is_active;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {s.display_name}
                        </p>
                        <p className="font-mono text-sm text-slate-500">
                          {s.slug}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-slate-600">
                        {s.transport}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-sm font-semibold ${
                            active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {active ? "Đang bật" : "Đang tắt"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          title={`Sửa ${s.slug}`}
                          onClick={() => openEditServer(s)}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Pencil className="h-5 w-5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          title={`Xóa ${s.slug}`}
                          disabled={busyId === s.id}
                          onClick={() => handleDeleteServer(s)}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 className="h-5 w-5" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 2. Cấp token cho người dùng */}
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-slate-900">
            Cấp token cho người dùng
          </h2>
          <p className="text-sm text-slate-500">
            Token lấy từ cấu hình máy chủ MCP (máy chủ phải chấp nhận token
            này). Cấp trùng người + MCP + nhãn thì ghi đè token cũ.
          </p>
        </div>

        <form
          onSubmit={handleSaveGrant}
          className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1 text-base">
            <span className="font-medium text-slate-700">Người dùng *</span>
            <select
              value={grantForm.userId}
              onChange={(e) =>
                setGrantForm({ ...grantForm, userId: e.target.value })
              }
              className="min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              <option value="">— Chọn người dùng —</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.email}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-base">
            <span className="font-medium text-slate-700">MCP *</span>
            <select
              value={grantForm.serverId}
              onChange={(e) =>
                setGrantForm({ ...grantForm, serverId: e.target.value })
              }
              className="min-h-[48px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              <option value="">— Chọn MCP —</option>
              {servers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.display_name} ({s.slug})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-base">
            <span className="font-medium text-slate-700">Token *</span>
            <input
              value={grantForm.token}
              onChange={(e) =>
                setGrantForm({ ...grantForm, token: e.target.value })
              }
              placeholder="Dán Bearer token từ máy chủ MCP"
              autoComplete="off"
              spellCheck={false}
              className="min-h-[48px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-base placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-base">
            <span className="font-medium text-slate-700">
              Nhãn (phân biệt nhiều máy)
            </span>
            <input
              value={grantForm.label}
              onChange={(e) =>
                setGrantForm({ ...grantForm, label: e.target.value })
              }
              placeholder="Mặc định"
              className="min-h-[48px] rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[48px] items-center rounded-lg bg-sky-600 px-5 text-base font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
            >
              {busy ? "Đang lưu…" : "Cấp token"}
            </button>
          </div>
        </form>

        {loading ? (
          <p className="py-6 text-center text-base text-slate-500">Đang tải…</p>
        ) : grants.length === 0 ? (
          <p className="py-6 text-center text-base text-slate-500">
            Chưa cấp token cho ai.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[720px] text-left text-base">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Người dùng
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                    MCP
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Token
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {grants.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {emailById.get(g.user_id) ?? g.user_id}
                      {g.label && g.label !== "Mặc định" && (
                        <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                          {g.label}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-sm text-slate-600">
                      {serverById.get(g.server_id)?.slug ?? g.server_id}
                    </td>
                    <td className="px-4 py-3">
                      <code className="rounded bg-slate-100 px-2 py-1 font-mono text-sm text-slate-700">
                        {shownTokens.has(g.id) ? g.token : maskToken(g.token)}
                      </code>{" "}
                      <button
                        type="button"
                        onClick={() => toggleTokenShown(g.id)}
                        className="text-sm font-medium text-sky-700 underline"
                      >
                        {shownTokens.has(g.id) ? "ẩn" : "hiện"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-sm font-semibold ${
                          g.revoked
                            ? "bg-red-50 text-red-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {g.revoked ? "Đã thu hồi" : "Đang dùng"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={busyId === g.id}
                        onClick={() => handleToggleRevoke(g)}
                        className="mr-1 inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:border-amber-500 hover:text-amber-700 disabled:opacity-50"
                      >
                        {g.revoked ? "Cấp lại" : "Thu hồi"}
                      </button>
                      <button
                        type="button"
                        title="Xóa hẳn token"
                        disabled={busyId === g.id}
                        onClick={() => handleDeleteGrant(g)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-5 w-5" aria-hidden />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal thêm/sửa MCP */}
      {serverModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingServerId ? "Sửa MCP" : "Thêm MCP mới"}
              </h3>
              <button
                type="button"
                onClick={() => setServerModalOpen(false)}
                aria-label="Đóng"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <form
              onSubmit={handleSaveServer}
              className="flex max-h-[80vh] flex-col gap-4 overflow-y-auto p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="mcp-slug"
                    className="mb-1 block text-base font-medium text-slate-700"
                  >
                    Khóa (slug) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="mcp-slug"
                    value={serverForm.slug}
                    onChange={(e) =>
                      setServerForm({ ...serverForm, slug: e.target.value })
                    }
                    placeholder="dify-rag"
                    disabled={!!editingServerId}
                    spellCheck={false}
                    className="min-h-[48px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="mcp-name"
                    className="mb-1 block text-base font-medium text-slate-700"
                  >
                    Tên hiển thị <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="mcp-name"
                    value={serverForm.display_name}
                    onChange={(e) =>
                      setServerForm({
                        ...serverForm,
                        display_name: e.target.value,
                      })
                    }
                    placeholder="Dify RAG"
                    className="min-h-[48px] w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="mcp-desc"
                  className="mb-1 block text-base font-medium text-slate-700"
                >
                  Mô tả (hiện cho người dùng)
                </label>
                <input
                  id="mcp-desc"
                  value={serverForm.description}
                  onChange={(e) =>
                    setServerForm({ ...serverForm, description: e.target.value })
                  }
                  placeholder="Hỏi đáp tri thức Dify trong Antigravity"
                  className="min-h-[48px] w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="mcp-transport"
                    className="mb-1 block text-base font-medium text-slate-700"
                  >
                    Loại kết nối
                  </label>
                  <select
                    id="mcp-transport"
                    value={serverForm.transport}
                    onChange={(e) =>
                      setServerForm({ ...serverForm, transport: e.target.value })
                    }
                    className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-600 focus:outline-none"
                  >
                    <option value="streamable-http">streamable-http</option>
                    <option value="sse">sse</option>
                    <option value="stdio">stdio (chạy trên máy)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="mcp-url"
                    className="mb-1 block text-base font-medium text-slate-700"
                  >
                    Địa chỉ server
                  </label>
                  <input
                    id="mcp-url"
                    value={serverForm.server_url}
                    onChange={(e) =>
                      setServerForm({ ...serverForm, server_url: e.target.value })
                    }
                    placeholder="https://mcp.learning.io.vn/mcp"
                    inputMode="url"
                    spellCheck={false}
                    className="min-h-[48px] w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="mcp-template"
                  className="mb-1 block text-base font-medium text-slate-700"
                >
                  Mẫu JSON <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="mcp-template"
                  value={serverForm.templateText}
                  onChange={(e) =>
                    setServerForm({
                      ...serverForm,
                      templateText: e.target.value,
                    })
                  }
                  rows={6}
                  spellCheck={false}
                  placeholder={'{\n  "serverUrl": "{{SERVER_URL}}",\n  "headers": { "Authorization": "Bearer {{TOKEN}}" }\n}'}
                  className="min-h-[140px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                />
                <p className="mt-1 text-sm text-slate-500">
                  Dán nguyên đoạn JSON của server, thay token thật bằng{" "}
                  {"{{TOKEN}}"} và địa chỉ bằng {"{{SERVER_URL}}"}.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex min-h-[48px] items-center gap-2 text-base text-slate-700">
                  <input
                    type="checkbox"
                    checked={serverForm.is_active}
                    onChange={(e) =>
                      setServerForm({
                        ...serverForm,
                        is_active: e.target.checked,
                      })
                    }
                    className="h-5 w-5 accent-teal-600"
                  />
                  Đang bật (hiện cho người dùng)
                </label>
                <div>
                  <label
                    htmlFor="mcp-order"
                    className="mb-1 block text-base font-medium text-slate-700"
                  >
                    Thứ tự hiện
                  </label>
                  <input
                    id="mcp-order"
                    type="number"
                    value={serverForm.order_index}
                    onChange={(e) =>
                      setServerForm({
                        ...serverForm,
                        order_index: e.target.value,
                      })
                    }
                    className="min-h-[48px] w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setServerModalOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-4 py-2 text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-600 px-4 py-2 text-base font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {busy
                    ? "Đang lưu…"
                    : editingServerId
                      ? "Lưu thay đổi"
                      : "Thêm MCP"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
