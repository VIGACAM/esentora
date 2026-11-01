import type { CSSProperties } from "react";
import { ArrowRight, FileText, FolderOpen, Image, Mail, StickyNote } from "lucide-react";

import portrait from "@/assets/about-person.jpg";
import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";

const SCATTER = [
  { icon: <FileText />, label: "curriculo_v7_final.pdf", c: "left-[4%] top-[8%] rotate-[-6deg]" },
  { icon: <Image />, label: "fotos do projeto", c: "right-[6%] top-[16%] rotate-[5deg]" },
  { icon: <Mail />, label: "e-mail de agradecimento", c: "left-[10%] top-[44%] rotate-[3deg]" },
  { icon: <FolderOpen />, label: "certificados", c: "right-[10%] top-[52%] rotate-[-4deg]" },
  { icon: <StickyNote />, label: "anotações soltas", c: "left-[18%] bottom-[8%] rotate-[-2deg]" },
];

export function Transformation() {
  const ref = useReveal<HTMLElement>({ threshold: 0.15 });

  return (
    <section ref={ref} className="relative py-24 sm:py-32" aria-labelledby="transformacao-title">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <h2 id="transformacao-title" className="reveal mx-auto max-w-3xl text-center font-display text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.05]">
          Não se trata de inventar uma nova história. Trata-se de{" "}
          <em className="text-aqua-ink dark:text-aqua">organizar e apresentar melhor</em> a história que já existe.
        </h2>

        <div className="mt-16 grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
          {/* Before */}
          <figure className="reveal" style={delay(150)}>
            <div className="relative h-80 overflow-hidden rounded-[1.75rem] border border-dashed border-foreground/20 bg-muted/60">
              {SCATTER.map((s) => (
                <div
                  key={s.label}
                  className={`absolute flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground shadow-soft [&_svg]:size-3.5 ${s.c}`}
                >
                  {s.icon}
                  {s.label}
                </div>
              ))}
            </div>
            <figcaption className="mt-4 text-center text-sm font-semibold text-muted-foreground">Antes: informações dispersas</figcaption>
          </figure>

          <div className="reveal grid place-items-center" style={delay(400)} aria-hidden>
            <svg viewBox="0 0 120 120" className="hidden h-40 w-28 lg:block">
              {[10, 32, 60, 88, 110].map((y, i) => (
                <path key={y} d={`M2 ${y} C 50 ${y}, 60 60, 112 60`} pathLength={1} fill="none" className="draw-line stroke-aqua/70" strokeWidth="1.4" style={{ "--draw-delay": `${500 + i * 120}ms` } as CSSProperties} />
              ))}
              <circle cx="112" cy="60" r="4" className="fill-aqua" />
            </svg>
            <span className="grid size-12 place-items-center rounded-full bg-aqua text-deep lg:-mt-2">
              <ArrowRight className="size-5 rotate-90 lg:rotate-0" />
            </span>
          </div>

          {/* After */}
          <figure className="reveal-scale" style={delay(600)}>
            <div className="h-80 overflow-hidden rounded-[1.75rem] border border-aqua/40 bg-card p-6 shadow-float">
              <div className="flex items-center gap-4">
                <img src={portrait} alt="" loading="lazy" className="size-16 rounded-full object-cover" />
                <div>
                  <p className="font-display text-2xl leading-none">Rafael Moreira</p>
                  <p className="mt-1 text-xs text-muted-foreground">Exemplo fictício · Consultor e professor</p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                Uma biografia clara, que conecta formação, experiências e projetos em uma narrativa única.
              </p>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[0.68rem] font-semibold">
                {["Biografia", "Projetos", "Presença digital"].map((t) => (
                  <span key={t} className="rounded-xl bg-secondary px-2 py-2.5 text-secondary-foreground">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-5 space-y-2">
                <div className="h-1.5 w-full rounded-full bg-aqua/60" />
                <div className="h-1.5 w-4/5 rounded-full bg-foreground/10" />
              </div>
            </div>
            <figcaption className="mt-4 text-center text-sm font-semibold">Depois: uma identidade integrada</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
