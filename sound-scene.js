import {airs,song} from './sound-list.js?v=390bff94b0d8';
import {mixer} from './score.js?v=390bff94b0d8';
// What plays quietly behind the place on screen: our song in the lobby, birds in
// a garden, crickets at night, the weather in Tổ Ấm. It follows the page, so a
// new screen needs no wiring, and it uses the "Nhạc nền" slider. Mazes and
// shooting keep their own music. No weather or waves are heard in the lobby.
const worlds=['garden','garden','garden','snow','night','beach','fire','snow'];
const skies={sang:'garden',chieu:'garden',toi:'night',mua:'rain',bao:'storm',tuyet:'snow'};
export function sceneOf(doc){
 const up=selector=>{const el=doc.querySelector(selector);return el&&!el.closest('[hidden]')?el:null};
 if(doc.hidden||doc.querySelector('dialog[open] video'))return '';
 const guard=up('.guard');if(guard)return worlds[guard.dataset.world]||'garden';
 const nest=up('.nest');if(nest)return skies[nest.dataset.sky]||'garden';
 if(up('.lagoon'))return 'sea';
 if(up('.fame'))return 'song';
 return up('#lobby')?'song':''
}
// What the player is about to need, so that the first tap there is not late.
export function packsFor(doc){
 const up=selector=>{const el=doc.querySelector(selector);return el&&!el.closest('[hidden]')};
 if(up('.guard'))return ['guard','boss','farm'];
 if(up('.nest'))return ['kitchen','farm','tune'];
 if(up('.lagoon'))return ['farm'];
 if(up('.fame'))return [];
 if(up('#kitchen'))return ['kitchen'];
 if(up('#battle')||up('#maze')||up('#colorGame')||up('#duels')||up('#tableGames'))return ['games'];
 return doc.querySelector('#modal[open] .skyFarm')?['farm']:[]
}
export function sceneAir(doc,audio,user,bank,moved=()=>{}){
 let now='',seen='',near='',playing=null,timer,turn=0;
 // Leaving a place takes its sound away within half a second.
 function stop(){
  if(!playing)return;
  const {bus,sources,ctx}=playing,at=ctx.currentTime;playing=null;
  if(!bus)return;
  bus.gain.setTargetAtTime(0,at,.13);
  for(const source of sources)source.stop(at+.8);
  setTimeout(()=>bus.disconnect(),1200)
 }
 // The song is a few parts that fit after one another in any order. The next
 // part is fetched while this one plays and starts on the beat, under its tail.
 async function sing(ctx){
  const mine=playing??={name:'song',ctx,sources:new Set(),bus:null,next:0};
  if(mine.busy)return;
  mine.busy=true;
  const key='song-'+song.order[turn%song.order.length]+'/song';
  try{
   const clip=await bank.clip(ctx,key,true);
   if(playing!==mine||ctx.state!=='running')return;
   if(!mine.bus){
    mine.bus=ctx.createGain();mine.bus.gain.value=0;mine.bus.connect(mixer(ctx).air);
    mine.bus.gain.setTargetAtTime(1,ctx.currentTime,.5)
   }
   const source=ctx.createBufferSource(),at=Math.max(mine.next,ctx.currentTime+.05);
   source.buffer=clip.buffer;source.connect(mine.bus);mine.sources.add(source);
   source.onended=()=>{mine.sources.delete(source);source.disconnect()};
   source.start(at,clip.from);mine.next=at+song.length;turn++
  }catch{
   // Offline: the next look tries again.
   if(playing===mine&&!mine.bus)playing=null
  }finally{mine.busy=false}
 }
 async function start(name,ctx){
  let clip;try{clip=await bank.clip(ctx,'air-'+name+'/'+name)}catch{return}
  // The player may have moved on while the file was on its way.
  if(now!==name||playing||ctx.state!=='running')return;
  const bus=ctx.createGain(),source=ctx.createBufferSource();
  source.buffer=clip.buffer;source.loop=true;source.loopStart=.13;source.loopEnd=.13+airs[name];
  bus.gain.value=0;source.connect(bus);bus.connect(mixer(ctx).air);
  source.start(0,.13+Math.random()*airs[name]);bus.gain.setTargetAtTime(1,ctx.currentTime,.9);
  playing={name,bus,sources:new Set([source]),ctx}
 }
 function look(){
  const ctx=audio();
  if(!ctx||ctx.state!=='running')return;
  const place=sceneOf(doc),name=user.sound&&user.musicVolume!==0?place:'';
  const packs=user.sound?packsFor(doc):[];
  if(String(packs)!==near){near=String(packs);for(const pack of packs)bank.warm(pack)}
  if(playing&&playing.ctx!==ctx)playing=null;
  if(place!==seen){seen=place;moved(place)}
  if(name!==now){now=name;stop()}
  if(name==='song'){if(!playing||playing.next-ctx.currentTime<9)sing(ctx)}
  else if(name&&!playing)start(name,ctx)
 }
 return {look,stop,begin(){timer??=setInterval(look,400)},end(){clearInterval(timer);stop()}}
}
