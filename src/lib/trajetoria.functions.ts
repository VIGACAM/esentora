import { parseAdaptation } from "./trajetoria/job-adaptation";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { parseStory, storySchema, storyToText, CHAPTERS } from "./trajetoria/story";
import { hasResumePro } from "./trajetoria/plans";

const TRUTH_RULES = `Regras obrigatórias:
- Responda e escreva sempre em português do Brasil, inclusive o resumo profissional.
- Nunca invente empresas, cargos, datas, números, resultados, certificações, ferramentas, idiomas ou competências.
- Use SOMENTE informações que a pessoa forneceu. Se algo estiver vago, pergunte em vez de presumir.
- Não prometa contratação, aprovação em processos seletivos ou resultados profissionais.
- Sugestões são sempre para revisão: a pessoa decide o que aplicar.
- Responda sempre em português do Brasil.`;

export const saveStory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ story: storySchema }).parse(v))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ story: data.story as unknown as Json, updated_at: new Date().toISOString() })
      .eq("id", context.userId);
    if (error) throw new Error("Não foi possível salvar sua trajetória.");
    return { ok: true };
  });

/** Contextual interview: one question at a time, aware of everything already told. */
export const storyAssistant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z
      .object({
        chapter: z.enum(CHAPTERS.map((c) => c.id) as [string, ...string[]]),
        story: storySchema,
        answer: z.string().max(8000).default(""),
        history: z.array(z.object({ q: z.string().max(1000), a: z.string().max(4000) })).max(30).default([]),
      })
      .parse(v),
  )
  .handler(async ({ context, data }) => {
    const chapter = CHAPTERS.find((c) => c.id === data.chapter)!;
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("name, professional_area, professional_status, goal")
      .eq("id", context.userId)
      .single();
    const { generateText, GatewayError } = await import("./ai-gateway.server");
    const known = storyToText(data.story, profile?.name ?? "a pessoa");
    const history = data.history.map((h) => `Pergunta: ${h.q}\nResposta: ${h.a}`).join("\n\n");
    const prompt = `PERFIL: ${profile?.name ?? ""} · ${profile?.professional_area ?? ""} · ${profile?.professional_status ?? ""} · objetivo: ${profile?.goal ?? ""}

CAPÍTULO ATUAL: ${chapter.name} — pergunta inicial: "${chapter.prompt}"

O QUE A PESSOA JÁ CONTOU (toda a trajetória):
${known || "(nada ainda)"}

CONVERSA NESTE CAPÍTULO ATÉ AGORA:
${history || "(início da conversa)"}

ÚLTIMA RESPOSTA DA PESSOA:
${data.answer || "(a pessoa ainda não respondeu)"}

Sua tarefa: faça a PRÓXIMA pergunta da entrevista. Regras:
- Uma única pergunta, curta e acolhedora, que aprofunde ou cubra uma lacuna real do capítulo atual.
- Nunca repita algo já respondido; reconheça brevemente o que a pessoa disse antes de perguntar.
- Se a resposta mencionar algo vago (ex.: "trabalhei 5 anos numa empresa"), pergunte o que ela fazia, como começou, se houve evolução, quais resultados.
- Se o capítulo estiver bem coberto, diga isso em uma frase e sugira o próximo capítulo em vez de perguntar.
- Não numere, não use listas, não dê parabéns genéricos.`;
    try {
      const text = await generateText(
        `Você é um entrevistador profissional da ESENTORA conduzindo uma conversa para conhecer a trajetória de uma pessoa.\n${TRUTH_RULES}`,
        prompt,
      );
      return { ok: true as const, question: text.trim() };
    } catch (error) {
      return {
        ok: false as const,
        error: error instanceof GatewayError ? error.message : "Não foi possível continuar a conversa agora.",
      };
    }
  });

