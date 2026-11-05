import { describe, expect, it } from "vitest";

import { allowedTemplates, featureAllowed, hasResumePro } from "@/lib/trajetoria/plans";
import { scoreStory } from "@/lib/trajetoria/quality";
import {
  chapterState,
  emptyStory,
  parseStory,
  storyCompletion,
  storySchema,
  storyToText,
  uid,
  type Story,
} from "@/lib/trajetoria/story";

function fullStory(): Story {
  return storySchema.parse({
    summary:
      "Profissional com dez anos de experiência em atendimento e gestão de equipes, com passagens por varejo e serviços, foco em organização de processos e relacionamento com clientes.",
    objective: "Busco uma posição de coordenação em atendimento, onde eu possa desenvolver pessoas e melhorar processos de relacionamento com clientes a longo prazo.",
    desiredRoles: "Coordenador de atendimento",
    contact: { phone: "11 99999-0000", email: "pessoa@email.com", city: "São Paulo", linkedin: "", site: "" },
    experiences: [
      {
        id: uid(),
        company: "Loja Exemplo",
        role: "Vendedor",
        bond: "Emprego formal",
        location: "São Paulo",
        modality: "Presencial",
        start: "01/2015",
        end: "12/2018",
        current: false,
        description: "Atendimento a clientes, organização de estoque e fechamento de caixa, com participação em treinamentos de novos colegas.",
        tools: "PDV, planilhas",
        results: "Reconhecido como destaque em atendimento por dois anos consecutivos.",
      },
      {
        id: uid(),
        company: "Serviços Exemplo",
        role: "Supervisor",
        bond: "Emprego formal",
        location: "São Paulo",
        modality: "Híbrido",
        start: "01/2019",
        end: "",
        current: true,
        description: "Supervisão de equipe de oito pessoas, definição de escalas e acompanhamento de indicadores de satisfação.",
        tools: "CRM, planilhas",
        results: "Redução de reclamações após reorganização da escala.",
      },
    ],
    education: [
      { id: uid(), institution: "Universidade Exemplo", course: "Administração", level: "Graduação", start: "2012", end: "2016", status: "Concluído", notes: "" },
    ],
    skills: [
      { id: uid(), name: "Atendimento", category: "Comportamental", level: "especialista", highlight: true },
      { id: uid(), name: "Gestão de equipes", category: "Gestão", level: "avançado", highlight: false },
      { id: uid(), name: "Planilhas", category: "Ferramentas", level: "avançado", highlight: false },
      { id: uid(), name: "CRM", category: "Ferramentas", level: "intermediário", highlight: false },
    ],
    languages: [{ id: uid(), name: "Inglês", level: "intermediário", certification: "" }],
    projects: [
      {
        id: uid(),
        title: "Reorganização do atendimento",
        description: "Mapeei o fluxo de atendimento e propus uma nova rotina de acompanhamento de clientes.",
        period: "2021",
        role: "",
        tools: "",
        results: "Rotina adotada pela equipe.",
        link: "",
      },
    ],
  });
}

describe("story schema", () => {
  it("empty story parses with defaults and zero completion", () => {
    const s = emptyStory();
    expect(s.experiences).toEqual([]);
    expect(storyCompletion(s)).toBe(0);
    expect(chapterState(s, "apresentacao")).toBe("vazio");
  });
  it("parseStory tolerates broken stored data", () => {
    const s = parseStory({ summary: "oi", experiences: [{ bad: true }, null] });
    expect(s.summary).toBe("oi");
    expect(s.experiences).toEqual([]);
  });
  it("full story reaches 100% completion", () => {
    expect(storyCompletion(fullStory())).toBe(100);
  });
  it("storyToText includes name, contact and sections", () => {
    const text = storyToText(fullStory(), "Maria Silva");
    expect(text).toContain("MARIA SILVA");
    expect(text).toContain("pessoa@email.com");
    expect(text).toContain("EXPERIÊNCIAS PROFISSIONAIS");
    expect(text).toContain("Loja Exemplo");
  });
});

describe("quality score", () => {
  it("empty story scores low with honest recommendations", () => {
    const report = scoreStory(emptyStory());
    expect(report.total).toBeLessThan(15);
    expect(report.criteria.length).toBe(6);
    expect(report.criteria.reduce((s, c) => s + c.max, 0)).toBe(100);
    expect(report.criteria.find((c) => c.id === "experiencias")?.recommendations.length).toBeGreaterThan(0);
  });
  it("complete story scores high but never above 100", () => {
    const report = scoreStory(fullStory());
    expect(report.total).toBeGreaterThanOrEqual(80);
    expect(report.total).toBeLessThanOrEqual(100);
  });
  it("overlapping periods are flagged for confirmation", () => {
    const s = fullStory();
    s.experiences[1] = { ...s.experiences[1]!, start: "06/2018", current: true };
    const report = scoreStory(s);
    const consistency = report.criteria.find((c) => c.id === "consistencia")!;
    expect(consistency.recommendations.some((r) => r.includes("sobrepostos"))).toBe(true);
  });
});

describe("plan matrix", () => {
  it("free plan keeps chapters, interview, import and the Essencial model", () => {
    expect(featureAllowed("chapters", false)).toBe(true);
    expect(featureAllowed("aiInterview", false)).toBe(true);
    expect(featureAllowed("import", false)).toBe(true);
    expect(featureAllowed("studioBasic", false)).toBe(true);
    expect(allowedTemplates(false)).toEqual(["essencial"]);
  });
  it("free plan locks voice, all models, job fit, versions and applications", () => {
    expect(featureAllowed("voice", false)).toBe(false);
    expect(featureAllowed("studioAll", false)).toBe(false);
    expect(featureAllowed("jobFit", false)).toBe(false);
    expect(featureAllowed("versions", false)).toBe(false);
    expect(featureAllowed("applications", false)).toBe(false);
  });
  it("pro unlocks everything and all five templates", () => {
    expect(allowedTemplates(true)).toHaveLength(5);
    expect(featureAllowed("jobFit", true)).toBe(true);
  });
  it("vita, identidade or signature grants count as pro", () => {
    const active = { product: "vita", expires_at: null, revoked_at: null };
    expect(hasResumePro(false, [active])).toBe(true);
    expect(hasResumePro(false, [{ ...active, revoked_at: new Date().toISOString() }])).toBe(false);
    expect(hasResumePro(false, [{ ...active, product: "portfolio" }])).toBe(false);
    expect(hasResumePro(true, [])).toBe(true);
  });
});
