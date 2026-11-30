import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, Loading, Empty } from "@/components/portal/ui";
import { fetchPeople } from "@/lib/data";

export const Route = createFileRoute("/app/iqac/audit")({
  head: () => portalHead("Audit Logs", "Audit Logs for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const q = useQuery({ queryKey: ["audit"], queryFn: async () => (await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(300)).data ?? [] });
  const people = useQuery({ queryKey: ["people", "all"], queryFn: () => fetchPeople() });
  const name = (id: string | null) => people.data?.find((p) => p.id === id)?.full_name ?? "System";
  return (
    <div>
      <PageHeader title="Audit Logs" description="The latest 300 actions taken in the portal." />
      {!q.data ? <Loading /> : !q.data.length ? <Empty>No activity yet.</Empty> : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader><TableRow><TableHead>When</TableHead><TableHead>Who</TableHead><TableHead>Action</TableHead><TableHead>Details</TableHead></TableRow></TableHeader>
            <TableBody>{q.data.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="whitespace-nowrap text-sm">{new Date(l.created_at).toLocaleString()}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">{name(l.actor_id)}</TableCell>
                <TableCell className="font-mono text-xs">{l.action}</TableCell>
                <TableCell className="max-w-md truncate text-xs text-muted-foreground">{JSON.stringify(l.details)}</TableCell>
              </TableRow>))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
