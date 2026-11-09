import {z} from "zod";
export const supportOperationSchema=z.object({
 id:z.string().uuid(),mode:z.enum(["reply","note","assignment"]),
 assignee:z.string().uuid().nullable(),
 status:z.enum(["recebido","em análise","aguardando usuário","em andamento","concluído"]),
 priority:z.string().trim().min(1).max(60),body:z.string().trim().max(10000),
}).refine(v=>v.mode==="assignment"||v.body.length>=5,{message:"Informe uma mensagem com pelo menos 5 caracteres.",path:["body"]});