/** Improves a text the user wrote; the suggestion is stored separately, never applied automatically. */
export const improveStoryText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z
      .object({
        chapter: z.string().max(40),
        field: z.string().max(60).default(""),
        text: z.string().trim().min(20).max(8000),
        mode: z.enum(["organizar", "resumir", "detalhar", "objetivo", "estrategico", "gramatica"]).default("organizar"),
      })
      .parse(v),
  )
  .handler(async ({ context, data }) => {
    const modes: Record<string, string> = {
      organizar: "Organize o texto em uma versão profissional e bem estruturada",
      resumir: "Resuma o texto mantendo os fatos essenciais",
      detalhar: "Reorganize o texto destacando melhor os detalhes já informados (sem adicionar fatos novos)",
      objetivo: "Torne o texto mais objetivo e direto",
      estrategico: "Crie uma versão mais estratégica, com foco no posicionamento profissional",
      gramatica: "Corrija gramática e clareza sem mudar o conteúdo",
    };
    const { generateText, GatewayError } = await import("./ai-gateway.server");
    try {
      const suggestion = await generateText(
        `Você é um consultor de narrativa profissional da ESENTORA.\n${TRUTH_RULES}\n${modes[data.mode]}. Preserve a verdade, a personalidade e a intenção original. Retorne apenas o texto revisado, sem comentários.`,
        `CAPÍTULO: ${data.chapter}\n\nTEXTO ORIGINAL DA PESSOA:\n${data.text}`,
      );
      await context.supabase.from("story_suggestions").insert({
        user_id: context.userId,
        chapter: data.chapter,
        field: data.field,
        original: data.text,
        suggestion: suggestion.trim(),
      });
      return { ok: true as const, suggestion: suggestion.trim() };
    } catch (error) {
      return {
        ok: false as const,
        error: error instanceof GatewayError ? error.message : "Não foi possível melhorar o texto agora.",
      };
    }
  });

async function requireResumePro(supabase: any, userId: string): Promise<boolean> {
  const [{ data: premium }, { data: grants }] = await Promise.all([
    supabase.rpc("is_premium", { _user_id: userId }),
    supabase.from("access_grants").select("product, expires_at, revoked_at"),
  ]);
  return hasResumePro(premium === true, grants ?? []);
}

/** Premium/Vita: fit analysis between the story and a job posting. */
export const analyzeJobFit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z
      .object({
        jobTitle: z.string().trim().max(200).default(""),
        job: z.string().trim().min(40).max(10000),
        story: storySchema,
        map: z.string().max(6000).optional(),
      })
      .parse(v),
  )
  .handler(async ({ context, data }) => {
    if (!(await requireResumePro(context.supabase, context.userId)))
      return { ok: false as const, error: "A análise de aderência faz parte do Vita e do Premium." };
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("name")
      .eq("id", context.userId)
      .single();
    const { generateText, GatewayError } = await import("./ai-gateway.server");
    try {
      const text = await generateText(
        `Você é um recrutador e consultor de carreira da ESENTORA. Sua tarefa é adaptar a apresentação da pessoa para uma vaga, valorizando as competências REAIS e úteis que ela já possui.\n${TRUTH_RULES}\nNão confunda ausência de informação com ausência de competência: quando um requisito não estiver comprovado, faça uma pergunta.\nCompetência transferível = algo que a pessoa REGISTROU e que é útil para o requisito, mesmo com outro nome ou em outro contexto (ex.: atendimento em loja → relacionamento com clientes). Sempre cite o trecho registrado que sustenta a conexão.\nResponda SOMENTE com JSON válido (sem markdown) neste formato:\n{"resumo":"2 a 4 frases em 1ª pessoa implícita, só com fatos registrados, conectadas à vaga","comprovados":[{"requisito":"","evidencia":"trecho registrado"}],"transferiveis":[{"requisito":"","competencia":"o que a pessoa registrou","como_apresentar":"frase honesta para o currículo"}],"esclarecer":[{"requisito":"","pergunta":"pergunta objetiva para a pessoa"}],"prioridades":[{"item":"experiência, projeto ou competência registrada","motivo":"por que destacar para esta vaga"}],"reescritas":[{"original":"trecho registrado","sugestao":"versão alinhada à vaga sem novos fatos"}],"competencias_destaque":["competência registrada útil para a vaga"],"palavras_chave":["termo da vaga sustentado pela trajetória"]}`,
        `TRAJETÓRIA DA PESSOA:\n${storyToText(data.story, profile?.name ?? "")}\n\nVAGA: ${data.jobTitle || "(sem título)"}\nDESCRIÇÃO:\n${data.job}${data.map ? `\n\nMAPA LITERAL JÁ CALCULADO (use como ponto de partida, corrija se necessário):\n${data.map}` : ""}`,
      );
      const adaptation = parseAdaptation(text);
      await context.supabase.from("story_suggestions").insert({
        user_id: context.userId,
        chapter: "vaga",
        field: data.jobTitle,
        original: data.job.slice(0, 2000),
        suggestion: text.trim(),
      });
      return { ok: true as const, analysis: adaptation ? "" : text.trim(), adaptation };
    } catch (error) {
      return {
        ok: false as const,
        error: error instanceof GatewayError ? error.message : "Não foi possível analisar a vaga agora.",
      };
    }
  });

