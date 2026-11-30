import { describe, expect, it } from "vitest";
import { allowedActions } from "@/lib/workflow";

describe("approval workflow", () => {
  it("faculty can submit only their own editable records", () => {
    expect(allowedActions("faculty", "draft", true)).toEqual(["submit"]);
    expect(allowedActions("faculty", "correction_required", true)).toEqual(["submit"]);
    expect(allowedActions("faculty", "draft", false)).toEqual([]);
    expect(allowedActions("faculty", "submitted", true)).toEqual([]);
  });
  it("faculty can correct and resubmit their own rejected records", () => {
    expect(allowedActions("faculty", "rejected", true)).toEqual(["submit"]);
    expect(allowedActions("faculty", "rejected", false)).toEqual([]);
  });
  it("faculty can never approve", () => {
    expect(allowedActions("faculty", "recommended_to_iqac", true)).not.toContain("approve");
  });
  it("principal recommends or returns submitted records but cannot approve", () => {
    expect(allowedActions("school_principal", "submitted", false)).toContain("recommend");
    expect(allowedActions("school_principal", "under_principal_review", false)).toContain("return");
    expect(allowedActions("school_principal", "recommended_to_iqac", false)).toEqual([]);
  });
  it("IQAC approves only records recommended by the principal", () => {
    expect(allowedActions("iqac_admin", "submitted", false)).toEqual([]);
    expect(allowedActions("iqac_admin", "recommended_to_iqac", false)).toContain("approve");
    expect(allowedActions("iqac_admin", "under_iqac_verification", false)).toContain("reject");
  });
});
