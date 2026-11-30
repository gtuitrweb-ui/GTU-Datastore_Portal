import { STATUS_LABEL, TYPE_LABEL } from "./constants";
import type { PubRow } from "./data";

function toRecords(rows: PubRow[]) {
  return rows.map((r) => ({
    Title: r.title,
    Type: TYPE_LABEL[r.pub_type],
    Authors: r.authors,
    Faculty: r.profiles?.full_name ?? "",
    Department: r.profiles?.department ?? "",
    Institute: r.institutes?.name ?? "",
    "Journal / Venue": r.venue ?? "",
    Publisher: r.publisher ?? "",
    "ISBN / ISSN": r.isbn_issn ?? "",
    DOI: r.doi ?? "",
    "Publication date": r.pub_date ?? "",
    "Academic year": r.academic_years?.label ?? "",
    Indexing: r.indexing.join(", "),
    Quartile: r.quartile ?? "",
    Status: STATUS_LABEL[r.status],
  }));
}

export async function exportExcel(rows: PubRow[], name: string, csv = false) {
  const XLSX = await import("xlsx");
  const ws = XLSX.utils.json_to_sheet(toRecords(rows));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Publications");
  XLSX.writeFile(wb, `${name}.${csv ? "csv" : "xlsx"}`, csv ? { bookType: "csv" } : {});
}

export async function exportPdf(rows: PubRow[], name: string, title: string) {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(14);
  doc.text("Gujarat Technological University", 14, 14);
  doc.setFontSize(11);
  doc.text(title, 14, 21);
  doc.setFontSize(8);
  doc.text(`Generated ${new Date().toLocaleString()} · ${rows.length} records`, 14, 27);
  autoTable(doc, {
    startY: 32,
    styles: { fontSize: 7 },
    headStyles: { fillColor: [33, 46, 99] },
    head: [["Title", "Type", "Faculty", "Institute", "Venue", "Year", "Indexing", "Q", "Status"]],
    body: rows.map((r) => [r.title, TYPE_LABEL[r.pub_type], r.profiles?.full_name ?? "", r.institutes?.code ?? "", r.venue ?? r.publisher ?? "", r.academic_years?.label ?? "", r.indexing.join(", "), r.quartile ?? "", STATUS_LABEL[r.status]]),
  });
  doc.save(`${name}.pdf`);
}
