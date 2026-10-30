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

export type AccessMode = "create" | "login" | "preview" | { plan: string };

type Ctx = { openAccess: (mode: AccessMode) => void };
const AccessContext = createContext<Ctx | null>(null);

export function useAccess() {
  const ctx = useContext(AccessContext);
  if (!ctx) throw new Error("useAccess must be used inside <AccessProvider>");
  return ctx;
}

function copyFor(mode: AccessMode) {
  if (mode === "login")
    return {
      eyebrow: "Entrar",
      title: "O acesso às contas abre em breve.",
      body: "Estamos finalizando a área de membros. Assim que estiver disponível, você poderá entrar por aqui para editar sua presença.",
    };
  if (mode === "preview")
    return {
      eyebrow: "Prévia da sua presença",
      title: "Veja sua trajetória ganhar forma.",
      body: "A prévia interativa está em construção. Em breve, você poderá inserir algumas informações e visualizar sua presença profissional antes de criar a conta.",
    };
  if (typeof mode === "object")
    return {
      eyebrow: `Plano ${mode.plan}`,
      title: "A contratação será liberada em breve.",
      body: "Os planos exibidos são demonstrativos. Assim que a plataforma abrir, você poderá escolher e contratar o plano ideal por aqui.",
    };
  return {
    eyebrow: "Criar minha presença",
    title: "Sua presença começa em breve.",
    body: "A ESENTORA está preparando a abertura das contas. Enquanto isso, conheça as soluções e os planos ou fale com a nossa equipe.",
  };
}

export function AccessProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AccessMode | null>(null);
  const openAccess = useCallback((m: AccessMode) => setMode(m), []);
  const copy = copyFor(mode ?? "create");

  const goTo = (id: string) => {
    setMode(null);
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 220);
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
              <DialogDescription className="pt-2 text-[0.95rem] leading-relaxed">
                {copy.body}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button variant="brand" size="pill" onClick={() => goTo("planos")}>
                Ver planos <ArrowRight />
              </Button>
              <Button variant="soft" size="pill" asChild>
                <a href={`mailto:${CONTACT_EMAIL}`}>
                  <Mail /> Falar com a equipe
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AccessContext.Provider>
  );
}
