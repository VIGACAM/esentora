import { useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Headset,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Mic,
  Minus,
  Monitor,
  QrCode,
  RotateCcw,
  Smartphone,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { CONTACT_EMAIL, FOUNDER, PRODUCTS, type ProductId } from "./content";
import { useRegion } from "./region";

/* ---------------------------------------------------------------- shared */

/** A field the client will fill in — never presented as real data. */
export function Editable({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      title="Campo editável — preenchido com as informações do cliente"
      className={cn("rounded border border-dashed border-aqua/70 bg-aqua/10 px-1 text-[0.95em] italic", className)}
    >
      {children}
    </span>
  );
}

export function DemoTag({ children = "Demonstração ilustrativa", className }: { children?: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-peach-soft px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-foreground",
        className,
      )}
    >
      <Sparkles className="size-3" /> {children}
    </span>
  );
}

function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
  size = "md",
}: {
  options: readonly { id: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="tablist" aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "press inline-flex items-center gap-1.5 rounded-full font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5",
            size === "sm" ? "px-2.5 py-1 text-[0.68rem]" : "px-3 py-1.5 text-xs",
            value === o.id ? "bg-aqua text-deep shadow-soft" : "bg-muted text-muted-foreground hover:bg-aqua/15 hover:text-foreground",
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Panel that re-animates (fade + rise + de-blur) each time `k` changes. */
const Fade = ({ k, children, className }: { k: string; children: ReactNode; className?: string }) => (
  <div key={k} className={cn("swap-in", className)}>
    {children}
  </div>
);

const Kicker = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn("text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted-foreground", className)}>{children}</p>
);

const Chip = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("inline-flex items-center gap-1 rounded-full bg-aqua/15 px-2.5 py-1 text-xs font-semibold", className)}>{children}</span>
);

const founderName = () => FOUNDER.name ?? FOUNDER.namePlaceholder;

/* ---------------------------------------------------------------- Vita */

const CV_PAGES = 2;

const CV_EXPERIENCE = [
  {
    role: "Suporte técnico",
    bullets: [
      "Atendimento a usuários, com registro e acompanhamento de cada solicitação até a solução.",
      "Diagnóstico de problemas e identificação de causas recorrentes para propor ajustes.",
      "Comunicação clara com pessoas de diferentes áreas e níveis de conhecimento técnico.",
    ],
  },
  {
    role: "Rotinas administrativas e operacionais",
    bullets: [
      "Organização de rotinas e controle de informações da operação.",
      "Análise de etapas do processo para reduzir retrabalho e apoiar a melhoria contínua.",
    ],
  },
];

function CvSection({ title, children, plain }: { title: string; children: ReactNode; plain?: boolean }) {
  return (
    <section className="mt-3.5">
      <h5 className={cn("text-[0.66rem] font-bold uppercase tracking-[0.16em]", !plain && "flex items-center gap-2 text-aqua-ink dark:text-aqua")}>
        {!plain && <span className="h-px w-3 bg-aqua" aria-hidden />}
        {title}
      </h5>
      <div className="mt-1">{children}</div>
    </section>
  );
}

