import type { CSSProperties } from "react";
import { Plus } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";

function Half({ word, label, text, wordClass, ms }: { word: string; label: string; text: string; wordClass: string; ms: number }) {
  return (
    <div className="reveal text-center" style={delay(ms)}>
      <p className={`font-display text-[clamp(3rem,6vw,4.6rem)] leading-none tracking-[0.04em] ${wordClass}`}>{word}</p>
      <p className="mt-3 text-[0.7rem] font-bold uppercase tracking-[0.24em] text-deep-foreground">{label}</p>
      <p className="mx-auto mt-3 max-w-[17rem] text-sm leading-relaxed text-deep-muted">{text}</p>
    </div>
  );
}

export function NameStory() {
  const ref = useReveal<HTMLElement>({ threshold: 0.15 });
  const mergeRef = useReveal<HTMLDivElement>({ threshold: 0.5 });

  return (
    <section id="a-esentora" ref={ref} className="px-3 py-6 sm:px-6" aria-labelledby="nome-title">
      <div className="bg-deep-gradient relative mx-auto max-w-[1380px] overflow-hidden rounded-[2rem] px-6 py-20 text-deep-foreground sm:rounded-[2.5rem] sm:px-12 sm:py-28">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <path d="M-20 600 C 240 420, 460 700, 700 520 S 1060 300, 1220 380" pathLength={1} fill="none" className="draw-line stroke-aqua/40" strokeWidth="1.2" />
        </svg>
        <div className="blob animate-morph absolute -right-32 -top-32 size-[380px] bg-aqua/10" aria-hidden />

        <div className="relative mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow reveal flex items-center justify-center gap-3 !text-aqua">
              <span className="h-px w-8 bg-aqua" aria-hidden />A ESENTORA
            </p>
            <h2 id="nome-title" className="reveal mt-5 font-display text-[clamp(2.4rem,4.8vw,4.4rem)] leading-[1.02]" style={delay(100)}>
              Toda grande história começa com uma <em className="text-aqua">essência.</em>
            </h2>
            <p className="reveal mt-5 text-lg leading-relaxed text-deep-muted" style={delay(200)}>
              ESENTORA é um nome autoral, construído a partir de duas ideias que representam o que há de mais
              importante em cada pessoa: a essência e o percurso.
            </p>
          </div>

          {/* The two parts */}
          <div className="mt-16 grid items-start gap-10 md:grid-cols-[1fr_auto_1fr] md:gap-6">
            <Half
              word="ESEN"
              label="Essência"
              wordClass="text-aqua"
              ms={300}
              text="Inspirada na palavra latina essentia: aquilo que constitui a natureza fundamental de alguém — o que a pessoa verdadeiramente é."
            />
            <div className="reveal grid place-items-center pt-6 md:pt-8" style={delay(550)} aria-hidden>
              <span className="grid size-11 place-items-center rounded-full border border-deep-foreground/25">
                <Plus className="size-5 text-aqua" />
              </span>
            </div>
            <Half
              word="TORA"
              label="Percurso, descoberta e orientação"
              wordClass="text-sage"
              ms={700}
              text="Inspirada em referências linguísticas e culturais ligadas à exploração, ao conhecimento, à descoberta e à orientação."
            />
          </div>

          {/* The union */}
          <div ref={mergeRef} className="mt-20 text-center">
            <div className="relative mx-auto inline-block">
              <p
                className="font-sans text-[clamp(2.6rem,9vw,7rem)] font-medium leading-none tracking-[0.18em]"
                aria-label="ESENTORA"
              >
                <span className="merge-l" aria-hidden>ESEN</span>
                <span className="merge-gap" aria-hidden />
                <span className="merge-r" aria-hidden>
                  TOR
                  <svg viewBox="0 0 12 14" className="ml-[0.02em] inline-block h-[0.72em] w-auto align-baseline" aria-hidden>
                    <path d="M1 13.5 L6 0.8 L11 13.5" fill="none" strokeWidth="1.5" className="stroke-aqua" />
                  </svg>
                </span>
              </p>
              <svg viewBox="0 0 400 20" className="mx-auto mt-4 h-4 w-3/4" preserveAspectRatio="none" aria-hidden>
                <path d="M4 10 C 120 2, 280 18, 396 10" pathLength={1} fill="none" className="draw-line stroke-aqua" strokeWidth="2" strokeLinecap="round" style={{ "--draw-delay": "1900ms" } as CSSProperties} />
              </svg>
            </div>
            <p className="reveal mt-8 font-display text-[clamp(1.6rem,3vw,2.4rem)] italic text-aqua" style={delay(2200)}>
              A essência por trás de cada trajetória.
            </p>
            <p className="reveal mx-auto mt-4 max-w-xl text-lg leading-relaxed text-deep-foreground/90" style={delay(2500)}>
              Descobrir a essência de cada pessoa e transformar sua história em presença.
            </p>
          </div>

          <p className="reveal mx-auto mt-14 max-w-xl text-center text-xs leading-relaxed text-deep-muted/80" style={delay(300)}>
            ESEN e TORA não são traduções literais de palavras isoladas: são referências conceituais que
            participaram da criação autoral do nome.
          </p>
        </div>
      </div>
    </section>
  );
}
