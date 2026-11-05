/**
 * Centralized plan × feature matrix for Minha Trajetória (brief §24).
 * Adjust access here without rewriting the interface.
 *
 * `pro` = Premium subscription OR an active grant for Vita, Identidade or
 * Signature (the products that include professional resume delivery).
 */

export const TEMPLATE_IDS = ["essencial", "profissional", "executivo", "criativo", "contemporaneo"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const TEMPLATES: { id: TemplateId; name: string; tagline: string; ats: boolean }[] = [
  { id: "essencial", name: "Essencial", tagline: "Limpo, tradicional e direto. Leitura rápida e compatível com ATS.", ats: true },
  { id: "profissional", name: "Profissional", tagline: "Editorial contemporâneo, com hierarquia sofisticada.", ats: true },
  { id: "executivo", name: "Executivo", tagline: "Refinado e institucional. Liderança e resultados em destaque.", ats: true },
  { id: "criativo", name: "Criativo", tagline: "Expressivo e marcante, com projetos em evidência.", ats: true },
  { id: "contemporaneo", name: "Contemporâneo", tagline: "Moderno e minimalista, com forte hierarquia visual.", ats: true },
];

export type TrajetoriaFeature =
  | "chapters" // preenchimento dos capítulos
  | "aiInterview" // entrevista guiada por IA
  | "aiImprove" // melhoria de texto com comparação
  | "voice" // entrada por voz
  | "import" // importação de currículo por texto
  | "studioBasic" // prévia e exportação no modelo Essencial
  | "studioAll" // os cinco modelos, cores e foto
  | "jobFit" // análise de aderência à vaga
  | "versions" // múltiplas versões direcionadas
  | "applications"; // acompanhamento de candidaturas

const MATRIX: Record<TrajetoriaFeature, { free: boolean; pro: boolean; label: string; benefit: string }> = {
  chapters: { free: true, pro: true, label: "Capítulos da trajetória", benefit: "Conte e organize sua história completa." },
  aiInterview: { free: true, pro: true, label: "Entrevista com IA", benefit: "Perguntas contextuais que ajudam a lembrar e aprofundar." },
  aiImprove: { free: true, pro: true, label: "Melhoria de texto", benefit: "Versões organizadas do que você escreveu, sempre com sua aprovação." },
  voice: { free: false, pro: true, label: "Entrada por voz", benefit: "Conte sua história falando; a ESENTORA organiza." },
  import: { free: true, pro: true, label: "Importar currículo", benefit: "Cole o texto de um currículo existente e organize-o em capítulos." },
  studioBasic: { free: true, pro: true, label: "Modelo Essencial", benefit: "Prévia viva e PDF no modelo Essencial." },
  studioAll: { free: false, pro: true, label: "Os cinco modelos", benefit: "Profissional, Executivo, Criativo e Contemporâneo, com cores e foto." },
  jobFit: { free: false, pro: true, label: "Aderência à vaga", benefit: "Descubra como sua experiência se conecta a uma oportunidade." },
  versions: { free: false, pro: true, label: "Versões direcionadas", benefit: "Transforme sua trajetória em diferentes versões de currículo." },
  applications: { free: false, pro: true, label: "Acompanhamento de candidaturas", benefit: "Registre vagas, etapas e o currículo usado em cada uma." },
};

export function featureAllowed(feature: TrajetoriaFeature, pro: boolean): boolean {
  return pro ? MATRIX[feature].pro : MATRIX[feature].free;
}

export function featureInfo(feature: TrajetoriaFeature) {
  return MATRIX[feature];
}

export function allowedTemplates(pro: boolean): TemplateId[] {
  return pro ? [...TEMPLATE_IDS] : ["essencial"];
}

/** Products whose active grant unlocks the professional resume layer. */
export const RESUME_PRO_PRODUCTS = ["vita", "identidade", "signature"] as const;

export function hasResumePro(
  premium: boolean,
  grants: { product: string; expires_at: string | null; revoked_at: string | null }[],
  now = new Date(),
): boolean {
  if (premium) return true;
  return grants.some(
    (g) =>
      (RESUME_PRO_PRODUCTS as readonly string[]).includes(g.product) &&
      !g.revoked_at &&
      (!g.expires_at || new Date(g.expires_at) > now),
  );
}