/** Two-page reference résumé built only from the founder's confirmed trajectory. */
function CvPage({ page, plain = false }: { page: number; plain?: boolean }) {
  return (
    <article
      className={cn(
        "mx-auto flex w-full max-w-[520px] flex-col rounded-md bg-card px-6 py-6 text-[0.72rem] leading-relaxed text-card-foreground shadow-float ring-1 ring-border sm:min-h-[620px] sm:px-9 sm:text-[0.76rem]",
        plain && "font-sans",
      )}
    >
      {/* running header */}
      {page === 1 ? (
        <header className={cn("pb-3", plain ? "border-b border-foreground/30" : "border-b-2 border-aqua/60")}>
          <h4 className="text-lg font-bold tracking-tight sm:text-xl">
            <Editable>{founderName()}</Editable>
          </h4>
          <p className="mt-0.5 font-semibold">Analista de Processos e Suporte Técnico</p>
          <p className="mt-1 text-muted-foreground">
            <Editable>e-mail</Editable> · <Editable>telefone</Editable> · <Editable>cidade</Editable> · <Editable>LinkedIn</Editable>
          </p>
        </header>
      ) : (
        <header className="flex items-center justify-between border-b border-foreground/15 pb-2 text-[0.62rem] text-muted-foreground">
          <span className="font-semibold">
            <Editable>{founderName()}</Editable>
          </span>
          <span>Currículo</span>
        </header>
      )}

      <div className="flex-1">
        {page === 1 ? (
          <>
            <CvSection title="Resumo profissional" plain={plain}>
              <p>{FOUNDER.summary}</p>
            </CvSection>
            <CvSection title="Competências técnicas" plain={plain}>
              <p>Suporte técnico · Análise de processos · Organização de informações · Sistemas · Dados</p>
            </CvSection>
            <CvSection title="Experiência profissional" plain={plain}>
              {CV_EXPERIENCE.map((e) => (
                <div key={e.role} className="mt-2 first:mt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="font-semibold">
                      {e.role} — <Editable>Empresa</Editable>
                    </p>
                    <p className="text-muted-foreground">
                      <Editable>mm/aaaa</Editable> – <Editable>mm/aaaa</Editable>
                    </p>
                  </div>
                  <ul className="mt-0.5 space-y-0.5">
                    {e.bullets.map((b) => (
                      <li key={b} className="flex gap-1.5">
                        <span aria-hidden>•</span> {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CvSection>
          </>
        ) : (
          <>
            <CvSection title="Formação acadêmica" plain={plain}>
              <p className="font-semibold">{FOUNDER.education}</p>
              <p className="text-muted-foreground">
                <Editable>Instituição</Editable> · <Editable>ano de conclusão</Editable>
              </p>
            </CvSection>
            <CvSection title="Competências comportamentais" plain={plain}>
              <p>Resolução de problemas · Melhoria contínua · Atendimento a pessoas · Comunicação</p>
            </CvSection>
            <CvSection title="Ferramentas" plain={plain}>
              <p>
                <Editable>ferramentas confirmadas pelo cliente</Editable>
              </p>
            </CvSection>
            <CvSection title="Cursos e certificações" plain={plain}>
              <p className="text-muted-foreground">Incluídos somente quando informados e confirmados.</p>
            </CvSection>
            <CvSection title="Idiomas" plain={plain}>
              <p>
                <Editable>idioma · nível</Editable>
              </p>
            </CvSection>
            <CvSection title="Interesses profissionais" plain={plain}>
              <p>{FOUNDER.interests.join(" · ")}</p>
            </CvSection>
          </>
        )}
      </div>

      <footer className="mt-5 flex items-center justify-between border-t border-foreground/10 pt-2 text-[0.6rem] text-muted-foreground">
        <span>{plain ? "Arquivo de candidatura" : "Prévia visual"}</span>
        <span>
          Página {page} de {CV_PAGES}
        </span>
      </footer>
    </article>
  );
}

const ATS = ["Uma coluna", "Seções convencionais", "Texto selecionável", "Contato no corpo do documento", "Datas consistentes", "Palavras-chave naturais"];

const CAREER_STAGES = [
  {
    id: "inicio",
    label: "Início de carreira",
    order: ["Resumo e objetivo", "Formação", "Cursos e projetos acadêmicos", "Competências", "Estágios e voluntariado"],
    tip: "A formação e os projetos vêm antes: mostram potencial quando a experiência ainda é curta.",
  },
  {
    id: "experiente",
    label: "Experiente",
    order: ["Resumo profissional", "Experiências", "Competências", "Formação", "Cursos e idiomas"],
    tip: "As experiências lideram, com atividades e conhecimentos aplicados em cada função.",
  },
  {
    id: "especialista",
    label: "Especialista",
    order: ["Resumo de especialidade", "Áreas de atuação", "Experiências relevantes", "Certificações e publicações", "Formação"],
    tip: "A especialidade ganha destaque e só entra o que reforça a área de atuação.",
  },
  {
    id: "transicao",
    label: "Em transição",
    order: ["Objetivo na nova área", "Competências transferíveis", "Cursos na nova área", "Experiências conectadas", "Formação"],
    tip: "O foco está no que conecta a trajetória anterior à nova direção — sem inventar experiência.",
  },
] as const;

const JOBS = [
  {
    id: "processos",
    label: "Analista de processos",
    text: ["Buscamos pessoa para ", "mapear processos", ", propor ", "melhoria contínua", " e apoiar na ", "resolução de problemas", " operacionais. Desejável trabalhar com ", "indicadores e dados", ". Diferencial: ", "certificação Lean", "."],
    keys: [
      { k: "Mapeamento de processos", ok: true },
      { k: "Melhoria contínua", ok: true },
      { k: "Resolução de problemas", ok: true },
      { k: "Indicadores e dados", ok: "partial" as const },
      { k: "Certificação Lean", ok: false },
    ],
    summary: "Profissional com formação em Análise e Desenvolvimento de Sistemas e experiência em análise de processos, resolução de problemas e melhoria contínua em rotinas operacionais.",
  },
  {
    id: "suporte",
    label: "Suporte técnico",
    text: ["Vaga para ", "atendimento a usuários", ", ", "registro de chamados", " e ", "diagnóstico de problemas", " em ", "sistemas de TI", ". Desejável ", "inglês avançado", "."],
    keys: [
      { k: "Atendimento a usuários", ok: true },
      { k: "Registro de chamados", ok: true },
      { k: "Diagnóstico de problemas", ok: true },
      { k: "Sistemas de TI", ok: true },
      { k: "Inglês avançado", ok: false },
    ],
    summary: "Profissional de suporte técnico com experiência no atendimento a usuários, registro e acompanhamento de solicitações e diagnóstico de problemas, com formação em sistemas.",
  },
  {
    id: "administrativo",
    label: "Assistente administrativo",
    text: ["Procuramos apoio em ", "rotinas administrativas", ", ", "organização de informações", " e ", "atendimento", ". Atividades de ", "controle de documentos", ". Requisito: ", "pacote de escritório avançado", "."],
    keys: [
      { k: "Rotinas administrativas", ok: true },
      { k: "Organização de informações", ok: true },
      { k: "Atendimento", ok: true },
      { k: "Controle de documentos", ok: "partial" as const },
      { k: "Pacote de escritório avançado", ok: false },
    ],
    summary: "Profissional com experiência em rotinas administrativas e operacionais, organização de informações e atendimento a pessoas, com foco em processos e melhoria contínua.",
  },
] as const;

function VitaDemo() {
  const [view, setView] = useState<"cv" | "perfil" | "compare" | "job">("cv");
  const [page, setPage] = useState(1);
  const [all, setAll] = useState(false);
  const [plain, setPlain] = useState(false);
  const [stage, setStage] = useState<(typeof CAREER_STAGES)[number]["id"]>("inicio");
  const [rewritten, setRewritten] = useState(0);
  const [job, setJob] = useState<(typeof JOBS)[number]["id"]>("processos");
  const currentJob = JOBS.find((j) => j.id === job)!;
  const currentStage = CAREER_STAGES.find((s) => s.id === stage)!;

  return (
    <div className="flex h-full flex-col gap-4">
      <Seg
        label="Visualizações do currículo"
        value={view}
        onChange={setView}
        options={[
          { id: "cv", label: "Currículo", icon: <FileText /> },
          { id: "perfil", label: "Estrutura por perfil", icon: <Users /> },
          { id: "compare", label: "Antes × depois", icon: <Sparkles /> },
          { id: "job", label: "Adaptar à vaga", icon: <Check /> },
        ]}
      />

      {view === "cv" && (
        <Fade k="cv" className="flex flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={all || page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="press grid size-8 place-items-center rounded-full border border-border disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="min-w-20 text-center text-xs font-semibold">{all ? "Todas as páginas" : `Página ${page} / ${CV_PAGES}`}</span>
              <button
                type="button"
                aria-label="Próxima página"
                disabled={all || page === CV_PAGES}
                onClick={() => setPage((p) => p + 1)}
                className="press grid size-8 place-items-center rounded-full border border-border disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Seg
                size="sm"
                label="Versão do documento"
                value={plain ? "ats" : "visual"}
                onChange={(v) => setPlain(v === "ats")}
                options={[
                  { id: "visual", label: "Prévia visual" },
                  { id: "ats", label: "Arquivo ATS" },
                ]}
              />
              <button type="button" onClick={() => setAll((a) => !a)} className="press rounded-full bg-muted px-2.5 py-1 text-[0.68rem] font-semibold hover:text-foreground">
                {all ? "Ver uma página" : "Ver as duas páginas"}
              </button>
            </div>
          </div>
          <div className={cn("grid gap-4", all && "xl:grid-cols-2")}>
            {(all ? [1, 2] : [page]).map((p) => (
              <Fade key={`${p}-${plain}`} k={`p${p}-${plain}`}>
                <CvPage page={p} plain={plain} />
              </Fade>
            ))}
          </div>
          <div className="rounded-2xl bg-muted p-4">
            <Kicker>{plain ? "Arquivo de candidatura compatível com ATS" : "A prévia pode ser mais visual — o arquivo de candidatura, não"}</Kicker>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {ATS.map((a) => (
                <li key={a} className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-[0.68rem] font-semibold">
                  <Check className="size-3 text-aqua-ink dark:text-aqua" /> {a}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              Na entrega: PDF com texto selecionável, pronto para enviar e imprimir. Versão editável em DOCX quando prevista na solução.
            </p>
          </div>
        </Fade>
      )}

      {view === "perfil" && (
        <Fade k="perfil" className="flex flex-col gap-4">
          <Seg size="sm" label="Momento de carreira" value={stage} onChange={setStage} options={CAREER_STAGES.map((s) => ({ id: s.id, label: s.label }))} />
          <div className="grid gap-4 md:grid-cols-[1fr_0.9fr]">
            <ol key={stage} className="space-y-2 rounded-2xl border border-border bg-card p-5">
              <Kicker className="mb-3">Ordem das seções</Kicker>
              {currentStage.order.map((s, i) => (
                <li
                  key={s}
                  className="swap-in flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5 text-sm font-medium"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[0.65rem] font-bold", i === 0 ? "bg-aqua text-deep" : "border border-aqua/60")}>
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-deep p-5 text-deep-foreground">
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-aqua">{currentStage.label}</p>
                <p key={stage} className="swap-in mt-3 font-display text-2xl leading-snug">{currentStage.tip}</p>
              </div>
              <p className="text-xs text-deep-muted">A mesma base técnica, organizada de acordo com o momento e o objetivo de cada pessoa.</p>
            </div>
          </div>
        </Fade>
      )}

      {view === "compare" && (
        <Fade k="compare" className="flex flex-col gap-4">
          <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-2xl border border-dashed border-foreground/25 bg-muted/60 p-5">
              <Kicker>Descrição genérica</Kicker>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Responsável pelo suporte. Atendimento de chamados. Ajudava em outras tarefas quando precisava.</p>
            </div>
            <div className="grid place-items-center">
              <span className="grid size-9 place-items-center rounded-full bg-aqua text-deep">
                <ArrowRight className="hidden size-4 md:block" />
                <ArrowDown className="size-4 md:hidden" />
              </span>
            </div>
            <div className="rounded-2xl border border-aqua/50 bg-card p-5 shadow-soft">
              <Kicker className="text-aqua-ink dark:text-aqua">Descrição estruturada</Kicker>
              <p key={rewritten} className="mt-3 text-sm leading-relaxed">
                <mark className="type-in inline rounded bg-aqua/25 px-0.5 text-foreground">Prestou suporte técnico</mark> a usuários,{" "}
                <mark className="type-in inline rounded bg-sage/35 px-0.5 text-foreground" style={{ animationDelay: "350ms" }}>
                  registrando e acompanhando cada solicitação até a solução
                </mark>
                , e{" "}
                <mark className="type-in inline rounded bg-peach/35 px-0.5 text-foreground" style={{ animationDelay: "700ms" }}>
                  identificou causas recorrentes para propor ajustes no processo
                </mark>
                .
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-[0.62rem] font-semibold text-muted-foreground">
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-aqua" /> Atividade</span>
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-sage" /> Responsabilidade</span>
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-peach" /> Conhecimento aplicado</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">O mesmo histórico, com mais clareza e contexto. Resultados e números entram apenas quando são reais.</p>
            <button type="button" onClick={() => setRewritten((r) => r + 1)} className="press inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-semibold">
              <RotateCcw className="size-3.5" /> Reescrever de novo
            </button>
          </div>
        </Fade>
      )}

      {view === "job" && (
        <Fade k="job" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Seg size="sm" label="Vagas de exemplo" value={job} onChange={setJob} options={JOBS.map((j) => ({ id: j.id, label: j.label }))} />
            <DemoTag>Vaga fictícia</DemoTag>
          </div>
          <Fade k={job} className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-dashed border-foreground/25 bg-muted/50 p-5">
              <Kicker>1 · Requisitos da vaga</Kicker>
              <p className="mt-3 text-sm leading-relaxed">
                {currentJob.text.map((t, i) =>
                  i % 2 === 1 ? (
                    <mark key={i} className="rounded bg-aqua/25 px-0.5 font-semibold text-foreground">{t}</mark>
                  ) : (
                    <span key={i}>{t}</span>
                  ),
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <Kicker>2 · Requisitos × trajetória real</Kicker>
              <ul className="mt-3 space-y-1.5">
                {currentJob.keys.map(({ k, ok }) => (
                  <li key={k} className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3 py-1.5 text-[0.8rem]">
                    <span className="font-medium">{k}</span>
                    {ok === true ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[0.7rem] font-semibold text-aqua-ink dark:text-aqua"><Check className="size-3.5" /> Conecta</span>
                    ) : ok === "partial" ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[0.7rem] font-semibold text-muted-foreground"><Minus className="size-3.5" /> Confirmar</span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[0.7rem] font-semibold text-muted-foreground"><X className="size-3.5" /> Não consta</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-deep p-5 text-deep-foreground md:col-span-2">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-aqua">3 · Resumo direcionado</p>
              <p className="mt-2 text-sm leading-relaxed">{currentJob.summary}</p>
            </div>
          </Fade>
          <p className="text-xs text-muted-foreground">
            Só entra o que existe na sua trajetória: o que não consta não é inventado. Um bom currículo comunica melhor suas qualificações, mas não garante contratação.
          </p>
        </Fade>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- QR (illustrative) */

/** Deterministic illustrative QR pattern (not scannable). */
function FakeQr({ className }: { className?: string }) {
  const cells = Array.from({ length: 21 * 21 }, (_, i) => {
    const x = i % 21;
    const y = Math.floor(i / 21);
    const finder = (cx: number, cy: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
    if (finder(0, 0) || finder(14, 0) || finder(0, 14)) {
      const lx = (x % 14) % 7;
      const ly = (y % 14) % 7;
      return lx === 0 || ly === 0 || lx === 6 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
    }
    const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return v - Math.floor(v) > 0.5;
  });
  return (
    <div className={cn("grid grid-cols-[repeat(21,1fr)] gap-0 rounded-lg bg-card p-2", className)} aria-hidden>
      {cells.map((on, i) => (
        <span key={i} className={cn("aspect-square", on ? "bg-foreground" : "bg-transparent")} />
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Perfil */

const PROFILE_SECTIONS = [
  { id: "sobre", label: "Sobre" },
  { id: "trajetoria", label: "Trajetória" },
  { id: "competencias", label: "Competências" },
  { id: "compartilhar", label: "Compartilhar" },
] as const;

function Portrait({ className }: { className?: string }) {
  return (
    <div className={cn("relative grid place-items-center overflow-hidden bg-gradient-to-br from-aqua/50 via-sage/40 to-deep/30", className)} aria-hidden>
      <UserRound className="size-1/2 text-deep/50 dark:text-deep-foreground/60" strokeWidth={1.2} />
    </div>
  );
}

function PerfilDemo() {
  const [device, setDevice] = useState<"mobile" | "desktop">("desktop");
  const [active, setActive] = useState<(typeof PROFILE_SECTIONS)[number]["id"]>("sobre");
  const scroller = useRef<HTMLDivElement>(null);

  const go = (id: (typeof PROFILE_SECTIONS)[number]["id"]) => {
    setActive(id);
    const box = scroller.current;
    const el = box?.querySelector<HTMLElement>(`[data-sec="${id}"]`);
    if (box && el) box.scrollTo({ top: el.offsetTop - 8, behavior: "smooth" });
  };

  const mobile = device === "mobile";

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Seg
          label="Dispositivo"
          value={device}
          onChange={setDevice}
          options={[
            { id: "desktop", label: "Computador", icon: <Monitor /> },
            { id: "mobile", label: "Celular", icon: <Smartphone /> },
          ]}
        />
        <Seg size="sm" label="Seções da página" value={active} onChange={go} options={PROFILE_SECTIONS} />
      </div>

      <div
        className={cn(
          "mx-auto w-full overflow-hidden border-border bg-background shadow-float transition-[max-width,border-radius] duration-700 ease-out",
          mobile ? "max-w-[300px] rounded-[2.2rem] border-[6px]" : "max-w-full rounded-2xl border",
        )}
      >
        <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-2">
          {mobile ? <span className="mx-auto h-1.5 w-14 rounded-full bg-foreground/15" /> : <Globe className="size-3.5 text-muted-foreground" />}
          {!mobile && (
            <span className="truncate text-[0.68rem] font-semibold text-muted-foreground">
              esentora.com/<Editable>seu-nome</Editable>
            </span>
          )}
        </div>
        <div key={device} ref={scroller} className="swap-in relative h-[440px] overflow-y-auto scroll-smooth">
          <div data-sec="sobre" className={cn("bg-deep p-5 text-deep-foreground", !mobile && "sm:grid sm:grid-cols-[140px_1fr] sm:items-center sm:gap-6 sm:p-7")}>
            <Portrait className={cn("mx-auto size-24 rounded-full ring-4 ring-aqua/30", !mobile && "sm:mx-0 sm:size-32")} />
            <div className={cn("mt-4 text-center", !mobile && "sm:mt-0 sm:text-left")}>
              <p className="font-display text-3xl leading-none">
                <Editable className="not-italic">{founderName()}</Editable>
              </p>
              <p className="mt-2 text-xs text-deep-muted">{FOUNDER.headline}</p>
              <p className="mt-3 text-sm leading-relaxed text-deep-foreground/85">{FOUNDER.summary}</p>
              <div className={cn("mt-4 flex flex-wrap justify-center gap-1.5", !mobile && "sm:justify-start")}>
                {FOUNDER.interests.map((s) => (
                  <span key={s} className="rounded-full border border-deep-foreground/20 px-2.5 py-0.5 text-[0.65rem] font-semibold">{s}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-7 p-5">
            <section data-sec="trajetoria">
              <h5 className="eyebrow">Linha do tempo</h5>
              <ol className={cn("relative mt-4", mobile ? "space-y-3 border-l border-aqua/50 pl-4" : "grid grid-cols-4 gap-2")}>
                {!mobile && <span className="absolute left-3 right-3 top-[11px] h-px bg-aqua/50" aria-hidden />}
                {FOUNDER.journey.map((j, i) => (
                  <li key={j.title} className="lift relative rounded-xl">
                    <span
                      className={cn(
                        "grid size-[22px] place-items-center rounded-full bg-aqua text-[0.6rem] font-bold text-deep",
                        mobile ? "absolute -left-[27px] top-0.5" : "relative z-10",
                      )}
                    >
                      {i + 1}
                    </span>
                    <p className={cn("text-[0.58rem] font-bold uppercase tracking-[0.14em] text-aqua-ink dark:text-aqua", !mobile && "mt-2")}>{j.kind}</p>
                    <p className="text-[0.8rem] font-semibold leading-snug">{j.title}</p>
                    <p className="text-[0.68rem] text-muted-foreground">
                      <Editable>período</Editable>
                    </p>
                  </li>
                ))}
              </ol>
            </section>
            <section data-sec="competencias">
              <h5 className="eyebrow">Competências e especialidades</h5>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {FOUNDER.skills.map((s) => (
                  <span key={s} className="rounded-full bg-aqua/15 px-2.5 py-1 text-xs font-semibold transition-transform duration-300 hover:-translate-y-0.5">{s}</span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted p-3">
                <GraduationCap className="size-5 shrink-0 text-aqua-ink dark:text-aqua" />
                <div>
                  <p className="text-sm font-semibold">{FOUNDER.education}</p>
                  <p className="text-xs text-muted-foreground"><Editable>instituição</Editable></p>
                </div>
              </div>
            </section>
            <section data-sec="compartilhar" className="pb-4">
              <h5 className="eyebrow">Compartilhar</h5>
              <div className={cn("mt-3 grid items-center gap-4 rounded-2xl bg-deep p-4 text-deep-foreground", !mobile && "sm:grid-cols-[auto_1fr]")}>
                <FakeQr className={cn("w-28 ring-1 ring-deep-foreground/20", mobile && "mx-auto")} />
                <div className={cn(mobile && "text-center")}>
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-aqua">Endereço próprio</p>
                  <p className="mt-1 font-display text-xl">esentora.com/<span className="italic">seu-nome</span></p>
                  <p className="mt-2 text-xs text-deep-muted">No cartão, no e-mail ou na apresentação: quem escaneia chega direto à sua página.</p>
                  <div className={cn("mt-3 flex gap-2", mobile && "justify-center")}>
                    {[
                      { i: <Mail className="size-4" />, t: "E-mail" },
                      { i: <Linkedin className="size-4" />, t: "LinkedIn" },
                    ].map((b) => (
                      <span key={b.t} className="inline-flex items-center gap-1.5 rounded-full bg-deep-foreground/10 px-3 py-1.5 text-[0.68rem] font-semibold">
                        {b.i}
                        {b.t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">Um único endereço para compartilhar sua trajetória — no celular e no computador. QR Code ilustrativo; o real é gerado na entrega.</p>
    </div>
  );
}

/* ---------------------------------------------------------------- Portfólio */

function FlowArt() {
  return (
    <div className="flex h-full flex-wrap items-center justify-center gap-2 p-4">
      {["Entrada", "Análise", "Ajuste", "Rotina"].map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <span className={cn("rounded-lg px-2.5 py-2 text-[0.62rem] font-bold", i === 2 ? "bg-aqua text-deep" : "bg-card text-foreground shadow-soft")}>{s}</span>
          {i < 3 && <ArrowRight className="size-3 text-muted-foreground" />}
        </div>
      ))}
    </div>
  );
}
function BoardArt() {
  return (
    <div className="grid h-full grid-cols-3 gap-2 p-4">
      {["Aberto", "Em análise", "Resolvido"].map((c, i) => (
        <div key={c} className="rounded-lg bg-card/80 p-2">
          <p className="text-[0.55rem] font-bold uppercase tracking-wider text-muted-foreground">{c}</p>
          {Array.from({ length: 3 - i + 1 }).map((_, k) => (
            <div key={k} className={cn("mt-1.5 h-3 rounded", i === 2 ? "bg-aqua/50" : "bg-foreground/10")} />
          ))}
        </div>
      ))}
    </div>
  );
}
function PaintArt() {
  return (
    <div className="flex h-full items-center justify-center gap-3 p-4">
      <div className="grid grid-cols-5 gap-1.5">
        {["bg-aqua", "bg-sage", "bg-peach", "bg-deep", "bg-aqua/50", "bg-peach/60", "bg-sage/60", "bg-deep/60", "bg-aqua-soft", "bg-foreground/20"].map((c, i) => (
          <span key={i} className={cn("size-6 rounded-md shadow-soft", c)} />
        ))}
      </div>
      <div className="space-y-1.5 rounded-lg bg-card p-2 shadow-soft">
        {[70, 52, 60].map((w) => (
          <div key={w} className="h-1.5 rounded-full bg-foreground/15" style={{ width: w }} />
        ))}
      </div>
    </div>
  );
}
function PathArt() {
  return (
    <div className="relative flex h-full items-center justify-around p-4">
      <svg className="absolute inset-x-6 top-1/2 h-8 -translate-y-1/2" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
        <path d="M0 5 C 20 0, 30 10, 50 5 S 80 0, 100 5" fill="none" className="stroke-aqua/60" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="3 3" />
      </svg>
      {["Boas-vindas", "Prática", "Avaliação"].map((s, i) => (
        <span key={s} className={cn("relative rounded-full px-2.5 py-1 text-[0.6rem] font-bold", i === 1 ? "bg-aqua text-deep" : "bg-card shadow-soft")}>{s}</span>
      ))}
    </div>
  );
}
function ChartArt() {
  return (
    <div className="flex h-full items-end justify-center gap-2 p-5">
      {[40, 65, 50, 80, 60, 90, 72].map((h, i) => (
        <span key={i} className={cn("w-5 rounded-t-md", i === 5 ? "bg-aqua" : "bg-sage/60")} style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}
function PosterArt() {
  return (
    <div className="flex h-full items-center justify-center gap-3 p-4">
      <div className="flex h-[85%] aspect-[3/4] flex-col justify-between rounded-lg bg-deep p-2 text-deep-foreground shadow-soft">
        <span className="size-4 rounded-full bg-peach" />
        <span className="font-display text-sm italic leading-none">Encontro</span>
      </div>
      <div className="flex h-[70%] aspect-square items-center justify-center rounded-lg bg-aqua/30">
        <span className="size-6 rotate-45 rounded-sm border-2 border-deep/60" />
      </div>
    </div>
  );
}

type Project = {
  id: string;
  title: string;
  area: "Tecnologia" | "Administrativo" | "Educacional" | "Consultoria" | "Criativo";
  founder?: boolean;
  art: ComponentType;
  context: ReactNode;
  goal: ReactNode;
  challenge: ReactNode;
  role: ReactNode;
  process: string[];
  tools: string[];
  result: ReactNode;
};

const PROJECTS: Project[] = [
  {
    id: "tencolors",
    title: "TEN COLORS",
    area: "Tecnologia",
    founder: true,
    art: PaintArt,
    context: "Projeto relacionado a uma loja de tintas.",
    goal: "Sistema de gestão e relacionamento.",
    challenge: <Editable>a confirmar com o fundador</Editable>,
    role: <Editable>a confirmar com o fundador</Editable>,
    process: ["Entendimento da rotina", "Organização das informações", "Construção do sistema"],
    tools: ["Desenvolvimento de sistemas", "Análise de processos", "Relacionamento com clientes"],
    result: <Editable>preenchido apenas com dados reais</Editable>,
  },
  {
    id: "processo",
    title: "Mapeamento de um processo administrativo",
    area: "Administrativo",
    art: FlowArt,
    context: "Uma rotina com etapas pouco claras e retrabalho frequente.",
    goal: "Tornar o fluxo visível e identificar onde ajustar.",
    challenge: "Cada pessoa executava a rotina de um jeito, sem registro comum.",
    role: "Levantamento das etapas, conversa com as pessoas envolvidas e proposta de melhoria.",
    process: ["Entrevistas", "Desenho do fluxo", "Pontos de retrabalho", "Proposta"],
    tools: ["Análise de processos", "Fluxogramas", "Melhoria contínua"],
    result: "Fluxo documentado e compartilhado com a equipe.",
  },
  {
    id: "suporte",
    title: "Organização da base de atendimento",
    area: "Tecnologia",
    art: BoardArt,
    context: "Solicitações recorrentes registradas de forma dispersa.",
    goal: "Acompanhar cada caso até a solução.",
    challenge: "Sem categorias, era difícil perceber problemas repetidos.",
    role: "Padronização das categorias e acompanhamento das soluções.",
    process: ["Levantamento", "Categorias", "Acompanhamento", "Revisão"],
    tools: ["Suporte técnico", "Resolução de problemas", "Atendimento"],
    result: "Casos organizados por categoria, com histórico de solução.",
  },
  {
    id: "trilha",
    title: "Trilha de formação para novos colaboradores",
    area: "Educacional",
    art: PathArt,
    context: "Pessoas novas aprendiam a rotina de forma desigual.",
    goal: "Criar uma sequência clara de aprendizado.",
    challenge: "Conteúdos espalhados e sem ordem definida.",
    role: "Organização dos conteúdos e definição das etapas.",
    process: ["Mapeamento de conteúdos", "Sequência", "Materiais", "Avaliação"],
    tools: ["Didática", "Organização de conteúdo", "Comunicação"],
    result: "Uma trilha única, revisada com a equipe.",
  },
  {
    id: "diagnostico",
    title: "Diagnóstico para um pequeno negócio",
    area: "Consultoria",
    art: ChartArt,
    context: "Um negócio local com informações espalhadas em controles diferentes.",
    goal: "Reunir os dados e apontar prioridades.",
    challenge: "Separar o essencial do acessório com poucos dados.",
    role: "Coleta, organização e apresentação das prioridades.",
    process: ["Escuta", "Coleta de dados", "Análise", "Recomendações"],
    tools: ["Dados", "Análise", "Apresentação"],
    result: "Relatório com prioridades acordadas com o cliente.",
  },
  {
    id: "evento",
    title: "Identidade de um encontro comunitário",
    area: "Criativo",
    art: PosterArt,
    context: "Um encontro local precisava de uma comunicação reconhecível.",
    goal: "Criar peças coerentes para divulgar o evento.",
    challenge: "Pouco tempo e muitos formatos diferentes.",
    role: "Conceito visual e adaptação das peças.",
    process: ["Conceito", "Peças principais", "Adaptações", "Entrega"],
    tools: ["Criação", "Comunicação visual", "Organização"],
    result: "Conjunto de peças com a mesma linguagem visual.",
  },
];

const AREAS = ["Todos", "Tecnologia", "Administrativo", "Educacional", "Consultoria", "Criativo"] as const;

function ProjectFrame({ p, frame }: { p: Project; frame: number }) {
  if (frame === 0) return <p.art />;
  if (frame === 1)
    return (
      <div className="flex h-full flex-wrap items-center justify-center gap-2 p-4">
        {p.process.map((s, i) => (
          <span key={s} className="swap-in inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-[0.68rem] font-semibold shadow-soft" style={{ animationDelay: `${i * 90}ms` }}>
            <span className="text-aqua-ink dark:text-aqua">{i + 1}</span> {s}
          </span>
        ))}
      </div>
    );
  return (
    <div className="flex h-full items-center justify-center p-4">
      <div className="max-w-sm rounded-xl bg-deep px-5 py-4 text-center text-deep-foreground shadow-soft">
        <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-aqua">Resultado</p>
        <p className="mt-1 text-sm">{p.result}</p>
      </div>
    </div>
  );
}

function PortfolioDemo() {
  const [area, setArea] = useState<(typeof AREAS)[number]>("Todos");
  const [open, setOpen] = useState<string | null>(null);
  const [frame, setFrame] = useState(0);
  const list = PROJECTS.filter((p) => area === "Todos" || p.area === area);
  const idx = open ? PROJECTS.findIndex((p) => p.id === open) : -1;
  const p = idx >= 0 ? PROJECTS[idx] : null;

  const openAt = (id: string) => {
    setOpen(id);
    setFrame(0);
  };
  const step = (d: number) => {
    const n = PROJECTS[(idx + d + PROJECTS.length) % PROJECTS.length]!;
    openAt(n.id);
  };

  return (
    <div className="flex h-full flex-col gap-4">
      {p ? (
        <Fade k={p.id} className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="relative h-48 bg-muted">
            <Fade k={`${p.id}-${frame}`} className="h-full">
              <ProjectFrame p={p} frame={frame} />
            </Fade>
            <button type="button" onClick={() => setOpen(null)} className="press absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-card px-3 py-1.5 text-xs font-semibold shadow-soft">
              <ArrowLeft className="size-3.5" /> Todos os projetos
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5" role="tablist" aria-label="Imagens do projeto">
              {["Visão geral", "Processo", "Resultado"].map((f, i) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={frame === i}
                  aria-label={f}
                  onClick={() => setFrame(i)}
                  className={cn("h-2 rounded-full transition-all duration-300", frame === i ? "w-6 bg-aqua" : "w-2 bg-foreground/25 hover:bg-foreground/40")}
                />
              ))}
            </div>
          </div>
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-aqua-ink dark:text-aqua">{p.area}</p>
              {p.founder ? <Chip className="text-[0.6rem]">Projeto do fundador</Chip> : <DemoTag className="py-0.5">Demonstrativo</DemoTag>}
            </div>
            <h4 className="mt-1 font-display text-3xl leading-tight">{p.title}</h4>
            <dl className="mt-4 grid gap-2.5 text-sm sm:grid-cols-2">
              {(
                [
                  ["Contexto", p.context],
                  ["Objetivo", p.goal],
                  ["Desafio", p.challenge],
                  ["Participação", p.role],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="rounded-xl bg-muted/60 p-3">
                  <dt className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">{k}</dt>
                  <dd className="mt-1">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 rounded-xl bg-muted/60 p-3">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">Ferramentas e conhecimentos aplicados</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.tools.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </div>
            </div>
            {p.founder && <p className="mt-3 text-xs text-muted-foreground">Somente nome e proposta estão confirmados. Os demais campos serão preenchidos com o fundador.</p>}
            <div className="mt-5 flex justify-between">
              <button type="button" onClick={() => step(-1)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
                <ChevronLeft className="size-4" /> Anterior
              </button>
              <button type="button" onClick={() => step(1)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
                Próximo <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </Fade>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Seg size="sm" label="Áreas" value={area} onChange={setArea} options={AREAS.map((a) => ({ id: a, label: a }))} />
          </div>
          <Fade k={area} className="relative">
            <ul className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((pr, i) => (
                <li key={pr.id} className="swap-in" style={{ animationDelay: `${i * 60}ms` }}>
                  <button type="button" onClick={() => openAt(pr.id)} className="lift group w-full overflow-hidden rounded-2xl border border-border bg-card text-left">
                    <div className="h-28 bg-muted transition-colors duration-500 group-hover:bg-aqua/10">
                      <div className="h-full transition-transform duration-700 group-hover:scale-105">
                        <pr.art />
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">{pr.area}</p>
                        {pr.founder && <span className="text-[0.58rem] font-bold uppercase tracking-wider text-aqua-ink dark:text-aqua">Fundador</span>}
                      </div>
                      <p className="mt-1 font-semibold leading-snug">{pr.title}</p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-aqua-ink dark:text-aqua">
                        Abrir projeto <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </Fade>
          <p className="text-xs text-muted-foreground">Exceto os marcados como do fundador, os projetos são demonstrativos: mostram como apresentar trabalhos de qualquer área com contexto.</p>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Identidade */

const ID_VIEWS = [
  { id: "conexoes", label: "Conexões", icon: <Sparkles /> },
  { id: "biografia", label: "Biografia", icon: <BookOpen /> },
  { id: "curriculo", label: "Currículo", icon: <FileText /> },
  { id: "pagina", label: "Página", icon: <Globe /> },
  { id: "portfolio", label: "Portfólio", icon: <FolderKanban /> },
  { id: "qr", label: "QR Code", icon: <QrCode /> },
] as const;
type IdView = (typeof ID_VIEWS)[number]["id"];

const HUB: { label: string; icon: ReactNode; to: IdView; x: number; y: number }[] = [
  { label: "Currículo", icon: <FileText />, to: "curriculo", x: 50, y: 8 },
  { label: "Biografia", icon: <BookOpen />, to: "biografia", x: 84, y: 22 },
  { label: "Experiências", icon: <Briefcase />, to: "curriculo", x: 92, y: 56 },
  { label: "Projetos", icon: <FolderKanban />, to: "portfolio", x: 74, y: 88 },
  { label: "QR Code", icon: <QrCode />, to: "qr", x: 26, y: 88 },
  { label: "Página", icon: <Globe />, to: "pagina", x: 8, y: 56 },
  { label: "Formação", icon: <GraduationCap />, to: "pagina", x: 16, y: 22 },
];

function IdentidadeDemo() {
  const [view, setView] = useState<IdView>("conexoes");

  return (
    <div className="flex h-full flex-col gap-4">
      <Seg size="sm" label="Formatos da mesma trajetória" value={view} onChange={setView} options={ID_VIEWS} />
      <div className="min-h-[380px] rounded-2xl border border-border bg-card p-5 sm:p-6">
        {view === "conexoes" && (
          <Fade k="h">
            <Kicker>Uma única trajetória alimenta todos os formatos — toque para abrir</Kicker>
            <div className="relative mx-auto mt-4 aspect-square w-full max-w-[400px]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
                {HUB.map((n, i) => (
                  <path
                    key={n.label}
                    d={`M50 50 Q ${(50 + n.x) / 2 + (i % 2 ? 6 : -6)} ${(50 + n.y) / 2} ${n.x} ${n.y}`}
                    pathLength={1}
                    fill="none"
                    className="draw-line stroke-aqua/60"
                    strokeWidth="0.5"
                    data-revealed="true"
                  />
                ))}
                {HUB.map((n) => (
                  <path key={`d-${n.label}`} d={`M50 50 L ${n.x} ${n.y}`} fill="none" className="animate-dash stroke-sage/40" strokeWidth="0.3" />
                ))}
              </svg>
              <div className="absolute left-1/2 top-1/2 grid size-28 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-deep p-3 text-center text-deep-foreground shadow-float ring-4 ring-aqua/25">
                <div>
                  <p className="text-[0.55rem] font-bold uppercase tracking-[0.16em] text-aqua">Sua</p>
                  <p className="font-display text-xl leading-none">trajetória</p>
                </div>
              </div>
              {HUB.map((n, i) => (
                <button
                  key={n.label}
                  type="button"
                  onClick={() => setView(n.to)}
                  className="swap-in press absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-border bg-background px-2.5 py-1.5 text-[0.68rem] font-semibold shadow-soft transition-colors hover:border-aqua hover:bg-aqua/15 [&_svg]:size-3.5 [&_svg]:text-aqua-ink dark:[&_svg]:text-aqua"
                  style={{ left: `${n.x}%`, top: `${n.y}%`, animationDelay: `${200 + i * 80}ms` }}
                >
                  {n.icon}
                  {n.label}
                </button>
              ))}
            </div>
          </Fade>
        )}
        {view === "biografia" && (
          <Fade k="b" className="max-w-xl">
            <p className="eyebrow">Biografia profissional</p>
            <p className="mt-4 font-display text-2xl leading-snug">
              <Editable className="not-italic">{founderName()}</Editable> une formação em {FOUNDER.education} a uma trajetória construída entre rotinas administrativas, operação e suporte técnico.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Ao lidar com pessoas e processos no dia a dia, desenvolveu o olhar para entender problemas, organizar informações e buscar melhorias contínuas — com interesse por tecnologia, dados e relacionamento com pessoas.
            </p>
            <p className="mt-4 text-xs text-muted-foreground">Texto demonstrativo, escrito a partir de informações conhecidas e aprovado pelo cliente antes de publicar.</p>
          </Fade>
        )}
        {view === "curriculo" && (
          <Fade k="c" className="origin-top scale-[0.94]">
            <CvPage page={1} />
          </Fade>
        )}
        {view === "pagina" && (
          <Fade k="p" className="overflow-hidden rounded-xl border border-border">
            <div className="grid grid-cols-[80px_1fr] items-center gap-4 bg-deep p-5 text-deep-foreground sm:grid-cols-[96px_1fr]">
              <Portrait className="size-20 rounded-full sm:size-24" />
              <div>
                <p className="font-display text-2xl leading-none"><Editable className="not-italic">{founderName()}</Editable></p>
                <p className="mt-2 text-xs text-deep-muted">{FOUNDER.headline}</p>
              </div>
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-center gap-2 text-sm"><GraduationCap className="size-4 text-aqua-ink dark:text-aqua" /> {FOUNDER.education}</div>
              <div className="flex flex-wrap gap-1.5">
                {FOUNDER.skills.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </div>
          </Fade>
        )}
        {view === "portfolio" && (
          <Fade k="f" className="grid gap-3 sm:grid-cols-3">
            {PROJECTS.slice(0, 3).map((pr) => (
              <div key={pr.id} className="lift overflow-hidden rounded-xl border border-border">
                <div className="h-24 bg-muted"><pr.art /></div>
                <p className="p-3 text-xs font-semibold">{pr.title}</p>
              </div>
            ))}
            <p className="text-xs text-muted-foreground sm:col-span-3">TEN COLORS é um projeto do fundador; os demais são demonstrativos.</p>
          </Fade>
        )}
        {view === "qr" && (
          <Fade k="q" className="flex flex-col items-center gap-4 py-4 text-center">
            <FakeQr className="w-40 ring-1 ring-border" />
            <p className="text-sm font-semibold">Um QR Code leva à página completa — currículo, biografia e projetos juntos.</p>
            <p className="text-xs text-muted-foreground">Ilustração — o código real é gerado na entrega.</p>
          </Fade>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-dashed border-foreground/25 p-4">
          <Kicker>Um currículo isolado</Kicker>
          <p className="mt-2 text-sm text-muted-foreground">Um documento. Cada novo formato começa do zero e as informações se desencontram.</p>
        </div>
        <div className="rounded-2xl bg-deep p-4 text-deep-foreground">
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-aqua">Uma identidade integrada</p>
          <p className="mt-2 text-sm text-deep-foreground/85">A ESENTORA organiza e contextualiza tudo uma vez — e cada formato conta a mesma história, de forma coerente.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Signature */

const CHAPTERS = [
  { n: "I", t: "Origem", h: "Uma formação em sistemas.", s: "Uma trajetória entre pessoas, processos e tecnologia." },
  { n: "II", t: "Método", h: "Entender antes de resolver.", s: "Escutar, analisar e organizar — o mesmo olhar aplicado a cada desafio." },
  { n: "III", t: "Trabalho", h: "Projetos em destaque.", s: "Cada entrega apresentada com contexto, participação e propósito." },
  { n: "IV", t: "Visão", h: "O que vem a seguir.", s: "Um posicionamento claro sobre onde a trajetória quer chegar." },
];

const CONSULTING = [
  { t: "Entrevista", icon: <Mic />, d: "Conversas aprofundadas para entender histórias, escolhas e objetivos." },
  { t: "Investigação", icon: <BookOpen />, d: "Experiências e projetos revisitados para encontrar o que realmente diferencia." },
  { t: "Narrativa", icon: <Sparkles />, d: "A trajetória organizada em capítulos, com começo, desenvolvimento e direção." },
  { t: "Posicionamento", icon: <Briefcase />, d: "Uma frase clara sobre quem você é, o que faz e para quem." },
  { t: "Identidade visual", icon: <FolderKanban />, d: "Tipografia, cores e composição exclusivas — não um modelo." },
  { t: "Site e materiais", icon: <Globe />, d: "Site individual e materiais de apresentação coerentes entre si." },
];

const SIG_TEXTS = [
  {
    id: "pessoal",
    label: "Biografia pessoal",
    text: "Entre rotinas, pessoas e sistemas, aprendeu que todo problema começa a ser resolvido quando alguém decide entendê-lo de verdade.",
  },
  {
    id: "institucional",
    label: "Biografia institucional",
    text: `Formado(a) em ${FOUNDER.education}, atua na interseção entre suporte técnico, análise de processos e melhoria contínua.`,
  },
  {
    id: "posicionamento",
    label: "Posicionamento",
    text: "Tecnologia a serviço de pessoas e processos: organizar o que é complexo para que outros possam avançar.",
  },
] as const;

function SignatureDemo() {
  const [i, setI] = useState(0);
  const [step, setStep] = useState(0);
  const [txt, setTxt] = useState<(typeof SIG_TEXTS)[number]["id"]>("pessoal");
  const c = CHAPTERS[i] ?? CHAPTERS[0]!;
  const s = CONSULTING[step]!;
  const t = SIG_TEXTS.find((x) => x.id === txt)!;

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="relative min-h-[360px] overflow-hidden rounded-2xl bg-deep text-deep-foreground">
        <div className="blob animate-morph absolute -right-24 -top-24 size-72 bg-aqua/15" aria-hidden />
        <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden>
          <path d="M-10 240 C 100 180, 200 280, 410 160" fill="none" className="animate-dash stroke-aqua/30" strokeWidth="1" />
        </svg>
        <div className="absolute inset-x-0 top-0 h-0.5 bg-deep-foreground/10">
          <div className="h-full bg-aqua transition-[width] duration-700 ease-out" style={{ width: `${((i + 1) / CHAPTERS.length) * 100}%` }} />
        </div>
        <div className="relative grid h-full gap-6 p-6 sm:grid-cols-[1fr_auto] sm:p-10">
          <Fade k={c.n} className="flex flex-col justify-end">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-aqua">
              Capítulo {c.n} · {c.t}
            </p>
            <h4 className="mt-4 font-display text-[clamp(2rem,4vw,3.4rem)] italic leading-[1]">{c.h}</h4>
            <p className="mt-4 max-w-md text-deep-foreground/80">{c.s}</p>
            <p className="mt-6 text-[0.62rem] uppercase tracking-[0.2em] text-deep-muted">
              <Editable className="not-italic">{founderName()}</Editable> · texto demonstrativo
            </p>
          </Fade>
          <nav aria-label="Capítulos" className="flex gap-2 sm:flex-col sm:justify-center">
            {CHAPTERS.map((ch, k) => (
              <button
                key={ch.n}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Capítulo ${ch.n}: ${ch.t}`}
                aria-current={k === i}
                className={cn("press grid size-9 place-items-center rounded-full border font-display text-sm transition-colors", k === i ? "border-aqua bg-aqua text-deep" : "border-deep-foreground/25 hover:border-aqua")}
              >
                {ch.n}
              </button>
            ))}
          </nav>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => setI((i + CHAPTERS.length - 1) % CHAPTERS.length)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" /> Capítulo anterior
        </button>
        <button type="button" onClick={() => setI((i + 1) % CHAPTERS.length)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
          Próximo capítulo <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl bg-muted p-4">
          <Kicker>O trabalho consultivo por trás</Kicker>
          <ol className="mt-3 flex flex-wrap gap-1.5">
            {CONSULTING.map((x, k) => (
              <li key={x.t}>
                <button
                  type="button"
                  onClick={() => setStep(k)}
                  aria-pressed={k === step}
                  className={cn(
                    "press inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold transition-colors [&_svg]:size-3",
                    k === step ? "bg-deep text-deep-foreground" : "bg-card hover:bg-aqua/15",
                  )}
                >
                  <span className={k === step ? "text-aqua" : "text-aqua-ink dark:text-aqua"}>{k + 1}</span> {x.t}
                </button>
              </li>
            ))}
          </ol>
          <Fade k={s.t} className="mt-3 flex gap-3 rounded-xl bg-card p-3 text-sm [&_svg]:size-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-aqua/20 text-aqua-ink dark:text-aqua">{s.icon}</span>
            <p className="leading-snug">{s.d}</p>
          </Fade>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <Kicker>Exemplos de texto</Kicker>
          <Seg size="sm" className="mt-3" label="Tipos de texto" value={txt} onChange={setTxt} options={SIG_TEXTS.map((x) => ({ id: x.id, label: x.label }))} />
          <Fade k={txt}>
            <p className="mt-3 font-display text-xl italic leading-snug">“{t.text}”</p>
          </Fade>
          <p className="mt-2 text-[0.68rem] text-muted-foreground">Demonstrativo, escrito a partir dos fatos conhecidos do fundador.</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        A diferença para a Identidade não está no número de páginas: está na profundidade das entrevistas, no posicionamento e em uma identidade visual feita só para você.
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- Business */

type Brand = {
  id: string;
  label: string;
  fictional: boolean;
  name: ReactNode;
  kind: string;
  headline: ReactNode;
  about: string;
  services: string[];
  specialties: string[];
  head: string;
  accent: string;
};

const BRANDS: Brand[] = [
  {
    id: "esentora",
    label: "ESENTORA",
    fictional: false,
    name: (
      <span className="text-sm font-semibold tracking-[0.3em]">
        ESENTOR<span className="text-aqua">Λ</span>
      </span>
    ),
    kind: "Presença pessoal e profissional",
    headline: (
      <>
        Sua história merece uma <em className="text-aqua-ink dark:text-aqua">presença.</em>
      </>
    ),
    about: "A ESENTORA nasceu da ideia de que uma pessoa não deveria ser resumida a cargos, diplomas ou linhas em um currículo.",
    services: [],
    specialties: ["Para todas as profissões", "Aprovação antes de publicar", "Curadoria editorial", "Mesmo número em R$ e €"],
    head: "bg-deep text-deep-foreground",
    accent: "bg-aqua text-deep",
  },
  {
    id: "clinica",
    label: "Clínica",
    fictional: true,
    name: <span className="font-display text-lg">Clínica Aurora</span>,
    kind: "Saúde e bem-estar",
    headline: "Cuidado próximo, do primeiro contato ao acompanhamento.",
    about: "Uma clínica de bairro que apresenta suas especialidades, sua equipe e a forma como acolhe cada paciente.",
    services: ["Consultas", "Exames", "Acompanhamento", "Orientação"],
    specialties: ["Atendimento humanizado", "Equipe multidisciplinar", "Agendamento simples", "Localização acessível"],
    head: "bg-sage/40 text-foreground",
    accent: "bg-deep text-deep-foreground",
  },
  {
    id: "escritorio",
    label: "Escritório",
    fictional: true,
    name: <span className="font-display text-lg tracking-wide">Ramos & Lima</span>,
    kind: "Advocacia e consultoria jurídica",
    headline: "Orientação clara para decisões importantes.",
    about: "Um escritório que mostra suas áreas de atuação, como trabalha e como o cliente pode iniciar o atendimento.",
    services: ["Consultoria", "Contratos", "Família", "Empresarial"],
    specialties: ["Linguagem clara", "Atendimento agendado", "Áreas bem definidas", "Sigilo"],
    head: "bg-foreground text-background",
    accent: "bg-peach text-foreground",
  },
  {
    id: "consultoria",
    label: "Consultoria",
    fictional: true,
    name: <span className="text-sm font-bold uppercase tracking-[0.2em]">Norte Consultoria</span>,
    kind: "Gestão e processos",
    headline: "Processos organizados, decisões mais seguras.",
    about: "Uma consultoria que apresenta método, projetos realizados e as pessoas responsáveis por cada frente.",
    services: ["Diagnóstico", "Processos", "Indicadores", "Treinamento"],
    specialties: ["Método próprio", "Projetos documentados", "Acompanhamento", "Atendimento remoto"],
    head: "bg-aqua/30 text-foreground",
    accent: "bg-deep text-deep-foreground",
  },
];

const BIZ_PAGES = [
  { id: "inicio", label: "Início" },
  { id: "sobre", label: "Sobre" },
  { id: "servicos", label: "Serviços" },
  { id: "equipe", label: "Equipe" },
  { id: "contato", label: "Contato" },
] as const;

function BusinessDemo() {
  const [brandId, setBrandId] = useState("esentora");
  const [pg, setPg] = useState<(typeof BIZ_PAGES)[number]["id"]>("inicio");
  const { fmt } = useRegion();
  const b = BRANDS.find((x) => x.id === brandId)!;
  const esentora = b.id === "esentora";

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Seg
          label="Exemplos de empresa"
          value={brandId}
          onChange={(v) => {
            setBrandId(v);
            setPg("inicio");
          }}
          options={BRANDS.map((x) => ({ id: x.id, label: x.label, icon: x.id === "esentora" ? <Sparkles /> : <Building2 /> }))}
        />
        {b.fictional ? <DemoTag>Empresa fictícia</DemoTag> : <span className="text-xs text-muted-foreground">A própria ESENTORA como exemplo</span>}
      </div>
      <div key={brandId} className="swap-in overflow-hidden rounded-2xl border border-border bg-background shadow-float">
        <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-2">
          <span className="flex gap-1">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-2 rounded-full bg-foreground/20" />
            ))}
          </span>
          <span className="ml-2 truncate text-[0.68rem] font-semibold text-muted-foreground">
            {esentora ? "esentora.com" : <Editable>dominio-da-empresa.com</Editable>}
          </span>
        </div>
        <div className={cn("flex flex-wrap items-center justify-between gap-2 px-4 py-3", b.head)}>
          {b.name}
          <nav aria-label="Páginas do site de exemplo" className="flex flex-wrap gap-1">
            {BIZ_PAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPg(p.id)}
                aria-current={pg === p.id}
                className={cn("rounded-full px-2.5 py-1 text-[0.68rem] font-semibold transition-colors", pg === p.id ? b.accent : "opacity-75 hover:opacity-100")}
              >
                {esentora && p.id === "servicos" ? "Soluções" : p.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="min-h-[320px] p-6">
          {pg === "inicio" && (
            <Fade k={`i-${brandId}`} className="py-4">
              <p className="eyebrow">{b.kind}</p>
              <h4 className="mt-3 max-w-lg font-display text-4xl leading-[1.02]">{b.headline}</h4>
              <p className="mt-4 max-w-md text-sm text-muted-foreground">{b.about}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <button type="button" onClick={() => setPg("servicos")} className={cn("press inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold", b.accent)}>
                  {esentora ? "Ver soluções" : "Ver serviços"} <ArrowRight className="size-3.5" />
                </button>
                <button type="button" onClick={() => setPg("contato")} className="press rounded-full border border-border px-4 py-2 text-xs font-semibold">
                  Atendimento
                </button>
              </div>
            </Fade>
          )}
          {pg === "sobre" && (
            <Fade k={`s-${brandId}`} className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="eyebrow">{esentora ? "Propósito" : "História"}</p>
                <p className="mt-3 font-display text-3xl leading-tight">
                  {esentora ? "Organizar, valorizar e apresentar trajetórias reais." : b.about}
                </p>
              </div>
              <div className="grid gap-2">
                {b.specialties.map((s) => (
                  <div key={s} className="lift flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold">
                    <Check className="size-4 text-aqua-ink dark:text-aqua" /> {s}
                  </div>
                ))}
              </div>
            </Fade>
          )}
          {pg === "servicos" && (
            <Fade k={`v-${brandId}`} className="grid gap-2 sm:grid-cols-2">
              {esentora
                ? PRODUCTS.map((p) => (
                    <div key={p.id} className="lift flex items-center justify-between rounded-xl bg-muted/70 px-4 py-3">
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.short}</p>
                      </div>
                      <p className="text-sm font-semibold">
                        {p.fromPrice && <span className="text-[0.6rem] font-normal text-muted-foreground">a partir de </span>}
                        {fmt(p.price)}
                      </p>
                    </div>
                  ))
                : b.services.map((s, i) => (
                    <div key={s} className="lift swap-in rounded-xl bg-muted/70 p-4" style={{ animationDelay: `${i * 70}ms` }}>
                      <p className="font-semibold">{s}</p>
                      <div className="mt-2 space-y-1">
                        <div className="h-1.5 w-[85%] rounded-full bg-foreground/10" />
                        <div className="h-1.5 w-[60%] rounded-full bg-foreground/10" />
                      </div>
                    </div>
                  ))}
            </Fade>
          )}
          {pg === "equipe" && (
            <Fade k={`e-${brandId}`}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} className="rounded-xl border border-dashed border-foreground/25 p-3 text-center">
                    <Portrait className="mx-auto size-14 rounded-full" />
                    <p className="mt-2 text-xs font-semibold"><Editable>nome</Editable></p>
                    <p className="text-[0.65rem] text-muted-foreground"><Editable>função</Editable></p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                {esentora ? "A ESENTORA não apresenta equipe que ainda não existe." : "Fotos, nomes e funções reais entram no site entregue."}
              </p>
            </Fade>
          )}
          {pg === "contato" && (
            <Fade k={`c-${brandId}`} className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="eyebrow">Atendimento</p>
                <p className="mt-2 font-display text-3xl">Vamos conversar?</p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Mail className="size-4 text-aqua-ink dark:text-aqua" />{" "}
                    {esentora ? CONTACT_EMAIL ?? <span className="text-muted-foreground">canal oficial em configuração</span> : <Editable>e-mail</Editable>}
                  </li>
                  <li className="flex items-center gap-2">
                    <MessageCircle className="size-4 text-aqua-ink dark:text-aqua" /> {esentora ? <span className="text-muted-foreground">WhatsApp não configurado</span> : <Editable>WhatsApp</Editable>}
                  </li>
                  {!esentora && (
                    <li className="flex items-center gap-2">
                      <MapPin className="size-4 text-aqua-ink dark:text-aqua" /> <Editable>endereço e mapa</Editable>
                    </li>
                  )}
                  <li className="flex items-center gap-2">
                    <Clock className="size-4 text-aqua-ink dark:text-aqua" /> <Editable>horário de atendimento</Editable>
                  </li>
                </ul>
              </div>
              <div className="rounded-xl bg-muted/70 p-4" aria-hidden>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">Formulário (ilustração)</p>
                {["Nome", "E-mail", "Mensagem"].map((f) => (
                  <div key={f} className={cn("mt-2 rounded-lg border border-border bg-card px-3 text-xs text-muted-foreground", f === "Mensagem" ? "h-14 py-2" : "py-2")}>{f}</div>
                ))}
                <div className={cn("mt-2 rounded-full py-2 text-center text-xs font-semibold", b.accent)}>Enviar</div>
              </div>
            </Fade>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Formulário e WhatsApp funcionam no site entregue. Aqui são apenas ilustração.</p>
    </div>
  );
}

/* ---------------------------------------------------------------- Care */

function CareDemo() {
  return (
    <div className="flex h-full flex-col gap-4">
      <DemoTag>Exemplo de acompanhamento</DemoTag>
      <ol className="space-y-3">
        {[
          { t: "Atualizar uma experiência recente", s: "Feito" },
          { t: "Corrigir um link de contato", s: "Feito" },
          { t: "Trocar a fotografia do perfil", s: "Em andamento" },
        ].map((r, i) => (
          <li key={r.t} className="swap-in lift flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3" style={{ animationDelay: `${i * 90}ms` }}>
            <span className="flex items-center gap-3 text-sm font-medium">
              <Headset className="size-4 text-aqua-ink dark:text-aqua" /> {r.t}
            </span>
            <span className={cn("rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-wider", r.s === "Feito" ? "bg-aqua/20" : "bg-muted text-muted-foreground")}>{r.s}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">Pequenos ajustes dentro dos limites contratados — não inclui alterações ilimitadas.</p>
    </div>
  );
}

const DEMOS: Record<ProductId | "care", () => React.JSX.Element> = {
  vita: VitaDemo,
  perfil: PerfilDemo,
  portfolio: PortfolioDemo,
  identidade: IdentidadeDemo,
  signature: SignatureDemo,
  business: BusinessDemo,
  care: CareDemo,
};

export function ProductDemo({ id }: { id: ProductId | "care" }) {
  const D = DEMOS[id];
  return <D />;
}
