import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PublicationTable } from "@/components/portal/PublicationTable";
import { fetchPublications, pubKey, type PubFilter } from "@/lib/data";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/principal/approved")({
  head: () => portalHead("Approved Publications", "Approved Publications for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const me = useMe();
  const f: PubFilter = { instituteId: me.institute_id ?? "", excludeDraft: true, statuses: ["approved"] };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Approved Publications" description="Records verified and approved by IQAC." />
      {q.data ? <PublicationTable rows={q.data} /> : <Loading />}
    </div>
  );
}
