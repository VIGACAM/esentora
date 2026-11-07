import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Overview } from "@/components/admin/central/overview";
export const Route=createFileRoute("/_authenticated/admin/analytics")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Dados e relatórios — Central ESENTORA"},{name:"description",content:"Gestão de dados e relatórios na Central ESENTORA."},{property:"og:title",content:"Dados e relatórios — ESENTORA"},{property:"og:description",content:"Central administrativa de dados e relatórios."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <Overview analytics/>;}
