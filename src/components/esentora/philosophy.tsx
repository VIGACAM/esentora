import { editorialText } from "./editorial";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Award, Briefcase, FolderKanban, GraduationCap, Sparkles, UserRound } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { delay } from "./section-heading";

/** Generic example — universal, not tied to one profession. */
const CHAIN = [
  { icon: GraduationCap, kind: "Formação", text: "Um curso concluído", link: "se conecta a" },
  { icon: Briefcase, kind: "Experiência", text: "Um desafio no trabalho", link: "que desenvolve" },
  { icon: Sparkles, kind: "Competência", text: "Saber resolver problemas", link: "que aparece em" },
  { icon: FolderKanban, kind: "Projeto", text: "Uma entrega com propósito", link: "e compõe" },
  { icon: Award, kind: "Conquista", text: "Um reconhecimento", link: "" },
];

/** Card positions (%) in "trajectory" mode — a gentle zigzag converging on the identity. */
const PATH = [
  { x: 4, y: 4 },
  { x: 52, y: 14 },
  { x: 6, y: 34 },
  { x: 54, y: 46 },
  { x: 10, y: 64 },
];

export function Philosophy() {
  const ref = useReveal<HTMLElement>({ threshold: 0.2 });
  const [mode, setMode] = useState<"lista" | "trajetoria">("lista");
  const touched = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Show the transformation once when the demo comes into view.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !touched.current) {
          window.setTimeout(() => !touched.current && setMode("trajetoria"), 1400);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = (m: "lista" | "trajetoria") => {
    touched.current = true;
    setMode(m);
  };
  const traj = mode === "trajetoria";

  return (
    <section
      ref={ref}
      className="relative overflow-hidden py-24 sm:py-32"
      aria-labelledby="filosofia-title"
    >
      <div className="mx-auto grid max-w-[1320px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="max-w-xl">
          <p className="eyebrow reveal flex items-center gap-3">
            <span className="h-px w-8 bg-aqua" aria-hidden />
            {editorialText("philosophy.001", "Nossa filosofia")}
          </p>
          <h2
            id="filosofia-title"
            className="reveal-mask mt-5 font-display text-[clamp(2.3rem,4.4vw,3.9rem)] leading-[1.02]"
            style={delay(100)}
          >
            {editorialText(
              "philosophy.002",
              "Você é muito mais do que aquilo que está escrito sobre você.",
            )}
          </h2>
          <blockquote className="reveal mt-9 border-l-2 border-aqua pl-6" style={delay(320)}>
            <p className="font-display text-[clamp(1.4rem,2.2vw,1.9rem)] leading-snug">
              {editorialText(
                "philosophy.003",
                "“Não queremos apenas apresentar o que você faz. Queremos ajudar a revelar a história de",
              )}{" "}
              <em className="text-aqua-ink dark:text-aqua">
                {editorialText("philosophy.004", "quem você é.")}
              </em>
              {editorialText("philosophy.005", "”")}
            </p>
          </blockquote>
          <p className="reveal mt-6 text-muted-foreground" style={delay(420)}>
            {editorialText(
              "philosophy.006",
              "Não criamos uma história artificial. Organizamos, valorizamos e apresentamos o que já faz parte da sua trajetória.",
            )}
          </p>
        </div>

        <div ref={boxRef} className="reveal-scale" style={delay(200)}>
          <div
            role="tablist"
            aria-label="Duas formas de ver a mesma trajetória"
            className="mb-4 inline-flex rounded-full bg-muted p-1"
          >
            {(
              [
                ["lista", "Uma lista"],
                ["trajetoria", "Uma trajetória"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={mode === id}
                onClick={() => pick(id)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  mode === id ? "bg-card text-foreground shadow-soft" : "text-muted-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative h-[460px] overflow-hidden rounded-[1.75rem] border border-border bg-card sm:h-[480px]">
            <div
              className={cn(
                "bg-hero-wash pointer-events-none absolute inset-0 transition-opacity duration-1000",
                traj ? "opacity-100" : "opacity-0",
              )}
              aria-hidden
            />

            {/* Connection line */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 size-full"
              aria-hidden
            >
              <path
                key={mode}
                d="M22 12 C 50 12, 50 20, 70 22 S 40 38, 24 42 S 60 50, 72 54 S 40 70, 28 72 S 50 86, 50 88"
                pathLength={1}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth="1.4"
                className={cn(
                  "stroke-aqua/70 transition-opacity duration-500",
                  traj ? "opacity-100" : "opacity-0",
                )}
                style={
                  {
                    strokeDasharray: 1,
                    strokeDashoffset: traj ? 0 : 1,
                    transition:
                      "stroke-dashoffset 1800ms cubic-bezier(0.65,0,0.35,1) 400ms, opacity 400ms",
                  } as CSSProperties
                }
              />
            </svg>

            {CHAIN.map((c, i) => {
              const p = traj ? (PATH[i] ?? { x: 4, y: 4 }) : { x: 6, y: 5 + i * 13 };
              return (
                <div
                  key={c.kind}
                  className="absolute z-10 w-[44%] [transition:all_1100ms_cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    width: traj ? "40%" : "88%",
                    transitionDelay: `${i * 80}ms`,
                  }}
                >
                  <div
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors duration-700",
                      traj
                        ? "border-aqua/40 bg-card shadow-soft"
                        : "border-transparent bg-muted/60",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-700",
                        traj
                          ? "bg-aqua/20 text-aqua-ink dark:text-aqua"
                          : "bg-card text-muted-foreground",
                      )}
                    >
                      <c.icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                        {c.kind}
                      </p>
                      <p className="truncate text-sm font-semibold">{c.text}</p>
                    </div>
                  </div>
                  {c.link && (
                    <p
                      className={cn(
                        "mt-1 pl-12 text-[0.62rem] italic text-aqua-ink transition-opacity duration-700 dark:text-aqua",
                        traj ? "opacity-100" : "opacity-0",
                      )}
                      style={{ transitionDelay: traj ? `${900 + i * 120}ms` : "0ms" }}
                    >
                      {c.link}
                      {editorialText("philosophy.007", "…")}
                    </p>
                  )}
                </div>
              );
            })}

            {/* Identity */}
            <div
              className={cn(
                "absolute bottom-[4%] left-1/2 z-20 -translate-x-1/2 transition-all duration-1000",
                traj ? "opacity-100" : "translate-y-6 scale-90 opacity-0",
              )}
              style={{ transitionDelay: traj ? "1400ms" : "0ms" }}
            >
              <div className="flex items-center gap-3 rounded-full bg-deep px-5 py-3 text-deep-foreground shadow-float dark:bg-aqua dark:text-deep">
                <UserRound className="size-5 text-aqua dark:text-deep" />
                <span className="font-display text-xl leading-none">
                  {editorialText("philosophy.008", "Sua identidade")}
                  <em>{editorialText("philosophy.009", "profissional")}</em>
                </span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {editorialText(
              "philosophy.010",
              "As mesmas informações. Em lista, ficam soltas. Em trajetória, ganham sentido.",
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
