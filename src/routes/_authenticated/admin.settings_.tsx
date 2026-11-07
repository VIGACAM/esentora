import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { SettingsHome } from "@/components/admin/central/system";
export const Route=createFileRoute("/_authenticated/admin/settings_")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Configurações — Central ESENTORA"},{name:"description",content:"Gestão de configurações na Central ESENTORA."},{property:"og:title",content:"Configurações — ESENTORA"},{property:"og:description",content:"Central administrativa de configurações."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <SettingsHome/>;}
