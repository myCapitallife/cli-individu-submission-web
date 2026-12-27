"use client";

import { useEffect, useState } from "react";

export type HistoryPage<T> = {
  data: T[];
  total: number;
  current_page: number;
  last_page: number;
};

export function useHistoryFilter() {
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const timer = setTimeout(() => setTerm(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);
  return { query, term, page, setPage, setQuery(value: string) {
    setQuery(value);
    setPage(1);
  }};
}

export function HistoryHint() {
  return (
    <p className="text-xs leading-5 text-slate-600">
      Riwayat 14 hari terakhir. Masukkan nomor SPAJ atau polis lengkap untuk mencari di seluruh periode.
    </p>
  );
}

export function HistoryPages({ result, go }: {
  result: HistoryPage<unknown>;
  go: (page: number) => void;
}) {
  const { current_page: page, last_page: last } = result;
  if (last <= 1 && page === 1) return null;
  const style = "rounded-xl border border-sky-100 bg-white px-3 py-2.5 font-semibold text-sky-900 disabled:opacity-40";
  return (
    <nav aria-label="Halaman riwayat" className="my-4 flex items-center justify-center gap-3 text-xs text-slate-600">
      <button className={style} disabled={page <= 1} onClick={() => go(Math.min(last,page - 1))}>Sebelumnya</button>
      <span aria-live="polite">{page} / {last}</span>
      <button className={style} disabled={page >= last} onClick={() => go(page + 1)}>Berikutnya</button>
    </nav>
  );
}
