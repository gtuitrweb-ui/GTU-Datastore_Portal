import { portalHead } from "@/lib/head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, StatCard, Loading } from "@/components/portal/ui";
import { PublicationTable } from "@/components/portal/PublicationTable";
import { fetchPublications, pubKey } from "@/lib/data";
import { summarize } from "@/lib/stats";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/faculty/")({
  head: () => portalHead("Faculty Dashboard", "Faculty Dashboard for the Gujarat Technological University publication management portal."), component: Dash });

function Dash() {
  const me = useMe();
  const f = { facultyId: me.id };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  if (!q.data) return <Loading />;
  const s = summarize(q.data);
  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${me.full_name}`} description="Your approved publication record and submission progress."
        actions={<Button asChild><Link to="/app/faculty/new"><FilePlus2 /> Add Publication</Link></Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="My Total Publications" value={s.total} tone="primary" hint="IQAC-approved" />
        <StatCard label="Research Articles" value={s.articles} />
        <StatCard label="Books" value={s.books} />
        <StatCard label="Book Chapters" value={s.chapters} />
        <StatCard label="Conference Proceedings" value={s.proceedings} />
        <StatCard label="Pending Submissions" value={s.pending} tone="warning" />
        <StatCard label="Approved" value={s.approved} tone="success" />
        <StatCard label="Rejected" value={s.rejected} tone="danger" />
      </div>
      <h2 className="text-lg font-semibold">Recent activity</h2>
      <PublicationTable rows={q.data.slice(0, 8)} showFaculty={false} filters={false} />
    </div>
  );
}
