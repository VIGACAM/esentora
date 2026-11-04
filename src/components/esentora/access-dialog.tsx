import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { ArrowRight, Check, Clock, Info, Mail, Sparkles } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CARE, contactHref, PRODUCTS } from "./content";
import { useRegion } from "./region";

export type AccessMode = "start" | "preview" | { product: string };

type Ctx = { openAccess: (mode: AccessMode) => void };
const AccessContext = createContext<Ctx | null>(null);

export function useAccess() {
  const ctx = useContext(AccessContext);
  if (!ctx) throw new Error("useAccess must be used inside <AccessProvider>");
  return ctx;
}

function copyFor(mode: AccessMode) {
  if (mode === "preview")
    return {
      eyebrow: "Prévia da sua presença",
      title: "Veja sua trajetória ganhar forma.",
      body: "A prévia personalizada ainda está em construção. Por enquanto, as demonstrações de cada solução mostram como sua presença pode ficar.",
      subject: "Prévia da minha presença",
    };
  if (typeof mode === "object")
    return {
      eyebrow: `ESENTORA ${mode.product}`,
      title: "Como começar esta solução",
      body: "A contratação pela página ainda não está disponível. Nenhum pedido é registrado ao clicar aqui — veja abaixo o resumo e como iniciar.",
      subject: `Interesse no ESENTORA ${mode.product}`,
    };
  return {
    eyebrow: "Comece pela sua história",
    title: "Vamos dar presença à sua trajetória.",
    body: "Escolha a solução que melhor representa o que você quer construir. Cada uma mostra uma demonstração, o que inclui e o preço.",
    subject: "Quero conhecer a ESENTORA",
  };
}

function ProductSummary({ name }: { name: string }) {
  const { fmt } = useRegion();
  const p = PRODUCTS.find((x) => x.name === name);
  const isCare = !p && name === CARE.name;
  if (!p && !isCare) return null;
  const price = p ? p.price : CARE.price;
  const extra = p?.notes.find((n) => /orçamento|à parte|não inclui/i.test(n)) ?? (isCare ? CARE.excludes : null);

  return (
    <div className="mt-5 space-y-3 rounded-2xl bg-muted p-4 text-sm">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-semibold text-muted-foreground">{p?.fromPrice ? "A partir de" : isCare ? "Por mês" : "Pagamento único"}</span>
        <span className="text-lg font-semibold">{fmt(price)}</span>
      </div>
      <p className="flex gap-2 leading-snug">
        <Check className="mt-0.5 size-4 shrink-0 text-aqua-ink dark:text-aqua" /> {p ? p.forWhom : CARE.forWhom}
      </p>
      <p className="flex gap-2 leading-snug">
        <Check className="mt-0.5 size-4 shrink-0 text-aqua-ink dark:text-aqua" /> {p ? p.result : CARE.result}
      </p>
      {extra && (
        <p className="flex gap-2 text-xs leading-snug text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" /> {extra}
        </p>
      )}
    </div>
  );
}

export function AccessProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AccessMode | null>(null);
  const openAccess = useCallback((m: AccessMode) => setMode(m), []);
  const copy = copyFor(mode ?? "start");
  const href = contactHref(copy.subject);

  const goTo = (id: string) => {
    setMode(null);
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 200);
  };

  return (
    <AccessContext.Provider value={{ openAccess }}>
      {children}
      <Dialog open={mode !== null} onOpenChange={(o) => !o && setMode(null)}>
        <DialogContent className="max-h-[92svh] max-w-md overflow-y-auto rounded-3xl border-border bg-card p-0 [&>button:last-child]:text-deep-foreground">
          <div className="relative overflow-hidden bg-deep-gradient px-7 pb-8 pt-9 text-deep-foreground">
            <div className="orb absolute -right-6 -top-8 size-28 opacity-80" aria-hidden />
            <div className="orb-peach absolute right-16 top-14 size-5" aria-hidden />
            <Sparkles className="relative size-6 text-aqua" aria-hidden />
            <p className="eyebrow relative mt-4 !text-aqua">{copy.eyebrow}</p>
          </div>
          <div className="px-7 pb-7">
            <DialogHeader className="text-left">
              <DialogTitle className="font-display text-3xl leading-tight">{copy.title}</DialogTitle>
              <DialogDescription className="pt-2 text-[0.95rem] leading-relaxed">{copy.body}</DialogDescription>
            </DialogHeader>

            {typeof mode === "object" && mode !== null && <ProductSummary name={mode.product} />}

            {href ? (
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button variant="brand" size="pill" asChild>
                  <a href={href}>
                    <Mail /> Falar com a equipe
                  </a>
                </Button>
                {typeof mode !== "object" && (
                  <Button variant="soft" size="pill" onClick={() => goTo("solucoes")}>
                    Ver soluções <ArrowRight />
                  </Button>
                )}
              </div>
            ) : (
              <>
                <p className="mt-5 flex gap-2 rounded-2xl border border-dashed border-aqua/60 p-4 text-sm leading-snug">
                  <Clock className="mt-0.5 size-4 shrink-0 text-aqua-ink dark:text-aqua" />
                  O canal oficial de atendimento está sendo configurado e será publicado nesta página. Até lá, nenhuma contratação é feita por aqui.
                </p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <Button variant="brand" size="pill" onClick={() => goTo(typeof mode === "object" ? "como-funciona" : "solucoes")}>
                    {typeof mode === "object" ? "Ver como funciona" : "Ver soluções"} <ArrowRight />
                  </Button>
                  <Button variant="soft" size="pill" onClick={() => setMode(null)}>
                    Continuar explorando
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AccessContext.Provider>
  );
}
