/** Resume tool plan rules (also enforced by database triggers). */
export const FREE_RESUMES_PER_MONTH = 2;
export const ADAPTATIONS_PER_RESUME = 5;
/** Premium prices: same number in BRL and EUR, only the symbol changes (render with formatPrice). */
export const PREMIUM_PRICES = { monthly: 19.9, yearly: 199 } as const;

export const MAX_FIELD_CHARS = 10000;
export const MIN_FIELD_CHARS = 40;

export function canCreateResume(isPremium: boolean, createdThisMonth: number) {
  return isPremium || createdThisMonth < FREE_RESUMES_PER_MONTH;
}

export function canAdapt(isPremium: boolean, adaptationsForResume: number) {
  return isPremium && adaptationsForResume < ADAPTATIONS_PER_RESUME;
}

/** Premium counts while the paid period has not ended, even after cancellation. */
export function isPremiumActive(sub: { current_period_end: string } | null | undefined, now = new Date()) {
  return !!sub && new Date(sub.current_period_end).getTime() > now.getTime();
}

export function validateAdaptInput(input: { resumeId: string; jobTitle: string; job: string }) {
  const resumeId = String(input?.resumeId ?? "");
  const jobTitle = String(input?.jobTitle ?? "").trim().slice(0, 200);
  const job = String(input?.job ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(resumeId)) throw new Error("Currículo inválido.");
  if (job.length < MIN_FIELD_CHARS) throw new Error("Cole a descrição da vaga com um pouco mais de detalhe.");
  if (job.length > MAX_FIELD_CHARS) throw new Error(`A descrição aceita até ${MAX_FIELD_CHARS} caracteres.`);
  return { resumeId, jobTitle, job };
}

export const RESUME_INSTRUCTIONS = `Você é um consultor de currículos da ESENTORA. Responda sempre em português do Brasil.
Sua tarefa: sugerir como adaptar o currículo do candidato para a vaga, usando SOMENTE informações presentes no currículo enviado.

Regras obrigatórias:
- Nunca invente empresas, cargos, datas, números, resultados, certificações, ferramentas ou idiomas.
- Se a vaga pede algo que não aparece no currículo, diga "Não consta no seu currículo" e não sugira incluir.
- Se algo aparece de forma vaga, peça que o candidato confirme antes de usar.
- Não prometa contratação nem aprovação.
- Use palavras-chave da vaga apenas quando correspondem a experiências reais.
- Estas são sugestões: o candidato revisa e decide o que aplicar.

Formato (texto simples, sem tabelas nem markdown; cada título em uma linha própria terminando com dois-pontos):
Resumo direcionado:
(2 a 4 frases, só com fatos do currículo)

Requisitos que se conectam ao seu currículo:
- requisito — trecho do currículo que comprova

Requisitos para confirmar com você:
- requisito — por que precisa de confirmação

Requisitos que não constam:
- requisito

Como reescrever suas experiências:
- sugestão de frase, sempre baseada no que foi informado

Palavras-chave para usar com honestidade:
- palavra-chave`;
