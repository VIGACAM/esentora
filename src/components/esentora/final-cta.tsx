import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";

export function FinalCta() {
  const ref = useReveal<HTMLElement>({ threshold: 0.2 });

  return (
    <section ref={ref} className="px-3 pb-10 sm:px-6 sm:pb-16">
      <div className="bg-deep-gradient relative mx-auto max-w-[1380px] overflow-hidden rounded-[2rem] px-6 py-24 text-center text-deep-foreground sm:rounded-[2.5rem] sm:py-32">
        <svg viewBox="0 0 1200 500" className="pointer-events-none absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <path d="M-20 380 C 220 200, 420 460, 640 300 S 1020 80, 1220 180" pathLength={1} fill="none" className="draw-line stroke-aqua/70" strokeWidth="1.4" style={{ "--draw-delay": "200ms" } as CSSProperties} />
          <path d="M-20 140 C 260 260, 480 40, 760 160 S 1060 380, 1220 300" pathLength={1} fill="none" className="draw-line stroke-sage/40" strokeWidth="1" style={{ "--draw-delay": "600ms" } as CSSProperties} />
          <path d="M-20 440 C 260 300, 460 520, 700 360 S 1060 140, 1220 240" fill="none" className="animate-dash stroke-aqua/30" strokeWidth="1" />
        </svg>
        <div className="blob animate-morph absolute -bottom-40 -right-24 size-[420px] bg-aqua/15" aria-hidden />
        <div className="orb animate-float-a absolute left-[12%] top-[22%] hidden size-14 sm:block" aria-hidden />
        <div className="orb-peach animate-float-b absolute bottom-[20%] right-[14%] size-6" aria-hidden />

        <div className="relative mx-auto max-w-3xl">
          <h2 className="reveal font-display text-[clamp(2.4rem,5.4vw,4.8rem)] leading-[1.02] tracking-[-0.02em]">
            Sua trajetória já tem valor. <em className="text-aqua">Está na hora de dar a ela uma presença.</em>
          </h2>
          <p className="reveal mx-auto mt-6 max-w-xl text-lg leading-relaxed text-deep-muted" style={delay(150)}>
            Reúna suas experiências, conhecimentos, projetos e histórias em uma apresentação que represente quem você
            é e tudo o que construiu.
          </p>
          <div className="reveal mt-10" style={delay(300)}>
            <Button variant="aqua" size="xl" asChild>
              <a href="#solucoes">
                Descubra a ESENTORA <ArrowRight />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
