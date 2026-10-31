import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Award, BookOpen, Briefcase, FolderKanban, GraduationCap, Heart, Sparkles, UserRound } from "lucide-react";

import heroPortrait from "@/assets/hero-portrait.jpg";
import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/use-reveal";

/** Moves with the pointer according to depth (fine pointers only). */
function Depth({ depth, className, style, children }: { depth: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div
      className={cn("transition-transform duration-700 ease-out will-change-transform", className)}
      style={{ transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px), 0)`, ...style }}
    >
      {children}
    </div>
  );
}

type Node = { label: string; icon: ReactNode; x: number; y: number; depth: number; float: string };

// Positions in % of the composition box; lines run from each node to the portrait centre.
const NODES: Node[] = [
  { label: "Apresentação", icon: <UserRound />, x: 12, y: 10, depth: 14, float: "animate-float-a" },
  { label: "Formação", icon: <GraduationCap />, x: 6, y: 34, depth: -12, float: "animate-float-b" },
  { label: "Experiências", icon: <Briefcase />, x: 9, y: 60, depth: 18, float: "animate-float-c" },
  { label: "Conquistas", icon: <Award />, x: 24, y: 84, depth: -16, float: "animate-float-a" },
  { label: "Projetos", icon: <FolderKanban />, x: 86, y: 14, depth: 16, float: "animate-float-b" },
  { label: "Competências", icon: <Sparkles />, x: 92, y: 42, depth: -14, float: "animate-float-c" },
  { label: "Biografia", icon: <BookOpen />, x: 88, y: 70, depth: 12, float: "animate-float-a" },
];

const CX = 52;
const CY = 48;

export function HeroComposition() {
  const boxRef = useRef<HTMLDivElement>(null);
  const revealRef = useReveal<HTMLDivElement>({ threshold: 0.05 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty("--py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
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
        role="img"
        aria-label="Exemplo ilustrativo: uma pessoa ao centro, conectada à sua apresentação, formação, experiências, conquistas, projetos, competências e biografia"
        className="relative mx-auto aspect-[4/4.3] w-full max-w-[640px] sm:aspect-[15/14]"
      >
        {/* Orbit + connection lines */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 size-full" aria-hidden>
          <ellipse cx={CX} cy={CY + 4} rx="44" ry="20" fill="none" className="stroke-aqua/40" strokeWidth="1.2" vectorEffect="non-scaling-stroke" transform={`rotate(-10 ${CX} ${CY})`} />
          <ellipse cx={CX} cy={CY + 4} rx="48" ry="26" fill="none" className="animate-dash stroke-aqua/25" strokeWidth="1" vectorEffect="non-scaling-stroke" transform={`rotate(-10 ${CX} ${CY})`} />
          {NODES.map((n, i) => (
            <path
              key={n.label}
              d={`M${n.x} ${n.y} Q ${(n.x + CX) / 2} ${n.y < CY ? n.y + 10 : n.y - 10}, ${CX} ${CY}`}
              pathLength={1}
              fill="none"
              className="draw-line stroke-aqua/60"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              style={{ "--draw-delay": `${600 + i * 140}ms` } as CSSProperties}
            />
          ))}
        </svg>

        {/* Portrait */}
        <Depth depth={5} className="absolute left-1/2 top-[4%] z-0 w-[54%] -translate-x-1/2 sm:w-[48%]">
          <div className="reveal-scale" style={{ "--reveal-delay": "100ms" } as CSSProperties}>
            <div className="relative">
              <div className="orb animate-float-b absolute -right-6 -top-4 size-16 opacity-80" aria-hidden />
              <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[2rem] border border-deep-foreground/15">
                <img
                  src={heroPortrait}
                  alt=""
                  width={896}
                  height={1120}
                  className="aspect-[4/5.2] w-full object-cover object-top"
                  fetchPriority="high"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-deep/80 to-transparent" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-xl leading-none text-deep-foreground sm:text-2xl">Marina Alves</p>
                  <p className="mt-1 text-[0.7rem] text-deep-muted">Perfil fictício · exemplo ilustrativo</p>
                </div>
              </div>
            </div>
          </div>
        </Depth>

        {/* Connected nodes */}
        {NODES.map((n, i) => (
          <Depth
            key={n.label}
            depth={n.depth}
            className="absolute z-20"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            <div className="-translate-x-1/2 -translate-y-1/2">
              <div className="reveal-scale" style={{ "--reveal-delay": `${350 + i * 120}ms` } as CSSProperties}>
                <div className={cn("motion-reduce:animate-none", n.float)} style={{ animationDelay: `${i * -1.3}s` }}>
                  <div className="flex items-center gap-2 rounded-2xl border border-deep-foreground/15 bg-deep-foreground/10 px-2.5 py-2 text-deep-foreground backdrop-blur-md sm:px-3.5 sm:py-2.5">
                    <span className="grid size-6 place-items-center rounded-full bg-aqua/20 text-aqua [&_svg]:size-3.5 sm:size-7">
                      {n.icon}
                    </span>
                    <span className="whitespace-nowrap text-[0.68rem] font-semibold sm:text-sm">{n.label}</span>
                  </div>
                </div>
              </div>
            </div>
          </Depth>
        ))}

        {/* Heart node: "Sua história" — the point where everything meets */}
        <div className="absolute left-[52%] top-[48%] z-20 -translate-x-1/2 -translate-y-1/2" aria-hidden>
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-aqua/40" />
          <span className="relative grid size-10 place-items-center rounded-full bg-aqua text-deep shadow-float">
            <Heart className="size-4" />
          </span>
        </div>
      </div>
    </div>
  );
}
