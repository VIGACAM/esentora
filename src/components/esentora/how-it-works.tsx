import { editorialText, liveEditorial } from "./editorial";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CheckCircle2, FileText, Globe, Link2, Mic, Presentation } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";
import { STEPS } from "./content";
import { delay, SectionHeading } from "./section-heading";

type Pos = { x: number; y: number; r?: number; o?: number; s?: number };

/** Loose pieces of a trajectory. Each has a position per step (x/y in %). */
const PIECES: { label: string; pos: [Pos, Pos, Pos, Pos] }[] = liveEditorial(() => [
  {
    label: editorialText("how-it-works.001", "História"),
    pos: [
      { x: 8, y: 14, r: -8 },
      { x: 6, y: 18 },
      { x: 34, y: 26, s: 0.8 },
      { x: 34, y: 26, s: 0.8, o: 0 },
    ],
  },
  {
    label: editorialText("how-it-works.002", "Formação"),
    pos: [
      { x: 66, y: 8, r: 6 },
      { x: 6, y: 36 },
      { x: 34, y: 37, s: 0.8 },
      { x: 34, y: 37, s: 0.8, o: 0 },
    ],
  },
  {
    label: editorialText("how-it-works.003", "Experiências"),
    pos: [
      { x: 38, y: 32, r: -3 },
      { x: 37, y: 18 },
      { x: 34, y: 48, s: 0.8 },
      { x: 34, y: 48, s: 0.8, o: 0 },
    ],
  },
  {
    label: editorialText("how-it-works.004", "Competências"),
    pos: [
      { x: 74, y: 44, r: 9 },
      { x: 37, y: 36 },
      { x: 34, y: 59, s: 0.8 },
      { x: 34, y: 59, s: 0.8, o: 0 },
    ],
  },
  {
    label: editorialText("how-it-works.005", "Projetos"),
    pos: [
      { x: 12, y: 62, r: 5 },
      { x: 68, y: 18 },
      { x: 34, y: 70, s: 0.8 },
      { x: 34, y: 70, s: 0.8, o: 0 },
    ],
  },
  {
    label: editorialText("how-it-works.006", "Interesses"),
    pos: [
      { x: 52, y: 70, r: -6 },
      { x: 68, y: 36 },
      { x: 54, y: 26, s: 0.8 },
      { x: 54, y: 26, s: 0.8, o: 0 },
    ],
  },
  {
    label: editorialText("how-it-works.007", "Objetivos"),
    pos: [
      { x: 30, y: 84, r: 3 },
      { x: 68, y: 54 },
      { x: 54, y: 37, s: 0.8 },
      { x: 54, y: 37, s: 0.8, o: 0 },
    ],
  },
]);

const GROUPS = liveEditorial(() => [
  { label: editorialText("how-it-works.008", "Quem você é"), x: 6 },
  { label: editorialText("how-it-works.009", "O que construiu"), x: 37 },
  { label: editorialText("how-it-works.010", "Para onde vai"), x: 68 },
]);

const OUTPUTS = liveEditorial(() => [
  {
    icon: Globe,
    label: editorialText("how-it-works.011", "Página profissional"),
    c: "left-[4%] top-[12%]",
  },
  {
    icon: FileText,
    label: editorialText("how-it-works.012", "Documento PDF"),
    c: "right-[4%] top-[12%]",
  },
  {
    icon: Presentation,
    label: editorialText("how-it-works.013", "Material de apresentação"),
    c: "left-[4%] bottom-[12%]",
  },
  {
    icon: Link2,
    label: editorialText("how-it-works.014", "Endereço compartilhável"),
    c: "right-[4%] bottom-[12%]",
  },
]);

