import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/portal/ui";
import { importPublications } from "@/lib/admin.functions";
import { PUB_TYPES, TYPE_LABEL, type PubType } from "@/lib/constants";

interface ImportRow {
  faculty_email: string; pub_type: PubType; title: string; authors: string; venue: string | null; publisher: string | null;
  isbn_issn: string | null; doi: string | null; pub_date: string | null; indexing: string[]; quartile: string | null; academic_year: string | null;
}

export const Route = createFileRoute("/app/iqac/import")({
  head: () => portalHead("Excel Import", "Excel Import for the Gujarat Technological University publication management portal."), component: Page });

const COLUMNS = ["faculty_email", "type", "title", "authors", "venue", "publisher", "isbn_issn", "doi", "pub_date", "indexing", "quartile", "academic_year"];

function toType(v: string): PubType | null {
  const s = v.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return PUB_TYPES.find((t) => t === s || TYPE_LABEL[t].toLowerCase().replace(/\s+/g, "_") === s) ?? null;
}

function Page() {
  const qc = useQueryClient();
  const importFn = useServerFn(importPublications);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function template() {
    const XLSX = await import("xlsx");
    const ws = XLSX.utils.aoa_to_sheet([COLUMNS, ["faculty@gtu-demo.edu", "Research Article", "Example title", "A. Shah, R. Patel", "IEEE Access", "IEEE", "2169-3536", "10.1109/xyz", "2026-05-10", "Scopus; Web of Science", "Q1", "2025-26"]]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Publications");
    XLSX.writeFile(wb, "gtu-publication-import-template.xlsx");
  }
  async function read(file: File) {
    const XLSX = await import("xlsx");
    const wb = XLSX.read(await file.arrayBuffer(), { cellDates: true });
    const sheet = wb.Sheets[wb.SheetNames[0] ?? ""];
    if (!sheet) return;
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
    const errs: string[] = [];
    const out: typeof rows = [];
    raw.forEach((r, i) => {
      const str = (k: string) => { const v = r[k]; return v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? "").trim(); };
      const type = toType(str("type"));
      const email = str("faculty_email");
      if (!email || !type || !str("title")) { errs.push(`Row ${i + 2}: faculty_email, type and title are required (type must be one of ${PUB_TYPES.map((t) => TYPE_LABEL[t]).join(", ")})`); return; }
      const date = str("pub_date");
      out.push({
        faculty_email: email, pub_type: type, title: str("title"), authors: str("authors"),
        venue: str("venue") || null, publisher: str("publisher") || null, isbn_issn: str("isbn_issn") || null, doi: str("doi") || null,
        pub_date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
        indexing: str("indexing").split(/[;,]/).map((s) => s.trim()).filter(Boolean),
        quartile: str("quartile") || null, academic_year: str("academic_year") || null,
      });
    });
    setRows(out.slice(0, 500));
    setProblems(errs);
  }
  async function run() {
    setBusy(true);
    try {
      const res = await importFn({ data: { rows } });
      toast.success(`Imported ${res.imported} approved records.`);
      setProblems(res.errors);
      setRows([]);
      qc.invalidateQueries({ queryKey: ["publications"] });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Import failed."); }
    setBusy(false);
  }
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Excel Import" description="Bulk-load historical publication data. Imported records are marked IQAC-approved." />
      <section className="space-y-3 rounded-lg border bg-card p-5">
        <p className="text-sm">1. Download the template and fill one row per publication. Faculty must already have an account.</p>
        <Button variant="outline" onClick={template}><Download /> Download template</Button>
        <p className="pt-2 text-sm">2. Upload the completed file (up to 500 rows).</p>
        <Input type="file" accept=".xlsx,.xls,.csv" onChange={(e) => { const f = e.target.files?.[0]; if (f) read(f); }} />
      </section>
      {rows.length > 0 && (
        <section className="rounded-lg border bg-card p-5">
          <p className="text-sm"><strong>{rows.length}</strong> valid rows ready.</p>
          <Button className="mt-3" disabled={busy} onClick={run}><Upload /> Import {rows.length} records</Button>
        </section>
      )}
      {problems.length > 0 && (
        <section className="rounded-lg border border-warning bg-warning/10 p-4 text-sm">
          <p className="font-semibold">Rows skipped</p>
          <ul className="mt-2 list-disc pl-5">{problems.slice(0, 50).map((p) => <li key={p}>{p}</li>)}</ul>
        </section>
      )}
    </div>
  );
}
