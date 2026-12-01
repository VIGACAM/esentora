import { describe, expect, it } from "vitest";
import { careerLines, chapterState, experienceScope, parseStory, professionalSections, storyCompletion, storySchema, storyToText } from "@/lib/trajetoria/story";
import { decodeResume, encodeResume } from "@/lib/trajetoria/resume-content";
import { findJobEvidence } from "@/lib/trajetoria/recruitment";
import { resumeHighlights } from "@/lib/trajetoria/insights";

function professionalStory() {
  return storySchema.parse({
    objective: "Atuar na coordenação de atendimento.",
    career: { seniority: "Coordenação", sectors: "Serviços", valueProposition: "Organizar atendimento", principles: "Decisões documentadas", shortTerm: "Coordenar uma equipe", longTerm: "Desenvolver uma operação" },
    experiences: [{ id: "exp", company: "Empresa exemplo", role: "Supervisão", teamSize: 8, budget: "R$ 12.000 por mês", scope: "Duas unidades", challenge: "Fila de atendimento", action: "Organizei escalas", results: "A escala foi adotada" }],
    certifications: [{ id: "cert", title: "Licença de operação", issuer: "Instituição exemplo", issued: "03/2024", expires: "03/2027", credential: "EX-42", notes: "Segurança operacional" }],
    awards: [{ id: "award", title: "Reconhecimento coletivo", issuer: "Empresa exemplo", date: "2025", context: "Participação no atendimento" }],
    publications: [{ id: "pub", title: "Organização de atendimento", kind: "Palestra", venue: "Evento exemplo", contribution: "Apresentei a rotina da equipe" }],
  });
}

describe("professional content integration", () => {
  it("retains old records and defaults new professional fields without inventing values", () => {
    const story = parseStory({ summary: "Apresentação antiga", experiences: [{ id: "old", company: "Empresa" }] });
    expect(story.experiences[0]?.teamSize).toBeNull();
    expect(story.certifications).toEqual([]);
    expect(story.career.valueProposition).toBe("");
    expect(story.summary).toBe("Apresentação antiga");
  });
  it("round trips all new content in saved resume versions", () => {
    const story = professionalStory();
    expect(decodeResume(encodeResume(story, "Pessoa", "Fonte anterior")).story).toEqual(story);
  });
  it("excludes private career plans from exported content until explicitly selected", () => {
    const story = professionalStory();
    expect(careerLines(story).some(line => line.value === "Desenvolver uma operação")).toBe(false);
    expect(storyToText(story, "Pessoa")).not.toContain("Desenvolver uma operação");
    story.career.includePlans = true;
    expect(careerLines(story).find(line => line.value === "Desenvolver uma operação")?.value).toBe("Desenvolver uma operação");
    expect(storyToText(story, "Pessoa")).toContain("Desenvolver uma operação");
  });
  it("projects certification, award and publication records into every document's shared sections", () => {
    const sections = professionalSections(professionalStory());
    expect(sections.flatMap(section => section.records.map(record => record.title))).toEqual(["Licença de operação", "Reconhecimento coletivo", "Organização de atendimento"]);
    expect(sections[0]?.records[0]?.details).toContain("Credencial: EX-42");
  });
  it("excludes empty new records from exported sections and highlights", () => {
    const story = storySchema.parse({ certifications: [{ id: "blank" }], awards: [{ id: "blank" }], publications: [{ id: "blank" }] });
    expect(professionalSections(story)).toEqual([]);
    expect(resumeHighlights(story)).toEqual([]);
  });
  it("uses only explicitly entered leadership scope", () => {
    const experience = professionalStory().experiences[0];
    if (!experience) throw new Error("Fixture missing experience");
    expect(experienceScope(experience)).toEqual(["Equipe liderada: 8 pessoas", "Orçamento sob gestão: R$ 12.000 por mês", "Escopo: Duas unidades"]);
    expect(experienceScope({ ...experience, teamSize: null, budget: "", scope: "" })).toEqual([]);
  });
  it("finds literal certification evidence but never treats aspirations as credentials", () => {
    const story = professionalStory();
    expect(findJobEvidence(story, ["Segurança operacional"])[0]?.source).toBe("Certificação · Licença de operação");
    expect(findJobEvidence(story, ["Desenvolver uma operação"])[0]?.source).toBeNull();
  });
  it("does not lower core completion for missing optional credentials", () => {
    const story = professionalStory();
    const without = storySchema.parse({ ...story, certifications: [], awards: [], publications: [] });
    expect(storyCompletion(story)).toBe(storyCompletion(without));
    expect(chapterState(story, "certificacoes")).toBe("completo");
    expect(chapterState(without, "certificacoes")).toBe("vazio");
  });
  it("allows a 6000-character objective while rejecting content beyond the limit", () => {
    expect(storySchema.safeParse({ objective: "a".repeat(6000) }).success).toBe(true);
    expect(storySchema.safeParse({ objective: "a".repeat(6001) }).success).toBe(false);
  });
  it("counts recorded credentials without claiming they are verified or unexpired", () => {
    const story = storySchema.parse({ certifications: [{ id: "old", title: "Certificação", issuer: "Instituição", expires: "01/2020" }] });
    expect(resumeHighlights(story, 2026 * 12)).toEqual([{ value: "1 credencial", label: "registradas na trajetória" }]);
  });
  it("does not count unfinished courses as completed credentials", () => {
    const story = storySchema.parse({ education: [{ id: "one", course: "Curso A", level: "Curso livre", status: "Em andamento" }, { id: "two", course: "Curso B", level: "Curso livre" }] });
    expect(resumeHighlights(story)).toEqual([]);
  });
});