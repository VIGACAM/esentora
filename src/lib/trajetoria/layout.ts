import type { Story } from "./story";
import type { TemplateId } from "./plans";
import { parseMonth } from "./recruitment";
import { nowMonth } from "./insights";

/** Document density styles. Scale is applied with CSS zoom on the A4 sheet. */
export const DENSITIES = [
  { id: "compacto", label: "Compacto", scale: 0.86, detail: "Mais conteúdo por folha, ideal para síntese e trajetórias longas." },
  { id: "equilibrado", label: "Equilibrado", scale: 1, detail: "Proporção padrão de leitura, com respiro entre blocos." },
  { id: "amplo", label: "Amplo", scale: 1.08, detail: "Tipografia maior e mais espaço, para trajetórias iniciais ou leitura confortável." },
] as const;
export type Density = typeof DENSITIES[number]["id"];

export const PAGE_MODES = [
  { id: "uma", label: "1 página", detail: "Síntese: prioriza os registros mais recentes e ajusta a escala para caber em uma folha A4." },
  { id: "livre", label: "2+ páginas", detail: "Dossiê completo: todo o conteúdo, com marcas de quebra de página na prévia." },
] as const;
export type PageMode = typeof PAGE_MODES[number]["id"];

export const ONE_PAGE_LIMITS = { experiences: 4, education: 2, projects: 3, certifications: 4, awards: 3, publications: 2, skills: 14 } as const;

/** Keeps the most recent entries for the one-page synthesis (lists are already ordered by recency where relevant). */
export function trimForOnePage(story: Story): Story {
  const L = ONE_PAGE_LIMITS;
  return {
    ...story,
    experiences: story.experiences.slice(0, L.experiences),
    education: story.education.slice(0, L.education),
    projects: story.projects.slice(0, L.projects),
    certifications: story.certifications.slice(0, L.certifications),
    awards: story.awards.slice(0, L.awards),
    publications: story.publications.slice(0, L.publications),
    skills: story.skills.slice(0, L.skills),
  };
}

/** Smallest legible scale accepted when fitting a one-page document. */
export const MIN_FIT_SCALE = 0.7;
export function fitScale(naturalHeight: number, pageHeight: number, base: number): number {
  if (naturalHeight <= pageHeight) return base;
  return Math.max(MIN_FIT_SCALE, +(base * pageHeight / naturalHeight).toFixed(3));
}
export function pageCount(height: number, pageHeight: number): number {
  return Math.max(1, Math.ceil((height - 2) / pageHeight));
}

export type LayoutRecommendation = { template: TemplateId; density: Density; pages: PageMode; profile: string; reasons: string[] };

/** Deterministic recommendation built only from recorded data — never a hiring prediction. */
export function recommendLayout(story: Story, now = nowMonth()): LayoutRecommendation {
  const exps = story.experiences.filter(e => e.role.trim() || e.company.trim());
  const starts = exps.map(e => parseMonth(e.start)).filter((n): n is number => n !== null);
  const years = starts.length ? Math.floor((now - Math.min(...starts) + 1) / 12) : 0;
  const leads = exps.some(e => (e.teamSize ?? 0) > 0 || e.budget.trim()) || /diret|gerent|head|lider|c-level|execut|coordena/i.test(`${story.career.seniority} ${story.desiredRoles}`);
  const projects = story.projects.filter(p => p.title.trim()).length;
  const tools = story.skills.length + exps.filter(e => e.tools.trim()).length;
  const credentials = story.certifications.length + story.awards.length + story.publications.length;
  const volume = exps.length + story.education.length + projects + credentials;
  const reasons: string[] = [];
  let template: TemplateId = "essencial"; let profile = "Leitura direta";
  if (leads && years >= 8) { template = "executivo"; profile = "Liderança consolidada"; reasons.push(`${years} anos registrados e sinais de liderança (equipe, orçamento ou nível desejado).`); }
  else if (projects >= 2 && projects >= exps.length) { template = "criativo"; profile = "Produção e projetos"; reasons.push(`${projects} projetos registrados — vale mostrá-los antes das experiências.`); }
  else if (tools >= 8) { template = "contemporaneo"; profile = "Prática e ferramentas"; reasons.push("Muitas competências e ferramentas registradas, que ganham espaço em chips e pilares."); }
  else if (years >= 4 || exps.length >= 3) { template = "profissional"; profile = "Carreira em construção sólida"; reasons.push(`${exps.length} experiências registradas, organizadas com competências em coluna lateral.`); }
  else reasons.push(exps.length ? "Trajetória objetiva: uma coluna clara favorece a leitura rápida." : "Comece pela leitura direta enquanto sua trajetória é registrada.");
  const pages: PageMode = volume >= 9 || (years >= 10 && exps.length >= 5) ? "livre" : "uma";
  reasons.push(pages === "uma" ? "O volume atual cabe bem em 1 página de síntese." : "O volume de registros pede um dossiê de 2+ páginas para não cortar conquistas.");
  const density: Density = pages === "uma" && volume >= 6 ? "compacto" : volume <= 3 ? "amplo" : "equilibrado";
  reasons.push(density === "compacto" ? "Estilo compacto para caber tudo sem perder legibilidade." : density === "amplo" ? "Estilo amplo para dar presença ao conteúdo atual." : "Estilo equilibrado para leitura confortável.");
  return { template, density, pages, profile, reasons };
}
