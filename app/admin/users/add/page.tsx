
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserRound,
  Building2,
  ShieldCheck,
  Save,
  X,
  Mail,
  Phone,
  Hash,
  CheckCircle2,
} from "lucide-react";

const branches = [
  {
    branch_id: 1,
    branch_code: "000",
    branch_name: "KANTOR PUSAT",
    bbc_code: "DIRECT",
  },
  {
    branch_id: 2,
    branch_code: "151",
    branch_name: "BANDUNG",
    bbc_code: "151",
  },
  {
    branch_id: 3,
    branch_code: "152",
    branch_name: "SURABAYA",
    bbc_code: "152",
  },
];

const levels = [
  "RM",
  "BM",
  "BBC",
  "BBH",
  "DIR_BCI",
  "DIR_CLI_1",
  "DIR_CLI_2",
  "ADMIN",
  "PFA",
];

export default function AddUserPage() {
  const router = useRouter();

  const [userCode, setUserCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [branchId, setBranchId] = useState("");
  const [levelCode, setLevelCode] = useState("");
  const [isActive, setIsActive] = useState(true);

  const selectedBranch = branches.find(
    (item) => String(item.branch_id) === branchId
  );

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  function handleSave() {
    if (!userCode || !fullName || !email || !branchId || !levelCode) {
      alert("Mohon lengkapi seluruh field wajib.");
      return;
    }

    alert("UI berhasil diuji. Integrasi backend akan dilakukan berikutnya.");
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-xl font-bold text-slate-800 md:text-2xl">
              Tambah User
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Tambahkan user baru ke dalam sistem CLX.
            </p>
          </div>
        </div>

        {/* User Information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 md:px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">
                Informasi User
              </h2>
              <p className="text-xs text-slate-500">
                Informasi identitas dan kontak user
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 md:p-6">

            <div>
              <label className={labelClass}>
                User Code <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Hash
                  size={17}
                  className="absolute left-3.5 top-3.5 text-slate-400"
                />
                <input
                  value={userCode}
                  onChange={(e) => setUserCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: EK16000039"
                  className={`${inputClass} pl-10`}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                Username akan otomatis mengikuti User Code.
              </p>
            </div>

            <div>
              <label className={labelClass}>Username</label>
              <input
                value={userCode}
                readOnly
                placeholder="Otomatis dari User Code"
                className={`${inputClass} bg-slate-50 text-slate-500`}
              />
            </div>

            <div>
              <label className={labelClass}>
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap user"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-3.5 text-slate-400"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@company.com"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Phone Number</label>
              <div className="relative">
                <Phone
                  size={17}
                  className="absolute left-3.5 top-3.5 text-slate-400"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

          </div>
        </section>

        {/* Organization & Access */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 md:px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <Building2 size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">
                Penempatan & Hak Akses
              </h2>
              <p className="text-xs text-slate-500">
                Pengaturan cabang dan level user
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 md:p-6">

            <div>
              <label className={labelClass}>
                Branch <span className="text-red-500">*</span>
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className={inputClass}
              >
                <option value="">Pilih Branch</option>
                {branches.map((branch) => (
                  <option
                    key={branch.branch_id}
                    value={branch.branch_id}
                  >
                    {branch.branch_code} - {branch.branch_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>BBC Code</label>
              <input
                value={selectedBranch?.bbc_code || ""}
                readOnly
                placeholder="Otomatis dari Branch"
                className={`${inputClass} bg-slate-50 text-slate-500`}
              />
            </div>

            <div>
              <label className={labelClass}>
                Level <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <ShieldCheck
                  size={17}
                  className="absolute left-3.5 top-3.5 text-slate-400"
                />
                <select
                  value={levelCode}
                  onChange={(e) => setLevelCode(e.target.value)}
                  className={`${inputClass} pl-10`}
                >
                  <option value="">Pilih Level</option>
                  {levels.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Status User</label>
              <div className="flex h-[46px] items-center justify-between rounded-xl border border-slate-200 px-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isActive ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                  <span className="text-sm font-medium text-slate-700">
                    {isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsActive(!isActive)}
                  className={`relative h-6 w-11 rounded-full transition ${
                    isActive ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
                      isActive ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* Password Information */}
        <div className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <CheckCircle2
            size={20}
            className="mt-0.5 shrink-0 text-blue-600"
          />
          <div>
            <p className="text-sm font-semibold text-blue-900">
              Informasi Password
            </p>
            <p className="mt-1 text-xs leading-relaxed text-blue-800">
              Password awal akan dibuat otomatis oleh sistem dan dikirimkan
              ke alamat email user setelah proses pendaftaran berhasil.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse justify-end gap-3 pb-5 sm:flex-row">
          <button
            onClick={handleSave}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#163B68] to-[#2877AC] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-900/15 transition hover:brightness-110 active:scale-[0.98]"
          >
            <Save size={17} />
            Simpan User123
          </button>
        </div>

      </div>
    </div>
  );
}
