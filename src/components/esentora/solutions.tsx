import { useState } from "react";
import { ArrowRight, Check, Headset, Info } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { CARE, PRODUCTS, type Product } from "./content";
import { ProductVisual } from "./product-visuals";
import { useAccess } from "./access-dialog";
import { useRegion } from "./region";
import { RegionSwitch } from "./header";
import { delay, SectionHeading } from "./section-heading";

function Price({ product, large }: { product: Product; large?: boolean }) {
  const { fmt } = useRegion();
  return (
    <div>
      {product.fromPrice && <p className="text-[0.7rem] font-semibold text-muted-foreground">A partir de</p>}
      <p className={cn("font-semibold tracking-tight", large ? "text-3xl" : "text-xl")}>{fmt(product.price)}</p>
      <p className="text-[0.7rem] text-muted-foreground">por projeto · pagamento único</p>
    </div>
  );
}

function careLine(p: Product) {
  if (p.care === "none") return null;
  if (p.care === "included") return "Inclui os três primeiros meses de ESENTORA Care.";
  return "ESENTORA Care disponível como opcional.";
}

function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { openAccess } = useAccess();
  const { fmt } = useRegion();

  return (
    <Dialog open={product !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92svh] max-w-4xl overflow-y-auto rounded-3xl border-border bg-card p-0">
        {product && (
          <div className="grid md:grid-cols-[0.9fr_1.1fr]">
            <div className="relative flex flex-col justify-between gap-8 overflow-hidden bg-secondary/60 p-7 sm:p-9">
              <div className="blob animate-morph absolute -right-20 -top-20 size-64 bg-aqua/20" aria-hidden />
              <div className="relative">
                <p className="eyebrow">ESENTORA</p>
                <DialogTitle className="mt-2 font-display text-5xl leading-none">{product.name}</DialogTitle>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.positioning}</p>
              </div>
              <ProductVisual id={product.id} className="relative h-44" />
              <div className="relative flex items-end justify-between gap-4">
                <Price product={product} large />
                <RegionSwitch className="h-9" />
              </div>
            </div>

            <div className="p-7 sm:p-9">
              <DialogDescription className="font-display text-2xl leading-snug text-foreground">“{product.phrase}”</DialogDescription>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">Para quem é</dt>
                  <dd className="mt-1 text-sm leading-relaxed">{product.forWhom}</dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">Resultado</dt>
                  <dd className="mt-1 text-sm leading-relaxed">{product.result}</dd>
                </div>
              </dl>

              <h3 className="mt-7 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">O que você recebe</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {product.deliverables.map((d) => (
                  <li key={d} className="flex gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-aqua-ink dark:text-aqua" /> {d}
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2 rounded-2xl border border-border p-4">
                {product.notes.map((n) => (
                  <p key={n} className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                    <Info className="mt-0.5 size-3.5 shrink-0" /> {n}
                  </p>
                ))}
                {careLine(product) && (
                  <p className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                    <Headset className="mt-0.5 size-3.5 shrink-0" /> {careLine(product)}{" "}
                    {product.care === "optional" && `(${fmt(CARE.price)} por mês)`}
                  </p>
                )}
              </div>

              <Button variant="brand" size="xl" className="mt-7 w-full sm:w-auto" onClick={() => openAccess({ product: product.name })}>
                {product.cta} <ArrowRight />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Solutions() {
  const ref = useReveal<HTMLElement>({ threshold: 0.05 });
  const [selected, setSelected] = useState<Product | null>(null);
  const { fmt } = useRegion();

  return (
    <section id="solucoes" ref={ref} className="relative py-24 sm:py-32" aria-labelledby="solucoes-title">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Soluções"
            title={<span id="solucoes-title">Uma trajetória. Diferentes formas de apresentá-la.</span>}
            sub="Escolha a experiência que melhor representa o que você deseja construir."
          />
          <div className="reveal flex items-center gap-3 text-sm text-muted-foreground" style={delay(250)}>
            Preços em <RegionSwitch />
          </div>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p, i) => (
            <li key={p.id} className="reveal" style={delay(100 + i * 80)}>
              <button
                type="button"
                onClick={() => setSelected(p)}
                className={cn(
                  "lift group flex h-full w-full flex-col rounded-[1.75rem] border bg-card p-6 text-left",
                  p.kind === "personalizada" ? "border-aqua/40" : "border-border",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em]",
                      p.kind === "personalizada" ? "bg-aqua/20 text-aqua-ink dark:text-aqua" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {p.kind === "personalizada" ? "Construção personalizada" : "Solução documental"}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">0{i + 1}</span>
                </div>

                <ProductVisual id={p.id} className="my-7 transition-transform duration-700 group-hover:scale-[1.03]" />

                <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-muted-foreground">ESENTORA</p>
                <h3 className="mt-1 font-display text-4xl leading-none">{p.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.phrase}</p>

                <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                  <Price product={p} />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground transition-colors group-hover:bg-aqua group-hover:text-deep">
                    Saiba mais <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>

        <p className="reveal mt-6 text-center text-sm text-muted-foreground" style={delay(200)}>
          Todas as soluções são contratadas por projeto — não são mensalidades. O valor é o mesmo em reais e em euros.
        </p>

        {/* Care */}
        <div className="reveal mt-14 overflow-hidden rounded-[2rem] bg-deep text-deep-foreground" style={delay(150)}>
          <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div className="flex gap-5">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-aqua/15 text-aqua">
                <Headset className="size-6" />
              </span>
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-aqua">ESENTORA {CARE.name}</p>
                <p className="mt-2 font-display text-3xl leading-tight">{CARE.phrase}</p>
                <p className="mt-4 text-2xl font-semibold">
                  {fmt(CARE.price)} <span className="text-sm font-normal text-deep-muted">por mês</span>
                </p>
              </div>
            </div>
            <div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {CARE.includes.map((c) => (
                  <li key={c} className="flex gap-2 text-sm text-deep-foreground/90">
                    <Check className="mt-0.5 size-4 shrink-0 text-aqua" /> {c}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs leading-relaxed text-deep-muted">{CARE.availability} Não disponível para o Vita.</p>
              <p className="mt-1 text-xs leading-relaxed text-deep-muted">{CARE.excludes}</p>
            </div>
          </div>
        </div>
      </div>

      <ProductDialog product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
