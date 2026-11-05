import { ArrowRight, FileUp, MessageCircleHeart, Sparkles, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CHAPTERS, chapterState, storyCompletion, type ChapterId, type Story } from "@/lib/trajetoria/story";
import { cn } from "@/lib/utils";

/** Entry screen: "Toda trajetória tem uma história." with the animated path. */
export function TrajetoriaIntro({
  story,
  onStart,
  onInterview,
  onImport,
  importing,
}: {
  story: Story;
  onStart: () => void;
  onInterview: () => void;
  onImport: (text: string) => void;
  importing: boolean;
}) {
  const completion = storyCompletion(story);
  const started = completion > 0;
  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-deep px-6 py-14 text-deep-foreground sm:px-12 sm:py-20">
      <TrajectoryPath className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full opacity-60" />
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-aqua/10 blur-3xl" />
      <div className="relative max-w-2xl">
        <p className="mb-4 text-xs font-semibold uppercase text-aqua">Minha trajetória</p>
        <h2 className="font-display text-4xl leading-tight sm:text-6xl">
          Toda trajetória tem uma história. <span className="italic text-aqua">Vamos contar a sua?</span>
        </h2>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-deep-foreground/75 sm:text-base">
          A ESENTORA ajuda você a transformar experiências, conhecimentos, conquistas e objetivos em
          uma apresentação profissional completa — no seu ritmo, capítulo por capítulo.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button variant="brand" size="xl" onClick={onStart}>
            {started ? "Continuar minha história" : "Começar minha história"}
            <ArrowRight />
          </Button>
          <Button
            variant="outline"
            size="xl"
            className="border-aqua/40 bg-transparent text-deep-foreground hover:bg-aqua/10 hover:text-deep-foreground"
            onClick={onInterview}
          >
            <MessageCircleHeart /> Entrevista com IA
          </Button>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-deep-foreground/70">
          <ImportTrigger onImport={onImport} importing={importing} />
          <span className="inline-flex items-center gap-2">
            <UserRound className="size-4 text-aqua" /> Suas informações do perfil já estão aqui
          </span>
          <span className="inline-flex items-center gap-2">
            <Sparkles className="size-4 text-aqua" /> Nada é inventado: você revisa tudo
          </span>
        </div>
        {started && (
          <p className="mt-6 text-xs text-deep-foreground/60">
            Sua história está {completion}% contada — retome de onde parou.
          </p>
        )}
      </div>
    </section>
  );
}

function ImportTrigger({ onImport, importing }: { onImport: (text: string) => void; importing: boolean }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 transition hover:text-deep-foreground">
      <FileUp className="size-4 text-aqua" />
      {importing ? "Organizando seu currículo…" : "Importar currículo (.txt ou colar texto)"}
      <input
        type="file"
        accept=".txt,.md,text/plain"
        className="hidden"
        disabled={importing}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (file.size > 200_000) return;
          onImport(await file.text());
        }}
      />
    </label>
  );
}

/** Organic animated path with connecting dots — the journey metaphor. */
export function TrajectoryPath({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 160" preserveAspectRatio="none" className={className} aria-hidden>
      <path
        d="M-20 130 C 120 110, 180 40, 300 70 S 480 140, 600 90 S 760 30, 840 60"
        fill="none"
        stroke="var(--color-aqua)"
        strokeWidth="1.5"
        strokeDasharray="6 8"
        className="traj-line"
      />
      {[
        [60, 118],
        [300, 70],
        [470, 128],
        [600, 90],
        [760, 48],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill="var(--color-aqua)" className="traj-dot" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
    </svg>
  );
}

const stateLabel: Record<string, string> = {
  vazio: "Não iniciado",
  rascunho: "Em construção",
  completo: "Preenchido",
};

/** Chapter navigation: a vertical journey line with real states. */
export function ChapterNav({
  story,
  active,
  onSelect,
  extra,
}: {
  story: Story;
  active: string;
  onSelect: (id: ChapterId) => void;
  extra?: React.ReactNode;
}) {
  const completion = storyCompletion(story);
  return (
    <nav aria-label="Capítulos da trajetória" className="space-y-1">
      <div className="mb-4 px-1">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Sua história</span>
          <span>{completion}%</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-aqua transition-[width] duration-700"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>
      <ol className="relative space-y-1 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-px before:bg-border">
        {CHAPTERS.map((c) => {
          const state = chapterState(story, c.id);
          const isActive = active === c.id;
          return (
            <li key={c.id} className="relative">
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition",
                  isActive ? "bg-secondary" : "hover:bg-secondary/60",
                )}
              >
                <span
                  className={cn(
                    "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 bg-background transition",
                    state === "completo"
                      ? "border-aqua bg-aqua/15"
                      : state === "rascunho"
                        ? "border-peach bg-peach/10"
                        : "border-border",
                  )}
                >
                  <span
                    className={cn(
                      "size-2 rounded-full transition",
                      state === "completo" ? "bg-aqua" : state === "rascunho" ? "bg-peach" : "bg-border",
                    )}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-sm font-medium", isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
                    {c.name}
                  </span>
                  <span className="block text-[11px] text-muted-foreground/80">{stateLabel[state]}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {extra}
    </nav>
  );
}
