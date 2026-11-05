import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAdapt, RESUME_INSTRUCTIONS, validateAdaptInput } from "./resume-ai";

/** Premium-only: AI suggestions to adapt one of the caller's resumes to a job. Never edits the resume. */
export const adaptResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(validateAdaptInput)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: resume } = await supabase.from("resumes").select("id, content").eq("id", data.resumeId).maybeSingle();
    if (!resume) return { ok: false as const, error: "Currículo não encontrado." };
    if (resume.content.trim().length < 40)
      return { ok: false as const, error: "Preencha seu currículo antes de pedir sugestões." };

    const { data: premium } = await supabase.rpc("is_premium", { _user_id: userId });
    const { count } = await supabase
      .from("resume_adaptations")
      .select("id", { count: "exact", head: true })
      .eq("resume_id", resume.id);
    if (!canAdapt(premium === true, count ?? 0)) {
      return {
        ok: false as const,
        error: premium ? "Este currículo já tem 5 adaptações." : "A adaptação para vagas é exclusiva do Premium.",
      };
    }

    const { generateText, GatewayError } = await import("./ai-gateway.server");
    let text: string;
    try {
      text = await generateText(
        RESUME_INSTRUCTIONS,
        `CURRÍCULO DO CANDIDATO:\n${resume.content}\n\nVAGA: ${data.jobTitle || "(sem título)"}\nDESCRIÇÃO DA VAGA:\n${data.job}`,
      );
    } catch (error) {
      return { ok: false as const, error: error instanceof GatewayError ? error.message : "Não foi possível gerar as sugestões agora." };
    }
    const { data: saved, error } = await supabase
      .from("resume_adaptations")
      .insert({ resume_id: resume.id, user_id: userId, job_title: data.jobTitle, job_description: data.job, suggestions: text })
      .select("id")
      .single();
    if (error) return { ok: false as const, error: error.message.replace(/^[A-Z_]+:\s*/, "") };
    return { ok: true as const, id: saved.id };
  });
