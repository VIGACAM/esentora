import { useState } from "react";
import { ArrowRight, Award, BookOpen, Briefcase, FolderKanban, GraduationCap, Sparkles, UserRound } from "lucide-react";

import heroPortrait from "@/assets/hero-portrait.jpg";
import projectImg from "@/assets/solution-portfolio.jpg";
import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { useAccess } from "./access-dialog";
import { delay, SectionHeading } from "./section-heading";

/** Fictitious demo data — used only to illustrate how a presence is organized. */
const TABS = [
  { id: "apresentacao", label: "Apresentação", icon: UserRound, body: "Gestora de projetos que conecta pessoas, processos e ideias para tirar planos do papel." },
  { id: "biografia", label: "Biografia", icon: BookOpen, body: "Marina começou na área administrativa e, ao longo de quinze anos, liderou equipes em projetos de educação e tecnologia, sempre com foco em clareza e colaboração." },
  { id: "formacao", label: "Formação", icon: GraduationCap, body: "Administração · Pós-graduação em Gestão de Projetos · Cursos livres em facilitação." },
  { id: "experiencias", label: "Experiências", icon: Briefcase, body: "Coordenação de projetos · Gestão de equipes multidisciplinares · Implantação de novos processos." },
  { id: "competencias", label: "Competências", icon: Sparkles, body: "Liderança · Planejamento · Comunicação · Mediação de conflitos · Visão estratégica." },
  { id: "projetos", label: "Projetos", icon: FolderKanban, body: "Programa de formação de líderes · Reestruturação do atendimento · Laboratório de ideias." },
  { id: "conquistas", label: "Conquistas", icon: Award, body: "Reconhecimento interno por inovação · Palestrante em encontro regional de gestão." },
] as const;

export function Preview() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("apresentacao");
  const current = TABS.find((t) => t.id === tab)!;
  const { openAccess } = useAccess();

  return (
    <section ref={ref} className="relative overflow-hidden py-24 sm:py-32" aria-labelledby="previa-title">
      <div className="mx-auto grid max-w-[1320px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHeading
            eyebrow="Prévia da experiência"
            title={<span id="previa-title">Veja como uma trajetória ganha forma.</span>}
            sub="Explore uma presença de exemplo e imagine a sua organizada da mesma maneira: cada parte no seu lugar, tudo conectado."
          />
          <div className="reveal mt-8" style={delay(300)}>
            <Button variant="brand" size="xl" onClick={() => openAccess("preview")}>
              Quero ver a minha prévia <ArrowRight />
            </Button>
          </div>
        </div>

        <div className="reveal-scale" style={delay(200)}>
          <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-float">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <span className="text-xs font-semibold text-muted-foreground">esentora / marina-alves</span>
              <span className="rounded-full bg-peach-soft px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-foreground">
                Demonstração fictícia
              </span>
            </div>
            <div className="grid md:grid-cols-[0.8fr_1.2fr]">
              <div className="relative bg-deep p-6 text-deep-foreground">
                <img src={heroPortrait} alt="Retrato ilustrativo da personagem fictícia Marina Alves" loading="lazy" className="aspect-square w-full rounded-t-[999px] rounded-b-2xl object-cover object-top" />
                <p className="mt-4 font-display text-3xl leading-none">Marina Alves</p>
                <p className="mt-1 text-sm text-deep-muted">Gestora de Projetos e Inovação</p>
              </div>
              <div className="p-5 sm:p-6">
                <div role="tablist" aria-label="Seções da presença de exemplo" className="flex flex-wrap gap-1.5">
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={tab === t.id}
                      onClick={() => setTab(t.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                        tab === t.id ? "bg-aqua text-deep" : "bg-muted text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <t.icon className="size-3.5" /> {t.label}
                    </button>
                  ))}
                </div>
                <div key={current.id} role="tabpanel" className="animate-in fade-in slide-in-from-bottom-2 mt-6 duration-500">
                  <h3 className="font-display text-3xl">{current.label}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{current.body}</p>
                  {current.id === "projetos" && (
                    <img src={projectImg} alt="" loading="lazy" className="mt-5 aspect-[16/8] w-full rounded-xl object-cover" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
