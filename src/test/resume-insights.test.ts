import { describe, expect, it } from "vitest";
import { storySchema } from "@/lib/trajetoria/story";
import { positioningTags, resumeHighlights, RESUME_PALETTE, skillPillars } from "@/lib/trajetoria/insights";

const now = 2026 * 12 + 10; // Nov 2026

describe("resume insights", () => {
  it("offers at least ten colours", () => {
    expect(RESUME_PALETTE.length).toBeGreaterThanOrEqual(10);
  });
  it("derives highlights only from recorded dates", () => {
    const story = storySchema.parse({
      experiences: [
        { id: "a", company: "Atos", role: "Suporte N2", start: "10/2022", end: "10/2026" },
        { id: "b", company: "Vidraçaria", role: "Assistente", start: "03/2016", end: "02/2022" },
      ],
    });
    const h = resumeHighlights(story, now);
    expect(h[0]).toEqual({ value: "+10 anos", label: "de trajetória profissional desde 2016" });
    expect(h[1]!.value).toBe("6 anos");
    expect(h.find((x) => x.value === "2 organizações")).toBeTruthy();
  });
  it("shows no highlights for an empty story", () => {
    expect(resumeHighlights(storySchema.parse({}), now)).toEqual([]);
  });
  it("builds tags and pillars from real entries", () => {
    const story = storySchema.parse({
      desiredRoles: "Analista de Suporte · Dados & BI",
      skills: [{ id: "1", name: "Power BI", category: "Dados" }, { id: "2", name: "SQL", category: "Dados" }, { id: "3", name: "RCA", category: "Suporte" }],
    });
    expect(positioningTags(story)).toEqual(["Analista de Suporte", "Dados & BI"]);
    expect(skillPillars(story)[0]).toEqual({ title: "Dados", items: ["Power BI", "SQL"] });
  });
});
