import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme";
import { REGIONS, type Region } from "@/lib/currency";
import { NAV_ITEMS } from "./content";
import { Logo } from "./logo";
import { useRegion } from "./region";

function ThemeToggle({ onDark }: { onDark: boolean }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
      className={cn(
        "relative grid size-10 place-items-center overflow-hidden rounded-full border transition-colors hover:border-aqua",
        onDark
          ? "border-deep-foreground/20 text-deep-foreground"
          : "border-border bg-surface/60 text-foreground",
      )}
    >
      <Sun
        className={cn(
          "absolute size-[18px] transition-all duration-500",
          dark ? "-translate-y-6 rotate-90 opacity-0" : "opacity-100",
        )}
      />
      <Moon
        className={cn(
          "absolute size-[18px] transition-all duration-500",
          dark ? "opacity-100" : "translate-y-6 -rotate-90 opacity-0",
        )}
      />
    </button>
  );
}

export function RegionSwitch({ onDark, className }: { onDark?: boolean; className?: string }) {
  const { region, setRegion } = useRegion();
  return (
    <div
      role="radiogroup"
      aria-label="País e moeda dos preços"
      className={cn(
        "inline-flex h-10 items-center rounded-full border p-1 text-xs font-bold",
        onDark ? "border-deep-foreground/20" : "border-border bg-surface/60",
        className,
      )}
    >
      {(Object.keys(REGIONS) as Region[]).map((r) => (
        <button
          key={r}
          type="button"
          role="radio"
          aria-checked={region === r}
          title={`Preços para ${REGIONS[r].country} (${REGIONS[r].symbol})`}
          onClick={() => setRegion(r)}
          className={cn(
            "h-full rounded-full px-3 transition-colors",
            region === r
              ? "bg-aqua text-deep"
              : onDark
                ? "text-deep-foreground/70 hover:text-deep-foreground"
                : "text-muted-foreground hover:text-foreground",
          )}
        >
          {REGIONS[r].label}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setSignedIn(!!data.user));
    const update = (event: Event) => setSignedIn((event as CustomEvent<boolean>).detail);
    window.addEventListener("esentora-session-changed", update);
    return () => window.removeEventListener("esentora-session-changed", update);
  }, []);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("inicio");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((n) => document.getElementById(n.id)).filter(
      Boolean,
    ) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // At the top the header sits on the dark hero.
  const onDark = !scrolled && !open;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all duration-500",
          onDark
            ? "border-b border-transparent bg-transparent"
            : "border-b border-border bg-background/80 backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex h-18 max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8">
          <a href="#inicio" aria-label="ESENTORA — início" onClick={() => setOpen(false)}>
            <Logo tone={onDark ? "onDeep" : "default"} />
          </a>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      onDark
                        ? active === item.id
                          ? "text-deep-foreground"
                          : "text-deep-foreground/65 hover:text-deep-foreground"
                        : active === item.id
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                    <span
                      className={cn(
                        "absolute inset-x-4 -bottom-0.5 h-0.5 origin-left rounded-full bg-aqua transition-transform duration-500",
                        active === item.id ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <RegionSwitch onDark={onDark} className="hidden md:inline-flex" />
            <ThemeToggle onDark={onDark} />
            <Button
              variant="ghost"
              size="sm"
              className="hidden rounded-full md:inline-flex"
              asChild
            >
              <Link to="/membros">{signedIn ? "Meu espaço" : "Entrar"}</Link>
            </Button>
            <Button variant="aqua" size="pill" className="hidden sm:inline-flex" asChild>
              <a href="#a-esentora">
                Descubra a ESENTORA <ArrowRight />
              </a>
            </Button>
            <button
              type="button"
              className={cn(
                "grid size-10 place-items-center rounded-full border lg:hidden",
                onDark ? "border-deep-foreground/20 text-deep-foreground" : "border-border",
              )}
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu — outside <header> because its backdrop-filter would trap fixed children */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-x-0 bottom-0 top-18 z-40 overflow-hidden bg-background transition-[opacity,visibility] duration-500 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <div
          className="orb animate-float-b absolute -right-16 bottom-24 size-56 opacity-40"
          aria-hidden
        />
        <div
          className="blob animate-morph absolute -left-24 top-1/3 size-64 bg-aqua/15"
          aria-hidden
        />
        <nav aria-label="Menu móvel" className="relative flex h-full flex-col px-6 pb-8 pt-6">
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item, i) => (
              <li
                key={item.id}
                className={cn(
                  "border-b border-border transition-all duration-500",
                  open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
                )}
                style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms" }}
              >
                <a
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between py-5 font-display text-3xl"
                >
                  {item.label}
                  <span className="font-sans text-xs font-semibold text-muted-foreground">
                    0{i + 1}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-4">
            <Button asChild variant="outline">
              <Link to="/membros">{signedIn ? "Meu espaço" : "Entrar / Criar conta"}</Link>
            </Button>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Preços em</span>
              <RegionSwitch />
            </div>
            <Button variant="aqua" size="xl" asChild>
              <a href="#a-esentora" onClick={() => setOpen(false)}>
                Descubra a ESENTORA <ArrowRight />
              </a>
            </Button>
          </div>
        </nav>
      </div>
    </>
  );
}
