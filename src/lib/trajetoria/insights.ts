import type { Story } from "./story";
import { parseMonth } from "./recruitment";

/**
 * Deterministic résumé insights derived only from what the member recorded.
 * Never invents numbers: every highlight is computed from dates, entries or skills.
 */

export const RESUME_PALETTE = [
  { name: "Verde profundo", value: "#173D3A" },
  { name: "Verde-água", value: "#0f766e" },
  { name: "Azul-marinho", value: "#0f2a4a" },
  { name: "Grafite", value: "#1e293b" },
  { name: "Vinho", value: "#581c2b" },
  { name: "Esmeralda", value: "#14532d" },
  { name: "Terracota", value: "#7c2d12" },
  { name: "Ameixa", value: "#4c1d95" },
  { name: "Bronze", value: "#78350f" },
  { name: "Índigo", value: "#1e1b4b" },
  { name: "Ônix", value: "#09090b" },
  { name: "Rosé profundo", value: "#7a2350" },
] as const;

export const ESENTORA_SIGNATURE = "Currículo estruturado com ESENTORA · esentora.com";

export type Highlight = { value: string; label: string };
export type Pillar = { title: string; items: string[] };

const COURSE_LEVELS = ["Curso livre", "Capacitação ou workshop"];

function monthsLabel(months: number): string {
  if (months >= 12) {
    const years = Math.floor(months / 12);
    return `${years} ${years === 1 ? "ano" : "anos"}`;
  }
  return `${months} ${months === 1 ? "mês" : "meses"}`;
}

function span(start: string, end: string, current: boolean, now: number): number | null {
  const s = parseMonth(start);
  const e = current ? now : parseMonth(end);
  if (s === null || e === null || e < s) return null;
  return e - s + 1;
}

export function nowMonth(date = new Date()): number {
  return date.getFullYear() * 12 + date.getMonth();
}

/** Up to four highlights, each backed by recorded data. */
export function resumeHighlights(story: Story, now = nowMonth()): Highlight[] {
  const out: Highlight[] = [];
  const exps = story.experiences.filter((e) => e.role.trim() || e.company.trim());
  const starts = exps.map((e) => parseMonth(e.start)).filter((n): n is number => n !== null);
  if (starts.length) {
    const first = Math.min(...starts);
    const months = now - first + 1;
    if (months >= 12) {
      const y = Math.floor(first / 12);
      out.push({ value: `+${Math.floor(months / 12)} anos`, label: `de trajetória profissional desde ${y}` });
    }
  }
  let longest: { months: number; role: string; company: string } | null = null;
  for (const e of exps) {
    const m = span(e.start, e.end, e.current, now);
    if (m && (!longest || m > longest.months)) longest = { months: m, role: e.role.trim(), company: e.company.trim() };
  }
  if (longest && longest.months >= 6) {
    out.push({ value: monthsLabel(longest.months), label: [longest.role, longest.company].filter(Boolean).join(" · ") });
  }
  const companies = new Set(exps.map((e) => e.company.trim().toLowerCase()).filter(Boolean));
  if (companies.size >= 2) out.push({ value: `${companies.size} organizações`, label: "na trajetória registrada" });
  const courses = story.education.filter(e => e.course.trim() && (COURSE_LEVELS.includes(e.level) || /certifica|curso/i.test(e.level)) && /^conclu[ií]d[oa]$/i.test(e.status.trim())).length;
  const certificates = story.certifications.filter(c => c.title.trim() && c.issuer.trim()).length;
  const skills = story.skills.filter((s) => s.name.trim()).length;
  if (certificates) out.push({ value: `${certificates} ${certificates === 1 ? "credencial" : "credenciais"}`, label: "registradas na trajetória" });
  else if (courses >= 2) out.push({ value: `${courses} cursos`, label: "e certificações concluídos" });
  else if (skills >= 4) out.push({ value: `${skills} competências`, label: "técnicas e comportamentais" });
  const awards = story.awards.filter(a => a.title.trim() && a.issuer.trim()).length;
  if (out.length < 4 && awards) out.push({ value: `${awards} ${awards === 1 ? "reconhecimento" : "reconhecimentos"}`, label: "registrados na trajetória" });
  const langs = story.languages.filter((l) => l.name.trim()).length;
  if (out.length < 4 && langs >= 2) out.push({ value: `${langs} idiomas`, label: "para comunicação profissional" });
  return out.slice(0, 4);
}

/** Positioning tags: desired roles first, then highlighted skills. */
export function positioningTags(story: Story, max = 3): string[] {
  const roles = story.desiredRoles.split(/[·|,;/]+/).map((s) => s.trim()).filter(Boolean);
  const highlighted = story.skills.filter((s) => s.highlight && s.name.trim()).map((s) => s.name.trim());
  return [...new Set([...roles, ...highlighted])].slice(0, max);
}

/** Skill groups by recorded category, for the "como minha trajetória faz a diferença" panel. */
export function skillPillars(story: Story, max = 4): Pillar[] {
  const map = new Map<string, string[]>();
  for (const s of story.skills) {
    const name = s.name.trim();
    if (!name) continue;
    const cat = s.category.trim() || "Competências";
    const list = map.get(cat) ?? [];
    if (s.highlight) list.unshift(name); else list.push(name);
    map.set(cat, list);
  }
  return [...map.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, max)
    .map(([title, items]) => ({ title, items: items.slice(0, 5) }));
}
