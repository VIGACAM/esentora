import { useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check, Eye, Quote } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { SOLUTIONS, type Solution } from "./content";
import { delay, SectionHeading } from "./section-heading";
import { useAccess } from "./access-dialog";

const byId = (id: Solution["id"]) => SOLUTIONS.find((s) => s.id === id)!;

function CardShell({
  solution,
  onOpen,
  className,
  children,
  revealDelay,
}: {
  solution: Solution;
  onOpen: (s: Solution) => void;
  className?: string;
  children: ReactNode;
  revealDelay: number;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(solution)}
      className={cn(
        "reveal lift group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-left",
        className,
      )}
      style={delay(revealDelay)}
      aria-label={`Conhecer ${solution.title}`}
    >
      {children}
    </button>
  );
}

function CardFooter({ s }: { s: Solution }) {
  return (
    <div className="flex items-end justify-between gap-4 p-5 sm:p-6">
      <div>
        <h3 className="font-display text-2xl leading-tight sm:text-[1.7rem]">{s.title}</h3>
        <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground">{s.short}</p>
      </div>
      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border transition-all duration-500 group-hover:rotate-45 group-hover:border-aqua group-hover:bg-aqua group-hover:text-deep">
        <ArrowUpRight className="size-4" />
      </span>
    </div>
  );
}

