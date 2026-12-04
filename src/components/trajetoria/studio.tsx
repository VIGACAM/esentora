import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, Copy, Download, LockKeyhole, Printer, Save, ScanText, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook";
import { saveResumeVersion } from "@/lib/trajetoria.functions";
import { allowedTemplates, TEMPLATES, TEMPLATE_IDS, type TemplateId } from "@/lib/trajetoria/plans";
import { scoreStory } from "@/lib/trajetoria/quality";
import { hasResumeContent, PRESENTATION_GOALS, type PresentationGoal } from "@/lib/trajetoria/recruitment";
import { storySchema, storyToText, type Story } from "@/lib/trajetoria/story";
import { RESUME_PALETTE } from "@/lib/trajetoria/insights";
import { DENSITIES, fitScale, MIN_FIT_SCALE, PAGE_MODES, pageCount, recommendLayout, type Density, type PageMode } from "@/lib/trajetoria/layout";
import { A4_HEIGHT, A4_WIDTH, ResumeDocument } from "@/lib/trajetoria/templates";
import { cn } from "@/lib/utils";

const ACCENTS = RESUME_PALETTE;
// Explicitly fictitious, gallery only. The exported document always uses the member's story.
const EXAMPLE = storySchema.parse({
  summary: "Exemplo fictício de apresentação profissional. Descreva aqui sua atuação, suas competências e o próximo passo da sua trajetória.",
  desiredRoles: "Área de atuação",
  experiences: [{ id: "exemplo", company: "Organização fictícia", role: "Função de exemplo", start: "2022", end: "2025", description: "Descrição de exemplo das atividades realizadas e do contexto da função.", results: "Contribuição qualitativa de exemplo, sem métricas inventadas." }],
  education: [{ id: "curso", course: "Formação de exemplo", institution: "Instituição fictícia", end: "2021" }],
  skills: [{ id: "habilidade", name: "Competência de exemplo", category: "Técnica" }],
  projects: [{ id: "projeto", title: "Projeto de exemplo", description: "Descreva sua participação e uma entrega real do projeto." }],
});

