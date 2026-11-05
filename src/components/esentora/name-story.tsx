import { editorialText } from "./editorial";
import type { CSSProperties } from "react";

import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";
import { Orbits, Particles } from "./motifs";

export function NameStory() {
  const ref = useReveal<HTMLDivElement>({ threshold: 0.3 });
  const partsRef = useReveal<HTMLDivElement>({ threshold: 0.45 });
  const mergeRef = useReveal<HTMLDivElement>({ threshold: 0.5 });

  return (
    <section id="a-esentora" className="px-3 sm:px-6" aria-labelledby="nome-title">
      <div className="bg-deep-gradient relative mx-auto max-w-[1380px] overflow-hidden rounded-[2rem] px-6 py-20 text-deep-foreground sm:rounded-[2.5rem] sm:px-12 sm:py-28">
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 size-full"
          aria-hidden
        >
          <path
            d="M-20 600 C 240 420, 460 700, 700 520 S 1060 300, 1220 380"
            pathLength={1}
            fill="none"
            className="draw-line stroke-aqua/40"
            strokeWidth="1.2"
          />
          <path
            d="M-20 660 C 260 480, 480 760, 720 580 S 1080 360, 1220 440"
            fill="none"
            className="animate-dash stroke-sage/20"
            strokeWidth="1"
          />
        </svg>
        <Particles count={16} seed={11} className="opacity-50" />
        <div
          className="blob animate-morph absolute -right-32 -top-32 size-[380px] bg-aqua/10"
          aria-hidden
        />

        <div className="relative mx-auto max-w-5xl">
          <div ref={ref} className="mx-auto max-w-2xl text-center">
            <p className="eyebrow reveal flex items-center justify-center gap-3 !text-aqua">
              <span className="h-px w-8 bg-aqua" aria-hidden />
              {editorialText("name-story.001", "A ESENTORA")}
            </p>
            <h2
              id="nome-title"
              className="mt-5 font-display text-[clamp(2.4rem,4.8vw,4.4rem)] leading-[1.02]"
            >
              <span className="reveal-mask inline-block" style={delay(100)}>
                {editorialText("name-story.002", "Toda grande história")}
              </span>{" "}
              <span className="reveal-mask inline-block" style={delay(260)}>
                {editorialText("name-story.003", "começa com uma")}
                <em className="text-aqua">{editorialText("name-story.004", "essência.")}</em>
              </span>
            </h2>
          </div>

          {/* ESEN —— TORA, appearing in distinct moments and joined by a line */}
          <div
            ref={partsRef}
            className="relative mx-auto mt-16 grid max-w-4xl grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6"
          >
            <div className="reveal-left text-center" style={delay(150)}>
              <p className="font-display text-[clamp(2.6rem,7vw,5rem)] leading-none tracking-[0.04em] text-aqua">
                {editorialText("name-story.005", "ESEN")}
              </p>
              <p className="mt-3 text-[0.62rem] font-bold uppercase tracking-[0.24em] sm:text-[0.7rem]">
                {editorialText("name-story.006", "Essência")}
              </p>
              <p className="mx-auto mt-2 hidden max-w-[14rem] text-sm text-deep-muted sm:block">
                {editorialText("name-story.007", "o que você é")}
              </p>
            </div>

            <div className="relative h-16 w-16 sm:w-40" aria-hidden>
              <svg
                viewBox="0 0 160 60"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full overflow-visible"
              >
                <path
                  d="M2 30 C 40 6, 120 54, 158 30"
                  pathLength={1}
                  fill="none"
                  className="draw-line stroke-aqua"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                  style={{ "--draw-delay": "600ms" } as CSSProperties}
                />
                <path
                  d="M2 30 C 40 54, 120 6, 158 30"
                  pathLength={1}
                  fill="none"
                  className="draw-line stroke-sage/60"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                  style={{ "--draw-delay": "900ms" } as CSSProperties}
                />
              </svg>
              <span
                className="reveal-scale absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={delay(1300)}
              >
                <span className="orb animate-glow block size-4" />
              </span>
            </div>

            <div className="reveal-right text-center" style={delay(1000)}>
              <p className="font-display text-[clamp(2.6rem,7vw,5rem)] leading-none tracking-[0.04em] text-sage">
                {editorialText("name-story.008", "TORA")}
              </p>
              <p className="mt-3 text-[0.62rem] font-bold uppercase tracking-[0.24em] sm:text-[0.7rem]">
                {editorialText("name-story.009", "Percurso")}
              </p>
              <p className="mx-auto mt-2 hidden max-w-[14rem] text-sm text-deep-muted sm:block">
                {editorialText("name-story.010", "descoberta e orientação")}
              </p>
            </div>
          </div>

          {/* The union */}
          <div ref={mergeRef} className="relative mt-20 text-center sm:mt-24">
            <Orbits className="absolute left-1/2 top-[42%] size-[min(560px,120%)] -translate-x-1/2 -translate-y-1/2 opacity-70" />
            <div className="relative mx-auto inline-block">
              <p
                className="font-sans text-[clamp(2.4rem,9vw,7rem)] font-medium leading-none tracking-[0.18em]"
                aria-label="ESENTORA"
              >
                <span className="merge-l" aria-hidden>
                  {editorialText("name-story.011", "ESEN")}
                </span>
                <span className="merge-gap" aria-hidden />
                <span className="merge-r" aria-hidden>
                  {editorialText("name-story.012", "TOR")}
                  <svg
                    viewBox="0 0 12 14"
                    className="ml-[0.02em] inline-block h-[0.72em] w-auto align-baseline"
                    aria-hidden
                  >
                    <path
                      d="M1 13.5 L6 0.8 L11 13.5"
                      fill="none"
                      strokeWidth="1.5"
                      className="stroke-aqua"
                    />
                  </svg>
                </span>
              </p>
              <svg
                viewBox="0 0 400 20"
                className="mx-auto mt-4 h-4 w-3/4"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M4 10 C 120 2, 280 18, 396 10"
                  pathLength={1}
                  fill="none"
                  className="draw-line stroke-aqua"
                  strokeWidth="2"
                  strokeLinecap="round"
                  style={{ "--draw-delay": "1500ms" } as CSSProperties}
                />
              </svg>
            </div>
            <p className="relative mt-10 font-display text-[clamp(2rem,4.4vw,3.6rem)] italic leading-[1.05] text-aqua">
              <span className="reveal-mask inline-block" style={delay(1700)}>
                {editorialText("name-story.013", "A essência por trás")}
              </span>{" "}
              <span className="reveal-mask inline-block" style={delay(1900)}>
                {editorialText("name-story.014", "de cada trajetória.")}
              </span>
            </p>
            <p
              className="reveal mx-auto mt-16 max-w-md text-center text-xs leading-relaxed text-deep-muted/80"
              style={delay(2200)}
            >
              {editorialText(
                "name-story.015",
                "Um nome autoral. ESEN e TORA são referências conceituais da sua criação, não traduções literais.",
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
