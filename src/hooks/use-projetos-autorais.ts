import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminProjects, getPublicProjects } from "@/lib/authorial-projects.functions";
export function useProjetosAutorais({ all = false }: { all?: boolean } = {}) {
  const read = useServerFn(all ? getAdminProjects : getPublicProjects);
  const query = useQuery({ queryKey: ["authorial-projects", all], queryFn: () => read(), refetchInterval: 30 * 60 * 1000 });
  return { rows: query.data ?? [], loading: query.isPending, error: query.error, reload: query.refetch };
}