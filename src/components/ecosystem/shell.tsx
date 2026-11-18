import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Home,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/esentora/logo";
import { supabase } from "@/integrations/supabase/client";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type SpaceTab =
  "overview" | "trajectory" | "products" | "support" | "notifications" | "settings";

export const memberTabs = [
  { id: "overview", name: "Início", icon: Home, group: "Seu espaço" },
  { id: "trajectory", name: "Minha trajetória", icon: BookOpen, group: "Seu espaço" },
  { id: "products", name: "Soluções e materiais", icon: Sparkles, group: "Construir" },
  { id: "notifications", name: "Notificações", icon: Bell, group: "Conta" },
  { id: "support", name: "Suporte", icon: LifeBuoy, group: "Conta" },
  { id: "settings", name: "Configurações", icon: Settings, group: "Conta" },
] as const;

export type ShellMember = {
  name: string;
  photoUrl: string | null;
  unread: number;
  planLabel: string;
};

export function SpaceShell({
  children,
  title,
  subtitle,
  tab,
  onTab,
  admin = false,
  member,
  hideHeading = false,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string | undefined;
  tab?: string;
  onTab?: (id: SpaceTab) => void;
  admin?: boolean;
  member?: ShellMember | undefined;
  hideHeading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [mini, setMini] = useState(false);
  const [q, setQ] = useState("");
  const { theme, toggle } = useTheme();
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function logout() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  // Global search: real destinations only (tabs + internal pages).
  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const items: { label: string; run: () => void }[] = [
      ...(admin ? [] : memberTabs.map((t) => ({ label: t.name, run: () => onTab ? onTab(t.id) : navigate({ to: "/membros", search: { tab: t.id } }) }))),
      { label: "Currículos simples", run: () => navigate({ to: "/curriculos" }) },
      { label: "Site ESENTORA", run: () => navigate({ to: "/" }) },
      ...(admin ? [{ label: "Administração", run: () => navigate({ to: "/admin" }) }] : []),
    ];
    return items.filter((i) => i.label.toLowerCase().includes(term)).slice(0, 6);
  }, [q, admin, onTab, navigate]);

  const groups = ["Seu espaço", "Construir", "Conta"] as const;
  const initials = (member?.name || "E")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  function goTab(id: SpaceTab) {
    if (onTab) onTab(id);
    else navigate({ to: "/membros", search: { tab: id } });
    setOpen(false);
  }

  const navBtn = (active: boolean) =>
    cn(
      "nav-glow h-11 w-full justify-start gap-3 rounded-md text-deep-foreground/80 hover:text-deep-foreground",
      active && "nav-active text-aqua",
    );

  return (
    <div className="space-app member-space min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "space-sidebar fixed inset-y-0 left-0 z-40 flex flex-col overflow-hidden border-r border-deep-foreground/10 bg-deep text-deep-foreground transition-[transform,width] duration-300 lg:translate-x-0",
          mini ? "lg:w-20" : "lg:w-64",
          "w-64",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="sidebar-aura pointer-events-none absolute inset-0" />
        <div className="relative flex h-24 shrink-0 items-center justify-between px-6">
          <Link to="/" aria-label="ESENTORA início">
            {mini ? <span className="text-xl font-semibold text-aqua">E</span> : <Logo tone="onDeep" />}
          </Link>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Fechar navegação">
            <X />
          </Button>
        </div>
        <nav className="relative flex-1 space-y-5 overflow-y-auto px-3" aria-label={admin ? "Administração" : "Área de membros"}>
          {admin ? (
            <div className="space-y-1">
              <Button asChild variant="ghost" className={navBtn(true)}>
                <Link to="/admin"><Users />{!mini && "Central de comando"}</Link>
              </Button>
              <Button asChild variant="ghost" className={navBtn(false)}>
                <Link to="/membros"><Home />{!mini && "Meu espaço"}</Link>
              </Button>
              <Button asChild variant="ghost" className={navBtn(false)}>
                <Link to="/curriculos"><FileText />{!mini && "Currículos simples"}</Link>
              </Button>
            </div>
          ) : (
            groups.map((g) => (
              <div key={g}>
                {!mini && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-deep-muted/70">{g}</p>}
                <div className="space-y-1">
                  {memberTabs.filter((t) => t.group === g).map((item) => (
                    <Button
                      key={item.id}
                      title={item.name}
                      variant="ghost"
                      className={navBtn(tab === item.id)}
                      onClick={() => goTab(item.id)}
                    >
                      <item.icon />
                      {!mini && <span className="flex-1 text-left">{item.name}</span>}
                      {!mini && item.id === "notifications" && !!member?.unread && (
                        <span className="rounded-full bg-aqua px-2 text-xs font-semibold text-deep">{member.unread}</span>
                      )}
                    </Button>
                  ))}
                  {g === "Construir" && (
                    <><Button asChild variant="ghost" className={navBtn(false)} title="Comunidade">
                      <Link to="/comunidade"><Users />{!mini && "Comunidade"}</Link>
                    </Button><Button asChild variant="ghost" className={navBtn(false)} title="Currículos simples">
                      <Link to="/curriculos"><FileText />{!mini && "Currículos simples"}</Link>
                    </Button></>
                  )}
                </div>
              </div>
            ))
          )}
        </nav>
        {!mini && (
          <div className="member-sidebar-note relative mx-5 mb-5 border-t border-deep-foreground/15 pt-6">
            <BookOpen className="mb-3 size-5 text-aqua" />
            <p className="font-display text-xl leading-tight">Sua trajetória<br /><span className="italic text-aqua">ganha presença.</span></p>
            <Button asChild variant="link" className="mt-2 h-auto px-0 text-aqua">
              <Link to="/">Explorar a ESENTORA <ChevronRight /></Link>
            </Button>
          </div>
        )}
        <div className="relative border-t border-deep-foreground/10 p-3">
          <Button variant="ghost" className={navBtn(false)} onClick={logout} title="Sair">
            <LogOut />{!mini && "Sair da conta"}
          </Button>
          <Button variant="ghost" className="hidden w-full lg:flex" onClick={() => setMini((v) => !v)} aria-label={mini ? "Expandir navegação" : "Recolher navegação"}>
            {mini ? <ChevronRight /> : <ChevronLeft />}
          </Button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-deep/70 lg:hidden" onClick={() => setOpen(false)} />}
      <div className={cn("min-w-0 transition-[margin] duration-300", mini ? "lg:ml-20" : "lg:ml-64")}>
        <header className="sticky top-0 z-20 grid min-h-20 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-background px-4 sm:px-8">
          <Button size="icon" variant="ghost" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir navegação">
            <Menu />
          </Button>
          <div className="relative col-start-2 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { results[0].run(); setQ(""); } if (e.key === "Escape") setQ(""); }}
              placeholder="Encontre seu próximo capítulo…"
              aria-label="Buscar na plataforma"
              className="search-field h-11 w-full rounded-md border border-border bg-card pl-11 pr-4 text-sm outline-hidden transition focus:border-aqua"
            />
            {results.length > 0 && (
              <ul className="swap-in absolute inset-x-0 top-13 z-30 overflow-hidden rounded-2xl border border-border bg-popover p-1 shadow-lg">
                {results.map((r) => (
                  <li key={r.label}>
                    <Button variant="ghost" className="h-auto w-full justify-start rounded-md px-4 py-2.5 text-left text-sm" onClick={() => { r.run(); setQ(""); }}>
                      {r.label}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="col-start-3 flex items-center gap-1 sm:gap-2">
            <Button variant="ghost" size="icon" onClick={toggle} aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}>
              {theme === "dark" ? <Sun /> : <Moon />}
            </Button>
            {!admin && (
              <Button variant="ghost" size="icon" className="relative" aria-label="Notificações" onClick={() => goTab("notifications")}>
                <Bell />
                {!!member?.unread && (
                  <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-aqua text-[10px] font-bold text-deep">{member.unread}</span>
                )}
              </Button>
            )}
            {member ? (
              <Button variant="ghost" className="ml-1 h-auto gap-3 rounded-md p-1 pr-3" aria-label="Editar meu perfil" onClick={() => goTab("settings")}>
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt="" className="size-9 rounded-full object-cover ring-2 ring-aqua/50" />
                ) : (
                  <span className="grid size-9 place-items-center rounded-full bg-deep text-xs font-semibold text-aqua ring-2 ring-aqua/40">{initials}</span>
                )}
                <span className="hidden text-left leading-tight md:block">
                  <span className="block max-w-40 truncate text-sm font-semibold">{member.name || "Seu perfil"}</span>
                  <span className="block text-xs text-aqua-ink">{member.planLabel}</span>
                </span>
              </Button>
            ) : (
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link to="/"><ArrowLeft /> Site</Link>
              </Button>
            )}
          </div>
        </header>
        <main className="member-main mx-auto max-w-[1500px] px-4 py-6 sm:px-8 sm:py-8">
          {!hideHeading && (
            <div className="member-page-heading mb-8">
              <p className="mb-3 text-xs font-semibold uppercase text-aqua-ink">
                {admin ? "Cuidar de cada presença" : "Sua história merece uma presença"}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
              {subtitle && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
            </div>
          )}
          <div className="member-page-content swap-in" key={tab}>{children}</div>
        </main>
      </div>
    </div>
  );
}
