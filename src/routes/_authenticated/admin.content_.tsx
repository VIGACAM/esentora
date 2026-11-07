import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ContentEditor } from "@/components/admin/central/content-editor";
import { PageHeading } from "@/components/admin/central/overview";
export const Route=createFileRoute("/_authenticated/admin/content_")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Conteúdo — Central ESENTORA"},{name:"description",content:"Gestão de conteúdo na Central ESENTORA."},{property:"og:title",content:"Conteúdo — ESENTORA"},{property:"og:description",content:"Central administrativa de conteúdo."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <><PageHeading title="Conteúdo e experiências" description="Textos, imagens e versões da landing page."/><ContentEditor/></>;}
