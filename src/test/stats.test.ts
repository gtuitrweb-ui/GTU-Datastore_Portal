import { describe, expect, it } from "vitest";
import { summarize } from "@/lib/stats";

describe("official statistics", () => {
  it("counts only IQAC-approved publications as approved output", () => {
    const s = summarize([
      { pub_type: "research_article", status: "approved", faculty_id: "a" },
      { pub_type: "research_article", status: "recommended_to_iqac", faculty_id: "a" },
      { pub_type: "book", status: "rejected", faculty_id: "b" },
      { pub_type: "book_chapter", status: "submitted", faculty_id: "b" },
    ]);
    expect(s.total).toBe(1);
    expect(s.articles).toBe(1);
    expect(s.books).toBe(0);
    expect(s.pending).toBe(2);
    expect(s.rejected).toBe(1);
    expect(s.contributors).toBe(1);
  });
});
