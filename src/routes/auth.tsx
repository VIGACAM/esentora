import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/esentora/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

type Search = { redirect?: string | undefined };

function safePath(p?: string) {
  if (!p) return "/curriculos";
  try {
    const u = new URL(p, "http://x");
    if (p.startsWith("http") && typeof window !== "undefined" && !p.startsWith(window.location.origin)) return "/curriculos";
    return u.pathname + u.search;
  } catch {
    return "/curriculos";
  }
}

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): Search => ({ redirect: typeof s["redirect"] === "string" ? s["redirect"] : undefined }),
  head: () => ({
    meta: [
      { title: "Entrar — ESENTORA" },
      { name: "description", content: "Entre ou crie sua conta ESENTORA para montar e adaptar seus currículos." },
      { property: "og:title", content: "Entrar — ESENTORA" },
      { property: "og:description", content: "Acesse sua conta ESENTORA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const target = safePath(redirect);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    sessionStorage.setItem("esentora-after-login", target);
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: target, replace: true });
    });
  }, [navigate, target]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: target, replace: true });
      } else {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + target } });
        if (error) throw error;
        setSent(true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro";
      toast.error(msg.includes("Invalid login") ? "E-mail ou senha incorretos." : msg);
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (result.error) toast.error("Não foi possível entrar com Google.");
    else if (!result.redirected) navigate({ to: target, replace: true });
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex justify-center"><Logo /></Link>
        <div className="rounded-2xl border border-border bg-card p-6">
          <h1 className="font-display text-3xl text-foreground">{mode === "in" ? "Entrar" : "Criar conta"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sua conta guarda seus currículos com privacidade.</p>
          {sent ? (
            <p className="mt-6 rounded-lg bg-secondary p-4 text-sm text-foreground">
              Enviamos um link de confirmação para <strong>{email}</strong>. Abra o e-mail para ativar a conta.
            </p>
          ) : (
            <>
              <Button type="button" variant="outline" className="mt-6 w-full" onClick={google}>Continuar com Google</Button>
              <div className="my-4 text-center text-xs text-muted-foreground">ou com e-mail</div>
              <form onSubmit={submit} className="space-y-3">
                <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div><Label htmlFor="pw">Senha</Label><Input id="pw" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
                <Button type="submit" className="w-full" disabled={busy}>{busy ? "Aguarde…" : mode === "in" ? "Entrar" : "Criar conta"}</Button>
              </form>
              <button type="button" className="mt-4 w-full text-center text-sm text-muted-foreground underline-offset-2 hover:underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
                {mode === "in" ? "Ainda não tem conta? Criar conta" : "Já tem conta? Entrar"}
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
