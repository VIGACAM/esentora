export type Dated = {created_at:string};
export function inPeriod(date:string|null,from:string,to:string) { return !!date && date>=from && date<=to; }
export function financialTotals(orders: {amount:number;currency:string;status:string}[]) {
  return ["BRL","EUR"].map(currency=>({currency, paid:orders.filter(o=>o.currency===currency&&["paid","confirmed"].includes(o.status)).reduce((a,o)=>a+Number(o.amount),0), pending:orders.filter(o=>o.currency===currency&&o.status==="pending").reduce((a,o)=>a+Number(o.amount),0)}));
}
export function dailySeries(rows:Dated[],from:string,to:string) {
  const start=new Date(from); start.setUTCHours(0,0,0,0);
  const end=new Date(to); const result=[];
  for(let d=new Date(start);d<=end;d.setUTCDate(d.getUTCDate()+1)) {
    const key=d.toISOString().slice(0,10); result.push({date:key,count:rows.filter(r=>r.created_at.slice(0,10)===key).length});
    if(result.length>=366) break;
  }
  return result;
}