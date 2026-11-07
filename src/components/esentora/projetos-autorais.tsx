import { useProjetosAutorais } from "@/hooks/use-projetos-autorais";
import { ProjectOrbitCarousel } from "@/components/ui/project-orbit-carousel";
import { FOUNDER_PROJECTS } from "./content";
import type { Project } from "@/lib/authorial-projects";
import {useQuery} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {getProjectDisplay} from "@/lib/authorial-projects.functions";
export function ProjetosAutorais() {
  const { rows, loading } = useProjetosAutorais();
  const read=useServerFn(getProjectDisplay);
  const config=useQuery({queryKey:["project-display"],queryFn:()=>read()});
  const settings=config.data&&typeof config.data==="object"&&!Array.isArray(config.data)?config.data:{};
  const fallback: Project[] = FOUNDER_PROJECTS.map((p, i) => ({
    id: `placeholder-${i}`, title: p.name, subtitle: "", category: p.kind, description: p.proposal,
    meta: null, tags: [], href: null, accent: i % 3 === 0 ? "aqua" : i % 3 === 1 ? "sage" : "peach",
    video_path: null, poster_path: null, sort_order: i, published: true, video: "", poster: "", created_at: "", updated_at: "", year:"",creator:"",alt_text:"",video_url:null,archived:false,
  }));
  if (loading) return <div className="project-orbit-loading" aria-busy="true"><p className="text-sm text-muted-foreground">Carregando projetos…</p></div>;
  if(settings["visible"]===false)return null;
  const projects = rows.slice(0,typeof settings["limit"]==="number"?settings["limit"]:200);
  if(!projects.length)return <p className="py-8 text-sm text-muted-foreground">Nenhum projeto publicado.</p>;
  return <div>{typeof settings["title"]==="string"&&<h4 className="mb-3 font-display text-2xl">{settings["title"]}</h4>}{typeof settings["introduction"]==="string"&&<p className="mb-5 text-sm text-muted-foreground">{settings["introduction"]}</p>}<ProjectOrbitCarousel key={projects.map(p => p.id).join("|")} projects={projects} /></div>;
}