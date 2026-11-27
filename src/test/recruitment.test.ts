import { describe, expect, it } from "vitest";
import { findJobEvidence, parseMonth, PRESENTATION_GOALS, reviewStory } from "@/lib/trajetoria/recruitment";
import { storySchema } from "@/lib/trajetoria/story";

describe("recruitment review", () => {
  it("flags end dates before start", () => {
    const s = storySchema.parse({ experiences: [{ id: "a", company: "X", role: "Y", start: "05/2022", end: "01/2021", results: "ok" }] });
    expect(reviewStory(s).some(i => i.id === "ordem-a")).toBe(true);
  });
  it("parses only explicit valid dates", () => {
    expect(parseMonth("2024-13")).toBeNull();
    expect(parseMonth("03/2024")).toBe(2024 * 12 + 2);
  });
  it("evidence is literal and never invents a match", () => {
    const s = storySchema.parse({ skills: [{ id: "s", name: "Excel avançado" }] });
    const [excel, ingles] = findJobEvidence(s, ["excel", "inglês"]);
    expect(excel?.source).toBe("Competências");
    expect(ingles?.source).toBeNull();
  });
  it("every goal maps to one of the five models", () => {
    expect(new Set(PRESENTATION_GOALS.map(g => g.template)).size).toBe(5);
  });
});
