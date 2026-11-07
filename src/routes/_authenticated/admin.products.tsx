import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ContentEditor } from "@/components/admin/central/content-editor";
import { PageHeading } from "@/components/admin/central/overview";
export const Route=createFileRoute("/_authenticated/admin/products")({
 validateSearch:(s:Record<string,unknown>):{record?:string|undefined}=>({record:typeof s["record"]==="string"?s["record"]:undefined}),
 head:()=>({meta:[{title:"Produtos — Central ESENTORA"},{name:"description",content:"Gestão de produtos na Central ESENTORA."},{property:"og:title",content:"Produtos — ESENTORA"},{property:"og:description",content:"Central administrativa de produtos."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"},{name:"robots",content:"noindex"}]}),
 component:Page,
});
function Page(){const {record}=Route.useSearch();return <><PageHeading title="Produtos e serviços" description="Catálogo comercial existente. Preserve preços, regras e benefícios aprovados."/><ContentEditor section="produtos"/></>;}
