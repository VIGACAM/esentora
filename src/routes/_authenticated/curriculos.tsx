import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Download, FileText, LogOut, Plus, Printer, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { SpaceShell } from "@/components/ecosystem/shell";
import { getMemberSpace } from "@/lib/ecosystem.functions";
import { trajectorySchema, trajectoryText } from "@/lib/ecosystem";
import { RegionSwitch } from "@/components/esentora/header";
import { Logo } from "@/components/esentora/logo";
import { RegionProvider, useRegion } from "@/components/esentora/region";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { adaptResume } from "@/lib/resume-ai.functions";
import {
  ADAPTATIONS_PER_RESUME,
  canAdapt,
  canCreateResume,
  FREE_RESUMES_PER_MONTH,
  isPremiumActive,
  PREMIUM_PRICES,
} from "@/lib/resume-ai";

export const Route = createFileRoute("/_authenticated/curriculos")({
  head: () => ({
    meta: [
      { title: "Meus currículos — ESENTORA" },
      { name: "description", content: "Monte, adapte com IA e baixe seus currículos ESENTORA." },
      { property: "og:title", content: "Meus currículos — ESENTORA" },
      {
        property: "og:description",
        content: "Monte e adapte seus currículos sem inventar informações.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <RegionProvider>
      <ResumesPage />
    </RegionProvider>
  ),
});

type Resume = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};
type Adaptation = {
  id: string;
  resume_id: string;
  job_title: string;
  suggestions: string;
  created_at: string;
};

const fmtDate = (d: string) => new Date(d).toLocaleDateString("pt-BR");

function ResumesPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { fmt } = useRegion();
  const fetchSpace = useServerFn(getMemberSpace);
  const space = useQuery({ queryKey: ["member-space"], queryFn: () => fetchSpace() });
  const [selected, setSelected] = useState<string | null>(null);

  const sub = useQuery({
    queryKey: ["subscription"],
    queryFn: async () => (await supabase.from("subscriptions").select("*").maybeSingle()).data,
  });
  const resumes = useQuery({
    queryKey: ["resumes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data as Resume[];
    },
  });

  const premium = space.data?.premium ?? isPremiumActive(sub.data);
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const createdThisMonth = (resumes.data ?? []).filter(
    (r) => new Date(r.created_at) >= monthStart,
  ).length;
  const current = resumes.data?.find((r) => r.id === selected) ?? resumes.data?.[0] ?? null;

  const create = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .insert({ user_id: user.id, title: "Novo currículo" })
        .select()
        .single();
      if (error) throw new Error(error.message.replace(/^[A-Z_]+:\s*/, ""));
      return data as Resume;
    },
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ["resumes"] });
      setSelected(r.id);
    },
    onError: (e) => toast.error(e.message),
  });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  async function cancel() {
    if (!confirm("Cancelar a assinatura? O Premium continua ativo até o fim do período pago."))
      return;
    const { error } = await supabase.rpc("cancel_my_subscription");
    if (error) toast.error("Não foi possível cancelar.");
    else {
      toast.success("Assinatura cancelada. O Premium segue ativo até o fim do período pago.");
      qc.invalidateQueries({ queryKey: ["subscription"] });
    }
  }

  function subscribe(plan: "monthly" | "yearly") {
    // Ponto de integração do pagamento (ainda não disponível).
    toast.info(
      `Assinatura ${plan === "monthly" ? "mensal" : "anual"}: o pagamento online estará disponível em breve.`,
    );
  }

  return (
    <SpaceShell
      member={space.data ? { name: space.data.profile.name, photoUrl: space.data.photoUrl, unread: space.data.notifications.filter(n => !n.read_at).length, planLabel: premium ? "Membro Premium" : "Membro ESENTORA" } : undefined}
      title="Seus currículos simples."
      subtitle="Organize, revise e apresente apenas o que faz parte da sua história."
    >
      <div className="member-resume-workspace mx-auto grid max-w-6xl gap-8 py-4 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-6">
          <section className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-foreground">Seu plano</h2>
              <Badge variant={premium ? "default" : "secondary"}>
                {premium ? "Premium" : "Grátis"}
              </Badge>
            </div>
            {premium && sub.data ? (
              <div className="mt-3 space-y-3 text-sm text-muted-foreground">
                <p>
                  Currículos ilimitados e até {ADAPTATIONS_PER_RESUME} adaptações por currículo.
                </p>
                <p>
                  {sub.data.cancel_at_period_end ? "Cancelada — ativo até " : "Renova em "}
                  <strong className="text-foreground">
                    {fmtDate(sub.data.current_period_end)}
                  </strong>
                </p>
                {!sub.data.cancel_at_period_end && (
                  <Button variant="outline" size="sm" onClick={cancel}>
                    Cancelar assinatura
                  </Button>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-3 text-sm text-muted-foreground">
                <p>
                  {createdThisMonth} de {FREE_RESUMES_PER_MONTH} currículos usados este mês. Sem
                  adaptação para vagas.
                </p>
                <div className="rounded-xl bg-secondary p-3 text-foreground">
                  <p className="font-medium">Premium</p>
                  <p className="text-xs text-muted-foreground">
                    Currículos ilimitados + até {ADAPTATIONS_PER_RESUME} adaptações por currículo.
                    Cancele quando quiser.
                  </p>
                  <div className="mt-3 grid gap-2">
                    <Button size="sm" onClick={() => subscribe("monthly")}>
                      Assinar Premium · {fmt(PREMIUM_PRICES.monthly)}/mês
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => subscribe("yearly")}>
                      Assinar Premium · {fmt(PREMIUM_PRICES.yearly)}/ano
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold text-foreground">Meus currículos</h2>
              <Button
                size="sm"
                variant="outline"
                disabled={create.isPending || !canCreateResume(premium, createdThisMonth)}
                onClick={() => create.mutate()}
              >
                <Plus className="size-4" /> Criar
              </Button>
            </div>
            {!canCreateResume(premium, createdThisMonth) && (
              <p className="mb-2 text-xs text-muted-foreground">
                Limite do plano grátis atingido neste mês.
              </p>
            )}
            <ul className="space-y-1">
              {resumes.data?.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(r.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${current?.id === r.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60"}`}
                  >
                    <FileText className="size-4 shrink-0" />{" "}
                    <span className="truncate">{r.title}</span>
                  </button>
                </li>
              ))}
              {resumes.data?.length === 0 && (
                <li className="text-sm text-muted-foreground">Nenhum currículo ainda.</li>
              )}
            </ul>
          </section>
        </aside>

        {current ? (
          <ResumeEditor
            key={current.id}
            resume={current}
            premium={premium}
            trajectory={
              space.data
                ? trajectoryText(trajectorySchema.parse(space.data.profile.trajectory))
                : ""
            }
          />
        ) : (
          <div className="grid place-items-center rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
            Crie seu primeiro currículo para começar.
          </div>
        )}
      </div>
    </SpaceShell>
  );
}

function ResumeEditor({
  resume,
  premium,
  trajectory,
}: {
  resume: Resume;
  premium: boolean;
  trajectory: string;
}) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(resume.title);
  const [content, setContent] = useState(resume.content);
  const [jobTitle, setJobTitle] = useState("");
  const [job, setJob] = useState("");
  const adapt = useServerFn(adaptResume);
  const dirty = title !== resume.title || content !== resume.content;

  useEffect(() => {
    setTitle(resume.title);
    setContent(resume.content);
  }, [resume.title, resume.content]);

  const adaptations = useQuery({
    queryKey: ["adaptations", resume.id],
    queryFn: async () =>
      ((
        await supabase
          .from("resume_adaptations")
          .select("*")
          .eq("resume_id", resume.id)
          .order("created_at", { ascending: false })
      ).data ?? []) as Adaptation[],
  });

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("resumes")
        .update({ title, content, updated_at: new Date().toISOString() })
        .eq("id", resume.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Currículo salvo.");
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
    onError: () => toast.error("Não foi possível salvar."),
  });

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("resumes").delete().eq("id", resume.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["resumes"] }),
  });

  const generate = useMutation({
    mutationFn: async () => {
      if (dirty) await save.mutateAsync();
      const res = await adapt({ data: { resumeId: resume.id, jobTitle, job } });
      if (!res.ok) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Sugestões prontas. Revise antes de alterar seu currículo.");
      setJob("");
      setJobTitle("");
      qc.invalidateQueries({ queryKey: ["adaptations", resume.id] });
    },
    onError: (e) => toast.error(e.message),
  });

  function download() {
    const blob = new Blob([`${title}\n\n${content}`], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/[^\w\- ]+/g, "").trim() || "curriculo"}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function print() {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.title = title;
    const h = w.document.createElement("h1");
    h.textContent = title;
    const pre = w.document.createElement("div");
    pre.style.whiteSpace = "pre-wrap";
    pre.style.fontFamily = "Georgia, serif";
    pre.style.lineHeight = "1.5";
    pre.textContent = content;
    w.document.body.append(h, pre);
    w.print();
  }

  const used = adaptations.data?.length ?? 0;
  const allowed = canAdapt(premium, used);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-lg font-semibold"
          aria-label="Título do currículo"
        />
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={18}
          placeholder={
            "Escreva seu currículo: resumo, experiências (cargo, empresa, período, o que fez), formação, habilidades e idiomas."
          }
          aria-label="Conteúdo do currículo"
        />
        <div className="flex flex-wrap gap-2">
          {trajectory && (
            <Button
              variant="outline"
              onClick={() => {
                if (!content.trim() || confirm("Substituir o texto atual pela sua trajetória?"))
                  setContent(trajectory);
              }}
            >
              Usar minha trajetória
            </Button>
          )}
          <Button onClick={() => save.mutate()} disabled={!dirty || save.isPending}>
            Salvar
          </Button>
          <Button variant="outline" onClick={download}>
            <Download className="size-4" /> Baixar (.txt)
          </Button>
          <Button variant="outline" onClick={print}>
            <Printer className="size-4" /> Imprimir / PDF
          </Button>
          <Button
            variant="ghost"
            className="ml-auto text-destructive"
            onClick={() => confirm("Excluir este currículo?") && remove.mutate()}
          >
            <Trash2 className="size-4" /> Excluir
          </Button>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold text-foreground">
            <Sparkles className="size-4 text-primary" /> Adaptar para uma vaga
          </h2>
          <span className="text-xs text-muted-foreground">
            {premium
              ? `${used} de ${ADAPTATIONS_PER_RESUME} adaptações usadas`
              : "Exclusivo Premium"}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          A IA sugere ajustes usando apenas o que está no seu currículo — nada é inventado nem
          alterado automaticamente. Você revisa e decide.
        </p>
        {premium ? (
          allowed ? (
            <div className="mt-4 space-y-3">
              <div>
                <Label htmlFor="jt">Cargo da vaga</Label>
                <Input id="jt" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="jd">Descrição da vaga</Label>
                <Textarea id="jd" rows={6} value={job} onChange={(e) => setJob(e.target.value)} />
              </div>
              <Button
                onClick={() => generate.mutate()}
                disabled={generate.isPending || job.trim().length < 40}
              >
                {generate.isPending ? "Gerando sugestões…" : "Gerar sugestões"}
              </Button>
            </div>
          ) : (
            <p className="mt-4 text-sm text-foreground">
              Este currículo atingiu o limite de {ADAPTATIONS_PER_RESUME} adaptações.
            </p>
          )
        ) : (
          <p className="mt-4 text-sm text-foreground">
            Assine o Premium para adaptar seus currículos a até {ADAPTATIONS_PER_RESUME} vagas cada.
          </p>
        )}

        <div className="mt-6 space-y-4">
          {adaptations.data?.map((a) => (
            <article key={a.id} className="rounded-xl border border-border p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-medium text-foreground">
                  {a.job_title || "Vaga sem título"}{" "}
                  <span className="text-xs text-muted-foreground">· {fmtDate(a.created_at)}</span>
                </h3>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    navigator.clipboard
                      .writeText(a.suggestions)
                      .then(() => toast.success("Copiado."))
                  }
                >
                  <Copy className="size-4" /> Copiar
                </Button>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Sugestões para revisar — confirme cada ponto antes de editar seu currículo acima.
              </p>
              <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {a.suggestions}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
