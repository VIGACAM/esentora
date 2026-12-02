import { z } from "zod";

const s = (max = 600) => z.string().trim().max(max).catch("");
const list = <T extends z.ZodTypeAny>(item: T, max = 15) => z.array(item).max(40).catch([]).transform(a => a.slice(0, max));

export const adaptationSchema = z.object({
  resumo: s(1200),
  comprovados: list(z.object({ requisito: s(), evidencia: s() })),
  transferiveis: list(z.object({ requisito: s(), competencia: s(), como_apresentar: s() })),
  esclarecer: list(z.object({ requisito: s(), pergunta: s() })),
  prioridades: list(z.object({ item: s(), motivo: s() }), 8),
  reescritas: list(z.object({ original: s(1200), sugestao: s(1200) }), 8),
  competencias_destaque: list(s(80), 12),
  palavras_chave: list(s(80), 20),
});
export type JobAdaptation = z.infer<typeof adaptationSchema>;

/** Parses the model's JSON; returns null when it is not usable so the raw text can be shown instead. */
export function parseAdaptation(text: string): JobAdaptation | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = adaptationSchema.safeParse(JSON.parse(match[0]));
    if (!parsed.success) return null;
    const a = parsed.data;
    const clean = {
      ...a,
      comprovados: a.comprovados.filter(x => x.requisito),
      transferiveis: a.transferiveis.filter(x => x.requisito && x.competencia),
      esclarecer: a.esclarecer.filter(x => x.requisito),
      prioridades: a.prioridades.filter(x => x.item),
      reescritas: a.reescritas.filter(x => x.original && x.sugestao),
      competencias_destaque: a.competencias_destaque.filter(Boolean),
      palavras_chave: a.palavras_chave.filter(Boolean),
    };
    return clean.resumo || clean.comprovados.length || clean.transferiveis.length ? clean : null;
  } catch {
    return null;
  }
}
