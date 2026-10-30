import type { CSSProperties } from "react";
import { BadgeCheck, Network, Sprout, Telescope } from "lucide-react";

import professional from "@/assets/benefits-professional.jpg";
import { useReveal } from "@/hooks/use-reveal";
import { delay, SectionHeading } from "./section-heading";

const PILLARS = [
  { icon: BadgeCheck, title: "Credibilidade profissional", text: "Informações claras e bem apresentadas transmitem confiança." },
  { icon: Telescope, title: "Visibilidade", text: "Sua trajetória fácil de encontrar e de compartilhar." },
  { icon: Network, title: "Conexões estratégicas", text: "Um ponto de partida para conversas e parcerias." },
  { icon: Sprout, title: "Crescimento contínuo", text: "Sua presença evolui junto com a sua carreira." },
];

export function Benefits() {
  const ref = useReveal<HTMLElement>({ threshold: 0.12 });

  return (
    <section id="beneficios" ref={ref} className="relative px-3 py-10 sm:px-6 sm:py-16">
      <div className="bg-deep-gradient relative mx-auto max-w-[1380px] overflow-hidden rounded-[2rem] px-5 py-20 text-deep-foreground sm:rounded-[2.5rem] sm:px-10 lg:px-16 lg:py-28">
        {/* Animated network */}
        <svg viewBox="0 0 1200 700" className="pointer-events-none absolute inset-0 size-full opacity-60" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <path d="M-20 520 C 200 380, 380 620, 620 460 S 1000 160, 1240 260" pathLength={1} fill="none" className="draw-line stroke-aqua" strokeWidth="1.4" style={{ "--draw-delay": "200ms" } as CSSProperties} />
          <path d="M-20 600 C 260 480, 420 700, 700 540 S 1040 260, 1240 340" fill="none" className="animate-dash stroke-aqua/40" strokeWidth="1" />
          {[
            [180, 450], [620, 460], [940, 240], [1080, 300],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4" className="fill-aqua" />
          ))}
        </svg>
        <div className="blob animate-morph absolute -left-40 -top-40 size-[420px] bg-aqua/10" aria-hidden />

        <div className="relative grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading
              tone="onDeep"
              eyebrow="Benefícios"
              title={
                <>
                  Mais visibilidade.
                  <br />
                  <em className="text-aqua">Mais oportunidades.</em>
                </>
              }
              sub="Uma presença profissional bem estruturada fortalece sua credibilidade, facilita conexões e valoriza cada etapa da sua trajetória."
            />

            <ul className="mt-12 grid gap-4 sm:grid-cols-2">
              {PILLARS.map((p, i) => (
                <li
                  key={p.title}
                  className="reveal group rounded-2xl border border-deep-foreground/10 bg-deep-foreground/[0.04] p-5 transition-all duration-500 hover:-translate-y-1 hover:border-aqua/50 hover:bg-deep-foreground/[0.07]"
                  style={delay(250 + i * 120)}
                >
                  <span className="grid size-10 place-items-center rounded-full bg-aqua/15 text-aqua transition-transform duration-500 group-hover:scale-110">
                    <p.icon className="size-[18px]" />
                  </span>
                  <h3 className="mt-4 font-semibold">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-deep-muted">{p.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="reveal-scale relative mx-auto w-full max-w-[420px]" style={delay(200)}>
            <div className="absolute -inset-6 rounded-t-[999px] rounded-b-[2.5rem] border border-aqua/30" aria-hidden />
            <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[2rem]">
              <img
                src={professional}
                alt="Médico sorridente em um consultório iluminado"
                width={1024}
                height={1280}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover object-[60%_20%]"
              />
            </div>
            <div className="orb animate-float-a absolute -left-5 top-16 size-14" aria-hidden />
            <div className="orb-peach animate-float-c absolute right-8 top-6 size-6" aria-hidden />
            <div className="glass-card animate-float-b absolute -right-2 bottom-10 max-w-[220px] rounded-2xl p-4 text-foreground sm:-right-8">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Exemplo ilustrativo</p>
              <p className="mt-1 font-display text-xl leading-none">Dr. Samuel Rocha</p>
              <p className="mt-1 text-xs text-muted-foreground">Clínica médica · presença atualizada</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
