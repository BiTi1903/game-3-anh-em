import {buttonCue} from './foley.js?v=fae05159f252';
import {audioDevice} from './audio-device.js?v=fae05159f252';
import {islandScore} from './island-score.js?v=fae05159f252';
import {bankFile,clips} from './clips.js?v=fae05159f252';
import {mixer} from './score.js?v=fae05159f252';
import {effect} from './effects.js?v=fae05159f252';
import {petVoice} from './pet-voices.js?v=fae05159f252';

// Reuse one second of noise, starting at different points for each rustle.
function noiseBuffer(ctx,cache){
 if(!cache.noise){
  const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  cache.noise=buffer
 }
 return cache.noise
}

// A kit schedules a whole gesture on the audio clock. Every layer belongs to
// one gain node, so a new call can fade the previous pet without muting music.
function kit(ctx,output,cache,rate,sources){
 const now=ctx.currentTime+.004;
 function envelope(source,signal,offset,duration,volume,attack,sustain=0){
  const at=now+offset,end=at+duration,env=ctx.createGain();
  const peak=at+Math.min(attack,duration*.4);
  env.gain.setValueAtTime(0,at);
  env.gain.linearRampToValueAtTime(volume,peak);
  if(sustain)env.gain.linearRampToValueAtTime(volume*.75,peak+(end-peak)*sustain);
  env.gain.exponentialRampToValueAtTime(.00005,end);
  signal.connect(env);env.connect(output);
  sources.add(source);
  if(source.buffer)source.start(at,Math.random()*.2);
  else source.start(at);
  source.stop(end+.005)
 }
 function note(offset,hz,duration,volume,wave='sine',end=hz,attack=.004){
  const osc=ctx.createOscillator(),at=now+offset;
  osc.type=wave;
  osc.frequency.setValueAtTime(hz*rate,at);
  if(end!==hz)osc.frequency.exponentialRampToValueAtTime(end*rate,at+duration);
  envelope(osc,osc,offset,duration,volume,attack)
 }
 function noise(offset,hz,duration,volume,end=hz,q=.85,attack=.006){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),at=now+offset;
  src.buffer=noiseBuffer(ctx,cache);src.playbackRate.value=.88+Math.random()*.2;
  filter.type='bandpass';filter.Q.value=q;
  filter.frequency.setValueAtTime(hz*rate,at);
  filter.frequency.exponentialRampToValueAtTime(end*rate,at+duration);
  src.connect(filter);
  envelope(src,filter,offset,duration,volume,attack)
 }
 function call(offset,harmonics,hz,path,duration,volume,vibrato,depth){
  // A periodic wave is the animal's timbre. The pitch contour of each
  // syllable is interpolated independently, with a slightly delayed vibrato.
  if(!cache.waves.has(harmonics)){
   const imag=Float32Array.of(0,...harmonics);
   cache.waves.set(harmonics,ctx.createPeriodicWave(new Float32Array(imag.length),imag))
  }
  const osc=ctx.createOscillator();
  osc.setPeriodicWave(cache.waves.get(harmonics));
  const curve=new Float32Array(Math.ceil(duration*240)+2);
  for(let i=0;i<curve.length;i++){
   const t=i/(curve.length-1),x=t*(path.length-1),j=Math.min(path.length-2,Math.floor(x));
   const pitch=path[j]+(path[j+1]-path[j])*(x-j);
   const bend=depth*Math.min(1,4*t)*Math.sin(t*duration*vibrato*2*Math.PI);
   curve[i]=hz*rate*pitch*(1+bend)
  }
  osc.frequency.setValueCurveAtTime(curve,now+offset,duration);
  envelope(osc,osc,offset,duration,volume,Math.min(.04,duration*.16),.62)
 }
 // Decode once per audio device. Never replay a late response to an old tap.
 function sample(key,offset=0,volume=.13,tune=1){
  if(!cache.bank||!clips[key])return false;
  const [start,length]=clips[key],src=ctx.createBufferSource(),env=ctx.createGain();
  const speed=tune*rate,at=now+offset;
  src.buffer=cache.bank;src.playbackRate.value=speed;
  env.gain.value=volume;src.connect(env);env.connect(output);
  sources.add(src);
  src.start(at,start,length);
  src.stop(at+length/speed+.002);
  return true
 }
 return {note,noise,call,sample}
}

