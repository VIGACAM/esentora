import { z } from "zod";

/** Structured professional story — the single source of truth for resumes. */

export const SKILL_LEVELS = ["iniciante", "básico", "intermediário", "avançado", "especialista"] as const;
export const LANGUAGE_LEVELS = ["básico", "intermediário", "avançado", "fluente", "nativo"] as const;
export const BOND_TYPES = [
  "Emprego formal",
  "Estágio",
  "Trabalho autônomo",
  "Empreendedorismo",
  "Prestação de serviços",
  "Trabalho voluntário",
  "Atividade informal",
  "Experiência familiar ou comunitária",
] as const;
export const EDUCATION_LEVELS = [
  "Ensino fundamental",
  "Ensino médio",
  "Ensino técnico",
  "Graduação",
  "Pós-graduação",
  "Especialização",
  "MBA",
  "Mestrado",
  "Doutorado",
  "Curso livre",
  "Capacitação ou workshop",
] as const;

const id = () => z.string().max(40);

export const experienceSchema = z.object({
  id: id(),
  company: z.string().max(160).default(""),
  role: z.string().max(160).default(""),
  bond: z.string().max(60).default(""),
  location: z.string().max(120).default(""),
  modality: z.string().max(60).default(""),
  start: z.string().max(20).default(""),
  end: z.string().max(20).default(""),
  current: z.boolean().default(false),
  description: z.string().max(6000).default(""),
  tools: z.string().max(600).default(""),
  results: z.string().max(6000).default(""),
  challenge: z.string().max(3000).default(""),
  action: z.string().max(4000).default(""),
  teamSize: z.number().int().min(0).max(1000000).nullable().default(null),
  budget: z.string().max(200).default(""),
  scope: z.string().max(1200).default(""),
});
export type Experience = z.infer<typeof experienceSchema>;

export const educationSchema = z.object({
  id: id(),
  institution: z.string().max(160).default(""),
  course: z.string().max(160).default(""),
  level: z.string().max(60).default(""),
  start: z.string().max(20).default(""),
  end: z.string().max(20).default(""),
  status: z.string().max(60).default(""),
  notes: z.string().max(1200).default(""),
});
export type Education = z.infer<typeof educationSchema>;

export const skillSchema = z.object({
  id: id(),
  name: z.string().max(80).default(""),
  category: z.string().max(60).default(""),
  level: z.enum(SKILL_LEVELS).default("intermediário"),
  highlight: z.boolean().default(false),
});
export type Skill = z.infer<typeof skillSchema>;

export const languageSchema = z.object({
  id: id(),
  name: z.string().max(60).default(""),
  level: z.enum(LANGUAGE_LEVELS).default("intermediário"),
  certification: z.string().max(120).default(""),
});
export type Language = z.infer<typeof languageSchema>;

export const projectSchema = z.object({
  id: id(),
  title: z.string().max(160).default(""),
  description: z.string().max(3000).default(""),
  period: z.string().max(60).default(""),
  role: z.string().max(120).default(""),
  tools: z.string().max(300).default(""),
  results: z.string().max(1200).default(""),
  link: z.string().max(300).default(""),
});
export type Project = z.infer<typeof projectSchema>;

export const contactSchema = z.object({
  phone: z.string().max(40).default(""),
  email: z.string().max(120).default(""),
  city: z.string().max(120).default(""),
  linkedin: z.string().max(200).default(""),
  site: z.string().max(200).default(""),
});
export type StoryContact = z.infer<typeof contactSchema>;

export const careerSchema = z.object({
  seniority: z.string().max(120).default(""),
  sectors: z.string().max(600).default(""),
  valueProposition: z.string().max(3000).default(""),
  principles: z.string().max(2000).default(""),
  shortTerm: z.string().max(2000).default(""),
  longTerm: z.string().max(2000).default(""),
  includePlans: z.boolean().default(false),
});

