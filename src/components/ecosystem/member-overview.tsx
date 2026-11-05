import { Link } from "@tanstack/react-router";
import type { MouseEvent } from "react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  Circle,
  Compass,
  Crown,
  FileText,
  FolderOpen,
  LifeBuoy,
  LockKeyhole,
  Route as RouteIcon,
  Share2,
  Sparkles,
  UserRound,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/components/esentora/content";
import type { SpaceTab } from "@/components/ecosystem/shell";
import { activeGrant, completion, trajectorySchema } from "@/lib/ecosystem";
import horizon from "@/assets/final-horizon.jpg";
import imgVita from "@/assets/solution-curriculo.jpg";
import imgPerfil from "@/assets/solution-site.jpg";
import imgPortfolio from "@/assets/solution-portfolio.jpg";
import imgIdentidade from "@/assets/solution-biografia.jpg";
import imgSignature from "@/assets/about-person.jpg";
import imgBusiness from "@/assets/benefits-professional.jpg";

const IMAGES: Record<string, string> = {
  vita: imgVita,
  perfil: imgPerfil,
  portfolio: imgPortfolio,
  identidade: imgIdentidade,
  signature: imgSignature,
  business: imgBusiness,
};

type Data = {
  photoUrl: string | null;
  premium: boolean;
  profile: {
    name: string;
    goal: string;
    professional_area: string;
    professional_status: string;
    trajectory: unknown;
  };
  grants: { product: string; expires_at: string | null; revoked_at: string | null }[];
  tickets: { id: string; subject: string; status: string; updated_at: string }[];
  notifications: { id: string; title: string; created_at: string; read_at: string | null }[];
  materials: { id: string; title: string; product: string; updated_at: string }[];
};

