import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PublicationTable } from "@/components/portal/PublicationTable";
import { fetchPublications, pubKey, type PubFilter } from "@/lib/data";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/principal/review")({
  head: () => portalHead("Principal Review", "Principal Review for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const me = useMe();
  const f: PubFilter = { instituteId: me.institute_id ?? "", excludeDraft: true, statuses: ["submitted", "under_principal_review"] };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Principal Review" description="Open a record to recommend it to IQAC or return it for correction." />
      {q.data ? <PublicationTable rows={q.data} /> : <Loading />}
    </div>
  );
}
