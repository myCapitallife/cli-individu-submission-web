import { LoadingFallback } from "@/components/GlobalLoading";
import { Suspense } from "react";
import PfaDetailClient from "./PfaDetailClient";

export const instant = false;

export default function PfaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <PfaDetailClient key={id} id={id} />;
}
