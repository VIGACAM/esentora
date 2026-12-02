import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  BarChart3,
  BriefcaseBusiness,
  CloudCheck,
  FileText,
  History,
  LayoutTemplate,
  Loader2,
  Target,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { analyzeJobFit, importStoryText, saveStory } from "@/lib/trajetoria.functions";
import { featureAllowed, hasResumePro } from "@/lib/trajetoria/plans";
import { extractJobRequirements, fitSummary, mapJobFit } from "@/lib/trajetoria/recruitment";
import type { JobAdaptation } from "@/lib/trajetoria/job-adaptation";
import { scoreStory } from "@/lib/trajetoria/quality";
import {
  CHAPTERS,
  parseStory,
  storyCompletion,
  type ChapterId,
  type Story,
} from "@/lib/trajetoria/story";
import { AssistantPanel } from "./assistant";
import {
  EducationEditor,
  ExperiencesEditor,
  LanguagesEditor,
  ObjectivesEditor,
  ProjectsEditor,
  SkillsEditor,
  SummaryEditor,
} from "./editors";
import { CertificationsEditor, AwardsEditor, PublicationsEditor } from "./credentials-editors";
import { TrajetoriaIntro } from "./journey";
import { ChapterRail, CareerGraph, GlassPanel } from "@/components/ecosystem/workbench";
import { QualityPanel } from "./quality";
import { ResumeStudio } from "./studio";
import { ApplicationsPanel, VersionsPanel } from "./tracker";

type View = "entrada" | ChapterId | "estudio" | "qualidade" | "vaga" | "versoes" | "candidaturas";

type Props = {
  profile: {
    name: string;
    professional_area: string;
    professional_status: string;
    goal: string;
    story?: unknown;
  };
  premium: boolean;
  grants: { product: string; expires_at: string | null; revoked_at: string | null }[];
  photoUrl: string | null;
};

const EDITORS: Record<ChapterId, ComponentType<{ story: Story; onChange: (s: Story) => void }>> = {
  apresentacao: SummaryEditor,
  experiencias: ExperiencesEditor,
  formacao: EducationEditor,
  competencias: SkillsEditor,
  idiomas: LanguagesEditor,
  projetos: ProjectsEditor,
  objetivos: ObjectivesEditor,
  certificacoes: CertificationsEditor,
  reconhecimentos: AwardsEditor,
  publicacoes: PublicationsEditor,
};

