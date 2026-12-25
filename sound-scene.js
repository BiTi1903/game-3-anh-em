import {airs} from './sound-list.js?v=424564547abd';
import {mixer} from './score.js?v=424564547abd';
// The quiet air of the place on screen: waves at the lobby, birds in a garden,
// crickets at night. It follows the page, so a new screen needs no wiring, and
// it uses the "Nhạc nền" slider. Mazes and shooting keep their own music.
const worlds=['garden','garden','garden','snow','night','beach','fire','snow'];
const skies={sang:'garden',chieu:'garden',toi:'night',mua:'rain',bao:'storm',tuyet:'snow'};
export function sceneOf(doc){
 const up=selector=>{const el=doc.querySelector(selector);return el&&!el.closest('[hidden]')?el:null};
 if(doc.hidden||doc.querySelector('dialog[open] video'))return '';
 const guard=up('.guard');if(guard)return worlds[guard.dataset.world]||'garden';
 const nest=up('.nest');if(nest)return skies[nest.dataset.sky]||'garden';
 if(up('.lagoon'))return 'sea';
 if(!up('#lobby'))return '';
 return doc.querySelector('#modal[open] .skyFarm')?'garden':'beach'
}
// What the player is about to need, so that the first tap there is not late.
export function packsFor(doc){
 const up=selector=>{const el=doc.querySelector(selector);return el&&!el.closest('[hidden]')};
 if(up('.guard'))return ['guard','boss','farm'];
 if(up('.nest'))return ['kitchen','farm','tune'];
 if(up('.lagoon'))return ['farm'];
 if(up('#kitchen'))return ['kitchen'];
 if(up('#battle')||up('#maze')||up('#colorGame')||up('#duels')||up('#tableGames'))return ['games'];
 return doc.querySelector('#modal[open] .skyFarm')?['farm']:[]
}
export function sceneAir(doc,audio,user,bank){
 let now='',near='',playing=null,timer;
 function stop(fade=.5){
  if(!playing)return;
  const {bus,source,ctx}=playing;playing=null;
  bus.gain.setTargetAtTime(0,ctx.currentTime,fade);
  source.stop(ctx.currentTime+fade*6);source.onended=()=>bus.disconnect()
 }
 async function start(name,ctx){
  let clip;try{clip=await bank.clip(ctx,'air-'+name+'/'+name)}catch{return}
  // The player may have moved on while the file was on its way.
  if(now!==name||playing||ctx.state!=='running')return;
  const bus=ctx.createGain(),source=ctx.createBufferSource();
  source.buffer=clip.buffer;source.loop=true;source.loopStart=.13;source.loopEnd=.13+airs[name];
  bus.gain.value=0;source.connect(bus);bus.connect(mixer(ctx).air);
  source.start(0,.13+Math.random()*airs[name]);bus.gain.setTargetAtTime(1,ctx.currentTime,.9);
  playing={bus,source,ctx}
 }
 function look(){
  const ctx=audio();
  if(!ctx||ctx.state!=='running')return;
  const name=user.sound&&user.musicVolume!==0?sceneOf(doc):'';
  const packs=user.sound?packsFor(doc):[];
  if(String(packs)!==near){near=String(packs);for(const pack of packs)bank.warm(pack)}
  if(playing&&playing.ctx!==ctx)playing=null;
  if(name===now&&(playing||!name))return;
  if(name!==now){now=name;stop()}
  if(name)start(name,ctx)
 }
 return {look,stop,begin(){timer??=setInterval(look,900)},end(){clearInterval(timer);stop()}}
}
