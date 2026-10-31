import type { CSSProperties } from "react";

import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";

const DIMENSIONS = [
  "Conhecimentos adquiridos",
  "Experiências vividas",
  "Desafios superados",
  "Projetos realizados",
  "Pessoas impactadas",
  "Ideias desenvolvidas",
  "Escolhas que construíram você",
];

export function Philosophy() {
  const ref = useReveal<HTMLElement>({ threshold: 0.2 });

  return (
    <section ref={ref} className="relative overflow-hidden py-24 sm:py-32" aria-labelledby="filosofia-title">
      <div className="mx-auto grid max-w-[1320px] items-center gap-16 px-5 sm:px-8 lg:grid-cols-2">
        <div className="max-w-xl">
          <p className="eyebrow reveal flex items-center gap-3">
            <span className="h-px w-8 bg-aqua" aria-hidden />
            Nossa filosofia
          </p>
          <h2 id="filosofia-title" className="reveal mt-5 font-display text-[clamp(2.3rem,4.4vw,3.9rem)] leading-[1.02]" style={delay(100)}>
            Você é muito mais do que aquilo que está escrito sobre você.
          </h2>
          <p className="reveal mt-6 text-lg leading-relaxed text-muted-foreground" style={delay(200)}>
            Ninguém é formado apenas por uma profissão, um diploma ou um cargo atual. A ESENTORA reúne as
            dimensões da sua trajetória, organiza cada informação e constrói uma representação mais completa de
            quem você é.
          </p>
          <blockquote className="reveal mt-10 border-l-2 border-aqua pl-6" style={delay(320)}>
            <p className="font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-snug">
              “Não queremos apenas apresentar o que você faz. Queremos ajudar a revelar a história de{" "}
              <em className="text-aqua-ink dark:text-aqua">quem você é.</em>”
            </p>
          </blockquote>
        </div>

        {/* Isolated dimensions converging into one identity */}
        <div className="relative mx-auto aspect-square w-full max-w-[540px]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
            <circle cx="50" cy="50" r="38" fill="none" pathLength={1} className="draw-line stroke-aqua/50" strokeWidth="0.35" style={{ "--draw-delay": "1200ms" } as CSSProperties} />
            <circle cx="50" cy="50" r="26" fill="none" className="stroke-border" strokeWidth="0.3" />
          </svg>
          <ul className="absolute inset-0">
            {DIMENSIONS.map((label, i) => {
              const a = (i / DIMENSIONS.length) * Math.PI * 2 - Math.PI / 2;
              const x = 50 + Math.cos(a) * 38;
              const y = 50 + Math.sin(a) * 38;
              return (
                <li key={label} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                  <div className="-translate-x-1/2 -translate-y-1/2">
                    <div
                      className="converge"
                      style={{ "--sx": `${Math.cos(a) * 60}px`, "--sy": `${Math.sin(a) * 60}px`, "--reveal-delay": `${300 + i * 90}ms` } as CSSProperties}
                    >
                      <span className="block max-w-[9.5rem] rounded-full border border-border bg-card px-3 py-1.5 text-center text-[0.7rem] font-semibold leading-tight shadow-soft sm:text-xs">
                        {label}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="reveal-scale" style={{ "--reveal-delay": "1500ms" } as CSSProperties}>
              <div className="grid size-28 place-items-center rounded-full bg-deep text-center text-deep-foreground shadow-float sm:size-36 dark:bg-aqua dark:text-deep">
                <span className="font-display text-2xl leading-none sm:text-3xl">
                  Você,
                  <br />
                  <em>inteiro</em>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
