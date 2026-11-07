import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { CRM } from "@/components/admin/central/crm";
export const Route=createFileRoute("/_authenticated/admin/crm")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"CRM 360° — Central ESENTORA"},{name:"description",content:"Gestão de crm 360° na Central ESENTORA."},{property:"og:title",content:"CRM 360° — ESENTORA"},{property:"og:description",content:"Central administrativa de crm 360°."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <CRM record={record}/>;}
