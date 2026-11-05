import type { Story } from "./story";

/**
 * Internal resume quality score (brief §35): 0–100 across six criteria.
 * Deterministic and honest — never inflates; missing information shows as
 * real limitations with practical recommendations.
 */

export type Criterion = {
  id: string;
  name: string;
  max: number;
  score: number;
  justification: string;
  recommendations: string[];
};

export type QualityReport = {
  total: number;
  criteria: Criterion[];
};

const VAGUE = /^(trabalhei|trabalho|atuei|atuando|responsável|fazia|faço|ajudava|ajudo)[\s.,]*$/i;

export function scoreStory(story: Story): QualityReport {
  const criteria: Criterion[] = [];

  // 1. Adequação ao objetivo profissional — 25
  {
    let score = 0;
    const recs: string[] = [];
    if (story.objective.trim().length >= 60) score += 10;
    else if (story.objective.trim()) score += 5;
    if (story.desiredRoles.trim()) score += 5;
    else recs.push("Informe os cargos ou áreas que você busca.");
    if (story.summary.trim().length >= 120) score += 10;
    else if (story.summary.trim()) score += 5;
    if (score < 10) recs.push("Escreva um objetivo profissional com pelo menos duas frases.");
    if (story.summary.trim().length < 120)
      recs.push("Amplie sua apresentação: quem você é, o que construiu e o que busca.");
    criteria.push({
      id: "objetivo",
      name: "Adequação ao objetivo profissional",
      max: 25,
      score,
      justification:
        score >= 20
          ? "Objetivo e apresentação orientam a leitura do currículo."
          : "O currículo ainda não deixa claro para onde você quer ir.",
      recommendations: recs,
    });
  }

  // 2. Experiências e resultados — 25
  {
    let score = 0;
    const recs: string[] = [];
    const exps = story.experiences.filter((e) => e.company.trim() && e.role.trim());
    if (exps.length >= 1) score += 6;
    if (exps.length >= 2) score += 4;
    const withDesc = exps.filter((e) => e.description.trim().length >= 60).length;
    score += Math.min(8, withDesc * 4);
    const withResults = exps.filter((e) => e.results.trim().length >= 20).length;
    score += Math.min(5, withResults * 2.5);
    const withDates = exps.filter((e) => e.start.trim()).length;
    score += exps.length ? Math.round((withDates / exps.length) * 2) : 0;
    if (!exps.length) recs.push("Cadastre ao menos uma experiência — formal, autônoma, voluntária ou informal.");
    if (exps.length && withDesc < exps.length)
      recs.push("Descreva o contexto e as atividades de cada experiência com pelo menos duas frases.");
    if (exps.length && !withResults)
      recs.push("Registre resultados ou conquistas reais de cada experiência, mesmo sem números.");
    if (exps.some((e) => VAGUE.test(e.description.trim())))
      recs.push("Evite descrições genéricas como “responsável por…”; conte o que você efetivamente fazia.");
    criteria.push({
      id: "experiencias",
      name: "Experiências e resultados",
      max: 25,
      score: Math.round(score),
      justification: exps.length
        ? `${exps.length} experiência(s) cadastrada(s), ${withResults} com resultados descritos.`
        : "Nenhuma experiência cadastrada ainda.",
      recommendations: recs,
    });
  }

  // 3. Clareza e posicionamento — 15
  {
    let score = 0;
    const recs: string[] = [];
    const summary = story.summary.trim();
    if (summary.length >= 120 && summary.length <= 1200) score += 8;
    else if (summary) score += 4;
    if (summary.length > 1200) recs.push("Resuma a apresentação: currículos pedem objetividade.");
    const longDescs = story.experiences.filter((e) => e.description.trim().length > 1500).length;
    if (!longDescs) score += 4;
    else recs.push("Algumas experiências estão longas demais; priorize o essencial.");
    const repeated = new Set<string>();
    let dup = false;
    for (const e of story.experiences) {
      const key = e.description.trim().toLowerCase().slice(0, 80);
      if (key && repeated.has(key)) dup = true;
      repeated.add(key);
    }
    if (!dup) score += 3;
    else recs.push("Há descrições repetidas entre experiências; diferencie cada capítulo.");
    criteria.push({
      id: "clareza",
      name: "Clareza e posicionamento",
      max: 15,
      score,
      justification: "Avalia objetividade, tamanho dos textos e repetições.",
      recommendations: recs,
    });
  }

  // 4. Legibilidade e estrutura ATS — 15
  {
    let score = 0;
    const recs: string[] = [];
    const c = story.contact;
    if (c.email.trim()) score += 4;
    else recs.push("Informe um e-mail de contato.");
    if (c.phone.trim()) score += 3;
    else recs.push("Informe um telefone de contato.");
    if (c.city.trim()) score += 2;
    else recs.push("Informe sua cidade.");
    const sections = [story.summary.trim(), story.experiences.length, story.education.length, story.skills.length].filter(Boolean).length;
    score += Math.round((sections / 4) * 6);
    if (sections < 4) recs.push("Preencha resumo, experiências, formação e competências — seções reconhecidas por sistemas ATS.");
    criteria.push({
      id: "ats",
      name: "Legibilidade e estrutura ATS",
      max: 15,
      score,
      justification:
        "Avaliação técnica orientativa: empresas usam sistemas e critérios diferentes. Não é garantia de aprovação.",
      recommendations: recs,
    });
  }

  // 5. Organização visual — 10
  {
    let score = 0;
    const recs: string[] = [];
    const skills = story.skills.filter((s) => s.name.trim());
    if (skills.length >= 4) score += 4;
    else if (skills.length) score += 2;
    if (skills.length && skills.length < 4) recs.push("Cadastre pelo menos quatro competências.");
    const categorized = skills.filter((s) => s.category.trim()).length;
    if (skills.length && categorized === skills.length) score += 3;
    else if (skills.length) recs.push("Organize as competências em categorias (técnicas, comportamentais, ferramentas…).");
    if (story.languages.some((l) => l.name.trim())) score += 3;
    else recs.push("Informe seus idiomas, mesmo que apenas o português.");
    criteria.push({
      id: "organizacao",
      name: "Organização visual",
      max: 10,
      score,
      justification: "Competências classificadas e idiomas deixam o documento mais escaneável.",
      recommendations: recs,
    });
  }

  // 6. Consistência e completude — 10
  {
    let score = 0;
    const recs: string[] = [];
    const exps = story.experiences;
    const missingDates = exps.filter((e) => !e.start.trim() || (!e.current && !e.end.trim())).length;
    if (!missingDates) score += 4;
    else recs.push("Complete as datas de início e término das experiências (ou marque “trabalho aqui atualmente”).");
    if (story.education.length) score += 3;
    else recs.push("Cadastre sua formação, incluindo cursos livres e capacitações.");
    const overlaps = countOverlaps(exps);
    if (!overlaps) score += 3;
    else recs.push("Há períodos sobrepostos entre experiências; confirme se foram simultâneos.");
    criteria.push({
      id: "consistencia",
      name: "Consistência e completude",
      max: 10,
      score,
      justification: overlaps
        ? `${overlaps} sobreposição(ões) de período aguardando confirmação.`
        : "Datas e formação consistentes.",
      recommendations: recs,
    });
  }

  const total = criteria.reduce((s, c) => s + c.score, 0);
  return { total: Math.min(100, Math.round(total)), criteria };
}

function monthKey(value: string): number | null {
  const m = value.trim().match(/(\d{4})/);
  if (!m) return null;
  const month = value.match(/(\d{1,2})\D*\d{4}/)?.[1] ?? "1";
  return parseInt(m[1] ?? "0", 10) * 12 + (parseInt(month, 10) || 1);
}

function countOverlaps(exps: Story["experiences"]): number {
  const ranges: [number, number][] = [];
  for (const e of exps) {
    const s = monthKey(e.start);
    const end = e.current ? 999999 : monthKey(e.end);
    if (s && end) ranges.push([s, end]);
  }
  let overlaps = 0;
  for (let i = 0; i < ranges.length; i++)
    for (let j = i + 1; j < ranges.length; j++) {
      const a = ranges[i]!;
      const b = ranges[j]!;
      if (a[0] <= b[1] && b[0] <= a[1]) overlaps++;
    }
  return overlaps;
}
