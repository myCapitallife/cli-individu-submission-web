
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Users,
  UserRound,
  UserX,
  Pencil,
  KeyRound,
  X,
  ChevronLeft,
  ChevronRight,
  Building2,
  ShieldCheck,
  Mail,
  AlertTriangle,
} from "lucide-react";

type UserData = {
  user_id: number;
  user_code: string;
  username: string;
  full_name: string;
  email: string;
  branch_code: string;
  branch_name: string;
  bbc_code: string;
  level_code: string;
  is_active: number;
};

const initialUsers: UserData[] = [
  {
    user_id: 1,
    user_code: "EK16000039",
    username: "EK16000039",
    full_name: "DENI GUNAWAN",
    email: "deni@company.com",
    branch_code: "151",
    branch_name: "BANDUNG",
    bbc_code: "151",
    level_code: "RM",
    is_active: 1,
  },
  {
    user_id: 2,
    user_code: "EK16000040",
    username: "EK16000040",
    full_name: "ANDI SETIAWAN",
    email: "andi@company.com",
    branch_code: "000",
    branch_name: "KANTOR PUSAT",
    bbc_code: "DIRECT",
    level_code: "ADMIN",
    is_active: 1,
  },
  {
    user_id: 3,
    user_code: "EK16000041",
    username: "EK16000041",
    full_name: "SITI RAHAYU",
    email: "siti@company.com",
    branch_code: "151",
    branch_name: "BANDUNG",
    bbc_code: "151",
    level_code: "BM",
    is_active: 1,
  },
  {
    user_id: 4,
    user_code: "EK16000042",
    username: "EK16000042",
    full_name: "BUDI SANTOSO",
    email: "budi@company.com",
    branch_code: "152",
    branch_name: "SURABAYA",
    bbc_code: "152",
    level_code: "BBC",
    is_active: 0,
  },
  {
    user_id: 5,
    user_code: "EK16000043",
    username: "EK16000043",
    full_name: "DEWI LESTARI",
    email: "dewi@company.com",
    branch_code: "000",
    branch_name: "KANTOR PUSAT",
    bbc_code: "DIRECT",
    level_code: "PFA",
    is_active: 1,
  },
  {
    user_id: 6,
    user_code: "EK16000044",
    username: "EK16000044",
    full_name: "RUDI HARTONO",
    email: "rudi@company.com",
    branch_code: "153",
    branch_name: "SEMARANG",
    bbc_code: "153",
    level_code: "RM",
    is_active: 1,
  },
];

const pageSize = 5;

