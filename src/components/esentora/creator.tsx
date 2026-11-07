import { editorialText, liveEditorial } from "./editorial";
import type { CSSProperties } from "react";
import { Camera, Mail, Sparkles } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { FOUNDER } from "./content";
import { delay } from "./section-heading";
import { Orbits, Particles } from "./motifs";
import { Editable } from "./product-demos";
import { ProjetosAutorais } from "./projetos-autorais";

const TIMELINE = liveEditorial(() => [
  ...FOUNDER.journey.map((j) => ({ kind: j.kind, title: j.title })),
  { kind: "Origem", title: editorialText("creator.001", "Nasce a ESENTORA"), highlight: true },
]);

export function Creator() {
  const ref = useReveal<HTMLElement>({ threshold: 0.08 });

  return (
    <section
      ref={ref}
      id="fundador"
      className="relative overflow-x-clip py-24 sm:py-32"
      aria-labelledby="fundador-title"
    >
      <div className="mx-auto grid max-w-[1320px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        {/* Portrait space — real photo added later */}
        <div className="reveal-scale relative mx-auto w-full max-w-[400px]" style={delay(100)}>
          <Orbits className="absolute left-1/2 top-1/2 size-[130%] -translate-x-1/2 -translate-y-1/2 opacity-70" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-b-[2rem] rounded-t-[999px] border border-border bg-deep text-deep-foreground shadow-float">
            <Particles count={12} seed={53} className="opacity-60" />
            {FOUNDER.photo ? (
              <img
                src={FOUNDER.photo}
                alt={FOUNDER.name ?? "Fundador da ESENTORA"}
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center">
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="grid size-16 place-items-center rounded-full border border-dashed border-aqua/60 text-aqua">
                    <Camera className="size-6" />
                  </span>
                  <p className="max-w-[12rem] text-xs text-deep-muted">
                    {editorialText("creator.002", "Espaço reservado para a fotografia do fundador")}
                  </p>
                </div>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep via-deep/70 to-transparent p-5">
              <p className="font-display text-2xl leading-none">
                {FOUNDER.name ?? FOUNDER.namePlaceholder}
              </p>
              <p className="mt-1 text-xs text-deep-muted">
                {editorialText("creator.003", "Idealizador da ESENTORA")}
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-deep-muted">
                <Mail className="size-3.5" />{" "}
                {FOUNDER.email ? (
                  <a
                    href={`mailto:${FOUNDER.email}`}
                    className="underline-offset-2 hover:underline"
                  >
                    {FOUNDER.email}
                  </a>
                ) : (
                  <Editable className="text-deep-foreground">{FOUNDER.emailPlaceholder}</Editable>
                )}
              </p>
            </div>
          </div>
          <div className="glass-card animate-float-b absolute -right-2 top-[18%] flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold sm:-right-8">
            <Sparkles className="size-3.5 text-aqua-ink dark:text-aqua" />{" "}
            {FOUNDER.interests.join(" · ")}
          </div>
        </div>

        <div className="max-w-2xl">
          <p className="eyebrow reveal flex items-center gap-3">
            <span className="h-px w-8 bg-aqua" aria-hidden />
            {editorialText("creator.004", "Quem idealizou")}
          </p>
          <h2
            id="fundador-title"
            className="reveal-mask mt-5 font-display text-[clamp(2.2rem,4.2vw,3.7rem)] leading-[1.03]"
            style={delay(100)}
          >
            {editorialText(
              "creator.005",
              "Por trás de cada trajetória, existe alguém que acredita no seu valor.",
            )}
          </h2>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {FOUNDER.story.map((s, i) => (
              <div
                key={s.t}
                className="reveal lift rounded-2xl border border-border bg-card p-4"
                style={delay(200 + i * 120)}
              >
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-aqua-ink dark:text-aqua">
                  {s.t}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.p}</p>
              </div>
            ))}
          </div>

          <ol className="relative mt-10 space-y-4">
            <svg
              className="pointer-events-none absolute left-[0.95rem] top-2 h-[calc(100%-1rem)] w-1"
              viewBox="0 0 2 100"
              preserveAspectRatio="none"
              aria-hidden
            >
              <path
                d="M1 0 L1 100"
                pathLength={1}
                className="draw-line stroke-aqua/60"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                style={{ "--draw-delay": "400ms" } as CSSProperties}
              />
            </svg>
            {TIMELINE.map((t, i) => (
              <li
                key={t.title}
                className="reveal-right relative flex items-center gap-4"
                style={delay(350 + i * 120)}
              >
                <span
                  className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border text-xs font-bold ${"highlight" in t ? "border-aqua bg-aqua text-deep" : "border-aqua/60 bg-background"}`}
                >
                  {i + 1}
                </span>
                <div>
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    {t.kind}
                  </p>
                  <p
                    className={
                      "highlight" in t ? "font-display text-2xl leading-tight" : "font-semibold"
                    }
                  >
                    {t.title}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Authorial projects — the same idea that originated ESENTORA */}
      <div className="mx-auto mt-20 max-w-[1320px] px-5 sm:px-8">
        <div className="reveal flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="eyebrow">{editorialText("creator.006", "Projetos autorais")}</p>
            <h3 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">
              {editorialText(
                "creator.007",
                "Antes da ESENTORA, a mesma ideia: transformar informações e ideias em algo organizado e significativo.",
              )}
            </h3>
          </div>
          <p className="max-w-xs text-xs text-muted-foreground">
            {editorialText(
              "creator.008",
              "Nome e proposta de cada projeto. Status, datas e resultados aparecem apenas quando confirmados.",
            )}
          </p>
        </div>

        <div id="projetos-autorais" className="mt-10">
          <ProjetosAutorais />
        </div>

        <div className="reveal mt-12 flex flex-col items-center gap-3 border-t border-border pt-8 text-center">
          <span className="orb size-6" aria-hidden />
          <p className="font-display text-2xl italic text-aqua-ink dark:text-aqua sm:text-3xl">
            {editorialText("creator.009", "Idealizada e criada por seu fundador.")}
          </p>
        </div>
      </div>
    </section>
  );
}
