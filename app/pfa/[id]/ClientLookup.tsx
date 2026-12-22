import { useRef, useState } from "react";
import { Search, UserRoundCheck, PenLine } from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { dateText } from "../shared";
import { input, type Detail, type Person } from "./fields";

type Preview = {
  full_name: string;
  client_code: string;
  identity_type: string;
  masked_identity: string;
  birth_date: string | null;
  signature: string;
  expires: number;
};
type Props = {
  path: string;
  version: string;
  role: string;
  person: Person;
  same: boolean;
  busy: boolean;
  dirty: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
  onApplied: (result: Detail) => void;
};
const action =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ";
export default function ClientLookup({
  path,
  version,
  role,
  person,
  same,
  busy,
  dirty,
  run,
  onApplied,
}: Props) {
  const [mode, setMode] = useState("KTP");
  const [value, setValue] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const byCode = mode === "Kode Klien";
  const target = same
    ? "pemegang polis dan tertanggung"
    : role === "PEMEGANG_POLIS"
      ? "pemegang polis"
      : "tertanggung";
  function reset() {
    setPreview(null);
    setNotice("");
  }
  function manual() {
    reset();
    setValue("");
    const first = document
      .getElementById("party-identity")
      ?.querySelector("select");
    first?.focus();
  }
  function lookup() {
    reset();
    void run(async () => {
      try {
        const result = await apiClient<{ client: Preview | null }>(
          path + "/client/lookup",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              role,
              version,
              ...(byCode
                ? { client_code: value.trim().toUpperCase() }
                : { identity_type: mode, identity_no: value.trim() }),
            }),
          },
        );
        if (result.client) setPreview(result.client);
        else
          setNotice(
            "Nasabah aktif tidak ditemukan. Periksa nomor atau lanjutkan input manual.",
          );
      } catch (e) {
        if (e instanceof ApiError && e.status === 503)
          setNotice(
            "Core belum dapat diakses. Anda tetap bisa mengisi data secara manual.",
          );
        else throw e;
      }
    });
  }
  function apply() {
    if (!preview || dirty || busy) return;
    dialog.current?.close();
    void run(async () => {
      const { client_code, signature, expires } = preview;
      const updated = await apiClient<Detail>(path + "/client/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          version,
          client_code,
          signature,
          expires,
        }),
      });
      onApplied(updated);
    });
  }
  return (
    <div className="mb-6 rounded-2xl border border-sky-100 bg-sky-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-sky-950">
          <Search size={17} />
          Cari nasabah di Core
        </h2>
        <button
          type="button"
          onClick={manual}
          disabled={busy}
          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-800 hover:underline"
        >
          <PenLine size={14} />
          Input manual
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim() && !busy) lookup();
        }}
        className="mt-3 grid gap-3 sm:grid-cols-[11rem_1fr_auto] sm:items-end"
      >
        <label className="text-xs font-semibold text-slate-600">
          Cari berdasarkan
          <select
            className={input + " bg-white text-sm"}
            value={mode}
            disabled={busy}
            onChange={(e) => {
              setMode(e.target.value);
              setValue("");
              reset();
            }}
          >
            {["KTP", "Paspor", "Akta Kelahiran", "Kode Klien"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="min-w-0 text-xs font-semibold text-slate-600">
          {byCode ? "Kode klien" : "Nomor identitas"}
          <input
            className={input + " bg-white text-sm"}
            value={value}
            autoComplete="off"
            disabled={busy}
            required
            maxLength={byCode ? 10 : 50}
            inputMode={mode === "KTP" ? "numeric" : "text"}
            placeholder={byCode ? "CL00000001" : "Masukkan nomor lengkap"}
            onChange={(e) => {
              setValue(e.target.value);
              reset();
            }}
          />
        </label>
        <button
          type="submit"
          disabled={busy || !value.trim()}
          className={action + "bg-sky-100 text-sky-900 hover:bg-sky-200"}
        >
          <Search size={16} />
          Cari
        </button>
      </form>
      {notice && (
        <p role="status" className="mt-3 text-sm text-slate-700">
          {notice}
        </p>
      )}
      {preview && (
        <div
          aria-live="polite"
          className="mt-4 rounded-xl bg-white p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="break-words text-sm font-bold">
                {preview.full_name} · {preview.client_code}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {preview.identity_type} {preview.masked_identity} · Lahir{" "}
                {dateText(preview.birth_date)}
              </p>
            </div>
            <button
              className={
                action + "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
              }
              disabled={busy || dirty}
              onClick={() => dialog.current?.showModal()}
            >
              <UserRoundCheck size={16} />
              Gunakan Data
            </button>
          </div>
          {dirty && (
            <p className="mt-2 text-xs text-amber-800">
              Simpan perubahan identitas terlebih dahulu.
            </p>
          )}
        </div>
      )}
      <dialog
        ref={dialog}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 shadow-xl backdrop:bg-slate-900/50"
        aria-labelledby="client-confirm"
      >
        <h2 id="client-confirm" className="font-bold">
          Gunakan data {preview?.full_name}?
        </h2>
        <p className="mt-3 text-sm">
          Data {target} untuk <b>{person.full_name}</b> akan langsung diganti
          dan disimpan pada pengajuan ini, termasuk nama, identitas, alamat,
          kontak, pekerjaan, dan penghasilan.
        </p>
        <p className="mt-3 text-sm text-slate-600">
          Kolom yang kosong di Core perlu diisi kembali. Perubahan di pengajuan
          tidak mengubah master Core.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className={action + "bg-slate-100"}
            onClick={() => dialog.current?.close()}
          >
            Batal
          </button>
          <button className={action + "bg-teal-700 text-white"} onClick={apply}>
            Ya, Gunakan
          </button>
        </div>
      </dialog>
    </div>
  );
}
