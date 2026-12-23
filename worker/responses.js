export const answer=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'no-store'}});
export const timedAnswer=(body,status)=>answer({...body,now:Date.now()},status);
export const error=(message,status=400)=>answer({error:message},status);
// The first row of a query, or null.
export const reader=db=>(query,...args)=>db.prepare(query).bind(...args).first();
export const limit=(x,n=3)=>Math.max(0,Math.min(n,Number(x)|0));
export const slots=[0,1,2,3,4];
