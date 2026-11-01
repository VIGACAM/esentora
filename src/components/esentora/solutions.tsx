import { useState, type ComponentType } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  Compass,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Headset,
  Image as ImageIcon,
  Info,
  MessageCircle,
  Mic,
  Palette,
  QrCode,
  Smartphone,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { CARE, PRODUCTS, type Product, type ProductId } from "./content";
import { ProductVisual } from "./product-visuals";
import { useAccess } from "./access-dialog";
import { useRegion } from "./region";
import { RegionSwitch } from "./header";
import { delay, SectionHeading } from "./section-heading";
import { Particles } from "./motifs";

/** Everything the detail window needs — shared by the six products and Care. */
type Detail = {
  id: ProductId | "care";
  name: string;
  phrase: string;
  description: string;
  ideal: string;
  receive: string;
  price: number;
  fromPrice?: boolean | undefined;
  monthly?: boolean;
  deliverables: string[];
  notes: string[];
  careNote?: string | null;
};

function fromProduct(p: Product): Detail {
  return {
    id: p.id,
    name: p.name,
    phrase: p.phrase,
    description: p.positioning,
    ideal: p.forWhom,
    receive: p.result,
    price: p.price,
    fromPrice: p.fromPrice,
    deliverables: p.deliverables,
    notes: p.notes,
    careNote:
      p.care === "none"
        ? null
        : p.care === "included"
          ? "Inclui os três primeiros meses de ESENTORA Care."
          : "ESENTORA Care disponível como opcional, por mês.",
  };
}

const CARE_DETAIL: Detail = {
  id: "care",
  name: CARE.name,
  phrase: CARE.phrase,
  description: CARE.positioning,
  ideal: CARE.forWhom,
  receive: CARE.result,
  price: CARE.price,
  monthly: true,
  deliverables: CARE.includes,
  notes: [`${CARE.availability} Não disponível para o Vita.`, CARE.excludes],
};

/** Discreet icon for each deliverable, picked by keyword. */
const ICONS: [RegExp, ComponentType<{ className?: string }>][] = [
  [/qr/i, QrCode],
  [/entrevista/i, Mic],
  [/pdf|currículo/i, FileText],
  [/biografia|narrativa|história/i, BookOpen],
  [/formação/i, GraduationCap],
  [/experiênc/i, Briefcase],
  [/competênc|especialidade|conquista/i, Sparkles],
  [/contato|redes|whatsapp|formulário/i, MessageCircle],
  [/galeria|fotografia|imagens/i, ImageIcon],
  [/projeto|portfólio|curadoria/i, FolderKanban],
  [/identidade visual|apresentação visual/i, Palette],
  [/posicionamento|orientação|organização/i, Compass],
  [/equipe/i, Users],
  [/care|suporte/i, Headset],
  [/responsiva/i, Smartphone],
  [/empresa|serviços|institucional/i, Building2],
  [/página|site|endereço/i, Globe],
  [/correç|atualiza|acompanhamento/i, Wrench],
];
const iconFor = (t: string) => ICONS.find(([re]) => re.test(t))?.[1] ?? Check;

