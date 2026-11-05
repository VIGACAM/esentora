import { editorialText, liveEditorial } from "./editorial";
import type { CSSProperties } from "react";
import { Fingerprint, Layers, Presentation, Share2, Waypoints } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";
import { Orbits, Particles } from "./motifs";

const ITEMS = liveEditorial(() => [
  {
    icon: Layers,
    label: editorialText("benefits.001", "Centralização"),
    hint: "tudo em um só lugar",
  },
  {
    icon: Fingerprint,
    label: editorialText("benefits.002", "Identidade"),
    hint: "a sua forma de ser",
  },
  {
    icon: Waypoints,
    label: editorialText("benefits.003", "Organização"),
    hint: "cada parte no lugar",
  },
  {
    icon: Share2,
    label: editorialText("benefits.004", "Compartilhamento"),
    hint: "link, QR Code ou PDF",
  },
  {
    icon: Presentation,
    label: editorialText("benefits.005", "Apresentação profissional"),
    hint: "clareza para quem lê",
  },
]);

export function Benefits() {
  const ref = useReveal<HTMLElement>({ threshold: 0.15 });

  return (
    <section ref={ref} className="px-3 sm:px-6" aria-labelledby="beneficios-title">
      <div className="bg-deep-gradient relative mx-auto max-w-[1380px] overflow-hidden rounded-[2rem] px-6 py-20 text-deep-foreground sm:rounded-[2.5rem] sm:px-12 sm:py-24">
        <Particles count={14} seed={31} className="opacity-50" />
        <div className="relative grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <h2
            id="beneficios-title"
            className="reveal-mask font-display text-[clamp(2.3rem,4.4vw,3.9rem)] leading-[1.02]"
          >
            {editorialText("benefits.006", "Uma história.")}
            <em className="text-aqua">{editorialText("benefits.007", "Muitas formas")}</em>{" "}
            {editorialText("benefits.008", "de ser conhecida.")}
          </h2>

          {/* Orbital composition (desktop) */}
          <div className="relative mx-auto hidden aspect-square w-full max-w-[520px] sm:block">
            <Orbits className="absolute inset-0 size-full" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="reveal-scale" style={delay(300)}>
                <div className="orb animate-glow size-24" />
              </div>
            </div>
            <ul>
              {ITEMS.map((it, i) => {
                const a = (i / ITEMS.length) * Math.PI * 2 - Math.PI / 2;
                const x = 50 + Math.cos(a) * 40;
                const y = 50 + Math.sin(a) * 40;
                return (
                  <li key={it.label} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                    <div className="-translate-x-1/2 -translate-y-1/2">
                      <div
                        className="converge"
                        style={
                          {
                            "--sx": `${Math.cos(a) * 50}px`,
                            "--sy": `${Math.sin(a) * 50}px`,
                            "--reveal-delay": `${250 + i * 110}ms`,
                          } as CSSProperties
                        }
                      >
                        <div
                          tabIndex={0}
                          className="glass-node group flex w-40 flex-col items-center rounded-2xl px-3 py-4 text-center outline-none"
                        >
                          <it.icon
                            className="size-6 text-aqua transition-transform duration-500 group-hover:scale-110"
                            strokeWidth={1.5}
                          />
                          <p className="mt-2 text-sm font-semibold leading-tight">{it.label}</p>
                          <p className="mt-1 text-[0.7rem] text-deep-muted">{it.hint}</p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Mobile list */}
          <ul className="grid grid-cols-2 gap-3 sm:hidden">
            {ITEMS.map((it, i) => (
              <li
                key={it.label}
                className="reveal glass-node rounded-2xl p-4 last:col-span-2"
                style={delay(100 + i * 80)}
              >
                <it.icon className="size-6 text-aqua" strokeWidth={1.5} />
                <p className="mt-3 text-sm font-semibold leading-tight">{it.label}</p>
                <p className="mt-1 text-xs text-deep-muted">{it.hint}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
