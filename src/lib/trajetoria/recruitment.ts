import { storyToText, type Story } from "./story";
import type { ChapterId } from "./story";
import type { TemplateId } from "./plans";

export const PRESENTATION_GOALS = [
  { id: "direto", label: "Leitura direta", template: "essencial", reason: "Uma coluna, seções familiares e leitura objetiva para diferentes profissões." },
  { id: "carreira", label: "Carreira consolidada", template: "profissional", reason: "Separa competências e contato da experiência, sem esconder sua trajetória." },
  { id: "lideranca", label: "Liderança", template: "executivo", reason: "Prioriza decisões, realizações e resultados que você efetivamente registrou." },
  { id: "projetos", label: "Projetos em destaque", template: "criativo", reason: "Apresenta projetos antes das experiências para evidenciar sua produção." },
  { id: "tecnico", label: "Ferramentas e prática", template: "contemporaneo", reason: "Dá espaço a ferramentas, competências e experiências, em qualquer área técnica." },
] as const satisfies readonly { id: string; label: string; template: TemplateId; reason: string }[];
export type PresentationGoal = typeof PRESENTATION_GOALS[number]["id"];

export type ReviewIssue = { id: string; chapter: ChapterId; title: string; detail: string };
export function reviewStory(story: Story): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  if (!story.contact.email.trim() && !story.contact.phone.trim()) issues.push({ id: "contato", chapter: "apresentacao", title: "Deixe um contato disponível", detail: "Informe e-mail ou telefone para permitir o retorno da empresa." });
  if (!story.summary.trim()) issues.push({ id: "resumo", chapter: "apresentacao", title: "Apresente seu perfil", detail: "Conecte sua atuação, competências reais e objetivo em um resumo objetivo." });
  if (!story.desiredRoles.trim()) issues.push({ id: "cargo", chapter: "objetivos", title: "Defina o próximo passo", detail: "Informe o cargo ou área de interesse; isso orienta a escolha do documento." });
  for (const e of story.experiences) {
    if (!e.company.trim() || !e.role.trim()) issues.push({ id: `identificacao-${e.id}`, chapter: "experiencias", title: "Identifique uma experiência", detail: "Complete organização e função, incluindo experiências autônomas e voluntárias." });
    const start = parseMonth(e.start);
    const end = parseMonth(e.end);
    if (!e.start.trim() || (!e.current && !e.end.trim())) issues.push({ id: `datas-${e.id}`, chapter: "experiencias", title: `Revise as datas · ${e.role || "Experiência"}`, detail: "Informe início e término ou indique que a atividade é atual." });
    else if (!e.current && start !== null && end !== null && end < start) issues.push({ id: `ordem-${e.id}`, chapter: "experiencias", title: "O término vem antes do início", detail: `Confirme o período de ${e.company || "esta experiência"}.` });
    if (!e.results.trim()) issues.push({ id: `resultado-${e.id}`, chapter: "experiencias", title: `Evidencie sua contribuição · ${e.role || "Experiência"}`, detail: "Descreva ação, contexto e resultado real. Um resultado qualitativo é válido; não invente métricas." });
  }
  return issues;
}

/** Only dates explicitly supplied by the member are interpreted. */
export function parseMonth(value: string): number | null {
  const text = value.trim();
  const iso = /^(\d{4})(?:-(\d{1,2}))?$/.exec(text);
  const br = /^(\d{1,2})[/-](\d{4})$/.exec(text);
  const year = Number(iso?.[1] ?? br?.[2]);
  const month = Number(iso?.[2] ?? br?.[1] ?? 1);
  if (!Number.isInteger(year) || year < 1900 || year > 2200 || !Number.isInteger(month) || month < 1 || month > 12) return null;
  return year * 12 + month - 1;
}

const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Literal evidence finder, not a semantic match or a hiring probability. */
export function findJobEvidence(story: Story, requirements: string[]) {
  const sources = [
    { label: "Apresentação", text: story.summary },
    ...story.experiences.map(e => ({ label: `${e.role} · ${e.company}`, text: [e.description, e.challenge, e.action, e.results, e.tools, e.scope].join(" ") })),
    ...story.skills.map(s => ({ label: "Competências", text: s.name })),
    ...story.education.map(e => ({ label: "Formação", text: [e.course, e.level].join(" ") })),
    ...story.languages.map(l => ({ label: "Idiomas", text: `${l.name} ${l.level}` })),
    ...story.certifications.filter(c => c.title.trim()).map(c => ({ label: `Certificação · ${c.title}`, text: [c.title, c.issuer, c.notes].join(" ") })),
    ...story.awards.filter(a => a.title.trim()).map(a => ({ label: `Reconhecimento · ${a.title}`, text: [a.title, a.context].join(" ") })),
    ...story.publications.filter(p => p.title.trim()).map(p => ({ label: `Publicação · ${p.title}`, text: [p.title, p.contribution].join(" ") })),
    ...story.projects.map(p => ({ label: p.title, text: [p.description, p.tools, p.results].join(" ") })),
  ];
  return [...new Set(requirements.map(r => r.trim()).filter(Boolean))].slice(0, 20).map(requirement => {
    const match = sources.find(s => normalize(s.text).includes(normalize(requirement)));
    return { requirement, source: match?.label ?? null, evidence: match?.text ?? null };
  });
}

export function hasResumeContent(story: Story) {
  return storyToText(story, "").trim().length > 0;
}