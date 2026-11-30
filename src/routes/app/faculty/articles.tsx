import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PublicationTable } from "@/components/portal/PublicationTable";
import { fetchPublications, pubKey, type PubFilter } from "@/lib/data";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/faculty/articles")({
  head: () => portalHead("Research Articles", "Research Articles for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const me = useMe();
  const f: PubFilter = { facultyId: me.id, types: ["research_article"] };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Research Articles" description="Your journal articles." />
      {q.data ? <PublicationTable rows={q.data} showFaculty={false} /> : <Loading />}
    </div>
  );
}
