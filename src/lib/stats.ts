import { PENDING_STATUSES, type PubStatus, type PubType } from "./constants";

interface Countable { pub_type: PubType; status: PubStatus; faculty_id: string }

/** Type counts use approved records only: only IQAC-approved publications count in official statistics. */
export function summarize(rows: Countable[]) {
  const approved = rows.filter((r) => r.status === "approved");
  const byType = (t: PubType) => approved.filter((r) => r.pub_type === t).length;
  return {
    total: approved.length,
    articles: byType("research_article"),
    books: byType("book"),
    chapters: byType("book_chapter"),
    proceedings: byType("conference_proceeding"),
    contributors: new Set(approved.map((r) => r.faculty_id)).size,
    pending: rows.filter((r) => PENDING_STATUSES.includes(r.status)).length,
    approved: approved.length,
    rejected: rows.filter((r) => r.status === "rejected").length,
    correction: rows.filter((r) => r.status === "correction_required").length,
    drafts: rows.filter((r) => r.status === "draft").length,
  };
}
