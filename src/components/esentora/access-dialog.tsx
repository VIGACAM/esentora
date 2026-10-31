import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { ArrowRight, Mail, Sparkles } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL } from "./content";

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
      body: "A prévia personalizada está em construção. Em breve, você poderá inserir algumas informações e visualizar como sua presença pode ser apresentada.",
      subject: "Prévia da minha presença",
    };
  if (typeof mode === "object")
    return {
      eyebrow: `ESENTORA ${mode.product}`,
      title: "A contratação online abre em breve.",
      body: "Estamos preparando a contratação pela página. Enquanto isso, escreva para a nossa equipe para tirar dúvidas ou iniciar sua solução.",
      subject: `Interesse no ESENTORA ${mode.product}`,
    };
  return {
    eyebrow: "Comece pela sua história",
    title: "Vamos dar presença à sua trajetória.",
    body: "Conheça as soluções e escolha a que melhor representa o que você deseja construir. Se preferir, fale diretamente com a nossa equipe.",
    subject: "Quero conhecer a ESENTORA",
  };
}

export function AccessProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AccessMode | null>(null);
  const openAccess = useCallback((m: AccessMode) => setMode(m), []);
  const copy = copyFor(mode ?? "start");

  const goTo = (id: string) => {
    setMode(null);
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 200);
  };

  return (
    <AccessContext.Provider value={{ openAccess }}>
      {children}
      <Dialog open={mode !== null} onOpenChange={(o) => !o && setMode(null)}>
        <DialogContent className="max-w-md overflow-hidden rounded-3xl border-border bg-card p-0 [&>button:last-child]:text-deep-foreground">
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
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button variant="brand" size="pill" asChild>
                <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(copy.subject)}`}>
                  <Mail /> Falar com a equipe
                </a>
              </Button>
              {typeof mode !== "object" && (
                <Button variant="soft" size="pill" onClick={() => goTo("solucoes")}>
                  Ver soluções <ArrowRight />
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AccessContext.Provider>
  );
}
