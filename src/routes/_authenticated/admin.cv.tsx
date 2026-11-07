import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Materials } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/cv")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Currículos — Central ESENTORA"},{name:"description",content:"Gestão de currículos na Central ESENTORA."},{property:"og:title",content:"Currículos — ESENTORA"},{property:"og:description",content:"Central administrativa de currículos."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <Materials cv/>;}
