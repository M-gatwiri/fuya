import { Suspense } from "react";
import { ClientDetails } from "@/components/clients/client-details";

export default function ClientPage({ params }: PageProps<"/clients/[id]">) {
  return (
    <Suspense fallback={<p role="status">Loading client…</p>}>
      <ClientDetails params={params} />
    </Suspense>
  );
}
