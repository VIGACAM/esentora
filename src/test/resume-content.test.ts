import { describe, expect, it } from "vitest";
import { decodeResume, encodeResume } from "@/lib/trajetoria/resume-content";
import { emptyStory } from "@/lib/trajetoria/story";

describe("structured resume persistence", () => {
  it("retains existing unstructured resumes without inventing fields", () => {
    const decoded = decodeResume("Analista na empresa — 2021");
    expect(decoded.legacyText).toBe("Analista na empresa — 2021");
    expect(decoded.story.experiences).toEqual([]);
  });
  it("round trips individual fields and preserves the legacy source", () => {
    const story = emptyStory();
    story.contact.email = "pessoa@example.test";
    story.experiences.push({ id: "exp-1", company: "Empresa", role: "Analista", start: "2021", end: "", current: true, bond: "", location: "", modality: "", description: "Atendimento", tools: "Planilhas", results: "" });
    const result = decodeResume(encodeResume(story, "Pessoa", "Fonte original"));
    expect(result.story.experiences[0]?.tools).toBe("Planilhas");
    expect(result.story.contact.email).toBe("pessoa@example.test");
    expect(result.name).toBe("Pessoa");
    expect(result.legacyText).toBe("Fonte original");
  });
});