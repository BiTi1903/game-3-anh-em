import {mixer} from './score.js?v=0c396180319b';
import {fest,beatNow} from './nest-fest.js?v=0c396180319b';
// The music of a party: drums, a bass and a small tune of its own, made up as it
// plays. Notes are set just ahead of time and follow the clock of the server, so
// that everybody at the party hears, and dances on, the same beat.
const chords=[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],turns=[[0,1,2,3],[2,3,0,1],[0,2,3,1]],figures=[[0,2,1,2,0,2,1,2],[2,1,0,1,2,0,1,2],[0,null,1,2,null,1,2,1],[2,2,null,1,0,null,1,2]];
const hz=n=>261.626*2**(n/12);
export function partyBeat(audio){
 let bus=null,ctx=null,hiss=null,next=0,on=false;
 function start(){
  ctx=audio();if(!ctx||ctx.state!=='running')return false;
  if(bus?.context!==ctx){
   bus=ctx.createGain();bus.gain.value=0;bus.connect(mixer(ctx).music);
   hiss=ctx.createBuffer(1,ctx.sampleRate*.12,ctx.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2
  }
  return true
 }
 function note(at,from,to,loud,long,type){
  const osc=ctx.createOscillator(),env=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(from,at);if(to!==from)osc.frequency.exponentialRampToValueAtTime(to,at+long*.6);
  env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(loud,at+.008);env.gain.exponentialRampToValueAtTime(.0001,at+long);
  osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+long+.02)
 }
 function hat(at,loud){
  const src=ctx.createBufferSource(),high=ctx.createBiquadFilter(),env=ctx.createGain();src.buffer=hiss;high.type='highpass';high.frequency.value=6500;env.gain.value=loud;
  src.connect(high);high.connect(env);env.connect(bus);src.start(at)
 }
 // Half a beat is one step. Which figure plays depends on the bar alone.
 function step(i,at){
  const half=i%8,bar=Math.floor(i/8),chord=chords[turns[Math.floor(bar/8)%turns.length][bar%4]],figure=figures[Math.floor(bar/2)%figures.length],one=60/fest.pace;
  if(half%2===0)note(at,140,48,.5,.2,'sine');
  hat(at,half%2?.16:.07);if(half%4===2)hat(at+.004,.3);
  if(half%2)note(at,hz(chord[0]-24),hz(chord[0]-24),.2,one*.42,'triangle');
  const k=figure[half];if(k!==null&&bar%8!==7)note(at,hz(chord[k]+12),hz(chord[k]+12),.09,one*.8,'triangle')
 }
 function hush(){if(on){on=false;bus.gain.setTargetAtTime(0,ctx.currentTime,.12)}}
 return {
  // Called a few times a second for as long as the music should be heard.
  play(){
   if(document.hidden||!start()){hush();return}
   const now=beatNow()*2,each=30/fest.pace;
   if(!on){on=true;next=Math.ceil(now);bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setTargetAtTime(.55,ctx.currentTime,.3)}
   // After a pause, or a change of pace, go on from now.
   if(next<now-1||next>now+8)next=Math.ceil(now);
   for(;(next-now)*each<.7;next++)step(next,ctx.currentTime+Math.max(0,(next-now)*each))
  },
  hush,
  end(){hush();const old=bus;bus=null;if(old)setTimeout(()=>old.disconnect(),900)}
 }
}
