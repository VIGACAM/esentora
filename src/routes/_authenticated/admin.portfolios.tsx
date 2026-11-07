import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Materials } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/portfolios")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Perfis e portfólios — Central ESENTORA"},{name:"description",content:"Gestão de perfis e portfólios na Central ESENTORA."},{property:"og:title",content:"Perfis e portfólios — ESENTORA"},{property:"og:description",content:"Central administrativa de perfis e portfólios."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <Materials/>;}