export const certificationSchema = z.object({
  id: id(), title: z.string().max(200).default(""),
  issuer: z.string().max(200).default(""),
  issued: z.string().max(20).default(""), expires: z.string().max(20).default(""),
  credential: z.string().max(160).default(""),
  link: z.string().max(500).default(""), notes: z.string().max(2000).default(""),
});
export const awardSchema = z.object({
  id: id(), title: z.string().max(200).default(""),
  issuer: z.string().max(200).default(""), date: z.string().max(20).default(""),
  context: z.string().max(3000).default(""), link: z.string().max(500).default(""),
});
export const publicationSchema = z.object({
  id: id(), title: z.string().max(200).default(""),
  kind: z.string().max(80).default(""), venue: z.string().max(200).default(""),
  date: z.string().max(20).default(""), contribution: z.string().max(3000).default(""),
  link: z.string().max(500).default(""),
});

export const storySchema = z.object({
  summary: z.string().max(6000).default(""),
  objective: z.string().max(6000).default(""),
  desiredRoles: z.string().max(300).default(""),
  career: careerSchema.default({}),
  certifications: z.array(certificationSchema).max(40).default([]),
  awards: z.array(awardSchema).max(40).default([]),
  publications: z.array(publicationSchema).max(40).default([]),
  contact: contactSchema.default({ phone: "", email: "", city: "", linkedin: "", site: "" }),
  experiences: z.array(experienceSchema).max(40).default([]),
  education: z.array(educationSchema).max(40).default([]),
  skills: z.array(skillSchema).max(80).default([]),
  languages: z.array(languageSchema).max(20).default([]),
  projects: z.array(projectSchema).max(40).default([]),
});
export type Story = z.infer<typeof storySchema>;

export function emptyStory(): Story {
  return storySchema.parse({});
}

/** Parses stored jsonb tolerantly: missing/invalid pieces fall back to defaults. */
export function parseStory(raw: unknown): Story {
  const result = storySchema.safeParse(raw ?? {});
  if (result.success) return result.data;
  const base = emptyStory();
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const r = raw as Record<string, unknown>;
    if (typeof r["summary"] === "string") base.summary = (r["summary"] as string).slice(0, 6000);
    if (typeof r["objective"] === "string") base.objective = (r["objective"] as string).slice(0, 6000);
    if (typeof r["desiredRoles"] === "string") base.desiredRoles = (r["desiredRoles"] as string).slice(0, 300);
    const contact = contactSchema.safeParse(r["contact"]);
    if (contact.success) base.contact = contact.data;
    const career = careerSchema.safeParse(r["career"] ?? {});
    if (career.success) base.career = career.data;
    const itemSchemas = {
      experiences: experienceSchema,
      education: educationSchema,
      skills: skillSchema,
      languages: languageSchema,
      projects: projectSchema,
      certifications: certificationSchema,
      awards: awardSchema,
      publications: publicationSchema,
    } as const;
    for (const key of Object.keys(itemSchemas) as (keyof typeof itemSchemas)[]) {
      const value = r[key];
      if (Array.isArray(value)) {
        const schema = itemSchemas[key];
        base[key] = value
          .map((item) => schema.safeParse(item))
          .filter((p) => p.success)
          .map((p) => p.data) as never;
      }
    }
  }
  return base;
}

export const CHAPTERS = [
  { id: "apresentacao", name: "Apresentação", prompt: "Se alguém perguntasse quem é você profissionalmente, o que gostaria que essa pessoa soubesse?" },
  { id: "experiencias", name: "Experiências", prompt: "Conte sobre os lugares por onde passou e o que construiu em cada um." },
  { id: "formacao", name: "Formação", prompt: "Quais estudos, cursos e aprendizados fizeram parte do seu caminho?" },
  { id: "competencias", name: "Competências", prompt: "O que você sabe fazer bem — técnica e humanamente?" },
  { id: "idiomas", name: "Idiomas", prompt: "Em quais idiomas você se comunica?" },
  { id: "projetos", name: "Projetos", prompt: "Quais projetos, realizações e conquistas marcaram sua trajetória?" },
  { id: "certificacoes", name: "Certificações", prompt: "Quais certificações e licenças fazem parte da sua atuação? Registre emissão e validade quando houver." },
  { id: "reconhecimentos", name: "Reconhecimentos", prompt: "Quais prêmios ou distinções você recebeu? Descreva o contexto, sem transformar elogios em títulos oficiais." },
  { id: "publicacoes", name: "Publicações", prompt: "Que artigos, palestras ou produções você assina? Conte qual foi sua contribuição." },
  { id: "objetivos", name: "Objetivos", prompt: "Onde você quer chegar? Que capítulo vem a seguir?" },
] as const;
export type ChapterId = (typeof CHAPTERS)[number]["id"];

