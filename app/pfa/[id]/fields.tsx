import type { Submission } from "../shared";

export type Values = Record<string, string>;
export type Person = Values & {
  full_name: string;
  is_same_as_policy_holder: string;
};
export type Recipient = Values & { seq_no: string };
type FileInfo = {
  doc_code: string;
  doc_name: string;
  file_name: string;
  uploaded_role: string;
  file_ext: string;
  uploaded_by: string;
  uploader_name: string | null;
  uploaded_at: string | null;
  file_size_kb: string;
};
export type Detail = {
  products: {
    product_code: string;
    product_name: string;
    currency_code: string;
    min_premi: string;
    coverage_percent: number;
    max_coverage: string | number;
    tenor_code: string;
    tenor_name: string;
    default_garansi_rate: string | null;
  }[];
  submission: Submission & Values;
  parties: Record<string, Person>;
  version: string;
  editable: boolean;
  history: {
    log_id: string;
    action_code: string | null;
    action_by: string | null;
    changed_fields: string[] | null;
    remarks: string | null;
    action_role: string;
    action_at: string;
    to_status: string;
  }[];
  documents: FileInfo[];
  types: {
    doc_code: string;
    doc_name: string;
    required_at_stage: string;
    allowed_extensions: string;
    max_size_mb: number;
  }[];
  beneficiaries: Recipient[];
};

type Field = [string, string, number?, (string | string[])?];
const gender: Field = ["gender", "Jenis kelamin", 10, ["PRIA", "WANITA"]];
const birth: Field = ["birth_date", "Tanggal lahir", 10, "date"];
export const identity: Field[] = [
  ["identity_type", "Jenis identitas", 30, ["KTP", "Paspor", "Akta Kelahiran"]],
  ["identity_no", "Nomor identitas", 50],
  gender,
  ["birth_place", "Tempat lahir", 100],
  birth,
  ["mother_maiden_name", "Nama ibu kandung", 150],
  [
    "marital_status",
    "Status perkawinan",
    30,
    ["Menikah", "Belum Kawin", "Janda/Duda"],
  ],
  [
    "religion",
    "Agama",
    30,
    ["Islam", "Kristen", "Katolik", "Budha", "Hindu", "Konghucu"],
  ],
  ["nationality", "Kewarganegaraan", 10, ["WNI", "WNA"]],
  ["nationality_country", "Sebutkan negara kewarganegaraan", 50],
];
export const address: Field[] = [
  ["mobile_phone", "Nomor ponsel", 25, "tel"],
  ["email", "Email", 100, "email"],
  ["home_phone", "Telepon rumah", 25, "tel"],
  ["address_street", "Alamat", 255],
  ["address_rt", "RT", 10],
  ["address_rw", "RW", 10],
  ["address_kelurahan", "Kelurahan", 100],
  ["address_kecamatan", "Kecamatan", 100],
  ["address_city", "Kota / Kabupaten", 100],
  ["address_province", "Provinsi", 100],
  ["address_postal_code", "Kode pos", 10],
];
export const work: Field[] = [
  [
    "occupation_type",
    "Pekerjaan",
    50,
    [
      "Karyawan Swasta",
      "Ibu Rumah Tangga",
      "PNS",
      "Pelajar/Mahasiswa",
      "TNI/Polri",
      "Pensiunan",
      "Pegawai BUMN/BUMD",
      "Wiraswasta/Pengusaha",
      "Pejabat Pemerintah/DPR/DPRD",
      "Lainnya",
    ],
  ],
  ["occupation_other_desc", "Sebutkan pekerjaan", 100],
  ["company_name", "Nama perusahaan", 150],
  ["business_field", "Bidang usaha", 150],
  ["job_title", "Jabatan", 100],
  ["company_address", "Alamat perusahaan", 255],
  ["npwp_no", "NPWP", 50],
  ["premium_payer_type", "Pembayar premi", 50],
  ["fixed_income_source", "Sumber penghasilan", 50],
  ["fixed_income_range", "Rentang penghasilan", 50],
];
export function applicable(fields: Field[], values: Values) {
  return fields.filter(([key]) => {
    if (key === "nationality_country") return values.nationality === "WNA";
    if (key === "occupation_other_desc")
      return values.occupation_type === "Lainnya";
    return true;
  });
}
export const benefit: Field[] = [
  ["benefit_bank_name", "Nama bank", 100],
  ["benefit_account_no", "Nomor rekening", 50],
  ["benefit_account_holder", "Nama pemilik rekening", 150],
];
export const policy: Field[] = [
  ["cashback_type", "Kategori cashback", 2, ["NB", "KY"]],
  [
    "tujuan_asuransi",
    "Tujuan asuransi",
    100,
    ["Proteksi", "Proteksi dan Investasi"],
  ],
  ["signed_city", "Kota penandatanganan", 100],
  ["signed_date", "Tanggal penandatanganan", 10, "date"],
];
export const recipient: Field[] = [
  ["full_name", "Nama lengkap", 150],
  ["identity_type", "Jenis identitas", 30, ["KTP", "Paspor"]],
  ["identity_no", "NIK individu 16 digit", 50],
  ["relation_type", "Hubungan", 50],
  gender,
  birth,
  ["benefit_percentage", "Persentase manfaat (%)", 6, "number"],
];
export const panel =
  "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6";
export const input =
  "mt-1.5 w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:bg-slate-50";
export function Fields({
  fields,
  values,
  change,
  required = false,
}: {
  fields: Field[];
  values: Values;
  change: (key: string, value: string) => void;
  required?: boolean;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {applicable(fields, values).map(([key, label, max, kind]) => {
        const props = {
          className: input,
          value:
            kind === "date"
              ? String(values[key] ?? "").slice(0, 10)
              : (values[key] ?? ""),
          required,
          onChange: (
            e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
          ) => change(key, e.target.value),
        };
        return (
          <label
            className="min-w-0 text-sm font-medium text-slate-700"
            key={key}
          >
            {label}
            {Array.isArray(kind) ? (
              <select {...props}>
                <option value="">Pilih</option>
                {props.value && !kind.includes(props.value) && (
                  <option disabled value={props.value}>
                    {props.value}
                  </option>
                )}
                {kind.map((v) => (
                  <option key={v} value={v}>
                    {key === "cashback_type" ? (v === "NB" ? "NB – Nasabah reguler" : "KY – Karyawan") : v === "KTP" && fields === recipient ? "NIK (KTP / anggota KK)" : v === "WNA"
                      ? "WNA, sebutkan"
                      : v === "Lainnya"
                        ? "Lainnya..."
                        : v}
                  </option>
                ))}
              </select>
            ) : (
              <input
                {...props}
                type={kind ?? "text"}
                maxLength={max}
                step={kind === "number" ? "0.01" : undefined}
                min={
                  kind === "number"
                    ? key === "benefit_percentage"
                      ? 0.01
                      : 0
                    : undefined
                }
                max={key === "benefit_percentage" ? 100 : undefined}
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
