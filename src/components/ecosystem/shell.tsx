import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, Bell, BookOpen, ChevronLeft, ChevronRight, FileText, Home, LifeBuoy, LogOut,
  Menu, Moon, Search, Settings, Sparkles, Sun, Users, X, Command,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

export type ShellMember = { name: string; photoUrl: string | null; unread: number; planLabel: string };

export function SpaceShell({
  children, title, subtitle, tab, onTab, admin = false, member, hideHeading = false,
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
  const searchRef = useRef<HTMLInputElement>(null);
  const { theme, toggle } = useTheme();
  const qc = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function logout() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  function goTab(id: SpaceTab) {
    if (onTab) onTab(id);
    else navigate({ to: "/membros", search: { tab: id } });
    setOpen(false);
  }

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const items: { label: string; run: () => void }[] = [
      ...(admin ? [] : memberTabs.map((t) => ({ label: t.name, run: () => goTab(t.id) }))),
      { label: "Comunidade", run: () => navigate({ to: "/comunidade" }) },
      { label: "Currículos simples", run: () => navigate({ to: "/curriculos" }) },
      { label: "Site ESENTORA", run: () => navigate({ to: "/" }) },
      ...(admin ? [{ label: "Administração", run: () => navigate({ to: "/admin" }) }] : []),
    ];
    return items.filter((i) => i.label.toLowerCase().includes(term)).slice(0, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, admin, onTab]);

  const groups = ["Seu espaço", "Construir", "Conta"] as const;
  const initials = (member?.name || "E").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const first = (member?.name || "").split(" ")[0];

  const NavItem = ({ active, icon: Icon, label, badge, onClick, to }: {
    active?: boolean | undefined; icon: typeof Home; label: string; badge?: number | undefined; onClick?: (() => void) | undefined; to?: "/comunidade" | "/curriculos" | "/admin" | "/membros";
  }) => {
    const inner = (
      <>
        <span className="ux-nav-icon"><Icon /></span>
        {!mini && <span className="ux-nav-label">{label}</span>}
        {!mini && !!badge && <span className="ux-nav-badge">{badge}</span>}
      </>
    );
    const cls = cn("ux-nav-item", active && "is-active");
    return to
      ? <Link to={to} className={cls} title={label} onClick={() => setOpen(false)}>{inner}</Link>
      : <button type="button" className={cls} title={label} onClick={onClick} aria-current={active ? "page" : undefined}>{inner}</button>;
  };

  return (
    <div className={cn("ux-app", mini && "is-mini")}>
      <div className="ux-atmosphere" aria-hidden="true"><span /><span /><span /></div>

      <aside className={cn("ux-sidebar", open && "is-open")}>
        <div className="ux-sidebar-head">
          <Link to="/" aria-label="ESENTORA início" className="ux-brand">
            {mini ? <span className="ux-brand-mini">E</span> : <Logo tone="onDeep" />}
          </Link>
          <button type="button" className="ux-icon-btn ux-menu-only" onClick={() => setOpen(false)} aria-label="Fechar navegação"><X /></button>
        </div>

        <nav className="ux-nav" aria-label={admin ? "Administração" : "Área de membros"}>
          {admin ? (
            <div className="ux-nav-group">
              <NavItem active icon={Users} label="Central de comando" to="/admin" />
              <NavItem icon={Home} label="Meu espaço" to="/membros" />
              <NavItem icon={FileText} label="Currículos simples" to="/curriculos" />
            </div>
          ) : groups.map((g) => (
            <div key={g} className="ux-nav-group">
              {!mini && <p className="ux-nav-title">{g}</p>}
              {memberTabs.filter((t) => t.group === g).map((item) => (
                <NavItem key={item.id} active={tab === item.id} icon={item.icon} label={item.name}
                  badge={item.id === "notifications" ? member?.unread : undefined} onClick={() => goTab(item.id)} />
              ))}
              {g === "Construir" && <>
                <NavItem icon={Users} label="Comunidade" to="/comunidade" />
                <NavItem icon={FileText} label="Currículos simples" to="/curriculos" />
              </>}
            </div>
          ))}
        </nav>

        {!mini && (
          <div className="ux-sidebar-card">
            <div className="ux-sidebar-orb" aria-hidden="true" />
            <p className="ux-sidebar-card-kicker">ESENTORA</p>
            <p className="ux-sidebar-card-title">Sua história merece <em>uma presença.</em></p>
            <Link to="/" className="ux-sidebar-card-link">Explorar soluções <ChevronRight /></Link>
          </div>
        )}

        <div className="ux-sidebar-foot">
          <NavItem icon={LogOut} label="Sair da conta" onClick={logout} />
          <button type="button" className="ux-collapse ux-desk-only" onClick={() => setMini((v) => !v)} aria-label={mini ? "Expandir navegação" : "Recolher navegação"}>
            {mini ? <ChevronRight /> : <ChevronLeft />}
          </button>
        </div>
      </aside>
      {open && <div className="ux-scrim lg:hidden" onClick={() => setOpen(false)} />}

      <div className="ux-stage">
        <header className="ux-topbar">
          <button type="button" className="ux-icon-btn ux-menu-only" onClick={() => setOpen(true)} aria-label="Abrir navegação"><Menu /></button>
          <div className="ux-greet">
            {member && first ? <><p>Bem-vindo de volta,</p><strong>{first}</strong></> : <><p>ESENTORA</p><strong>{admin ? "Central" : "Seu espaço"}</strong></>}
          </div>
          <div className="ux-search">
            <Search className="ux-search-icon" />
            <input
              ref={searchRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { results[0].run(); setQ(""); } if (e.key === "Escape") setQ(""); }}
              placeholder="Buscar no seu espaço…"
              aria-label="Buscar na plataforma"
            />
            <kbd><Command />K</kbd>
            {results.length > 0 && (
              <ul className="ux-search-results">
                {results.map((r) => (
                  <li key={r.label}><button type="button" onClick={() => { r.run(); setQ(""); }}>{r.label}<ChevronRight /></button></li>
                ))}
              </ul>
            )}
          </div>
          <div className="ux-top-actions">
            <button type="button" className="ux-icon-btn" onClick={toggle} aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}>
              {theme === "dark" ? <Sun /> : <Moon />}
            </button>
            {!admin && (
              <button type="button" className="ux-icon-btn" aria-label="Notificações" onClick={() => goTab("notifications")}>
                <Bell />{!!member?.unread && <span className="ux-dot-badge">{member.unread}</span>}
              </button>
            )}
            {member ? (
              <button type="button" className="ux-profile" aria-label="Editar meu perfil" onClick={() => goTab("settings")}>
                {member.photoUrl ? <img src={member.photoUrl} alt="" /> : <span className="ux-avatar">{initials}</span>}
                <span className="ux-profile-text"><strong>{member.name || "Seu perfil"}</strong><small>{member.planLabel}</small></span>
              </button>
            ) : (
              <Link to="/" className="ux-pill-link"><ArrowLeft /> Site</Link>
            )}
          </div>
        </header>

        <main className="ux-main">
          {!hideHeading && (
            <div className="ux-page-head">
              <p className="ux-kicker"><span className="ux-pulse" />{admin ? "Cuidar de cada presença" : "Sua história merece uma presença"}</p>
              <h1>{title}</h1>
              {subtitle && <p className="ux-page-sub">{subtitle}</p>}
            </div>
          )}
          <div className="ux-page-content" key={tab}>{children}</div>
        </main>
      </div>
    </div>
  );
}
