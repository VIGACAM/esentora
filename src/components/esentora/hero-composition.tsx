import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Award, Briefcase, FolderKanban, GraduationCap, MapPin, Sparkles } from "lucide-react";

import heroPortrait from "@/assets/hero-portrait.jpg";
import projectA from "@/assets/solution-portfolio.jpg";
import projectB from "@/assets/solution-site.jpg";
import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/use-reveal";
import { Orbits, Particles } from "./motifs";

/**
 * Layer that responds to pointer (--px/--py, -1..1) and scroll (--sc, px) by depth.
 * Positive depth = closer to the viewer = moves more.
 */
function Layer({ depth, className, style, children }: { depth: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div
      className={cn("will-change-transform [transition:transform_900ms_cubic-bezier(0.22,1,0.36,1)]", className)}
      style={{
        transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px + var(--sc, 0) * ${(depth / 40).toFixed(3)}px), 0)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

function NodeLabel({ icon, label, tone = "aqua" }: { icon: ReactNode; label: string; tone?: "aqua" | "peach" }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "grid size-6 place-items-center rounded-full [&_svg]:size-3 sm:size-7 sm:[&_svg]:size-3.5",
          tone === "aqua" ? "bg-aqua/15 text-aqua" : "bg-peach/20 text-peach",
        )}
      >
        {icon}
      </span>
      <span className="text-[0.56rem] font-bold uppercase tracking-[0.18em] text-deep-foreground/70 sm:text-[0.62rem]">{label}</span>
    </div>
  );
}

/** A floating glass card with its own idle float + hover response. */
function Node({
  x,
  y,
  depth,
  float,
  floatDelay,
  revealMs,
  className,
  children,
}: {
  x: string;
  y: string;
  depth: number;
  float: string;
  floatDelay: number;
  revealMs: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Layer depth={depth} className="absolute z-20" style={{ left: x, top: y }}>
      <div className="reveal-scale" style={delay(revealMs)}>
        <div className={cn("motion-reduce:animate-none", float)} style={{ animationDelay: `${floatDelay}s` }}>
          <div tabIndex={0} className={cn("glass-node rounded-2xl p-2.5 text-deep-foreground outline-none sm:p-3.5", className)}>
            {children}
          </div>
        </div>
      </div>
    </Layer>
  );
}

