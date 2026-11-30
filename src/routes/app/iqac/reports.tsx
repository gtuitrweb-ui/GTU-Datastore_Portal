import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { Reports } from "@/components/portal/Reports";
import { fetchInstitutes, fetchPublications, pubKey } from "@/lib/data";

export const Route = createFileRoute("/app/iqac/reports")({
  head: () => portalHead("Consolidated GTU Reports", "Consolidated GTU Reports for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const f = { excludeDraft: true };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  const inst = useQuery({ queryKey: ["institutes"], queryFn: fetchInstitutes });
  return (
    <div>
      <PageHeader title="Reports & Export" description="Consolidated GTU reports in Excel, CSV or PDF." />
      {q.data && inst.data ? <Reports rows={q.data} scope="GTU consolidated" institutes={inst.data} /> : <Loading />}
    </div>
  );
}
