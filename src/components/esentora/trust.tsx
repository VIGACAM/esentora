import { editorialText, liveEditorial } from "./editorial";
import { Eye, FileCheck2, PenLine, ShieldCheck } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { delay, SectionHeading } from "./section-heading";

const ITEMS = liveEditorial(() => [
  {
    icon: FileCheck2,
    title: editorialText("trust.001", "Suas informações, sua aprovação"),
    text: "Nada é publicado sem a sua autorização.",
  },
  {
    icon: PenLine,
    title: editorialText("trust.002", "Curadoria, não verificação"),
    text: "Não fazemos verificação oficial de diplomas ou vínculos.",
  },
  {
    icon: Eye,
    title: editorialText("trust.003", "Você decide o que aparece"),
    text: "Só aparece o que você escolher mostrar.",
  },
  {
    icon: ShieldCheck,
    title: editorialText("trust.004", "Cuidado com a privacidade"),
    text: "Discrição em cada etapa da construção.",
  },
]);

export function Trust() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });

  return (
    <section ref={ref} className="py-24 sm:py-32" aria-labelledby="confianca-title">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHeading
          eyebrow={editorialText("trust.005", "Transparência")}
          align="center"
          title={
            <span id="confianca-title">
              {editorialText("trust.006", "Sua história, contada com responsabilidade.")}
            </span>
          }
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map((it, i) => (
            <li
              key={it.title}
              className="reveal rounded-[1.5rem] border border-border bg-card p-6"
              style={delay(100 + i * 90)}
            >
              <span className="grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground">
                <it.icon className="size-5" />
              </span>
              <h3 className="mt-5 font-semibold">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{it.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
