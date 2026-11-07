import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { DomainSettings } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/settings/projects")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Projetos autorais — Central ESENTORA"},{name:"description",content:"Gestão de projetos autorais na Central ESENTORA."},{property:"og:title",content:"Projetos autorais — ESENTORA"},{property:"og:description",content:"Central administrativa de projetos autorais."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <DomainSettings domain="projects"/>;}
