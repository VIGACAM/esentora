import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Overview } from "@/components/admin/central/overview";
export const Route=createFileRoute("/_authenticated/admin/")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Central de Comando — Central ESENTORA"},{name:"description",content:"Gestão de central de comando na Central ESENTORA."},{property:"og:title",content:"Central de Comando — ESENTORA"},{property:"og:description",content:"Central administrativa de central de comando."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <Overview/>;}