export type ChapterState = "vazio" | "rascunho" | "completo";

export function chapterState(story: Story, chapter: ChapterId): ChapterState {
  switch (chapter) {
    case "apresentacao":
      if (story.summary.trim().length >= 120) return "completo";
      return story.summary.trim() ? "rascunho" : "vazio";
    case "experiencias":
      if (story.experiences.some((e) => e.company.trim() && e.role.trim() && e.description.trim().length >= 60))
        return "completo";
      return story.experiences.length ? "rascunho" : "vazio";
    case "formacao":
      if (story.education.some((e) => e.institution.trim() && e.course.trim())) return "completo";
      return story.education.length ? "rascunho" : "vazio";
    case "competencias":
      if (story.skills.filter((s) => s.name.trim()).length >= 4) return "completo";
      return story.skills.length ? "rascunho" : "vazio";
    case "idiomas":
      return story.languages.some((l) => l.name.trim()) ? "completo" : "vazio";
    case "projetos":
      if (story.projects.some((p) => p.title.trim() && p.description.trim())) return "completo";
      return story.projects.length ? "rascunho" : "vazio";
    case "certificacoes":
      return story.certifications.some(c => c.title.trim() && c.issuer.trim()) ? "completo" : story.certifications.length ? "rascunho" : "vazio";
    case "reconhecimentos":
      return story.awards.some(a => a.title.trim() && a.issuer.trim()) ? "completo" : story.awards.length ? "rascunho" : "vazio";
    case "publicacoes":
      return story.publications.some(p => p.title.trim() && p.contribution.trim()) ? "completo" : story.publications.length ? "rascunho" : "vazio";
    case "objetivos":
      if (story.objective.trim().length >= 60) return "completo";
      return story.objective.trim() || story.desiredRoles.trim() || Object.values(story.career).some(v => typeof v === "string" && v.trim()) ? "rascunho" : "vazio";
  }
}

