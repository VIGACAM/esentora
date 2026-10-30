import { useState } from "react";
import { ArrowRight, Check, Info } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { PLANS, type Plan } from "./content";
import { delay, SectionHeading } from "./section-heading";
import { useAccess } from "./access-dialog";

export function Plans() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });
  const [open, setOpen] = useState<Plan | null>(null);
  const { openAccess } = useAccess();

  return (
    <section id="planos" ref={ref} className="relative bg-muted/50 py-24 sm:py-32">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <SectionHeading
          align="center"
          eyebrow="Planos"
          title="Escolha como começar"
          sub="Comece gratuitamente e evolua quando fizer sentido para você."
        />
        <p className="reveal mx-auto mt-6 flex w-fit items-center gap-2 rounded-full border border-border bg-background px-4 py-1.5 text-xs font-medium text-muted-foreground" style={delay(250)}>
          <Info className="size-3.5 text-peach" /> Valores e recursos demonstrativos, sujeitos a alteração
        </p>

        <div className="mt-14 grid items-stretch gap-5 md:grid-cols-3">
          {PLANS.map((plan, i) => {
            const featured = plan.featured;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setOpen(plan)}
                aria-label={`Ver detalhes do plano ${plan.name}`}
                className={cn(
                  "reveal lift group relative flex flex-col overflow-hidden rounded-[1.75rem] border p-7 text-left",
                  featured
                    ? "bg-deep-gradient border-transparent text-deep-foreground md:-my-4 md:py-11"
                    : "border-border bg-card",
                )}
                style={delay(150 + i * 120)}
              >
                {featured && (
                  <>
                    <div className="orb animate-float-b absolute -right-6 -top-6 size-20 opacity-80" aria-hidden />
                    <span className="mb-4 w-fit rounded-full bg-aqua px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-deep">
                      Mais completo para começar
                    </span>
                  </>
                )}
                <h3 className="font-display text-3xl">{plan.name}</h3>
                <p className={cn("mt-2 text-sm leading-relaxed", featured ? "text-deep-muted" : "text-muted-foreground")}>
                  {plan.tagline}
                </p>
                <p className="mt-7 flex items-baseline gap-2">
                  <span className="font-display text-5xl leading-none">{plan.price}</span>
                  <span className={cn("text-sm", featured ? "text-deep-muted" : "text-muted-foreground")}>{plan.period}</span>
                </p>
                <ul className="mt-7 space-y-3 text-sm">
                  {plan.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-3">
                      <Check className={cn("mt-0.5 size-4 shrink-0", featured ? "text-aqua" : "text-aqua-ink dark:text-aqua")} />
                      {h}
                    </li>
                  ))}
                </ul>
                <span
                  className={cn(
                    "mt-auto inline-flex items-center gap-2 pt-9 text-sm font-semibold",
                    featured ? "text-aqua" : "text-foreground",
                  )}
                >
                  Ver detalhes do plano
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92svh] max-w-lg overflow-y-auto rounded-3xl border-border bg-card p-0 [&>button:last-child]:text-deep-foreground">
          {open && (
            <>
              <div className="bg-deep-gradient relative overflow-hidden px-7 pb-7 pt-9 text-deep-foreground">
                <div className="orb absolute -right-8 -top-8 size-28 opacity-70" aria-hidden />
                <p className="eyebrow relative !text-aqua">Plano demonstrativo</p>
                <DialogTitle className="relative mt-2 font-display text-4xl">{open.name}</DialogTitle>
                <p className="relative mt-3 flex items-baseline gap-2">
                  <span className="font-display text-4xl leading-none">{open.price}</span>
                  <span className="text-sm text-deep-muted">{open.period}</span>
                </p>
              </div>
              <div className="px-7 pb-7 pt-6">
                <DialogDescription className="text-[0.95rem] leading-relaxed">{open.tagline}</DialogDescription>
                <h4 className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">Recursos incluídos</h4>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {open.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-aqua/25 text-aqua-ink dark:text-aqua">
                        <Check className="size-3" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <h4 className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">Condições</h4>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  {open.conditions.map((c) => (
                    <li key={c}>· {c}</li>
                  ))}
                </ul>
                <p className="mt-6 rounded-xl bg-peach-soft px-4 py-3 text-xs leading-relaxed text-foreground">
                  Valores e recursos ilustrativos. As condições definitivas serão publicadas na abertura da plataforma.
                </p>
                <Button
                  variant="brand"
                  size="xl"
                  className="mt-6 w-full"
                  onClick={() => {
                    const name = open.name;
                    setOpen(null);
                    window.setTimeout(() => openAccess({ plan: name }), 200);
                  }}
                >
                  Escolher plano {open.name}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
