import { editorialText } from "./editorial";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRight,
  Award,
  FileText,
  GraduationCap,
  Link2,
  Newspaper,
  Presentation,
} from "lucide-react";

import imgA from "@/assets/solution-portfolio.jpg";
import imgB from "@/assets/solution-site.jpg";
import imgC from "@/assets/benefits-professional.jpg";
import imgD from "@/assets/solution-biografia.jpg";
import { useReveal } from "@/hooks/use-reveal";
import { delay } from "./section-heading";

type Frag = {
  x: string;
  y: string;
  sx: string;
  sy: string;
  r: number;
  w: string;
  content: ReactNode;
};

const Chip = ({ icon, label }: { icon: ReactNode; label: string }) => (
  <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold shadow-soft [&_svg]:size-3.5 [&_svg]:text-aqua-ink dark:[&_svg]:text-aqua">
    {icon}
    {label}
  </div>
);

const Photo = ({ src }: { src: string }) => (
  <div className="rounded-xl border border-border bg-card p-1.5 shadow-soft">
    <img src={src} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
  </div>
);

// Final positions cluster around the centre; sx/sy push each fragment outward at first.
const FRAGS: Frag[] = [
  { x: "6%", y: "8%", sx: "-60px", sy: "-50px", r: -8, w: "34%", content: <Photo src={imgA} /> },
  { x: "62%", y: "4%", sx: "70px", sy: "-40px", r: 7, w: "30%", content: <Photo src={imgB} /> },
  { x: "66%", y: "60%", sx: "80px", sy: "60px", r: -6, w: "30%", content: <Photo src={imgC} /> },
  { x: "4%", y: "62%", sx: "-70px", sy: "70px", r: 6, w: "32%", content: <Photo src={imgD} /> },
  {
    x: "38%",
    y: "2%",
    sx: "0px",
    sy: "-70px",
    r: 4,
    w: "auto",
    content: <Chip icon={<FileText />} label="Currículo.pdf" />,
  },
  {
    x: "0%",
    y: "44%",
    sx: "-90px",
    sy: "0px",
    r: -4,
    w: "auto",
    content: <Chip icon={<GraduationCap />} label="Diploma" />,
  },
  {
    x: "74%",
    y: "44%",
    sx: "90px",
    sy: "0px",
    r: 5,
    w: "auto",
    content: <Chip icon={<Award />} label="Certificados" />,
  },
  {
    x: "40%",
    y: "88%",
    sx: "0px",
    sy: "70px",
    r: -3,
    w: "auto",
    content: <Chip icon={<Link2 />} label="Redes sociais" />,
  },
  {
    x: "14%",
    y: "88%",
    sx: "-50px",
    sy: "60px",
    r: 3,
    w: "auto",
    content: <Chip icon={<Presentation />} label="Palestras" />,
  },
  {
    x: "66%",
    y: "92%",
    sx: "60px",
    sy: "60px",
    r: -5,
    w: "auto",
    content: <Chip icon={<Newspaper />} label="Artigos" />,
  },
];

export function Reflection() {
  const ref = useReveal<HTMLElement>({ threshold: 0.2 });

  return (
    <section
      ref={ref}
      className="relative overflow-hidden py-24 sm:py-32"
      aria-labelledby="reflexao-title"
    >
      <div className="mx-auto grid max-w-[1320px] items-center gap-16 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="max-w-lg">
          <h2
            id="reflexao-title"
            className="reveal font-display text-[clamp(2.3rem,4.4vw,3.9rem)] leading-[1.02] tracking-[-0.015em]"
          >
            {editorialText(
              "reflection.001",
              "Quantas partes importantes da sua trajetória ainda permanecem desconhecidas?",
            )}
          </h2>
          <p
            className="reveal mt-6 text-lg leading-relaxed text-muted-foreground"
            style={delay(150)}
          >
            {editorialText(
              "reflection.002",
              "Sua trajetória é muito mais do que um cargo, um diploma ou um documento.",
            )}
          </p>
          <a
            href="#a-esentora"
            className="reveal group mt-9 inline-flex items-center gap-3 font-semibold"
            style={delay(400)}
          >
            {editorialText("reflection.003", "Imagine toda a sua trajetória em um só lugar.")}
            <span className="grid size-8 place-items-center rounded-full bg-deep text-deep-foreground transition-transform group-hover:translate-x-1 dark:bg-aqua dark:text-deep">
              <ArrowRight className="size-4" />
            </span>
          </a>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[600px]" aria-hidden>
          <div className="blob animate-morph absolute inset-[12%] bg-aqua/15" />
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
            <ellipse
              cx="50"
              cy="50"
              rx="46"
              ry="30"
              fill="none"
              pathLength={1}
              className="draw-line stroke-aqua/60"
              strokeWidth="0.4"
              style={{ "--draw-delay": "1400ms" } as CSSProperties}
            />
          </svg>

          {FRAGS.map((f, i) => (
            <div key={i} className="absolute" style={{ left: f.x, top: f.y, width: f.w }}>
              <div
                className="converge"
                style={
                  {
                    "--sx": f.sx,
                    "--sy": f.sy,
                    "--r": `${f.r}deg`,
                    "--reveal-delay": `${400 + i * 60}ms`,
                  } as CSSProperties
                }
              >
                {f.content}
              </div>
            </div>
          ))}

          {/* The organized result */}
          <div className="absolute left-1/2 top-1/2 w-[38%] -translate-x-1/2 -translate-y-1/2">
            <div className="reveal-scale" style={{ "--reveal-delay": "1700ms" } as CSSProperties}>
              <div className="rounded-2xl border border-aqua/50 bg-deep p-4 text-deep-foreground shadow-float">
                <div className="mx-auto grid size-12 place-items-center rounded-full bg-aqua/20">
                  <div className="orb size-7" />
                </div>
                <p className="mt-3 text-center font-display text-lg leading-tight">
                  {editorialText("reflection.004", "Uma só apresentação")}
                </p>
                <div className="mt-3 space-y-1.5">
                  <div className="h-1.5 rounded-full bg-aqua/60" />
                  <div className="h-1.5 w-4/5 rounded-full bg-deep-foreground/25" />
                  <div className="h-1.5 w-3/5 rounded-full bg-deep-foreground/25" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
