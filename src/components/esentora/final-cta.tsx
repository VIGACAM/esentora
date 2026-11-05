import { editorialText, liveEditorial } from "./editorial";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  BookOpen,
  Building2,
  FileText,
  FolderKanban,
  Globe,
  PenTool,
} from "lucide-react";

import horizon from "@/assets/final-horizon.jpg";
import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";
import { useAccess } from "./access-dialog";
import { Orbits, Particles } from "./motifs";

const CHIPS = liveEditorial(() => [
  {
    icon: FileText,
    label: editorialText("final-cta.001", "Currículo"),
    c: "right-[34%] top-[10%] animate-float-a",
  },
  {
    icon: Globe,
    label: editorialText("final-cta.002", "Perfil"),
    c: "right-[12%] top-[14%] animate-float-b",
  },
  {
    icon: FolderKanban,
    label: editorialText("final-cta.003", "Portfólio"),
    c: "right-[26%] top-[28%] animate-float-c",
  },
  {
    icon: BookOpen,
    label: editorialText("final-cta.004", "Identidade"),
    c: "right-[6%] top-[36%] animate-float-a",
  },
  {
    icon: PenTool,
    label: editorialText("final-cta.005", "Signature"),
    c: "right-[36%] top-[44%] animate-float-b",
  },
  {
    icon: Building2,
    label: editorialText("final-cta.006", "Business"),
    c: "right-[16%] top-[54%] animate-float-c",
  },
]);

export function FinalCta() {
  const ref = useReveal<HTMLElement>({ threshold: 0.2 });
  const { openAccess } = useAccess();

  return (
    <section ref={ref} className="px-3 pb-10 sm:px-6 sm:pb-16">
      <div className="relative mx-auto min-h-[560px] max-w-[1380px] overflow-hidden rounded-[2rem] bg-deep text-deep-foreground sm:rounded-[2.5rem]">
        <img
          src={horizon}
          alt=""
          loading="lazy"
          width={1920}
          height={912}
          className="reveal-scale absolute inset-0 size-full object-cover object-[70%_center]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-deep via-deep/80 to-deep/10"
          aria-hidden
        />
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep/90 to-transparent"
          aria-hidden
        />

        <svg
          viewBox="0 0 1200 560"
          className="pointer-events-none absolute inset-0 size-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
        >
          <path
            d="M-20 420 C 220 260, 420 500, 640 340 S 1020 120, 1220 220"
            pathLength={1}
            fill="none"
            className="draw-line stroke-aqua/70"
            strokeWidth="1.4"
            style={{ "--draw-delay": "200ms" } as CSSProperties}
          />
          <path
            d="M-20 470 C 260 330, 460 560, 700 400 S 1060 180, 1220 280"
            fill="none"
            className="animate-dash stroke-aqua/30"
            strokeWidth="1"
          />
        </svg>
        <Orbits className="pointer-events-none absolute -right-24 -top-24 hidden size-[460px] opacity-60 md:block" />
        <Particles count={18} seed={41} className="opacity-70" />

        {/* Echo of the hero trajectory nodes */}
        {CHIPS.map((c, i) => (
          <div key={c.label} className={`absolute hidden md:block ${c.c}`} aria-hidden>
            <div className="reveal-scale" style={delay(600 + i * 120)}>
              <div className="glass-node flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold">
                <span className="grid size-7 place-items-center rounded-full bg-aqua/15 text-aqua">
                  <c.icon className="size-3.5" />
                </span>
                {c.label}
              </div>
            </div>
          </div>
        ))}

        <div className="relative flex min-h-[560px] flex-col justify-end px-6 py-16 sm:px-14 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.6rem)] leading-[1.02] tracking-[-0.02em]">
              <span className="reveal-mask inline-block" style={delay(0)}>
                {editorialText("final-cta.007", "Sua trajetória já tem valor.")}
              </span>{" "}
              <em className="reveal-mask inline-block text-aqua" style={delay(220)}>
                {editorialText("final-cta.008", "Está na hora de dar a ela uma presença.")}
              </em>
            </h2>
            <ul className="reveal mt-8 flex flex-wrap gap-2 md:hidden" style={delay(400)}>
              {CHIPS.map((c) => (
                <li
                  key={c.label}
                  className="glass-node flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                >
                  <c.icon className="size-3.5 text-aqua" /> {c.label}
                </li>
              ))}
            </ul>
            <div className="reveal mt-10 flex flex-wrap items-center gap-5" style={delay(500)}>
              <Button variant="aqua" size="xl" asChild>
                <a href="#solucoes">
                  {editorialText("final-cta.009", "Conhecer as soluções")}
                  <ArrowRight />
                </a>
              </Button>
              <Button variant="onDeep" size="xl" onClick={() => openAccess("start")}>
                {editorialText("final-cta.010", "Começar minha apresentação")}
              </Button>
              <span className="relative grid size-3 place-items-center" aria-hidden>
                <span className="animate-pulse-ring absolute size-3 rounded-full bg-aqua" />
                <span className="size-2 rounded-full bg-aqua" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
