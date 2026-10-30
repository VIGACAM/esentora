import type { CSSProperties } from "react";
import { Award, Briefcase, Cpu, FolderKanban, GraduationCap, LayoutGrid, LifeBuoy, Palette, Sparkles } from "lucide-react";

import aboutPerson from "@/assets/about-person.jpg";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { delay, SectionHeading } from "./section-heading";

const DIFFERENTIALS = [
  { icon: Cpu, title: "Tecnologia com propósito", text: "Ferramentas simples que trabalham a favor da sua história." },
  { icon: Palette, title: "Personalização", text: "Cada presença com o tom, as cores e a ordem que fazem sentido para você." },
  { icon: LayoutGrid, title: "Organização centralizada", text: "Formação, experiências e projetos reunidos em um só lugar." },
  { icon: LifeBuoy, title: "Suporte", text: "Uma equipe por perto para orientar cada etapa." },
];

const CHIPS = [
  { icon: GraduationCap, label: "Formação", pos: "md:left-[-6%] md:top-[14%]" },
  { icon: Briefcase, label: "Experiências", pos: "md:right-[-10%] md:top-[26%]" },
  { icon: FolderKanban, label: "Projetos", pos: "md:left-[-10%] md:top-[56%]" },
  { icon: Award, label: "Conquistas", pos: "md:right-[-6%] md:top-[66%]", peach: true },
  { icon: Sparkles, label: "Habilidades", pos: "md:left-[22%] md:bottom-[-5%]" },
];

export function About() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="a-esentora" ref={ref} className="relative py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1320px] items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr_0.95fr] lg:gap-12">
        {/* Institutional copy */}
        <div>
          <SectionHeading
            eyebrow="A ESENTORA"
            title={
              <>
                Mais do que <em className="text-aqua-ink dark:text-aqua">um currículo.</em>
              </>
            }
            sub="Uma plataforma completa para a sua presença profissional."
          />
          <p className="reveal mt-6 max-w-md leading-relaxed text-muted-foreground" style={delay(300)}>
            A ESENTORA nasceu para transformar a maneira como as pessoas organizam, apresentam e
            compartilham suas trajetórias — com clareza, cuidado e identidade própria.
          </p>
        </div>

        {/* Person + trajectory composition */}
        <div className="reveal-scale relative mx-auto w-full max-w-[380px]" style={delay(150)}>
          <svg viewBox="0 0 400 500" className="pointer-events-none absolute -inset-8 z-0 hidden size-[calc(100%+4rem)] md:block" aria-hidden>
            <path
              d="M40 90 C 120 20, 300 40, 360 140 S 300 380, 200 420 S 40 420, 30 300"
              pathLength={1}
              fill="none"
              className="draw-line stroke-aqua"
              strokeWidth="1.5"
              style={{ "--draw-delay": "400ms" } as CSSProperties}
            />
          </svg>
          <div className="blob animate-morph absolute -inset-4 bg-aqua/20 dark:bg-aqua/10" aria-hidden />
          <div className="relative z-10 overflow-hidden rounded-t-[999px] rounded-b-[2rem] border-4 border-card shadow-float">
            <img
              src={aboutPerson}
              alt="Estudante universitária sorrindo, carregando um caderno"
              width={768}
              height={1024}
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="orb animate-float-a absolute -right-3 top-2 z-20 size-12" aria-hidden />
          <ul className="relative z-20 mt-6 flex flex-wrap justify-center gap-2 md:absolute md:inset-0 md:mt-0 md:block">
            {CHIPS.map((c, i) => (
              <li
                key={c.label}
                className={cn("md:absolute", c.pos)}
              >
                <span
                  className={cn(
                    "reveal glass-card inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold",
                    i % 2 ? "md:animate-float-b" : "md:animate-float-a",
                  )}
                  style={{ ...delay(400 + i * 120), animationDelay: `${i * 400}ms` }}
                >
                  <c.icon className={cn("size-3.5", c.peach ? "text-peach" : "text-aqua-ink dark:text-aqua")} />
                  {c.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Differentials */}
        <ul className="relative space-y-2 lg:pl-4">
          <span className="absolute bottom-6 left-[1.6rem] top-6 hidden w-px bg-border lg:block" aria-hidden />
          {DIFFERENTIALS.map((item, i) => (
            <li
              key={item.title}
              className="reveal group relative flex gap-4 rounded-2xl p-3 transition-colors hover:bg-card lg:pl-4"
              style={delay(200 + i * 120)}
            >
              <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border border-border bg-background text-aqua-ink transition-all duration-500 group-hover:border-aqua group-hover:bg-aqua group-hover:text-deep dark:text-aqua dark:group-hover:text-deep">
                <item.icon className="size-[18px]" />
              </span>
              <div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
