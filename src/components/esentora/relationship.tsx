import type { CSSProperties } from "react";
import { Eye, Gem, HeartHandshake, Lock, MessageSquareQuote, MousePointerClick, Palette, RefreshCw, FolderTree, TrendingUp } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { delay, SectionHeading } from "./section-heading";

const EXPERIENCE = [
  { icon: MousePointerClick, title: "Fácil de usar", text: "Etapas guiadas, sem termos técnicos." },
  { icon: RefreshCw, title: "Autonomia para atualizar", text: "Edite quando quiser, em poucos toques." },
  { icon: Palette, title: "Personalização", text: "Seu estilo em cada detalhe." },
  { icon: FolderTree, title: "Organização", text: "Cada informação no lugar certo." },
  { icon: TrendingUp, title: "Evolução", text: "Sua presença cresce com a sua carreira." },
];

const COMMITMENTS = [
  { icon: HeartHandshake, title: "Experiência", text: "Cuidado em cada interação." },
  { icon: Eye, title: "Transparência", text: "Regras claras, sem letras miúdas." },
  { icon: Lock, title: "Privacidade", text: "Você decide o que é público." },
  { icon: Gem, title: "Qualidade", text: "Acabamento à altura da sua história." },
];

export function Relationship() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });

  return (
    <section ref={ref} className="relative py-24 sm:py-32" aria-labelledby="relacionamento-title">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Relacionamento"
              title={
                <span id="relacionamento-title">
                  Uma relação que <em className="text-aqua-ink dark:text-aqua">evolui com você.</em>
                </span>
              }
              sub="Você no controle da sua história, com uma plataforma que acompanha cada nova etapa."
            />

            <div className="mt-12 grid grid-cols-2 gap-3">
              {COMMITMENTS.map((c, i) => (
                <div
                  key={c.title}
                  className="reveal lift rounded-2xl border border-border bg-card p-4"
                  style={delay(200 + i * 100)}
                >
                  <c.icon className="size-5 text-aqua-ink dark:text-aqua" />
                  <h3 className="mt-3 text-sm font-semibold">{c.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{c.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Trajectory timeline */}
          <ol className="relative self-center">
            <svg className="pointer-events-none absolute left-[1.35rem] top-4 h-[calc(100%-2rem)] w-4" viewBox="0 0 16 400" preserveAspectRatio="none" aria-hidden>
              <path
                d="M8 0 C 14 80, 2 160, 8 240 S 14 340, 8 400"
                pathLength={1}
                fill="none"
                className="draw-line stroke-aqua"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                style={{ "--draw-delay": "300ms" } as CSSProperties}
              />
            </svg>
            {EXPERIENCE.map((e, i) => (
              <li key={e.title} className="reveal group relative flex items-start gap-5 py-4" style={delay(300 + i * 130)}>
                <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border border-border bg-background text-foreground transition-all duration-500 group-hover:scale-110 group-hover:border-aqua group-hover:bg-aqua group-hover:text-deep">
                  <e.icon className="size-[18px]" />
                </span>
                <div className="flex flex-1 flex-col gap-1 border-b border-border pb-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <h3 className="font-display text-2xl sm:text-3xl">{e.title}</h3>
                  <p className="text-sm text-muted-foreground sm:max-w-[16rem] sm:text-right">{e.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Reviews area — ready for real reviews */}
        <div className="reveal mt-24 grid gap-5 lg:grid-cols-[1fr_1.2fr]" style={delay(100)}>
          <div className="rounded-[1.75rem] border border-dashed border-border p-7 sm:p-9">
            <MessageSquareQuote className="size-6 text-aqua-ink dark:text-aqua" />
            <h3 className="mt-5 font-display text-3xl leading-tight">Avaliações</h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Este espaço está reservado para as avaliações de quem usar a ESENTORA. As primeiras
              experiências reais aparecerão aqui após a abertura da plataforma.
            </p>
          </div>
          <figure className="relative overflow-hidden rounded-[1.75rem] bg-secondary/60 p-7 sm:p-9">
            <span className="absolute right-5 top-5 rounded-full border border-border bg-background/80 px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Exemplo de depoimento
            </span>
            <blockquote className="mt-8 font-display text-2xl italic leading-snug sm:text-3xl">
              "Pela primeira vez consegui reunir formação, projetos e conquistas em um lugar que realmente me representa."
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 text-sm">
              <span className="orb size-9" aria-hidden />
              <span>
                <span className="block font-semibold">Nome do profissional</span>
                <span className="text-muted-foreground">Conteúdo ilustrativo — não é uma avaliação real</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
