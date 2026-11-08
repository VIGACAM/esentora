import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { DomainSettings } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/settings/projects")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Configurações de projetos — Central ESENTORA"},{name:"description",content:"Visibilidade e apresentação dos projetos ESENTORA."},{property:"og:title",content:"Configurações de projetos — ESENTORA"},{property:"og:description",content:"Configuração da seção pública de projetos autorais."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <DomainSettings domain="projects"/>;}
