import { useProjetosAutorais } from "@/hooks/use-projetos-autorais";
import { ProjectOrbitCarousel } from "@/components/ui/project-orbit-carousel";
import { FOUNDER_PROJECTS } from "./content";
import type { Project } from "@/lib/authorial-projects";
export function ProjetosAutorais() {
  const { rows, loading } = useProjetosAutorais();
  const fallback: Project[] = FOUNDER_PROJECTS.map((p, i) => ({
    id: `placeholder-${i}`, title: p.name, subtitle: "", category: p.kind, description: p.proposal,
    meta: null, tags: [], href: null, accent: i % 3 === 0 ? "aqua" : i % 3 === 1 ? "sage" : "peach",
    video_path: null, poster_path: null, sort_order: i, published: true, video: "", poster: "", created_at: "", updated_at: "", year:"",creator:"",alt_text:"",video_url:null,archived:false,
  }));
  if (loading) return <div className="project-orbit-loading" aria-busy="true"><p className="text-sm text-muted-foreground">Carregando projetos…</p></div>;
  const projects = rows.length ? rows : fallback;
  return <ProjectOrbitCarousel key={projects.map(p => p.id).join("|")} projects={projects} />;
}