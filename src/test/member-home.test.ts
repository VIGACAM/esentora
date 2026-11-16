import { describe, expect, it } from "vitest";
import { nextHomeAction, personalMilestones } from "../lib/member-home";
import { emptyStory } from "../lib/trajetoria/story";

const material = (status: string) => ({ id: "one", title: "Meu perfil", product: "perfil", status, updated_at: "2026-11-14" });
describe("Personal Home priorities and truthful timeline", () => {
  it("invites the first experience when no records exist", () => expect(nextHomeAction(emptyStory(), [], []).kind).toBe("start"));
  it("offers creation for an organized trajectory without a resume", () => expect(nextHomeAction({ ...emptyStory(), summary: "Minha experiência profissional" }, [], []).kind).toBe("create"));
  it("prioritizes approval over a draft", () => expect(nextHomeAction(emptyStory(), [material("draft"), material("awaiting_approval")], []).kind).toBe("review"));
  it("continues an existing draft", () => expect(nextHomeAction(emptyStory(), [material("draft")], []).kind).toBe("continue"));
  it("opens an explicitly published material", () => expect(nextHomeAction(emptyStory(), [material("published")], []).kind).toBe("open"));
  it("never infers publication from a complete trajectory", () => expect(nextHomeAction({ ...emptyStory(), summary: "Experiência registrada" }, [material("draft")], []).kind).toBe("continue"));
  it("shows no milestones for an empty story", () => expect(personalMilestones(emptyStory())).toEqual([]));
  it("limits milestones to three dated real records and preserves their IDs", () => {
    const s = { ...emptyStory(), projects: [2019, 2020, 2023, 2026].map(year => ({ id: String(year), title: `Projeto ${year}`, period: String(year) })) };
    expect(personalMilestones(s).map(m => m.id)).toEqual(["2020", "2023", "2026"]);
  });
});