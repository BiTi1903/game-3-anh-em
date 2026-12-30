import {sessionId} from './access.js';
import {roomMember} from './social.js';
import {publicId} from './kick.js';
import {apartFrom} from './safety.js';

// Only the Worker receives the game session. Voice packets stay in memory and never go to D1.
export async function openVoice(request,env,kind,code){
 const [protocol,auth]=(request.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(s=>s.trim());
 if(protocol!=='voice-v1'||!auth?.startsWith('s'))return new Response(null,{status:401});
 const uid=await sessionId(new Request(request.url,{headers:{'X-Game-Session':auth.slice(1)}}),env.DB);
 if(!uid)return new Response(null,{status:401});
 const seat=await roomMember(env.DB,uid,code,kind);
 if(!seat)return new Response(null,{status:403});
 // Only internal requests reach the object. A new table of Caro keeps the same call.
 const key=seat.voiceKey;
 const headers={Upgrade:'websocket','Sec-WebSocket-Protocol':protocol,'X-Voice-Seat':JSON.stringify({uid,id:await publicId(uid),code,kind,key})};
 return env.VOICE.getByName(key).fetch('https://voice.invalid/connect',{headers})
}
export class RoomVoice{
 constructor(ctx,env){this.ctx=ctx;this.db=env.DB;this.rates=new Map()}
 peers(skip){
  return this.ctx.getWebSockets().filter(ws=>ws!==skip&&ws.readyState===1)
 }
 announce(skip){
  const peers=this.peers(skip),msg=String(peers.length);
  for(const peer of peers)try{peer.send(msg)}catch{}
 }
 // Two people kept apart by a block never hear each other. Only those present are
 // stored with the seat, because an attachment has little room.
 async apart(ws,seat){
  seat.id||=await publicId(seat.uid);
  const far=await apartFrom(this.db,seat.id);
  return far.size?this.peers(ws).map(p=>p.deserializeAttachment().id).filter(id=>far.has(id)):[]
 }
 async fetch(request){
  const seat=JSON.parse(request.headers.get('X-Voice-Seat'));
  const apart=await this.apart(null,seat);
  const taken=new Set(),dropped=new Set();
  for(const peer of this.peers()){
   const who=peer.deserializeAttachment();
   if(who.uid===seat.uid){dropped.add(peer);try{peer.close(1000,'replaced')}catch{}}
   else taken.add(who.slot)
  }
  const slot=[0,1,2,3,4].find(n=>!taken.has(n));
  if(slot===undefined)return new Response(null,{status:409});
  const [client,ws]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(ws);
  ws.serializeAttachment({...seat,apart,slot,checked:Date.now()});
  const active=this.peers().filter(p=>!dropped.has(p));
  const msg=String(active.length);
  for(const peer of active)try{peer.send(msg)}catch{}
  return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'voice-v1'}})
 }
 async webSocketMessage(ws,raw){
  if(raw!=='ping'&&(!(raw instanceof ArrayBuffer)||raw.byteLength!==1281))return ws.close(1009,'audio');
  const seat=ws.deserializeAttachment(),now=Date.now();
  const rate=this.rates.get(ws);
  if(!rate||now-rate.start>=1000)this.rates.set(ws,{start:now,count:1});
  else if(++rate.count>26)return;
  if(now-seat.checked>=8000){
   const member=await roomMember(this.db,seat.uid,seat.code,seat.kind);
   if(!member||member.voiceKey!==seat.key)return ws.close(1008,'left');
   seat.apart=await this.apart(ws,seat);seat.checked=now;ws.serializeAttachment(seat)
  }
  if(raw==='ping')return this.announce();
  // Sender indices are assigned by this room, never by a client.
  new Uint8Array(raw)[0]=seat.slot;
  for(const peer of this.peers(ws)){
   const other=peer.deserializeAttachment();
   if(now-other.checked>36000)peer.close(1008,'inactive');
   else if(!seat.apart?.includes(other.id)&&!other.apart?.includes(seat.id))try{peer.send(raw)}catch{}
  }
 }
 webSocketClose(ws){
  this.rates.delete(ws);
  try{ws.close(1000,'bye')}catch{}
  this.announce(ws)
 }
 webSocketError(ws){this.webSocketClose(ws)}
}
