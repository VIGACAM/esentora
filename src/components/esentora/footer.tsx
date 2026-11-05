import { editorialText, liveEditorial } from "./editorial";
import { useState } from "react";
import { Clock, Mail } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CONTACT, contactHref, NAV_ITEMS, PRODUCTS } from "./content";
import { Logo } from "./logo";

type Legal = "termos" | "privacidade" | null;

const LEGAL_COPY = liveEditorial(() => ({
  termos: {
    title: editorialText("footer.001", "Termos de Uso"),
    body: "Os Termos de Uso da ESENTORA estão sendo finalizados e serão publicados aqui em breve.",
  },
  privacidade: {
    title: editorialText("footer.002", "Política de Privacidade"),
    body: "Nossa Política de Privacidade será publicada em breve. Desde já, nosso compromisso é simples: nada é publicado sem a sua aprovação.",
  },
}));

export function Footer() {
  const [legal, setLegal] = useState<Legal>(null);
  const mailto = contactHref();

  return (
    <footer id="contato" className="border-t border-border">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs font-display text-2xl leading-snug">
            {editorialText("footer.003", "Sua história merece uma presença.")}
          </p>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            {editorialText(
              "footer.004",
              "Biografias, portfólios e experiências profissionais em um só lugar.",
            )}
          </p>
        </div>

        <nav aria-label="Institucional">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            {editorialText("footer.005", "Institucional")}
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            {NAV_ITEMS.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  className="transition-colors hover:text-aqua-ink dark:hover:text-aqua"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Soluções">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            {editorialText("footer.006", "Soluções")}
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            {PRODUCTS.map((p) => (
              <li key={p.id}>
                <a
                  href="#solucoes"
                  className="transition-colors hover:text-aqua-ink dark:hover:text-aqua"
                >
                  {editorialText("footer.007", "ESENTORA")}
                  {p.name}
                </a>
              </li>
            ))}
            <li>
              <a
                href="/curriculos"
                className="transition-colors hover:text-aqua-ink dark:hover:text-aqua"
              >
                {editorialText("footer.008", "Currículo com IA")}
              </a>
            </li>
            <li>
              <a
                href="/admin"
                className="text-muted-foreground transition-colors hover:text-aqua-ink dark:hover:text-aqua"
              >
                {editorialText("footer.009", "Área administrativa")}
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            {editorialText("footer.010", "Contato")}
          </h3>
          {mailto && CONTACT.email ? (
            <>
              <a
                href={mailto}
                className="mt-5 inline-flex items-center gap-2 text-sm transition-colors hover:text-aqua-ink dark:hover:text-aqua"
              >
                <Mail className="size-4" /> {CONTACT.email}
              </a>
              <p className="mt-4 max-w-[16rem] text-sm leading-relaxed text-muted-foreground">
                {editorialText(
                  "footer.011",
                  "Escreva para tirar dúvidas, conhecer as soluções ou começar a construir a sua presença.",
                )}
              </p>
            </>
          ) : (
            <p className="mt-5 flex max-w-[16rem] gap-2 text-sm leading-relaxed text-muted-foreground">
              <Clock className="mt-1 size-4 shrink-0" />{" "}
              {editorialText(
                "footer.012",
                "Canal oficial de atendimento em configuração. Ele será publicado aqui assim que estiver ativo.",
              )}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            {editorialText("footer.013", "©")}
            {new Date().getFullYear()}{" "}
            {editorialText("footer.014", "ESENTORA. Todos os direitos reservados.")}
          </p>
          <div className="flex gap-5">
            <button
              type="button"
              onClick={() => setLegal("termos")}
              className="transition-colors hover:text-foreground"
            >
              {editorialText("footer.015", "Termos de uso")}
            </button>
            <button
              type="button"
              onClick={() => setLegal("privacidade")}
              className="transition-colors hover:text-foreground"
            >
              {editorialText("footer.016", "Política de privacidade")}
            </button>
          </div>
        </div>
      </div>

      <Dialog open={legal !== null} onOpenChange={(o) => !o && setLegal(null)}>
        <DialogContent className="max-w-md rounded-3xl border-border bg-card p-7">
          {legal && (
            <>
              <DialogTitle className="font-display text-3xl">{LEGAL_COPY[legal].title}</DialogTitle>
              <DialogDescription className="text-[0.95rem] leading-relaxed">
                {LEGAL_COPY[legal].body}
              </DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </footer>
  );
}
