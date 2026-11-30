import type { AppRole, PubStatus } from "./constants";

export type WorkflowAction =
  | "submit"
  | "start_review"
  | "recommend"
  | "return"
  | "start_verification"
  | "approve"
  | "reject"
  | "request_correction";

export const ACTION_LABEL: Record<WorkflowAction, string> = {
  submit: "Submit for verification",
  start_review: "Start review",
  recommend: "Recommend to IQAC",
  return: "Return for correction",
  start_verification: "Start verification",
  approve: "Approve",
  reject: "Reject",
  request_correction: "Request correction",
};

export const REMARKS_REQUIRED: WorkflowAction[] = ["return", "reject", "request_correction"];

/** Mirrors the server-side rules in transition_publication (the database is the authority). */
export function allowedActions(role: AppRole, status: PubStatus, isOwner: boolean): WorkflowAction[] {
  if (role === "faculty") {
    return isOwner && (status === "draft" || status === "correction_required" || status === "rejected") ? ["submit"] : [];
  }
  if (role === "school_principal") {
    if (status === "submitted") return ["start_review", "recommend", "return"];
    if (status === "under_principal_review") return ["recommend", "return"];
    return [];
  }
  if (status === "recommended_to_iqac") return ["start_verification", "approve", "reject", "request_correction"];
  if (status === "under_iqac_verification") return ["approve", "reject", "request_correction"];
  return [];
}
