import { describe, expect, it } from "vitest";
import { decodeResume, encodeResume, resumeData } from "@/lib/trajetoria/resume-content";
import { emptyStory } from "@/lib/trajetoria/story";

describe("structured resume persistence", () => {
  it("opens saved studio snapshots without replacing their contents with the current story", () => {
    const story = emptyStory();
    story.summary = "Resumo original desta versão salva";
    const decoded = decodeResume("Texto legível da versão", story);
    expect(decoded.story.summary).toBe("Resumo original desta versão salva");
    expect(decoded.legacyText).toBe("");
  });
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
  it("reads structured metadata separately from the plain text used by AI", () => {
    const story = emptyStory();
    story.summary = "Experiência em atendimento e organização.";
    const decoded = decodeResume("RESUMO PROFISSIONAL\nExperiência em atendimento e organização.", resumeData(story, "Pessoa"));
    expect(decoded.story.summary).toBe("Experiência em atendimento e organização.");
    expect(decoded.legacyText).toBe("");
  });
});