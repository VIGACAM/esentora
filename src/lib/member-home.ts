import { parseStory, type ChapterId, type Story } from "./trajetoria/story";

export type HomeMaterial = { id: string; title: string; product: string; status: string; updated_at: string; content?: unknown };
export type HomeResume = { id: string; title: string; content: string; model: string | null; data: unknown; updated_at: string };
export type HomeAction = { kind: "review" | "continue" | "create" | "start" | "open"; material?: HomeMaterial; resume?: HomeResume };

export function hasStory(story: Story) {
  return Boolean(story.summary.trim() || story.experiences.some(e => e.role.trim() || e.company.trim()) || story.education.some(e => e.course.trim()) || story.skills.some(e => e.name.trim()) || story.projects.some(e => e.title.trim()));
}

export function nextHomeAction(story: Story, materials: HomeMaterial[], resumes: HomeResume[], legacyText = ""): HomeAction {
  const review = materials.find(m => ["awaiting_approval", "pending_approval", "review"].includes(m.status));
  if (review) return { kind: "review", material: review };
  const draft = materials.find(m => m.status === "draft");
  if (draft) return { kind: "continue", material: draft };
  // Saved resumes have no approval/publication state. Treat them as editable versions only.
  const resume = resumes[0];
  if (resume) return { kind: "continue", resume };
  const published = materials.find(m => ["published", "delivered"].includes(m.status));
  if (published) return { kind: "open", material: published };
  return hasStory(story) || legacyText.trim() ? { kind: "create" } : { kind: "start" };
}

export function materialState(status: string) {
  return ({ draft: "Rascunho", awaiting_approval: "Aguardando sua aprovação", pending_approval: "Aguardando sua aprovação", review: "Aguardando sua aprovação", published: "Publicado", delivered: "Entregue", archived: "Arquivado" } as Record<string, string>)[status] ?? "Em acompanhamento";
}

export type Milestone = { id: string; year: string; title: string; type: string; chapter: ChapterId; date: string; details: string; current: boolean };
export function personalMilestones(raw: unknown): Milestone[] {
  const s = parseStory(raw);
  const all: Milestone[] = [
    ...s.experiences.map(e => ({ id: e.id, year: e.start.match(/\b(?:19|20)\d{2}\b/)?.[0] ?? "", title: e.role || e.company, type: "Experiência", chapter: "experiencias" as const, date: e.start, details: [e.company, e.description].filter(Boolean).join(" · "), current: e.current })),
    ...s.education.map(e => ({ id: e.id, year: (e.end || e.start).match(/\b(?:19|20)\d{2}\b/)?.[0] ?? "", title: e.course || e.institution, type: "Formação", chapter: "formacao" as const, date: e.end || e.start, details: [e.institution, e.notes].filter(Boolean).join(" · "), current: false })),
    ...s.projects.map(e => ({ id: e.id, year: e.period.match(/\b(?:19|20)\d{2}\b/)?.[0] ?? "", title: e.title, type: "Projeto", chapter: "projetos" as const, date: e.period, details: e.description, current: false })),
  ];
  return all.filter(e => e.year && e.title.trim()).sort((a, b) => Number(b.year) - Number(a.year) || b.date.localeCompare(a.date)).slice(0, 3).reverse();
}