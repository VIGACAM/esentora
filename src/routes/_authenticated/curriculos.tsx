import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { PenLine } from "lucide-react";

import { SpaceShell } from "@/components/ecosystem/shell";
import { GlassPanel, QuietState } from "@/components/ecosystem/workbench";
import { ResumeStudio } from "@/components/trajetoria/studio";
import { LiquidGlassLogoReveal } from "@/components/ui/liquid-glass-logo-reveal";
import { RegionProvider } from "@/components/esentora/region";
import { Button } from "@/components/ui/button";
import { getMemberSpace } from "@/lib/ecosystem.functions";
import { parseStory } from "@/lib/trajetoria/story";
import { hasResumePro } from "@/lib/trajetoria/plans";
import { hasResumeContent } from "@/lib/trajetoria/recruitment";

export const Route = createFileRoute("/_authenticated/curriculos")({
  head: () => ({
    meta: [
      { title: "Currículos — ESENTORA" },
      { name: "description", content: "Escolha o modelo, a cor e exporte seu currículo a partir da sua trajetória." },
      { property: "og:title", content: "Currículos — ESENTORA" },
      { property: "og:description", content: "Seu currículo gerado a partir da sua trajetória, sem inventar informações." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <RegionProvider>
      <ResumesPage />
    </RegionProvider>
  ),
});

function ResumesPage() {
  const fetchSpace = useServerFn(getMemberSpace);
  const space = useQuery({ queryKey: ["member-space"], queryFn: () => fetchSpace() });

  if (space.isPending) return <SpaceShell title="Currículos"><LiquidGlassLogoReveal /></SpaceShell>;
  if (space.error || !space.data)
    return <SpaceShell title="Não foi possível abrir seus currículos"><p className="text-muted-foreground">{space.error?.message}</p></SpaceShell>;

  const d = space.data;
  const story = parseStory(d.profile.story);
  const pro = hasResumePro(d.premium, d.grants);
  return (
    <SpaceShell
      member={{ name: d.profile.name, photoUrl: d.photoUrl, unread: d.notifications.filter(n => !n.read_at).length, planLabel: d.premium ? "Membro Premium" : "Membro ESENTORA" }}
      title="Currículos"
      subtitle="Seu currículo é montado com os registros de Minha trajetória. Escolha o modelo, a cor e exporte."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Para mudar alguma informação, edite em Minha trajetória — o currículo atualiza sozinho.</p>
        <Button asChild variant="outline"><Link to="/membros" search={{ tab: "trajectory" }}><PenLine className="size-4" />Editar minha trajetória</Link></Button>
      </div>
      {hasResumeContent(story) ? (
        <ResumeStudio story={story} name={d.profile.name} photoUrl={d.photoUrl} pro={pro} />
      ) : (
        <GlassPanel title="Seu currículo">
          <QuietState title="Sua história começa aqui." action={<Button asChild><Link to="/membros" search={{ tab: "trajectory" }}>Preencher minha trajetória</Link></Button>}>
            Registre suas experiências em Minha trajetória e o currículo aparece aqui, pronto para exportar.
          </QuietState>
        </GlassPanel>
      )}
    </SpaceShell>
  );
}