export function ResumeStudio({ story, name, photoUrl, pro, initialTemplate = "essencial", initialAts = false, allowSave = true }: {
  story: Story; name: string; photoUrl: string | null; pro: boolean;
  initialTemplate?: TemplateId; initialAts?: boolean; allowSave?: boolean;
}) {
  const allowed = allowedTemplates(pro);
  const [template, setTemplate] = useState<TemplateId>(initialTemplate);
  const [accent, setAccent] = useState<string>(ACCENTS[0].value);
  const [showPhoto, setShowPhoto] = useState(false);
  const [localPhoto, setLocalPhoto] = useState<string | null>(null);
  const photo = localPhoto ?? photoUrl;
  const [ats, setAts] = useState(initialAts);
  const [zoom, setZoom] = useState(0.62);
  const [jobTitle, setJobTitle] = useState("");
  const [goal, setGoal] = useState<PresentationGoal>("direto");
  const [documentHeight, setDocumentHeight] = useState(1123);
  const [density, setDensity] = useState<Density>("equilibrado");
  const [pageMode, setPageMode] = useState<PageMode>("livre");
  const [fit, setFit] = useState(1);
  const fitRef = useRef(1);
  const layoutTip = useMemo(() => recommendLayout(story), [story]);
  const baseScale = DENSITIES.find(d => d.id === density)?.scale ?? 1;
  const scale = pageMode === "uma" ? fit : baseScale;
  const pages = pageCount(documentHeight, A4_HEIGHT);
  const previewRef = useRef<HTMLDivElement>(null);
  const saveVersion = useServerFn(saveResumeVersion);
  const qc = useQueryClient();
  const report = useMemo(() => scoreStory(story), [story]);
  const locked = !allowed.includes(template);
  const hasContent = hasResumeContent(story);
  const recommendation = PRESENTATION_GOALS.find(g => g.id === goal) ?? PRESENTATION_GOALS[0];
  const selected = TEMPLATES.find(t => t.id === template);

  useEffect(() => {
    const node = previewRef.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setDocumentHeight(Math.max(A4_HEIGHT, node.offsetHeight)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const node = previewRef.current;
    if (!node || pageMode !== "uma") return;
    // natural (unscaled) height = rendered height / current scale
    const natural = node.offsetHeight / fitRef.current;
    const next = fitScale(natural * baseScale, A4_HEIGHT, baseScale);
    if (Math.abs(next - fitRef.current) > 0.004) { fitRef.current = next; setFit(next); }
  });
  function applyRecommendation() {
    selectTemplate(layoutTip.template); setDensity(layoutTip.density); setPageMode(layoutTip.pages);
    toast.success(`Diagramação recomendada aplicada: ${TEMPLATES.find(t => t.id === layoutTip.template)?.name}, ${DENSITIES.find(d => d.id === layoutTip.density)?.label.toLowerCase()}, ${PAGE_MODES.find(p => p.id === layoutTip.pages)?.label}.`);
  }

  function selectTemplate(id: string) {
    const valid = TEMPLATE_IDS.find(t => t === id);
    if (!valid) return;
    setTemplate(valid); setAts(false);
    const isAllowed = allowed.includes(valid);
    window.__lovableEvents?.track?.("project.resume_template_selected", { template: valid, allowed: isAllowed });
    if (!isAllowed) toast.info("Este modelo está disponível no Vita e no Premium. Você pode explorar a prévia.");
  }
  const save = useMutation({
    mutationFn: () => saveVersion({ data: {
      title: jobTitle.trim() ? `Currículo — ${jobTitle.trim()}` : `Currículo ${selected?.name ?? "Essencial"}`,
      model: ats ? `${template}-ats` : template, jobTitle: jobTitle.trim(), score: report.total, story,
    } }),
    onSuccess: () => { toast.success("Versão salva no seu histórico."); qc.invalidateQueries({ queryKey: ["resume-versions"] }); qc.invalidateQueries({ queryKey: ["resumes"] }); },
    onError: e => toast.error(e.message),
  });
  function exportPdf() {
    const node = previewRef.current;
    if (!node) return;
    const w = window.open("", "_blank");
    if (!w) { toast.error("Permita a janela de impressão no navegador para exportar."); return; }
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/><link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet"/><style>@page{size:A4;margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#fff}</style></head><body>${node.innerHTML}</body></html>`);
    w.document.title = `Currículo — ${name}${jobTitle.trim() ? ` — ${jobTitle.trim()}` : ""}`;
    w.document.close(); w.focus();
    window.__lovableEvents?.track?.("project.resume_pdf_exported", { template, ats, density, pages: pageMode, with_photo: showPhoto && !!photo });
    void w.document.fonts.ready.then(() => { setTimeout(() => w.print(), 300); });
    toast.info("Na janela de impressão, escolha Salvar como PDF.");
  }
  function downloadTxt() {
    const url = URL.createObjectURL(new Blob([storyToText(story, name)], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `Curriculo_${name.replace(/\s+/g, "_")}.txt`; a.click(); URL.revokeObjectURL(url);
  }
  return (
    <div className="resume-lab">
      <header className="resume-lab-heading">
        <div><p className="atelier-eyebrow">ESENTORA VITA / ESTÚDIO</p><h2>A forma certa de <em>se apresentar.</em></h2></div>
        <span className="resume-lab-edition">05 MODELOS<br />UMA HISTÓRIA REAL</span>
      </header>
      <FrostedFolderLookbook selected={template} onSelect={selectTemplate} sheets={TEMPLATES.map(t => ({
        id: t.id, title: t.name, detail: PRESENTATION_GOALS.find(g => g.template === t.id)?.label ?? t.tagline,
        locked: !allowed.includes(t.id), content: <div className="resume-mini-document"><ResumeDocument template={t.id} story={hasContent ? story : EXAMPLE} name={hasContent ? name : "Exemplo fictício"} photoUrl={null} accent={accent} showPhoto={false} /></div>,
      }))} />
      {!hasContent && <p className="atelier-caption">As lâminas da coleção usam conteúdo fictício de exemplo. Seu documento abaixo contém somente suas informações.</p>}
      <div className="resume-model-index" aria-label="Modelos de currículo">
        {TEMPLATES.map((t,i) => <Button key={t.id} variant="ghost" className={cn(template === t.id && "is-active")} aria-pressed={template === t.id} onClick={() => selectTemplate(t.id)}><span>0{i+1}</span>{t.name}{!allowed.includes(t.id) ? <LockKeyhole className="size-3.5" /> : template === t.id ? <Check className="size-3.5" /> : null}</Button>)}
      </div>
      <section className="resume-direction">
        <div><p className="atelier-eyebrow">DIREÇÃO DO DOCUMENTO</p><h3>O que você quer evidenciar?</h3></div>
        <div className="resume-goals">{PRESENTATION_GOALS.map(g => <Button key={g.id} variant="outline" aria-pressed={goal === g.id} className={cn(goal === g.id && "is-active")} onClick={() => setGoal(g.id)}>{g.label}</Button>)}</div>
        <div className="resume-recommendation"><ScanText /><p><strong>Considere o modelo {TEMPLATES.find(t => t.id === recommendation.template)?.name}.</strong> {recommendation.reason}</p><Button variant="ghost" onClick={() => selectTemplate(recommendation.template)}>Ver modelo<ArrowRight className="size-4" /></Button></div>
      </section>
      <div className="resume-proof-layout">
        <section className="resume-proof">
          <header><div><p className="atelier-eyebrow">SEU DOCUMENTO</p><h3>{selected?.name}{ats ? " · ATS" : ""}</h3></div><div className="resume-zoom"><Button size="icon" variant="ghost" aria-label="Reduzir prévia" title="Reduzir prévia" onClick={() => setZoom(z => Math.max(.3, +(z-.1).toFixed(2)))}><ZoomOut className="size-4" /></Button><span>{Math.round(zoom*100)}%</span><Button size="icon" variant="ghost" aria-label="Ampliar prévia" title="Ampliar prévia" onClick={() => setZoom(z => Math.min(1.2, +(z+.1).toFixed(2)))}><ZoomIn className="size-4" /></Button></div></header>
          <div className="resume-paper-stage">
            <div className="resume-paper-scaled" style={{ width: A4_WIDTH*zoom, height: documentHeight*zoom }}><div ref={previewRef} style={{ transform: `scale(${zoom})`, transformOrigin: "top left", width: A4_WIDTH }}><ResumeDocument template={template} story={story} name={name} photoUrl={photo} accent={accent} ats={ats} showPhoto={showPhoto && !ats} scale={scale} onePage={pageMode === "uma"} /></div>{pageMode === "livre" && Array.from({ length: pages - 1 }, (_, i) => <span key={i} className="resume-page-break" style={{ top: (i + 1) * A4_HEIGHT * zoom }} aria-hidden="true"><em>Página {i + 2}</em></span>)}</div>
          </div>
          <p className="resume-page-status" data-testid="resume-page-status">{pageMode === "uma" ? (fit <= MIN_FIT_SCALE + 0.001 && documentHeight > A4_HEIGHT + 4 ? "Ainda passa de 1 página no menor tamanho legível — reduza textos longos ou use 2+ páginas." : "Ajustado para caber em 1 página A4 com os registros mais recentes.") : `${pages} ${pages === 1 ? "página" : "páginas"} A4 · estilo ${DENSITIES.find(d => d.id === density)?.label.toLowerCase()}`}</p>
          {locked && <div className="resume-access"><LockKeyhole className="size-4" /><p>Prévia do modelo {selected?.name}. A exportação deste modelo requer Vita ou Premium.</p></div>}
        </section>
        <aside className="resume-inspector">
          <p className="atelier-eyebrow">FINALIZAR DOCUMENTO</p><h3>Seu estilo, suas escolhas.</h3>
          <div className="resume-layout-tip" data-testid="layout-recommendation"><p className="atelier-eyebrow">RECOMENDADO PARA VOCÊ · {layoutTip.profile.toUpperCase()}</p><strong>{TEMPLATES.find(t => t.id === layoutTip.template)?.name} · {DENSITIES.find(d => d.id === layoutTip.density)?.label} · {PAGE_MODES.find(p => p.id === layoutTip.pages)?.label}</strong><ul>{layoutTip.reasons.map(r => <li key={r}>{r}</li>)}</ul><Button size="sm" variant="outline" onClick={applyRecommendation}><Sparkles className="size-4" />Aplicar recomendação</Button></div>
          <fieldset><legend>Extensão</legend><div className="resume-segment">{PAGE_MODES.map(p => <Button key={p.id} size="sm" variant="ghost" aria-pressed={pageMode === p.id} className={cn(pageMode === p.id && "is-active")} onClick={() => setPageMode(p.id)}>{p.label}</Button>)}</div><p className="atelier-caption">{PAGE_MODES.find(p => p.id === pageMode)?.detail}</p></fieldset>
          <fieldset><legend>Estilo de diagramação</legend><div className="resume-segment">{DENSITIES.map(d => <Button key={d.id} size="sm" variant="ghost" aria-pressed={density === d.id} className={cn(density === d.id && "is-active")} onClick={() => setDensity(d.id)}>{d.label}</Button>)}</div><p className="atelier-caption">{DENSITIES.find(d => d.id === density)?.detail}</p></fieldset>
          <fieldset><legend>Cor de destaque · {ACCENTS.find(c => c.value === accent)?.name}</legend><div className="resume-swatches">{ACCENTS.map(c => <Button key={c.value} variant="ghost" size="icon" className={cn("resume-swatch", accent === c.value && "is-active")} style={{ background: c.value, color: "#fff" }} aria-label={`Usar cor ${c.name}`} title={c.name} aria-pressed={accent === c.value} onClick={() => setAccent(c.value)}>{accent === c.value && <Check className="size-4" />}</Button>)}</div></fieldset>
          <label className="resume-toggle"><span>Preparar para triagem ATS</span><input type="checkbox" checked={ats} onChange={e => setAts(e.target.checked)} /></label>
          <p className="atelier-caption">Texto linear, sem colunas nem fotografia. Os critérios de triagem variam entre empresas.</p>
          <label className="resume-toggle"><span>Incluir fotografia</span><input type="checkbox" checked={showPhoto} disabled={ats} onChange={e => setShowPhoto(e.target.checked)} /></label>
          <label className="resume-photo-upload">{photo ? "Trocar fotografia" : "Escolher fotografia"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={e => { const f=e.target.files?.[0]; if(!f)return; if(f.size>5*1024*1024){toast.error("A foto deve ter até 5 MB.");return;} const r=new FileReader();r.onload=()=>{setLocalPhoto(String(r.result));setShowPhoto(true);};r.readAsDataURL(f); }} /></label>
          <div><Label htmlFor="job-target">Vaga de referência</Label><Input id="job-target" className="mt-2" value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="Cargo ou área · opcional" /></div>
          <div className="resume-export-actions"><Button onClick={exportPdf} disabled={locked || !hasContent}><Printer className="size-4" />Exportar PDF / imprimir</Button><div><Button variant="outline" onClick={downloadTxt} disabled={!hasContent}><Download className="size-4" />Baixar texto</Button><Button variant="outline" onClick={() => { void navigator.clipboard.writeText(storyToText(story,name)).then(()=>toast.success("Currículo copiado."),()=>toast.error("Não foi possível copiar.")); }} disabled={!hasContent}><Copy className="size-4" />Copiar</Button></div>{pro && allowSave && <Button variant="outline" onClick={() => save.mutate()} disabled={save.isPending || !hasContent || locked}><Save className="size-4" />{save.isPending ? "Salvando…" : "Salvar como versão"}</Button>}</div>
          <div className="resume-editorial-note"><span>REVISÃO FINAL</span><p>Confira nomes, datas e contatos. Você escolhe o que apresentar; nenhum modelo acrescenta qualificações.</p></div>
        </aside>
      </div>
    </div>
  );
}
