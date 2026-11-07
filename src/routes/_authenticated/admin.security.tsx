import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Security } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/security")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Segurança e permissões — Central ESENTORA"},{name:"description",content:"Gestão de segurança e permissões na Central ESENTORA."},{property:"og:title",content:"Segurança e permissões — ESENTORA"},{property:"og:description",content:"Central administrativa de segurança e permissões."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <Security/>;}
