import { Eye, FileCheck2, PenLine, ShieldCheck } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { delay, SectionHeading } from "./section-heading";

const ITEMS = [
  { icon: FileCheck2, title: "Suas informações, sua aprovação", text: "Trabalhamos com o que você fornece e aprova. Nada é publicado sem a sua autorização." },
  { icon: PenLine, title: "Curadoria, não verificação", text: "Organizamos e contextualizamos sua história. Não fazemos verificação oficial de diplomas, certificados ou vínculos." },
  { icon: Eye, title: "Você decide o que aparece", text: "Cada informação é exibida apenas se você quiser que ela faça parte da sua presença." },
  { icon: ShieldCheck, title: "Cuidado com a privacidade", text: "Suas informações pessoais são tratadas com discrição e cuidado em cada etapa da construção." },
];

export function Trust() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });

  return (
    <section ref={ref} className="py-24 sm:py-32" aria-labelledby="confianca-title">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Transparência"
          align="center"
          title={<span id="confianca-title">Sua história, contada com responsabilidade.</span>}
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map((it, i) => (
            <li key={it.title} className="reveal rounded-[1.5rem] border border-border bg-card p-6" style={delay(100 + i * 90)}>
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
