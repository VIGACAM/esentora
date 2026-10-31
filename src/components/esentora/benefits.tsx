import { FolderKanban, Gem, Layers, Link2, Share2, Sparkles } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";

const ITEMS = [
  { icon: Layers, title: "Tudo em um só lugar", text: "Informações que estavam espalhadas passam a viver juntas." },
  { icon: Sparkles, title: "Clareza na apresentação", text: "Hierarquia e leitura fácil para quem conhece sua trajetória." },
  { icon: Gem, title: "Experiências valorizadas", text: "Cada experiência ganha contexto, e não apenas uma linha." },
  { icon: FolderKanban, title: "Projetos organizados", text: "O que você realizou, mostrado com imagens e explicação." },
  { icon: Share2, title: "Fácil de compartilhar", text: "Link, QR Code ou PDF, conforme a solução escolhida." },
  { icon: Link2, title: "Currículo e presença integrados", text: "O documento e a página contam a mesma história." },
];

export function Benefits() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });

  return (
    <section ref={ref} className="px-3 sm:px-6" aria-labelledby="beneficios-title">
      <div className="bg-deep-gradient relative mx-auto max-w-[1380px] overflow-hidden rounded-[2rem] px-6 py-20 text-deep-foreground sm:rounded-[2.5rem] sm:px-12 sm:py-24">
        <div className="orb animate-float-a absolute -right-10 top-10 size-32 opacity-50" aria-hidden />
        <div className="relative grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <h2 id="beneficios-title" className="reveal font-display text-[clamp(2.3rem,4.4vw,3.9rem)] leading-[1.02]">
              Uma história. <em className="text-aqua">Muitas formas</em> de ser conhecida.
            </h2>
            <p className="reveal mt-5 max-w-md text-lg leading-relaxed text-deep-muted" style={delay(150)}>
              Quando a trajetória está bem organizada, fica mais fácil para outras pessoas entenderem quem você é e o
              que você construiu.
            </p>
          </div>
          <ul className="grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {ITEMS.map((it, i) => (
              <li key={it.title} className="reveal" style={delay(150 + i * 80)}>
                <it.icon className="size-7 text-aqua" strokeWidth={1.5} />
                <h3 className="mt-4 font-semibold">{it.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-deep-muted">{it.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
