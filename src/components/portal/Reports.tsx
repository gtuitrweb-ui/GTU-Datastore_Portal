import { useMemo, useState } from "react";
import { FileSpreadsheet, FileText, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PUB_TYPES, TYPE_LABEL } from "@/lib/constants";
import type { PubRow } from "@/lib/data";
import { exportExcel, exportPdf } from "@/lib/export";

export function Reports({ rows, scope, institutes }: { rows: PubRow[]; scope: string; institutes?: { id: string; name: string }[] }) {
  const [status, setStatus] = useState("approved");
  const [type, setType] = useState("all");
  const [year, setYear] = useState("all");
  const [inst, setInst] = useState("all");
  const years = [...new Set(rows.map((r) => r.academic_years?.label).filter(Boolean))] as string[];
  const data = useMemo(() => rows.filter((r) =>
    (status === "all" ? r.status !== "draft" : r.status === status) && (type === "all" || r.pub_type === type) &&
    (year === "all" || r.academic_years?.label === year) && (inst === "all" || r.institute_id === inst)), [rows, status, type, year, inst]);
  const name = `gtu-publications-${scope.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5"><Label>Records</Label>
          <Select value={status} onValueChange={setStatus}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="approved">Approved only (official)</SelectItem><SelectItem value="all">All non-draft records</SelectItem></SelectContent></Select></div>
        <div className="space-y-1.5"><Label>Type</Label>
          <Select value={type} onValueChange={setType}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All types</SelectItem>{PUB_TYPES.map((t) => <SelectItem key={t} value={t}>{TYPE_LABEL[t]}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-1.5"><Label>Academic year</Label>
          <Select value={year} onValueChange={setYear}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All years</SelectItem>{years.sort().map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent></Select></div>
        {institutes && <div className="space-y-1.5"><Label>Institute</Label>
          <Select value={inst} onValueChange={setInst}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All institutes</SelectItem>{institutes.map((i) => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}</SelectContent></Select></div>}
      </div>
      <div className="rounded-lg border bg-card p-6">
        <p className="font-serif text-3xl font-semibold">{data.length}</p>
        <p className="text-sm text-muted-foreground">records match — {scope}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={!data.length} onClick={() => exportExcel(data, name)}><FileSpreadsheet /> Excel</Button>
          <Button variant="outline" disabled={!data.length} onClick={() => exportExcel(data, name, true)}><FileDown /> CSV</Button>
          <Button variant="outline" disabled={!data.length} onClick={() => exportPdf(data, name, `Publication report — ${scope}`)}><FileText /> PDF</Button>
        </div>
      </div>
    </div>
  );
}