/** Overall completion 0-100 across the seven chapters. */
export function storyCompletion(story: Story): number {
  // Optional credentials must not penalize members whose professions do not require them.
  const core = CHAPTERS.filter(c => !["certificacoes", "reconhecimentos", "publicacoes"].includes(c.id));
  const states = core.map((c) => chapterState(story, c.id));
  const points = states.reduce((sum, s) => sum + (s === "completo" ? 1 : s === "rascunho" ? 0.5 : 0), 0);
  return Math.round((points / core.length) * 100);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** Plain-text rendering used by AI analysis and .txt export. */
export function storyToText(story: Story, name: string): string {
  const lines: string[] = [name.toUpperCase(), ""];
  const c = story.contact;
  const contactLine = [c.city, c.phone, c.email, c.linkedin, c.site].filter(Boolean).join(" · ");
  if (contactLine) lines.push(contactLine, "");
  if (story.summary.trim()) lines.push("RESUMO PROFISSIONAL", story.summary.trim(), "");
  if (story.objective.trim()) lines.push("OBJETIVO", story.objective.trim(), "");
  for (const item of careerLines(story)) lines.push(`${item.label}: ${item.value}`, "");
  if (story.experiences.length) {
    lines.push("EXPERIÊNCIAS PROFISSIONAIS");
    for (const e of story.experiences) {
      const period = `${e.start || "?"} — ${e.current ? "atual" : e.end || "?"}`;
      lines.push(`${e.role} · ${e.company} (${period})`);
      if (e.description.trim()) lines.push(e.description.trim());
      if (e.challenge.trim()) lines.push(`Desafio: ${e.challenge.trim()}`);
      if (e.action.trim()) lines.push(`Ação: ${e.action.trim()}`);
      for (const item of experienceScope(e)) lines.push(item);
      if (e.results.trim()) lines.push(`Resultados: ${e.results.trim()}`);
      if (e.tools.trim()) lines.push(`Ferramentas: ${e.tools.trim()}`);
      lines.push("");
    }
  }
  if (story.education.length) {
    lines.push("FORMAÇÃO");
    for (const e of story.education) {
      lines.push(`${e.course} — ${e.institution}${e.end ? ` (${e.end})` : ""}${e.status ? ` · ${e.status}` : ""}`);
    }
    lines.push("");
  }
  if (story.skills.length) {
    lines.push("COMPETÊNCIAS", story.skills.filter((s) => s.name.trim()).map((s) => `${s.name} (${s.level})`).join(" · "), "");
  }
  if (story.languages.length) {
    lines.push("IDIOMAS", story.languages.filter((l) => l.name.trim()).map((l) => `${l.name} — ${l.level}${l.certification ? ` (${l.certification})` : ""}`).join(" · "), "");
  }
  if (story.projects.length) {
    lines.push("PROJETOS E REALIZAÇÕES");
    for (const p of story.projects) {
      lines.push(`${p.title}${p.period ? ` (${p.period})` : ""}`);
      if (p.description.trim()) lines.push(p.description.trim());
      if (p.results.trim()) lines.push(`Resultados: ${p.results.trim()}`);
      lines.push("");
    }
  }
  for (const section of professionalSections(story)) {
    lines.push(section.title.toUpperCase());
    for (const record of section.records) lines.push(record.title, ...record.details, "");
  }
  return lines.join("\n").trim();
}

/** Member-recorded information only; ambitions are opt-in for exported documents. */
export function careerLines(story: Story): { label: string; value: string }[] {
  const c = story.career;
  const entries = [
    { label: "Nível de atuação desejado", value: c.seniority },
    { label: "Setores de interesse", value: c.sectors },
    { label: "Contribuição profissional", value: c.valueProposition },
    { label: "Princípios de atuação", value: c.principles },
    ...(c.includePlans ? [{ label: "Objetivo para os próximos 2 anos", value: c.shortTerm }, { label: "Visão para os próximos 5 anos", value: c.longTerm }] : []),
  ];
  return entries.filter(e => e.value.trim()).map(e => ({ ...e, value: e.value.trim() }));
}
export function experienceScope(e: Experience): string[] {
  return [e.teamSize !== null ? `Equipe liderada: ${e.teamSize} ${e.teamSize === 1 ? "pessoa" : "pessoas"}` : "", e.budget.trim() ? `Orçamento sob gestão: ${e.budget.trim()}` : "", e.scope.trim() ? `Escopo: ${e.scope.trim()}` : ""].filter(Boolean);
}
export function professionalSections(story: Story) {
  return [
    { title: "Certificações e licenças", records: story.certifications.filter(c => c.title.trim()).map(c => ({ id: c.id, title: c.title, details: [c.issuer, c.issued ? `Emissão: ${c.issued}` : "", c.expires ? `Validade: ${c.expires}` : "", c.credential ? `Credencial: ${c.credential}` : "", c.notes, c.link].filter(v => v.trim()) })) },
    { title: "Prêmios e reconhecimentos", records: story.awards.filter(a => a.title.trim()).map(a => ({ id: a.id, title: a.title, details: [a.issuer, a.date, a.context, a.link].filter(v => v.trim()) })) },
    { title: "Publicações e palestras", records: story.publications.filter(p => p.title.trim()).map(p => ({ id: p.id, title: p.title, details: [p.kind, p.venue, p.date, p.contribution, p.link].filter(v => v.trim()) })) },
  ].filter(s => s.records.length);
}
