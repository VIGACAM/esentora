import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Orders } from "@/components/admin/central/operations";
export const Route=createFileRoute("/_authenticated/admin/finance")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Financeiro — Central ESENTORA"},{name:"description",content:"Gestão de financeiro na Central ESENTORA."},{property:"og:title",content:"Financeiro — ESENTORA"},{property:"og:description",content:"Central administrativa de financeiro."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <Orders finance record={record}/>;}
