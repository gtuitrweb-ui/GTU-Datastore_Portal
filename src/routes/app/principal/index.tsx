import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, StatCard, Loading } from "@/components/portal/ui";
import { PublicationTable } from "@/components/portal/PublicationTable";
import { fetchPeople, fetchPublications, pubKey } from "@/lib/data";
import { summarize } from "@/lib/stats";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/principal/")({
  head: () => portalHead("Principal Dashboard", "Principal Dashboard for the Gujarat Technological University publication management portal."), component: Dash });

function Dash() {
  const me = useMe();
  const f = { instituteId: me.institute_id ?? "", excludeDraft: true };
  const q = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  const people = useQuery({ queryKey: ["people", me.institute_id], queryFn: () => fetchPeople(me.institute_id ?? "") });
  if (!q.data) return <Loading />;
  const s = summarize(q.data);
  const faculty = people.data?.filter((p) => p.user_roles.some((r) => r.role === "faculty")).length ?? 0;
  const queue = q.data.filter((r) => r.status === "submitted" || r.status === "under_principal_review");
  return (
    <div className="space-y-6">
      <PageHeader title={me.institute_name ?? "Institute dashboard"} description="Institute publication output and submissions awaiting your review." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Total Publications" value={s.total} tone="primary" hint="IQAC-approved" />
        <StatCard label="Research Articles" value={s.articles} />
        <StatCard label="Books" value={s.books} />
        <StatCard label="Book Chapters" value={s.chapters} />
        <StatCard label="Conference Proceedings" value={s.proceedings} />
        <StatCard label="Faculty Members" value={faculty} />
        <StatCard label="Pending Submissions" value={s.pending} tone="warning" />
        <StatCard label="Approved" value={s.approved} tone="success" />
        <StatCard label="Rejected" value={s.rejected} tone="danger" />
        <StatCard label="Awaiting your review" value={queue.length} tone="warning" />
      </div>
      <h2 className="text-lg font-semibold">Awaiting your review</h2>
      <PublicationTable rows={queue} filters={false} />
    </div>
  );
}
