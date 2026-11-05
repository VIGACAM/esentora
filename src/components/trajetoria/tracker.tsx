import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, ExternalLink, FileText, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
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
};

const fmtDate = (d: string) => new Date(d).toLocaleDateString("pt-BR");

/** Saved resume versions generated from the studio. */
export function VersionsPanel() {
  const qc = useQueryClient();
  const versions = useQuery({
    queryKey: ["resume-versions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("id, title, model, job_title, score, created_at, updated_at")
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
      {!versions.data?.length && (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          Nenhuma versão salva ainda. Gere uma no estúdio de currículos.
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {versions.data?.map((v) => (
          <article key={v.id} className="rounded-2xl border border-border bg-card p-5">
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
              <Button
                size="sm"
                variant="ghost"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => confirm("Excluir esta versão?") && remove.mutate(v.id)}
              >
                <Trash2 className="size-3.5" /> Excluir
              </Button>
            </div>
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
  const [form, setForm] = useState({ company: "", role: "", link: "", notes: "" });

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
    queryKey: ["resume-versions"],
    queryFn: async () => {
      const { data } = await supabase
        .from("resumes")
        .select("id, title")
        .not("model", "is", null)
        .order("updated_at", { ascending: false });
      return (data ?? []) as { id: string; title: string }[];
    },
  });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("job_applications").insert({
        user_id: (await supabase.auth.getUser()).data.user!.id,
        company: form.company.trim(),
        role: form.role.trim(),
        link: form.link.trim(),
        notes: form.notes.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["job-applications"] });
      setForm({ company: "", role: "", link: "", notes: "" });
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

      {open && (
        <div className="space-y-3 rounded-2xl border border-border bg-card p-5 swap-in">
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
          <Button disabled={!form.company.trim() || !form.role.trim() || add.isPending} onClick={() => add.mutate()}>
            Salvar candidatura
          </Button>
        </div>
      )}

      {!applications.data?.length && !open && (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          Nenhuma candidatura registrada ainda.
        </div>
      )}

      <div className="space-y-3">
        {applications.data?.map((a) => (
          <article key={a.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <BriefcaseBusiness className="size-4 shrink-0 text-aqua-ink" />
                  {a.role} <span className="font-normal text-muted-foreground">· {a.company}</span>
                </h3>
                <p className="mt-1 text-[11px] text-muted-foreground">Registrada em {fmtDate(a.created_at)}</p>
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
          </article>
        ))}
      </div>
    </section>
  );
}
