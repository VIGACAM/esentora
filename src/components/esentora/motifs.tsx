import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Deterministic pseudo-random so SSR and client render identical particles. */
function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/** Small twinkling points of light. Recurring brand motif across sections. */
export function Particles({ count = 18, seed = 1, className, tone = "aqua" }: { count?: number; seed?: number; className?: string; tone?: "aqua" | "light" }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)} aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => seeded(seed * 100 + i * 7 + k);
        const size = 2 + Math.round(r(1) * 3);
        return (
          <span
            key={i}
            className={cn("animate-twinkle absolute rounded-full", tone === "aqua" ? "bg-aqua" : "bg-deep-foreground")}
            style={
              {
                left: `${(r(2) * 100).toFixed(2)}%`,
                top: `${(r(3) * 100).toFixed(2)}%`,
                width: size,
                height: size,
                "--tw": `${(3 + r(4) * 4).toFixed(2)}s`,
                "--td": `${(-r(5) * 6).toFixed(2)}s`,
                boxShadow: size > 3 ? "0 0 10px var(--aqua)" : undefined,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/**
 * A fluid aqua line that crosses the boundary between two sections, with a light
 * travelling along it — makes the page read as one continuous story.
 */
export function Thread({ variant = 1, className }: { variant?: 1 | 2 | 3; className?: string }) {
  const paths = {
    1: "M-20 90 C 220 10, 420 150, 720 70 S 1180 -10, 1460 60",
    2: "M-20 40 C 300 130, 520 -10, 800 70 S 1220 140, 1460 40",
    3: "M-20 110 C 260 60, 380 10, 640 60 S 1100 150, 1460 30",
  } as const;
  const d = paths[variant];
  return (
    <div className={cn("pointer-events-none relative z-10 h-28 sm:h-36", className)} aria-hidden>
      <svg viewBox="0 0 1440 140" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <path d={d} pathLength={1} fill="none" className="draw-line stroke-aqua/60" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
        <path d={d} fill="none" className="animate-dash stroke-aqua/25" strokeWidth="1" vectorEffect="non-scaling-stroke" transform="translate(0 10)" />
      </svg>
      {/* Travelling light (desktop proportions; path scales with the svg) */}
      <svg viewBox="0 0 1440 140" preserveAspectRatio="none" className="absolute inset-0 hidden size-full overflow-visible md:block">
        <circle r="4" className="fill-aqua" style={{ offsetPath: `path("${d}")`, "--travel": "12s" } as CSSProperties}>
          <animateMotion dur="12s" repeatCount="indefinite" path={d} />
        </circle>
      </svg>
    </div>
  );
}

/** Concentric orbit rings — echoed in hero, name story and final CTA. */
export function Orbits({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={cn("pointer-events-none", className)} aria-hidden>
      <circle cx="100" cy="100" r="96" fill="none" className="stroke-aqua/20" strokeWidth="0.4" />
      <g className="animate-spin-slow origin-center [transform-box:fill-box]">
        <circle cx="100" cy="100" r="74" fill="none" className="stroke-aqua/30" strokeWidth="0.4" strokeDasharray="1 5" />
        <circle cx="174" cy="100" r="1.8" className="fill-aqua" />
      </g>
      <circle cx="100" cy="100" r="52" fill="none" className="stroke-deep-foreground/10" strokeWidth="0.4" />
    </svg>
  );
}
