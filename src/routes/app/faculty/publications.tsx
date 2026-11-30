import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Reports } from "@/components/portal/Reports";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PublicationTable } from "@/components/portal/PublicationTable";
import { fetchPublications, pubKey, type PubFilter } from "@/lib/data";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/faculty/publications")({
  head: () => portalHead("My Publications", "My Publications for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const me = useMe();
  const f: PubFilter = { facultyId: me.id };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="My Publications" description="All your records, including drafts." />
      {q.data ? <div className="space-y-8"><PublicationTable rows={q.data} showFaculty={false} /><section><h2 className="mb-4 text-lg font-semibold">My publication report</h2><Reports rows={q.data} scope={me.full_name} /></section></div> : <Loading />}
    </div>
  );
}
