import {mixer} from './score.js?v=46d17cac327c';
import {soundBank,takesOf} from './sound-bank.js?v=46d17cac327c';
import {deck} from './sound-chance.js?v=46d17cac327c';
import {cue} from './sound-cues.js?v=46d17cac327c';
import {sceneAir} from './sound-scene.js?v=46d17cac327c';
import {keyboard} from './sound-keys.js?v=46d17cac327c';

// Anything the player can press. They all share one sound, heard only when the
// press itself did not already make a more telling one.
const pressable='button,summary,select,a[href],[role=button],[role=tab],[role=switch],[role=option],input[type=checkbox],input[type=radio]';
// Weather that must not follow the player out to the lobby.
const weather=new Set(['o.thunder','o.dragon','o.whale','g.gale']);
// A recording that arrives later than this no longer belongs to the action.
const tooLate=.7;

// The sign-in screens make their own soundscape before the lobby does. The next
// one takes over the page and the audio device that the first tap unlocked.
let desk=null;

export function soundscape(user,create=()=>new AudioContext({latencyHint:'interactive'}),bank=soundBank()){
 const doc=globalThis.document;
 let ctx,air,heard=0;
 const playing=[],last=new Map(),turn=new Map();
 function mix(){if(ctx)mixer(ctx,user);air?.look()}
 function open(){ctx=create();playing.length=0;last.clear();mix()}
 function wake(){
  if(!ctx||ctx.state==='closed')open();
  // iOS calls it 'interrupted' after a phone call.
  if(ctx.state!=='running')ctx.resume?.()?.catch?.(()=>{})
 }
 // Opening the device takes a few frames on a phone. Do it while nobody is
 // tapping, and have the buttons ready. It stays silent until a gesture.
 function prime(){
  if(!user.sound)return;
  try{if(!ctx)open();for(const clip of ['tap','tap~1'])Promise.resolve(bank.clip(ctx,clip)).catch(()=>{})}catch{}
 }
 function fade(track,slow=.02){
  const at=ctx.currentTime;track.off=true;
  track.bus.gain.setTargetAtTime(0,at,slow);
  for(const source of track.sources)source.stop(at+slow*6)
 }
 function done(track){
  if(track.sources.size||track.waiting)return;
  track.bus.disconnect();
  const i=playing.indexOf(track);if(i>=0)playing.splice(i,1)
 }
 function place(track,clip,at,gain,rate){
  if(track.off||track.ctx!==ctx)return;
  const now=ctx.currentTime;if(now-at>tooLate)return;
  const source=ctx.createBufferSource(),level=ctx.createGain();
  source.buffer=clip.buffer;source.playbackRate.value=rate;level.gain.value=gain;
  source.connect(level);level.connect(track.bus);
  track.sources.add(source);
  source.onended=()=>{track.sources.delete(source);level.disconnect();done(track)};
  source.start(Math.max(at,now),clip.from)
 }
 // Names written as a number are a plain soft note: from, seconds, to.
 function note(track,at,from,seconds,to,gain,type){
  const osc=ctx.createOscillator(),env=ctx.createGain(),end=at+seconds;
  osc.type=type;osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(Math.max(20,to),end);
  env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(gain*2.4,at+.005);env.gain.exponentialRampToValueAtTime(.0001,end);
  osc.connect(env);env.connect(track.bus);track.sources.add(osc);
  osc.onended=()=>{track.sources.delete(osc);env.disconnect();done(track)};
  osc.start(at);osc.stop(end+.01)
 }
 function tone(name,value=0,level=1,gain=.045,type='sine'){
  heard++;
  if(!user.sound||doc?.hidden)return;
  try{
   wake();
   const plain=typeof name==='number',plan=plain?{key:name,gap:.038,parts:[]}:cue(String(name),value,level);
   if((plan.pet?user.petVolume:user.fxVolume)===0)return;
   const at=ctx.currentTime+.003;
   if(at-(last.get(plan.key)??-1)<plan.gap)return;
   last.set(plan.key,at);
   // One pet speaks at a time. Too many effects at once only make a noise.
   for(let i=playing.length-1;i>=0;i--)if(plan.pet&&playing[i].pet)fade(playing.splice(i,1)[0]);
   if(playing.length>=12)fade(playing.shift());
   const track={ctx,key:plan.key,pet:plan.pet,bus:ctx.createGain(),sources:new Set(),waiting:0,off:false};
   track.bus.connect(mixer(ctx)[plan.pet?'pet':'fx']);playing.push(track);
   if(plain){note(track,at,name,value||.1,level,gain,type);return}
   // Never the same take twice in a row, and never quite as high or as loud.
   const lift=1+plan.vary*(Math.random()*2-1),soft=1-.14*Math.random();
   for(const [clip,wait,loud,rate] of plan.parts){
    const many=takesOf(clip);if(many>1&&!turn.has(clip))turn.set(clip,deck([...Array(many).keys()]));
    const n=many>1?turn.get(clip)():0,pitch=rate*lift,volume=loud*soft,hit=bank.clip(ctx,n?clip+'~'+n:clip);
    if(hit.buffer)place(track,hit,at+wait,volume,pitch);
    else{
     track.waiting++;
     hit.then(ready=>place(track,ready,at+wait,volume,pitch)).catch(()=>{}).finally(()=>{track.waiting--;done(track)})
    }
   }
  }catch{
   // Browsers without audio output must still be able to play.
  }
 }
 // The shared press sound, for every screen there is and every one to come.
 function listen(){
  const over=new AbortController(),when={capture:true,signal:over.signal};
  ctx=desk?.leave();if(ctx){mixer(ctx,user);air.begin()}
  desk={leave(){over.abort();air.end();return ctx}};
  let down=false;
  const pressed=e=>{const b=e.isTrusted&&e.target.closest?.(pressable);return b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&!b.closest('[data-quiet]')};
  doc.addEventListener('pointerdown',e=>{
   down=false;if(!pressed(e))return;
   const before=heard;setTimeout(()=>{down=heard!==before},0)
  },when);
  doc.addEventListener('click',e=>{
   air?.begin();
   // The press may have opened another place.
   setTimeout(()=>air?.look(),60);
   if(!pressed(e)||!user.sound)return;
   if(down){down=false;return}
   const before=heard,answer=()=>{if(heard===before)tone('tap')};
   // On Chromium a cold audio device can stall the first tap for >100 ms.
   // Let the pressed state paint first. WebKit needs a synchronous gesture.
   if(!ctx&&globalThis.chrome)requestAnimationFrame(()=>setTimeout(answer,0));
   else{try{wake()}catch{}setTimeout(answer,0)}
  },when);
  // Nothing may keep sounding behind another app.
  doc.addEventListener('visibilitychange',()=>{
   if(!ctx||ctx.state==='closed')return;
   if(doc.hidden)ctx.suspend?.()?.catch?.(()=>{});
   else if(user.sound)ctx.resume?.()?.catch?.(()=>{})
  },when)
 }
 if(doc?.addEventListener){
  air=sceneAir(doc,()=>ctx,user,bank,place=>{
   if(place==='song')for(let i=playing.length-1;i>=0;i--)if(weather.has(playing[i].key))fade(playing.splice(i,1)[0],.08)
  });
  listen()
 }
 // An instrument to play on. It wakes the device just as a button does.
 const keys=keyboard({context(){try{wake()}catch{}return ctx},bank,user});
 return {tone,mix,prime,keys,audio:()=>ctx}
}
