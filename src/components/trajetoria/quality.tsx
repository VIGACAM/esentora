import { CircleCheck, Lightbulb } from "lucide-react";

import type { QualityReport } from "@/lib/trajetoria/quality";

/** Quality panel: 0–100 score with visible criteria, justifications and recommendations (brief §35). */
export function QualityPanel({ report }: { report: QualityReport }) {
  const tone = report.total >= 75 ? "text-aqua-ink" : report.total >= 45 ? "text-peach" : "text-muted-foreground";
  return (
    <section className="grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
      <div className="rounded-3xl border border-border bg-card p-8 text-center">
        <p className="text-xs font-semibold uppercase text-muted-foreground">Qualidade do currículo</p>
        <div
          className="relative mx-auto mt-5 grid size-40 place-items-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-aqua) ${report.total * 3.6}deg, var(--color-secondary) 0deg)`,
          }}
          role="img"
          aria-label={`Pontuação ${report.total} de 100`}
        >
          <div className="grid size-32 place-items-center rounded-full bg-card">
            <span className={`font-display text-5xl ${tone}`}>{report.total}</span>
          </div>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          A referência de excelência é 90 pontos — uma meta de qualidade, nunca uma garantia de
          aprovação em processos seletivos.
        </p>
      </div>
      <div className="space-y-4">
        {report.criteria.map((c) => (
          <article key={c.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-foreground">{c.name}</h3>
              <span className="text-sm font-semibold text-aqua-ink">
                {c.score}/{c.max}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-aqua transition-[width] duration-700"
                style={{ width: `${(c.score / c.max) * 100}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{c.justification}</p>
            {!!c.recommendations.length && (
              <ul className="mt-3 space-y-1.5">
                {c.recommendations.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-xs text-foreground">
                    <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-peach" />
                    {r}
                  </li>
                ))}
              </ul>
            )}
            {!c.recommendations.length && (
              <p className="mt-3 flex items-center gap-2 text-xs text-aqua-ink">
                <CircleCheck className="size-3.5" /> Nada a ajustar neste critério.
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
