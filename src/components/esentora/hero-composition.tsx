import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Award, Briefcase, GraduationCap, MapPin, Sparkles } from "lucide-react";

import heroPortrait from "@/assets/hero-portrait.jpg";
import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/use-reveal";

/** Parallax wrapper: moves with the pointer according to depth (desktop only). */
function Depth({ depth, className, style, children }: { depth: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div
      className={cn("transition-transform duration-700 ease-out will-change-transform", className)}
      style={{
        transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px), 0)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function FloatCard({
  className,
  depth,
  float,
  delay,
  children,
}: {
  className: string;
  depth: number;
  float: "md:animate-float-a" | "md:animate-float-b" | "md:animate-float-c";
  delay: number;
  children: ReactNode;
}) {
  return (
    <Depth depth={depth} className={cn("md:absolute md:z-20", className)}>
      <div className="reveal-scale" style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}>
        <div className={float} style={{ animationDelay: `${delay * 2}ms` }}>
          <div className="glass-card h-full rounded-2xl p-3.5 sm:p-4">{children}</div>
        </div>
      </div>
    </Depth>
  );
}

function CardLabel({ icon, children, tone = "aqua" }: { icon: ReactNode; children: ReactNode; tone?: "aqua" | "peach" }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full [&_svg]:size-3.5",
          tone === "aqua" ? "bg-aqua/20 text-aqua-ink" : "bg-peach/30 text-foreground",
        )}
      >
        {icon}
      </span>
      <span className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">{children}</span>
    </div>
  );
}

// Card centers (in % of the composition box) — lines run from these to the profile.
const LINES = [
  "M18 13 C 26 22, 36 26, 50 40",
  "M84 27 C 74 30, 66 36, 52 44",
  "M16 57 C 28 58, 38 54, 48 52",
  "M84 66 C 74 64, 64 60, 52 54",
  "M32 93 C 36 80, 44 70, 50 60",
];

