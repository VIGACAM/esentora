import { editorialText } from "./editorial";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  Award,
  BookOpen,
  Briefcase,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  MapPin,
  QrCode,
  Sparkles,
} from "lucide-react";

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
function Layer({
  depth,
  className,
  style,
  children,
}: {
  depth: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "will-change-transform [transition:transform_900ms_cubic-bezier(0.22,1,0.36,1)]",
        className,
      )}
      style={{
        transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px + var(--sc, 0) * ${(depth / 40).toFixed(3)}px), 0)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export type HeroFormat = "curriculo" | "perfil" | "portfolio" | "identidade";

const Tag = () => (
  <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-deep/80 px-2 py-1 text-[0.5rem] font-bold uppercase tracking-[0.12em] text-deep-foreground backdrop-blur sm:text-[0.56rem]">
    <Sparkles className="size-2.5 text-aqua" />{" "}
    {editorialText("hero-composition.001", "Exemplo ilustrativo")}
  </span>
);
const Bar = ({ w, strong }: { w: string; strong?: boolean }) => (
  <span
    className={cn(
      "block h-1 rounded-full sm:h-1.5",
      strong ? "bg-deep-foreground/70" : "bg-deep-foreground/20",
    )}
    style={{ width: w }}
  />
);

function CentralCard({ format }: { format: HeroFormat }) {
  if (format === "curriculo")
    return (
      <div className="relative p-3 sm:p-5">
        <Tag />
        <FileText className="size-4 text-aqua sm:size-5" />
        <p className="mt-2 font-display text-lg leading-none sm:text-2xl">
          {editorialText("hero-composition.002", "Marina Alves")}
        </p>
        <p className="mt-1 text-[0.6rem] text-deep-muted sm:text-xs">
          {editorialText("hero-composition.003", "Gestora de Projetos e Inovação")}
        </p>
        {["Resumo", "Experiência", "Formação", "Competências"].map((t, i) => (
          <div key={t} className="mt-3 sm:mt-4">
            <p className="text-[0.5rem] font-bold uppercase tracking-[0.16em] text-aqua sm:text-[0.58rem]">
              {t}
            </p>
            <div className="mt-1.5 space-y-1">
              <Bar w={`${88 - i * 6}%`} />
              <Bar w={`${64 + i * 5}%`} />
            </div>
          </div>
        ))}
        <span className="mt-4 inline-block rounded bg-aqua px-1.5 py-0.5 text-[0.5rem] font-bold text-deep sm:text-[0.58rem]">
          {editorialText("hero-composition.004", "PDF · ATS")}
        </span>
      </div>
    );
  if (format === "portfolio")
    return (
      <div className="relative p-2.5 sm:p-3">
        <Tag />
        <div className="grid grid-cols-2 gap-1.5">
          <img
            src={projectA}
            alt=""
            className="col-span-2 aspect-[16/9] w-full rounded-lg object-cover"
          />
          <img src={projectB} alt="" className="aspect-square w-full rounded-lg object-cover" />
          <img
            src={heroPortrait}
            alt=""
            className="aspect-square w-full rounded-lg object-cover object-top"
          />
        </div>
        <p className="mt-3 font-display text-lg leading-none sm:text-2xl">
          {editorialText("hero-composition.005", "Projetos de Marina")}
        </p>
        <p className="mt-1 text-[0.6rem] text-deep-muted sm:text-xs">
          {editorialText("hero-composition.006", "Mentoria · Expansão regional · Inovação")}
        </p>
      </div>
    );
  if (format === "identidade")
    return (
      <div className="relative p-3 sm:p-5">
        <Tag />
        <div className="flex items-center gap-3">
          <img
            src={heroPortrait}
            alt=""
            className="size-12 rounded-full object-cover object-top sm:size-16"
          />
          <div>
            <p className="font-display text-lg leading-none sm:text-2xl">
              {editorialText("hero-composition.007", "Marina Alves")}
            </p>
            <p className="mt-1 text-[0.6rem] text-deep-muted sm:text-xs">
              {editorialText("hero-composition.008", "Biografia profissional")}
            </p>
          </div>
        </div>
        <p className="mt-3 font-display text-sm italic leading-snug text-deep-foreground/90 sm:text-lg">
          {editorialText(
            "hero-composition.009",
            "“Conecta pessoas, processos e ideias para tirar planos do papel.”",
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-1">
          {[
            { i: <BookOpen />, t: editorialText("hero-composition.010", "Biografia") },
            { i: <FileText />, t: editorialText("hero-composition.011", "Currículo") },
            { i: <Globe />, t: editorialText("hero-composition.012", "Página") },
            { i: <QrCode />, t: editorialText("hero-composition.013", "QR") },
          ].map((c) => (
            <span
              key={c.t}
              className="inline-flex items-center gap-1 rounded-full bg-aqua/15 px-1.5 py-0.5 text-[0.5rem] font-semibold text-aqua sm:text-[0.6rem] [&_svg]:size-2.5"
            >
              {c.i}
              {c.t}
            </span>
          ))}
        </div>
      </div>
    );
  return (
    <>
      <div className="relative">
        <img
          src={heroPortrait}
          alt=""
          width={896}
          height={1120}
          className="aspect-[4/4.2] w-full object-cover object-top"
          fetchPriority="high"
        />
        <Tag />
      </div>
      <div className="p-3 sm:p-4">
        <p className="font-display text-lg leading-none sm:text-2xl">
          {editorialText("hero-composition.014", "Marina Alves")}
        </p>
        <p className="mt-1 text-[0.6rem] text-deep-muted sm:text-xs">
          {editorialText("hero-composition.015", "Gestora de Projetos e Inovação")}
        </p>
        <p className="mt-1.5 hidden items-center gap-1 text-[0.62rem] text-deep-muted sm:flex">
          <MapPin className="size-3" /> {editorialText("hero-composition.016", "São Paulo, SP")}
        </p>
        <div className="relative mt-3 flex justify-between text-[0.5rem] text-deep-muted sm:text-[0.56rem]">
          <span className="absolute inset-x-1 top-[3px] h-px bg-deep-foreground/20" aria-hidden />
          {["2012", "2016", "2019", "Hoje"].map((t, i) => (
            <span key={t} className="relative flex flex-col items-center gap-1">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  i === 2 ? "bg-aqua shadow-[0_0_8px_var(--aqua)]" : "bg-deep-foreground/50",
                )}
              />
              {t}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

function NodeLabel({
  icon,
  label,
  tone = "aqua",
}: {
  icon: ReactNode;
  label: string;
  tone?: "aqua" | "peach";
}) {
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
      <span className="text-[0.56rem] font-bold uppercase tracking-[0.18em] text-deep-foreground/70 sm:text-[0.62rem]">
        {label}
      </span>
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
  w,
  className,
  children,
}: {
  w: string;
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
    <Layer depth={depth} className="absolute z-20" style={{ left: x, top: y, width: w }}>
      <div className="reveal-scale" style={delay(revealMs)}>
        <div
          className={cn("motion-reduce:animate-none", float)}
          style={{ animationDelay: `${floatDelay}s` }}
        >
          <div
            tabIndex={0}
            className={cn(
              "glass-node rounded-2xl !bg-deep/55 p-2.5 text-deep-foreground outline-none sm:p-3.5",
              className,
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </Layer>
  );
}

export function HeroComposition({ format = "perfil" }: { format?: HeroFormat }) {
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
          <div
            className="animate-glow absolute left-1/2 top-[44%] size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua/12 blur-2xl"
            aria-hidden
          />
          <Orbits className="absolute left-1/2 top-[44%] size-[96%] -translate-x-1/2 -translate-y-1/2" />
          <Particles count={22} seed={3} />
        </Layer>

        {/* Slow flowing lines that connect nodes to the profile */}
        <svg
          viewBox="0 0 100 110"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 size-full"
          aria-hidden
        >
          {[
            "M14 18 C 30 22, 38 30, 50 42",
            "M86 26 C 70 30, 62 36, 52 44",
            "M10 50 C 24 50, 34 50, 46 52",
            "M88 60 C 74 58, 64 56, 54 54",
            "M26 84 C 34 74, 42 66, 50 58",
          ].map((d, i) => (
            <g key={d}>
              <path
                d={d}
                pathLength={1}
                fill="none"
                className="draw-line stroke-aqua/55"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                style={{ "--draw-delay": `${700 + i * 160}ms` } as CSSProperties}
              />
              <path
                d={d}
                fill="none"
                className="animate-dash stroke-aqua/30"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
          <path
            d="M-4 96 C 24 80, 60 104, 104 70"
            fill="none"
            className="animate-dash stroke-sage/25"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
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

        {/* Central card — the same trajectory in the selected format */}
        <Layer depth={6} className="absolute left-1/2 top-[13%] z-[15] w-[44%] -translate-x-1/2">
          <div className="reveal-scale" style={delay(150)}>
            <div className="glass-node overflow-hidden rounded-[1.4rem] !bg-deep/70">
              <div key={format} className="swap-in">
                <CentralCard format={format} />
              </div>
            </div>
          </div>
        </Layer>

        {/* Shareable address — the digital presence */}
        <Layer depth={12} className="absolute left-[56%] top-[90%] z-20 hidden sm:block">
          <div className="reveal-scale" style={delay(1100)}>
            <div className="glass-node flex items-center gap-2 rounded-full !bg-deep/60 px-3 py-1.5 text-[0.62rem] font-semibold text-deep-foreground">
              <Globe className="size-3 text-aqua" />{" "}
              {editorialText("hero-composition.017", "esentora / marina-alves")}
            </div>
          </div>
        </Layer>

        {/* Trajectory nodes */}
        <Node
          x="0%"
          y="6%"
          depth={16}
          float="animate-float-a"
          floatDelay={0}
          revealMs={420}
          w="34%"
        >
          <NodeLabel icon={<GraduationCap />} label="Formação" />
          <p className="mt-2 text-[0.68rem] font-semibold leading-tight sm:text-sm">
            {editorialText("hero-composition.018", "Pós em Gestão de Projetos")}
          </p>
          <p className="mt-0.5 text-[0.58rem] text-deep-muted sm:text-xs">
            {editorialText("hero-composition.019", "Concluída em 2019")}
          </p>
        </Node>

        <Node
          x="62%"
          y="17%"
          depth={-12}
          float="animate-float-b"
          floatDelay={-2}
          revealMs={560}
          w="34%"
        >
          <NodeLabel icon={<Briefcase />} label="Experiência" />
          <p className="mt-2 text-[0.68rem] font-semibold leading-tight sm:text-sm">
            {editorialText("hero-composition.020", "Coordenadora de Projetos")}
          </p>
          <p className="mt-0.5 text-[0.58rem] text-deep-muted sm:text-xs">
            {editorialText("hero-composition.021", "2019 — atual")}
          </p>
        </Node>

        <Node
          x="0%"
          y="40%"
          depth={-18}
          float="animate-float-c"
          floatDelay={-4}
          revealMs={700}
          w="30%"
        >
          <NodeLabel icon={<Sparkles />} label="Competências" />
          <div className="mt-2 flex flex-wrap gap-1">
            {["Liderança", "Planejamento", "Comunicação"].map((c) => (
              <span
                key={c}
                className="rounded-full bg-deep-foreground/10 px-1.5 py-0.5 text-[0.52rem] font-semibold sm:px-2 sm:text-[0.62rem]"
              >
                {c}
              </span>
            ))}
          </div>
        </Node>

        <Node
          x="60%"
          y="52%"
          depth={14}
          float="animate-float-a"
          floatDelay={-3}
          revealMs={840}
          w="32%"
        >
          <NodeLabel icon={<Award />} label="Conquistas" tone="peach" />
          <p className="mt-2 text-[0.68rem] font-semibold leading-tight sm:text-sm">
            {editorialText("hero-composition.022", "Destaque em Inovação")}
          </p>
          <p className="mt-0.5 text-[0.58rem] text-deep-muted sm:text-xs">
            {editorialText("hero-composition.023", "Reconhecimento interno")}
          </p>
        </Node>

        <Node
          x="12%"
          y="72%"
          depth={20}
          float="animate-float-b"
          floatDelay={-5}
          revealMs={980}
          w="40%"
        >
          <div className="flex items-center justify-between gap-2">
            <NodeLabel icon={<FolderKanban />} label="Projetos" />
            <span className="text-[0.52rem] font-semibold text-aqua sm:text-[0.62rem]">
              {editorialText("hero-composition.024", "2 em destaque")}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {[
              { src: projectA, t: editorialText("hero-composition.025", "Programa de Mentoria") },
              { src: projectB, t: editorialText("hero-composition.026", "Expansão Regional") },
            ].map((p) => (
              <div key={p.t} className="overflow-hidden rounded-lg bg-deep-foreground/5">
                <img
                  src={p.src}
                  alt=""
                  loading="lazy"
                  className="aspect-[16/8] w-full object-cover opacity-80"
                />
                <p className="p-1.5 text-[0.5rem] font-semibold leading-tight sm:text-[0.62rem]">
                  {p.t}
                </p>
              </div>
            ))}
          </div>
        </Node>
      </div>
    </div>
  );
}
