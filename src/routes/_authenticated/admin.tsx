import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { defaultContent, mergeContent, type EditableContent } from "@/components/esentora/content";
import { Logo } from "@/components/esentora/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { getIsAdmin, getSiteContent } from "@/lib/site-content.functions";
import { SpaceShell } from "@/components/ecosystem/shell";
import { AdminOperations, type AdminArea } from "@/components/ecosystem/admin-operations";
import { saveContentRevision } from "@/lib/ecosystem.functions";
import { ProjetosAutoraisAdmin } from "@/components/admin/ProjetosAutoraisAdmin";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Administração — ESENTORA" },
      { name: "description", content: "Área administrativa da ESENTORA." },
      { property: "og:title", content: "Administração — ESENTORA" },
      { property: "og:description", content: "Área administrativa da ESENTORA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async () => {
    const [{ isAdmin }, saved] = await Promise.all([getIsAdmin(), getSiteContent()]);
    return { isAdmin, saved };
  },
  component: AdminPage,
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4 text-center">
        <div>
          <h1 className="font-display text-3xl text-foreground">
            Não foi possível carregar o painel
          </h1>
          <p className="mt-2 text-muted-foreground">Verifique a conexão e tente novamente.</p>
          <Button
            className="mt-6"
            onClick={() => {
              reset();
              router.invalidate();
            }}
          >
            Tentar novamente
          </Button>
        </div>
      </main>
    );
  },
});

const TAB_LABELS: Record<Extract<keyof EditableContent, string>, string> = {
  contato: "Contato oficial",
  fundador: "Fundador",
  projetosDoFundador: "Projetos",
  produtos: "Produtos e preços",
  care: "Care",
  etapas: "Como funciona",
  processo: "Processo",
  faq: "Perguntas",
  menu: "Menu",
  editorial: "Textos das seções e demonstrações",
};

const ENUMS: Record<string, string[]> = {
  "produtos.care": ["none", "optional", "included"],
  "produtos.kind": ["documental", "personalizada"],
  "projetosDoFundador.motif": ["paint", "route", "book", "leaf", "ticket", "nest"],
};

const LABELS: Record<string, string> = {
  email: "E-mail",
  whatsapp: "WhatsApp",
  name: "Nome",
  photo: "Foto",
  title: "Título",
  text: "Texto",
  price: "Preço",
  label: "Rótulo",
  description: "Descrição",
  proposal: "Proposta",
  kind: "Tipo",
  q: "Pergunta",
  a: "Resposta",
  question: "Pergunta",
  answer: "Resposta",
  cta: "Botão",
  tagline: "Frase",
  includes: "Inclui",
  care: "Care",
};
const label = (k: string) =>
  LABELS[k] ?? k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

