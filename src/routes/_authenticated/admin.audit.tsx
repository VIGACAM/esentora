import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Audit } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/audit")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Auditoria — Central ESENTORA"},{name:"description",content:"Gestão de auditoria na Central ESENTORA."},{property:"og:title",content:"Auditoria — ESENTORA"},{property:"og:description",content:"Central administrativa de auditoria."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <Audit/>;}
