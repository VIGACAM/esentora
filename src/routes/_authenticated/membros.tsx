import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  Download,
  FileText,
  FolderOpen,
  Globe,
  LifeBuoy,
  LockKeyhole,
  Plus,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { SpaceShell, type SpaceTab } from "@/components/ecosystem/shell";
import { GlassPanel, QuietState } from "@/components/ecosystem/workbench";
import { MemberOverview } from "@/components/ecosystem/member-overview";
import { LiquidGlassLogoReveal } from "@/components/ui/liquid-glass-logo-reveal";
import { TrajetoriaPage } from "@/components/trajetoria/trajetoria-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { RegionProvider, useRegion } from "@/components/esentora/region";
import { PRODUCTS, CARE } from "@/components/esentora/content";
import {
  getMemberSpace,
  saveMemberProfile,
  saveMaterial,
  createSupportTicket,
  getTicketMessages,
  replyTicket,
  readNotification,
  saveMemberPhoto,
  getSupportOptions,
} from "@/lib/ecosystem.functions";
import {
  activeGrant,
  completion,
  trajectorySchema,
  trajectoryText,
  professionalStatuses,
  goals,
} from "@/lib/ecosystem";
import { supabase } from "@/integrations/supabase/client";
import { PREMIUM_PRICES } from "@/lib/resume-ai";
import horizon from "@/assets/final-horizon.jpg";
export const Route = createFileRoute("/_authenticated/membros")({
  validateSearch: (search: Record<string, unknown>): { tab?: SpaceTab } => {
    const tabs: SpaceTab[] = ["overview", "trajectory", "products", "support", "notifications", "settings"];
    const tab = tabs.find(t => t === search["tab"]);
    return tab ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: "Meu espaço — ESENTORA" },
      {
        name: "description",
        content: "Organize sua trajetória, materiais e soluções no seu espaço ESENTORA.",
      },
      { property: "og:title", content: "Meu espaço — ESENTORA" },
      {
        property: "og:description",
        content: "Sua história, suas experiências, seu próximo capítulo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <RegionProvider>
      <MemberPage />
    </RegionProvider>
  ),
});
function MemberPage() {
  const fetch = useServerFn(getMemberSpace);
  const query = useQuery({ queryKey: ["member-space"], queryFn: () => fetch() });
  const { tab: selectedTab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab = selectedTab ?? "overview";
  const setTab = (next: SpaceTab) => navigate({ search: { tab: next } });
  if (query.isPending)
    return (
      <SpaceShell title="Seu espaço está chegando">
        <LiquidGlassLogoReveal />
      </SpaceShell>
    );
  if (query.error || !query.data)
    return (
      <SpaceShell title="Não foi possível abrir seu espaço">
        <p className="text-muted-foreground">{query.error?.message}</p>
        <Button className="mt-5" onClick={() => query.refetch()}>
          Tentar novamente
        </Button>
      </SpaceShell>
    );
  const profile = query.data.profile;
  if (!profile.onboarding_complete)
    return (
      <SpaceShell
        title="Vamos conhecer sua trajetória."
        subtitle="Um novo capítulo começa com você."
      >
        <Onboarding profile={profile} />
      </SpaceShell>
    );
  const titles: Record<SpaceTab, string> = {
    overview: `Olá, ${profile.name.split(" ")[0] || "bem-vindo"}.`,
    trajectory: "Minha trajetória.",
    products: "Uma história. Muitas formas.",
    support: "Estamos por perto.",
    notifications: "O que há de novo.",
    settings: "Seu espaço, do seu jeito.",
  };
  return (
    <SpaceShell
      tab={tab}
      onTab={setTab}
      hideHeading={tab === "overview"}
      member={{
        name: profile.name,
        photoUrl: query.data.photoUrl,
        unread: query.data.notifications.filter((n) => !n.read_at).length,
        planLabel: query.data.premium ? "Membro Premium" : "Membro ESENTORA",
      }}
      title={titles[tab]}
      subtitle={
        tab === "overview"
          ? "Sua trajetória, suas experiências e seu próximo capítulo. Tudo no seu espaço."
          : undefined
      }
    >
      {tab === "overview" && <MemberOverview data={query.data} onTab={setTab} />}
      {tab === "trajectory" && (
        <TrajetoriaPage
          profile={profile}
          premium={query.data.premium}
          grants={query.data.grants}
          photoUrl={query.data.photoUrl}
        />
      )}{" "}
      {tab === "products" && <ProductsPanel data={query.data} />}{" "}
      {tab === "support" && <SupportPanel tickets={query.data.tickets} />}{" "}
      {tab === "notifications" && <Notifications rows={query.data.notifications} />}{" "}
      {tab === "settings" && <SettingsPanel profile={profile} photoUrl={query.data.photoUrl} />}
    </SpaceShell>
  );
}
type Space = Awaited<ReturnType<typeof getMemberSpace>>;
type Profile = Space["profile"];
function useSaveProfile() {
  const fn = useServerFn(saveMemberProfile);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["member-space"] });
      toast.success("Suas informações foram salvas.");
    },
    onError: (e) => toast.error(e.message),
  });
}
function Onboarding({ profile }: { profile: Profile }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.name);
  const [area, setArea] = useState(profile.professional_area);
  const [status, setStatus] = useState(profile.professional_status);
  const [goal, setGoal] = useState(profile.goal);
  const save = useSaveProfile();
  const headings = [
    "Como podemos chamar você?",
    "Em que momento você está?",
    "O que você quer construir?",
  ];
  return (
    <section className="max-w-3xl">
      <div className="mb-10 flex items-center gap-4">
        <span className="text-xs text-muted-foreground">{step + 1} de 3</span>
        <Progress value={((step + 1) / 3) * 100} className="h-1.5 max-w-64" />
      </div>
      <h2 className="mb-6 font-display text-3xl">{headings[step]}</h2>
      {step === 0 ? (
        <div className="max-w-lg space-y-5">
          <div>
            <Label htmlFor="member-name">Seu nome</Label>
            <Input
              id="member-name"
              className="mt-2 h-12"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="member-area">Área de atuação</Label>
            <Input
              id="member-area"
              className="mt-2 h-12"
              placeholder="Sua área ou interesse profissional"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {(step === 1 ? professionalStatuses : goals).map((option) => (
            <Button
              key={option}
              variant="outline"
              className={`h-auto min-h-20 justify-between whitespace-normal p-5 text-left ${option === (step === 1 ? status : goal) ? "border-aqua bg-secondary" : ""}`}
              onClick={() => (step === 1 ? setStatus(option) : setGoal(option))}
            >
              {option}
              {option === (step === 1 ? status : goal) && (
                <Check className="shrink-0 text-aqua-ink" />
              )}
            </Button>
          ))}
        </div>
      )}
      <div className="mt-10 flex gap-3">
        {step > 0 && (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
            Voltar
          </Button>
        )}
        <Button
          variant="brand"
          size="xl"
          disabled={
            save.isPending ||
            (step === 0 ? name.trim().length < 2 || !area.trim() : step === 1 ? !status : !goal)
          }
          onClick={() =>
            step < 2
              ? setStep((s) => s + 1)
              : save.mutate({
                  data: {
                    name,
                    professional_area: area,
                    professional_status: status,
                    goal,
                    onboarding_complete: true,
                    trajectory: trajectorySchema.parse(profile.trajectory),
                  },
                })
          }
        >
          {save.isPending
            ? "Preparando seu espaço…"
            : step === 2
              ? "Entrar no meu espaço"
              : "Continuar"}
          <ArrowRight />
        </Button>
      </div>
    </section>
  );
}
function downloadText(body: string, name: string) {
  const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
function ProductsPanel({ data }: { data: Space }) {
  const { fmt } = useRegion();
  const [selected, setSelected] = useState<string | null>(null);
  const all = [...PRODUCTS, CARE];
  const enabled = (id: string) => data.grants.some((g) => g.product === id && activeGrant(g));
  return (
    <>
      <section className="member-plan-band mb-8 flex flex-wrap items-center justify-between gap-5 border-b border-border pb-7">
        <div>
          <h2 className="font-display text-2xl">
            {data.premium ? "Currículos Premium" : "Currículos simples · Grátis"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.premium
              ? "Currículos ilimitados e até 5 adaptações por currículo."
              : "Dois currículos simples por mês. O Vita é uma entrega profissional separada."}
          </p>
        </div>
        <Button asChild>
          <Link to="/curriculos">
            Abrir meus currículos
            <ArrowRight />
          </Link>
        </Button>
      </section>
      <div className="member-product-catalog grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {all.map((p) => {
          const id = "id" in p ? p.id : "care";
          return (
            <article key={id} className="member-product-item flex flex-col rounded-lg border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl">{p.name}</h2>
                {enabled(id) ? (
                  <Check className="text-aqua-ink" />
                ) : (
                  <LockKeyhole className="size-4 text-muted-foreground" />
                )}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{p.short}</p>
              <p className="mt-4 text-sm">
                {fmt(p.price)}
                {id === "care" ? "/mês" : " · por projeto"}
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                {enabled(id)
                  ? "Acesso habilitado · organização de material em rascunho"
                  : "Contratação ainda não disponível online"}
              </p>
              <Button
                variant={enabled(id) ? "default" : "outline"}
                className="mt-6"
                onClick={() => setSelected(id)}
              >
                {enabled(id) ? "Organizar material" : "Conhecer solução"}
                <ArrowRight />
              </Button>
            </article>
          );
        })}
      </div>
      {selected && (
        <div className="mt-8 border-t border-border pt-8">
          <div className="mb-4 flex justify-between">
            <h2 className="font-display text-3xl">
              {all.find((p) => ("id" in p ? p.id : "care") === selected)?.name}
            </h2>
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Fechar
            </Button>
          </div>
          {enabled(selected) ? (
            <MaterialEditor key={selected} product={selected} data={data} />
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {all.find((p) => ("id" in p ? p.id : "care") === selected)?.result}
              </p>
              <Button asChild variant="outline" className="mt-4">
                <Link to="/">
                  Ver demonstrações no site
                  <ArrowRight />
                </Link>
              </Button>
              <p className="mt-4 text-xs text-muted-foreground">
                Demonstrações não são ferramentas concluídas. A contratação e o pagamento ainda
                estão em preparação.
              </p>
            </>
          )}
        </div>
      )}
      <section className="mt-10 border-t border-border pt-8">
        <h2 className="font-display text-2xl">Premium para currículos</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {fmt(PREMIUM_PRICES.monthly)}/mês ou {fmt(PREMIUM_PRICES.yearly)}/ano. Não inclui
          automaticamente outros produtos.
        </p>
        <Button
          className="mt-5"
          onClick={() =>
            toast.info("O pagamento online ainda está em preparação. Nenhum acesso foi ativado.")
          }
        >
          Assinar Premium
        </Button>
      </section>
    </>
  );
}
function MaterialEditor({ product, data }: { product: string; data: Space }) {
  const existing = data.materials.find((m) => m.product === product);
  const raw = existing?.content;
  const [title, setTitle] = useState(existing?.title ?? "Meu material");
  const [body, setBody] = useState(
    raw && typeof raw === "object" && !Array.isArray(raw) && typeof raw["body"] === "string"
      ? raw["body"]
      : "",
  );
  const fn = useServerFn(saveMaterial);
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["member-space"] });
      toast.success("Rascunho salvo.");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div key={product} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Rascunho privado. Publicação, página pública e entrega final ainda não estão disponíveis
        neste editor.
      </p>
      <Input
        aria-label="Título do material"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <Textarea
        rows={12}
        aria-label="Conteúdo do material"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => setBody(trajectoryText(trajectorySchema.parse(data.profile.trajectory)))}
        >
          Usar minha trajetória
        </Button>
        <Button
          disabled={save.isPending}
          onClick={() =>
            save.mutate({ data: { id: existing?.id, product: product as "vita", title, body } })
          }
        >
          <Save />
          Salvar rascunho
        </Button>
        <Button variant="outline" onClick={() => downloadText(body, "meu-material.txt")}>
          <Download />
          Exportar
        </Button>
      </div>
    </div>
  );
}
function SupportPanel({ tickets }: { tickets: Space["tickets"] }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("geral");
  const optionsFn=useServerFn(getSupportOptions);
  const options=useQuery({queryKey:["support-options"],queryFn:()=>optionsFn()});
  const categoryValues=options.data&&typeof options.data==="object"&&!Array.isArray(options.data)&&Array.isArray(options.data["categories"])?options.data["categories"].filter((v):v is string=>typeof v==="string"):["geral","conta","produto","assinatura"];
  const [selected, setSelected] = useState<string | null>(null);
  const fn = useServerFn(createSupportTicket);
  const qc = useQueryClient();
  const create = useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["member-space"] });
      setSubject("");
      setBody("");
      toast.success("Solicitação recebida.");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div className="atelier-support-layout">
      <GlassPanel title="Como podemos ajudar?" eyebrow="Atendimento ESENTORA" className="atelier-support-compose">
        <p className="atelier-caption mb-6">Uma conversa privada com nossa equipe. Escolha o assunto e conte o que precisa.</p>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate({ data: { subject, body, category } });
          }}
        >
          <div>
            <Label htmlFor="support-subject">Assunto</Label>
            <Input
              id="support-subject"
              required
              minLength={4}
              maxLength={160}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="support-category">Categoria</Label>
            <select
              id="support-category"
              className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3"
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
            >
              {categoryValues.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="support-body">Mensagem</Label>
            <Textarea
              id="support-body"
              rows={6}
              required
              minLength={10}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <Button disabled={create.isPending}>
            <Plus />
            {create.isPending ? "Enviando…" : "Abrir solicitação"}
          </Button>
        </form>
      </GlassPanel>
      <GlassPanel title="Suas conversas" eyebrow="Acompanhar atendimento" className="atelier-support-inbox">
        {!tickets.length && <QuietState title="Estamos por perto.">Suas solicitações e respostas aparecerão aqui.</QuietState>}
        {tickets.map((t) => (
          <Button
            key={t.id}
            variant="ghost"
            className={`atelier-ticket ${selected === t.id ? "is-active" : ""}`}
            onClick={() => setSelected(t.id)}
          >
            <span>
              {t.subject}
              <small className="mt-1 block text-muted-foreground">{t.status}</small>
            </span>
            <ArrowRight />
          </Button>
        ))}
        {selected && <TicketConversation key={selected} id={selected} />}
      </GlassPanel>
    </div>
  );
}
function TicketConversation({ id }: { id: string }) {
  const fn = useServerFn(getTicketMessages);
  const reply = useServerFn(replyTicket);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["ticket", id], queryFn: () => fn({ data: { id } }) });
  const [body, setBody] = useState("");
  const send = useMutation({
    mutationFn: reply,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ticket", id] });
      setBody("");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div className="atelier-conversation space-y-4">
      {q.isPending && <p className="text-sm text-muted-foreground">Abrindo conversa…</p>}
      {q.error && <p role="alert">Não foi possível carregar as respostas.</p>}
      {q.data?.map((m) => (
        <div key={m.id} className="atelier-message">
          <p className="whitespace-pre-wrap text-sm">{m.body}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {new Date(m.created_at).toLocaleString("pt-BR")}
          </p>
        </div>
      ))}
      <Textarea
        aria-label="Resposta ao suporte"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <Button
        disabled={!body.trim() || send.isPending}
        onClick={() => send.mutate({ data: { id, body } })}
      >
        Enviar resposta
      </Button>
    </div>
  );
}
function Notifications({ rows }: { rows: Space["notifications"] }) {
  const fn = useServerFn(readNotification);
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const mark = useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: ["member-space"] }), onError: () => toast.error("Não foi possível atualizar o aviso.") });
  const visible = rows.filter(n => filter === "all" || (filter === "unread" ? !n.read_at : !!n.read_at));
  return <div className="atelier-notifications">
    <aside className="atelier-filter-rail"><p className="atelier-eyebrow">Sua caixa de avisos</p>{[{id:"all",label:"Ver todos"},{id:"unread",label:"Ver não lidos"},{id:"read",label:"Ver lidos"}].map(item => <Button key={item.id} variant="ghost" className={filter === item.id ? "is-active" : ""} aria-pressed={filter === item.id} onClick={() => setFilter(item.id as typeof filter)}><Bell />{item.label}</Button>)}<p className="atelier-caption">Atualizações dos seus materiais, atendimentos e da sua conta.</p></aside>
    <GlassPanel title={filter === "unread" ? "Para você acompanhar" : filter === "read" ? "Avisos já lidos" : "Últimas atualizações"} eyebrow="Notificações ESENTORA">
      {!visible.length && <QuietState title="Tudo em dia.">Nenhum aviso {filter === "unread" ? "não lido" : filter === "read" ? "lido" : "registrado"} por aqui.</QuietState>}
      <div className="atelier-notice-stream">{visible.map(n => <article key={n.id} className={`atelier-notice ${n.read_at ? "is-read" : ""}`}><span className="atelier-notice-dot"/><div><time>{new Date(n.created_at).toLocaleString("pt-BR")}</time><h3>{n.title}</h3><p>{n.body}</p>{!n.read_at ? <Button variant="ghost" size="sm" disabled={mark.isPending} onClick={() => mark.mutate({ data: { id: n.id } })}><Check />Marcar como lida</Button> : <span className="atelier-caption">Lida</span>}</div></article>)}</div>
    </GlassPanel>
  </div>;
}
function SettingsPanel({ profile, photoUrl }: { profile: Profile; photoUrl: string | null }) {
  const [section, setSection] = useState<"profile" | "security">("profile");
  const photoFn = useServerFn(saveMemberPhoto);
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState(profile.name);
  const [area, setArea] = useState(profile.professional_area);
  const [status, setStatus] = useState(profile.professional_status);
  const [goal, setGoal] = useState(profile.goal);
  const [old, setOld] = useState("");
  const [pw, setPw] = useState("");
  const save = useSaveProfile();
  async function change(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: pw, current_password: old });
    if (error) toast.error("Não foi possível alterar a senha. Confira sua senha atual.");
    else {
      toast.success("Senha atualizada.");
      setOld("");
      setPw("");
    }
  }
  return (
    <div className="atelier-settings-layout">
      <aside className="atelier-filter-rail"><p className="atelier-eyebrow">Minha conta</p><Button variant="ghost" className={section === "profile" ? "is-active" : ""} aria-pressed={section === "profile"} onClick={() => setSection("profile")}><BookOpen />Editar perfil</Button><Button variant="ghost" className={section === "security" ? "is-active" : ""} aria-pressed={section === "security"} onClick={() => setSection("security")}><LockKeyhole />Gerenciar segurança</Button><p className="atelier-caption">Você mantém o controle das suas informações.</p></aside>
      <GlassPanel title={section === "profile" ? "Sua identidade profissional" : "Proteja seu espaço"} eyebrow={section === "profile" ? "Perfil e objetivos" : "Segurança da conta"}>
      <form
        hidden={section !== "profile"}
        className="atelier-profile-form space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate({
            data: {
              name,
              professional_area: area,
              professional_status: status,
              goal,
              onboarding_complete: true,
              trajectory: trajectorySchema.parse(profile.trajectory),
            },
          });
        }}
      >
        <div className="atelier-photo-field">
          {!photoUrl && <span className="atelier-profile-initials">{name.slice(0, 1) || "E"}</span>}
          {photoUrl && (
            <img
              src={photoUrl}
              alt="Sua foto de perfil"
              className="size-20 rounded-full object-cover"
            />
          )}
          <Label>
            Foto privada
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (
                  file.size > 5000000 ||
                  !["image/jpeg", "image/png", "image/webp"].includes(file.type)
                ) {
                  toast.error("Use JPG, PNG ou WebP de até 5 MB.");
                  return;
                }
                setUploading(true);
                try {
                  const ext =
                    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
                  const path = `${profile.id}/${crypto.randomUUID()}.${ext}`;
                  const { error } = await supabase.storage.from("member-media").upload(path, file);
                  if (error) throw error;
                  await photoFn({ data: { path } });
                  qc.invalidateQueries({ queryKey: ["member-space"] });
                  toast.success("Foto salva com privacidade.");
                } catch {
                  toast.error("Não foi possível salvar a foto.");
                } finally {
                  setUploading(false);
                }
              }}
            />
          </Label>
        </div>
        <Label>
          Nome
          <Input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
        </Label>
        <Label>
          Área de atuação
          <Input value={area} onChange={(e) => setArea(e.target.value)} />
        </Label>
        <Label>
          Momento profissional
          <select
            className="mt-2 h-10 w-full border border-input bg-background px-3"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {professionalStatuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Label>
        <Label>
          Objetivo
          <select
            className="mt-2 h-10 w-full border border-input bg-background px-3"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          >
            {goals.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Label>
        <Button disabled={save.isPending}>Salvar meus dados</Button>
      </form>
      <div hidden={section !== "security"}>
        <form className="atelier-security-form space-y-5" onSubmit={change}>
          <p className="atelier-caption">Atualize sua senha usando a senha atual para confirmar a alteração.</p>
          <Label>
            Senha atual
            <Input
              type="password"
              required
              autoComplete="current-password"
              value={old}
              onChange={(e) => setOld(e.target.value)}
            />
          </Label>
          <Label>
            Nova senha
            <Input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
          </Label>
          <Button variant="outline">Alterar senha</Button>
        </form>
        <Button
          variant="ghost"
          className="mt-8"
          onClick={async () => {
            const { error } = await supabase.auth.signOut({ scope: "others" });
            error
              ? toast.error("Não foi possível encerrar outras sessões.")
              : toast.success("Outras sessões foram encerradas.");
          }}
        >
          Encerrar outras sessões
        </Button>
      </div>
      </GlassPanel>
    </div>
  );
}
