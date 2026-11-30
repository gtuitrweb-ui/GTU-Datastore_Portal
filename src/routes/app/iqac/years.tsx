import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Loading } from "@/components/portal/ui";
import { fetchYears } from "@/lib/data";

export const Route = createFileRoute("/app/iqac/years")({
  head: () => portalHead("Academic Years", "Academic Years for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["years"], queryFn: fetchYears });
  const [f, setF] = useState({ label: "", start_date: "", end_date: "" });
  async function add() {
    if (!f.label || !f.start_date || !f.end_date) { toast.error("Fill in all fields."); return; }
    const { error } = await supabase.from("academic_years").insert(f);
    if (error) { toast.error(error.message); return; }
    setF({ label: "", start_date: "", end_date: "" });
    qc.invalidateQueries({ queryKey: ["years"] });
  }
  async function makeCurrent(id: string) {
    await supabase.from("academic_years").update({ is_current: false }).neq("id", id);
    await supabase.from("academic_years").update({ is_current: true }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["years"] });
  }
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Academic Years" />
      <div className="grid gap-2 rounded-lg border bg-card p-4 sm:grid-cols-4">
        <Input placeholder="2027-28" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} />
        <Input type="date" aria-label="Start date" value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} />
        <Input type="date" aria-label="End date" value={f.end_date} onChange={(e) => setF({ ...f, end_date: e.target.value })} />
        <Button onClick={add}>Add year</Button>
      </div>
      {!q.data ? <Loading /> : (
        <ul className="divide-y rounded-lg border bg-card">
          {q.data.map((y) => (
            <li key={y.id} className="flex items-center gap-3 p-4">
              <span className="font-medium">{y.label}</span>
              <span className="text-sm text-muted-foreground">{y.start_date} → {y.end_date}</span>
              {y.is_current ? <Badge className="ml-auto">Current</Badge> : <Button size="sm" variant="ghost" className="ml-auto" onClick={() => makeCurrent(y.id)}>Set as current</Button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
