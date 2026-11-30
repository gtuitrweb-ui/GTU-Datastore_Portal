import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, StatCard, Loading } from "@/components/portal/ui";
import { Analytics } from "@/components/portal/Analytics";
import { fetchPublications, pubKey } from "@/lib/data";
import { summarize } from "@/lib/stats";

export const Route = createFileRoute("/app/iqac/")({
  head: () => portalHead("IQAC Dashboard", "IQAC Dashboard for the Gujarat Technological University publication management portal."), component: Dash });

function Dash() {
  const f = { excludeDraft: true };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  if (!q.data) return <Loading />;
  const s = summarize(q.data);
  return (
    <div className="space-y-6">
      <PageHeader title="GTU Research Output" description="University-wide publication statistics. Official counts include IQAC-approved records only." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total Publications" value={s.total} tone="primary" hint="IQAC-approved" />
        <StatCard label="Research Articles" value={s.articles} />
        <StatCard label="Books" value={s.books} />
        <StatCard label="Book Chapters" value={s.chapters} />
        <StatCard label="Conference Proceedings" value={s.proceedings} />
        <StatCard label="Faculty Contributors" value={s.contributors} />
        <StatCard label="Pending" value={s.pending} tone="warning" />
        <StatCard label="Rejected" value={s.rejected} tone="danger" />
      </div>
      <Analytics rows={q.data} byInstitute />
    </div>
  );
}
