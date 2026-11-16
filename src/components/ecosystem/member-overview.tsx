import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, BriefcaseBusiness, Camera, FileText, GraduationCap, Languages, Layers, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PRODUCTS } from "@/components/esentora/content";
import type { SpaceTab } from "./shell";
import { trajectorySchema, trajectoryText } from "@/lib/ecosystem";
import { parseStory, type ChapterId } from "@/lib/trajetoria/story";
import { TEMPLATE_IDS, type TemplateId } from "@/lib/trajetoria/plans";
import { ResumeDocument } from "@/lib/trajetoria/templates";
import { hasStory, materialState, nextHomeAction, personalMilestones, type HomeMaterial, type HomeResume, type Milestone } from "@/lib/member-home";
import { supabase } from "@/integrations/supabase/client";
import { useReveal } from "@/hooks/use-reveal";
import type { getMemberSpace } from "@/lib/ecosystem.functions";

type Data = Awaited<ReturnType<typeof getMemberSpace>>;
type Props = { data: Data; userId: string; onTab: (tab: SpaceTab) => void; onChapter: (chapter: ChapterId | "estudio") => void; onMaterial: (product: string) => void; onResume: (id: string) => void };
const productName = (p: string) => PRODUCTS.find(x => x.id === p)?.name ?? p;
function bodyOf(content: unknown): string {
  if (typeof content === "string") return content;
  if (content && typeof content === "object" && "body" in content && typeof content.body === "string") return content.body;
  return "";
}

