import {useQuery} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {getAdminAccess} from "@/lib/admin/central.functions";
import {canAccess} from "@/lib/admin/registry";
export function useAdminPermission(module:string,action="edit") {
 const fn=useServerFn(getAdminAccess);const q=useQuery({queryKey:["admin-access"],queryFn:()=>fn()});
 return !!q.data&&canAccess(q.data.superAdmin,q.data.permissions,module,action);
}