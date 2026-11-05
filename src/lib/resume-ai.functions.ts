import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { DAILY_AI_LIMIT, RESUME_INSTRUCTIONS, validateResumeInput } from "./resume-ai";

export const adaptResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(validateResumeInput)
  .handler(async ({ data, context }) => {
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    const { count } = await context.supabase
      .from("ai_usage")
      .select("id", { count: "exact", head: true })
      .eq("user_id", context.userId)
      .gte("created_at", since.toISOString());
    const used = count ?? 0;
    if (used >= DAILY_AI_LIMIT) {
      return { ok: false as const, error: `Você já usou as ${DAILY_AI_LIMIT} adaptações de hoje. Volte amanhã.`, remaining: 0 };
    }

    const { generateText, GatewayError } = await import("./ai-gateway.server");
    try {
      const text = await generateText(
        RESUME_INSTRUCTIONS,
        `TRAJETÓRIA PROFISSIONAL DO CANDIDATO:\n${data.trajectory}\n\nDESCRIÇÃO DA VAGA:\n${data.job}`,
      );
      await context.supabase.from("ai_usage").insert({ user_id: context.userId });
      return { ok: true as const, text, remaining: DAILY_AI_LIMIT - used - 1 };
    } catch (error) {
      const message = error instanceof GatewayError ? error.message : "Não foi possível gerar as sugestões agora.";
      return { ok: false as const, error: message, remaining: DAILY_AI_LIMIT - used };
    }
  });
