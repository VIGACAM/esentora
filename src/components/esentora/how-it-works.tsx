import type { CSSProperties } from "react";
import { FileText, PenTool } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { STEPS } from "./content";
import { delay, SectionHeading } from "./section-heading";

export function HowItWorks() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });

  return (
    <section id="como-funciona" ref={ref} className="relative overflow-hidden bg-secondary/40 py-24 sm:py-32" aria-labelledby="como-title">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Como funciona"
          title={<span id="como-title">Da sua história à sua presença, passo a passo.</span>}
          sub="Um percurso claro, acompanhado do início ao fim — e nada é publicado sem a sua aprovação."
        />

        <ol className="relative mt-16 grid gap-10 md:grid-cols-3 lg:grid-cols-6 lg:gap-6">
          {/* The connecting path */}
          <svg className="pointer-events-none absolute left-0 top-6 hidden h-6 w-full lg:block" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden>
            <path d="M40 12 C 200 0, 320 24, 500 12 S 820 0, 960 12" pathLength={1} fill="none" className="draw-line stroke-aqua" strokeWidth="1.5" style={{ "--draw-delay": "300ms" } as CSSProperties} />
          </svg>
          <span className="absolute bottom-4 left-6 top-4 w-px bg-aqua/40 md:hidden" aria-hidden />

          {STEPS.map((s, i) => (
            <li key={s.title} className="reveal relative flex gap-5 lg:block" style={delay(200 + i * 120)}>
              <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border border-aqua bg-background font-display text-xl">
                {i + 1}
              </span>
              <div className="lg:mt-6">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-5 md:grid-cols-2">
          <div className="reveal rounded-[1.75rem] border border-border bg-card p-7" style={delay(150)}>
            <FileText className="size-6 text-aqua-ink dark:text-aqua" />
            <h3 className="mt-4 font-display text-3xl">Soluções documentais</h3>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Vita · Perfil · Portfólio</p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Você envia suas informações e materiais; nós organizamos tudo em uma apresentação clara, com estrutura
              e acabamento profissional.
            </p>
          </div>
          <div className="reveal rounded-[1.75rem] border border-aqua/40 bg-card p-7" style={delay(250)}>
            <PenTool className="size-6 text-aqua-ink dark:text-aqua" />
            <h3 className="mt-4 font-display text-3xl">Construções personalizadas</h3>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Identidade · Signature · Business</p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Começam com uma entrevista e envolvem curadoria, escrita e direção visual. A ESENTORA participa
              ativamente da construção da sua história.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