/** Imports an existing resume pasted as text and structures it into chapters for review. */
export const importStoryText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ text: z.string().trim().min(80).max(30000) }).parse(v))
  .handler(async ({ context, data }) => {
    const { generateText, GatewayError } = await import("./ai-gateway.server");
    try {
      const text = await generateText(
        `Você organiza currículos em dados estruturados para a ESENTORA.\n${TRUTH_RULES}\nExtraia apenas o que estiver explícito no texto. Campos não encontrados ficam vazios.\nIDIOMA OBRIGATÓRIO: escreva todos os textos (resumo, objetivo, descrições, resultados, cursos, competências) em português do Brasil. Se o currículo estiver em outro idioma, traduza fielmente para o português, sem acrescentar nem omitir fatos. Nomes de empresas, instituições, ferramentas e links permanecem como no original. Datas ambíguas ficam como estão escritas.\nResponda SOMENTE com um objeto JSON neste formato exato (sem markdown):\n{"summary":"","objective":"","desiredRoles":"","contact":{"phone":"","email":"","city":"","linkedin":"","site":""},"experiences":[{"company":"","role":"","bond":"","location":"","modality":"","start":"","end":"","current":false,"description":"","tools":"","results":""}],"education":[{"institution":"","course":"","level":"","start":"","end":"","status":"","notes":""}],"skills":[{"name":"","category":"","level":"intermediário","highlight":false}],"languages":[{"name":"","level":"intermediário","certification":""}],"projects":[{"title":"","description":"","period":"","role":"","tools":"","results":"","link":""}]}`,
        `CURRÍCULO PARA ORGANIZAR:\n${data.text}`,
      );
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) return { ok: false as const, error: "Não consegui identificar as seções deste currículo." };
      let raw: unknown;
      try {
        raw = JSON.parse(match[0]);
      } catch {
        return { ok: false as const, error: "A leitura do currículo veio incompleta. Tente novamente." };
      }
      const story = parseStory(raw);
      const found =
        story.experiences.length + story.education.length + story.skills.length + (story.summary.trim() ? 1 : 0);
      if (!found) return { ok: false as const, error: "Não encontrei informações profissionais neste texto." };
      return { ok: true as const, story };
    } catch (error) {
      return {
        ok: false as const,
        error: error instanceof GatewayError ? error.message : "Não foi possível importar agora.",
      };
    }
  });

/** Saves a generated resume version (model, target job, quality score). */
export const saveResumeVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z
      .object({
        title: z.string().trim().min(1).max(160),
        model: z.string().max(40),
        jobTitle: z.string().max(200).default(""),
        score: z.number().int().min(0).max(100),
        story: storySchema,
      })
      .parse(v),
  )
  .handler(async ({ context, data }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("name")
      .eq("id", context.userId)
      .single();
    const { data: saved, error } = await context.supabase
      .from("resumes")
      .insert({
        user_id: context.userId,
        title: data.title,
        content: storyToText(data.story, profile?.name ?? ""),
        model: data.model,
        job_title: data.jobTitle,
        score: data.score,
        data: data.story as unknown as Json,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message.replace(/^[A-Z_]+:\s*/, ""));
    return { ok: true as const, id: saved.id };
  });