function AdminPage() {
  const { isAdmin, saved } = Route.useLoaderData();
  const save = useServerFn(saveContentRevision);
  const [area, setArea] = useState<AdminArea>("overview");
  const [draft, setDraft] = useState<EditableContent>(() =>
    mergeContent(JSON.parse(saved) as Partial<EditableContent>),
  );
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!isAdmin) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4 text-center">
        <div>
          <h1 className="font-display text-3xl text-foreground">Acesso restrito</h1>
          <p className="mt-2 text-muted-foreground">
            Esta área é exclusiva do administrador da ESENTORA.
          </p>
          <Button asChild className="mt-6">
            <Link to="/">Voltar ao site</Link>
          </Button>
        </div>
      </main>
    );
  }

  const update = (key: keyof EditableContent, value: unknown) => {
    setDraft((d: EditableContent) => ({ ...d, [key]: value }));
    setDirty(true);
  };

  async function onSave(publish = true) {
    setBusy(true);
    try {
      await save({ data: { data: draft as unknown as Record<string, unknown>, publish } });
      setDirty(false);
      window.dispatchEvent(new Event("esentora-content-saved"));
      toast.success(
        publish ? "Alterações publicadas no site." : "Rascunho salvo sem alterar o site publicado.",
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao salvar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SpaceShell
      admin
      title="Central ESENTORA."
      subtitle="Cada presença, cada conversa, cada decisão. Um lugar para cuidar de tudo."
    >
      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Áreas administrativas">
        {(
          [
            ["overview", "Visão geral"],
            ["members", "Membros e CRM"],
            ["support", "Atendimento"],
            ["commercial", "Contratações"],
            ["content", "Conteúdo e produtos"],
            ["audit", "Auditoria"],
          ] as const
        ).map(([id, title]) => (
          <Button
            key={id}
            variant={area === id ? "secondary" : "ghost"}
            onClick={() => setArea(id)}
          >
            {title}
          </Button>
        ))}
      </nav>
      <AdminOperations
        area={area}
        onArea={setArea}
        onRevision={(data) => {
          setDraft(mergeContent(data as Partial<EditableContent>));
          setDirty(true);
          toast.success("Versão carregada para revisão.");
        }}
      />
      {area === "content" && (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-5">
            <h2 className="font-display text-2xl">Preparar a próxima versão</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={busy} onClick={() => onSave(false)}>
                Salvar rascunho
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  sessionStorage.setItem("esentora-content-preview", JSON.stringify(draft));
                  window.open("/?preview=1", "_blank");
                }}
              >
                Visualizar prévia
              </Button>
              <Button onClick={() => onSave(true)} disabled={busy || !dirty}>
                {busy ? "Salvando…" : "Publicar alterações"}
              </Button>
            </div>
          </div>
          <Tabs defaultValue="editorial">
            <TabsList className="flex h-auto flex-wrap justify-start">
              {(Object.keys(TAB_LABELS) as Extract<keyof EditableContent, string>[]).map((k) => (
                <TabsTrigger key={k} value={k}>
                  {TAB_LABELS[k]}
                </TabsTrigger>
              ))}
            </TabsList>
            {(Object.keys(TAB_LABELS) as Extract<keyof EditableContent, string>[]).map((k) => (
              <TabsContent key={k} value={k} className="mt-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="font-display text-2xl">{TAB_LABELS[k]}</h2>
                  <Button variant="ghost" size="sm" onClick={() => update(k, defaultContent()[k])}>
                    <RotateCcw />
                    Restaurar padrão
                  </Button>
                </div>
                {k === "projetosDoFundador" ? <ProjetosAutoraisAdmin /> : <Field value={draft[k]} onChange={(v) => update(k, v)} path={[k]} />}
              </TabsContent>
            ))}
          </Tabs>
        </>
      )}
    </SpaceShell>
  );
}

function emptyLike(v: unknown): unknown {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, emptyLike(x)]));
  return "";
}

async function resizeImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, 900 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não foi possível preparar a imagem.");
  context.drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  return canvas.toDataURL("image/jpeg", 0.85);
}

