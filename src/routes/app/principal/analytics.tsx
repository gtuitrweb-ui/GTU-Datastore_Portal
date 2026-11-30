import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { Analytics } from "@/components/portal/Analytics";
import { fetchPublications, pubKey } from "@/lib/data";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/principal/analytics")({
  head: () => portalHead("Institute Research Analytics", "Institute Research Analytics for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const me = useMe();
  const f = { instituteId: me.institute_id ?? "", excludeDraft: true };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Research Analytics" description="Institute and faculty-wise output. Counts use IQAC-approved records." />
      {q.data ? <Analytics rows={q.data} byFaculty /> : <Loading />}
    </div>
  );
}
