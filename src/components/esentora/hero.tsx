import { editorialText, liveEditorial } from "./editorial";
import { useState, type CSSProperties } from "react";
import { ArrowRight, BookOpen, FileText, FolderKanban, Globe, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { HeroComposition, type HeroFormat } from "./hero-composition";
import { Particles } from "./motifs";

const d = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

const FORMATS = liveEditorial(
  () =>
    [
      { id: "curriculo", label: editorialText("hero.001", "Currículo"), icon: FileText },
      { id: "perfil", label: editorialText("hero.002", "Perfil"), icon: Globe },
      { id: "portfolio", label: editorialText("hero.003", "Portfólio"), icon: FolderKanban },
      { id: "identidade", label: editorialText("hero.004", "Identidade"), icon: BookOpen },
    ] as const satisfies readonly { id: HeroFormat; label: string; icon: unknown }[],
);

export function Hero() {
  const ref = useReveal<HTMLDivElement>({ threshold: 0.05 });
  const [format, setFormat] = useState<HeroFormat>("perfil");

  return (
    <section
      id="inicio"
      className="bg-deep-gradient relative overflow-hidden pb-24 pt-28 text-deep-foreground sm:pt-32 lg:min-h-[100svh] lg:pb-32 lg:pt-28"
    >
      <svg
        className="pointer-events-none absolute inset-0 size-full opacity-70"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <path
          d="M-40 640 C 260 520, 420 760, 720 600 S 1180 360, 1480 460"
          fill="none"
          className="stroke-aqua/25"
          strokeWidth="1.2"
        />
        <path
          d="M-40 720 C 300 600, 480 820, 760 660 S 1200 420, 1480 520"
          fill="none"
          className="stroke-sage/20"
          strokeWidth="1"
        />
      </svg>
      <div
        className="blob animate-morph pointer-events-none absolute -left-40 top-1/3 size-[420px] bg-aqua/10"
        aria-hidden
      />
      <Particles count={14} seed={7} className="opacity-60" />

      <div className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
        <div ref={ref} className="relative z-10 max-w-xl">
          <h1 className="font-display text-[clamp(3.1rem,7.2vw,6.6rem)] leading-[0.92] tracking-[-0.02em]">
            <span className="reveal-mask inline-block" style={d(0)}>
              {editorialText("hero.005", "Sua história")}
            </span>{" "}
            <span className="reveal-mask inline-block" style={d(140)}>
              {editorialText("hero.006", "merece uma")}
            </span>{" "}
            <span className="reveal-mask relative inline-block italic text-aqua" style={d(300)}>
              {editorialText("hero.007", "presença.")}
              <svg
                className="absolute -bottom-2 left-0 h-3 w-full"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M2 8 C 50 2, 120 12, 198 4"
                  pathLength={1}
                  fill="none"
                  className="draw-line stroke-aqua"
                  strokeWidth="3"
                  strokeLinecap="round"
                  style={{ "--draw-delay": "800ms" } as CSSProperties}
                />
              </svg>
            </span>
          </h1>
          <p
            className="reveal mt-8 max-w-lg text-[clamp(1.1rem,1.6vw,1.3rem)] leading-relaxed text-deep-foreground/90"
            style={d(420)}
          >
            {editorialText(
              "hero.008",
              "Transformamos sua trajetória em uma apresentação profissional, organizada, estratégica e",
            )}{" "}
            <span className="text-aqua">{editorialText("hero.009", "visualmente única.")}</span>
          </p>

          <div className="reveal mt-8" style={d(540)}>
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-deep-muted">
              {editorialText("hero.010", "Veja a mesma trajetória como")}
            </p>
            <div
              role="tablist"
              aria-label="Formatos de apresentação"
              className="mt-3 flex flex-wrap gap-2"
            >
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={format === f.id}
                  onClick={() => setFormat(f.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua [&_svg]:size-3.5",
                    format === f.id
                      ? "border-aqua bg-aqua text-deep"
                      : "border-deep-foreground/20 text-deep-foreground/80 hover:border-aqua/70 hover:text-deep-foreground",
                  )}
                >
                  <f.icon /> {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="reveal mt-9 flex flex-col gap-3 sm:flex-row" style={d(660)}>
            <Button variant="aqua" size="xl" asChild>
              <a href="#a-esentora">
                {editorialText("hero.011", "Conheça a ESENTORA")}
                <ArrowRight />
              </a>
            </Button>
            <Button variant="onDeep" size="xl" asChild>
              <a href="#solucoes">
                <Play className="!size-3.5" />{" "}
                {editorialText("hero.012", "Explore nossas soluções")}
              </a>
            </Button>
          </div>
        </div>

        <HeroComposition format={format} />
      </div>

      {/* Discreet scroll cue */}
      <a
        href="#a-esentora"
        aria-label="Rolar para conhecer a ESENTORA"
        className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 lg:block"
      >
        <span className="flex h-10 w-6 justify-center rounded-full border border-deep-foreground/30 pt-2 transition-colors hover:border-aqua">
          <span className="animate-scroll-dot size-1.5 rounded-full bg-aqua" />
        </span>
      </a>

      {/* Organic transition into the light page */}
      <svg
        className="absolute inset-x-0 -bottom-px h-16 w-full sm:h-24"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          d="M0 60 C 240 10, 520 100, 820 50 S 1260 20, 1440 50 L1440 100 L0 100 Z"
          className="fill-background"
        />
      </svg>
    </section>
  );
}
