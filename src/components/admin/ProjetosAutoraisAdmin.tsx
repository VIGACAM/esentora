import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Upload, X, Copy, Archive } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useProjetosAutorais } from "@/hooks/use-projetos-autorais";
import { PROJECT_BUCKET, validateProjectFile, projectSchema, type Project } from "@/lib/authorial-projects";
import type { z } from "zod";
import { manageProject } from "@/lib/authorial-projects.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ProjectOrbitCarousel } from "@/components/ui/project-orbit-carousel";
import {useAdminPermission} from "./central/permissions";

export function ProjetosAutoraisAdmin() {
  const writable=useAdminPermission("projects");
  const { rows, loading, error, reload } = useProjetosAutorais({ all: true });
  const manage = useServerFn(manageProject);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview,setPreview]=useState(false);
  const staged = useRef<string[]>([]);
  const videoInput = useRef<HTMLInputElement>(null), posterInput = useRef<HTMLInputElement>(null);
  const discard = async () => {
    if (staged.current.length) await supabase.storage.from(PROJECT_BUCKET).remove(staged.current);
    staged.current = []; setEditing(null);
  };
  const run = async (action: { action: "save"; project: z.infer<typeof projectSchema> } | { action: "delete"; id: string } | { action: "reorder"; ids: string[] }) => {
    if(!writable){toast.error("Sua permissão é somente de visualização.");return false;}
    setBusy(true);
    try { await manage({ data: action }); await reload(); toast.success("Projetos atualizados."); return true; }
    catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível atualizar."); return false; }
    finally { setBusy(false); }
  };
  const save = async () => {
    if (!editing) return;
    const { video, poster, created_at, updated_at, ...project } = editing;
    const validated=projectSchema.safeParse({ ...project, accent: project.accent, href: project.href?.trim() || null, video_url:project.video_url?.trim()||null });
    if (!validated.success) { toast.error(validated.error.issues[0]?.message??"Verifique os campos.");return; }
    if (await run({ action: "save", project: validated.data })) {
      const unused = staged.current.filter(p => p !== editing.video_path && p !== editing.poster_path);
      if (unused.length) await supabase.storage.from(PROJECT_BUCKET).remove(unused);
      staged.current = []; setEditing(null);
    }
  };
  const upload = async (file: File, kind: "video" | "poster") => {
    if (!editing) return;
    setUploading(true);
    try {
      validateProjectFile(file, kind);
      const extensions: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
      const path = `${kind}s/${editing.id}/${crypto.randomUUID()}.${extensions[file.type]}`;
      const result = await supabase.storage.from(PROJECT_BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (result.error) throw new Error("Não foi possível enviar o arquivo.");
      staged.current.push(path);
      const signed = await supabase.storage.from(PROJECT_BUCKET).createSignedUrl(path, 3600);
      setEditing(p => p ? { ...p, [`${kind}_path`]: path, [kind]: signed.data?.signedUrl ?? "" } : p);
      toast.success("Arquivo enviado. Salve para publicar.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Erro no envio."); }
    finally { setUploading(false); }
  };
  const move = (i: number, dir: number) => {
    const ids = rows.map(p => p.id);
    const a = ids[i], b = ids[i + dir]; if (!a || !b) return;
    ids[i] = b; ids[i + dir] = a; void run({ action: "reorder", ids });
  };
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-4"><h2 className="font-display text-3xl">Projetos autorais</h2><Button disabled={busy||!writable} onClick={() => {
      staged.current = []; setEditing({ id: crypto.randomUUID(), title: "", subtitle: "", category: "", meta: null, description: "", tags: [], href: null, accent: "aqua", video_path: null, poster_path: null, video: "", poster: "", sort_order: rows.length ? Math.max(...rows.map(p => p.sort_order)) + 1 : 0, published: false, created_at: "", updated_at: "",year:"",creator:"",alt_text:"",video_url:null,archived:false });
    }}><Plus />Adicionar projeto</Button></div>
    {loading && <p>Carregando…</p>}{error && <div className="text-destructive">Não foi possível carregar os projetos. <Button variant="outline" onClick={() => reload()}>Tentar novamente</Button></div>}
    {!loading && !rows.length && <p className="text-muted-foreground">Nenhum projeto publicado. O site mantém os nomes e propostas de referência.</p>}
    <ul className="divide-y divide-border">{rows.map((p, i) => <li key={p.id} className="flex flex-wrap items-center gap-2 py-4">
      {p.poster&&<img src={p.poster} alt={p.alt_text||p.title} className="h-14 w-24 rounded-md object-cover"/>}
      <div className="min-w-0 flex-1"><p className="break-words font-semibold">{p.title} {p.subtitle}</p><p className="text-xs text-muted-foreground">{p.video_path || p.video_url ? "Vídeo cadastrado" : "Sem vídeo"} · {p.archived?"Arquivado":p.published ? "Publicado" : "Rascunho"}</p></div>
      <Switch checked={p.published} disabled={busy||!writable||p.archived} aria-label={`Publicar ${p.title}`} onCheckedChange={async published => {
        const { video, poster, created_at, updated_at, ...project } = p;
        await run({ action: "save", project: { ...project, accent: project.accent as "aqua" | "sage" | "peach", published } });
      }} />
      <Button variant="ghost" size="icon" title="Subir" aria-label={`Subir ${p.title}`} disabled={busy || !writable || i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
      <Button variant="ghost" size="icon" title="Descer" aria-label={`Descer ${p.title}`} disabled={busy || !writable || i === rows.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
      <Button variant="ghost" size="icon" title="Editar" aria-label={`Editar ${p.title}`} onClick={() => { staged.current = []; setEditing(p); }}><Pencil /></Button>
      <Button variant="ghost" size="icon" title="Duplicar" aria-label={`Duplicar ${p.title}`} onClick={()=>{staged.current=[];setEditing({...p,id:crypto.randomUUID(),title:`${p.title} — cópia`,published:false,archived:false,video_path:null,poster_path:null,video:p.video_url||"",poster:"",sort_order:Math.max(...rows.map(p=>p.sort_order))+1});}}><Copy/></Button>
      <Button variant="ghost" size="icon" title={p.archived?"Restaurar":"Arquivar"} aria-label={`${p.archived?"Restaurar":"Arquivar"} ${p.title}`} onClick={async()=>{const {video,poster,created_at,updated_at,...project}=p;await run({action:"save",project:{...project,accent:project.accent as "aqua",published:false,archived:!p.archived}});}}><Archive/></Button>
      <Button variant="ghost" size="icon" title="Excluir" aria-label={`Excluir ${p.title}`} onClick={() => setDeleting(p)}><Trash2 /></Button>
    </li>)}</ul>
    <Dialog open={!!editing} onOpenChange={o => { if (!o && !busy && !uploading) void discard(); }}><DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl" onEscapeKeyDown={e => { if (busy || uploading) e.preventDefault(); }} onPointerDownOutside={e => { if (busy || uploading) e.preventDefault(); }}>
      <DialogHeader><DialogTitle>Editar projeto autoral</DialogTitle></DialogHeader>
      {editing && <div className="space-y-5">
        {(["video", "poster"] as const).map(kind => <div key={kind} className="space-y-2">
          <Label>{kind === "video" ? "Vídeo · MP4/WebM · até 50 MB" : "Capa · JPG/PNG/WebP · até 5 MB"}</Label>
          {kind === "video" && editing.video && <video src={editing.video} poster={editing.poster || undefined} controls muted playsInline className="aspect-video w-full rounded-lg bg-muted object-contain" />}
          {kind === "poster" && editing.poster && <img src={editing.poster} alt="Capa do projeto" className="h-32 rounded-lg object-contain" />}
          <div className="flex gap-2"><Button variant="outline" disabled={uploading || busy} onClick={() => (kind === "video" ? videoInput : posterInput).current?.click()}><Upload />{uploading ? "Enviando…" : `Escolher ${kind === "video" ? "vídeo" : "capa"}`}</Button>
            {editing[`${kind}_path`] && <Button variant="ghost" size="icon" title="Remover arquivo" aria-label={`Remover ${kind === "video" ? "vídeo" : "capa"}`} disabled={busy || uploading} onClick={() => setEditing({ ...editing, [`${kind}_path`]: null, [kind]: "" })}><X /></Button>}</div>
          <input ref={kind === "video" ? videoInput : posterInput} type="file" className="sr-only" aria-label={kind === "video" ? "Arquivo de vídeo" : "Arquivo de capa"} accept={kind === "video" ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp"} onChange={e => { const f = e.target.files?.[0]; if (f) void upload(f, kind); e.target.value = ""; }} />
        </div>)}
        <div className="grid gap-4 sm:grid-cols-2">{([ ["title", "Nome"], ["subtitle", "Subtítulo"], ["category", "Categoria"], ["year", "Ano"], ["creator", "Responsável"], ["alt_text", "Texto alternativo da capa"], ["meta", "Participação"], ["href", "Link (https://)"], ["video_url", "URL direta de vídeo MP4/WebM"] ] as const).map(([key, label]) => <div key={key}><Label htmlFor={`project-${key}`}>{label}</Label><Input id={`project-${key}`} value={editing[key] ?? ""} onChange={e => setEditing({ ...editing, [key]: e.target.value, ...(key==="video_url"?{video:e.target.value}:{}) })} /></div>)}</div>
        <div><Label htmlFor="project-description">Descrição</Label><Textarea id="project-description" rows={4} value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
        <div><Label htmlFor="project-tags">Detalhes (separados por vírgula)</Label><Input id="project-tags" value={editing.tags.join(",")} onChange={e => setEditing({ ...editing, tags: e.target.value.split(",") })} /></div>
        <fieldset><legend className="mb-2 text-sm">Cor de destaque</legend><div className="flex gap-3">{["aqua", "sage", "peach"].map(color => <Button key={color} variant="outline" size="icon" className="project-color-swatch" data-accent={color} aria-label={`Cor ${color === "aqua" ? "verde-água" : color === "sage" ? "sálvia" : "pêssego"}`} aria-pressed={editing.accent === color} onClick={() => setEditing({ ...editing, accent: color })} />)}</div></fieldset>
        <div className="flex items-center gap-3"><Switch checked={editing.published} onCheckedChange={published => setEditing({ ...editing, published })} aria-label="Publicado no site" /><Label>Publicado no site</Label></div>
      </div>}
      <DialogFooter><Button variant="outline" disabled={busy || uploading} onClick={() => discard()}>Cancelar</Button><Button variant="outline" onClick={()=>setPreview(true)}>Prévia orbital</Button><Button disabled={busy || uploading} onClick={save}>{busy ? "Salvando…" : "Salvar projeto"}</Button></DialogFooter>
    </DialogContent></Dialog>
    <Dialog open={preview} onOpenChange={setPreview}><DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-5xl"><DialogHeader><DialogTitle>Prévia do projeto · não publicado</DialogTitle></DialogHeader>{editing&&<ProjectOrbitCarousel projects={[editing]}/>}</DialogContent></Dialog>
    <Dialog open={!!deleting} onOpenChange={o => { if (!o && !busy) setDeleting(null); }}><DialogContent><DialogHeader><DialogTitle>Excluir {deleting?.title}?</DialogTitle></DialogHeader><p>O projeto e seus arquivos serão removidos. Esta ação não pode ser desfeita.</p><DialogFooter><Button variant="outline" disabled={busy} onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="destructive" disabled={busy} onClick={async () => { if (deleting && await run({ action: "delete", id: deleting.id })) setDeleting(null); }}>Excluir projeto</Button></DialogFooter></DialogContent></Dialog>
  </section>;
}