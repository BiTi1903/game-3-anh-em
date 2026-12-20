// The socket only relays brief movement updates and cache invalidations.
// Inventory, orders, seats, rewards and chat always use authenticated HTTP.
export async function openKitchenStream(ctx,db,code,protocol){
 const match=/^k([0-3])t([a-f0-9-]{36})$/.exec(protocol);
 if(!match)return new Response(null,{status:403});
 const id=Number(match[1]),now=Date.now();
 const row=await db.prepare("SELECT p0,p1,p2,p3 FROM rooms WHERE code=? AND phase='kitchen'").bind(code).first();
 const seat=JSON.parse(row?.['p'+id]||'null');
 if(!seat||seat.visit!==match[2]||seat.t<now-45000)return new Response(null,{status:403});
 const [client,server]=Object.values(new WebSocketPair());
 for(const ws of ctx.getWebSockets('k'+id))ws.close(1000,'replaced');
 ctx.acceptWebSocket(server,['k'+id,'kitchen']);
 server.serializeAttachment({kitchen:true,id,visit:seat.visit,code,checked:now});
 publish(ctx,server,{refresh:true});
 return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'kitchen-v1'}})
}
function publish(ctx,source,data){
 const message=JSON.stringify(data);
 for(const peer of ctx.getWebSockets('kitchen')){
  if(peer!==source&&peer.readyState===1)try{peer.send(message)}catch{peer.close(1011,'retry')}
 }
}
export function notifyExit(ctx,ws){publish(ctx,ws,{refresh:true})}
export async function relay(ctx,db,ws,meta,body){
 const now=Date.now();
 if(typeof body!=='string'||body.length>140)return ws.close(1008,'frame');
 if(body==='change'?now-meta.changed<120:now-meta.last<60)return;
 if(now-meta.checked>=16000){
  const row=await db.prepare("SELECT p0,p1,p2,p3 FROM rooms WHERE code=? AND phase='kitchen'").bind(meta.code).first();
  const seat=JSON.parse(row?.['p'+meta.id]||'null');
  if(!seat||seat.visit!==meta.visit||seat.t<now-45000)return ws.close(1008,'seat');
  meta.checked=now
 }
 if(body==='change'){
  meta.changed=now;publish(ctx,ws,{refresh:true})
 }else{
  let a;try{a=JSON.parse(body)}catch{return ws.close(1008,'position')}
  if(!Array.isArray(a)||a.length!==3||!a.every(Number.isFinite)||Math.abs(a[0])>5.5||Math.abs(a[1])>4.9||Math.abs(a[2])>7)return;
  meta.last=now;publish(ctx,ws,{id:meta.id,at:a})
 }
 ws.serializeAttachment(meta)
}
