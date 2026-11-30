import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PublicationTable } from "@/components/portal/PublicationTable";
import { fetchPublications, pubKey, type PubFilter } from "@/lib/data";

export const Route = createFileRoute("/app/iqac/verification")({
  head: () => portalHead("IQAC Verification & Approval", "IQAC Verification & Approval for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const f: PubFilter = { statuses: ["recommended_to_iqac", "under_iqac_verification"] };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Verification & Approval" description="Records recommended by principals. Open one to approve, reject or request correction." />
      {q.data ? <PublicationTable rows={q.data} showInstitute /> : <Loading />}
    </div>
  );
}
