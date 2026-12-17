"use client";
import { useSearchParams } from "next/navigation";
import SpajForm from "@/components/SpajForm";
export default function TambahSpajPage() {
  const from = useSearchParams().get("from");
  return <SpajForm key={from} from={from} />;
}
