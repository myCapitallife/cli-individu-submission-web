"use client";
import { ApplicationFields, initialApplication } from "./ApplicationFields";
import ClientLookup from "./ClientLookup";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  BriefcaseBusiness,
  Send,
  MessageSquareText,
  Plus,
  Save,
  Trash2,
  Upload,
  RefreshCw,
  UsersRound,
  Wallet,
} from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { Header, dateText, money, statuses, usePfa } from "../shared";
import {
  Fields,
  applicable,
  address,
  identity,
  work,
  benefit,
  policy,
  recipient,
  panel,
  input,
  type Detail,
  type Values,
  type Recipient,
} from "./fields";

const tabs = [
  { name: "Pengajuan", icon: ClipboardList },
  { name: "Identitas", icon: UsersRound },
  { name: "Pekerjaan", icon: BriefcaseBusiness },
  { name: "Manfaat", icon: Wallet },
  { name: "Dokumen", icon: FileText },
  { name: "Review", icon: CheckCircle2 },
];
const sections = ["APPLICATION", "IDENTITY", "WORK", "BENEFIT"];
const activities: Record<string, string> = {
  CREATE: "Membuat pengajuan",
  IMPORT_CLIENT: "Menggunakan data nasabah Core",
  SAVE_APPLICATION: "Menyimpan data pengajuan",
  SAVE_IDENTITY: "Menyimpan identitas",
  SAVE_WORK: "Menyimpan pekerjaan",
  SAVE_BENEFIT: "Menyimpan manfaat",
  SAVE_DRAFT: "Menyimpan draf",
  REPLACE_DOCUMENT: "Mengganti dokumen",
  UPLOAD_DOCUMENT: "Mengunggah dokumen",
  SUBMIT: "Submit ke MS",
  RESUBMIT_NBUW: "Submit ulang ke NBUW",
  RESUBMIT: "Submit ulang ke MS",
  RETURN_TO_PFA: "Mengembalikan pengajuan ke PFA",
  APPROVE_RECON: "Menyetujui rekonsiliasi",
  REJECT: "Menolak pengajuan",
};
const labels: Record<string, string> = {
  no_spaj: "Nomor SPAJ",
  policyholder: "Nama pemegang polis",
  insured: "Nama tertanggung",
  same_person: "Pemegang polis merangkap tertanggung",
  submission_date: "Tanggal masuk",
  tgl_mulai_pertanggungan: "Mulai pertanggungan",
  premi: "Premi",
  uang_pertanggungan: "Uang pertanggungan",
  nomor_slip_pb: "Nomor slip PB",
  mata_uang: "Mata uang",
  product_code: "Kode produk",
  product_name: "Nama produk",
  tenor_code: "Tenor",
  tenor_name: "Nama tenor",
  periode_investasi_bulan: "Periode investasi",
  max_tenor_bulan: "Tenor maksimum",
  tingkat_garansi_investasi: "Garansi investasi",
  company_bank_name: "Bank perusahaan",
  company_account_no: "Rekening perusahaan",
  company_account_holder: "Pemilik rekening perusahaan",
  ...Object.fromEntries(
    [...policy, ...identity, ...address, ...work, ...benefit, ...recipient].map(
      ([k, label]) => [k, label],
    ),
  ),
  relation_to_policy_holder: "Hubungan dengan pemegang polis",
};
function differs(before: Values, patch: Values) {
  return Object.entries(patch).some(([k, v]) => {
    const old = String(before[k] ?? "").trim(),
      next = String(v ?? "").trim();
    if (k === "benefit_percentage") return Number(old) !== Number(next);
    return (k.endsWith("_date") ? old.slice(0, 10) : old) !== next;
  });
}
const documentAction =
  "relative inline-flex size-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors focus-within:ring-2 focus-within:ring-sky-500 disabled:opacity-50 has-disabled:opacity-50 md:h-8 md:w-auto md:px-3 ";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D527D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#142F4D] disabled:opacity-50";
const heading = "mb-4 text-base font-bold text-slate-800";
const secondary =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#1D527D] hover:bg-sky-50 disabled:opacity-50";