function DetailDialog({ detail, onClose }: { detail: Detail | null; onClose: () => void }) {
  const { openAccess } = useAccess();
  const { fmt } = useRegion();

  return (
    <Dialog open={detail !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92svh] w-[calc(100%-1.5rem)] max-w-5xl gap-0 overflow-y-auto rounded-[1.75rem] border-border bg-card p-0 duration-300 md:overflow-hidden">
        {detail && (
          <div className="grid md:max-h-[88svh] md:grid-cols-[0.85fr_1.15fr]">
            {/* What you receive */}
            <aside className="relative flex flex-col gap-6 overflow-hidden bg-secondary/60 p-6 sm:p-8">
              <div className="blob animate-morph absolute -right-20 -top-20 size-64 bg-aqua/20" aria-hidden />
              <div className="relative">
                <p className="eyebrow">ESENTORA</p>
                <DialogTitle className="mt-1 font-display text-5xl font-normal leading-none sm:text-6xl">{detail.name}</DialogTitle>
                <DialogDescription className="mt-4 font-display text-xl leading-snug text-foreground">{detail.phrase}</DialogDescription>
              </div>

              <div className="relative">
                <p className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">O que você recebe</p>
                <div className="mt-3 rounded-2xl border border-border bg-background/70 p-4">
                  <ProductVisual id={detail.id} className="h-36" />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{detail.receive}</p>
              </div>

              <div className="relative mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-border pt-5">
                <div>
                  {detail.fromPrice && <p className="text-xs font-semibold text-muted-foreground">A partir de</p>}
                  <p className="text-4xl font-semibold tracking-tight">
                    {fmt(detail.price)}
                    {detail.monthly && <span className="text-base font-medium text-muted-foreground"> /mês</span>}
                  </p>
                  <p className="mt-1 inline-flex rounded-full bg-aqua/20 px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-aqua-ink dark:text-aqua">
                    {detail.monthly ? "Mensalidade" : "Pagamento único por projeto"}
                  </p>
                </div>
                <RegionSwitch className="h-9" />
              </div>
            </aside>

            {/* Details */}
            <div className="flex flex-col md:overflow-y-auto">
              <div className="space-y-7 p-6 sm:p-8">
                <p className="text-[1.02rem] leading-relaxed">{detail.description}</p>

                <div className="rounded-2xl bg-muted p-5">
                  <p className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-aqua-ink dark:text-aqua">Ideal para quem…</p>
                  <p className="mt-2 text-sm leading-relaxed">{detail.ideal}</p>
                </div>

                <div>
                  <h3 className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">O que está incluído</h3>
                  <ul className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2">
                    {detail.deliverables.map((d) => {
                      const Icon = iconFor(d);
                      return (
                        <li key={d} className="flex items-start gap-3 text-sm leading-snug">
                          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                            <Icon className="size-4" />
                          </span>
                          <span className="pt-1.5">{d}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="space-y-2 border-t border-border pt-5">
                  {detail.notes.map((n) => (
                    <p key={n} className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                      <Info className="mt-0.5 size-3.5 shrink-0" /> {n}
                    </p>
                  ))}
                  {detail.careNote && (
                    <p className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                      <Headset className="mt-0.5 size-3.5 shrink-0" /> {detail.careNote}
                      {detail.careNote.includes("opcional") && ` (${fmt(CARE.price)})`}
                    </p>
                  )}
                </div>
              </div>

              <div className="sticky bottom-0 mt-auto border-t border-border bg-card/95 p-4 backdrop-blur sm:px-8">
                <Button variant="brand" size="xl" className="w-full sm:w-auto" onClick={() => openAccess({ product: detail.name })}>
                  Quero esta solução <ArrowRight />
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ProductCard({ p, index, onOpen }: { p: Product; index: number; onOpen: () => void }) {
  const { fmt } = useRegion();
  const featured = p.featured;
  const wide = p.id === "business";

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Conhecer a solução ESENTORA ${p.name}`}
      className={cn(
        "lift group relative flex h-full w-full overflow-hidden rounded-[1.75rem] border bg-card p-6 text-left transition-colors hover:border-aqua/60",
        featured ? "border-aqua/50 lg:p-8" : "border-border",
        wide ? "flex-col gap-6 lg:flex-row lg:items-center lg:gap-10" : "flex-col",
      )}
    >
      {featured && <div className="bg-hero-wash pointer-events-none absolute inset-0" aria-hidden />}
      <div className={cn("relative flex items-center justify-between", wide && "lg:hidden")}>
        {featured ? (
          <span className="rounded-full bg-aqua/20 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-aqua-ink dark:text-aqua">
            Experiência completa
          </span>
        ) : (
          <span />
        )}
        <span className="text-xs font-semibold text-muted-foreground">0{index + 1}</span>
      </div>

      <ProductVisual
        id={p.id}
        className={cn(
          "relative transition-transform duration-700 group-hover:-translate-y-1 group-hover:scale-[1.04]",
          featured ? "my-10 h-48 lg:my-14 lg:h-60" : "my-6",
          wide && "lg:my-0 lg:h-36 lg:w-[34%] lg:shrink-0",
        )}
      />

      <div className={cn("relative flex flex-1 flex-col", wide && "lg:flex-row lg:items-center lg:justify-between lg:gap-10")}>
        <div>
          <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-muted-foreground">ESENTORA</p>
          <h3 className={cn("mt-1 font-display leading-none", featured ? "text-5xl lg:text-6xl" : "text-4xl")}>{p.name}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{p.short}</p>
        </div>

        <div className={cn("mt-auto flex items-end justify-between gap-4 pt-6", wide && "lg:mt-0 lg:gap-10 lg:pt-0")}>
          <div>
            {p.fromPrice && <p className="text-[0.66rem] font-semibold text-muted-foreground">A partir de</p>}
            <p className={cn("font-semibold tracking-tight", featured ? "text-2xl" : "text-xl")}>{fmt(p.price)}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground transition-colors duration-300 group-hover:bg-aqua group-hover:text-deep">
            Conhecer solução <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </button>
  );
}

const ORDER: ProductId[] = ["vita", "identidade", "perfil", "portfolio", "signature", "business"];
const PLACE: Record<ProductId, string> = {
  vita: "",
  identidade: "sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1",
  perfil: "",
  portfolio: "",
  signature: "",
  business: "sm:col-span-2 lg:col-span-3",
};

export function Solutions() {
  const ref = useReveal<HTMLElement>({ threshold: 0.05 });
  const [selected, setSelected] = useState<Detail | null>(null);
  const { fmt } = useRegion();

  return (
    <section id="solucoes" ref={ref} className="relative py-20 sm:py-28" aria-labelledby="solucoes-title">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Soluções"
            title={<span id="solucoes-title">Uma trajetória. Diferentes formas de apresentá-la.</span>}
          />
          <div className="reveal flex flex-col items-start gap-2 text-sm text-muted-foreground lg:items-end" style={delay(250)}>
            <RegionSwitch />
            <span className="text-xs">Valores por projeto · mesmo número em R$ e €</span>
          </div>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER.map((id) => {
            const p = PRODUCTS.find((x) => x.id === id)!;
            const i = PRODUCTS.indexOf(p);
            return (
              <li key={id} className={cn("reveal-scale", PLACE[id])} style={delay(100 + ORDER.indexOf(id) * 90)}>
                <ProductCard p={p} index={i} onOpen={() => setSelected(fromProduct(p))} />
              </li>
            );
          })}
        </ul>

        {/* Care — the only monthly service */}
        <button
          type="button"
          onClick={() => setSelected(CARE_DETAIL)}
          className="reveal group relative mt-5 flex w-full flex-col gap-6 overflow-hidden rounded-[1.75rem] bg-deep p-6 text-left text-deep-foreground sm:flex-row sm:items-center sm:justify-between sm:p-8"
          style={delay(200)}
        >
          <Particles count={10} seed={21} className="opacity-60" />
          <div className="relative flex items-center gap-5">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-aqua/15 text-aqua transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
              <Headset className="size-6" />
            </span>
            <div>
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-aqua">ESENTORA Care</p>
              <p className="mt-1 font-display text-2xl leading-tight sm:text-3xl">Sua presença continua evoluindo.</p>
            </div>
          </div>
          <div className="relative flex items-center justify-between gap-6 sm:justify-end">
            <p className="text-xl font-semibold">
              {fmt(CARE.price)} <span className="text-sm font-normal text-deep-muted">/mês</span>
            </p>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-deep-foreground/25 px-4 py-2 text-xs font-semibold transition-colors duration-300 group-hover:border-aqua group-hover:bg-aqua group-hover:text-deep">
              Conhecer solução <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </button>
      </div>

      <DetailDialog detail={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