export function soundscape(user,create=audioDevice){
 let ctx,cache,variation=0,sequence=0;
 const recent=new Map();
 const playing=[];
 let music,started=false;
 function mix(){
  if(!ctx)return;
  mixer(ctx,user);
  if(started)music?.run();
  for(let i=playing.length-1;i>=0;i--){
   if(!user.sound||(playing[i].pet?user.petVolume:user.fxVolume)===0)fade(playing.splice(i,1)[0])
  }
 }
 async function load(device,target){
  try{
   const response=await fetch(bankFile);
   if(response.ok)target.bank=await device.decodeAudioData(await response.arrayBuffer())
  }catch{} // Keep the synthesis path when the audio pack is unavailable.
 }
 function open(){
  ctx=create();cache={waves:new Map()};playing.length=0;recent.clear();mix();load(ctx,cache)
 }
 // Opening the device and filling the noise buffer takes a few frames on a
 // phone. Do it while nobody is tapping. It stays silent until a gesture.
 function prime(){
  if(ctx||!user.sound)return;
  try{open();noiseBuffer(ctx,cache)}catch{}
 }
 function fade(track){
  const at=ctx.currentTime;
  track.bus.gain.setTargetAtTime(0,at,.009);
  for(const source of track.sources)source.stop(at+.045)
 }
 function tone(name,value,level=1,gain=.045,type='sine'){
  sequence++;
  if(!user.sound||globalThis.document?.hidden)return;
  const pet=typeof name==='string'&&name.startsWith('pet:');
  try{
   if(!ctx||ctx.state==='closed'){
    open()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(!started&&music){started=true;music.run()}
   if((pet?user.petVolume:user.fxVolume)===0)return;
   const button=buttonCue(name);
   const key=button?'ui:'+button.clip:pet?name+value:name,at=ctx.currentTime;
   const delay=pet?.24:button?.065:['wipe','bloomBurst','pan:pour'].includes(name)?.19:.038;
   if(at-recent.get(key)<delay)return;
   if(recent.size>=128)recent.clear();
   recent.set(key,at);
   // Keep pet calls and fitting-room sounds from piling up on rapid taps.
   const group=button?'ui':pet?'pet':['tryClothes','tryShoe','tryJewel','tryHair','setPreview','outfits'].includes(name)?'fit':'';
   if(group)for(let i=playing.length-1;i>=0;i--)if(playing[i].group===group)fade(playing.splice(i,1)[0]);
   if(playing.length>=8)fade(playing.shift());
   const bus=ctx.createGain(),sources=new Set(),track={bus,pet,group,sources};
   const channel=mixer(ctx);
   bus.connect(pet?channel.pet:channel.fx);
   const rate=pet?[1,.982,1.013,.992,1.021][variation++%5]:1;
   const sound=kit(ctx,bus,cache,rate,sources);
   if(pet)music?.duck();
   if(pet)petVoice(sound,value,name.slice(4),level);
   else if(typeof name==='number')sound.note(0,name,value,gain,type,level);
   else effect(sound,name,value);
   if(!sources.size){bus.disconnect();return}
   playing.push(track);
   for(const node of sources)node.onended=()=>{
    sources.delete(node);
    if(sources.size)return;
    bus.disconnect();
    const i=playing.indexOf(track);if(i>=0)playing.splice(i,1)
   }
  }catch{
   // Browsers without audio output must still be able to play.
  }
 }
 // Give each accepted click one cue. Controls with their own sound, even
 // muted pet voices, take precedence over the generic touch.
 function controls(doc){
  music=islandScore(doc,()=>ctx,user);
  doc.addEventListener('click',event=>{
   const b=event.target.closest?.('button:enabled,[role="button"]:not([aria-disabled=true]),summary');
   if(!b||!user.sound||b.dataset.act||b.matches('.filmSkip,#bloomDrop,canvas')||!event.isTrusted)return;
   const before=sequence,at=performance.now();
   const role=b.matches('[role=tab],summary,[data-seed]')?'tab':
    b.matches('[aria-pressed],[role=switch]')?'switch':
    b.matches('.exit,[data-do=exit]')?'close':'touch';
   setTimeout(()=>{
    if(before===sequence&&performance.now()-at<140)tone(role)
   },0)
  },true);
  doc.addEventListener('visibilitychange',()=>{
   if(doc.hidden)for(const track of playing.splice(0))fade(track)
  })
 }
 return {tone,mix,prime,controls,audio:()=>ctx}
}
