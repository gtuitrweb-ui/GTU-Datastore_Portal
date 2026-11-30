import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { Analytics } from "@/components/portal/Analytics";
import { fetchPublications, pubKey } from "@/lib/data";

export const Route = createFileRoute("/app/iqac/analytics")({
  head: () => portalHead("GTU Research Analytics", "GTU Research Analytics for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const f = { excludeDraft: true };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Research Analytics" description="Counts use IQAC-approved records." />
      {q.data ? <Analytics rows={q.data} byInstitute byFaculty /> : <Loading />}
    </div>
  );
}
