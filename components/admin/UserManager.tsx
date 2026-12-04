"use client";

import { useEffect, useState } from "react";
import { Plus, ShieldCheck, Trash2, UserRound, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AdminUser } from "@/lib/types";

const emptyForm = { email: "", password: "", role: "admin" as AdminUser["role"] };

function toFriendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : "Đã xảy ra lỗi.";
  if (msg.includes("Could not find the function") || msg.includes("404")) {
    return "Chưa cài hàm quản lý người dùng. Hãy chạy tệp supabase/users.sql trong Supabase SQL Editor rồi tải lại trang.";
  }
  return msg;
}

export function UserManager() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setCurrentUserId(user?.id ?? null);
      const { data, error } = await supabase.rpc("get_admin_users");
      if (error) throw error;
      setUsers((data ?? []) as AdminUser[]);
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openModal() {
    setForm(emptyForm);
    setError(null);
    setNotice(null);
    setModalOpen(true);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const email = form.email.trim();
    if (!email || !form.password) {
      setError("Vui lòng nhập email và mật khẩu.");
      return;
    }
    if (form.password.length < 6) {
      setError("Mật khẩu phải từ 6 ký tự trở lên.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("admin_create_user", {
        new_email: email,
        new_password: form.password,
        new_role: form.role,
      });
      if (error) throw error;
      setModalOpen(false);
      setNotice(`Đã tạo tài khoản ${email}. Người dùng có thể đăng nhập ngay.`);
      await load();
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleRoleChange(userId: string, newRole: AdminUser["role"]) {
    setBusyId(userId);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("set_user_role", {
        target_user_id: userId,
        new_role: newRole,
      });
      if (error) throw error;
      setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
      setNotice("Đã cập nhật vai trò người dùng.");
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(u: AdminUser) {
    if (
      !window.confirm(
        `Xóa vĩnh viễn tài khoản ${u.email} khỏi hệ thống? Hành động này không thể hoàn tác.`,
      )
    ) {
      return;
    }
    setBusyId(u.id);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("delete_user", {
        target_user_id: u.id,
      });
      if (error) throw error;
      setUsers(users.filter((x) => x.id !== u.id));
      setNotice(`Đã xóa tài khoản ${u.email}.`);
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-slate-900">Người dùng</h2>
          <p className="text-sm text-slate-500">
            Thêm chuyên gia y tế vào hệ thống, phân quyền quản trị để họ hiệu
            chỉnh và bổ sung kho câu lệnh ({users.length} tài khoản).
          </p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-base font-semibold text-white hover:bg-teal-700"
        >
          <Plus className="h-5 w-5" aria-hidden />
          Thêm người dùng
        </button>
      </div>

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

      {loading ? (
        <p className="py-6 text-center text-base text-slate-500">
          Đang tải danh sách người dùng…
        </p>
      ) : users.length === 0 ? (
        <p className="py-6 text-center text-base text-slate-500">
          Chưa có tài khoản nào.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[560px] text-left text-base">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Email
                </th>
                <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Vai trò
                </th>
                <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Ngày tạo
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {u.email}
                      {isSelf && (
                        <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                          Bạn
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isSelf ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-sm font-medium text-amber-800">
                          <ShieldCheck className="h-4 w-4" aria-hidden />
                          {u.role === "admin" ? "Quản trị viên" : "Người dùng"}
                        </span>
                      ) : (
                        <select
                          value={u.role}
                          disabled={busyId === u.id}
                          onChange={(e) =>
                            handleRoleChange(
                              u.id,
                              e.target.value as AdminUser["role"],
                            )
                          }
                          aria-label={`Vai trò của ${u.email}`}
                          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2 py-1 text-base text-slate-800 disabled:opacity-50"
                        >
                          <option value="admin">Quản trị viên</option>
                          <option value="user">Người dùng</option>
                        </select>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {new Date(u.created_at).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isSelf ? (
                        <span className="inline-flex items-center gap-1 text-sm italic text-slate-400">
                          <UserRound className="h-4 w-4" aria-hidden />
                          Tài khoản của bạn
                        </span>
                      ) : (
                        <button
                          type="button"
                          title={`Xóa ${u.email}`}
                          disabled={busyId === u.id}
                          onClick={() => handleDelete(u)}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 className="h-5 w-5" aria-hidden />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">
                Thêm người dùng mới
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <form onSubmit={handleCreate} className="flex flex-col gap-4 p-6">
              <div>
                <label
                  htmlFor="new-user-email"
                  className="mb-1 block text-base font-medium text-slate-700"
                >
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="new-user-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="chuyengia@example.com"
                  className="min-h-[48px] w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="new-user-password"
                  className="mb-1 block text-base font-medium text-slate-700"
                >
                  Mật khẩu <span className="text-red-500">*</span>
                </label>
                <input
                  id="new-user-password"
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Ít nhất 6 ký tự"
                  className="min-h-[48px] w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="new-user-role"
                  className="mb-1 block text-base font-medium text-slate-700"
                >
                  Vai trò
                </label>
                <select
                  id="new-user-role"
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value as AdminUser["role"] })
                  }
                  className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-600 focus:outline-none"
                >
                  <option value="admin">
                    Quản trị viên (hiệu chỉnh kho câu lệnh)
                  </option>
                  <option value="user">Người dùng</option>
                </select>
              </div>
              <p className="text-sm leading-relaxed text-slate-500">
                Tài khoản được tạo sẽ tự xác thực email và có thể đăng nhập
                ngay. Hãy gửi email và mật khẩu cho chuyên gia qua kênh an
                toàn.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-4 py-2 text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-600 px-4 py-2 text-base font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {busy ? "Đang tạo…" : "Tạo tài khoản"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