export function HeroComposition() {
  const boxRef = useRef<HTMLDivElement>(null);
  const revealRef = useReveal<HTMLDivElement>({ threshold: 0.05 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth) * 2 - 1;
        const y = (e.clientY / window.innerHeight) * 2 - 1;
        el.style.setProperty("--px", x.toFixed(3));
        el.style.setProperty("--py", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={revealRef} className="relative">
      <div
        ref={boxRef}
        className="relative mx-auto grid w-full max-w-[620px] grid-cols-2 gap-3 md:block md:aspect-[15/16]"
        aria-label="Exemplo ilustrativo de uma presença profissional na ESENTORA"
        role="img"
      >
        {/* Organic background shapes */}
        <Depth depth={-10} className="pointer-events-none absolute inset-[6%] -z-0 hidden md:block">
          <div className="blob animate-morph absolute inset-[8%] bg-aqua/25 dark:bg-aqua/15" />
        </Depth>
        <Depth depth={-18} className="pointer-events-none absolute left-[60%] top-[-2%] hidden md:block">
          <div className="orb animate-float-b size-24" />
        </Depth>
        <Depth depth={14} className="pointer-events-none absolute bottom-[14%] right-[4%] hidden md:block">
          <div className="orb-peach animate-float-a size-7" />
        </Depth>
        <Depth depth={-24} className="pointer-events-none absolute bottom-[30%] left-[-4%] hidden md:block">
          <div className="orb animate-float-c size-10 opacity-90" />
        </Depth>
        <Depth depth={8} className="pointer-events-none absolute left-[6%] top-[38%] hidden md:block">
          <div className="size-3 rounded-full bg-aqua/70" />
        </Depth>
        <Depth depth={-6} className="pointer-events-none absolute right-[10%] top-[48%] hidden md:block">
          <div className="size-2 rounded-full bg-deep/40 dark:bg-aqua/60" />
        </Depth>

        {/* Connection lines */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 hidden size-full md:block"
          aria-hidden
        >
          <ellipse cx="50" cy="52" rx="47" ry="44" fill="none" className="stroke-aqua/25" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {LINES.map((d, i) => (
            <g key={d}>
              <path
                d={d}
                pathLength={1}
                fill="none"
                className="draw-line stroke-aqua"
                strokeWidth="1.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{ "--draw-delay": `${500 + i * 180}ms` } as CSSProperties}
              />
              <path
                d={d}
                fill="none"
                className="animate-dash stroke-deep/30 dark:stroke-aqua/40"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>

        {/* Central profile */}
        <Depth depth={6} className="col-span-2 md:absolute md:left-[28%] md:top-[12%] md:z-10 md:w-[44%]">
          <div className="reveal-scale" style={{ "--reveal-delay": "100ms" } as CSSProperties}>
            <article className="overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-float">
              <div className="relative aspect-[4/3] overflow-hidden md:aspect-[4/4.4]">
                <img
                  src={heroPortrait}
                  alt="Retrato ilustrativo de uma profissional sorrindo"
                  width={896}
                  height={1120}
                  className="size-full object-cover object-top"
                  fetchPriority="high"
                />
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/85 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-foreground backdrop-blur">
                  <Sparkles className="size-3 text-aqua-ink" /> Exemplo ilustrativo
                </span>
              </div>
              <div className="space-y-2 p-4">
                <div>
                  <h3 className="font-display text-2xl leading-none">Marina Alves</h3>
                  <p className="mt-1 text-xs font-medium text-muted-foreground">Gestora de Projetos e Inovação</p>
                </div>
                <p className="flex items-center gap-1 text-[0.7rem] text-muted-foreground">
                  <MapPin className="size-3" /> São Paulo, SP
                </p>
                {/* Mini trajectory */}
                <div className="pt-1">
                  <div className="relative h-px bg-border">
                    <span className="absolute -top-[3px] left-0 size-[7px] rounded-full bg-sage" />
                    <span className="absolute -top-[3px] left-1/3 size-[7px] rounded-full bg-sage" />
                    <span className="absolute -top-[3px] left-2/3 size-[7px] rounded-full bg-aqua" />
                    <span className="absolute -top-[4px] right-0 size-[9px] rounded-full bg-deep ring-4 ring-aqua/30 dark:bg-aqua" />
                  </div>
                  <div className="mt-2 flex justify-between text-[0.6rem] font-semibold text-muted-foreground">
                    <span>2012</span>
                    <span>2016</span>
                    <span>2019</span>
                    <span>Hoje</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </Depth>

        <FloatCard className="md:left-0 md:top-[5%] md:w-[36%]" depth={16} float="md:animate-float-a" delay={350}>
          <CardLabel icon={<GraduationCap />}>Formação</CardLabel>
          <p className="mt-2.5 text-sm font-semibold leading-snug">Pós em Gestão de Projetos</p>
          <p className="text-xs text-muted-foreground">Concluída em 2019</p>
        </FloatCard>

        <FloatCard className="md:right-0 md:top-[19%] md:w-[34%]" depth={22} float="md:animate-float-b" delay={500}>
          <CardLabel icon={<Briefcase />}>Experiência</CardLabel>
          <p className="mt-2.5 text-sm font-semibold leading-snug">Coordenadora de Projetos</p>
          <p className="text-xs text-muted-foreground">2019 — atual</p>
        </FloatCard>

        <FloatCard className="md:left-[-2%] md:top-[49%] md:w-[34%]" depth={-14} float="md:animate-float-c" delay={650}>
          <CardLabel icon={<Sparkles />}>Competências</CardLabel>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {["Liderança", "Planejamento", "Comunicação"].map((s) => (
              <span key={s} className="rounded-full bg-secondary px-2 py-0.5 text-[0.68rem] font-semibold text-secondary-foreground">
                {s}
              </span>
            ))}
          </div>
        </FloatCard>

        <FloatCard className="md:right-[1%] md:top-[58%] md:w-[33%]" depth={-20} float="md:animate-float-a" delay={800}>
          <CardLabel icon={<Award />} tone="peach">
            Conquistas
          </CardLabel>
          <p className="mt-2.5 text-sm font-semibold leading-snug">Destaque em Inovação</p>
          <p className="text-xs text-muted-foreground">Reconhecimento interno · 2023</p>
        </FloatCard>

        <FloatCard className="col-span-2 md:bottom-[1%] md:left-[8%] md:w-[48%]" depth={12} float="md:animate-float-b" delay={950}>
          <div className="flex items-center justify-between">
            <CardLabel icon={<Briefcase />}>Projetos</CardLabel>
            <span className="text-[0.65rem] font-semibold text-aqua-ink">2 em destaque</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { t: "Programa de Mentoria", c: "bg-aqua/25" },
              { t: "Expansão Regional", c: "bg-peach/35" },
            ].map((p) => (
              <div key={p.t} className="rounded-xl bg-muted p-2">
                <div className={cn("relative mb-2 h-10 overflow-hidden rounded-lg", p.c)}>
                  <svg viewBox="0 0 100 40" className="absolute inset-0 size-full" aria-hidden>
                    <path d="M0 30 C 25 10, 45 36, 70 18 S 100 14, 100 14" fill="none" className="stroke-deep/40 dark:stroke-aqua/60" strokeWidth="1.5" />
                  </svg>
                </div>
                <p className="text-[0.68rem] font-semibold leading-tight">{p.t}</p>
              </div>
            ))}
          </div>
        </FloatCard>
      </div>
    </div>
  );
}
