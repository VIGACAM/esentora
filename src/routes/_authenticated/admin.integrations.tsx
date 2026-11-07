import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { SystemRegistry } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/integrations")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Sistema e integrações — Central ESENTORA"},{name:"description",content:"Gestão de sistema e integrações na Central ESENTORA."},{property:"og:title",content:"Sistema e integrações — ESENTORA"},{property:"og:description",content:"Central administrativa de sistema e integrações."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <SystemRegistry/>;}
