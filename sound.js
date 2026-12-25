import {mixer} from './score.js?v=a98a814193db';
import {effect} from './effects.js?v=a98a814193db';
import {petVoice} from './pet-voices.js?v=a98a814193db';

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
 return {note,noise,call}
}

export function soundscape(user,create=()=>new AudioContext({latencyHint:'interactive'})){
 let ctx,cache,last='',lastTime=-1,variation=0;
 const playing=[];
 function mix(){if(ctx)mixer(ctx,user)}
 function open(){
  ctx=create();cache={waves:new Map()};playing.length=0;mix()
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
  if(!user.sound||globalThis.document?.hidden)return;
  const pet=typeof name==='string'&&name.startsWith('pet:');
  try{
   if(!ctx||ctx.state==='closed'){
    open()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if((pet?user.petVolume:user.fxVolume)===0)return;
   const key=pet?name+value:name,at=ctx.currentTime;
   if(last===key&&at-lastTime<(pet?.12:.038))return;
   last=key;lastTime=at;
   for(let i=playing.length-1;i>=0;i--)if(pet&&playing[i].pet)fade(playing.splice(i,1)[0]);
   if(playing.length>=8)fade(playing.shift());
   const bus=ctx.createGain(),sources=new Set(),track={bus,pet,sources};
   const channel=mixer(ctx);
   bus.connect(pet?channel.pet:channel.fx);
   const rate=typeof name==='number'?1:[1,.982,1.013,.992,1.021][variation++%5];
   const sound=kit(ctx,bus,cache,rate,sources);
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
 return {tone,mix,prime,audio:()=>ctx}
}
