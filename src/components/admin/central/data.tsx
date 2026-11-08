import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCentralData } from "@/lib/admin/central.functions";
import type { ModuleId } from "@/lib/admin/registry";
import { Button } from "@/components/ui/button";
export type CentralData=Awaited<ReturnType<typeof getCentralData>>;
export function useCentralData(module:ModuleId,record?:string) {
  const fn=useServerFn(getCentralData);
  return useQuery({queryKey:["central",module,record],queryFn:()=>fn({data:{module,record}})});
}
export function DataState({query}:{query:ReturnType<typeof useCentralData>}) {
  if(query.error)return <div role="alert" className="border-l-2 border-destructive p-5"><p>{query.error.message}</p><Button className="mt-4" onClick={()=>query.refetch()}>Tentar novamente</Button></div>;
  return <div aria-busy="true" className="space-y-4 py-8"><div className="h-6 w-52 animate-pulse rounded bg-muted"/><div className="h-32 animate-pulse rounded bg-muted"/></div>;
}