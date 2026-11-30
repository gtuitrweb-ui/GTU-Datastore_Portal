import { portalHead } from "@/lib/head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Download, FileText, Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, StatusBadge, Loading, Empty } from "@/components/portal/ui";
import { PUB_SELECT } from "@/lib/data";
import { STATUS_LABEL, TYPE_LABEL } from "@/lib/constants";
import { ACTION_LABEL, REMARKS_REQUIRED, allowedActions, type WorkflowAction } from "@/lib/workflow";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/publications/$id")({
  head: () => portalHead("Publication Details", "Publication Details for the Gujarat Technological University publication management portal."),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const me = useMe();
  const qc = useQueryClient();
  const [remarks, setRemarks] = useState("");
  const [busy, setBusy] = useState(false);
  const q = useQuery({
    queryKey: ["publication", id],
    queryFn: async () => {
      const [p, docs, hist] = await Promise.all([
        supabase.from("publications").select(PUB_SELECT).eq("id", id).maybeSingle(),
        supabase.from("publication_documents").select("*").eq("publication_id", id).order("created_at"),
        supabase.from("publication_history").select("*").eq("publication_id", id).order("created_at", { ascending: false }),
      ]);
      return { pub: p.data, docs: docs.data ?? [], history: hist.data ?? [] };
    },
  });
  if (q.isLoading) return <Loading />;
  const pub = q.data?.pub;
  if (!pub) return <Empty>This publication does not exist or you don't have access to it.</Empty>;

  const isOwner = pub.faculty_id === me.id;
  const actions = allowedActions(me.role, pub.status, isOwner);
  const editable = isOwner && (pub.status === "draft" || pub.status === "correction_required" || pub.status === "rejected");

  async function act(a: WorkflowAction) {
    if (REMARKS_REQUIRED.includes(a) && !remarks.trim()) { toast.error("Please add remarks for this action."); return; }
    setBusy(true);
    const { error } = await supabase.rpc("transition_publication", { _pub: id, _action: a, ...(remarks.trim() ? { _remarks: remarks.trim() } : {}) });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`${ACTION_LABEL[a]} — done.`);
    setRemarks("");
    qc.invalidateQueries({ queryKey: ["publication", id] });
    qc.invalidateQueries({ queryKey: ["publications"] });
  }
  async function download(path: string) {
    const { data, error } = await supabase.storage.from("publication-proofs").createSignedUrl(path, 120);
    if (error || !data) { toast.error("Could not open the file."); return; }
    window.open(data.signedUrl, "_blank", "noopener");
  }

  const rows: [string, string | null | undefined][] = [
    ["Type", TYPE_LABEL[pub.pub_type]], ["Authors", pub.authors], ["Faculty", pub.profiles?.full_name], ["Department", pub.profiles?.department],
    ["Institute", pub.institutes?.name], ["Journal / Venue", pub.venue], ["Publisher", pub.publisher], ["Volume / Issue", pub.volume_issue],
    ["Pages", pub.pages], ["ISBN / ISSN", pub.isbn_issn], ["DOI", pub.doi], ["Link", pub.url], ["Publication date", pub.pub_date],
    ["Academic year", pub.academic_years?.label], ["Indexing", pub.indexing.join(", ")], ["Quartile", pub.quartile],
  ];
  const latestRemark = q.data?.history.find((h) => h.remarks);

  return (
    <div className="space-y-6">
      <PageHeader title={pub.title} actions={<>
        <StatusBadge status={pub.status} />
        {editable && <Button asChild variant="outline" size="sm"><Link to="/app/faculty/edit/$id" params={{ id }}><Pencil /> Edit</Link></Button>}
      </>} />
      {latestRemark && (pub.status === "correction_required" || pub.status === "rejected") && (
        <div className="rounded-lg border border-warning bg-warning/10 p-4 text-sm">
          <p className="font-semibold">Remarks from {latestRemark.actor_role}</p>
          <p className="mt-1">{latestRemark.remarks}</p>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <dl className="grid gap-x-6 gap-y-3 rounded-lg border bg-card p-5 sm:grid-cols-2">
            {rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="min-w-0"><dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt><dd className="break-words text-sm">{v}</dd></div>
            ))}
          </dl>
          <section className="rounded-lg border bg-card p-5">
            <h2 className="mb-3 text-base font-semibold">Supporting documents</h2>
            {(q.data?.docs ?? []).length === 0 ? <p className="text-sm text-muted-foreground">No documents uploaded.</p> : (
              <ul className="space-y-2">{(q.data?.docs ?? []).map((d) => (
                <li key={d.id} className="flex items-center gap-2 text-sm">
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" /><span className="min-w-0 truncate">{d.file_name}</span>
                  <Button variant="ghost" size="sm" className="ml-auto" onClick={() => download(d.file_path)}><Download /> Open</Button>
                </li>))}
              </ul>
            )}
          </section>
        </div>
        <div className="space-y-6">
          {actions.length > 0 && (
            <section className="rounded-lg border-2 border-primary/30 bg-card p-5">
              <h2 className="mb-3 text-base font-semibold">Your action</h2>
              {actions.some((a) => REMARKS_REQUIRED.includes(a)) && (
                <Textarea placeholder="Remarks (required to return, reject or request correction)" value={remarks} onChange={(e) => setRemarks(e.target.value)} className="mb-3" />
              )}
              <div className="flex flex-col gap-2">
                {actions.map((a) => (
                  <Button key={a} disabled={busy} variant={a === "reject" ? "destructive" : a === "approve" || a === "recommend" || a === "submit" ? "default" : "outline"} onClick={() => act(a)}>
                    {ACTION_LABEL[a]}
                  </Button>
                ))}
              </div>
            </section>
          )}
          <section className="rounded-lg border bg-card p-5">
            <h2 className="mb-3 text-base font-semibold">History</h2>
            {(q.data?.history ?? []).length === 0 ? <p className="text-sm text-muted-foreground">No actions yet.</p> : (
              <ol className="relative space-y-4 border-l pl-4">
                {(q.data?.history ?? []).map((h) => (
                  <li key={h.id} className="text-sm">
                    <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-card bg-primary" />
                    <p className="font-medium">{STATUS_LABEL[h.to_status]}</p>
                    <p className="text-xs text-muted-foreground">{h.actor_name ?? "System"} · {h.actor_role} · {new Date(h.created_at).toLocaleString()}</p>
                    {h.remarks && <p className="mt-1 rounded bg-muted p-2 text-xs">{h.remarks}</p>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
