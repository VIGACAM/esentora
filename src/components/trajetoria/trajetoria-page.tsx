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
import { findJobEvidence } from "@/lib/trajetoria/recruitment";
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
              <JobFitPanel story={story} pro={pro} />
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
function JobFitPanel({ story, pro }: { story: Story; pro: boolean }) {
  const analyze = useServerFn(analyzeJobFit);
  const [jobTitle, setJobTitle] = useState("");
  const [job, setJob] = useState("");
  const [result, setResult] = useState("");
  const [requirements, setRequirements] = useState("");
  const evidence = findJobEvidence(story, requirements.split(/[,;\n]/));

  const run = useMutation({
    mutationFn: () => analyze({ data: { jobTitle, job, story } }),
    onSuccess: (res) => {
      if (res.ok) setResult(res.analysis);
      else toast.error(res.error);
    },
    onError: () => toast.error("Não foi possível analisar agora."),
  });

  if (!pro)
    return (
      <LockedFeature
        name="Aderência à vaga"
        benefit="Descubra como sua experiência se conecta a uma oportunidade: requisitos atendidos, parciais e o que esclarecer — sem inventar qualificações."
      />
    );

  return (
    <section className="atelier-panel space-y-5">
      <div>
        <h3 className="font-display text-2xl text-foreground">Sua trajetória × a oportunidade</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          A análise compara a vaga com o que você contou e separa o que está comprovado, o que está
          parcial e o que não aparece — ausência de informação não é ausência de competência.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="fit-title">Cargo da vaga</Label>
          <Input id="fit-title" className="mt-1.5" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
        </div>
      </div>
      <div>
        <Label htmlFor="fit-desc">Descrição da vaga</Label>
        <Textarea id="fit-desc" rows={7} className="mt-1.5" value={job} onChange={(e) => setJob(e.target.value)} placeholder="Cole aqui a descrição completa da oportunidade…" />
      </div>
      <div>
        <Label htmlFor="fit-req">Requisitos para conferir</Label>
        <Input id="fit-req" className="mt-1.5" value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Ex.: Excel, atendimento, inglês" />
        <p className="mt-2 text-xs text-muted-foreground">Busca literal nas suas informações. Ausência aqui não significa ausência de competência.</p>
        {evidence.map((e) => (
          <div key={e.requirement} className="job-evidence-row"><strong>{e.requirement}</strong><span>{e.source ? `Encontrado em: ${e.source}` : "Não aparece no que você registrou — revise se faz parte da sua experiência."}</span></div>
        ))}
      </div>
      <Button disabled={job.trim().length < 40 || run.isPending} onClick={() => run.mutate()}>
        {run.isPending ? "Analisando…" : "Analisar aderência"}
      </Button>
      {result && (
        <div className="rounded-2xl border border-aqua/40 bg-aqua/5 p-5 swap-in">
          <p className="text-[11px] font-semibold uppercase text-aqua-ink">Análise para revisar</p>
          <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">{result}</div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Use estes pontos para ajustar seus capítulos e gerar uma versão direcionada no estúdio.
          </p>
        </div>
      )}
    </section>
  );
}
