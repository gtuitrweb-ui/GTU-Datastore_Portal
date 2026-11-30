import { describe, expect, it } from "vitest";
import { isDemoHost } from "@/lib/preview-host";

describe("demo quick access host check", () => {
  it("shows on previews", () => {
    expect(isDemoHost("id-preview--6f60c95c-f94e-4b58-a8a9-c2e5faccd795.lovable.app")).toBe(true);
    expect(isDemoHost("localhost")).toBe(true);
  });
  it("hides on the published site and custom domains", () => {
    expect(isDemoHost("gtu-portal.lovable.app")).toBe(false);
    expect(isDemoHost("portal.gtu.ac.in")).toBe(false);
    expect(isDemoHost("id-preview--x.lovable.app.evil.com")).toBe(false);
  });
});
