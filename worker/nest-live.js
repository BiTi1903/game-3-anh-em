import {rideSpeed} from '../public/nest-data.js';
import {capacity,available,occupied} from '../public/nest-seats.js';
import {petLevel} from '../public/farm-rules-pets.js';
import {equippedPet} from '../public/nest-companions.js';
import {festMost} from '../public/nest-fest.js';
import {cheers,cues,isGala,shells} from '../public/nest-galas.js';
import {canPlay,validTune} from '../public/nest-music.js';
import {allowed,isShare,lockOf,shareOf} from '../public/nest-share.js';
// Who is in which home of Tổ Ấm right now. One object serves every home, so a
// player who crosses a bridge keeps the same connection. It passes on where
// people are and how they stand. Only the parties that are on are stored, so that
// one goes on while its owner is out. Nothing here touches a save.
import {sessionId} from './access.js';
import {publicId} from './kick.js';
import {cleanName,nameSql} from './names.js';
import {lookFor} from '../public/closet.js';

// Only this name is outside the six characters of a room code.
const streetKey='nest-street',partyKey='parties',protocol='nest-v1';
// Movement comes about eight times a second. A slow network delivers it in bursts.
const burst=24,rate=12,longest=900;
// A page says 'ping' every 25 seconds. A phone that fell asleep stops, and its player goes.
const asleep=80000;
export async function openNest(request,env){
 const [kind,auth]=(request.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(s=>s.trim());
 if(kind!==protocol||!auth?.startsWith('s'))return new Response(null,{status:401});
 const uid=await sessionId(new Request(request.url,{headers:{'X-Game-Session':auth.slice(1)}}),env.DB);
 // Name, clothes and pet come from the save, never from the page.
 const row=uid&&await env.DB.prepare("SELECT json_extract(data,'$.hero') AS hero,json_extract(data,'$.look') AS look,json_extract(data,'$.farm.hatched') AS hatched,json_extract(data,'$.farm.awakened') AS awakened,json_extract(data,'$.farm.fed') AS fed,json_extract(data,'$.farm.mastery') AS mastery,json_extract(data,'$.nest.look.pets') AS pets,json_extract(data,'$.nest.portals') AS portals,json_extract(data,'$.nest.galas') AS galas,json_extract(data,'$.nest.share') AS share,json_extract(data,'$.nest.allow') AS allow,json_extract(data,'$.friends') AS friends,"+nameSql+' AS name FROM player_saves WHERE id=?').bind(uid).first();
 if(!row)return new Response(null,{status:401});
 const list=text=>{const v=JSON.parse(text||'[]');return Array.isArray(v)?v:[]};
 const hero=row.hero===1?1:0,look=lookFor(hero,list(row.look)),pet=equippedPet(look,list(row.hatched));
 const guest={id:await publicId(uid),name:cleanName(row.name,'Tân binh'),hero,look,pet:null,dog:null,portals:list(row.portals),galas:list(row.galas),share:shareOf(row.share),friends:list(row.friends).slice(0,24),allow:allowed(list(row.allow))};
 if(pet){
  const fed=JSON.parse(row.fed||'{}'),mastery=JSON.parse(row.mastery||'{}')?.[pet];
  guest.dog=[pet,list(row.awakened).includes(pet)?10:petLevel({farm:{fed}},pet)-1];
  if(Number.isInteger(mastery)&&mastery>0)guest.dog.push(Math.min(4,mastery));
  if(row.pets!==0)guest.pet=guest.dog
 }
 return env.ARENAS.getByName(streetKey).fetch('https://nest.invalid/nest',{headers:{Upgrade:'websocket','X-Nest-Guest':encodeURIComponent(JSON.stringify(guest))}})
}

const homeId=/^[0-9a-f]{10}$/,itemId=/^\w{1,20}$/;
// How somebody stands: the kind, the floor, and then only numbers. A ship may be far out,
// beyond the last of the homes in sight.
const afar=400;
export const validPose=p=>Array.isArray(p)&&p.length>=6&&p.length<=36&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<10000)&&[0,1,2,3].includes(p[0])&&Math.abs(p[2])<afar&&Math.abs(p[3])<80&&Math.abs(p[4])<afar;
const validItem=q=>Array.isArray(q)&&typeof q[0]==='string'&&itemId.test(q[0])&&(q.length===5||(q.length===6||q.length===7&&[0,1,2].includes(q[6]))&&Number.isInteger(q[5])&&q[5]>=0&&q[5]<capacity(q[0]))&&q.slice(1).every(v=>Number.isFinite(v)&&Math.abs(v)<1000);
// A vehicle and so many numbers: where it stands or stood.
const isVehicle=(q,n)=>Array.isArray(q)&&q.length===n+1&&typeof q[0]==='string'&&Object.hasOwn(rideSpeed,q[0])&&q.slice(1).every(v=>Number.isFinite(v)&&Math.abs(v)<1000);
export class NestStreet{
 constructor(ctx){
  this.ctx=ctx;this.known=new Map();this.rates=new Map();this.swept=0;this.parties=new Map();this.heat=new Map();
  const {storage}=ctx;
  if(storage)ctx.blockConcurrencyWhile(async()=>{for(const [id,end,kind='home',need=10] of await storage.get(partyKey)||[])this.parties.set(id,{end,kind,need})});
  // Answered without waking the object up.
  const Pair=globalThis.WebSocketRequestResponsePair;if(Pair)ctx.setWebSocketAutoResponse(new Pair('ping','pong'))
 }
 // When the party at a home ends, or 0. It belongs to the home, not to a connection.
 // `kind` is one of nest-galas.js, `need` how often each guest cheers for the big show.
 party(id,now=Date.now()){const end=this.parties.get(id)?.end||0;return end>now?end:0}
 setParty(id,end,kind='home',need=10){
  const now=Date.now();if(end)this.parties.set(id,{end,kind,need});else this.parties.delete(id);
  for(const [k,v] of this.parties)if(v.end<=now)this.parties.delete(k);
  for(const k of this.heat.keys())if(!this.parties.has(k))this.heat.delete(k);
  this.ctx.storage?.put(partyKey,[...this.parties].map(([k,v])=>[k,v.end,v.kind,v.need]))
 }
 // Everybody at a party warms it up, `n` cheers at once. At 100 all of them get the big show.
 warm(home,n,all){
  const inside=all.filter(q=>q.who.at===home).length||1,need=this.parties.get(home).need,heat=(this.heat.get(home)||0)+100*n/need/inside,full=heat>=99.5;
  this.heat.set(home,full?0:heat);
  const seed=Math.floor(Math.random()*1e6);
  for(const q of all)if(q.who.at===home)this.send(q.ws,{heat:full?0:Math.round(heat),at:this.name(home,q.who),...(full?{show:seed}:{})});else if(full&&sees(q.who,home))this.send(q.ws,{heat:0,show:seed,at:this.name(home,q.who)})
 }
 // Everybody who is connected. After a rest the object reads them from their sockets.
 people(){
  return this.ctx.getWebSockets('nest').filter(ws=>ws.readyState===1).map(ws=>{
   let who=this.known.get(ws);if(!who){who=ws.deserializeAttachment();this.known.set(ws,who)}
   return {ws,who}
  }).filter(q=>!q.who.gone)
 }
 sweep(now){
  if(now-this.swept<10000)return;this.swept=now;
  for(const {ws,who} of this.people())if(now-Math.max(who.since,+(this.ctx.getWebSocketAutoResponseTimestamp?.(ws)||0))>asleep){this.leave(ws);try{ws.close(1001,'asleep')}catch{}}
 }
 keep(ws,who){this.known.set(ws,who);ws.serializeAttachment(who)}
 send(ws,data){try{ws.send(JSON.stringify(data))}catch{}}
 open(request){
  const who=JSON.parse(decodeURIComponent(request.headers.get('X-Nest-Guest')));
  this.sweep(Date.now());
  // One account stands in one place. The page that was opened last counts.
  for(const old of this.people())if(old.who.id===who.id){this.leave(old.ws);try{old.ws.close(4000,'replaced')}catch{}}
  const [client,ws]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(ws,['nest']);
  this.keep(ws,{nest:true,...who,at:null,by:[],p:null,it:null,seen:0,since:Date.now()});
  return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':protocol}})
 }
 // A list gets presence only. Resolve the actual home again on each Tele tap.
 locate({me,ids,target,portals}){
  this.sweep(Date.now());
  const people=this.people(),caller=target&&people.find(q=>q.who.id===me);
  if(caller&&Array.isArray(portals))this.keep(caller.ws,{...caller.who,portals});
  const live=people.map(q=>q.who).filter(w=>w.id!==me&&w.at&&w.p&&Number.isInteger(w.p[1])&&w.p[1]>=0);
  if(!target)return {inside:live.filter(w=>ids.includes(w.id)).map(w=>w.id)};
  const friend=live.find(w=>w.id===target);
  if(!friend)return null;
  const [,f,x,,z]=friend.p;
  return {at:friend.at===me?'':friend.at,f,x,z,name:friend.name}
 }
 // A player's own home has no name for that player.
 name(home,to){return home===to.id?'':home}
 shown(who,to){const {id,name,hero,look,pet,p,it}=who;return {in:{id,name,hero,look,pet,p,it,at:this.name(who.at,to)}}}
 // Only the public id. The usual home visit enforces which data may be seen.
 // `galas`: the kinds of party the owner has by now. The one they asked for a moment
 // before their purchase was saved begins with that.
 changed(home,galas=null){
  if(galas!==null)for(const {ws,who} of this.people())if(who.id===home){
   const own=galas.split(',').filter(isGala);this.keep(ws,{...who,galas:own});
   const p=this.parties.get(home);if(who.want&&p&&p.kind!==who.want&&own.includes(who.want)){
    this.setParty(home,p.end,who.want,p.need);const now=Date.now(),all=this.people();
    for(const q of all)if(q.who.id===home||sees(q.who,home))this.send(q.ws,this.feast(home,q.who,now))
   }
  }
  for(const {ws,who} of this.people())if(who.id!==home&&sees(who,home))this.send(ws,{changed:home})
 }
 // Two owners joined their homes, or parted, or one asked the other. homes: every home
 // whose neighbours are different now.
 linked({to,news,id,name,homes}){
  let heard=false;
  for(const {ws,who} of this.people()){
   if(who.id===to){heard=true;this.send(ws,{link:news,id,name})}
   else if(homes.includes(who.id)&&who.id!==id)this.send(ws,{link:'move'})
  }
  for(const h of homes)this.changed(h);
  return heard
 }
 message(ws,raw){
  if(typeof raw!=='string'||raw.length>longest)return ws.close(1009,'frame');
  const now=Date.now(),r=this.rates.get(ws)||{left:burst,at:now};
  r.left=Math.min(burst,r.left+(now-r.at)/1000*rate)-1;r.at=now;this.rates.set(ws,r);if(r.left<0){r.left=0;return}
  let d;try{d=JSON.parse(raw)}catch{return ws.close(1008,'json')}
  this.sweep(now);
  const all=this.people(),me=all.find(q=>q.ws===ws)?.who;
  if(!me||!d||typeof d!=='object')return;
  if(d.horn===true||d.engine===true){
   // Use the accepted driver's pose, never an arbitrary sound from the page.
   if(!me.at||me.p?.[0]!==3||me.p.length!==36||me.it?.[5]!==0||!Object.hasOwn(rideSpeed,me.it[0]))return;
   const horn=d.horn===true,key=horn?'honked':'started';
   if(now-(me[key]||0)<(horn?450:1800))return;
   this.keep(ws,{...me,[key]:now});
   for(const q of all)if(q.ws!==ws&&sees(q.who,me.at))this.send(q.ws,{[horn?'horn':'engine']:me.it[0],at:this.name(me.at,q.who)});
   return
  }
  // The owner got off at another place. Whoever sees the home moves their copy at once.
  if(d.parked!==undefined){
   if(me.at!==me.id||!isVehicle(d.parked,7))return;
   for(const q of all)if(q.ws!==ws&&sees(q.who,me.id))this.send(q.ws,{parked:d.parked,at:me.id});
   return
  }
  // The owner is out with a vehicle of their home, or no longer (null).
  if(d.away!==undefined){
   if(d.away!==null&&!isVehicle(d.away,2))return;
   this.keep(ws,{...me,away:d.away});
   for(const q of all)if(q.ws!==ws&&sees(q.who,me.id))this.send(q.ws,{away:d.away,at:me.id});
   return
  }
  // The pet goes home to rest, or comes along again. Which pet it is stays with the save.
  if(typeof d.pets==='boolean'){
   const next={...me,pet:d.pets&&me.dog||null};if(!next.pet===!me.pet)return;
   this.keep(ws,next);
   for(const q of all)if(q.ws!==ws&&me.p&&sees(q.who,me.at))this.send(q.ws,this.shown(next,q.who));
   return
  }
  if(d.notes!==undefined){
   // Only whoever is at an instrument is heard, by the others in the same home.
   if(!me.at||!canPlay(me.it?.[0])||!validTune(d))return;
   for(const q of all)if(q.ws!==ws&&q.who.at===me.at)this.send(q.ws,{tune:d.notes,t:d.t,song:d.song,by:me.id,on:me.it[0]});
   return
  }
  if(d.flash){
   if(!me.at||!me.p||now-(me.flashed||0)<1500)return;
   const effect=me.portals?.includes(d.flash)?d.flash:'mist';
   this.keep(ws,{...me,flashed:now});
   for(const q of all)if(q.ws!==ws&&q.who.at===me.at)this.send(q.ws,{flash:effect,at:this.name(me.at,q.who),p:me.p.slice(0,5)});
   return
  }
  // The owner opens a party for so many seconds, or ends it with 0. It goes
  // on while they are out, and they hear how much is left when they come home.
  if(d.party!==undefined){
   if(!Number.isInteger(d.party)||d.party<0||d.party>festMost||d.kind!==undefined&&!isGala(d.kind))return;
   const want=d.kind||'home',need=Number.isInteger(d.need)&&d.need>1&&d.need<=60?d.need:10;
   this.keep(ws,{...me,want});
   this.setParty(me.id,d.party?now+d.party*1000:0,want==='home'||me.galas?.includes(want)?want:'home',need);
   for(const q of all)if(q.ws!==ws&&sees(q.who,me.id))this.send(q.ws,this.feast(me.id,q.who,now));
   this.permit(me,all);return
  }
  // A rocket is only for a party, from whoever is there.
  if(d.works!==undefined){
   if(!Number.isInteger(d.works)||d.works<0||d.works>1e6||!this.party(me.at,now)||now-(me.fired||0)<900)return;
   this.keep(ws,{...me,fired:now});this.warm(me.at,1,all);
   for(const q of all)if(q.ws!==ws&&sees(q.who,me.at))this.send(q.ws,{works:d.works,at:this.name(me.at,q.who)});
   return
  }
  // A cheer is for everybody in the same home.
  if(d.cheer!==undefined){
   if(!Number.isInteger(d.cheer)||!cheers[d.cheer]||!this.party(me.at,now)||!me.p||now-(me.cheered||0)<400)return;
   this.keep(ws,{...me,cheered:now});
   for(const q of all)if(q.ws!==ws&&q.who.at===me.at)this.send(q.ws,{cheer:d.cheer,by:me.id,at:this.name(me.at,q.who)});
   this.warm(me.at,1,all);return
  }
  // What the host alone has at hand: a chosen rocket, flames, paper rain, other lights.
  if(d.cue!==undefined){
   if(!cues.includes(d.cue)||!Number.isInteger(d.v)||d.v<0||d.v>1e7||d.cue==='shell'&&!shells[d.v%10]||me.at!==me.id||!this.party(me.id,now)||now-(me.cued||0)<900)return;
   this.keep(ws,{...me,cued:now});
   for(const q of all)if(q.ws!==ws&&sees(q.who,me.id))this.send(q.ws,{cue:d.cue,v:d.v,at:this.name(me.id,q.who)});
   this.warm(me.id,1,all);return
  }
  // The owner chose anew who may use the things at home. Guests there hear it now.
  if(d.share!==undefined){
   if(!isShare(d.share))return;
   const host={...me,share:d.share,allow:d.allow===undefined?me.allow:allowed(d.allow)};
   if(host.share===me.share&&String(host.allow)===String(me.allow))return;
   this.keep(ws,host);this.permit(host,all);
   return
  }
  const next={...me};
  if(d.p!==undefined){if(!validPose(d.p)||d.it&&!validItem(d.it))return;next.p=d.p;next.it=d.it||null}
  // Resolve simultaneous taps here before publishing either conflicting pose.
  // Occupancy lives only as long as this connection's current pose.
  if(d.at!==undefined){
   const real=v=>v===''?me.id:typeof v==='string'&&homeId.test(v)?v:null;
   next.at=real(d.at);next.by=next.at?(Array.isArray(d.by)?d.by:[]).slice(0,4).map(real).filter(Boolean):[];
   if(!d.p)next.it=null;
   // Whoever calls on a home counts its owner as a friend, like known-friends.js.
   // Someone who only looks at a home of the weekly board does not.
   if(!d.tour&&next.at&&next.at!==me.id)next.friends=[next.at,...(me.friends||[]).filter(id=>id!==next.at)].slice(0,24)
  }
  if(next.at&&next.it?.length>=6){
   const [id,,,x,z,seat]=next.it;
   let mask=0;
   for(const q of all)if(q.ws!==ws&&q.who.at===next.at)mask|=occupied(q.who.it,q.who.p?.[1],id,x,z,next.p[1]);
   // What its owner is driving in another home cannot be driven here as well.
   const away=next.at!==me.id&&all.find(q=>q.who.id===next.at)?.who.away;
   const free=away&&occupied([away[0],0,0,away[1],away[2]],0,id,x,z,next.p[1])?-1:available(id,mask,seat);
   if(free!==seat){this.send(ws,{seat:free,it:next.it,f:next.p[1]});return}
  }
  if(d.at===undefined){
   if(!next.p)return;
   this.keep(ws,next);
   for(const q of all)if(q.ws!==ws&&sees(q.who,next.at))this.send(q.ws,{id:next.id,p:next.p,it:next.it||undefined});
   return
  }
  this.keep(ws,next);
  for(const q of all)if(q.ws!==ws){
   this.tell(q.ws,q.who,me,q.who,next);
   this.tell(ws,me,q.who,next,q.who)
  }
  for(const {who} of all)if(who.id!==me.id&&who.away&&sees(next,who.id)&&!sees(me,who.id))this.send(ws,{away:who.away,at:who.id});
  for(const id of this.parties.keys())if(this.party(id,now)&&sees(next,id)&&!sees(me,id))this.send(ws,this.feast(id,next,now));
  if(next.at&&next.at!==me.at&&next.at!==me.id){
   const host=all.find(q=>q.who.id===next.at)?.who;
   if(host||this.party(next.at,now))this.permit(host||{id:next.at},[{ws,who:next}]);
   this.permit(next,all)
  }
  this.count()
 }
 feast(id,to,now){return {party:Math.max(0,this.party(id,now)-now),at:this.name(id,to),kind:this.parties.get(id)?.kind,heat:Math.round(this.heat.get(id)||0)}}
 // Who gives a party now, for an invitation.
 feasting(id){return !!this.party(id)}
 // Tell guests in this owner's home whether they may use its things.
 permit(host,list){
  // During a party everybody inside may use them.
  const share=this.party(host.id)?'all':host.share;
  for(const {ws,who} of list)if(who.id!==host.id&&who.at===host.id)this.send(ws,{locked:lockOf(share,host.friends,who.id,host.allow),at:host.id})
 }
 // What changes for one viewer when a viewer or the person in view has moved.
 tell(ws,viewer,person,viewerNow,personNow){
  const was=sees(viewer,person.at),is=sees(viewerNow,personNow.at);
  if(is&&(!was||person.at!==personNow.at))this.send(ws,this.shown(personNow,viewerNow));
  else if(was&&!is)this.send(ws,{out:person.id})
 }
 // Nobody needs the steps of a player whom nobody sees.
 count(){
  const all=this.people();
  for(const {ws,who} of all){
   const seen=all.filter(q=>q.ws!==ws&&sees(q.who,who.at)).length;
   if(seen!==who.seen){this.keep(ws,{...who,seen});this.send(ws,{seen})}
  }
 }
 leave(ws){
  const who=this.known.get(ws)||ws.deserializeAttachment();this.rates.delete(ws);
  if(!who||who.gone)return;
  try{this.keep(ws,{...who,gone:true})}catch{}
  for(const q of this.people())if(q.ws!==ws&&sees(q.who,who.at))this.send(q.ws,{out:who.id});
  if(who.away)for(const q of this.people())if(q.ws!==ws&&sees(q.who,who.id))this.send(q.ws,{away:null,at:who.id});
  this.count()
 }
 close(ws){this.leave(ws);this.known.delete(ws)}
}
const sees=(who,home)=>!!home&&(who.at===home||who.by.includes(home));
