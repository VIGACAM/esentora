import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, ExternalLink, FileText, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ResumeStudio } from "./studio";
import { decodeResume } from "@/lib/trajetoria/resume-content";
import { TEMPLATE_IDS } from "@/lib/trajetoria/plans";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { TEMPLATES } from "@/lib/trajetoria/plans";

const STATUSES = [
  "interesse",
  "candidatura enviada",
  "processo em andamento",
  "entrevista",
  "aprovado",
  "encerrado",
  "arquivado",
] as const;

type Version = {
  id: string;
  title: string;
  model: string | null;
  job_title: string | null;
  score: number | null;
  created_at: string;
  updated_at: string;
  content: string;
  data: unknown;
};

type Application = {
  id: string;
  company: string;
  role: string;
  link: string;
  status: string;
  resume_id: string | null;
  notes: string;
  created_at: string;
  next_action_at: string | null;
  next_action: string;
};

const fmtDate = (d: string) => new Date(d).toLocaleDateString("pt-BR");

/** Saved resume versions generated from the studio. */
export function VersionsPanel({ name = "", photoUrl = null }: { name?: string; photoUrl?: string | null }) {
  const [selected, setSelected] = useState<string | null>(null);
  const qc = useQueryClient();
  const versions = useQuery({
    queryKey: ["resume-versions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("id, title, model, job_title, score, created_at, updated_at, content, data")
        .not("model", "is", null)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data as Version[];
    },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("resumes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["resume-versions"] });
      toast.success("Versão excluída.");
    },
  });

  return (
    <section className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Cada versão guarda o modelo, a vaga de referência e a pontuação do momento em que foi salva.
        Alterar uma versão nunca modifica sua trajetória principal.
      </p>
      {versions.isPending && <p className="atelier-caption">Reunindo suas versões…</p>}
      {versions.error && <p className="text-sm text-destructive">Não foi possível abrir o histórico. <Button variant="ghost" onClick={() => versions.refetch()}>Tentar novamente</Button></p>}
      {!versions.isPending && !versions.error && !versions.data?.length && (
        <div className="grid place-items-center atelier-panel p-12 text-center text-sm text-muted-foreground">
          Nenhuma versão salva ainda. Gere uma no estúdio de currículos.
        </div>
      )}
      <div>
        {versions.data?.map((v) => (
          <article key={v.id} className="resume-version-row">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-foreground">{v.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Modelo {TEMPLATES.find((t) => v.model?.startsWith(t.id))?.name ?? v.model}
                  {v.job_title ? ` · ${v.job_title}` : ""}
                </p>
              </div>
              {v.score != null && (
                <span className="shrink-0 rounded-full bg-aqua/15 px-2.5 py-1 text-xs font-semibold text-aqua-ink">
                  {v.score}/100
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Criada em {fmtDate(v.created_at)} · atualizada em {fmtDate(v.updated_at)}
            </p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setSelected(selected === v.id ? null : v.id)}>{selected === v.id ? "Fechar versão" : "Abrir versão"}</Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => confirm("Excluir esta versão?") && remove.mutate(v.id)}
              >
                <Trash2 className="size-3.5" /> Excluir
              </Button>
            </div>
            {selected === v.id && <ResumeStudio story={decodeResume(v.content, v.data).story} name={decodeResume(v.content, v.data).name || name} photoUrl={photoUrl} pro initialTemplate={TEMPLATE_IDS.find(t => v.model?.startsWith(t)) ?? "essencial"} initialAts={!!v.model?.endsWith("-ats")} allowSave={false} />}
          </article>
        ))}
      </div>
    </section>
  );
}

