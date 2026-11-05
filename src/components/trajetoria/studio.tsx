import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Download, LockKeyhole, Printer, Save, ZoomIn, ZoomOut } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveResumeVersion } from "@/lib/trajetoria.functions";
import { allowedTemplates, TEMPLATES, type TemplateId } from "@/lib/trajetoria/plans";
import { scoreStory } from "@/lib/trajetoria/quality";
import { storyToText, type Story } from "@/lib/trajetoria/story";
import { A4_WIDTH, ResumeDocument } from "@/lib/trajetoria/templates";
import { cn } from "@/lib/utils";

const ACCENTS = [
  { name: "Verde profundo", value: "#173D3A" },
  { name: "Floresta", value: "#1d3b2a" },
  { name: "Verde-água escuro", value: "#0f766e" },
  { name: "Grafite", value: "#172522" },
  { name: "Azul noite", value: "#1e3a5f" },
];

/**
 * Resume studio: the five models with live A4 preview, accent color, optional
 * photo, ATS version and real PDF export (print — selectable text, not an image).
 */
export function ResumeStudio({
  story,
  name,
  photoUrl,
  pro,
}: {
  story: Story;
  name: string;
  photoUrl: string | null;
  pro: boolean;
}) {
  const allowed = allowedTemplates(pro);
  const [template, setTemplate] = useState<TemplateId>(allowed[0] ?? "essencial");
  const [accent, setAccent] = useState(ACCENTS[0]?.value ?? "#173D3A");
  const [showPhoto, setShowPhoto] = useState(true);
  const [localPhoto, setLocalPhoto] = useState<string | null>(null);
  const photo = localPhoto ?? photoUrl;
  const [ats, setAts] = useState(false);
  const [zoom, setZoom] = useState(0.62);
  const [jobTitle, setJobTitle] = useState("");
  const previewRef = useRef<HTMLDivElement>(null);
  const saveVersion = useServerFn(saveResumeVersion);
  const qc = useQueryClient();

  const report = useMemo(() => scoreStory(story), [story]);
  const locked = !allowed.includes(template);

  const save = useMutation({
    mutationFn: () =>
      saveVersion({
        data: {
          title: jobTitle.trim() ? `Currículo — ${jobTitle.trim()}` : `Currículo ${TEMPLATES.find((t) => t.id === template)?.name}`,
          model: ats ? `${template}-ats` : template,
          jobTitle: jobTitle.trim(),
          score: report.total,
          story,
        },
      }),
    onSuccess: () => {
      toast.success("Versão salva no seu histórico.");
      qc.invalidateQueries({ queryKey: ["resume-versions"] });
    },
    onError: (e) => toast.error(e.message),
  });

  function exportPdf() {
    const node = previewRef.current;
    if (!node) return;
    const w = window.open("", "_blank");
    if (!w) {
      toast.error("O navegador bloqueou a janela de impressão. Permita pop-ups para exportar.");
      return;
    }
    const fileName = `Curriculo_${name.replace(/\s+/g, "_")}${jobTitle.trim() ? `_${jobTitle.trim().replace(/\s+/g, "_")}` : ""}`;
    w.document.write(`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${fileName}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Work+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
<style>
  @page { size: A4; margin: 0; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; background: #fff; }
</style>
</head>
<body>${node.innerHTML}</body>
</html>`);
    w.document.close();
    w.focus();
    window.__lovableEvents?.track?.("project.resume_pdf_exported", { template, ats, with_photo: showPhoto && !!photo });
    setTimeout(() => w.print(), 600);
    toast.info("Na janela de impressão, escolha “Salvar como PDF”.");
  }

  function downloadTxt() {
    const blob = new Blob([storyToText(story, name)], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Curriculo_${name.replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="space-y-8">
      {/* Gallery */}
      <section>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Escolha o modelo</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-5">
          {TEMPLATES.map((t) => {
            const isAllowed = allowed.includes(t.id);
            const isActive = template === t.id && !ats;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTemplate(t.id);
                  setAts(false);
                  window.__lovableEvents?.track?.("project.resume_template_selected", { template: t.id, allowed: isAllowed });
                  if (!isAllowed) toast.info(`O modelo ${t.name} faz parte do Vita e do Premium.`);
                }}
                aria-pressed={isActive}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border text-left transition",
                  isActive ? "border-aqua ring-2 ring-aqua/40" : "border-border hover:border-aqua/50",
                )}
              >
                <div className="pointer-events-none h-40 overflow-hidden bg-white">
                  <div style={{ transform: "scale(0.19)", transformOrigin: "top left", width: A4_WIDTH }}>
                    <ResumeDocument template={t.id} story={story} name={name} photoUrl={photo} accent={accent} showPhoto />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-1 border-t border-border bg-card px-3 py-2">
                  <span className="text-xs font-semibold text-foreground">{t.name}</span>
                  {isAllowed ? (
                    isActive && <Check className="size-3.5 text-aqua-ink" />
                  ) : (
                    <LockKeyhole className="size-3.5 text-muted-foreground" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {TEMPLATES.find((t) => t.id === template)?.tagline}
        </p>
      </section>

      <div className="grid gap-8 2xl:grid-cols-[300px_minmax(0,1fr)]">
        {/* Options */}
        <section className="space-y-6 self-start rounded-3xl border border-border bg-card p-5">
          <div>
            <Label className="text-xs font-semibold uppercase text-muted-foreground">Cor de destaque</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {ACCENTS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.name}
                  aria-label={`Cor ${c.name}`}
                  onClick={() => setAccent(c.value)}
                  className={cn("size-8 rounded-full border-2 transition", accent === c.value ? "border-aqua" : "border-transparent")}
                  style={{ background: c.value }}
                />
              ))}
            </div>
          </div>
          <label className="flex items-center justify-between gap-3 text-sm text-foreground">
            Incluir fotografia
            <input type="checkbox" checked={showPhoto} onChange={(e) => setShowPhoto(e.target.checked)} />
          </label>
          <label className="-mt-3 block text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground underline underline-offset-2 cursor-pointer">
              {photo ? "Trocar foto deste currículo" : "Escolher foto de perfil"}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 5 * 1024 * 1024) { toast.error("A foto deve ter até 5 MB."); return; }
                const r = new FileReader();
                r.onload = () => { setLocalPhoto(String(r.result)); setShowPhoto(true); };
                r.readAsDataURL(f);
              }}
            />
            <span className="mt-1 block">
              {photo ? "" : "Sem foto, o modelo mostra o espaço reservado. "}A foto é opcional — desmarque para removê-la do documento.
            </span>
          </label>
          <label className="flex items-center justify-between gap-3 text-sm text-foreground">
            Versão ATS simplificada
            <input type="checkbox" checked={ats} onChange={(e) => setAts(e.target.checked)} />
          </label>
          <p className="-mt-3 text-[11px] leading-relaxed text-muted-foreground">
            A versão ATS é linear e sem elementos gráficos, para processos seletivos automatizados.
            É uma avaliação técnica orientativa — cada empresa usa critérios diferentes.
          </p>
          <div>
            <Label htmlFor="job-target" className="text-xs font-semibold uppercase text-muted-foreground">
              Vaga de referência (opcional)
            </Label>
            <Input id="job-target" className="mt-2" placeholder="Ex.: Analista de marketing" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
          </div>
          <div className="space-y-2 border-t border-border pt-4">
            <Button className="w-full" onClick={exportPdf} disabled={locked}>
              <Printer className="size-4" /> Exportar PDF / imprimir
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={downloadTxt}>
                <Download className="size-4" /> .txt
              </Button>
              <Button
                variant="outline"
                onClick={() => navigator.clipboard.writeText(storyToText(story, name)).then(() => toast.success("Currículo copiado."))}
              >
                <Copy className="size-4" /> Copiar
              </Button>
            </div>
            {pro ? (
              <Button variant="outline" className="w-full" disabled={save.isPending} onClick={() => save.mutate()}>
                <Save className="size-4" /> {save.isPending ? "Salvando…" : "Salvar como versão"}
              </Button>
            ) : (
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Versões direcionadas a vagas fazem parte do Vita e do Premium.
              </p>
            )}
          </div>
          <div className="rounded-xl bg-secondary p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Qualidade atual</p>
            <p className="font-display text-3xl text-aqua-ink">{report.total}<span className="text-base text-muted-foreground">/100</span></p>
          </div>
        </section>

        {/* Live preview */}
        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">
              Prévia ao vivo {ats && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">versão ATS</span>}
            </h3>
            <div className="flex items-center gap-1">
              <Button size="icon" variant="ghost" aria-label="Reduzir" onClick={() => setZoom((z) => Math.max(0.3, +(z - 0.1).toFixed(2)))}>
                <ZoomOut className="size-4" />
              </Button>
              <span className="w-12 text-center text-xs text-muted-foreground">{Math.round(zoom * 100)}%</span>
              <Button size="icon" variant="ghost" aria-label="Ampliar" onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(2)))}>
                <ZoomIn className="size-4" />
              </Button>
            </div>
          </div>
          <div className="overflow-auto rounded-2xl border border-border bg-secondary/50 p-4 sm:p-8">
            {locked ? (
              <LockedPreview template={template} story={story} name={name} accent={accent} />
            ) : (
              <div
                className="mx-auto shadow-xl transition-transform"
                style={{ width: A4_WIDTH * zoom }}
              >
                <div ref={previewRef} style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}>
                  <ResumeDocument
                    template={template}
                    story={story}
                    name={name}
                    photoUrl={photo}
                    accent={accent}
                    ats={ats}
                    showPhoto={showPhoto}
                  />
                </div>
              </div>
            )}
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            A prévia corresponde ao PDF final. O documento tem texto selecionável e paginação A4.
          </p>
        </section>
      </div>
    </div>
  );
}

function LockedPreview({ template, story, name, accent }: { template: TemplateId; story: Story; name: string; accent: string }) {
  const t = TEMPLATES.find((x) => x.id === template)!;
  return (
    <div className="relative mx-auto overflow-hidden rounded-lg" style={{ width: A4_WIDTH * 0.5 }}>
      <div className="pointer-events-none opacity-40 blur-[2px]" style={{ transform: "scale(0.5)", transformOrigin: "top left", width: A4_WIDTH }}>
        <ResumeDocument template={template} story={story} name={name} photoUrl={null} accent={accent} showPhoto={false} />
      </div>
      <div className="absolute inset-0 grid place-items-center bg-background/60">
        <div className="max-w-xs rounded-2xl border border-border bg-card p-5 text-center shadow-lg">
          <LockKeyhole className="mx-auto size-5 text-aqua-ink" />
          <p className="mt-2 text-sm font-semibold text-foreground">Modelo {t.name}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {t.tagline} Disponível no Vita e no Premium — seus dados já estão prontos para ele.
          </p>
        </div>
      </div>
    </div>
  );
}
