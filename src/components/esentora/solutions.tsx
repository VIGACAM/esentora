import { editorialText } from "./editorial";
import { useEffect, useState, type ComponentType } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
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
import { CARE, PROCESS_BY_KIND, PRODUCTS, type Product, type ProductId } from "./content";
import { DemoTag, ProductDemo } from "./product-demos";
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
  process: readonly string[];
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
    process: PROCESS_BY_KIND[p.kind],
    careNote:
      p.care === "none"
        ? null
        : p.care === "included"
          ? "Inclui os três primeiros meses de ESENTORA Care."
          : "ESENTORA Care disponível como opcional, por mês.",
  };
}

const careDetail = (): Detail => ({
  id: "care",
  name: CARE.name,
  phrase: CARE.phrase,
  description: CARE.positioning,
  ideal: CARE.forWhom,
  receive: CARE.result,
  price: CARE.price,
  monthly: true,
  deliverables: CARE.includes,
  process: [
    "Você solicita um ajuste",
    "Avaliamos dentro dos limites do Care",
    "Ajuste feito e confirmado com você",
  ],
  notes: [`${CARE.availability} Não disponível para o Vita.`, CARE.excludes],
});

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
  const [expanded, setExpanded] = useState(false);

  const close = () => {
    setExpanded(false);
    onClose();
  };

  const openedId = detail?.id;
  useEffect(() => {
    if (openedId)
      window.__lovableEvents?.track?.("project.product_demo_opened", { product_id: openedId });
  }, [openedId]);

  return (
    <Dialog open={detail !== null} onOpenChange={(o) => !o && close()}>
      <DialogContent
        className={cn(
          "flex flex-col gap-0 overflow-y-auto border-border bg-card p-0 duration-300 md:overflow-hidden",
          expanded
            ? "h-[100svh] max-h-[100svh] w-screen max-w-none rounded-none"
            : "max-h-[94svh] w-[calc(100%-1.5rem)] max-w-6xl rounded-[1.75rem]",
        )}
      >
        {detail && (
          <>
            {/* Header */}
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-5 pb-4 pr-14 pt-5 sm:px-8">
              <div className="min-w-0">
                <p className="eyebrow">{editorialText("solutions.001", "ESENTORA")}</p>
                <DialogTitle className="mt-1 font-display text-4xl font-normal leading-none sm:text-5xl">
                  {detail.name}
                </DialogTitle>
                <DialogDescription className="mt-2 max-w-2xl text-sm leading-snug text-muted-foreground sm:text-base">
                  {detail.phrase}
                </DialogDescription>
              </div>
              <div className="flex items-center gap-2">
                <DemoTag className="hidden sm:inline-flex" />
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden rounded-full md:inline-flex"
                  onClick={() => setExpanded((e) => !e)}
                  aria-pressed={expanded}
                >
                  {expanded ? <Minimize2 /> : <Maximize2 />}
                  {expanded ? "Reduzir" : "Ampliar demonstração"}
                </Button>
              </div>
            </header>

            <div
              className={cn(
                "grid shrink-0 md:min-h-0 md:flex-1 md:shrink",
                expanded ? "md:grid-cols-1" : "md:h-[min(74svh,720px)] md:grid-cols-[1.3fr_0.7fr]",
              )}
            >
              {/* Demonstration */}
              <section
                aria-label={`Demonstração do ${detail.name}`}
                className="relative min-h-0 bg-secondary/40 p-4 sm:p-6 md:overflow-y-auto"
              >
                <DemoTag className="mb-4 sm:hidden" />
                <div className={cn(expanded && "mx-auto max-w-5xl")}>
                  <ProductDemo id={detail.id} />
                </div>
              </section>

              {/* Essentials */}
              <div
                className={cn(
                  "flex min-h-0 flex-col border-t border-border md:border-l md:border-t-0",
                  expanded && "hidden",
                )}
              >
                <div className="space-y-6 p-5 sm:p-6 md:overflow-y-auto">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      {detail.fromPrice && (
                        <p className="text-xs font-semibold text-muted-foreground">
                          {editorialText("solutions.002", "A partir de")}
                        </p>
                      )}
                      <p className="text-3xl font-semibold tracking-tight">
                        {fmt(detail.price)}
                        {detail.monthly && (
                          <span className="text-base font-medium text-muted-foreground">
                            {" "}
                            {editorialText("solutions.003", "/mês")}
                          </span>
                        )}
                      </p>
                      <p className="mt-1 inline-flex rounded-full bg-aqua/20 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-aqua-ink dark:text-aqua">
                        {detail.monthly ? "Mensalidade" : "Pagamento único por projeto"}
                      </p>
                    </div>
                    <RegionSwitch className="h-9" />
                  </div>

                  <div className="rounded-2xl bg-muted p-4">
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-aqua-ink dark:text-aqua">
                      {editorialText("solutions.004", "Para quem é")}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed">{detail.ideal}</p>
                  </div>

                  <div>
                    <h3 className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      {editorialText("solutions.005", "O que inclui")}
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {detail.deliverables.map((d) => {
                        const Icon = iconFor(d);
                        return (
                          <li key={d} className="flex items-start gap-2.5 text-sm leading-snug">
                            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                              <Icon className="size-3.5" />
                            </span>
                            <span className="pt-1">{d}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      {editorialText("solutions.006", "Como funciona")}
                    </h3>
                    <ol className="mt-3 space-y-2">
                      {detail.process.map((s, i) => (
                        <li key={s} className="flex items-center gap-2.5 text-sm">
                          <span className="grid size-6 shrink-0 place-items-center rounded-full border border-aqua font-display text-xs">
                            {i + 1}
                          </span>
                          {s}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div>
                    <h3 className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      {editorialText("solutions.007", "O que será entregue")}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed">{detail.receive}</p>
                  </div>

                  <div className="space-y-2 border-t border-border pt-4">
                    {detail.notes.map((n) => (
                      <p
                        key={n}
                        className="flex gap-2 text-xs leading-relaxed text-muted-foreground"
                      >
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
              </div>
            </div>

            <footer className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-border bg-card/95 px-4 py-3 backdrop-blur sm:px-8">
              <Button variant="ghost" className="rounded-full px-3" onClick={close}>
                <ArrowLeft />{" "}
                <span className="hidden sm:inline">
                  {editorialText("solutions.008", "Voltar à página")}
                </span>
                <span className="sm:hidden">{editorialText("solutions.009", "Voltar")}</span>
              </Button>
              <Button
                variant="brand"
                className="sm:h-11 sm:px-6"
                onClick={() => {
                  window.__lovableEvents?.track?.("project.solution_cta_clicked", {
                    product_id: detail.id,
                  });
                  openAccess({ product: detail.name });
                }}
              >
                {editorialText("solutions.010", "Quero esta solução")}
                <ArrowRight />
              </Button>
            </footer>
          </>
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
      {featured && (
        <div className="bg-hero-wash pointer-events-none absolute inset-0" aria-hidden />
      )}
      <div className={cn("relative flex items-center justify-between", wide && "lg:hidden")}>
        {featured ? (
          <span className="rounded-full bg-aqua/20 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-aqua-ink dark:text-aqua">
            {editorialText("solutions.011", "Experiência completa")}
          </span>
        ) : (
          <span />
        )}
        <span className="text-xs font-semibold text-muted-foreground">
          {editorialText("solutions.012", "0")}
          {index + 1}
        </span>
      </div>

      <ProductVisual
        id={p.id}
        className={cn(
          "relative transition-transform duration-700 group-hover:-translate-y-1 group-hover:scale-[1.04]",
          featured ? "my-10 h-48 lg:my-14 lg:h-60" : "my-6",
          wide && "lg:my-0 lg:h-36 lg:w-[34%] lg:shrink-0",
        )}
      />

      <div
        className={cn(
          "relative flex flex-1 flex-col",
          wide && "lg:flex-row lg:items-center lg:justify-between lg:gap-10",
        )}
      >
        <div>
          <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {editorialText("solutions.013", "ESENTORA")}
          </p>
          <h3
            className={cn(
              "mt-1 font-display leading-none",
              featured ? "text-5xl lg:text-6xl" : "text-4xl",
            )}
          >
            {p.name}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">{p.short}</p>
        </div>

        <div
          className={cn(
            "mt-auto flex items-end justify-between gap-4 pt-6",
            wide && "lg:mt-0 lg:gap-10 lg:pt-0",
          )}
        >
          <div>
            {p.fromPrice && (
              <p className="text-[0.66rem] font-semibold text-muted-foreground">
                {editorialText("solutions.014", "A partir de")}
              </p>
            )}
            <p className={cn("font-semibold tracking-tight", featured ? "text-2xl" : "text-xl")}>
              {fmt(p.price)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground transition-colors duration-300 group-hover:bg-aqua group-hover:text-deep">
            {editorialText("solutions.015", "Conhecer solução")}
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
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
    <section
      id="solucoes"
      ref={ref}
      className="relative py-20 sm:py-28"
      aria-labelledby="solucoes-title"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow={editorialText("solutions.016", "Soluções")}
            title={
              <span id="solucoes-title">
                {editorialText(
                  "solutions.017",
                  "Uma trajetória. Diferentes formas de apresentá-la.",
                )}
              </span>
            }
          />
          <div
            className="reveal flex flex-col items-start gap-2 text-sm text-muted-foreground lg:items-end"
            style={delay(250)}
          >
            <RegionSwitch />
            <span className="text-xs">
              {editorialText("solutions.018", "Valores por projeto · mesmo número em R$ e €")}
            </span>
          </div>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER.map((id) => {
            const p = PRODUCTS.find((x) => x.id === id);
            if (!p) return null;
            const i = PRODUCTS.indexOf(p);
            return (
              <li
                key={id}
                className={cn("reveal-scale", PLACE[id])}
                style={delay(100 + ORDER.indexOf(id) * 90)}
              >
                <ProductCard p={p} index={i} onOpen={() => setSelected(fromProduct(p))} />
              </li>
            );
          })}
        </ul>

        {/* Care — the only monthly service */}
        <button
          type="button"
          onClick={() => setSelected(careDetail())}
          className="reveal group relative mt-5 flex w-full flex-col gap-6 overflow-hidden rounded-[1.75rem] bg-deep p-6 text-left text-deep-foreground sm:flex-row sm:items-center sm:justify-between sm:p-8"
          style={delay(200)}
        >
          <Particles count={10} seed={21} className="opacity-60" />
          <div className="relative flex items-center gap-5">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-aqua/15 text-aqua transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
              <Headset className="size-6" />
            </span>
            <div>
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-aqua">
                {editorialText("solutions.019", "ESENTORA Care")}
              </p>
              <p className="mt-1 font-display text-2xl leading-tight sm:text-3xl">
                {editorialText("solutions.020", "Sua presença continua evoluindo.")}
              </p>
            </div>
          </div>
          <div className="relative flex items-center justify-between gap-6 sm:justify-end">
            <p className="text-xl font-semibold">
              {fmt(CARE.price)}{" "}
              <span className="text-sm font-normal text-deep-muted">
                {editorialText("solutions.021", "/mês")}
              </span>
            </p>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-deep-foreground/25 px-4 py-2 text-xs font-semibold transition-colors duration-300 group-hover:border-aqua group-hover:bg-aqua group-hover:text-deep">
              {editorialText("solutions.022", "Conhecer solução")}
              <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </button>
      </div>

      <DetailDialog detail={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
