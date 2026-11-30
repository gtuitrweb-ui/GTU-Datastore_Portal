import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PublicationTable } from "@/components/portal/PublicationTable";
import { fetchPublications, pubKey } from "@/lib/data";

export const Route = createFileRoute("/app/iqac/publications")({
  head: () => portalHead("All GTU Publications", "All GTU Publications for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const f = { excludeDraft: true };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="All Publications" description="Every submitted record across GTU schools and institutes." />
      {q.data ? <PublicationTable rows={q.data} showInstitute /> : <Loading />}
    </div>
  );
}