function Stage({ step }: { step: number }) {
  return (
    <div
      className="relative h-[360px] overflow-hidden rounded-[1.75rem] border border-border bg-card sm:h-[420px]"
      aria-hidden
    >
      <div className="bg-hero-wash pointer-events-none absolute inset-0" />

      {/* Step 1 — interview */}
      <div
        className={cn(
          "absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-deep px-3 py-1.5 text-xs font-semibold text-deep-foreground transition-all duration-700",
          step === 0 ? "opacity-100" : "translate-y-3 opacity-0",
        )}
      >
        <Mic className="size-3.5 text-aqua" />{" "}
        {editorialText("how-it-works.015", "Conversa sobre sua trajetória")}
      </div>

      {/* Step 2 — group headings */}
      {GROUPS.map((g) => (
        <p
          key={g.label}
          className={cn(
            "absolute top-[7%] text-[0.6rem] font-bold uppercase tracking-[0.16em] text-aqua-ink transition-all duration-700 dark:text-aqua",
            step === 1 ? "opacity-100" : "opacity-0",
          )}
          style={{ left: `${g.x}%` }}
        >
          {g.label}
        </p>
      ))}

      {/* Step 3/4 — the document being built */}
      <div
        className={cn(
          "absolute left-1/2 top-1/2 h-[78%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-background shadow-float transition-all duration-1000",
          step >= 2 ? "opacity-100" : "scale-90 opacity-0",
          step === 3 && "scale-[0.82]",
        )}
      >
        <div className="flex items-center gap-2 border-b border-border p-3">
          <span className="size-6 rounded-full bg-aqua/50" />
          <span className="h-2 w-20 rounded-full bg-foreground/50" />
        </div>
        <div
          className={cn(
            "space-y-2 p-3 transition-opacity duration-700",
            step === 3 ? "opacity-100" : "opacity-0",
          )}
        >
          {["90%", "70%", "84%", "60%", "76%", "50%"].map((w) => (
            <span
              key={w}
              className="block h-1.5 rounded-full bg-foreground/15"
              style={{ width: w }}
            />
          ))}
          <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-aqua/20 px-2 py-1 text-[0.6rem] font-bold">
            <CheckCircle2 className="size-3" />{" "}
            {editorialText("how-it-works.016", "Aprovado por você")}
          </span>
        </div>
      </div>

      {/* Moving pieces */}
      {PIECES.map((p, i) => {
        const pos = p.pos[step] ?? p.pos[0];
        return (
          <span
            key={p.label}
            className="absolute z-10 whitespace-nowrap rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold shadow-soft [transition:all_1000ms_cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              opacity: pos.o ?? 1,
              transform: `rotate(${pos.r ?? 0}deg) scale(${pos.s ?? 1})`,
              transitionDelay: `${i * 50}ms`,
            }}
          >
            {p.label}
          </span>
        );
      })}

      {/* Step 4 — formats */}
      {OUTPUTS.map((o, i) => (
        <div
          key={o.label}
          className={cn(
            "absolute z-20 flex items-center gap-2 rounded-2xl bg-deep px-3 py-2 text-[0.68rem] font-semibold text-deep-foreground transition-all duration-700 sm:text-xs",
            o.c,
            step === 3 ? "opacity-100" : "scale-75 opacity-0",
          )}
          style={{ transitionDelay: step === 3 ? `${300 + i * 120}ms` : "0ms" }}
        >
          <o.icon className="size-3.5 text-aqua" /> {o.label}
        </div>
      ))}
    </div>
  );
}

export function HowItWorks() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setStep((s) => (s + 1) % STEPS.length), 3400);
    return () => window.clearTimeout(t);
  }, [step, paused, visible]);

  return (
    <section
      id="como-funciona"
      ref={ref}
      className="relative overflow-hidden py-20 sm:py-28"
      aria-labelledby="como-title"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHeading
          eyebrow={editorialText("how-it-works.017", "Como funciona")}
          title={
            <span id="como-title">
              {editorialText("how-it-works.018", "De informações soltas a uma presença completa.")}
            </span>
          }
          sub={editorialText(
            "how-it-works.019",
            "Você participa de cada etapa e aprova tudo antes de qualquer publicação.",
          )}
        />

        <div
          ref={boxRef}
          className="reveal mt-14 grid items-center gap-8 lg:grid-cols-[0.8fr_1.2fr]"
          style={delay(200)}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <ol role="tablist" aria-label="Etapas do processo" className="relative space-y-2">
            <span className="absolute bottom-8 left-[1.6rem] top-8 w-px bg-border" aria-hidden />
            <span
              className="absolute left-[1.6rem] top-8 w-px bg-aqua transition-all duration-700"
              style={{ height: `calc((100% - 4rem) * ${step / (STEPS.length - 1)})` }}
              aria-hidden
            />
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={step === i}
                  onClick={() => setStep(i)}
                  className={cn(
                    "relative flex w-full items-start gap-4 rounded-2xl p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    step === i ? "bg-card shadow-soft" : "hover:bg-card/60",
                  )}
                >
                  <span
                    className={cn(
                      "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border font-display text-lg transition-colors duration-500",
                      i <= step ? "border-aqua bg-aqua text-deep" : "border-border bg-background",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-display text-2xl leading-tight">{s.title}</span>
                    <span
                      className={cn(
                        "block overflow-hidden text-sm leading-relaxed text-muted-foreground transition-all duration-500",
                        step === i ? "mt-1 max-h-24 opacity-100" : "max-h-0 opacity-0",
                      )}
                    >
                      {s.text}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <Stage step={step} />
        </div>

        <div
          className="reveal mt-8 flex flex-col items-start gap-3 rounded-2xl bg-muted px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
          style={delay(300) as CSSProperties}
        >
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="size-4 text-aqua-ink dark:text-aqua" />{" "}
            {editorialText("how-it-works.020", "Nada é publicado sem a sua aprovação.")}
          </span>
          <span className="text-muted-foreground">
            {editorialText(
              "how-it-works.021",
              "Vita, Perfil e Portfólio: você envia, nós organizamos. Identidade, Signature e Business: começam com uma entrevista.",
            )}
          </span>
        </div>
      </div>
    </section>
  );
}
