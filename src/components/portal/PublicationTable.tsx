import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PUB_STATUSES, PUB_TYPES, STATUS_LABEL, TYPE_LABEL } from "@/lib/constants";
import type { PubRow } from "@/lib/data";
import { Empty, StatusBadge } from "./ui";

export function PublicationTable({ rows, showFaculty = true, showInstitute = false, filters = true }: { rows: PubRow[]; showFaculty?: boolean; showInstitute?: boolean; filters?: boolean }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) =>
      (type === "all" || r.pub_type === type) &&
      (status === "all" || r.status === status) &&
      (!t || r.title.toLowerCase().includes(t) || r.authors.toLowerCase().includes(t) || (r.profiles?.full_name ?? "").toLowerCase().includes(t)),
    );
  }, [rows, q, type, status]);

  return (
    <div className="space-y-3">
      {filters && (
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_200px_220px]">
          <Input placeholder="Search title, author or faculty…" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {PUB_TYPES.map((t) => <SelectItem key={t} value={t}>{TYPE_LABEL[t]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {PUB_STATUSES.map((s) => <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}
      {filtered.length === 0 ? (
        <Empty>No publications found.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                {showFaculty && <TableHead>Faculty</TableHead>}
                {showInstitute && <TableHead>Institute</TableHead>}
                <TableHead>Year</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="max-w-md">
                    <Link to="/app/publications/$id" params={{ id: r.id }} className="font-medium text-primary hover:underline">{r.title}</Link>
                    <p className="truncate text-xs text-muted-foreground">{r.venue ?? r.publisher ?? ""}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{TYPE_LABEL[r.pub_type]}</TableCell>
                  {showFaculty && <TableCell className="whitespace-nowrap text-sm">{r.profiles?.full_name}</TableCell>}
                  {showInstitute && <TableCell className="whitespace-nowrap text-sm">{r.institutes?.code}</TableCell>}
                  <TableCell className="whitespace-nowrap text-sm">{r.academic_years?.label ?? "—"}</TableCell>
                  <TableCell><StatusBadge status={r.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{filtered.length} of {rows.length} records</p>
    </div>
  );
}