/** Job applications tracker connected to resume versions. */
export function ApplicationsPanel() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ company: "", role: "", link: "", notes: "", next_action_at: "", next_action: "" });
  const [mode, setMode] = useState<"processos" | "agenda">("processos");
  const [statusFilter, setStatusFilter] = useState("");

  const applications = useQuery({
    queryKey: ["job-applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("job_applications")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data as Application[];
    },
  });
  const versions = useQuery({
    queryKey: ["resume-version-options"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("id, title")
        .not("model", "is", null)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as { id: string; title: string }[];
    },
  });

  const add = useMutation({
    mutationFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Entre novamente para registrar a candidatura.");
      const { error } = await supabase.from("job_applications").insert({
        user_id: auth.user.id,
        company: form.company.trim(),
        role: form.role.trim(),
        link: form.link.trim(),
        notes: form.notes.trim(),
        next_action_at: form.next_action_at || null,
        next_action: form.next_action.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["job-applications"] });
      setForm({ company: "", role: "", link: "", notes: "", next_action_at: "", next_action: "" });
      setOpen(false);
      toast.success("Candidatura registrada.");
    },
    onError: () => toast.error("Não foi possível registrar."),
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("job_applications")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["job-applications"] }),
  });

  const setResume = useMutation({
    mutationFn: async ({ id, resumeId }: { id: string; resumeId: string | null }) => {
      const { error } = await supabase
        .from("job_applications")
        .update({ resume_id: resumeId, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["job-applications"] }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("job_applications").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["job-applications"] }),
  });

  const scheduled = (applications.data ?? []).filter(a => a.next_action_at).sort((a,b) => (a.next_action_at ?? "").localeCompare(b.next_action_at ?? ""));
  const visible = (mode === "agenda" ? scheduled : applications.data ?? []).filter(a => !statusFilter || a.status === statusFilter);
  const setSchedule = useMutation({
    mutationFn: async ({ id, date, action }: { id: string; date: string; action: string }) => {
      const { error } = await supabase.from("job_applications").update({ next_action_at: date || null, next_action: action.trim(), updated_at: new Date().toISOString() }).eq("id",id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["job-applications"] }); toast.success("Próximo passo salvo."); },
    onError: () => toast.error("Não foi possível salvar o próximo passo."),
  });
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Registre oportunidades, acompanhe cada etapa e lembre qual currículo você usou.
        </p>
        <Button size="sm" onClick={() => setOpen((v) => !v)}>
          <Plus className="size-4" /> Registrar
        </Button>
      </div>

      <div className="application-controls">
        <Button variant={mode === "processos" ? "secondary" : "ghost"} onClick={() => setMode("processos")} aria-pressed={mode === "processos"}>Ver processos</Button>
        <Button variant={mode === "agenda" ? "secondary" : "ghost"} onClick={() => setMode("agenda")} aria-pressed={mode === "agenda"}>Ver cronograma</Button>
        <select aria-label="Filtrar candidaturas por situação" className="rounded-md border border-input bg-background px-3 text-xs" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="">Todas as etapas</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
      </div>
      {applications.isPending && <p className="atelier-caption">Reunindo suas candidaturas…</p>}
      {applications.error && <p className="text-sm text-destructive">Não foi possível abrir as candidaturas. <Button variant="ghost" onClick={() => applications.refetch()}>Tentar novamente</Button></p>}
      {open && (
        <div className="atelier-panel space-y-3 swap-in">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="app-company">Empresa</Label>
              <Input id="app-company" className="mt-1" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="app-role">Cargo</Label>
              <Input id="app-role" className="mt-1" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="app-link">Link da vaga</Label>
            <Input id="app-link" className="mt-1" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="app-notes">Observações</Label>
            <Textarea id="app-notes" rows={2} className="mt-1" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><Label htmlFor="app-next-date">Data do próximo passo</Label><Input id="app-next-date" type="date" value={form.next_action_at} onChange={e => setForm({ ...form, next_action_at: e.target.value })} /></div>
            <div><Label htmlFor="app-next-action">Próximo passo</Label><Input id="app-next-action" value={form.next_action} onChange={e => setForm({ ...form, next_action: e.target.value })} placeholder="Ex.: revisar currículo ou acompanhar retorno" /></div>
          </div>
          <Button disabled={!form.company.trim() || !form.role.trim() || add.isPending} onClick={() => add.mutate()}>
            Salvar candidatura
          </Button>
        </div>
      )}

      {!applications.isPending && !applications.error && !visible.length && !open && (
        <div className="grid place-items-center atelier-panel p-12 text-center text-sm text-muted-foreground">
          {mode === "agenda" ? "Nenhum próximo passo agendado. Abra um processo e registre uma data." : "Nenhuma candidatura nesta seleção."}
        </div>
      )}

      <div className="application-stream">
        {visible.map((a) => (
          <article key={a.id} className="application-record">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <BriefcaseBusiness className="size-4 shrink-0 text-aqua-ink" />
                  {a.role} <span className="font-normal text-muted-foreground">· {a.company}</span>
                </h3>
                <p className="mt-1 text-[11px] text-muted-foreground">Registrada em {fmtDate(a.created_at)}</p>
                {a.next_action_at && <p className="mt-2 text-xs text-aqua-ink">{new Date(`${a.next_action_at}T12:00:00`).toLocaleDateString("pt-BR")} · {a.next_action || "Próximo passo"}</p>}
              </div>
              <div className="flex items-center gap-2">
                {a.link && (
                  <Button size="icon" variant="ghost" asChild aria-label="Abrir vaga">
                    <a href={a.link} target="_blank" rel="noreferrer">
                      <ExternalLink className="size-4" />
                    </a>
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground hover:text-destructive"
                  aria-label="Excluir candidatura"
                  onClick={() => confirm("Excluir esta candidatura?") && remove.mutate(a.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <select
                className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                value={a.status}
                onChange={(e) => setStatus.mutate({ id: a.id, status: e.target.value })}
                aria-label="Situação do processo"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                className="h-8 max-w-56 rounded-md border border-input bg-background px-2 text-xs"
                value={a.resume_id ?? ""}
                onChange={(e) => setResume.mutate({ id: a.id, resumeId: e.target.value || null })}
                aria-label="Currículo utilizado"
              >
                <option value="">Currículo utilizado…</option>
                {versions.data?.map((v) => (
                  <option key={v.id} value={v.id}>{v.title}</option>
                ))}
              </select>
              {a.resume_id && <FileText className="size-3.5 text-aqua-ink" />}
            </div>
            {a.notes && <p className="mt-2 text-xs text-muted-foreground">{a.notes}</p>}
            <details className="mt-4 text-xs"><summary className="cursor-pointer text-aqua-ink">Organizar próximo passo</summary><form key={`${a.next_action_at}-${a.next_action}`} className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); setSchedule.mutate({ id: a.id, date: String(f.get("date") ?? ""), action: String(f.get("action") ?? "") }); }}><label>Data<Input name="date" type="date" defaultValue={a.next_action_at ?? ""} /></label><label>Ação<Input name="action" maxLength={300} defaultValue={a.next_action} /></label><Button type="submit" variant="outline" disabled={setSchedule.isPending}>Salvar próximo passo</Button></form></details>
          </article>
        ))}
      </div>
    </section>
  );
}
