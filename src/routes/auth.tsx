import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, ArrowLeft, Eye, EyeOff, Mail, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { AuthScene } from "@/components/ecosystem/auth-scene";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { safeAuthDestination } from "@/lib/ecosystem";
import "@lovable.dev/cloud-auth-js/styles.css";
export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string | undefined } => ({
    redirect: typeof s["redirect"] === "string" ? s["redirect"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Entrar no seu espaço — ESENTORA" },
      { name: "description", content: "Entre, crie sua conta ou recupere seu acesso à ESENTORA." },
      { property: "og:title", content: "Seu espaço — ESENTORA" },
      { property: "og:description", content: "Sua trajetória em um espaço próprio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});
function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const target = safeAuthDestination(search.redirect);
  useEffect(() => {
    const stored = sessionStorage.getItem("esentora-after-login");
    const path = search.redirect ? target : safeAuthDestination(stored ?? undefined);
    sessionStorage.setItem("esentora-after-login", path);
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (data.user) navigate({ to: path, replace: true });
      })
      .catch(() => setError("Não foi possível verificar sua sessão. Confira sua conexão."));
  }, [navigate, search.redirect, target]);
  function change(m: typeof mode) {
    setMode(m);
    setSent(false);
    setError("");
    setStep(0);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (mode === "up" && step === 0) {
      setStep(1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (error) throw error;
        setSent(true);
      } else if (mode === "up") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name }, emailRedirectTo: window.location.origin + "/auth" },
        });
        if (error) throw error;
        setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({
          to: safeAuthDestination(sessionStorage.getItem("esentora-after-login") ?? undefined),
          replace: true,
        });
      }
    } catch (e) {
      const m = e instanceof Error ? e.message : "";
      setError(
        m.includes("Invalid login")
          ? "E-mail ou senha incorretos."
          : m.includes("Email not confirmed")
            ? "Confirme seu e-mail antes de entrar."
            : m.includes("fetch")
              ? "Falha de conexão. Seus dados foram mantidos; tente novamente."
              : "Não foi possível continuar. Confira os dados e tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin + "/auth",
      });
      if (result.error) {
        setError("O acesso foi cancelado ou não pôde ser concluído. Tente novamente.");
        return;
      }
      if (!result.redirected) navigate({ to: target, replace: true });
    } catch {
      toast.error("Não foi possível conectar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthScene>
      <p className="mb-3 text-xs font-semibold uppercase text-aqua-ink">
        {mode === "up"
          ? "SEU PRIMEIRO PASSO"
          : mode === "forgot"
            ? "RECUPERAR ACESSO"
            : "BEM-VINDO DE VOLTA"}
      </p>
      <h1 className="font-display text-4xl sm:text-5xl">
        {mode === "up"
          ? "Comece sua história."
          : mode === "forgot"
            ? "Vamos recuperar seu acesso."
            : "Entre no seu espaço."}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {mode === "up"
          ? "Um espaço para organizar o que faz de você, você."
          : mode === "forgot"
            ? "Receba um link seguro para escolher uma nova senha."
            : "Sua trajetória continua de onde você parou."}
      </p>
      {sent ? (
        <div className="mt-8 border-y border-border py-8">
          <Mail className="mb-4 size-8 text-aqua-ink" />
          <h2 className="text-xl font-semibold">Confira seu e-mail</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {mode === "forgot"
              ? "Se houver uma conta com este endereço, você receberá um link de recuperação."
              : "Enviamos a confirmação de cadastro. Confirme seu e-mail para continuar; sua conta ainda não está conectada."}
          </p>
          <Button variant="outline" className="mt-6" onClick={() => change("in")}>
            <ArrowLeft /> Voltar para entrar
          </Button>
        </div>
      ) : (
        <>
          {mode !== "forgot" && (
            <div className="mt-8 space-y-3">
              <Button
                variant="outline"
                className="google-auth-button h-12 w-full"
                disabled={busy}
                onClick={() => social("google")}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg> Continuar com Google
              </Button>
              <Button
                type="button"
                className="lovable-auth-button w-full"
                disabled={busy}
                onClick={() => social("lovable")}
              >
                Continuar com Lovable
              </Button>
              <div className="flex items-center gap-4 py-2 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                ou com e-mail
                <span className="h-px flex-1 bg-border" />
              </div>
            </div>
          )}
          {mode === "up" && (
            <div className="mb-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="rounded-full bg-secondary px-3 py-1 text-foreground">
                {step + 1} / 2
              </span>
              {step === 0 ? "Como podemos chamar você?" : "Proteja seu espaço"}
            </div>
          )}
          <form onSubmit={submit} className="mt-6 space-y-5">
            {mode === "up" && step === 0 ? (
              <div>
                <Label htmlFor="name">Seu nome</Label>
                <Input
                  className="mt-2 h-12"
                  id="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            ) : (
              <>
                <div>
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    className="mt-2 h-12"
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {mode !== "forgot" && (
                  <div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Senha</Label>
                      {mode === "in" && (
                        <Button
                          type="button"
                          variant="link"
                          className="h-auto p-0 text-xs"
                          onClick={() => change("forgot")}
                        >
                          Esqueci minha senha
                        </Button>
                      )}
                    </div>
                    <div className="relative mt-2">
                      <Input
                        className="h-12 pr-12"
                        id="password"
                        type={visible ? "text" : "password"}
                        autoComplete={mode === "up" ? "new-password" : "current-password"}
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1.5"
                        aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
                        onClick={() => setVisible((v) => !v)}
                      >
                        {visible ? <EyeOff /> : <Eye />}
                      </Button>
                    </div>
                    {mode === "up" && (
                      <p className="mt-2 text-xs text-muted-foreground">Pelo menos 8 caracteres.</p>
                    )}
                  </div>
                )}
              </>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            <Button variant="brand" size="xl" className="w-full" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle className="animate-spin" /> Aguarde…
                </>
              ) : (
                <>
                  {mode === "up"
                    ? step === 0
                      ? "Continuar"
                      : "Criar minha conta"
                    : mode === "forgot"
                      ? "Enviar link de recuperação"
                      : "Entrar"}
                  <ArrowRight />
                </>
              )}
            </Button>
            {mode === "up" && step === 1 && (
              <Button type="button" variant="ghost" onClick={() => setStep(0)}>
                <ArrowLeft /> Voltar
              </Button>
            )}
          </form>
          <div className="mt-7 border-t border-border pt-6 text-center text-sm text-muted-foreground">
            {mode === "in" ? (
              <>
                Ainda não tem conta?{" "}
                <Button variant="link" onClick={() => change("up")}>
                  Criar conta
                </Button>
              </>
            ) : (
              <Button variant="link" onClick={() => change("in")}>
                Voltar para entrar
              </Button>
            )}
          </div>
        </>
      )}
      <div className="mt-8 text-center">
        <Link to="/" className="text-xs text-muted-foreground">
          Voltar à ESENTORA
        </Link>
      </div>
    </AuthScene>
  );
}
