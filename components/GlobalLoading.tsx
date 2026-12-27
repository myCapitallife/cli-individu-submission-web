"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { connectLoading, navigationCommitted, navigationStarted, restoreDocument } from "@/lib/loading";
import styles from "./GlobalLoading.module.css";

function Indicator() {
  return (
    <div className={styles.panel} role="status" aria-live="polite">
      <span className={styles.mark} aria-hidden="true">CL<i>X</i></span>
      <span>Sedang memproses…</span>
    </div>
  );
}

export function LoadingFallback() {
  return <div className={styles.fallback}><Indicator /></div>;
}

export function RouteCommit() {
  const path = usePathname();
  const search = useSearchParams().toString();
  useLayoutEffect(() => navigationCommitted(path, search), [path, search]);
  return null;
}

export default function GlobalLoading() {
  const modal = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = modal.current!;
    const disconnect = connectLoading((busy) => {
      if (busy && !dialog.open) dialog.showModal();
      if (!busy && dialog.open) dialog.close();
    });
    const navigate = (event: Event) => navigationStarted((event as CustomEvent<string>).detail);
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) restoreDocument();
    };
    window.addEventListener("portal:navigate", navigate);
    window.addEventListener("pageshow", restore);
    return () => {
      disconnect();
      dialog.close();
      window.removeEventListener("portal:navigate", navigate);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  return (
    <dialog ref={modal} aria-label="Sedang memproses" className={styles.modal}
      onCancel={(event) => event.preventDefault()}>
      <Indicator />
    </dialog>
  );
}
