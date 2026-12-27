"use client";
import { LoadingFallback } from "@/components/GlobalLoading";
import { Suspense, useState, useRef } from "react";
import { useParams } from "next/navigation";
import {
  ClipboardList,
  Paperclip,
  Download,
  Upload,
  RefreshCw,
} from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import {
  Header,
  Status,
  money,
  dateText,
  usePortalQuery,
} from "../../pfa/shared";

type Detail = {
  submission: Record<string, string> & {
    premi: string;
    mata_uang: string;
    submission_status: string;
  };
  version: string;
  editable: boolean;
  proof: { file_ext: string; file_name: string } | null;
  type: { allowed_extensions: string; max_size_mb: number } | null;
};
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ";
const card =
  "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6";
export default function Page() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Submission />
    </Suspense>
  );
}
function Submission() {
  const { id } = useParams<{ id: string }>();
  const path = "/api/spaj/" + encodeURIComponent(id);
  const { data, notice, retry } = usePortalQuery<Detail>(path);
  const [proofTab, setProofTab] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <main className="mx-auto min-h-dvh max-w-5xl space-y-4 px-3 py-4 sm:p-6">
      <Header
        back="/spaj"
        title={data ? "SPAJ " + data.submission.no_spaj : "Detail SPAJ"}
        subtitle={id}
      />
      {!data ? (
        notice
      ) : (
        <>
          <nav
            aria-label="Detail pengajuan"
            className="flex gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm"
          >
            {[
              {
                label: "Informasi",
                icon: ClipboardList,
                proof: false,
                accent: "text-sky-800 focus-visible:outline-sky-600",
                active: "bg-sky-100 ring-1 ring-inset ring-sky-300",
                idle: "hover:bg-sky-50",
              },
              {
                label: "Bukti PB",
                icon: Paperclip,
                proof: true,
                accent: "text-emerald-800 focus-visible:outline-emerald-600",
                active: "bg-emerald-100 ring-1 ring-inset ring-emerald-300",
                idle: "hover:bg-emerald-50",
              },
            ].map(({ label, icon: Icon, proof, accent, active, idle }) => (
              <button
                key={label}
                aria-pressed={proofTab === proof}
                onClick={() => setProofTab(proof)}
                className={`${button}flex-1 focus-visible:outline-2 ${accent} ${proofTab === proof ? active : idle}`}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
          <Content
            key={id + data.version}
            path={path}
            data={data}
            proofTab={proofTab}
            message={message}
            refresh={(msg) => {
              setMessage(msg);
              retry();
            }}
          />
        </>
      )}
    </main>
  );
}
function Content({
  path,
  data,
  proofTab,
  message,
  refresh,
}: {
  path: string;
  data: Detail;
  proofTab: boolean;
  message: string;
  refresh: (msg: string) => void;
}) {
  const { submission: s, proof, type, editable } = data;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [selected, setSelected] = useState<File | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const extensions =
    type?.allowed_extensions
      .toLowerCase()
      .split(",")
      .map((v) => v.trim()) ?? [];
  const endpoint = path + "/bukti-pb";
  async function transfer(file?: File) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (file) {
        const body = new FormData();
        body.set("version", data.version);
        body.set("file", file);
        await apiClient(endpoint + (proof ? "/replace" : ""), {
          method: "POST",
          body,
        });
        refresh(
          proof ? "Bukti PB berhasil diganti." : "Bukti PB berhasil diunggah.",
        );
      } else if (proof) {
        const blob = await apiClient<Blob>(endpoint, {}, "blob");
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = s.submission_no + "-BUKTI_PB." + proof.file_ext;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setConflict(true);
        setError(
          "Pengajuan atau Bukti PB sudah berubah. Muat ulang untuk memeriksa versi terbaru.",
        );
      } else
        setError(
          e instanceof ApiError
            ? e.message
            : "Gagal menghubungi server. Silakan coba lagi.",
        );
    } finally {
      setBusy(false);
    }
  }
  if (!proofTab)
    return (
      <section className={card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Informasi pengajuan</h2>
          <Status item={s} />
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
          {[
            ["Pemegang polis", s.policyholder],
            ["Tertanggung", s.insured],
            ["Tanggal lahir tertanggung", dateText(s.birth_date)],
            ["Produk", s.product_name],
            ["Premi", money(s)],
            [
              "Uang pertanggungan",
              money({ mata_uang: s.mata_uang, premi: s.uang_pertanggungan }),
            ],
            ["Tenor", s.tenor_code],
            ["Tanggal masuk", dateText(s.submission_date)],
            ["Nomor slip PB", s.nomor_slip_pb],
            ["PFA", s.pfa_full_name],
            ["Catatan pengajuan", s.remarks],
          ].map(([label, value]) => (
            <div key={label} className="last:col-span-full sm:last:col-span-2">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-slate-800">
                {value || "—"}
              </dd>
            </div>
          ))}
        </dl>
        {s.reject_reason && (
          <p className="mt-5 whitespace-pre-wrap break-words rounded-xl bg-rose-50 p-3 text-sm text-rose-900">
            <b>Alasan penolakan</b>
            <br />
            {s.reject_reason}
          </p>
        )}
      </section>
    );
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-bold">
            Bukti PB{" "}
            <span
              className={
                "rounded-full px-2 py-1 text-xs font-medium " +
                (proof
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-slate-100 text-slate-600")
              }
            >
              {proof ? "Tersedia" : "Belum tersedia"}
            </span>
          </h2>
          {editable && type ? (
            <p className="mt-2 text-xs text-slate-500">
              {extensions.join(", ").toUpperCase()} · Maks. {type.max_size_mb}{" "}
              MB
            </p>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              Dokumen tidak dapat diubah.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {editable && type && !conflict && (
            <label
              className={
                button +
                "cursor-pointer focus-within:ring-2 " +
                (proof
                  ? "bg-amber-50 text-amber-800"
                  : "bg-sky-50 text-sky-800")
              }
            >
              {proof ? <RefreshCw size={16} /> : <Upload size={16} />}
              {proof ? "Replace" : "Upload"}
              <input
                type="file"
                className="sr-only"
                disabled={busy}
                accept={extensions.map((x) => "." + x).join(",")}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  if (
                    !file.name.includes(".") ||
                    !extensions.includes(
                      file.name.split(".").pop()?.toLowerCase() ?? "",
                    )
                  )
                    return setError("Format dokumen tidak sesuai.");
                  if (!file.size || file.size > type.max_size_mb * 1024 * 1024)
                    return setError(
                      "File harus berisi data dan maksimal " +
                        type.max_size_mb +
                        " MB.",
                    );
                  setError("");
                  if (!proof) {
                    void transfer(file);
                    return;
                  }
                  setSelected(file);
                  dialog.current?.showModal();
                }}
              />
            </label>
          )}
          {proof && (
            <button
              className={button + "bg-emerald-50 text-emerald-800"}
              disabled={busy}
              onClick={() => transfer()}
            >
              <Download size={16} />
              Download
            </button>
          )}
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-4 text-sm text-rose-700">
          {error}{" "}
          {conflict && (
            <button
              className="font-semibold underline"
              onClick={() => refresh("")}
            >
              Muat ulang
            </button>
          )}
        </p>
      ) : (
        (busy || message) && (
          <p role="status" className="mt-4 text-sm text-teal-800">
            {busy ? "Memproses…" : message}
          </p>
        )
      )}
      <dialog
        ref={dialog}
        onClose={() => setSelected(null)}
        aria-labelledby="replace-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 shadow-xl backdrop:bg-slate-900/50"
      >
        <h2 id="replace-title" className="font-bold">
          Ganti Bukti PB?
        </h2>
        <p className="mt-3 break-all text-sm">
          Bukti PB sebelumnya akan diganti dengan{" "}
          <strong>{selected?.name}</strong>.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className={button + "bg-slate-100"}
            onClick={() => dialog.current?.close()}
          >
            Batal
          </button>
          <button
            className={button + "bg-[#1D527D] text-white"}
            disabled={!selected || busy}
            onClick={() => {
              if (selected) {
                dialog.current?.close();
                void transfer(selected);
              }
            }}
          >
            Ya, Ganti
          </button>
        </div>
      </dialog>
    </section>
  );
}
