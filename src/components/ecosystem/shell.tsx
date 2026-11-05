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
  Settings,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/esentora/logo";
import { supabase } from "@/integrations/supabase/client";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
export type SpaceTab =
  "overview" | "trajectory" | "products" | "support" | "notifications" | "settings";
export const memberTabs = [
  { id: "overview", name: "Meu espaço", icon: Home },
  { id: "trajectory", name: "Minha trajetória", icon: BookOpen },
  { id: "products", name: "Soluções e materiais", icon: FileText },
  { id: "notifications", name: "Notificações", icon: Bell },
  { id: "support", name: "Suporte", icon: LifeBuoy },
  { id: "settings", name: "Meus dados", icon: Settings },
] as const;
export function SpaceShell({
  children,
  title,
  subtitle,
  tab,
  onTab,
  admin = false,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string | undefined;
  tab?: string;
  onTab?: (id: SpaceTab) => void;
  admin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [mini, setMini] = useState(false);
  const { theme, toggle } = useTheme();
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function logout() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="space-app min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "space-sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-deep-foreground/10 bg-deep text-deep-foreground transition-transform lg:translate-x-0",
          mini ? "lg:w-20" : "lg:w-64",
          "w-64",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-24 shrink-0 items-center justify-between px-6">
          <Link to="/" aria-label="ESENTORA início">
            {mini ? (
              <span className="text-xl font-semibold text-aqua">E</span>
            ) : (
              <Logo tone="onDeep" />
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Fechar navegação"
          >
            <X />
          </Button>
        </div>
        <div className="px-6 pb-5 text-xs text-deep-muted">
          {mini ? "" : admin ? "CENTRAL ESENTORA" : "SUA HISTÓRIA, SEU ESPAÇO"}
        </div>
        <nav
          className="flex-1 overflow-y-auto space-y-1 px-3"
          aria-label={admin ? "Administração" : "Área de membros"}
        >
          {admin ? (
            <>
              <Button asChild variant="ghost" className="w-full justify-start bg-aqua/15 text-aqua">
                <Link to="/admin">
                  <Users />
                  {!mini && "Administração"}
                </Link>
              </Button>
              <Button asChild variant="ghost" className="w-full justify-start">
                <Link to="/membros">
                  <Home />
                  {!mini && "Meu espaço"}
                </Link>
              </Button>
            </>
          ) : (
            memberTabs.map((item) => (
              <Button
                key={item.id}
                title={item.name}
                variant="ghost"
                className={cn(
                  "h-11 w-full justify-start gap-3",
                  tab === item.id && "bg-aqua/15 text-aqua",
                )}
                onClick={() => {
                  onTab?.(item.id);
                  setOpen(false);
                }}
              >
                <item.icon />
                {!mini && item.name}
              </Button>
            ))
          )}
          <Button
            asChild
            variant="ghost"
            className="h-11 w-full justify-start gap-3"
            title="Currículos simples"
          >
            <Link to="/curriculos">
              <FileText />
              {!mini && "Currículos simples"}
            </Link>
          </Button>
        </nav>
        {!mini && (
          <div className="mx-6 mb-6 border-t border-deep-foreground/15 pt-6">
            <p className="font-display text-2xl">
              Cada passo
              <br />
              <span className="italic text-aqua">conta sua história.</span>
            </p>
            <Button asChild variant="link" className="mt-3 px-0 text-aqua">
              <Link to="/">
                Explorar a ESENTORA <ChevronRight />
              </Link>
            </Button>
          </div>
        )}
        <div className="border-t border-deep-foreground/10 p-3">
          <Button variant="ghost" className="w-full justify-start" onClick={logout} title="Sair">
            <LogOut />
            {!mini && "Sair da conta"}
          </Button>
          <Button
            variant="ghost"
            className="hidden w-full lg:flex"
            onClick={() => setMini((v) => !v)}
            aria-label={mini ? "Expandir navegação" : "Recolher navegação"}
          >
            {mini ? <ChevronRight /> : <ChevronLeft />}
          </Button>
        </div>
      </aside>
      {open && (
        <div className="fixed inset-0 z-30 bg-deep/70 lg:hidden" onClick={() => setOpen(false)} />
      )}
      <div className={cn("min-w-0 transition-[margin]", mini ? "lg:ml-20" : "lg:ml-64")}>
        <header className="flex min-h-20 items-center justify-between gap-3 border-b border-border bg-background/90 px-5 backdrop-blur sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              size="icon"
              variant="ghost"
              className="lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Abrir navegação"
            >
              <Menu />
            </Button>
            <p className="truncate text-sm text-muted-foreground">
              ESENTORA <span className="mx-2 text-sage">/</span>{" "}
              {admin ? "Administração" : "Área de membros"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
            >
              {theme === "dark" ? <Sun /> : <Moon />}
            </Button>
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link to="/">
                <ArrowLeft /> Site
              </Link>
            </Button>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 sm:py-10">
          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase text-aqua-ink">
              {admin ? "Cuidar de cada presença" : "Sua história merece uma presença"}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
            {subtitle && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            )}
          </div>
          <div className="swap-in" key={tab}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
