import { portalHead } from "@/lib/head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageHeader, Empty, Loading } from "@/components/portal/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/notifications")({
  head: () => portalHead("Notifications", "Notifications for the Gujarat Technological University publication management portal."), component: Notifications });

function Notifications() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["notifications", "list"],
    queryFn: async () => (await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(200)).data ?? [],
  });
  async function markAll() {
    await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);
    qc.invalidateQueries({ queryKey: ["notifications"] });
  }
  async function markOne(id: string) {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["notifications"] });
  }
  return (
    <div>
      <PageHeader title="Notifications" actions={<Button variant="outline" onClick={markAll}>Mark all as read</Button>} />
      {q.isLoading ? <Loading /> : !q.data?.length ? <Empty>You're all caught up.</Empty> : (
        <ul className="divide-y rounded-lg border bg-card">
          {q.data.map((n) => (
            <li key={n.id} className={cn("flex items-start gap-3 p-4", !n.is_read && "bg-primary/5")}>
              <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.is_read ? "bg-transparent" : "bg-accent")} />
              <div className="min-w-0 flex-1">
                {n.publication_id ? (
                  <Link to="/app/publications/$id" params={{ id: n.publication_id }} onClick={() => markOne(n.id)} className="text-sm hover:underline">{n.message}</Link>
                ) : <p className="text-sm">{n.message}</p>}
                <p className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