export default function PfaDetailClient({ id }: { id: string }) {
  const historyMode = useSearchParams().get("history") === "1";
  const returnMode = useSearchParams().get("retur") === "1";
  const back = historyMode ? "/pfa?tab=riwayat" : returnMode ? "/pfa?tab=retur" : "/pfa";
  const path = "/api/pfa/" + encodeURIComponent(id);
  const { data, notice } = usePfa<Detail>(path);
  return (
    <main className="mx-auto min-h-dvh max-w-5xl space-y-4 px-3 py-4 sm:p-6">
      {data ? (
        <Review
          key={back + data.version}
          back={back}
          initial={historyMode ? { ...data, editable: false } : data}
          path={path}
        />
      ) : (
        <>
          <Header back={back} title="Detail SPAJ" subtitle={id} />
          {notice}
        </>
      )}
    </main>
  );
}

function Review({
  initial,
  path,
  back,
}: {
  back: string;
  initial: Detail;
  path: string;
}) {
  const [data, setData] = useState(initial);
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [role, setRole] = useState("PEMEGANG_POLIS");
  const [changes, setChanges] = useState<Values>({});
  const [people, setPeople] = useState<Record<string, Values>>({});
  const [recipients, setRecipients] = useState<Recipient[] | null>(null);
  const [note, setNote] = useState("");
  const [attempted, setAttempted] = useState(false);
  const submitDialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const replaceDialog = useRef<HTMLDialogElement>(null);
  const [pendingFile, setPendingFile] = useState<{
    name: string;
    code: string;
    file: File;
  } | null>(null);
  const s = data.submission;
  const nb = s.return_source === "NBUW";
  const returned = !!s.return_source;
  const feedback = returned ? {
    remarks: s.return_reason,
    action_by: s.return_name || s.return_by,
    action_at: s.return_at || "",
  } : null;
  const submitText = returned ? "Submit Ulang ke " + s.return_source : "Submit ke MS";
  const same = Number(data.parties.TERTANGGUNG?.is_same_as_policy_holder) === 1;
  const person = data.parties[role];
  const beneficiaries = recipients ?? data.beneficiaries;
  const total =
    beneficiaries.reduce(
      (sum, b) => sum + Math.round(Number(b.benefit_percentage || 0) * 100),
      0,
    ) / 100;
  const [applicationPatch, setApplicationPatch] = useState<Values>({});
  const original = initialApplication(data);
  const application = { ...original, ...applicationPatch };
  const applicationDirty = differs(original, applicationPatch);
  const switched = original.same_person !== application.same_person;
  const stepDirty =
    applicationDirty ||
    differs(s, changes) ||
    Object.entries(people).some(([r, p]) =>
      differs(data.parties[r] ?? {}, p),
    ) ||
    !!(
      recipients &&
      (recipients.length !== data.beneficiaries.length ||
        recipients.some((r, i) =>
          recipient.some(([k]) =>
            differs(data.beneficiaries[i] ?? {}, { [k]: r[k] }),
          ),
        ))
    );
  const dirty = stepDirty || !!note.trim();
  const docs = data.types.map((t) => ({
    ...t,
    file: data.documents.find((d) => d.doc_code === t.doc_code),
  }));
  const extra = data.documents.filter(
    (d) => !data.types.some((t) => d.doc_code === t.doc_code),
  );

  const prNote = data.history.find(
    (h) =>
      h.to_status === "SUBMITTED_BY_PR" &&
      (!h.action_code || h.action_code === "CREATE") &&
      h.remarks,
  );
  const disabled = busy || !data.editable;
  useEffect(() => {
    if (!dirty && !pendingFile) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, pendingFile]);
  function navigate(index: number) {
    if (index === tab || busy) return;
    if (
      (stepDirty || pendingFile) &&
      !window.confirm(
        "Pindah langkah dan buang perubahan yang belum disimpan? Pilih Batal untuk tetap di sini.",
      )
    )
      return;
    setApplicationPatch({});
    setChanges({});
    setPeople({});
    setRecipients(null);
    setPendingFile(null);
    setTab(index);
    setError("");
    setSaved("");
    window.scrollTo(0, 0);
  }
  function change(key: string, value: string) {
    setChanges((prev) => ({ ...prev, [key]: value }));
    setSaved("");
  }
  function updatePerson(key: string, value: string) {
    const patch: Values = { [key]: value };
    if (key === "nationality")
      patch.nationality_country = value === "WNI" ? "Indonesia" : "";
    if (key === "occupation_type" && value !== "Lainnya")
      patch.occupation_other_desc = "";
    setPeople((prev) => ({ ...prev, [role]: { ...prev[role], ...patch } }));
    setSaved("");
  }
  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setSaved("");
    try {
      await action();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.status === 404
            ? "Berkas atau pengajuan tidak tersedia."
            : e.status === 409
              ? "Pengajuan berubah. Muat ulang halaman sebelum melanjutkan."
              : e.message
          : "Permintaan gagal. Periksa koneksi dan coba lagi.",
      );
    } finally {
      setBusy(false);
    }
  }
  function save(final = false) {
    if (applicationDirty) {
      if (
        Object.entries(application).some(
          ([k, v]) =>
            !(k === "insured" && application.same_person === "1") &&
            !String(v ?? "").trim(),
        )
      ) {
        setError("Lengkapi data awal pengajuan dan pilih tenor.");
        return;
      }
      if (
        switched &&
        !window.confirm(
          application.same_person === "1"
            ? "Identitas dan pekerjaan tertanggung akan diganti dengan data pemegang polis. Dokumen tetap tersimpan. Lanjutkan?"
            : "Identitas dan pekerjaan tertanggung perlu diisi ulang untuk orang yang berbeda. Data pemegang polis dan dokumen tetap tersimpan. Lanjutkan?",
        )
      )
        return;
    }
    if (
      recipients &&
      recipients.some((r) =>
        recipient.some(([key]) => !String(r[key] ?? "").trim()),
      )
    ) {
      navigate(3);
      setError(
        "Lengkapi data penerima manfaat atau hapus baris baru yang kosong.",
      );
      return;
    }
    if (recipients && total > 100) {
      navigate(3);
      setError("Total manfaat tidak boleh melebihi 100%.");
      return;
    }
    void run(async () => {
      const payload = final
        ? { version: data.version, remarks: note.trim() || null }
        : {
            section_code: sections[tab],
            application: applicationDirty
              ? { ...application, confirm_role_change: switched }
              : undefined,
            version: data.version,
            ...changes,
            parties: people,
            beneficiaries: recipients?.map((r) =>
              Object.fromEntries(
                ["seq_no", ...recipient.map(([k]) => k)].map((k) => [k, r[k]]),
              ),
            ),
          };
      const updated = await apiClient<Detail>(
        path + (final ? "/submit" : "/draft"),
        {
          method: final ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      setData(updated);
      if (switched) setRole("PEMEGANG_POLIS");
      if (final) setNote("");
      setRecipients(null);
      setPeople({});
      setApplicationPatch({});
      setChanges({});
      if (final) {
        router.replace(returned ? "/pfa?tab=retur&submitted=1" : "/pfa?submitted=1");
      } else setSaved(tabs[tab].name + " tersimpan.");
    });
  }
  function download(code: string, ext: string) {
    void run(async () => {
      const blob = await apiClient<Blob>(
        path + "/documents/" + encodeURIComponent(code),
        {},
        "blob",
      );
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = code + "." + ext;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
  }
  function upload(code: string, file: File, replace: boolean) {
    void run(async () => {
      const body = new FormData();
      body.set("file", file);
      body.set("version", data.version);
      const updated = await apiClient<Detail>(
        path +
          "/documents/" +
          encodeURIComponent(code) +
          (replace ? "/replace" : ""),
        { method: "POST", body },
      );
      setData(updated);
      setPendingFile(null);
      setSaved(
        replace ? "Dokumen berhasil diganti." : "Dokumen berhasil diunggah.",
      );
    });
  }
  const summary = [
    ["Pengaju", s.pr_full_name],
    ["Premi", money(s)],
    ["Status", statuses[s.submission_status] ?? s.status_name],
    ["Uang pertanggungan", money({ ...s, premi: s.uang_pertanggungan })],
    ["Pemegang polis", data.parties.PEMEGANG_POLIS?.full_name],
    ["Tertanggung", data.parties.TERTANGGUNG?.full_name],
    [
      "Tanggal lahir tertanggung",
      dateText(data.parties.TERTANGGUNG?.birth_date),
    ],
    ["Tanggal masuk", dateText(s.submission_date)],
    ["Mulai pertanggungan", dateText(s.tgl_mulai_pertanggungan)],
    ["No. slip PB", s.nomor_slip_pb],
    ["Produk", s.product_name],
    ["Tenor", s.tenor_code],
    ["Nomor polis", s.no_polis ?? "—"],
    ["Kategori cashback", s.cashback_type ?? (data.editable ? "NB" : "—")],
    ["Garansi investasi", s.tingkat_garansi_investasi],
    ["Cabang", s.branch_name],
    ["BBC", s.bbc_name],
    ["Kode PR", s.pr_user_code],
  ];
  const current: Values = Object.fromEntries(
    [...policy, ...benefit].map(([key]) => [
      key, changes[key] ?? s[key] ?? (key === "cashback_type" && data.editable ? "NB" : ""),
    ]),
  );
  const values = { ...person, ...people[role] };
  const absent = (v: Values, fields: typeof identity) =>
    fields
      .filter(([key]) => !String(v[key] ?? "").trim())
      .map(([, label]) => label);
  const issues = [
    absent(current, policy),
    [] as string[],
    [] as string[],
    absent(current, benefit),
    docs
      .filter((d) => !d.file && d.required_at_stage !== "OPTIONAL")
      .map((d) => d.doc_name),
  ];
  const draftOnly = !["IDR", "USD"].includes(s.mata_uang) && data.editable;
  if (draftOnly) {
    issues[0].push("Batas UP belum ditentukan. Simpan sebagai draf.");
  }
  for (const r of same
    ? ["PEMEGANG_POLIS"]
    : ["PEMEGANG_POLIS", "TERTANGGUNG"]) {
    const v = { ...data.parties[r], ...people[r] };
    const prefix = r === "TERTANGGUNG" ? "Tertanggung" : "Pemegang polis";
    const ids = absent(v, [
      ...applicable(identity, v),
      ...address.filter(([key]) => key !== "home_phone"),
    ]);
    if (r === "TERTANGGUNG" && !v.relation_to_policy_holder?.trim())
      ids.push("Hubungan");
    if (ids.length) issues[1].push(prefix + " — " + ids.join(", "));
    const jobs = absent(
      v,
      applicable(work, v).filter(
        ([k]) =>
          k !== "npwp_no" &&
          (/karyawan|pegawai/i.test(v.occupation_type) ||
            ![
              "company_name",
              "company_address",
              "business_field",
              "job_title",
            ].includes(k)),
      ),
    );
    if (jobs.length) issues[2].push(prefix + " — " + jobs.join(", "));
  }
  if (!beneficiaries.length || total !== 100)
    issues[3].push("Total manfaat harus 100%");
  if (
    beneficiaries.some(
      (r) => absent(r, recipient).length || Number(r.benefit_percentage) <= 0,
    )
  )
    issues[3].push("Lengkapi penerima manfaat");
  if (pendingFile) issues[4].push("Unggah file yang sudah dipilih");
  return (
    <>
      <Header
        back={back}
        title={"SPAJ " + s.no_spaj}
        subtitle={s.submission_no}
        unsaved={dirty || !!pendingFile || busy}
      />
      {feedback && (
        <section className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-950">
          <strong>Dikembalikan oleh {nb ? "NBUW" : "Marketing Support"}</strong>
          <p className="my-2 whitespace-pre-wrap break-words">
            {feedback.remarks}
            {nb && <span className="mt-2 block font-medium">Data rekonsiliasi dan bukti PB sudah dikunci oleh MS.</span>}
          </p>
          <p className="text-xs">
            {feedback.action_by} · {dateText(feedback.action_at)} ·{" "}
            {feedback.action_at.slice(11, 16)}
          </p>
        </section>
      )}
      {["REJECTED_BY_PFA", "REJECTED_BY_MS"].includes(s.submission_status) && (
        <div
          role="status"
          className="mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-900"
        >
          <strong>Pengajuan ditolak pada {dateText(s.rejected_at)}</strong>
          <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
            {s.reject_reason}
          </p>
        </div>
      )}
      {prNote && (
        <div className="mt-4 flex gap-2 rounded-xl bg-sky-50 p-3 text-sm text-sky-950">
          <MessageSquareText className="shrink-0" size={18} />
          <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
            <b>Catatan pengajuan</b>
            <br />
            {prNote.remarks}
          </p>
        </div>
      )}
      <nav
        aria-label="Langkah pemeriksaan"
        className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm md:grid-cols-6"
      >
        {tabs.map(({ name, icon: Icon }, i) => {
          const done = i < 5 && !issues[i].length;
          return (
            <button
              key={name}
              aria-current={tab === i ? "step" : undefined}
              onClick={() => navigate(i)}
              className={
                "flex flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold " +
                (tab === i
                  ? "bg-[#1D527D] text-white"
                  : done
                    ? "text-teal-700 bg-teal-50"
                    : attempted && i < 5
                      ? "bg-red-50 text-red-700"
                      : "text-slate-600 hover:bg-slate-50")
              }
            >
              {done && tab !== i ? (
                <CheckCircle2 size={19} />
              ) : (
                <Icon size={19} />
              )}
              <span>
                {i + 1}. {name}
              </span>
            </button>
          );
        })}
      </nav>
      {tab === 0 && (
        <>
          <section className={panel}>
            <h2 className={heading}>Informasi pengajuan</h2>
            {draftOnly && (
              <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                UP {s.mata_uang} masih berupa estimasi 150% dari premi. Anda
                bisa menyimpan draf sampai batas UP ditentukan.
              </p>
            )}
            {data.editable && (
              <ApplicationFields
                data={data}
                values={application}
                disabled={disabled}
                change={(patch) => {
                  setApplicationPatch((prev) => ({ ...prev, ...patch }));
                  setSaved("");
                  setError("");
                }}
              />
            )}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
              {summary
                .filter(
                  ([label]) =>
                    !data.editable ||
                    ["Pengaju", "Status", "Cabang", "BBC", "Kode PR"].includes(
                      label,
                    ),
                )
                .map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                      {value || "—"}
                    </dd>
                  </div>
                ))}
            </dl>
          </section>
          <fieldset disabled={disabled} className={panel}>
            <h2 className={heading}>Detail pertanggungan</h2>
            <Fields fields={policy} values={current} change={change} />
          </fieldset>
        </>
      )}
      {(tab === 1 || tab === 2) && (
        <section className={panel}>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {["PEMEGANG_POLIS", "TERTANGGUNG"]
              .filter((r) => !same || r === "PEMEGANG_POLIS")
              .map((r) => (
                <button
                  key={r}
                  type="button"
                  disabled={busy}
                  onClick={() => setRole(r)}
                  className={role === r ? primary : secondary}
                >
                  {r === "PEMEGANG_POLIS" ? "Pemegang polis" : "Tertanggung"}
                </button>
              ))}
          </div>
          <p className="mb-5 text-sm text-slate-600">
            {person?.full_name}
            {person?.core_client_code && (
              <span className="ml-2 rounded-full bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-800">
                Core · {person.core_client_code}
              </span>
            )}
            {same &&
              " · Merangkap tertanggung. Perubahan berlaku untuk kedua peran."}
          </p>
          {tab === 1 && person && data.editable && (
            <ClientLookup
              key={role + data.version}
              path={path}
              version={data.version}
              role={role}
              person={person}
              same={same}
              busy={busy}
              dirty={stepDirty}
              run={run}
              onApplied={(updated) => {
                setPeople({});
                setData(updated);
                setSaved(
                  "Data Core tersimpan. Periksa identitas dan pekerjaan.",
                );
              }}
            />
          )}
          <fieldset
            id={tab === 1 ? "party-identity" : undefined}
            disabled={disabled}
          >
            {person ? (
              tab === 2 ? (
                <>
                  <h2 className={heading}>Pekerjaan dan penghasilan</h2>
                  <p className="mb-4 text-sm text-slate-600">
                    Data perusahaan wajib untuk karyawan atau pegawai. NPWP
                    opsional.
                  </p>
                  <Fields fields={work} values={values} change={updatePerson} />
                </>
              ) : (
                <>
                  <Fields
                    fields={
                      role === "TERTANGGUNG"
                        ? [
                            [
                              "relation_to_policy_holder",
                              "Hubungan dengan pemegang polis",
                              50,
                            ],
                            ...identity,
                          ]
                        : identity
                    }
                    values={values}
                    change={updatePerson}
                  />
                  <h2 className="mb-4 mt-7 border-t border-slate-100 pt-5 font-bold">
                    Kontak dan alamat
                  </h2>
                  <Fields
                    fields={address}
                    values={values}
                    change={updatePerson}
                  />
                </>
              )
            ) : (
              <p>Data identitas belum tersedia.</p>
            )}
          </fieldset>
        </section>
      )}

      {tab === 3 && (
        <>
          <fieldset disabled={disabled} className={panel}>
            <h2 className={heading}>Rekening pembayaran manfaat</h2>
            <Fields fields={benefit} values={current} change={change} />
          </fieldset>
          <fieldset disabled={disabled} className={panel}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold">Penerima manfaat</h2>
              <span
                className={
                  "rounded-lg px-3 py-1 text-sm font-semibold " +
                  (total > 100
                    ? "bg-red-50 text-red-700"
                    : "bg-teal-50 text-teal-800")
                }
              >
                Total {total}%
              </span>
            </div>
            {!beneficiaries.length && (
              <p className="mb-3 text-sm text-slate-500">
                Belum ada penerima manfaat.
              </p>
            )}
            {beneficiaries.map((b, i) => (
              <div
                key={b.seq_no}
                className="mb-5 border-t border-slate-100 pt-4"
              >
                <div className="mb-3 flex items-center justify-between text-sm font-semibold text-[#1D527D]">
                  Penerima {i + 1}
                  {i >= data.beneficiaries.length && (
                    <button
                      onClick={() =>
                        setRecipients(
                          beneficiaries.filter((_, idx) => idx !== i),
                        )
                      }
                      className="flex items-center gap-1 text-red-600"
                    >
                      <Trash2 size={15} />
                      Hapus
                    </button>
                  )}
                </div>
                <Fields
                  fields={recipient}
                  values={b}
                  required
                  change={(key, value) =>
                    setRecipients(
                      beneficiaries.map((r, idx) =>
                        idx === i ? { ...r, [key]: value } : r,
                      ),
                    )
                  }
                />
              </div>
            ))}
            {data.editable && (
              <button
                className={secondary}
                onClick={() => {
                  setRecipients([
                    ...beneficiaries,
                    {
                      seq_no: String(
                        Math.max(
                          0,
                          ...beneficiaries.map((b) => Number(b.seq_no)),
                        ) + 1,
                      ),
                    },
                  ]);
                  setSaved("");
                }}
              >
                <Plus size={16} />
                Tambah penerima
              </button>
            )}
          </fieldset>
        </>
      )}
      {tab === 4 && (
        <section className={panel}>
          <h2 className="mb-3 font-bold">Dokumen pengajuan</h2>
          <div className="hidden grid-cols-[minmax(0,1fr)_8rem_14rem] gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 md:grid">
            <span>Nama dokumen</span>
            <span>Status</span>
            <span className="text-right">Aksi</span>
          </div>
          <div className="divide-y divide-slate-100">
            {[
              ...docs,
              ...extra.map((file) => ({
                doc_code: file.doc_code,
                doc_name: file.doc_name,
                file,
                allowed_extensions: "",
                max_size_mb: 0,
                required_at_stage: "OPTIONAL",
              })),
            ].map((d) => {
              const extensions = d.allowed_extensions
                .toLowerCase()
                .split(",")
                .map((e) => e.trim())
                .filter(Boolean);
              const file = d.file;

              const action = file ? "Replace" : "Upload";
              return (
                <div
                  key={d.doc_code}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 md:grid-cols-[minmax(0,1fr)_8rem_14rem] md:px-3"
                >
                  <h3 className="break-words text-sm font-medium text-slate-800">
                    {d.doc_name}
                  </h3>
                  <span
                    className={
                      "inline-flex w-fit items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium " +
                      (file
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-slate-100 text-slate-600")
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={
                        "size-1.5 rounded-full " +
                        (file ? "bg-emerald-500" : "bg-slate-400")
                      }
                    />
                    {file ? "Tersedia" : "Belum tersedia"}
                  </span>
                  <div className="col-start-2 row-span-2 row-start-1 flex justify-end gap-2 md:col-start-3 md:row-span-1">
                    {data.editable && !(nb && d.doc_code === "BUKTI_PB") && extensions.length > 0 && (
                      <label
                        title={action + " " + d.doc_name}
                        className={
                          documentAction +
                          (file
                            ? "bg-amber-50 text-amber-800 hover:bg-amber-100"
                            : "bg-sky-50 text-sky-800 hover:bg-sky-100")
                        }
                      >
                        {file ? (
                          <RefreshCw size={16} aria-hidden="true" />
                        ) : (
                          <Upload size={16} aria-hidden="true" />
                        )}
                        <span className="hidden md:inline">{action}</span>
                        <input
                          type="file"
                          disabled={busy}
                          className="sr-only"
                          aria-label={action + " " + d.doc_name}
                          accept={extensions.map((ext) => "." + ext).join(",")}
                          onChange={(e) => {
                            const selected = e.target.files?.[0];
                            e.target.value = "";
                            if (!selected || busy) return;
                            setSaved("");
                            setError("");
                            const ext = selected.name
                              .split(".")
                              .pop()
                              ?.toLowerCase();
                            if (
                              !selected.name.includes(".") ||
                              !ext ||
                              !extensions.includes(ext)
                            ) {
                              setError(
                                "Format " +
                                  d.doc_name +
                                  " harus " +
                                  extensions.join(", ").toUpperCase() +
                                  ".",
                              );
                              return;
                            }
                            if (
                              !selected.size ||
                              selected.size >
                                Number(d.max_size_mb) * 1024 * 1024
                            ) {
                              setError(
                                d.doc_name +
                                  " tidak boleh kosong dan maksimal " +
                                  d.max_size_mb +
                                  " MB.",
                              );
                              return;
                            }
                            if (!file) {
                              upload(d.doc_code, selected, false);
                              return;
                            }
                            setPendingFile({
                              code: d.doc_code,
                              name: d.doc_name,
                              file: selected,
                            });
                            replaceDialog.current?.showModal();
                          }}
                        />
                      </label>
                    )}
                    {file && (
                      <button
                        type="button"
                        disabled={busy}
                        title={"Download " + d.doc_name}
                        aria-label={"Download " + d.doc_name}
                        className={
                          documentAction +
                          "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }
                        onClick={() => download(d.doc_code, file.file_ext)}
                      >
                        <Download size={16} aria-hidden="true" />
                        <span className="hidden md:inline">Download</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <dialog
            ref={replaceDialog}
            aria-labelledby="replace-title"
            onClose={() => setPendingFile(null)}
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 shadow-xl backdrop:bg-slate-900/50"
          >
            <h2 id="replace-title" className={heading}>
              Ganti Dokumen?
            </h2>
            <p className="text-sm">
              Dokumen <strong>{pendingFile?.name}</strong> yang lama akan
              digantikan dengan file baru.
            </p>
            <p className="mt-3 break-all rounded-xl bg-slate-50 p-3 text-sm">
              File baru <strong>{pendingFile?.file.name}</strong>
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                className={secondary}
                onClick={() => replaceDialog.current?.close()}
              >
                Batal
              </button>
              <button
                className={primary}
                disabled={busy || !pendingFile}
                onClick={() => {
                  if (!pendingFile) return;
                  replaceDialog.current?.close();
                  upload(pendingFile.code, pendingFile.file, true);
                }}
              >
                Ya, Ganti
              </button>
            </div>
          </dialog>
        </section>
      )}
      {tab === 5 && (
        <section className={panel}>
          <h2 className={heading}>Pemeriksaan akhir</h2>
          <div className="mb-6 divide-y divide-slate-100">
            {issues.map((list, i) => (
              <button
                key={i}
                onClick={() => navigate(i)}
                className="block w-full py-3 text-left text-sm"
              >
                <span className="flex justify-between font-semibold">
                  {tabs[i].name}
                  <span
                    className={list.length ? "text-amber-700" : "text-teal-700"}
                  >
                    {list.length ? "Belum lengkap" : "Lengkap"}
                  </span>
                </span>
                {list.map((item) => (
                  <span
                    key={item}
                    className="mt-1 block text-xs text-slate-600"
                  >
                    {item}
                  </span>
                ))}
              </button>
            ))}
          </div>
          {data.editable && (
            <label className="mb-6 block text-sm font-semibold">
              Catatan PFA{" "}
              <span className="float-right text-xs text-slate-500">
                {note.length}/500
              </span>
              <textarea
                disabled={busy}
                className={input}
                rows={3}
                maxLength={500}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setSaved("");
                }}
                placeholder={returned ? "Catatan hasil perbaikan" : "Catatan untuk Marketing Support, disimpan saat Submit"}
              />
            </label>
          )}
          {data.editable && (
            <div className="mb-6 flex justify-end border-b border-slate-200 pb-6">
              {data.editable && tab === 5 && (
                <button
                  disabled={busy || draftOnly}
                  className={primary}
                  onClick={() => {
                    setAttempted(true);
                    if (issues.some((list) => list.length)) {
                      setError("Lengkapi bagian yang ditandai sebelum submit.");
                      return;
                    }
                    submitDialog.current?.showModal();
                  }}
                >
                  <Send size={16} />
                  {submitText}
                </button>
              )}
            </div>
          )}
          <h2 className={heading}>Riwayat pengajuan</h2>
          {data.history.map((log) => (
            <div
              key={log.log_id}
              className="border-l-2 border-teal-200 pb-5 pl-4"
            >
              <p className="text-sm font-semibold">
                {log.action_role} ·{" "}
                {activities[log.action_code ?? ""] ??
                  statuses[log.to_status] ??
                  log.to_status}
              </p>
              <p className="mb-1 text-xs text-slate-500">
                {log.action_by && log.action_by + " · "}
                {dateText(log.action_at)} · {log.action_at?.slice(11, 16)}
              </p>
              {!!log.changed_fields?.length && (
                <p className="mb-1 text-xs text-slate-600">
                  Perubahan:{" "}
                  {log.changed_fields.map((k) => labels[k] ?? k).join(", ")}
                </p>
              )}
              <p className="whitespace-pre-wrap break-words text-sm text-slate-700">
                {log.remarks}
              </p>
            </div>
          ))}
        </section>
      )}

      <dialog
        ref={submitDialog}
        className="m-auto max-w-sm rounded-2xl p-6 shadow-xl backdrop:bg-slate-900/50"
      >
        <h2 className={heading}>{submitText}?</h2>
        <p className="text-sm">
          Pengajuan {s.submission_no} akan dikirim {returned
            ? "kembali ke " + (s.return_name || s.return_by) + " (" + s.return_source + ")."
            : "ke Marketing Support untuk verifikasi pembayaran."}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className={secondary}
            onClick={() => submitDialog.current?.close()}
          >
            Batal
          </button>
          <button
            className={primary}
            onClick={() => {
              submitDialog.current?.close();
              save(true);
            }}
          >
            Ya, {submitText}
          </button>
        </div>
      </dialog>
      <footer className="sticky bottom-0 z-10 rounded-t-2xl border border-slate-200 bg-white p-3 shadow-sm sm:rounded-2xl">
        {error && (
          <p
            role="alert"
            className="mb-2 rounded-xl bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="status"
            className="flex items-center gap-1 text-xs text-slate-600"
          >
            {busy ? (
              "Memproses…"
            ) : !data.editable ? (
              "Hanya baca"
            ) : stepDirty || (tab === 5 && note.trim()) ? (
              "Perubahan belum disimpan"
            ) : pendingFile ? (
              "File belum diunggah"
            ) : saved ? (
              <>
                <CheckCircle2 size={16} className="text-teal-600" />
                {saved}
              </>
            ) : (
              "Bagian " + (tab + 1) + " dari " + tabs.length
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {tab > 0 && (
              <button className={secondary} onClick={() => navigate(tab - 1)}>
                Kembali
              </button>
            )}
            {data.editable && tab < 4 && (
              <button
                className={primary}
                disabled={busy || !stepDirty}
                onClick={() => save()}
              >
                <Save size={16} />
                Simpan {tabs[tab].name}
              </button>
            )}
            {tab < tabs.length - 1 && (
              <button className={secondary} onClick={() => navigate(tab + 1)}>
                Lanjut <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
