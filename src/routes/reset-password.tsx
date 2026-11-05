import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { AuthScene } from "@/components/ecosystem/auth-scene";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Redefinir senha — ESENTORA" },
      { name: "description", content: "Escolha uma nova senha para sua conta ESENTORA." },
      { property: "og:title", content: "Redefinir senha — ESENTORA" },
      { property: "og:description", content: "Recupere seu acesso com segurança." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const recovery = hash.get("type") === "recovery";
    supabase.auth
      .getUser()
      .then(({ data, error }) => setValid(recovery && !!data.user && !error))
      .catch(() => setValid(false));
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("As senhas não coincidem.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setError("Não foi possível redefinir. O link pode ter expirado; solicite outro.");
    else setDone(true);
  }
  return (
    <AuthScene>
      <h1 className="font-display text-4xl">
        {done ? "Seu novo capítulo está pronto." : "Escolha uma nova senha."}
      </h1>
      {done ? (
        <>
          <p className="mt-5 text-muted-foreground">Sua senha foi atualizada.</p>
          <Button asChild className="mt-6">
            <Link to="/membros">Ir ao meu espaço</Link>
          </Button>
        </>
      ) : valid === null ? (
        <p className="mt-6">Verificando seu link…</p>
      ) : !valid ? (
        <>
          <p role="alert" className="mt-6 text-muted-foreground">
            Este link é inválido ou expirou. Solicite uma nova recuperação de senha.
          </p>
          <Button asChild className="mt-6">
            <Link to="/auth">Voltar para entrar</Link>
          </Button>
        </>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <Label htmlFor="new-password">Nova senha</Label>
            <div className="relative mt-2">
              <Input
                id="new-password"
                type={show ? "text" : "password"}
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0"
                onClick={() => setShow((v) => !v)}
                aria-label="Mostrar ou ocultar senha"
              >
                {show ? <EyeOff /> : <Eye />}
              </Button>
            </div>
          </div>
          <div>
            <Label htmlFor="confirm-password">Confirme a senha</Label>
            <Input
              id="confirm-password"
              type="password"
              minLength={8}
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button disabled={busy} variant="brand" className="w-full">
            {busy ? "Atualizando…" : "Salvar nova senha"}
          </Button>
        </form>
      )}
    </AuthScene>
  );
}
