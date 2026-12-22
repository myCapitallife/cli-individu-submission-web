import { useEffect, useState } from "react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { input, type Detail, type Values } from "./fields";

export function initialApplication(data: Detail): Values {
  const s = data.submission;
  const insured = data.parties.TERTANGGUNG;
  return {
    no_spaj: s.no_spaj,
    policyholder: data.parties.PEMEGANG_POLIS?.full_name ?? "",
    same_person: Number(insured?.is_same_as_policy_holder) === 1 ? "1" : "0",
    insured: insured?.full_name ?? "",
    birth_date: insured?.birth_date?.slice(0, 10) ?? "",
    submission_date: s.submission_date?.slice(0, 10) ?? "",
    product_code: s.product_code,
    tenor_code: s.tenor_code,
    premi: String(s.premi).replace(/\.0+$/, ""),
    nomor_slip_pb: s.nomor_slip_pb ?? "",
  };
}

export function ApplicationFields({
  data,
  values: v,
  change,
  disabled,
}: {
  data: Detail;
  values: Values;
  change: (patch: Values) => void;
  disabled: boolean;
}) {
  const locked = data.submission.return_source === "NBUW";
  const products = Array.from(
    new Map(data.products.map((p) => [p.product_code, p])).values(),
  );
  const tenors = data.products.filter((p) => p.product_code === v.product_code);
  const product = tenors[0];
  const tenor = tenors.find((t) => t.tenor_code === v.tenor_code);
  const same = v.same_person === "1";
  const currency = product?.currency_code ?? data.submission.mata_uang;
  const samePlan =
    v.product_code === data.submission.product_code &&
    v.tenor_code === data.submission.tenor_code;
  const unchanged =
    samePlan &&
    v.premi === String(data.submission.premi).replace(/\.0+$/, "") &&
    v.submission_date === data.submission.submission_date?.slice(0, 10);
  const body = unchanged || disabled || !tenor || !v.submission_date || !v.premi
    ? null
    : JSON.stringify({
        product_code: v.product_code,
        tenor_code: v.tenor_code,
        submission_date: v.submission_date,
        premi: v.premi,
      });
  const path = "/api/pfa/" + encodeURIComponent(data.submission.submission_no) + "/rate";
  const [quote, setQuote] = useState<{ key: string; value: string } | null>(null);
  useEffect(() => {
    if (!body) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiClient<{ rate: string | number }>(path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body,
        });
        if (!controller.signal.aborted)
          setQuote({ key: path + body, value: String(result.rate) });
      } catch (error) {
        if (!controller.signal.aborted)
          setQuote({ key: path + body, value: error instanceof ApiError ? error.message : "Gagal membaca suku bunga." });
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [body, path]);
  const rate = unchanged
    ? data.submission.tingkat_garansi_investasi
    : !body ? null : quote?.key === path + body ? quote.value : "Memeriksa…";
  const amount =
    samePlan && Number(v.premi) === Number(data.submission.premi)
      ? Number(data.submission.uang_pertanggungan)
      : tenor
        ? Math.min(
            (Number(v.premi) * Number(tenor.coverage_percent)) / 100,
            Number(tenor.max_coverage),
          )
        : null;
  const label = "block min-w-0 text-sm font-medium text-slate-700";
  function field(key: string, title: string, max: number, type = "text") {
    return (
      <label className={label}>
        {title}
        <input
          required
          className={input}
          type={type}
          maxLength={max}
          disabled={locked && key === "nomor_slip_pb"}
          value={v[key]}
          onChange={(e) => change({ [key]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <fieldset
      disabled={disabled}
      className="mb-5 grid gap-4 border-b border-slate-100 pb-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {field("no_spaj", "Nomor SPAJ", 50)}
      {field("submission_date", "Tanggal masuk", 10, "date")}
      {field("nomor_slip_pb", "Nomor slip PB", 100)}
      {field("policyholder", "Nama pemegang polis", 150)}
      <div>
        {same ? (
          <label className={label}>
            Nama tertanggung
            <input className={input} disabled value={v.policyholder} />
          </label>
        ) : (
          field("insured", "Nama tertanggung", 150)
        )}
        <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={same}
            onChange={(e) =>
              change({
                same_person: e.target.checked ? "1" : "0",
                insured:
                  e.target.checked ||
                  Number(data.parties.TERTANGGUNG.is_same_as_policy_holder) ===
                    1
                    ? ""
                    : data.parties.TERTANGGUNG.full_name,
                birth_date: e.target.checked
                  ? (data.parties.PEMEGANG_POLIS.birth_date?.slice(0, 10) ?? "")
                  : Number(
                        data.parties.TERTANGGUNG.is_same_as_policy_holder,
                      ) === 1
                    ? ""
                    : (data.parties.TERTANGGUNG.birth_date?.slice(0, 10) ?? ""),
              })
            }
          />
          Pemegang polis merangkap tertanggung
        </label>
      </div>
      {field("birth_date", "Tanggal lahir tertanggung", 10, "date")}
      <label className={label}>
        Mata uang dan produk
        <select
          className={input}
          disabled={locked}
          value={v.product_code}
          onChange={(e) =>
            change({ product_code: e.target.value, tenor_code: "" })
          }
        >
          {!product && (
            <option disabled value={v.product_code}>
              {data.submission.product_name} (tidak aktif)
            </option>
          )}
          {products.map((p) => (
            <option key={p.product_code} value={p.product_code}>
              {p.currency_code} · {p.product_name}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Tenor
        <select
          className={input}
          value={tenor ? v.tenor_code : ""}
          onChange={(e) => change({ tenor_code: e.target.value })}
        >
          <option value="">Pilih tenor</option>
          {tenors.map((t) => (
            <option key={t.tenor_code} value={t.tenor_code}>
              {t.tenor_code} · {t.tenor_name}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Premi ({currency})
        <input
          className={input}
          inputMode="numeric"
          disabled={locked}
          value={v.premi.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
          onChange={(e) =>
            change({ premi: e.target.value.replace(/\D/g, "").slice(0, 16) })
          }
        />
        {product && (
          <span className="mt-1 block text-xs text-slate-500">
            Minimum {currency}{" "}
            {Number(product.min_premi).toLocaleString("id-ID")}
          </span>
        )}
      </label>
      <div className="col-span-full grid gap-3 rounded-xl bg-sky-50 p-3 text-xs text-slate-700 sm:grid-cols-3">
        <div>
          Uang pertanggungan otomatis
          <strong className="block text-sm text-sky-900">
            {v.premi && amount !== null ? currency + " " + amount.toLocaleString("id-ID") : "—"}
          </strong>
        </div>
        <div>
          Mulai pertanggungan
          <strong className="block text-sm">
            {v.submission_date?.split("-").reverse().join("/") || "—"}
          </strong>
        </div>
        <div>
          Garansi investasi
          <strong className="block text-sm">
            {rate ?? "—"}
          </strong>
        </div>
      </div>
    </fieldset>
  );
}
