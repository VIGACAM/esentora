import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Community } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/community")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Comunidade — Central ESENTORA"},{name:"description",content:"Gestão de comunidade na Central ESENTORA."},{property:"og:title",content:"Comunidade — ESENTORA"},{property:"og:description",content:"Central administrativa de comunidade."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <Community/>;}
