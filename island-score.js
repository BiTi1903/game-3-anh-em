import {mixer} from './score.js?v=b59ec134423b';

// Transpositions, seconds per eighth note, and two short phrases (rests are
// negative). Leave room between phrases for the nearby animals and UI.
const songs={
 home:[0,.41,[7,12,14,16,14,12,7,4,9,12,16,19,16,-1,14,12]],
 pets:[5,.34,[4,7,12,16,14,9,7,-1,4,9,14,12,7,4,2,-1]],
 farm:[2,.39,[0,4,7,9,12,9,7,4,2,7,9,14,12,7,4,-1]],
 reef:[-3,.58,[12,19,16,14,9,-1,7,4,12,21,19,16,14,-1,7,-1]],
 kitchen:[0,.29,[4,7,9,12,7,9,7,2,4,12,16,19,16,12,9,7]],
 fashion:[7,.37,[7,11,14,19,16,-1,12,14,9,12,16,21,19,16,14,-1]],
 games:[-5,.34,[12,7,4,7,9,12,14,9,4,7,9,16,14,9,7,-1]],
 bloom:[2,.26,[0,7,12,7,14,9,16,12,9,16,19,21,16,12,9,7]]
};
const chords=[[0,4,7,14],[-3,0,4,7],[-7,-3,0,4],[-5,-1,2,9]];
function scene(doc){
 const shown=id=>doc.getElementById(id)?.hidden===false;
 if(doc.hidden||shown('maze')||doc.querySelector('dialog[open] video'))return null;
 if(shown('battle'))return shown('bloomBoard')?'bloom':null;
 if(shown('kitchen'))return 'kitchen';
 if(shown('tableGames'))return doc.querySelector('.lagoon')?'reef':'games';
 if(shown('duels')||shown('colorGame'))return 'games';
 if(!shown('lobby'))return null;
 const panel=doc.querySelector('#modal[open]');
 if(panel?.querySelector('.closet'))return 'fashion';
 const farm=panel?.querySelector('.skyFarm');
 if(farm)return farm.matches('.atlasMode,.petDetail')?'pets':'farm';
 return 'home'
}
export function islandScore(doc,audio,user){
 let ctx,bus,current,next,step,timer;
 function hush(){
  if(!bus)return;
  const old=bus;
  bus=null;old.gain.setTargetAtTime(0,ctx.currentTime,.045);
  setTimeout(()=>old.disconnect(),270)
 }
 function key(at,pitch,length,volume,attack){
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.frequency.value=261.626*2**(pitch/12);
  env.gain.setValueAtTime(0,at);
  env.gain.linearRampToValueAtTime(volume,at+attack);
  env.gain.exponentialRampToValueAtTime(.00001,at+length);
  osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+length+.01)
 }
 function schedule(){
  const device=audio();
  const song=user.sound&&user.musicVolume!==0&&device?.state==='running'&&songs[scene(doc)];
  if(!song){hush();return}
  const [shift,beat,melody]=song,now=device.currentTime;
  if(!bus||device!==ctx||song!==current){
   hush();ctx=device;current=song;next=now+.08;step=0;
   bus=ctx.createGain();bus.gain.value=0;
   bus.gain.setTargetAtTime(1,now,.25);bus.connect(mixer(ctx).music)
  }
  // Never play missed notes in a burst after a slow frame.
  next=Math.max(now+.01,next);
  while(next<now+.46){
   const chord=chords[Math.floor(step/8)%4],beatInBar=step%8;
   if(!beatInBar){
    key(next,shift+chord[0]-12,beat*8,.03,.095);
    key(next,shift+chord[2],beat*7,.012,.23)
   }
   if(step%2===0){
    const pitch=melody[(step/2)%16];
    if(pitch>=0&&step%64<56){
     key(next,shift+pitch,beat*3.9,.019,.018);
     key(next,shift+pitch+12,beat*1.65,.004,.009)
    }
   }else if(step%64>=32)key(next,shift+chord[(beatInBar-1)/2],beat*2,.009,.035);
   step++;next+=beat
  }
 }
 function run(){
  clearInterval(timer);
  if(doc.hidden||!user.sound||user.musicVolume===0){hush();return}
  schedule();timer=setInterval(schedule,320)
 }
 function duck(){
  if(!bus)return;
  const at=ctx.currentTime;
  bus.gain.cancelScheduledValues(at);
  bus.gain.setTargetAtTime(.42,at,.028);
  bus.gain.setTargetAtTime(1,at+.69,.26)
 }
 doc.addEventListener('visibilitychange',()=>{if(timer)run()});
 return {run,duck}
}