export function HeroComposition() {
  const boxRef = useRef<HTMLDivElement>(null);
  const revealRef = useReveal<HTMLDivElement>({ threshold: 0.05 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty("--py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    const onScroll = () => {
      const y = Math.min(window.scrollY, 900);
      el.style.setProperty("--sc", (-y * 1).toFixed(0));
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={revealRef} className="relative">
      <div
        ref={boxRef}
        role="img"
        aria-label="Exemplo ilustrativo: o perfil fictício de Marina Alves conectado à sua formação, experiência, competências, conquistas e projetos"
        className="relative mx-auto aspect-[10/11] w-full max-w-[680px]"
      >
        {/* Back plane: orbits, glow, particles */}
        <Layer depth={-6} className="absolute inset-0 z-0">
          <div className="animate-glow absolute left-1/2 top-[44%] size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua/12 blur-2xl" aria-hidden />
          <Orbits className="absolute left-1/2 top-[44%] size-[96%] -translate-x-1/2 -translate-y-1/2" />
          <Particles count={22} seed={3} />
        </Layer>

        {/* Slow flowing lines that connect nodes to the profile */}
        <svg viewBox="0 0 100 110" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 size-full" aria-hidden>
          {[
            "M14 18 C 30 22, 38 30, 50 42",
            "M86 26 C 70 30, 62 36, 52 44",
            "M10 50 C 24 50, 34 50, 46 52",
            "M88 60 C 74 58, 64 56, 54 54",
            "M26 84 C 34 74, 42 66, 50 58",
          ].map((d, i) => (
            <g key={d}>
              <path d={d} pathLength={1} fill="none" className="draw-line stroke-aqua/55" strokeWidth="1" vectorEffect="non-scaling-stroke" style={{ "--draw-delay": `${700 + i * 160}ms` } as CSSProperties} />
              <path d={d} fill="none" className="animate-dash stroke-aqua/30" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </g>
          ))}
          <path d="M-4 96 C 24 80, 60 104, 104 70" fill="none" className="animate-dash stroke-sage/25" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* Floating orbs at different depths */}
        <Layer depth={22} className="absolute right-[16%] top-[2%] z-30">
          <div className="reveal-scale" style={delay(900)}>
            <div className="orb animate-float-a size-14 sm:size-20" aria-hidden />
          </div>
        </Layer>
        <Layer depth={-14} className="absolute bottom-[22%] right-[4%] z-30">
          <div className="orb-peach animate-float-b size-5 sm:size-7" aria-hidden />
        </Layer>
        <Layer depth={10} className="absolute left-[-2%] top-[54%] z-30">
          <div className="orb animate-float-c size-6 opacity-80 sm:size-9" aria-hidden />
        </Layer>

        {/* Central profile card */}
        <Layer depth={6} className="absolute left-1/2 top-[13%] z-[15] w-[44%] -translate-x-1/2">
          <div className="reveal-scale" style={delay(150)}>
            <div className="glass-node overflow-hidden rounded-[1.4rem] !bg-deep/70">
              <div className="relative">
                <img
                  src={heroPortrait}
                  alt=""
                  width={896}
                  height={1120}
                  className="aspect-[4/4.2] w-full object-cover object-top"
                  fetchPriority="high"
                />
                <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-deep/80 px-2 py-1 text-[0.5rem] font-bold uppercase tracking-[0.12em] text-deep-foreground backdrop-blur sm:text-[0.56rem]">
                  <Sparkles className="size-2.5 text-aqua" /> Exemplo ilustrativo
                </span>
              </div>
              <div className="p-3 sm:p-4">
                <p className="font-display text-lg leading-none sm:text-2xl">Marina Alves</p>
                <p className="mt-1 text-[0.6rem] text-deep-muted sm:text-xs">Gestora de Projetos e Inovação</p>
                <p className="mt-1.5 hidden items-center gap-1 text-[0.62rem] text-deep-muted sm:flex">
                  <MapPin className="size-3" /> São Paulo, SP
                </p>
                {/* Mini timeline */}
                <div className="relative mt-3 flex justify-between text-[0.5rem] text-deep-muted sm:text-[0.56rem]">
                  <span className="absolute inset-x-1 top-[3px] h-px bg-deep-foreground/20" aria-hidden />
                  {["2012", "2016", "2019", "Hoje"].map((t, i) => (
                    <span key={t} className="relative flex flex-col items-center gap-1">
                      <span className={cn("size-1.5 rounded-full", i === 2 ? "bg-aqua shadow-[0_0_8px_var(--aqua)]" : "bg-deep-foreground/50")} />
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Layer>

        {/* Trajectory nodes */}
        <Node x="0%" y="6%" depth={16} float="animate-float-a" floatDelay={0} revealMs={420} className="w-[38%] sm:w-[34%]">
          <NodeLabel icon={<GraduationCap />} label="Formação" />
          <p className="mt-2 text-[0.68rem] font-semibold leading-tight sm:text-sm">Pós em Gestão de Projetos</p>
          <p className="mt-0.5 text-[0.58rem] text-deep-muted sm:text-xs">Concluída em 2019</p>
        </Node>

        <Node x="62%" y="17%" depth={-12} float="animate-float-b" floatDelay={-2} revealMs={560} className="w-[38%] sm:w-[34%]">
          <NodeLabel icon={<Briefcase />} label="Experiência" />
          <p className="mt-2 text-[0.68rem] font-semibold leading-tight sm:text-sm">Coordenadora de Projetos</p>
          <p className="mt-0.5 text-[0.58rem] text-deep-muted sm:text-xs">2019 — atual</p>
        </Node>

        <Node x="0%" y="40%" depth={-18} float="animate-float-c" floatDelay={-4} revealMs={700} className="w-[34%] sm:w-[30%]">
          <NodeLabel icon={<Sparkles />} label="Competências" />
          <div className="mt-2 flex flex-wrap gap-1">
            {["Liderança", "Planejamento", "Comunicação"].map((c) => (
              <span key={c} className="rounded-full bg-deep-foreground/10 px-1.5 py-0.5 text-[0.52rem] font-semibold sm:px-2 sm:text-[0.62rem]">
                {c}
              </span>
            ))}
          </div>
        </Node>

        <Node x="60%" y="52%" depth={14} float="animate-float-a" floatDelay={-3} revealMs={840} className="w-[36%] sm:w-[32%]">
          <NodeLabel icon={<Award />} label="Conquistas" tone="peach" />
          <p className="mt-2 text-[0.68rem] font-semibold leading-tight sm:text-sm">Destaque em Inovação</p>
          <p className="mt-0.5 text-[0.58rem] text-deep-muted sm:text-xs">Reconhecimento interno</p>
        </Node>

        <Node x="12%" y="72%" depth={20} float="animate-float-b" floatDelay={-5} revealMs={980} className="w-[46%] sm:w-[40%]">
          <div className="flex items-center justify-between gap-2">
            <NodeLabel icon={<FolderKanban />} label="Projetos" />
            <span className="text-[0.52rem] font-semibold text-aqua sm:text-[0.62rem]">2 em destaque</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {[
              { src: projectA, t: "Programa de Mentoria" },
              { src: projectB, t: "Expansão Regional" },
            ].map((p) => (
              <div key={p.t} className="overflow-hidden rounded-lg bg-deep-foreground/5">
                <img src={p.src} alt="" loading="lazy" className="aspect-[16/8] w-full object-cover opacity-80" />
                <p className="p-1.5 text-[0.5rem] font-semibold leading-tight sm:text-[0.62rem]">{p.t}</p>
              </div>
            ))}
          </div>
        </Node>
      </div>
    </div>
  );
}
