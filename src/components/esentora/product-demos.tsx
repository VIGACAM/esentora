import { useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Headset,
  Linkedin,
  Mail,
  Minus,
  Monitor,
  QrCode,
  Smartphone,
  Sparkles,
  UserRound,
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
}: {
  options: readonly { id: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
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
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5",
            value === o.id ? "bg-aqua text-deep" : "bg-muted text-muted-foreground hover:text-foreground",
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Panel whose content fades in each time `k` changes. */
const Fade = ({ k, children, className }: { k: string; children: ReactNode; className?: string }) => (
  <div key={k} className={cn("animate-in fade-in slide-in-from-bottom-2 duration-500", className)}>
    {children}
  </div>
);

const founderName = () => FOUNDER.name ?? FOUNDER.namePlaceholder;

/* ---------------------------------------------------------------- Vita */

const CV_PAGES = 2;

function CvPage({ page }: { page: number }) {
  return (
    <article className="mx-auto w-full max-w-[520px] rounded-md bg-card px-6 py-7 text-[0.72rem] leading-relaxed text-card-foreground shadow-float ring-1 ring-border sm:px-9 sm:text-[0.78rem]">
      {page === 1 ? (
        <>
          <header className="border-b border-foreground/15 pb-3">
            <h4 className="text-lg font-bold tracking-tight sm:text-xl">
              <Editable>{founderName()}</Editable>
            </h4>
            <p className="mt-0.5 font-semibold">Analista de Processos e Suporte Técnico</p>
            <p className="mt-1 text-muted-foreground">
              <Editable>e-mail</Editable> · <Editable>telefone</Editable> · <Editable>cidade</Editable> · <Editable>LinkedIn</Editable>
            </p>
          </header>
          <section className="mt-3">
            <h5 className="text-[0.66rem] font-bold uppercase tracking-[0.16em]">Resumo profissional</h5>
            <p className="mt-1">{FOUNDER.summary}</p>
          </section>
          <section className="mt-3">
            <h5 className="text-[0.66rem] font-bold uppercase tracking-[0.16em]">Competências</h5>
            <p className="mt-1">{FOUNDER.skills.join(" · ")}</p>
          </section>
          <section className="mt-3">
            <h5 className="text-[0.66rem] font-bold uppercase tracking-[0.16em]">Experiência profissional</h5>
            {[
              {
                role: "Suporte técnico",
                text: "Atendimento a usuários, registro e acompanhamento de solicitações até a solução e identificação de causas recorrentes.",
              },
              {
                role: "Rotinas administrativas e operacionais",
                text: "Organização de rotinas, controle de informações e apoio à melhoria dos processos da equipe.",
              },
            ].map((e) => (
              <div key={e.role} className="mt-2">
                <p className="font-semibold">
                  {e.role} — <Editable>Empresa</Editable>
                </p>
                <p className="text-muted-foreground">
                  <Editable>mm/aaaa</Editable> – <Editable>mm/aaaa</Editable>
                </p>
                <p className="mt-0.5">• {e.text}</p>
              </div>
            ))}
          </section>
        </>
      ) : (
        <>
          <section>
            <h5 className="text-[0.66rem] font-bold uppercase tracking-[0.16em]">Formação acadêmica</h5>
            <p className="mt-1 font-semibold">{FOUNDER.education}</p>
            <p className="text-muted-foreground">
              <Editable>Instituição</Editable> · <Editable>ano de conclusão</Editable>
            </p>
          </section>
          <section className="mt-4">
            <h5 className="text-[0.66rem] font-bold uppercase tracking-[0.16em]">Ferramentas e conhecimentos</h5>
            <p className="mt-1">
              <Editable>ferramentas confirmadas pelo cliente</Editable>
            </p>
          </section>
          <section className="mt-4">
            <h5 className="text-[0.66rem] font-bold uppercase tracking-[0.16em]">Cursos e certificações</h5>
            <p className="mt-1 text-muted-foreground">Incluídos somente quando informados e confirmados.</p>
          </section>
          <section className="mt-4">
            <h5 className="text-[0.66rem] font-bold uppercase tracking-[0.16em]">Idiomas</h5>
            <p className="mt-1">
              <Editable>idioma · nível</Editable>
            </p>
          </section>
        </>
      )}
      <p className="mt-5 text-right text-[0.6rem] text-muted-foreground">
        Página {page} de {CV_PAGES}
      </p>
    </article>
  );
}

const ATS = ["Uma coluna", "Seções convencionais", "Texto selecionável", "Contato no corpo do documento", "Datas consistentes", "Palavras-chave naturais"];

const JOBS = [
  {
    id: "processos",
    label: "Analista de processos",
    keys: [
      { k: "Mapeamento de processos", ok: true },
      { k: "Melhoria contínua", ok: true },
      { k: "Resolução de problemas", ok: true },
      { k: "Indicadores e dados", ok: "partial" as const },
      { k: "Certificação Lean", ok: false },
    ],
  },
  {
    id: "suporte",
    label: "Suporte técnico",
    keys: [
      { k: "Atendimento a usuários", ok: true },
      { k: "Registro de chamados", ok: true },
      { k: "Diagnóstico de problemas", ok: true },
      { k: "Sistemas de TI", ok: true },
      { k: "Inglês avançado", ok: false },
    ],
  },
  {
    id: "administrativo",
    label: "Assistente administrativo",
    keys: [
      { k: "Rotinas administrativas", ok: true },
      { k: "Organização de informações", ok: true },
      { k: "Atendimento", ok: true },
      { k: "Controle de documentos", ok: "partial" as const },
      { k: "Pacote de escritório avançado", ok: false },
    ],
  },
] as const;

function VitaDemo() {
  const [view, setView] = useState<"cv" | "compare" | "job">("cv");
  const [page, setPage] = useState(1);
  const [all, setAll] = useState(false);
  const [job, setJob] = useState<(typeof JOBS)[number]["id"]>("processos");
  const currentJob = JOBS.find((j) => j.id === job)!;

  return (
    <div className="flex h-full flex-col gap-4">
      <Seg
        label="Visualizações do currículo"
        value={view}
        onChange={setView}
        options={[
          { id: "cv", label: "Currículo", icon: <FileText /> },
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
                className="grid size-8 place-items-center rounded-full border border-border disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="min-w-20 text-center text-xs font-semibold">{all ? "Todas as páginas" : `Página ${page} / ${CV_PAGES}`}</span>
              <button
                type="button"
                aria-label="Próxima página"
                disabled={all || page === CV_PAGES}
                onClick={() => setPage((p) => p + 1)}
                className="grid size-8 place-items-center rounded-full border border-border disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
            <button type="button" onClick={() => setAll((a) => !a)} className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold hover:text-foreground">
              {all ? "Ver uma página" : "Ver todas as páginas"}
            </button>
          </div>
          <div className={cn("grid gap-4", all && "xl:grid-cols-2")}>
            {(all ? [1, 2] : [page]).map((p) => (
              <Fade key={p} k={`p${p}`}>
                <CvPage page={p} />
              </Fade>
            ))}
          </div>
          <div className="rounded-2xl bg-muted p-4">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Arquivo de candidatura compatível com ATS</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {ATS.map((a) => (
                <li key={a} className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-[0.68rem] font-semibold">
                  <Check className="size-3 text-aqua-ink dark:text-aqua" /> {a}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              Na entrega: PDF com texto selecionável, pronto para enviar e imprimir. Versão editável em DOCX quando incluída na solução.
            </p>
          </div>
        </Fade>
      )}

      {view === "compare" && (
        <Fade k="compare" className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-foreground/25 bg-muted/60 p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Descrição genérica</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Responsável pelo suporte. Atendimento de chamados. Ajudava em outras tarefas quando precisava.
            </p>
          </div>
          <div className="rounded-2xl border border-aqua/50 bg-card p-5 shadow-soft">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-aqua-ink dark:text-aqua">Descrição estruturada</p>
            <p className="mt-3 text-sm leading-relaxed">
              <mark className="rounded bg-aqua/25 px-0.5 text-foreground">Prestou suporte técnico</mark> a usuários,{" "}
              <mark className="rounded bg-sage/35 px-0.5 text-foreground">registrando e acompanhando cada solicitação até a solução</mark>, e{" "}
              <mark className="rounded bg-peach/35 px-0.5 text-foreground">identificou causas recorrentes para propor ajustes no processo</mark>.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-[0.62rem] font-semibold text-muted-foreground">
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-aqua" /> Ação</span>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-sage" /> Atividade</span>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-peach" /> Resultado</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground md:col-span-2">
            O mesmo histórico, com mais clareza e contexto. Sem números inventados: indicadores entram apenas quando são reais.
          </p>
        </Fade>
      )}

      {view === "job" && (
        <Fade k="job" className="flex flex-col gap-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Vaga de exemplo</p>
            <Seg className="mt-2" label="Vagas de exemplo" value={job} onChange={setJob} options={JOBS.map((j) => ({ id: j.id, label: j.label }))} />
          </div>
          <Fade k={job} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Palavras-chave da vaga × trajetória real</p>
            <ul className="mt-3 space-y-2">
              {currentJob.keys.map(({ k, ok }) => (
                <li key={k} className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3 py-2 text-sm">
                  <span className="font-medium">{k}</span>
                  {ok === true ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-aqua-ink dark:text-aqua"><Check className="size-3.5" /> Conecta à experiência</span>
                  ) : ok === "partial" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground"><Minus className="size-3.5" /> Confirmar com você</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground"><X className="size-3.5" /> Não consta — não será inventado</span>
                  )}
                </li>
              ))}
            </ul>
          </Fade>
          <p className="text-xs text-muted-foreground">Um bom currículo comunica melhor suas qualificações. Ele não garante contratação ou retorno de processos seletivos.</p>
        </Fade>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Perfil */

const PROFILE_SECTIONS = [
  { id: "sobre", label: "Sobre" },
  { id: "experiencias", label: "Experiências" },
  { id: "formacao", label: "Formação" },
  { id: "competencias", label: "Competências" },
  { id: "contato", label: "Contato" },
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
        <Seg label="Seções da página" value={active} onChange={go} options={PROFILE_SECTIONS} />
      </div>

      <div className={cn("mx-auto w-full overflow-hidden border border-border bg-background shadow-float transition-all duration-500", mobile ? "max-w-[300px] rounded-[2rem] border-4" : "rounded-2xl")}>
        <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-2">
          <Globe className="size-3.5 text-muted-foreground" />
          <span className="truncate text-[0.68rem] font-semibold text-muted-foreground">
            esentora.com/<Editable>seu-nome</Editable>
          </span>
        </div>
        <div ref={scroller} className="relative h-[420px] overflow-y-auto scroll-smooth">
          <div data-sec="sobre" className={cn("bg-deep p-5 text-deep-foreground", !mobile && "sm:grid sm:grid-cols-[140px_1fr] sm:items-center sm:gap-6 sm:p-7")}>
            <Portrait className={cn("mx-auto size-24 rounded-full", !mobile && "sm:mx-0 sm:size-32")} />
            <div className={cn("mt-4 text-center", !mobile && "sm:mt-0 sm:text-left")}>
              <p className="font-display text-3xl leading-none">
                <Editable className="not-italic">{founderName()}</Editable>
              </p>
              <p className="mt-2 text-xs text-deep-muted">{FOUNDER.headline}</p>
              <p className="mt-3 text-sm leading-relaxed text-deep-foreground/85">{FOUNDER.summary}</p>
            </div>
          </div>
          <div className="space-y-6 p-5">
            <section data-sec="experiencias">
              <h5 className="eyebrow">Experiências</h5>
              <ol className="relative mt-3 space-y-3 border-l border-aqua/50 pl-4">
                {["Suporte técnico", "Rotinas administrativas e operacionais", "Análise de processos"].map((t) => (
                  <li key={t} className="relative">
                    <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-aqua" />
                    <p className="text-sm font-semibold">{t}</p>
                    <p className="text-xs text-muted-foreground">
                      <Editable>empresa · período</Editable>
                    </p>
                  </li>
                ))}
              </ol>
            </section>
            <section data-sec="formacao">
              <h5 className="eyebrow">Formação</h5>
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-muted p-3">
                <GraduationCap className="size-5 text-aqua-ink dark:text-aqua" />
                <div>
                  <p className="text-sm font-semibold">{FOUNDER.education}</p>
                  <p className="text-xs text-muted-foreground"><Editable>instituição</Editable></p>
                </div>
              </div>
            </section>
            <section data-sec="competencias">
              <h5 className="eyebrow">Competências e especialidades</h5>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {FOUNDER.skills.map((s) => (
                  <span key={s} className="rounded-full bg-aqua/15 px-2.5 py-1 text-xs font-semibold">{s}</span>
                ))}
              </div>
            </section>
            <section data-sec="contato" className="pb-4">
              <h5 className="eyebrow">Contato</h5>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { i: <Mail className="size-4" />, t: "E-mail" },
                  { i: <Linkedin className="size-4" />, t: "LinkedIn" },
                  { i: <QrCode className="size-4" />, t: "QR Code" },
                ].map((b) => (
                  <span key={b.t} className="flex flex-col items-center gap-1 rounded-xl bg-deep py-3 text-[0.68rem] font-semibold text-deep-foreground">
                    {b.i}
                    {b.t}
                  </span>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">Um único endereço para compartilhar sua trajetória — no celular e no computador.</p>
    </div>
  );
}

/* ---------------------------------------------------------------- Portfólio */

function FlowArt() {
  return (
    <div className="flex h-full items-center justify-center gap-2 p-4">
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
function ChartArt() {
  return (
    <div className="flex h-full items-end justify-center gap-2 p-5">
      {[40, 65, 50, 80, 60, 90, 72].map((h, i) => (
        <span key={i} className={cn("w-5 rounded-t-md", i === 5 ? "bg-aqua" : "bg-sage/60")} style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}

const PROJECTS = [
  {
    id: "processo",
    title: "Mapeamento de um processo administrativo",
    area: "Processos",
    art: FlowArt,
    context: "Uma rotina com etapas pouco claras e retrabalho frequente.",
    goal: "Tornar o fluxo visível e identificar onde ajustar.",
    role: "Levantamento das etapas, conversa com as pessoas envolvidas e proposta de melhoria.",
    tools: ["Análise de processos", "Fluxogramas", "Melhoria contínua"],
  },
  {
    id: "suporte",
    title: "Organização da base de atendimento",
    area: "Suporte técnico",
    art: BoardArt,
    context: "Solicitações recorrentes registradas de forma dispersa.",
    goal: "Organizar o registro para acompanhar cada caso até a solução.",
    role: "Padronização das categorias e acompanhamento das soluções.",
    tools: ["Suporte técnico", "Resolução de problemas", "Atendimento"],
  },
  {
    id: "painel",
    title: "Painel de acompanhamento de rotinas",
    area: "Dados",
    art: ChartArt,
    context: "Informações operacionais espalhadas em diferentes controles.",
    goal: "Reunir os dados em uma visão simples e atualizada.",
    role: "Estruturação dos dados e definição do que acompanhar.",
    tools: ["Dados", "Sistemas", "Organização de informações"],
  },
];

function PortfolioDemo() {
  const [open, setOpen] = useState<number | null>(null);
  const p = open !== null ? PROJECTS[open] : null;

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DemoTag>Projetos demonstrativos</DemoTag>
        <p className="text-xs text-muted-foreground">Exemplos baseados nas áreas de atuação do fundador — não são trabalhos reais.</p>
      </div>

      {p ? (
        <Fade k={p.id} className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="relative h-40 bg-muted">
            <p.art />
            <button type="button" onClick={() => setOpen(null)} className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-card px-3 py-1.5 text-xs font-semibold shadow-soft">
              <ArrowLeft className="size-3.5" /> Todos os projetos
            </button>
          </div>
          <div className="p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-aqua-ink dark:text-aqua">{p.area}</p>
            <h4 className="mt-1 font-display text-3xl leading-tight">{p.title}</h4>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {[
                ["Contexto", p.context],
                ["Objetivo", p.goal],
                ["Participação", p.role],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-muted/60 p-3">
                  <dt className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">{k}</dt>
                  <dd className="mt-1">{v}</dd>
                </div>
              ))}
              <div className="rounded-xl bg-muted/60 p-3">
                <dt className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">Resultado</dt>
                <dd className="mt-1">
                  <Editable>preenchido apenas com dados reais</Editable>
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.tools.map((t) => (
                <span key={t} className="rounded-full bg-aqua/15 px-2.5 py-1 text-xs font-semibold">{t}</span>
              ))}
            </div>
            <div className="mt-5 flex justify-between">
              <button type="button" onClick={() => setOpen((open! + PROJECTS.length - 1) % PROJECTS.length)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
                <ChevronLeft className="size-4" /> Anterior
              </button>
              <button type="button" onClick={() => setOpen((open! + 1) % PROJECTS.length)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
                Próximo <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </Fade>
      ) : (
        <Fade k="grid" className="relative">
          {/* evolution line */}
          <svg className="pointer-events-none absolute inset-x-0 top-[38%] hidden h-6 w-full md:block" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
            <path d="M2 5 C 30 0, 60 10, 98 4" fill="none" className="animate-dash stroke-aqua/50" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <ul className="relative grid gap-3 md:grid-cols-3">
            {PROJECTS.map((pr, i) => (
              <li key={pr.id}>
                <button type="button" onClick={() => setOpen(i)} className="lift group w-full overflow-hidden rounded-2xl border border-border bg-card text-left">
                  <div className="h-28 bg-muted transition-colors group-hover:bg-aqua/10">
                    <pr.art />
                  </div>
                  <div className="p-4">
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">{pr.area}</p>
                    <p className="mt-1 font-semibold leading-snug">{pr.title}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-aqua-ink dark:text-aqua">
                      Ampliar projeto <ArrowRight className="size-3.5" />
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </Fade>
      )}

      <div className="rounded-2xl bg-muted p-4">
        <p className="text-xs font-semibold">Serve para qualquer área</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["Tecnologia", "Administração", "Educação", "Consultoria", "Saúde", "Engenharia", "Negócios", "Criação"].map((a) => (
            <span key={a} className="rounded-full bg-card px-2.5 py-1 text-[0.68rem] font-semibold">{a}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Identidade */

/** Deterministic illustrative QR pattern (not scannable). */
function FakeQr({ className }: { className?: string }) {
  const cells = Array.from({ length: 21 * 21 }, (_, i) => {
    const x = i % 21;
    const y = Math.floor(i / 21);
    const finder = (cx: number, cy: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
    if (finder(0, 0) || finder(14, 0) || finder(0, 14)) {
      const lx = x % 14 % 7;
      const ly = y % 14 % 7;
      return lx === 0 || ly === 0 || lx === 6 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
    }
    return Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 - Math.floor(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) > 0.5;
  });
  return (
    <div className={cn("grid grid-cols-[repeat(21,1fr)] gap-0 rounded-lg bg-card p-2", className)} aria-hidden>
      {cells.map((on, i) => (
        <span key={i} className={cn("aspect-square", on ? "bg-foreground" : "bg-transparent")} />
      ))}
    </div>
  );
}

const ID_VIEWS = [
  { id: "narrativa", label: "Narrativa", icon: <Sparkles /> },
  { id: "biografia", label: "Biografia", icon: <BookOpen /> },
  { id: "curriculo", label: "Currículo", icon: <FileText /> },
  { id: "pagina", label: "Página", icon: <Globe /> },
  { id: "portfolio", label: "Portfólio", icon: <FolderKanban /> },
  { id: "qr", label: "QR Code", icon: <QrCode /> },
] as const;

function IdentidadeDemo() {
  const [view, setView] = useState<(typeof ID_VIEWS)[number]["id"]>("narrativa");

  return (
    <div className="flex h-full flex-col gap-4">
      <Seg label="Formatos da mesma trajetória" value={view} onChange={setView} options={ID_VIEWS} />
      <div className="min-h-[360px] rounded-2xl border border-border bg-card p-5 sm:p-6">
        {view === "narrativa" && (
          <Fade k="n">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">De informações isoladas a uma narrativa coerente</p>
            <ol className="relative mt-5 space-y-3">
              <span className="absolute bottom-6 left-5 top-6 w-px bg-aqua/50" aria-hidden />
              {FOUNDER.journey.map((j, i) => (
                <li key={j.title} className="relative flex items-center gap-4 animate-in fade-in slide-in-from-left-3 fill-mode-both" style={{ animationDelay: `${i * 140}ms`, animationDuration: "600ms" }}>
                  <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-aqua bg-background text-sm font-display">{i + 1}</span>
                  <div className="flex-1 rounded-xl bg-muted/60 px-4 py-2.5">
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-aqua-ink dark:text-aqua">{j.kind}</p>
                    <p className="text-sm font-semibold">{j.title}</p>
                  </div>
                </li>
              ))}
              <li className="relative flex items-center gap-4 animate-in fade-in zoom-in-95 fill-mode-both" style={{ animationDelay: "700ms", animationDuration: "700ms" }}>
                <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-aqua text-deep"><Sparkles className="size-4" /></span>
                <div className="flex-1 rounded-xl bg-deep px-4 py-3 text-deep-foreground">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-aqua">Identidade profissional</p>
                  <p className="font-display text-xl leading-tight">Tecnologia a serviço de pessoas e processos.</p>
                </div>
              </li>
            </ol>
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
          <Fade k="c" className="origin-top scale-[0.92]">
            <CvPage page={1} />
          </Fade>
        )}
        {view === "pagina" && (
          <Fade k="p" className="overflow-hidden rounded-xl border border-border">
            <div className="grid grid-cols-[96px_1fr] items-center gap-4 bg-deep p-5 text-deep-foreground">
              <Portrait className="size-24 rounded-full" />
              <div>
                <p className="font-display text-2xl leading-none"><Editable className="not-italic">{founderName()}</Editable></p>
                <p className="mt-2 text-xs text-deep-muted">{FOUNDER.headline}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 p-5">
              {FOUNDER.skills.map((s) => (
                <span key={s} className="rounded-full bg-aqua/15 px-2.5 py-1 text-xs font-semibold">{s}</span>
              ))}
            </div>
          </Fade>
        )}
        {view === "portfolio" && (
          <Fade k="f" className="grid gap-3 sm:grid-cols-3">
            {PROJECTS.map((pr) => (
              <div key={pr.id} className="overflow-hidden rounded-xl border border-border">
                <div className="h-24 bg-muted"><pr.art /></div>
                <p className="p-3 text-xs font-semibold">{pr.title}</p>
              </div>
            ))}
            <p className="text-xs text-muted-foreground sm:col-span-3">Projetos demonstrativos.</p>
          </Fade>
        )}
        {view === "qr" && (
          <Fade k="q" className="flex flex-col items-center gap-4 py-4 text-center">
            <FakeQr className="w-40 ring-1 ring-border" />
            <p className="text-sm font-semibold">Um QR Code leva à sua página completa.</p>
            <p className="text-xs text-muted-foreground">Ilustração — o código real é gerado na entrega.</p>
          </Fade>
        )}
      </div>
      <p className="text-xs text-muted-foreground">A ESENTORA participa da organização e construção, respeitando sua história, seus objetivos e o que você aprovar.</p>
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
const CONSULTING = ["Investigação da trajetória", "Posicionamento", "Arquitetura de conteúdo", "Identidade visual exclusiva", "Site individual", "Materiais de apresentação"];

function SignatureDemo() {
  const [i, setI] = useState(0);
  const c = CHAPTERS[i] ?? CHAPTERS[0]!;

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="relative min-h-[380px] overflow-hidden rounded-2xl bg-deep text-deep-foreground">
        <div className="blob animate-morph absolute -right-24 -top-24 size-72 bg-aqua/15" aria-hidden />
        <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden>
          <path d="M-10 240 C 100 180, 200 280, 410 160" fill="none" className="animate-dash stroke-aqua/30" strokeWidth="1" />
        </svg>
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
                className={cn("grid size-9 place-items-center rounded-full border font-display text-sm transition-colors", k === i ? "border-aqua bg-aqua text-deep" : "border-deep-foreground/25 hover:border-aqua")}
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
      <div className="rounded-2xl bg-muted p-4">
        <p className="text-xs font-semibold">Trabalho consultivo, além de mais seções</p>
        <ol className="mt-3 flex flex-wrap gap-1.5">
          {CONSULTING.map((s, k) => (
            <li key={s} className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-[0.68rem] font-semibold">
              <span className="text-aqua-ink dark:text-aqua">{k + 1}</span> {s}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Business */

const BIZ_PAGES = [
  { id: "inicio", label: "Início" },
  { id: "proposito", label: "Propósito" },
  { id: "solucoes", label: "Soluções" },
  { id: "diferenciais", label: "Diferenciais" },
  { id: "contato", label: "Contato" },
] as const;

function BusinessDemo() {
  const [pg, setPg] = useState<(typeof BIZ_PAGES)[number]["id"]>("inicio");
  const { fmt } = useRegion();

  return (
    <div className="flex h-full flex-col gap-4">
      <p className="text-xs text-muted-foreground">A própria ESENTORA como exemplo de presença institucional — navegue pelas páginas.</p>
      <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-float">
        <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-2">
          <span className="flex gap-1">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-2 rounded-full bg-foreground/20" />
            ))}
          </span>
          <span className="ml-2 truncate text-[0.68rem] font-semibold text-muted-foreground">esentora.com</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 bg-deep px-4 py-3 text-deep-foreground">
          <span className="text-sm font-semibold tracking-[0.3em]">ESENTOR<span className="text-aqua">Λ</span></span>
          <nav aria-label="Páginas do site de exemplo" className="flex flex-wrap gap-1">
            {BIZ_PAGES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setPg(b.id)}
                aria-current={pg === b.id}
                className={cn("rounded-full px-2.5 py-1 text-[0.68rem] font-semibold transition-colors", pg === b.id ? "bg-aqua text-deep" : "text-deep-foreground/75 hover:text-deep-foreground")}
              >
                {b.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="min-h-[320px] p-6">
          {pg === "inicio" && (
            <Fade k="i" className="py-6">
              <p className="eyebrow">Presença pessoal e profissional</p>
              <h4 className="mt-3 font-display text-4xl leading-[1]">
                Sua história merece uma <em className="text-aqua-ink dark:text-aqua">presença.</em>
              </h4>
              <p className="mt-4 max-w-md text-sm text-muted-foreground">Currículos, perfis, portfólios, identidades e sites para apresentar trajetórias reais.</p>
              <button type="button" onClick={() => setPg("solucoes")} className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-deep px-4 py-2 text-xs font-semibold text-deep-foreground">
                Ver soluções <ArrowRight className="size-3.5" />
              </button>
            </Fade>
          )}
          {pg === "proposito" && (
            <Fade k="p" className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="eyebrow">Propósito</p>
                <p className="mt-3 font-display text-3xl leading-tight">Organizar, valorizar e apresentar trajetórias reais.</p>
              </div>
              <div className="space-y-3 text-sm text-muted-foreground">
                <p>A ESENTORA nasceu da ideia de que uma pessoa não deveria ser resumida a cargos, diplomas ou linhas em um currículo.</p>
                <p>História, essência e proposta de valor: é isso que uma presença institucional comunica.</p>
              </div>
            </Fade>
          )}
          {pg === "solucoes" && (
            <Fade k="s" className="grid gap-2 sm:grid-cols-2">
              {PRODUCTS.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl bg-muted/70 px-4 py-3">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.short}</p>
                  </div>
                  <p className="text-sm font-semibold">
                    {p.fromPrice && <span className="text-[0.6rem] font-normal text-muted-foreground">a partir de </span>}
                    {fmt(p.price)}
                  </p>
                </div>
              ))}
            </Fade>
          )}
          {pg === "diferenciais" && (
            <Fade k="d" className="grid gap-3 sm:grid-cols-2">
              {[
                ["Para todas as profissões", "Cada trajetória tem valor, em qualquer área."],
                ["Aprovação antes de publicar", "Nada vai ao ar sem a revisão do cliente."],
                ["Curadoria editorial", "Organização e contexto, sem inventar histórias."],
                ["Mesmo número em R$ e €", "Paridade nominal entre Brasil e Espanha."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-xl border border-border p-4">
                  <p className="font-semibold">{t}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                </div>
              ))}
              <div className="rounded-xl border border-dashed border-foreground/25 p-4 text-sm text-muted-foreground sm:col-span-2">
                Espaço para apresentar a equipe — preenchido quando houver informações reais.
              </div>
            </Fade>
          )}
          {pg === "contato" && (
            <Fade k="c" className="flex flex-col items-start gap-3 py-4">
              <p className="eyebrow">Atendimento</p>
              <p className="font-display text-3xl">Vamos conversar?</p>
              <span className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-semibold">
                <Mail className="size-4" /> {CONTACT_EMAIL}
              </span>
              <p className="text-xs text-muted-foreground">Formulário de contato e WhatsApp entram no site institucional entregue.</p>
            </Fade>
          )}
        </div>
      </div>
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
        ].map((r) => (
          <li key={r.t} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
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
