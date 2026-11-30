import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { Reports } from "@/components/portal/Reports";
import { fetchPublications, pubKey } from "@/lib/data";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/principal/reports")({
  head: () => portalHead("Institute Reports", "Institute Reports for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const me = useMe();
  const f = { instituteId: me.institute_id ?? "", excludeDraft: true };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Reports & Export" description="Download institute-level reports." />
      {q.data ? <Reports rows={q.data} scope={me.institute_name ?? "Institute"} /> : <Loading />}
    </div>
  );
}