function Field({
  value,
  onChange,
  path,
}: {
  value: unknown;
  onChange: (v: unknown) => void;
  path: string[];
}) {
  const [search, setSearch] = useState("");
  const [section, setSection] = useState("all");
  const key = path[path.length - 1] ?? "";
  const enumKey = `${path[0]}.${key}`;

  if (key === "editorial" && value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, string>);
    const groups = Array.from(new Set(entries.map(([id]) => id.split(".")[0] ?? "")));
    const groupNames: Record<string, string> = {
      hero: "Início",
      reflection: "Reflexão",
      "name-story": "A ESENTORA",
      philosophy: "Filosofia",
      benefits: "Benefícios",
      trust: "Transparência",
      "final-cta": "Chamada final",
      "how-it-works": "Como funciona",
      faq: "Perguntas",
      creator: "Fundador",
      solutions: "Soluções",
      "product-demos": "Demonstrações",
      "hero-composition": "Exemplo do início",
      "product-visuals": "Miniaturas",
      footer: "Rodapé",
    };
    return (
      <div>
        <div className="mb-6 flex flex-wrap gap-3">
          <Input
            aria-label="Buscar texto editorial"
            className="min-w-0 flex-1"
            placeholder="Buscar uma frase ou seção"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Seção do conteúdo"
            className="h-10 border border-input bg-background px-3 text-sm"
            value={section}
            onChange={(e) => setSection(e.target.value)}
          >
            <option value="all">Todas as seções</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {groupNames[g] ?? g}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-5">
          {entries
            .filter(
              ([id, text]) =>
                (section === "all" || id.startsWith(section + ".")) &&
                `${id} ${text}`.toLowerCase().includes(search.toLowerCase()),
            )
            .map(([id, text]) => (
              <label key={id} className="block">
                <span className="mb-2 block text-xs text-muted-foreground">
                  {groupNames[id.split(".")[0] ?? ""] ?? id} · {text.slice(0, 60)}
                </span>
                <Textarea
                  aria-label={id}
                  rows={text.length > 100 ? 3 : 1}
                  value={text}
                  onChange={(e) => onChange({ ...value, [id]: e.target.value })}
                />
              </label>
            ))}
        </div>
      </div>
    );
  }
  if (key === "photo" || key === "image") {
    const src = typeof value === "string" ? value : "";
    return (
      <div className="flex items-center gap-4">
        {src ? (
          <img src={src} alt="" className="size-24 rounded-xl object-cover" />
        ) : (
          <div className="grid size-24 place-items-center rounded-xl bg-secondary text-xs text-muted-foreground">
            Sem foto
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 5000000) {
                toast.error("Use JPG, PNG ou WebP de até 5 MB.");
                return;
              }
              try {
                onChange(await resizeImage(f));
              } catch {
                toast.error("Não foi possível preparar a foto.");
              }
            }}
          />
          {src && (
            <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
              Remover foto
            </Button>
          )}
        </div>
      </div>
    );
  }
  if (ENUMS[enumKey] && typeof value === "string") {
    return (
      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {ENUMS[enumKey].map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  }
  if (typeof value === "boolean") return <Switch checked={value} onCheckedChange={onChange} />;
  if (typeof value === "number") {
    return (
      <Input
        type="number"
        step="0.01"
        value={value}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        className="max-w-40"
      />
    );
  }
  if (value === null || value === undefined || typeof value === "string") {
    const s = value ?? "";
    const long =
      s.length > 70 ||
      /text|description|proposal|answer|story|origin|motivation|vision|bio|^a$/i.test(key);
    const set = (v: string) => onChange(value === null && v === "" ? null : v);
    return long ? (
      <Textarea value={s} rows={3} onChange={(e) => set(e.target.value)} />
    ) : (
      <Input value={s} onChange={(e) => set(e.target.value)} />
    );
  }
  if (Array.isArray(value)) {
    const move = (i: number, d: number) => {
      const next = [...value];
      const [it] = next.splice(i, 1);
      next.splice(i + d, 0, it);
      onChange(next);
    };
    return (
      <div className="space-y-3">
        {value.map((item, i) => (
          <div key={i} className="rounded-xl border border-border p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Item {i + 1}</span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Subir"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Descer"
                  disabled={i === value.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Remover"
                  onClick={() => onChange(value.filter((_, j) => j !== i))}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
            <Field
              value={item}
              path={[...path, String(i)]}
              onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))}
            />
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange([...value, value.length ? emptyLike(value[0]) : ""])}
        >
          <Plus className="size-4" /> Adicionar
        </Button>
      </div>
    );
  }
  if (typeof value === "object") {
    return (
      <div className="grid gap-4">
        {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
          <label key={k} className="grid gap-1.5">
            <span className="text-sm font-medium text-foreground">{label(k)}</span>
            <Field
              value={v}
              path={[...path, k]}
              onChange={(nv) => onChange({ ...(value as object), [k]: nv })}
            />
          </label>
        ))}
      </div>
    );
  }
  return null;
}
