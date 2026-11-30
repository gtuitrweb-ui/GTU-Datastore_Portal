import type { Database } from "@/integrations/supabase/types";

export type AppRole = Database["public"]["Enums"]["app_role"];
export type PubType = Database["public"]["Enums"]["pub_type"];
export type PubStatus = Database["public"]["Enums"]["pub_status"];

export const ROLE_LABEL: Record<AppRole, string> = {
  iqac_admin: "IQAC Administrator",
  school_principal: "School Principal",
  faculty: "Faculty Member",
};

export const ROLE_HOME: Record<AppRole, "/app/iqac" | "/app/principal" | "/app/faculty"> = {
  iqac_admin: "/app/iqac",
  school_principal: "/app/principal",
  faculty: "/app/faculty",
};

export const TYPE_LABEL: Record<PubType, string> = {
  research_article: "Research Article",
  book: "Book",
  book_chapter: "Book Chapter",
  conference_proceeding: "Conference Proceeding",
};
export const PUB_TYPES = Object.keys(TYPE_LABEL) as PubType[];

export const STATUS_LABEL: Record<PubStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  under_principal_review: "Under Principal Review",
  correction_required: "Correction Required",
  recommended_to_iqac: "Recommended to IQAC",
  under_iqac_verification: "Under IQAC Verification",
  approved: "Approved",
  rejected: "Rejected",
};
export const PUB_STATUSES = Object.keys(STATUS_LABEL) as PubStatus[];

/** Statuses counted as "pending" (in the review pipeline). */
export const PENDING_STATUSES: PubStatus[] = [
  "submitted",
  "under_principal_review",
  "recommended_to_iqac",
  "under_iqac_verification",
];

export const INDEXING_OPTIONS = ["Scopus", "Web of Science", "UGC CARE", "ABDC", "PubMed", "IEEE Xplore", "Google Scholar", "Other"];
export const QUARTILES = ["Q1", "Q2", "Q3", "Q4"];
