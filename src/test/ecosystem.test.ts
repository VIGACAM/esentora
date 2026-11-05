import { describe, it, expect } from "vitest";
import { activeGrant, completion, safeAuthDestination, trajectoryText } from "../lib/ecosystem";
import { FREE_RESUMES_PER_MONTH } from "../lib/resume-ai";
describe("ESENTORA 3.0 rules", () => {
  it("keeps two simple free resumes", () => expect(FREE_RESUMES_PER_MONTH).toBe(2));
  it("does not grant access after expiry", () =>
    expect(
      activeGrant(
        { expires_at: "2026-11-01T00:00:00Z", revoked_at: null },
        new Date("2026-11-05T00:00:00Z"),
      ),
    ).toBe(false));
  it("revoked access is unavailable", () =>
    expect(activeGrant({ expires_at: null, revoked_at: "2026-11-01T00:00:00Z" })).toBe(false));
  it("completion measures only filled trajectory fields", () =>
    expect(completion({ introduction: "Minha história", education: "Curso" })).toBe(33));
  it("exports only information supplied by the member", () =>
    expect(trajectoryText({ introduction: "Sou estudante" })).toBe("Apresentação\nSou estudante"));
  it("rejects external sign-in return destinations", () =>
    expect(safeAuthDestination("//evil.example")).toBe("/membros"));
});