export function MemberOverview({ data, userId, onTab, onChapter, onMaterial, onResume }: Props) {
  const reveal = useReveal<HTMLDivElement>({ threshold: .02 });
  const line = useReveal<HTMLElement>({ threshold: .1 });
  const [selected, setSelected] = useState<Milestone | null>(null);
  const resumes = useQuery({
    queryKey: ["home-resumes", userId],
    queryFn: async () => {
      const { data: rows, error } = await supabase.from("resumes").select("id,title,content,model,data,updated_at").eq("user_id", userId).order("updated_at", { ascending: false });
      if (error) throw error;
      return rows as HomeResume[];
    },
  });
  const story = parseStory(data.profile.story);
  const legacy = trajectoryText(trajectorySchema.parse(data.profile.trajectory));
  const rows = resumes.data ?? [];
  const action = nextHomeAction(story, data.materials, rows, legacy);
  const first = data.profile.name.trim().split(/\s+/)[0];
  const milestones = personalMilestones(story);
  const focused = action.material;
  const focusedResume = action.resume;
  const previewStory = focusedResume?.data ? parseStory(focusedResume.data) : story;
  const model = focusedResume?.model?.replace(/-ats$/, "");
  const template: TemplateId = TEMPLATE_IDS.find(t => t === model) ?? "essencial";
  const hasPreview = Boolean(focused || focusedResume || hasStory(story));
  const label = action.kind === "review" ? `Revisar ${productName(focused?.product ?? "material")}`
    : action.kind === "continue" ? focusedResume ? "Continuar meu currículo" : `Continuar ${productName(focused?.product ?? "material")}`
    : action.kind === "open" ? `Abrir ${productName(focused?.product ?? "material")}`
    : action.kind === "create" ? "Criar meu currículo" : "Registrar minha primeira experiência";
  const statement = action.kind === "review" ? "Seu material espera o seu olhar."
    : action.kind === "continue" ? "Sua presença está tomando forma."
    : action.kind === "open" ? "Sua história já tem uma presença."
    : action.kind === "create" ? "Sua trajetória está pronta para virar currículo."
    : "Sua história começa aqui.";
  function primary() {
    if (focused) onMaterial(focused.product);
    else if (focusedResume) onResume(focusedResume.id);
    else onChapter(action.kind === "start" ? "experiencias" : "estudio");
  }
  const groups = [
    { chapter: "experiencias" as const, name: "Experiências", icon: BriefcaseBusiness, items: story.experiences.filter(e => e.role || e.company), example: story.experiences.find(e => e.current)?.role || story.experiences.at(-1)?.role, legacy: trajectorySchema.parse(data.profile.trajectory).experiences },
    { chapter: "formacao" as const, name: "Formação", icon: GraduationCap, items: story.education.filter(e => e.course || e.institution), example: story.education.at(-1)?.course, legacy: trajectorySchema.parse(data.profile.trajectory).education },
    { chapter: "competencias" as const, name: "Competências", icon: Layers, items: story.skills.filter(e => e.name), example: story.skills.slice(0, 2).map(e => e.name).filter(Boolean).join(" · "), legacy: trajectorySchema.parse(data.profile.trajectory).skills },
    { chapter: "projetos" as const, name: "Projetos", icon: BookOpen, items: story.projects.filter(e => e.title), example: story.projects.at(-1)?.title, legacy: trajectorySchema.parse(data.profile.trajectory).projects },
    { chapter: "idiomas" as const, name: "Idiomas", icon: Languages, items: story.languages.filter(e => e.name), example: story.languages.map(e => e.name).join(" · "), legacy: "" },
  ];
  return (
    <div className="member-home" ref={reveal}>
      <section className={`home-opening home-enter ${hasPreview ? "home-with-preview" : ""}`} aria-label="Seu próximo passo">
        <div className="home-personal">
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="home-photo shrink-0" onClick={() => onTab("settings")} aria-label="Alterar minha foto">
              {data.photoUrl ? <img src={data.photoUrl} alt="Sua foto" className="size-full rounded-full object-cover" /> : <span className="font-display text-3xl">{first?.[0] ?? "E"}</span>}
              <Camera className="home-photo-icon" />
            </Button>
            <div><p className="text-sm text-deep-muted">Seu espaço ESENTORA</p><p className="mt-1 text-lg">Olá{first ? `, ${first}` : ""}.</p></div>
          </div>
          <h1 className="mt-8 max-w-xl font-display text-4xl leading-[1.08] sm:text-5xl">{statement}</h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-deep-muted">
            {focused ? `${focused.title} · ${materialState(focused.status)}.` : focusedResume ? `${focusedResume.title} · Versão salva para continuar editando.` : action.kind === "start" ? "O que você viveu, aprendeu e construiu merece ser contado." : "Dê forma ao que você já viveu, com as suas palavras e o seu jeito."}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button className="home-primary h-auto min-h-12 whitespace-normal rounded-full px-6 py-3 text-base" onClick={primary} disabled={resumes.isPending || Boolean(resumes.error)}>{label}<ArrowRight /></Button>
            {action.kind !== "start" && <Button variant="link" className="h-auto px-0 text-deep-foreground" onClick={() => onChapter("apresentacao")}>Rever minha trajetória<ArrowRight /></Button>}
          </div>
          {resumes.error && <div role="alert" className="mt-4 text-sm text-deep-muted">Não foi possível conferir seus currículos. <Button variant="link" className="text-deep-foreground" onClick={() => resumes.refetch()}>Tentar novamente</Button></div>}
        </div>
        {hasPreview && <div className="home-preview-area">
          <div className="mb-4 flex items-center gap-2 text-sm text-deep-muted"><FileText className="size-4"/><span>{focused ? `${productName(focused.product)} · ${materialState(focused.status)}` : focusedResume ? "Currículo · Versão salva" : "Currículo · Prévia da sua trajetória"}</span></div>
          {focused ? <article className="home-text-document"><h2 className="font-display text-3xl">{focused.title}</h2><p className="mt-6 whitespace-pre-wrap text-base leading-relaxed">{bodyOf(focused.content) || "O conteúdo deste material ainda não foi registrado."}</p></article>
            : focusedResume && !focusedResume.data ? <article className="home-text-document"><h2 className="font-display text-2xl">{focusedResume.title}</h2><p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed">{focusedResume.content || "Este currículo ainda não tem conteúdo."}</p></article>
            : <div className="home-document-window" role="img" aria-label={`Prévia do currículo ${template} com seus dados`}><div className="home-document-scale"><ResumeDocument template={template} story={previewStory} name={data.profile.name} photoUrl={data.photoUrl} showPhoto={Boolean(data.photoUrl)} ats={focusedResume?.model?.endsWith("-ats") ?? false}/></div></div>}
        </div>}
      </section>

      <section ref={line} className="home-timeline home-enter" aria-labelledby="home-timeline-title">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="home-timeline-title" className="font-display text-3xl">Minha trajetória</h2><Button variant="link" className="px-0 text-foreground" onClick={() => onTab("trajectory")}>Ver trajetória completa<ArrowRight/></Button></div>
        <div className="home-timeline-track">
          <svg className="home-dotted-line" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C180 95 280 5 480 40 S800 90 1000 25" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 8" strokeLinecap="round"/></svg>
          {milestones.length ? <ol className="home-milestones">{milestones.map(m => <li key={`${m.chapter}-${m.id}`}><Button variant="ghost" className="home-milestone" onClick={() => setSelected(m)} aria-label={`Abrir ${m.title}, ${m.year}`}><span className={`home-dot ${m.current ? "home-current-dot" : ""}`} aria-hidden="true"/><span className="text-sm text-muted-foreground">{m.year} · {m.type}</span><span className="font-display text-2xl leading-tight">{m.title}</span><span className="mt-1 inline-flex items-center gap-2 text-xs text-muted-foreground">Ver registro<ArrowRight className="size-3"/></span></Button></li>)}</ol> : <p className="relative py-12 font-display text-2xl">Sua história começa aqui.</p>}
        </div>
      </section>

      <div className="home-sections">
        <section className="home-enter" aria-labelledby="essencia-title"><p className="mb-2 text-xs uppercase text-muted-foreground">O que faz você ser você</p><h2 id="essencia-title" className="font-display text-4xl">Essência</h2><p className="mt-3 text-base text-muted-foreground">Suas experiências, seus aprendizados, suas palavras.</p>
          <div className="mt-7 divide-y divide-border">{groups.map(g => <Button key={g.chapter} variant="ghost" className="home-essence-row" onClick={() => onChapter(g.chapter)}><g.icon className="size-5 shrink-0 text-muted-foreground"/><span className="min-w-0 flex-1 text-left"><span className="block text-base font-semibold">{g.name}{g.items.length ? <span className="ml-2 text-sm font-normal text-muted-foreground">· {g.items.length}</span> : null}</span><span className="mt-1 block truncate text-sm font-normal text-muted-foreground">{g.example || g.legacy?.slice(0, 90) || `Adicionar ${g.name.toLowerCase()}`}</span></span>{g.items.length || g.legacy ? <Pencil className="size-4 shrink-0"/> : <Plus className="size-4 shrink-0"/>}</Button>)}</div>
        </section>
        <section className="home-enter" aria-labelledby="percurso-title"><p className="mb-2 text-xs uppercase text-muted-foreground">Sua história ganha forma</p><h2 id="percurso-title" className="font-display text-4xl">Percurso</h2><p className="mt-3 text-base text-muted-foreground">Os materiais que você está construindo.</p>
          <div className="mt-7 divide-y divide-border">
            {data.materials.map(m => <MaterialRow key={m.id} material={m} onOpen={() => onMaterial(m.product)}/>)}
            {rows.map(r => <div className="py-5" key={r.id}><p className="text-base font-semibold">{r.title}</p><p className="mt-1 text-sm text-muted-foreground">Currículo · Versão salva</p><Button variant="link" className="mt-2 h-auto px-0 text-foreground" onClick={() => onResume(r.id)}>Continuar edição<ArrowRight/></Button></div>)}
            {!data.materials.length && !rows.length && <div className="py-8"><FileText className="mb-4 size-7 text-muted-foreground"/><p className="font-display text-2xl">Sua próxima presença nasce daqui.</p><p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">Quando você começar um material, ele terá seu lugar aqui.</p></div>}
          </div>
        </section>
      </div>
      <section className="home-solution-strip home-enter"><div><h2 className="font-display text-2xl">Uma história. Muitas formas de apresentar.</h2><p className="mt-2 text-sm text-muted-foreground">Vita · Perfil · Portfólio · Identidade · Signature · Business</p></div><Button variant="outline" className="shrink-0 rounded-full" onClick={() => onTab("products")}>Explorar soluções<ArrowRight/></Button></section>
      <Dialog open={Boolean(selected)} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent><DialogHeader><DialogTitle className="font-display text-3xl">{selected?.title}</DialogTitle><DialogDescription>{selected?.type} · {selected?.year}</DialogDescription></DialogHeader><p className="whitespace-pre-wrap text-base leading-relaxed">{selected?.details || "Os detalhes deste registro ainda não foram preenchidos."}</p><Button variant="outline" onClick={() => { if (selected) onChapter(selected.chapter); setSelected(null); }}>Editar registro<Pencil/></Button></DialogContent></Dialog>
    </div>
  );
}
function MaterialRow({ material, onOpen }: { material: HomeMaterial; onOpen: () => void }) {
  return <div className="py-5"><p className="text-base font-semibold">{material.title}</p><p className="mt-1 text-sm text-muted-foreground">{productName(material.product)} · {materialState(material.status)}</p><Button variant="link" className="mt-2 h-auto px-0 text-foreground" onClick={onOpen}>{["review", "pending_approval", "awaiting_approval"].includes(material.status) ? "Revisar material" : material.status === "draft" ? "Continuar edição" : "Abrir material"}<ArrowRight/></Button></div>;
}
