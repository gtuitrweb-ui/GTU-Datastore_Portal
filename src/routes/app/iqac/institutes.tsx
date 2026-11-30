import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, Loading } from "@/components/portal/ui";
import { fetchInstitutes, fetchPeople, fetchPublications, pubKey } from "@/lib/data";

export const Route = createFileRoute("/app/iqac/institutes")({
  head: () => portalHead("Schools & Institutes", "Schools & Institutes for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const qc = useQueryClient();
  const inst = useQuery({ queryKey: ["institutes"], queryFn: fetchInstitutes });
  const f = { excludeDraft: true };
  const pubs = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  const people = useQuery({ queryKey: ["people", "all"], queryFn: () => fetchPeople() });
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  async function add() {
    if (!code.trim() || !name.trim()) { toast.error("Enter a code and a name."); return; }
    const { error } = await supabase.from("institutes").insert({ code: code.trim().toUpperCase(), name: name.trim() });
    if (error) { toast.error(error.message); return; }
    setCode(""); setName("");
    qc.invalidateQueries({ queryKey: ["institutes"] });
  }
  async function toggle(id: string, is_active: boolean) {
    await supabase.from("institutes").update({ is_active }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["institutes"] });
  }
  return (
    <div className="space-y-6">
      <PageHeader title="Schools / Institutes" />
      <div className="grid gap-2 rounded-lg border bg-card p-4 sm:grid-cols-[140px_minmax(0,1fr)_auto]">
        <Input placeholder="Code e.g. GSMS" value={code} onChange={(e) => setCode(e.target.value)} />
        <Input placeholder="Institute name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button onClick={add}>Add institute</Button>
      </div>
      {!inst.data ? <Loading /> : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Name</TableHead><TableHead className="text-right">People</TableHead><TableHead className="text-right">Approved</TableHead><TableHead className="text-right">In review</TableHead><TableHead>Active</TableHead></TableRow></TableHeader>
            <TableBody>{inst.data.map((i) => {
              const p = pubs.data?.filter((x) => x.institute_id === i.id) ?? [];
              return (
                <TableRow key={i.id}>
                  <TableCell className="font-mono text-sm">{i.code}</TableCell>
                  <TableCell>{i.name}</TableCell>
                  <TableCell className="text-right">{people.data?.filter((x) => x.institute_id === i.id).length ?? 0}</TableCell>
                  <TableCell className="text-right">{p.filter((x) => x.status === "approved").length}</TableCell>
                  <TableCell className="text-right">{p.filter((x) => x.status !== "approved" && x.status !== "rejected").length}</TableCell>
                  <TableCell><Switch checked={i.is_active} onCheckedChange={(v) => toggle(i.id, v)} /></TableCell>
                </TableRow>
              );
            })}</TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
