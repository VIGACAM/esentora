import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { CRM } from "@/components/admin/central/crm";
export const Route=createFileRoute("/_authenticated/admin/members")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Membros — Central ESENTORA"},{name:"description",content:"Gestão de membros na Central ESENTORA."},{property:"og:title",content:"Membros — ESENTORA"},{property:"og:description",content:"Central administrativa de membros."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <CRM members record={record}/>;}