function spot(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

function ago(iso: string) {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `Há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `Há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "Há 1 dia" : `Há ${d} dias`;
}

export function MemberOverview({ data, onTab }: { data: Data; onTab: (t: SpaceTab) => void }) {
  const t = trajectorySchema.parse(data.profile.trajectory);
  const pct = completion(t);
  const first = data.profile.name.split(" ")[0] || "";
  const owned = new Set(data.grants.filter((g) => activeGrant(g)).map((g) => g.product));
  const checklist: [string, string | undefined][] = [
    ["Apresentação", t.introduction],
    ["Experiências", t.experiences],
    ["Formação", t.education],
    ["Competências", t.skills],
    ["Projetos", t.projects],
    ["Objetivos", t.objectives],
  ];
  const missing = checklist.find(([, v]) => !(v ?? "").trim());
  const R = 52;
  const C = 2 * Math.PI * R;

  // Real activity only: notifications, materials and support updates.
  const activity = [
    ...data.notifications.map((n) => ({ id: n.id, icon: Bell, label: n.title, at: n.created_at })),
    ...data.materials.map((m) => ({ id: m.id, icon: FolderOpen, label: `${m.title} atualizado`, at: m.updated_at })),
    ...data.tickets.map((s) => ({ id: s.id, icon: LifeBuoy, label: `Suporte: ${s.subject}`, at: s.updated_at })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 4);

  const quick = [
    { label: "Criar meu currículo", icon: FileText, link: "/curriculos" as const },
    { label: "Editar meus dados", icon: UserRound, tab: "settings" as const },
    { label: "Adicionar experiências", icon: BookOpen, tab: "trajectory" as const },
    { label: "Organizar projetos", icon: Sparkles, tab: "trajectory" as const },
    { label: "Ver meus materiais", icon: Share2, tab: "products" as const },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* Welcome */}
      <section className="portal-hero relative overflow-hidden rounded-3xl px-6 py-8 text-deep-foreground sm:px-10 sm:py-10 xl:col-span-1">
        <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true">
          <path className="trail" d="M-20 260 C 180 140, 360 300, 520 150 S 760 60, 820 20" fill="none" stroke="var(--aqua)" strokeOpacity=".45" strokeWidth="1.5" />
          <path d="M-20 290 C 220 200, 420 320, 600 200 S 780 120, 820 90" fill="none" stroke="var(--sage)" strokeOpacity=".2" />
          <circle cx="520" cy="150" r="5" fill="var(--aqua)" className="float-soft" />
        </svg>
        <div className="relative flex flex-col gap-7 sm:flex-row sm:items-center">
          <button onClick={() => onTab("settings")} className="group relative size-28 shrink-0 rounded-full p-1 ring-2 ring-aqua/60 sm:size-36" aria-label="Alterar foto">
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="Sua foto" className="size-full rounded-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center rounded-full bg-deep-foreground/10 font-display text-4xl text-aqua">
                {(first[0] ?? "E").toUpperCase()}
              </span>
            )}
            <span className="absolute bottom-1 right-1 grid size-9 place-items-center rounded-full bg-aqua text-deep transition group-hover:scale-110">
              <Camera className="size-4" />
            </span>
          </button>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-aqua">
              {data.profile.professional_status} · {data.profile.professional_area}
            </p>
            <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">
              Olá{first ? `, ${first}` : ""}. <Sparkles className="inline size-7 text-peach float-soft" />
            </h1>
            <p className="mt-4 max-w-md text-deep-muted">
              Tudo o que você é. <em className="text-deep-foreground">Tudo o que pode apresentar.</em>
            </p>
            <button
              onClick={() => onTab("trajectory")}
              className="mt-6 flex w-full max-w-xs items-center gap-4 rounded-2xl border border-aqua/30 bg-deep/60 px-5 py-3 text-left backdrop-blur transition hover:border-aqua"
            >
              <span className="flex-1">
                <span className="text-sm font-semibold">
                  Trajetória <span className="text-aqua">{pct}% organizada</span>
                </span>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-deep-foreground/15">
                  <span className="block h-full rounded-full bg-aqua transition-all duration-1000" style={{ width: `${pct}%` }} />
                </span>
              </span>
              <ArrowRight className="size-4 text-aqua" />
            </button>
          </div>
        </div>
      </section>

      {/* Premium */}
      <section className="portal-dark lift p-7">
        <svg className="pointer-events-none absolute -right-6 -top-4 size-40 text-aqua/50 float-soft" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50 5 L90 38 L50 95 L10 38 Z M10 38 H90 M50 5 L30 38 L50 95 L70 38 Z" fill="none" stroke="currentColor" />
        </svg>
        <Crown className="size-8 text-peach" />
        <h2 className="mt-4 text-xl font-semibold">{data.premium ? "Premium ativo" : "Currículos Premium"}</h2>
        <p className="mt-2 max-w-56 text-sm text-deep-muted">
          {data.premium
            ? "Currículos ilimitados e adaptações para vagas."
            : "Currículos ilimitados e até 5 adaptações por currículo."}
        </p>
        <Button asChild className="mt-5 rounded-full bg-peach text-deep hover:bg-peach/90">
          <Link to="/curriculos">
            {data.premium ? "Abrir currículos" : "Conhecer o Premium"} <ArrowRight />
          </Link>
        </Button>
      </section>

      {/* Quick access */}
      <section className="portal-card p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-start gap-3">
            <Zap className="mt-1 size-6 text-peach" />
            <div>
              <h2 className="text-xl font-semibold">Acesso rápido</h2>
              <p className="text-sm text-muted-foreground">Continue de onde parou.</p>
            </div>
          </div>
          <Button variant="link" className="h-auto p-0" onClick={() => onTab("products")}>
            Todas as ferramentas <ArrowRight />
          </Button>
        </div>
        <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {quick.map((q) => {
            const inner = (
              <>
                <span className="grid size-11 place-items-center rounded-xl bg-aqua/15 text-aqua-ink transition group-hover:bg-aqua group-hover:text-deep">
                  <q.icon className="size-5" />
                </span>
                <span className="mt-4 text-sm font-medium leading-snug">{q.label}</span>
              </>
            );
            const cls = "group spotlight lift relative flex min-h-32 flex-col items-start rounded-2xl border border-border bg-background/60 p-4 text-left";
            return q.link ? (
              <Link key={q.label} to={q.link} className={cls} onMouseMove={spot}>{inner}</Link>
            ) : (
              <button key={q.label} className={cls} onMouseMove={spot} onClick={() => onTab(q.tab)}>{inner}</button>
            );
          })}
        </div>
      </section>

      {/* Journey ring */}
      <section className="portal-dark p-6 xl:row-span-2">
        <div className="flex items-start gap-3">
          <RouteIcon className="mt-1 size-6 text-aqua" />
          <div>
            <h2 className="text-xl font-semibold">Sua jornada</h2>
            <p className="text-sm text-deep-muted">Informações organizadas, não uma avaliação.</p>
          </div>
        </div>
        <div className="mt-6 flex items-center gap-6">
          <div className="relative size-32 shrink-0">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90">
              <circle cx="60" cy="60" r={R} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="10" />
              <circle cx="60" cy="60" r={R} fill="none" stroke="var(--aqua)" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} className="ring-progress" />
            </svg>
            <span className="absolute inset-0 grid place-items-center font-display text-3xl">{pct}%</span>
          </div>
          <ul className="space-y-2.5 text-sm">
            {checklist.map(([k, v]) => (
              <li key={k} className="flex items-center gap-2.5">
                {(v ?? "").trim() ? <CheckCircle2 className="size-4 text-aqua" /> : <Circle className="size-4 text-deep-muted" />}
                {k}
              </li>
            ))}
          </ul>
        </div>
        <Button variant="outline" className="mt-6 w-full rounded-full border-aqua/40 bg-transparent text-deep-foreground hover:bg-aqua/15" onClick={() => onTab("trajectory")}>
          {pct ? "Continuar agora" : "Começar agora"} <ArrowRight />
        </Button>

        <div className="mt-8 border-t border-deep-foreground/10 pt-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold">Atividade recente</h3>
            <Button variant="link" className="h-auto p-0 text-aqua" onClick={() => onTab("notifications")}>Ver todas</Button>
          </div>
          {activity.length ? (
            <ul className="divide-y divide-deep-foreground/10">
              {activity.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-3 text-sm">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-aqua/15 text-aqua"><a.icon className="size-4" /></span>
                  <span className="min-w-0 flex-1 truncate">{a.label}</span>
                  <span className="shrink-0 text-xs text-deep-muted">{ago(a.at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-deep-foreground/20 p-4 text-sm text-deep-muted">
              Suas atualizações aparecerão aqui conforme você constrói sua trajetória.
            </p>
          )}
        </div>
      </section>

      {/* Solutions */}
      <section className="portal-card p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-start gap-3">
            <Compass className="mt-1 size-6 text-aqua-ink" />
            <div>
              <h2 className="text-xl font-semibold">Explore as soluções</h2>
              <p className="text-sm text-muted-foreground">Uma história. Muitas formas de apresentar.</p>
            </div>
          </div>
          <Button variant="link" className="h-auto p-0" onClick={() => onTab("products")}>
            Ver soluções <ArrowRight />
          </Button>
        </div>
        <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
          {PRODUCTS.map((p) => {
            const has = owned.has(p.id);
            return (
              <button key={p.id} onClick={() => onTab("products")} className="group lift overflow-hidden rounded-2xl border border-border bg-background/60 text-left">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={IMAGES[p.id]} alt={`Exemplo ilustrativo ${p.name}`} loading="lazy" className="lift-img size-full object-cover" />
                  <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${has ? "bg-aqua text-deep" : "bg-deep/80 text-deep-foreground"}`}>
                    {has ? "Ativo" : <span className="inline-flex items-center gap-1"><LockKeyhole className="size-3" />Conhecer</span>}
                  </span>
                </div>
                <div className="flex items-end gap-2 p-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{p.name}</span>
                    <span className="line-clamp-2 text-xs text-muted-foreground">{p.short}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-aqua-ink transition group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom row */}
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr_1fr] xl:col-span-2">
        <section className="group relative min-h-56 overflow-hidden rounded-3xl text-deep-foreground">
          <img src={horizon} alt="Pessoa no alto de uma montanha ao amanhecer" className="lift-img absolute inset-0 size-full object-cover group-hover:scale-105" />
          <div className="absolute inset-0 bg-linear-to-r from-deep via-deep/70 to-transparent" />
          <div className="relative p-7">
            <h2 className="max-w-sm font-display text-3xl leading-tight">Transforme sua trajetória em presença.</h2>
            <p className="mt-2 max-w-xs text-sm text-deep-muted">Organize, apresente e compartilhe o melhor de você.</p>
            <Button className="mt-5 rounded-full bg-peach text-deep hover:bg-peach/90" onClick={() => onTab("products")}>
              Começar minha apresentação <ArrowRight />
            </Button>
          </div>
        </section>
        <section className="portal-card lift relative overflow-hidden p-6">
          <svg className="pointer-events-none absolute -bottom-4 -right-4 size-32 text-aqua/40 float-soft" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M10 90 L95 10 L60 95 L48 58 Z" fill="currentColor" fillOpacity=".25" stroke="currentColor" />
          </svg>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Sparkles className="size-5 text-aqua-ink" />Seu próximo passo</h2>
          <p className="mt-3 max-w-56 text-sm text-muted-foreground">
            {missing ? `Adicione: ${missing[0].toLowerCase()}.` : "Trajetória completa. Hora de criar seu currículo."}
          </p>
          <div className="mt-4 h-1.5 max-w-52 overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-aqua" style={{ width: `${pct}%` }} />
          </div>
          {missing ? (
            <Button className="mt-5 rounded-full bg-peach text-deep hover:bg-peach/90" onClick={() => onTab("trajectory")}>Completar agora <ArrowRight /></Button>
          ) : (
            <Button asChild className="mt-5 rounded-full bg-peach text-deep hover:bg-peach/90"><Link to="/curriculos">Criar currículo <ArrowRight /></Link></Button>
          )}
        </section>
        <section className="portal-dark lift p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><LifeBuoy className="size-5 text-aqua" />Precisa de ajuda?</h2>
          <p className="mt-3 max-w-56 text-sm text-deep-muted">
            {data.tickets.filter((x) => x.status !== "closed").length
              ? `Você tem ${data.tickets.filter((x) => x.status !== "closed").length} solicitação(ões) em andamento.`
              : "Converse com a ESENTORA pelo seu espaço."}
          </p>
          <Button variant="outline" className="mt-5 rounded-full border-aqua/40 bg-transparent text-deep-foreground hover:bg-aqua/15" onClick={() => onTab("support")}>
            Falar com o suporte <ArrowRight />
          </Button>
        </section>
      </div>
    </div>
  );
}
