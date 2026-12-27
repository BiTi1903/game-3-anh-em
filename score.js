import {deck} from './sound-chance.js?v=8e8485d7e0e8';
// An original minor-key ostinato. Schedule just ahead of playback so the tempo
// follows the player's distance from the gate without depending on frame rate.
// Every bar deals its figure, every fourth bar the way the bass walks, so that
// a long maze does not turn on the same four bars.
const figures=[
 [0,12,7,12,3,12,7,13,0,12,7,15,5,12,7,13],[0,7,12,7,15,12,7,3,0,7,12,15,17,15,12,7],[12,null,7,3,0,null,7,12,10,null,7,3,5,7,8,7],
 [0,3,7,12,15,12,7,3,0,5,8,12,17,12,8,5],[0,12,null,12,7,12,null,10,0,12,null,8,7,5,3,2],[19,15,12,7,15,12,7,3,12,7,3,0,7,8,7,5],
 [0,null,null,7,12,null,10,null,8,null,null,7,5,null,3,2]
];
const walks=[[73.416,65.406,58.27,55],[73.416,58.27,65.406,55],[73.416,87.307,65.406,58.27],[73.416,73.416,49,55],[58.27,65.406,73.416,73.416]];
export function nightScore(audio,battle=false){
 const figure=deck(figures),walk=deck(walks);
 let bus,ctx,step=0,next=0,playing=false,tune=figure(),roots=walk(),sparse=false,bell=2;
 function note(at,hz,volume,length,type='sine',end=hz){
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.type=type;osc.frequency.setValueAtTime(hz,at);
  osc.frequency.exponentialRampToValueAtTime(end,at+length);
  env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(volume,at+.018);
  env.gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+length+.02)
 }
 function hush(){
  if(!playing)return;
  playing=false;bus.gain.setTargetAtTime(0,ctx.currentTime,.04)
 }
 function pulse(on,level,distance){
  if(!on||document.hidden){hush();return}
  ctx=audio();if(!ctx||ctx.state!=='running')return;
  if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(mixer(ctx).music)}
  if(!playing){playing=true;next=ctx.currentTime+.03;bus.gain.setTargetAtTime(.78,ctx.currentTime,.1)}
  const tension=Math.max(0,1-distance/7),beat=30/(97+level*7+37*tension);
  next=Math.max(next,ctx.currentTime+.005);
  while(next<ctx.currentTime+.24){
   const n=step%16,bar=Math.floor(step/16)%4;
   if(!n&&step){tune=figure();if(!bar)roots=walk();sparse=!sparse&&Math.random()<.2;bell=[0,2,6,8,14][Math.floor(Math.random()*5)]}
   const root=roots[bar];
   if(!(n%4)&&!(sparse&&n%8)){
    note(next,root,.19,beat*4.25,'triangle');
    note(next,114,.34,.16,'sine',42);
    note(next+beat*.73,85,.15,.15,'sine',39)
   }
   if(battle&&n%4===2)note(next,185,.12,.11,'triangle',66);
   if(battle&&n%2)note(next,3220,.018,.035,'square',1220);
   const pitch=tune[n];
   if(pitch!==null)note(next,root*2*Math.pow(2,pitch/12),(.075+.045*tension)*(.8+Math.random()*.3),beat*1.4,'triangle');
   if(n===bell||n===11&&!sparse)note(next,root*(n===bell?8:6),.065,beat*6);
   if(tension>.3)note(next+beat/2,root*4,.06,beat*.7,'triangle');
   next+=beat;step++
  }
 }
 return {pulse,hush,stop(){hush();const old=bus;if(old)setTimeout(()=>old.disconnect(),300)}}
}
const buses=new WeakMap();
export function mixer(ctx,user){
 let mix=buses.get(ctx);
 if(!mix){
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=9;
  limiter.attack.value=.004;limiter.release.value=.16;limiter.connect(ctx.destination);
  mix={fx:ctx.createGain(),music:ctx.createGain(),pet:ctx.createGain(),air:ctx.createGain()};
  for(const channel of Object.values(mix)){
   channel.gain.value=0;
   channel.connect(limiter)
  }
  buses.set(ctx,mix)
 }
 if(user){
  // Recordings are already balanced: the default sliders play them as they are.
  mix.pet.gain.setTargetAtTime(user.sound?(user.petVolume??75)/75:0,ctx.currentTime,.012);
  mix.fx.gain.setTargetAtTime(user.sound?(user.fxVolume??85)/85:0,ctx.currentTime,.016);
  mix.air.gain.setTargetAtTime(user.sound?(user.musicVolume??70)/70:0,ctx.currentTime,.2);
  mix.music.gain.setTargetAtTime(user.sound?(user.musicVolume??70)*.022:0,ctx.currentTime,.025)
 }
 return mix
}
