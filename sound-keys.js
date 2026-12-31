import {mixer} from './score.js?v=cbd18e078b50';
import {recorded} from './sound-keys-list.js?v=cbd18e078b50';
// An instrument that somebody plays note by note. Its recordings are decoded once
// the player sits down and dropped when they get up. A key without a recording of
// its own bends the nearest one.
// ring: seconds a note goes on after its length, slow: how gently it is damped.
const voice={
 grand:{ring:.35,slow:.16},upright:{ring:.25,slow:.12},crystal:{ring:1.4,slow:.4},neon:{ring:.4,slow:.16},
 // The pieces of a drum kit ring out. The hi-hat that shuts silences the open one, and
 // no two strokes are quite the same height.
 kit:{ring:.5,slow:.3,shuts:{42:46},loose:.012},
 harp:{ring:2.2,slow:.5},tranh:{ring:1.6,slow:.35},guitar:{ring:1,slow:.25},marimba:{ring:2,slow:.4}
};
export const instruments=Object.keys(voice);
export const nearest=(kind,key)=>recorded[kind].reduce((a,b)=>Math.abs(b-key)<Math.abs(a-key)?b:a);
const most=36;
export function keyboard(host){
 const {context,bank,user}=host;
 let ctx=null,kind='',bus=null,held=new Map(),wait=null;const sounding=new Set();
 // A little of the room around the instrument: noise that dies away in a second.
 function hall(){
  const n=Math.floor(ctx.sampleRate*1.3),room=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=room.getChannelData(c);let low=0;for(let i=0;i<n;i++){low+=(Math.random()*2-1-low)*.35;d[i]=low*Math.exp(-i/n*5.5)}}
  const echo=ctx.createConvolver(),wet=ctx.createGain();echo.buffer=room;wet.gain.value=.3;echo.connect(wet);return [echo,wet]
 }
 // Resolves when every recording of the instrument can be played.
 function ready(next){
  const now=context();if(!now)return Promise.reject(Error('Máy chưa mở được âm thanh.'));
  if(wait&&kind===next&&ctx===now)return wait;
  drop();ctx=now;kind=next;held=new Map();
  bus=ctx.createGain();const [echo,wet]=hall(),out=mixer(ctx,user).fx;bus.connect(out);bus.connect(echo);wet.connect(out);
  const mine=held,job=wait=Promise.all(recorded[next].map(async key=>{mine.set(key,await bank.clip(ctx,'keys-'+next+'/'+key,true))})).then(()=>true);
  job.catch(()=>{if(wait===job)wait=null});
  return job
 }
 const rest=(s,at,slow)=>{s.level.gain.cancelScheduledValues?.(at);s.level.gain.setTargetAtTime(0,at,slow);s.source.stop(at+slow*7)};
 // One key: when to press it (seconds from now), how hard and for how long.
 function strike(key,{at=0,loud=1,long=.5}={}){
  if(!ctx||!kind||!user.sound||globalThis.document?.hidden)return false;
  const from=nearest(kind,key),clip=held.get(from);if(!clip)return false;
  const when=ctx.currentTime+Math.max(0,at)+.002,{ring,slow,shuts,loose=0}=voice[kind],source=ctx.createBufferSource(),level=ctx.createGain(),one={source,level,key,when};
  source.buffer=clip.buffer;source.playbackRate.value=2**((key-from)/12)*(1+(Math.random()*2-1)*loose);if(shuts?.[key])for(const s of sounding)if(s.key===shuts[key]&&s.when<=when)rest(s,when,.02);level.gain.setValueAtTime(loud,when);source.connect(level);level.connect(bus);
  source.onended=()=>{sounding.delete(one);level.disconnect()};
  source.start(when,clip.from);level.gain.setTargetAtTime(0,when+long+ring,slow);source.stop(when+long+ring+slow*7);
  sounding.add(one);if(sounding.size>most){const [first]=sounding;sounding.delete(first);rest(first,ctx.currentTime,.03)}
  return true
 }
 function hush(slow=.05){if(ctx)for(const s of sounding)rest(s,ctx.currentTime,slow);sounding.clear()}
 function drop(){hush(.04);const old=bus;bus=null;wait=null;kind='';held=new Map();if(old)setTimeout(()=>old.disconnect(),400)}
 // How long after its time a sound leaves the speaker.
 const late=()=>Math.min(.25,ctx?.outputLatency||ctx?.baseLatency||0);
 // One more of these, for somebody else who plays.
 const another=()=>keyboard(host);
 return {ready,strike,hush,drop,late,another}
}
