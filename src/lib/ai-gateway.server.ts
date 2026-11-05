import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

const RUN_ID_HEADER = "X-Lovable-AIG-Run-ID";
const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1";
export const RESUME_MODEL = "openai/gpt-6-astra";

/** Request-local fetch that resends the gateway-issued run id on follow-up calls. */
function createRunIdFetch() {
  let runId: string | undefined;
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    if (runId && !headers.has(RUN_ID_HEADER)) headers.set(RUN_ID_HEADER, runId);
    const response = await fetch(input, { ...init, headers });
    runId ??= response.headers.get(RUN_ID_HEADER)?.trim() || undefined;
    return response;
  };
}

export class GatewayError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/** Streams one Responses call and returns the final text (server-only). */
export async function generateText(instructions: string, prompt: string): Promise<string> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new GatewayError("A IA não está configurada.", 401);

  const provider = createOpenAI({
    baseURL: GATEWAY_URL,
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: createRunIdFetch(),
  });

  let failure: unknown;
  const result = streamText({
    model: provider.responses(RESUME_MODEL),
    instructions,
    messages: [{ role: "user", content: prompt }],
    maxRetries: 0,
    onError: ({ error }) => {
      failure = error;
    },
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });

  let text = "";
  try {
    text = await result.text;
  } catch (error) {
    failure ??= error;
  }
  if (failure || !text.trim()) {
    const status = (failure as { statusCode?: number } | undefined)?.statusCode ?? 500;
    console.error("AI gateway error", status, failure);
    if (status === 402) throw new GatewayError("Os créditos de IA acabaram. Tente novamente mais tarde.", 402);
    if (status === 429) throw new GatewayError("Muitas solicitações agora. Aguarde um pouco e tente de novo.", 429);
    if (status === 403) throw new GatewayError("O uso da IA não está liberado no momento.", 403);
    throw new GatewayError("Não foi possível gerar as sugestões agora.", status);
  }
  return text;
}
