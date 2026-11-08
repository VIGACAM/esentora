import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { DomainSettings } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/settings/support")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Configurações de atendimento — Central ESENTORA"},{name:"description",content:"Categorias e prioridades do atendimento ESENTORA."},{property:"og:title",content:"Configurações de atendimento — ESENTORA"},{property:"og:description",content:"Configuração das opções de atendimento aos membros."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <DomainSettings domain="support"/>;}