export function Solutions() {
  const ref = useReveal<HTMLElement>({ threshold: 0.08 });
  const [open, setOpen] = useState<Solution | null>(null);
  const { openAccess } = useAccess();

  const cv = byId("curriculos");
  const pf = byId("portfolios");
  const st = byId("sites");
  const bio = byId("biografias");

  return (
    <section id="solucoes" ref={ref} className="relative bg-muted/50 py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Soluções"
            title="Nossas soluções"
            sub="Tudo o que você precisa, em um só lugar."
          />
          <p className="reveal max-w-sm text-sm leading-relaxed text-muted-foreground" style={delay(250)}>
            Toque em cada solução para ver uma demonstração. Os perfis exibidos são fictícios.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-6 lg:grid-cols-12">
          {/* Currículos — image + resume sheet */}
          <CardShell solution={cv} onOpen={setOpen} className="md:col-span-6 lg:col-span-7" revealDelay={100}>
            <div className="relative grid h-64 grid-cols-[1.2fr_1fr] overflow-hidden sm:h-72">
              <div className="overflow-hidden">
                <img src={cv.image} alt={cv.imageAlt} width={1024} height={768} loading="lazy" className="img-zoom size-full object-cover" />
              </div>
              <div className="relative bg-secondary/60 p-5">
                <div className="absolute inset-y-5 left-[-18%] right-5 rounded-xl bg-card p-4 shadow-float transition-transform duration-700 group-hover:-translate-y-1 group-hover:-rotate-1">
                  <p className="font-display text-lg leading-none">{cv.demo.name}</p>
                  <p className="mt-1 text-[0.65rem] text-muted-foreground">{cv.demo.role}</p>
                  <div className="mt-4 space-y-2">
                    <div className="h-1.5 w-11/12 rounded-full bg-muted" />
                    <div className="h-1.5 w-9/12 rounded-full bg-muted" />
                    <div className="h-1.5 w-10/12 rounded-full bg-muted" />
                  </div>
                  <p className="mt-4 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-aqua-ink dark:text-aqua">Experiência</p>
                  <div className="mt-2 space-y-2">
                    <div className="h-1.5 w-8/12 rounded-full bg-muted" />
                    <div className="h-1.5 w-10/12 rounded-full bg-muted" />
                  </div>
                </div>
              </div>
            </div>
            <CardFooter s={cv} />
          </CardShell>

          {/* Portfólios — tall image with project tiles */}
          <CardShell solution={pf} onOpen={setOpen} className="md:col-span-3 lg:col-span-5 lg:row-span-2" revealDelay={200}>
            <div className="relative min-h-72 flex-1 overflow-hidden">
              <img src={pf.image} alt={pf.imageAlt} width={1024} height={768} loading="lazy" className="img-zoom absolute inset-0 size-full object-cover" />
              <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2">
                {["bg-aqua/80", "bg-card/90", "bg-peach/85"].map((c, i) => (
                  <div
                    key={c}
                    className={cn("h-16 rounded-xl backdrop-blur transition-transform duration-700", c)}
                    style={{ transitionDelay: `${i * 60}ms` }}
                  >
                    <svg viewBox="0 0 60 40" className="size-full opacity-60" aria-hidden>
                      <path d={i === 1 ? "M6 30 L 22 16 L 34 24 L 54 8" : "M4 28 C 20 8, 36 34, 56 12"} fill="none" className="stroke-deep" strokeWidth="1.5" />
                    </svg>
                  </div>
                ))}
              </div>
              <span className="absolute left-4 top-4 rounded-full bg-background/85 px-3 py-1 text-[0.65rem] font-semibold backdrop-blur">
                {pf.demo.detail}
              </span>
            </div>
            <CardFooter s={pf} />
          </CardShell>

          {/* Sites — browser frame */}
          <CardShell solution={st} onOpen={setOpen} className="md:col-span-3 lg:col-span-4" revealDelay={300}>
            <div className="p-4 pb-0">
              <div className="overflow-hidden rounded-t-xl border border-b-0 border-border bg-background">
                <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
                  <span className="size-2 rounded-full bg-peach" />
                  <span className="size-2 rounded-full bg-sage" />
                  <span className="size-2 rounded-full bg-aqua" />
                  <span className="ml-2 truncate rounded-full bg-muted px-2.5 py-0.5 text-[0.6rem] text-muted-foreground">
                    {st.demo.detail}
                  </span>
                </div>
                <div className="relative h-40 overflow-hidden">
                  <img src={st.image} alt={st.imageAlt} width={1024} height={768} loading="lazy" className="img-zoom size-full object-cover object-[30%_30%]" />
                </div>
              </div>
            </div>
            <CardFooter s={st} />
          </CardShell>

          {/* Biografias — editorial quote over portrait */}
          <CardShell solution={bio} onOpen={setOpen} className="md:col-span-6 lg:col-span-3" revealDelay={400}>
            <div className="relative h-56 overflow-hidden md:h-48 lg:h-56">
              <img src={bio.image} alt={bio.imageAlt} width={768} height={1024} loading="lazy" className="img-zoom size-full object-cover object-[50%_25%]" />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/20 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 text-deep-foreground">
                <Quote className="size-4 text-aqua" />
                <p className="mt-1 font-display text-lg italic leading-snug">"Comecei pequeno, aprendi ouvindo pessoas."</p>
              </div>
            </div>
            <CardFooter s={bio} />
          </CardShell>

          {/* Preview entry point */}
          <button
            type="button"
            onClick={() => openAccess("preview")}
            className="reveal lift group relative flex min-h-72 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-deep-gradient p-6 text-left text-deep-foreground md:col-span-6 lg:col-span-12 lg:min-h-0 lg:flex-row lg:items-center"
            style={delay(500)}
          >
            <svg viewBox="0 0 600 200" className="pointer-events-none absolute inset-0 size-full opacity-50" preserveAspectRatio="none" aria-hidden>
              <path d="M0 160 C 120 60, 240 200, 360 100 S 520 40, 600 80" fill="none" className="animate-dash stroke-aqua" strokeWidth="1.2" />
            </svg>
            <div className="orb animate-float-b absolute -right-8 -top-10 size-32 opacity-80" aria-hidden />
            <div className="relative flex items-center gap-4">
              <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-aqua text-deep">
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-aqua" aria-hidden />
                <Eye className="relative size-5" />
              </span>
              <div>
                <p className="eyebrow !text-aqua">Em breve</p>
                <h3 className="mt-1 font-display text-3xl leading-tight">Experimente a prévia da sua presença</h3>
              </div>
            </div>
            <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-aqua lg:mt-0">
              Quero ver como fica <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92svh] max-w-4xl overflow-y-auto rounded-3xl border-border bg-card p-0">
          {open && (
            <div className="grid md:grid-cols-[1fr_1.05fr]">
              <div className="relative min-h-64 overflow-hidden md:min-h-[520px]">
                <img src={open.image} alt={open.imageAlt} className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/70 via-transparent to-transparent" />
                <div className="glass-card absolute inset-x-5 bottom-5 rounded-2xl p-4">
                  <span className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    Exemplo fictício
                  </span>
                  <p className="mt-1 font-display text-2xl leading-none">{open.demo.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {open.demo.role} · {open.demo.detail}
                  </p>
                </div>
              </div>
              <div className="flex flex-col p-7 sm:p-9">
                <p className="eyebrow">Solução ESENTORA</p>
                <DialogTitle className="mt-3 font-display text-4xl leading-tight">{open.title}</DialogTitle>
                <DialogDescription className="mt-3 text-[0.95rem] leading-relaxed">
                  {open.description}
                </DialogDescription>
                <ul className="mt-6 space-y-3">
                  {open.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-aqua/25 text-aqua-ink dark:text-aqua">
                        <Check className="size-3" />
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-col gap-2 pt-8 sm:flex-row">
                  <Button
                    variant="brand"
                    size="pill"
                    onClick={() => {
                      setOpen(null);
                      openAccess("preview");
                    }}
                  >
                    Experimentar <ArrowRight />
                  </Button>
                  <Button
                    variant="soft"
                    size="pill"
                    onClick={() => {
                      setOpen(null);
                      window.setTimeout(() => document.getElementById("planos")?.scrollIntoView({ behavior: "smooth" }), 220);
                    }}
                  >
                    Ver planos
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