export default function UsersPage() {
  const router = useRouter();

  const [users] = useState<UserData[]>(initialUsers);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);

  const [selectedUser, setSelectedUser] =
    useState<UserData | null>(null);

  const [showResetModal, setShowResetModal] =
    useState(false);

  // Search User
  const filteredUsers = useMemo(() => {
    const search = keyword.toLowerCase().trim();

    return users.filter((user) =>
      [
        user.user_code,
        user.username,
        user.full_name,
        user.email,
        user.branch_code,
        user.branch_name,
        user.bbc_code,
        user.level_code,
      ].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  }, [users, keyword]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const displayedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Summary
  const activeCount = users.filter(
    (user) => user.is_active === 1
  ).length;

  const inactiveCount = users.filter(
    (user) => user.is_active === 0
  ).length;

  // Reset Password Modal
  function openResetModal(user: UserData) {
    setSelectedUser(user);
    setShowResetModal(true);
  }

  function confirmResetPassword() {
    if (!selectedUser) return;

    alert(
      `Permintaan reset password untuk ${selectedUser.full_name} berhasil diuji.`
    );

    setShowResetModal(false);
    setSelectedUser(null);
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              User Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Kelola data dan hak akses pengguna CLX.
            </p>
          </div>

          <button
            onClick={() =>
              router.push("/admin/users/add")
            }
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#163B68] to-[#2877AC] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-900/15 transition hover:brightness-110 active:scale-[0.98]"
          >
            <Plus size={18} />
            Tambah User
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            icon={<Users size={20} />}
            title="Total User"
            value={users.length}
            color="blue"
          />

          <SummaryCard
            icon={<UserRound size={20} />}
            title="User Aktif"
            value={activeCount}
            color="emerald"
          />

          <SummaryCard
            icon={<UserX size={20} />}
            title="User Nonaktif"
            value={inactiveCount}
            color="slate"
          />
        </div>

        {/* User List */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* List Header + Search */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between md:p-6">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Users size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-800">
                  Daftar User
                </h2>
                <p className="text-xs text-slate-500">
                  Data seluruh pengguna yang terdaftar
                </p>
              </div>
            </div>

            <div className="relative w-full md:max-w-sm">
              <Search
                size={18}
                className="absolute left-3.5 top-3.5 text-slate-400"
              />

              <input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari user..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-4 py-4">Branch</th>
                  <th className="px-4 py-4">BBC Code</th>
                  <th className="px-4 py-4">Level</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-center">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {displayedUsers.map((user) => (
                  <tr
                    key={user.user_id}
                    className="transition hover:bg-blue-50/30"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">
                        {user.full_name}
                      </div>

                      <div className="mt-1 text-xs text-slate-500">
                        {user.user_code}
                      </div>

                      <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Mail size={12} />
                        {user.email}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-slate-700">
                        {user.branch_code}
                      </div>
                      <div className="mt-1 text-xs text-slate-400">
                        {user.branch_name}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {user.bbc_code}
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700">
                        {user.level_code}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge
                        active={user.is_active === 1}
                      />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <ActionButton
                          title="Edit User"
                          onClick={() =>
                            router.push(
                              `/admin/users/${user.user_id}/edit`
                            )
                          }
                          color="blue"
                        >
                          <Pencil size={16} />
                        </ActionButton>

                        <ActionButton
                          title="Reset Password"
                          onClick={() =>
                            openResetModal(user)
                          }
                          color="orange"
                        >
                          <KeyRound size={16} />
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}

                {displayedUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center"
                    >
                      <Users
                        size={32}
                        className="mx-auto mb-3 text-slate-300"
                      />
                      <p className="text-sm font-medium text-slate-600">
                        Data user tidak ditemukan
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Coba gunakan kata kunci lain.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 p-4 md:hidden">
            {displayedUsers.map((user) => (
              <div
                key={user.user_id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {user.full_name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {user.user_code}
                    </p>
                  </div>

                  <StatusBadge
                    active={user.is_active === 1}
                  />
                </div>

                <div className="mt-3 space-y-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <Mail size={14} />
                    {user.email}
                  </div>

                  <div className="flex items-center gap-2">
                    <Building2 size={14} />
                    {user.branch_code} - {user.branch_name}
                  </div>

                  <div className="flex items-center gap-2">
                    <ShieldCheck size={14} />
                    {user.level_code} · BBC {user.bbc_code}
                  </div>
                </div>

                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                  <button
                    onClick={() =>
                      router.push(
                        `/admin/users/${user.user_id}/edit`
                      )
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-700"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      openResetModal(user)
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-orange-50 px-3 py-2.5 text-xs font-semibold text-orange-700"
                  >
                    <KeyRound size={14} />
                    Reset Password
                  </button>
                </div>
              </div>
            ))}

            {displayedUsers.length === 0 && (
              <div className="py-10 text-center">
                <Users
                  size={32}
                  className="mx-auto mb-3 text-slate-300"
                />
                <p className="text-sm font-medium text-slate-600">
                  Data user tidak ditemukan
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Menampilkan{" "}
              <span className="font-semibold text-slate-700">
                {filteredUsers.length === 0
                  ? 0
                  : (currentPage - 1) * pageSize + 1}
                {" - "}
                {Math.min(
                  currentPage * pageSize,
                  filteredUsers.length
                )}
              </span>{" "}
              dari{" "}
              <span className="font-semibold text-slate-700">
                {filteredUsers.length}
              </span>{" "}
              user
            </p>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setPage((p) => Math.max(1, p - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="px-3 text-xs font-medium text-slate-600">
                Halaman {currentPage} / {totalPages}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setPage((p) =>
                    Math.min(totalPages, p + 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Reset Password Confirmation Modal */}
      {showResetModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <KeyRound size={23} />
              </div>

              <button
                onClick={() => {
                  setShowResetModal(false);
                  setSelectedUser(null);
                }}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={19} />
              </button>
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-800">
              Reset Password?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Anda akan melakukan reset password untuk user berikut:
            </p>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-semibold text-slate-800">
                {selectedUser.full_name}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {selectedUser.user_code}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {selectedUser.email}
              </p>
            </div>

            <div className="mt-4 flex gap-2 rounded-xl bg-orange-50 p-3">
              <AlertTriangle
                size={17}
                className="mt-0.5 shrink-0 text-orange-600"
              />
              <p className="text-xs leading-relaxed text-orange-800">
                Password baru akan dibuat oleh sistem dan
                dikirimkan ke email user yang terdaftar.
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={() => {
                  setShowResetModal(false);
                  setSelectedUser(null);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                onClick={confirmResetPassword}
                className="flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
              >
                <KeyRound size={16} />
                Ya, Reset Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Summary Card
function SummaryCard({
  icon,
  title,
  value,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  value: number;
  color: "blue" | "emerald" | "slate";
}) {
  const styles = {
    blue: "bg-blue-50 text-blue-700",
    emerald: "bg-emerald-50 text-emerald-700",
    slate: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles[color]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

// Status Badge
function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-500"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

// Action Button
function ActionButton({
  children,
  title,
  onClick,
  color,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  color: "blue" | "orange";
}) {
  const styles = {
    blue: "bg-blue-50 text-blue-700 hover:bg-blue-100",
    orange: "bg-orange-50 text-orange-700 hover:bg-orange-100",
  };

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${styles[color]}`}
    >
      {children}
    </button>
  );
}
