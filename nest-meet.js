// Meeting other players. This part tells the server where the player stands and
// brings in whoever is in the same home or in one of the homes beside it.
import {hornOf,startOf} from './nest-acts.js?v=bbbba097ffe5';
import {canRide} from './nest-play.js?v=bbbba097ffe5';
const beat=120,idle=3000,greetAgain=300000;
export function nestMeet(app){
 const {ui,offline,session,tone,toast}=app;
 const greeted=new Map();
 let arrival=null;
 function announceArrival(){arrival={key:ui.state.portal,home:at(),until:Date.now()+4000}}
 let ws=null,next=0,wait=3000,place='',told='',sent=0,seen=0,last=null,pinged=0,asleep=0,came=0,over=false,trip='null';
 // Where the player is: '' is their own home. A room built for a guest is private.
 const at=()=>ui.ctx.kind==='job'?null:ui.ctx.id||'';
 // On a walk others see every step. While somebody builds they stand where they were.
 const pose=()=>{
  if(ui.scene.playing?.waiting!==undefined&&!ui.scene.playing.b)return null;
  if(ui.mode==='walk')last=ui.scene.pose()||last;
  else if(last?.it)last={p:[0,...last.p.slice(1,6)],it:null};
  return last
 };
 const say=d=>{if(ws?.readyState!==1)return false;ws.send(JSON.stringify(d));return true},tellShare=()=>say({share:ui.state.share,allow:ui.state.allow}),tellPets=()=>say({pets:!!ui.state.look.pets});
 function motor(horn){
  if(ws?.readyState!==1||ws.bufferedAmount>4096||at()===null||ui.mode!=='walk')return;
  // The first honk can precede the next movement tick or follow a bridge crossing.
  const q=pose();if(!q?.it)return;
  if(place!==JSON.stringify([at(),ui.scene.beside]))tick();
  ws.send(JSON.stringify(q));ws.send(JSON.stringify(horn?{horn:true}:{engine:true}))
 }
 // A vehicle of the player's own home stands elsewhere now. Visitors hear it before
 // the next pose, so that it is there when they see the player get off.
 function tellParked(from,it){if(at()==='')say({parked:[it.id,from.x,from.z,it.x,it.z,it.r,it.y,it.t||0].map(v=>typeof v==='number'?Math.round(v*1000)/1000:v)})}
 // Their own vehicle is in another home: its place at home is empty meanwhile.
 function tellTrip(){
  const {kind,foreign,it,was}=ui.scene.playing||{},now=JSON.stringify(kind==='ride'&&foreign?[it.id,...[was.x,was.z].map(v=>Math.round(v*1000)/1000)]:null);
  if(now!==trip){trip=now;ws.send('{"away":'+now+'}')}
 }
 // Notes only leave when somebody is there to hear them.
 function sendNotes(d){if(ws?.readyState===1&&seen&&ws.bufferedAmount<4096&&at()!==null)ws.send(JSON.stringify(d))}
 function drop(){const old=ws;ws=null;place=told='';trip='null';seen=0;ui.scene?.crowd.clear();if(old)try{old.close()}catch{}}
 function connect(now){
  next=now+wait;wait=Math.min(60000,wait*2);
  const url=new URL('/api/live/nest','https://chibi-blast-dao-may.lebaothien19032003.workers.dev');url.protocol=url.protocol==='https:'?'wss:':'ws:';
  let socket;try{socket=new WebSocket(url,['nest-v1','s'+session()])}catch{return}
  ws=socket;pinged=now;
  // The save may still be on its way, so the choice of the owner goes along.
  socket.onopen=()=>{if(ws===socket){wait=3000;tellShare();tellPets();app.tellParty()}};
  socket.onclose=e=>{if(ws!==socket)return;drop();next=Date.now()+wait;
   // The same account was opened somewhere else and is there now.
   if(e.code===4000)over=true};
  socket.onmessage=e=>{if(ws===socket&&e.data!=='pong')try{hear(JSON.parse(e.data))}catch(error){console.error(error);socket.close()}}
 }
 function hear(d){
  const {crowd}=ui.scene;
  if(d.changed){app.changedHome(d.changed);return}
  if(d.link){app.hearLink(d);return}
  if(d.parked){app.parkedAt(d.at,d.parked);return}
  if(d.away!==undefined){crowd.away(d.at,d.away);return}
  if(d.party!==undefined){app.hearParty(d.at,d.party,d.kind,d.heat);return}
  if(d.heat!==undefined){app.hearHeat(d.at,d.heat,d.show);return}
  if(d.cheer!==undefined){app.hearCheer(d.at,d.cheer,d.by);return}
  if(d.cue!==undefined){app.hearCue(d.at,d.cue,d.v);return}
  if(d.works!==undefined){app.hearWorks(d.at,d.works);return}
  if(d.horn||d.engine){
   const id=d.horn||d.engine;
   if(!document.hidden&&at()!==null&&(d.at===at()||ui.scene.beside.includes(d.at))&&canRide(id))tone(d.horn?hornOf(id):startOf(id));
   return
  }
  if(d.tune){app.overhear(d);return}
  if(d.seat!==undefined){
   const play=ui.scene.playing||ui.scene.hero?.rest;
   if(!play||play.show||play.seat!==d.it[5]||play.it.id!==d.it[0]||play.it.f!==d.f||Math.hypot(play.it.x-d.it[3],play.it.z-d.it[4])>.01)return;
   if(d.seat>0&&play.r&&ui.outing.share(d.seat)){
    toast('Bạn ngồi ghế phụ nhé!');told='';place='';return
   }
   if(d.seat<0||play.r){
    if(play.kind==='ride')ui.outing.cut();else if(play.kind)ui.outing.off();else ui.scene.stand(ui.scene.ways().reach(play.it.f,play.it.x,play.it.z));
    toast('Chỗ này đã có bạn dùng. Chọn chỗ khác nhé!')
   }else if(!play.kind)ui.scene.rest(play.it,d.seat,true);
   else play.seat=d.seat;
   told='';place='';return
  }
  if(d.locked!==undefined){if(d.at===at())app.lockTo(d.locked);return}
  if(d.flash){
   if(d.at===at()&&d.p[1]===ui.scene.view.f){
    app.flash(d.flash,{x:d.p[2],y:d.p[3],z:d.p[4]},false);
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)crowd.drop(d.p[2],d.p[4],app.landing(d.flash))
   }
  }else if(d.in){crowd.enter(d.in);greet(d.in)}
  else if(d.out)crowd.leave(d.out);
  else if(d.id)crowd.move(d.id,d.p,d.it);
  else if('seen' in d){if(d.seen>seen)told='';seen=d.seen}
 }
 function greet({id,name,at:home}){
  if(home!==at()||Date.now()-(greeted.get(id)||0)<greetAgain)return;
  greeted.set(id,Date.now());if(ui.sheetName||ui.guide?.on)return;
  tone('tab',2);toast(app.mine()?name+' đang ở nhà bạn.':name+' cũng đang ở đây.')
 }
 // Everybody comes in through the same door. The last one steps aside.
 function makeRoom(){
  const h=ui.scene.hero,near=ui.scene.crowd.guests();
  if(!h||h.path.length||h.rest||!near.some(q=>Math.abs(q.y-h.y)<1&&Math.hypot(q.x-h.x,q.z-h.z)<.7))return;
  came=0;const to=ui.scene.ways().beside(h.f,h.x,h.z,[h,...near]);if(to)ui.scene.go(h.f,to.x,to.z)
 }
 function tick(){
  if(!ui.alive||!ui.scene||ui.arriving||over)return;
  const now=Date.now();
  // A page out of sight stands still. After a while it lets go, and comes back later.
  if(document.hidden){asleep||=now;if(ws&&now-asleep>20000)drop();return}
  asleep=0;const here=at();ui.scene.crowd.settle(here??'');
  if(!ws){if(here!==null&&now>=next)connect(now);return}
  if(ws.readyState!==1)return;
  if(ui.mode==='walk'&&now-came<4000)makeRoom();
  if(now-pinged>25000){pinged=now;ws.send('ping')}
  if(ws.bufferedAmount>4096)return;
  const spot=JSON.stringify([here,ui.scene.beside]),q=pose(),said=JSON.stringify(q);
  tellTrip();
  // Recover saves missed while away or while the bridge was loading.
  if(spot!==place&&here!==null&&q){
   const [old,by]=place?JSON.parse(place):[null,[]];
   // The server tells anew about every home that has just come into sight.
   const known=old===null?[]:[old,...by],sight=[here,...ui.scene.beside];ui.scene.crowd.forget(id=>known.includes(id)&&sight.includes(id));
   for(const id of sight)if(id&&(old!==here||!by.includes(id)&&id!==here))app.changedHome(id)
  }
  if(arrival){
   const {home,key,until}=arrival;arrival=null;
   if(q&&home===here&&here!==null&&now<until){
    if(spot!==place)ws.send(JSON.stringify({at:here,tour:ui.ctx.tour,by:ui.scene.beside,...q}));
    ws.send(said);ws.send(JSON.stringify({flash:key}));
    place=spot;told=said;sent=came=now;return
   }
  }
  if(spot!==place){
   if(here!==null&&!q)return;
   if(place.split(',')[0]!==spot.split(',')[0])came=now;
   place=spot;told=said;sent=now;ws.send(JSON.stringify({at:here,tour:ui.ctx.tour,by:ui.scene.beside,...here===null?{}:q}));return
  }
  // Nobody is watching: a word now and then, so that a guest finds the player in place.
  if(here===null||!q||said===told||!seen&&now-sent<idle)return;
  told=said;sent=now;ws.send(JSON.stringify(q))
 }
 const timer=offline||!session||typeof WebSocket==='undefined'?0:setInterval(tick,beat);
 function partWays(){clearInterval(timer);drop()}
 return {say,partWays,announceArrival,tellShare,tellPets,tellParked,motor,sendNotes};
}
