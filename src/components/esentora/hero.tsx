import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { HeroComposition } from "./hero-composition";
import { useAccess } from "./access-dialog";

const d = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

export function Hero() {
  const ref = useReveal<HTMLDivElement>({ threshold: 0.05 });
  const { openAccess } = useAccess();

  return (
    <section id="inicio" className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:min-h-[100svh] lg:pb-10 lg:pt-28">
      {/* Atmosphere */}
      <div className="bg-hero-wash pointer-events-none absolute inset-0" aria-hidden />
      <svg className="pointer-events-none absolute inset-x-0 top-24 h-[520px] w-full opacity-60" viewBox="0 0 1440 520" preserveAspectRatio="none" aria-hidden>
        <path d="M-40 420 C 260 300, 420 520, 720 360 S 1180 120, 1480 220" fill="none" className="stroke-aqua/30" strokeWidth="1.2" />
        <path d="M-40 470 C 300 360, 480 560, 760 410 S 1200 180, 1480 280" fill="none" className="stroke-sage/30" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto grid max-w-[1320px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10">
        <div ref={ref} className="max-w-xl">
          <p className="eyebrow reveal flex items-center gap-3" style={d(0)}>
            <span className="h-px w-8 bg-aqua" aria-hidden />
            Sua história, seu valor
          </p>
          <h1 className="reveal mt-6 font-display text-[clamp(3rem,7vw,6.4rem)] leading-[0.95] tracking-[-0.02em]" style={d(120)}>
            Sua história merece uma{" "}
            <span className="relative inline-block italic text-aqua-ink dark:text-aqua">
              presença.
              <svg className="absolute -bottom-2 left-0 h-3 w-full" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden>
                <path
                  d="M2 8 C 50 2, 120 12, 198 4"
                  pathLength={1}
                  fill="none"
                  className="draw-line stroke-aqua"
                  strokeWidth="3"
                  strokeLinecap="round"
                  style={{ "--draw-delay": "900ms" } as CSSProperties}
                />
              </svg>
            </span>
          </h1>
          <p className="reveal mt-7 max-w-md text-lg leading-relaxed text-muted-foreground" style={d(260)}>
            Transforme sua trajetória em uma presença profissional que comunica seu valor, destaca suas
            conquistas e amplia a maneira como o mundo conhece você.
          </p>
          <div className="reveal mt-9 flex flex-col gap-3 sm:flex-row" style={d(380)}>
            <Button variant="brand" size="xl" asChild>
              <a href="#a-esentora">
                Conheça a ESENTORA <ArrowRight />
              </a>
            </Button>
            <Button variant="soft" size="xl" onClick={() => openAccess("create")}>
              Comece gratuitamente
            </Button>
          </div>

          <a
            href="#a-esentora"
            className="reveal group mt-14 hidden items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
            style={d(520)}
          >
            <span className="relative flex h-9 w-6 justify-center rounded-full border-2 border-current pt-1.5">
              <span className="animate-scroll-dot size-1.5 rounded-full bg-aqua" />
            </span>
            Descubra a plataforma
          </a>
        </div>

        <HeroComposition />
      </div>
    </section>
  );
}