export function TrajetoriaPage({ profile, premium, grants, photoUrl }: Props) {
  const pro = hasResumePro(premium, grants);
  const [view, setView] = useState<View>("apresentacao");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [story, setStory] = useState<Story>(() => {
    const s = parseStory(profile.story);
    if (!s.contact.email && profile.name) return s;
    return s;
  });
  const [saveState, setSaveState] = useState<"salvo" | "salvando" | "pendente">("salvo");
  const save = useServerFn(saveStory);
  const saveRef = useRef(save);
  saveRef.current = save;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef(true);

  // Autosave with a quiet status indicator (brief §28). Depends only on the
  // story — the server-fn identity changes every render and must not retrigger it.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSaveState("pendente");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setSaveState("salvando");
      try {
        await saveRef.current({ data: { story } });
        setSaveState("salvo");
      } catch {
        setSaveState("pendente");
        toast.error("Não foi possível salvar. Tentaremos de novo na próxima alteração.");
      }
    }, 1200);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [story]);

  const completion = storyCompletion(story);
  const report = useMemo(() => scoreStory(story), [story]);

  function applySuggestion(chapter: ChapterId, text: string) {
    if (chapter === "apresentacao") setStory((s) => ({ ...s, summary: text }));
    else if (chapter === "objetivos") setStory((s) => ({ ...s, objective: text }));
  }

  const isChapter = CHAPTERS.some((c) => c.id === view);
  const chapterInfo = isChapter ? CHAPTERS.find((c) => c.id === view) : null;
  const Editor = isChapter ? EDITORS[view as ChapterId] : null;

  return (
    <div className="atelier-trajectory space-y-6">
      {/* Status line */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {view === "entrada"
            ? "Sua história começa aqui"
            : isChapter
              ? `Capítulo · ${chapterInfo?.name}`
              : view === "estudio"
                ? "Estúdio de currículos"
                : view === "qualidade"
                  ? "Análise de qualidade"
                  : view === "vaga"
                    ? "Aderência à vaga"
                    : view === "versoes"
                      ? "Histórico de versões"
                      : "Acompanhamento de candidaturas"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          {saveState === "salvando" ? (
            <>
              <Loader2 className="size-3.5 animate-spin" /> Salvando…
            </>
          ) : saveState === "salvo" ? (
            <>
              <CloudCheck className="size-3.5 text-aqua-ink" /> Tudo salvo
            </>
          ) : (
            "Alterações pendentes…"
          )}
        </span>
      </div>

      <div className="atelier-document-bar"><p className="text-sm text-muted-foreground">Seu currículo, informação por informação.</p><div className="atelier-document-actions">{isChapter && featureAllowed("aiInterview", pro) && <Button variant="outline" aria-pressed={assistantOpen} onClick={() => setAssistantOpen(!assistantOpen)}>{assistantOpen ? "Fechar assistente" : "Abrir assistente"}</Button>}<Button variant="outline" onClick={() => setView(view === "entrada" ? "apresentacao" : "entrada")}>{view === "entrada" ? "Editar minha trajetória" : "Importar currículo"}</Button><Button onClick={() => setView("estudio")}>Ver currículo e exportar</Button></div></div>
      {view !== "entrada" && <CareerGraph story={story} />}
      {view === "entrada" ? (
        <EntradaView
          story={story}
          pro={pro}
          onStart={() => setView("apresentacao")}
          onInterview={() => { setView("apresentacao"); setAssistantOpen(true); }}
          onMerged={(s) => {
            setStory(s);
            setView("apresentacao");
          }}
        />
      ) : (
        <div className="atelier-trajectory-layout">
          <div className="atelier-edit-rail">
            <ChapterRail story={story} active={view} onSelect={(id) => setView(id)} />
            <div className="space-y-1 border-t border-border pt-4">
              <NavButton icon={LayoutTemplate} label="Estúdio de currículos" active={view === "estudio"} onClick={() => setView("estudio")} />
              <NavButton icon={BarChart3} label="Revisar qualidade" active={view === "qualidade"} onClick={() => setView("qualidade")} />
              <NavButton icon={Target} label="Aderência à vaga" active={view === "vaga"} onClick={() => setView("vaga")} locked={!pro} />
              <NavButton icon={History} label="Versões salvas" active={view === "versoes"} onClick={() => setView("versoes")} locked={!pro} />
              <NavButton icon={BriefcaseBusiness} label="Candidaturas" active={view === "candidaturas"} onClick={() => setView("candidaturas")} locked={!pro} />
            </div>
          </div>

          <div className="min-w-0">
            {isChapter && Editor && chapterInfo ? (
              <GlassPanel title={chapterInfo.name} eyebrow="Sua trajetória · informações profissionais" className="atelier-editor">
                <p className="text-sm text-muted-foreground">{chapterInfo.prompt}</p>
                <div className="mt-6">
                  <Editor story={story} onChange={setStory} />
                </div>
                <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
                  <ChapterStepper story={story} view={view as ChapterId} onSelect={(id) => setView(id)} />
                  {completion === 100 && (
                    <Button variant="brand" onClick={() => setView("estudio")}>
                      Ver meu currículo
                    </Button>
                  )}
                </div>
              </GlassPanel>
            ) : view === "estudio" ? (
              <ResumeStudio story={story} name={profile.name} photoUrl={photoUrl} pro={pro} />
            ) : view === "qualidade" ? (
              <QualityPanel report={report} story={story} onGo={(id) => setView(id)} />
            ) : view === "vaga" ? (
              <JobFitPanel story={story} pro={pro} onChange={setStory} />
            ) : view === "versoes" ? (
              pro ? <VersionsPanel name={profile.name} photoUrl={photoUrl} /> : <LockedFeature name="Versões direcionadas" benefit="Transforme sua trajetória em diferentes versões de currículo, uma para cada oportunidade." />
            ) : (
              pro ? <ApplicationsPanel /> : <LockedFeature name="Acompanhamento de candidaturas" benefit="Registre vagas, etapas do processo e o currículo usado em cada oportunidade." />
            )}
          </div>

          {assistantOpen && isChapter && featureAllowed("aiInterview", pro) && (
            <div className="atelier-assistant">
              <AssistantPanel story={story} chapter={view as ChapterId} pro={pro} onApply={applySuggestion} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick, locked }: { icon: typeof FileText; label: string; active: boolean; onClick: () => void; locked?: boolean }) {
  return (
    <Button
      variant="ghost"
      type="button"
      onClick={onClick}
      className={`h-auto flex w-full justify-start items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm transition ${active ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
    >
      <Icon className="size-4 shrink-0" />
      <span className="flex-1 truncate">{label}</span>
      {locked && <span className="rounded-full bg-peach/20 px-2 py-0.5 text-[10px] font-semibold text-peach">Vita</span>}
    </Button>
  );
}

function ChapterStepper({ story, view, onSelect }: { story: Story; view: ChapterId; onSelect: (id: ChapterId) => void }) {
  const idx = CHAPTERS.findIndex((c) => c.id === view);
  const prev = CHAPTERS[idx - 1];
  const next = CHAPTERS[idx + 1];
  return (
    <div className="flex gap-2">
      {prev && (
        <Button variant="ghost" onClick={() => onSelect(prev.id)}>
          ← {prev.name}
        </Button>
      )}
      {next && <Button variant="outline" onClick={() => onSelect(next.id)}>{next.name} →</Button>}
    </div>
  );
}

function LockedFeature({ name, benefit }: { name: string; benefit: string }) {
  return (
    <div className="atelier-panel atelier-empty">
      <div className="max-w-sm">
        <Target className="mx-auto size-6 text-aqua-ink" />
        <h3 className="mt-3 font-display text-3xl font-normal text-foreground">{name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{benefit}</p>
        <p className="mt-3 text-xs text-muted-foreground">
          Faz parte do ESENTORA Vita e do Premium. A contratação online ainda está em preparação —
          nenhum valor é cobrado aqui.
        </p>
      </div>
    </div>
  );
}

/* ---------- Entry view with import flow ---------- */
function EntradaView({
  story,
  pro,
  onStart,
  onInterview,
  onMerged,
}: {
  story: Story;
  pro: boolean;
  onStart: () => void;
  onInterview: () => void;
  onMerged: (s: Story) => void;
}) {
  const importFn = useServerFn(importStoryText);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [imported, setImported] = useState<Story | null>(null);

  const runImport = useMutation({
    mutationFn: (text: string) => importFn({ data: { text } }),
    onSuccess: (res) => {
      if (res.ok) setImported(res.story);
      else toast.error(res.error);
    },
    onError: () => toast.error("Não foi possível importar agora."),
  });

  function merge() {
    if (!imported) return;
    // Merge: imported data wins where present; existing chapters are never erased silently.
    const merged: Story = {
      ...story,
      summary: imported.summary.trim() || story.summary,
      objective: imported.objective.trim() || story.objective,
      desiredRoles: imported.desiredRoles.trim() || story.desiredRoles,
      contact: {
        phone: imported.contact.phone || story.contact.phone,
        email: imported.contact.email || story.contact.email,
        city: imported.contact.city || story.contact.city,
        linkedin: imported.contact.linkedin || story.contact.linkedin,
        site: imported.contact.site || story.contact.site,
      },
      experiences: imported.experiences.length ? imported.experiences : story.experiences,
      education: imported.education.length ? imported.education : story.education,
      skills: imported.skills.length ? imported.skills : story.skills,
      languages: imported.languages.length ? imported.languages : story.languages,
      projects: imported.projects.length ? imported.projects : story.projects,
    };
    onMerged(merged);
    toast.success("Currículo organizado nos seus capítulos. Revise cada um antes de gerar o documento.");
  }

  return (
    <div className="space-y-6">
      <TrajetoriaIntro
        story={story}
        onStart={onStart}
        onInterview={onInterview}
        importing={runImport.isPending}
        onImport={(text) => runImport.mutate(text)}
      />

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          {extracting ? "Lendo arquivo…" : "Importar PDF ou Word"}
          <input
            type="file"
            accept=".pdf,.docx,.doc,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            disabled={extracting}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setExtracting(true);
              try {
                const { extractResumeText } = await import("@/lib/trajetoria/extract-text");
                const text = await extractResumeText(f);
                if (text.length < 80)
                  throw new Error("Não encontrei texto suficiente. Se o PDF for uma imagem escaneada, cole o texto manualmente.");
                setPasteText(text);
                setPasteOpen(true);
                toast.success("Texto extraído. Revise abaixo antes de organizar.");
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Não foi possível ler o arquivo.");
              } finally {
                setExtracting(false);
              }
            }}
          />
        </label>
        <Button variant="outline" onClick={() => setPasteOpen((v) => !v)}>
          Colar texto de um currículo
        </Button>
        <p className="text-xs text-muted-foreground">
          PDF, DOCX ou TXT. O texto aparece para revisão antes de ser organizado. Arquivos .doc antigos: salve como .docx.
        </p>
      </div>

      {pasteOpen && (
        <div className="atelier-panel space-y-3 swap-in">
          <Label htmlFor="paste-resume">Texto do seu currículo atual</Label>
          <Textarea
            id="paste-resume"
            rows={8}
            placeholder="Cole aqui o conteúdo do seu currículo…"
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
          />
          <Button disabled={pasteText.trim().length < 80 || runImport.isPending} onClick={() => runImport.mutate(pasteText)}>
            {runImport.isPending ? "Organizando…" : "Organizar em capítulos"}
          </Button>
        </div>
      )}

      {imported && (
        <div className="rounded-2xl border border-aqua/40 bg-aqua/5 p-5 swap-in">
          <h3 className="text-sm font-semibold text-foreground">Confira o que identifiquei</h3>
          <ul className="mt-3 grid gap-1.5 text-xs text-foreground sm:grid-cols-2">
            <li>{imported.summary.trim() ? "✓" : "—"} Apresentação</li>
            <li>{imported.experiences.length ? `✓ ${imported.experiences.length} experiência(s)` : "— Experiências"}</li>
            <li>{imported.education.length ? `✓ ${imported.education.length} formação(ões)` : "— Formação"}</li>
            <li>{imported.skills.length ? `✓ ${imported.skills.length} competência(s)` : "— Competências"}</li>
            <li>{imported.languages.length ? `✓ ${imported.languages.length} idioma(s)` : "— Idiomas"}</li>
            <li>{imported.projects.length ? `✓ ${imported.projects.length} projeto(s)` : "— Projetos"}</li>
          </ul>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Nada foi inventado: só organizei o que estava no texto. Campos não encontrados ficam
            vazios para você completar. O que você já tinha escrito não será apagado.
          </p>
          <div className="mt-4 flex gap-2">
            <Button onClick={merge}>Usar estas informações</Button>
            <Button variant="ghost" onClick={() => setImported(null)}>
              Descartar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Job fit analysis (Premium / Vita) ---------- */
const STATUS_LABEL = { comprovado: "Comprovado", parcial: "Parcial", "nao-localizado": "Não localizado" } as const;

function JobFitPanel({ story, pro, onChange }: { story: Story; pro: boolean; onChange: (s: Story) => void }) {
  const analyze = useServerFn(analyzeJobFit);
  const [jobTitle, setJobTitle] = useState("");
  const [job, setJob] = useState("");
  const [result, setResult] = useState("");
  const [adaptation, setAdaptation] = useState<JobAdaptation | null>(null);
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const fits = useMemo(() => mapJobFit(story, extractJobRequirements(job)), [story, job]);
  const counts = fitSummary(fits);

  const run = useMutation({
    mutationFn: () =>
      analyze({
        data: {
          jobTitle,
          job,
          story,
          map: fits.map((f) => `[${STATUS_LABEL[f.status]}${f.priority === "desejavel" ? " · desejável" : ""}] ${f.text}${f.source ? ` — ${f.source}` : ""}`).join("\n").slice(0, 6000),
        },
      }),
    onSuccess: (res) => {
      if (!res.ok) return void toast.error(res.error);
      setAdaptation(res.adaptation ?? null);
      setResult(res.analysis);
      setApplied(new Set());
    },
    onError: () => toast.error("Não foi possível analisar agora."),
  });

  const mark = (key: string) => setApplied((prev) => new Set(prev).add(key));
  const applySummary = () => {
    if (!adaptation?.resumo) return;
    onChange({ ...story, summary: adaptation.resumo });
    mark("resumo");
    toast.success("Resumo aplicado. Revise no capítulo Apresentação.");
  };
  const applyRewrite = (idx: number) => {
    const r = adaptation?.reescritas[idx];
    if (!r) return;
    let hit = false;
    const swap = (t: string) => (t.includes(r.original) ? ((hit = true), t.replace(r.original, r.sugestao)) : t);
    const next: Story = {
      ...story,
      summary: swap(story.summary),
      experiences: story.experiences.map((e) => ({ ...e, description: swap(e.description), action: swap(e.action), results: swap(e.results) })),
    };
    if (!hit) return void toast.error("O trecho original não foi encontrado; copie a sugestão e ajuste manualmente.");
    onChange(next);
    mark(`r${idx}`);
    toast.success("Trecho atualizado na sua trajetória.");
  };
  const highlightSkills = () => {
    const wanted = new Set((adaptation?.competencias_destaque ?? []).map((n) => n.toLowerCase().trim()));
    let n = 0;
    const skills = story.skills.map((sk) => (wanted.has(sk.name.toLowerCase().trim()) && !sk.highlight ? (n++, { ...sk, highlight: true }) : sk));
    if (!n) return void toast.message("Essas competências já estão em destaque ou não constam com o mesmo nome.");
    onChange({ ...story, skills });
    mark("skills");
    toast.success(`${n} competência(s) marcadas como destaque.`);
  };

  if (!pro)
    return (
      <LockedFeature
        name="Aderência à vaga"
        benefit="Descubra como sua experiência se conecta a uma oportunidade: requisitos atendidos, parciais e o que esclarecer — sem inventar qualificações."
      />
    );

  return (
    <section className="atelier-panel space-y-6">
      <div>
        <h3 className="font-display text-2xl text-foreground">Sua trajetória × a oportunidade</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Cole a vaga: cada requisito é conferido no que você registrou. Depois, a análise sugere como
          apresentar as competências úteis que você já tem — ausência de informação não é ausência de competência.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <div>
            <Label htmlFor="fit-title">Cargo da vaga</Label>
            <Input id="fit-title" className="mt-1.5" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Ex.: Analista de atendimento" />
          </div>
          <div>
            <Label htmlFor="fit-desc">Descrição da vaga</Label>
            <Textarea id="fit-desc" rows={12} className="mt-1.5" value={job} onChange={(e) => setJob(e.target.value)} placeholder={"Cole aqui a descrição completa, com requisitos e diferenciais.\nUm requisito por linha deixa a leitura mais precisa."} />
          </div>
          <Button disabled={job.trim().length < 40 || run.isPending} onClick={() => run.mutate()}>
            {run.isPending ? <><Loader2 className="size-4 animate-spin" /> Adaptando…</> : "Adaptar minha apresentação"}
          </Button>
        </div>
        <div className="fit-map" aria-live="polite">
          <div className="fit-map-head">
            <p className="atelier-eyebrow">Mapa de requisitos</p>
            {fits.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {counts.comprovado} comprovado(s) · {counts.parcial} parcial(is) · {counts.naoLocalizado} a esclarecer
                {counts.essentialTotal > 0 && ` · essenciais: ${counts.essentialCovered} de ${counts.essentialTotal}`}
              </p>
            )}
          </div>
          {fits.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">Os requisitos aparecem aqui assim que você colar a vaga.</p>
          ) : (
            <ul className="fit-list">
              {fits.map((f) => (
                <li key={f.text} className="fit-row" data-status={f.status}>
                  <span className="fit-dot" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{f.text}{f.priority === "desejavel" && <em className="fit-tag">desejável</em>}</p>
                    <p className="text-xs text-muted-foreground">
                      {STATUS_LABEL[f.status]}
                      {f.source ? ` · ${f.source}` : " · revise se faz parte da sua experiência"}
                      {f.status === "parcial" && f.matched.length > 0 && ` (${f.matched.join(", ")})`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[11px] text-muted-foreground">Conferência literal nas suas informações — não é chance de contratação.</p>
        </div>
      </div>

      {adaptation && (
        <div className="fit-result swap-in space-y-5">
          <p className="atelier-eyebrow">Adaptação para revisar · {jobTitle || "vaga"}</p>
          {adaptation.resumo && (
            <article className="fit-card fit-card-lead">
              <h4>Resumo direcionado</h4>
              <p>{adaptation.resumo}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" disabled={applied.has("resumo")} onClick={applySummary}>{applied.has("resumo") ? "Resumo aplicado" : "Usar como meu resumo"}</Button>
                <Button size="sm" variant="ghost" onClick={() => void navigator.clipboard.writeText(adaptation.resumo).then(() => toast.success("Resumo copiado."))}>Copiar</Button>
              </div>
            </article>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {adaptation.comprovados.length > 0 && (
              <article className="fit-card"><h4>Competências comprovadas</h4><ul>{adaptation.comprovados.map((c, i) => <li key={i}><strong>{c.requisito}</strong><span>{c.evidencia}</span></li>)}</ul></article>
            )}
            {adaptation.transferiveis.length > 0 && (
              <article className="fit-card"><h4>Competências úteis que você já tem</h4><ul>{adaptation.transferiveis.map((c, i) => <li key={i}><strong>{c.requisito}</strong><span>Você registrou: {c.competencia}</span><span className="text-foreground">Como apresentar: {c.como_apresentar}</span></li>)}</ul></article>
            )}
            {adaptation.prioridades.length > 0 && (
              <article className="fit-card"><h4>O que destacar nesta versão</h4><ul>{adaptation.prioridades.map((c, i) => <li key={i}><strong>{c.item}</strong><span>{c.motivo}</span></li>)}</ul></article>
            )}
            {adaptation.esclarecer.length > 0 && (
              <article className="fit-card"><h4>Para confirmar com você</h4><ul>{adaptation.esclarecer.map((c, i) => <li key={i}><strong>{c.requisito}</strong><span>{c.pergunta}</span></li>)}</ul></article>
            )}
          </div>
          {adaptation.reescritas.length > 0 && (
            <article className="fit-card">
              <h4>Reescritas alinhadas à vaga</h4>
              <ul>
                {adaptation.reescritas.map((r, i) => (
                  <li key={i}>
                    <span className="line-through">{r.original}</span>
                    <span className="text-foreground">{r.sugestao}</span>
                    <Button size="sm" variant="outline" className="mt-1 w-fit" disabled={applied.has(`r${i}`)} onClick={() => applyRewrite(i)}>{applied.has(`r${i}`) ? "Aplicado" : "Aplicar trecho"}</Button>
                  </li>
                ))}
              </ul>
            </article>
          )}
          {(adaptation.competencias_destaque.length > 0 || adaptation.palavras_chave.length > 0) && (
            <article className="fit-card">
              {adaptation.competencias_destaque.length > 0 && (<>
                <h4>Competências para destacar</h4>
                <div className="fit-chips">{adaptation.competencias_destaque.map((k) => <span key={k}>{k}</span>)}</div>
                <Button size="sm" variant="outline" className="mt-3" disabled={applied.has("skills")} onClick={highlightSkills}>{applied.has("skills") ? "Destaques aplicados" : "Marcar como destaque no currículo"}</Button>
              </>)}
              {adaptation.palavras_chave.length > 0 && (<>
                <h4 className="mt-5">Palavras-chave honestas</h4>
                <div className="fit-chips">{adaptation.palavras_chave.map((k) => <span key={k}>{k}</span>)}</div>
              </>)}
            </article>
          )}
          <p className="text-[11px] text-muted-foreground">Nada é alterado sem o seu clique. Depois, gere uma versão direcionada no estúdio e salve-a em Versões.</p>
        </div>
      )}
      {!adaptation && result && (
        <div className="rounded-2xl border border-aqua/40 bg-aqua/5 p-5 swap-in">
          <p className="text-[11px] font-semibold uppercase text-aqua-ink">Análise para revisar</p>
          <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">{result}</div>
        </div>
      )}
    </section>
  );
}
