import {airs,song} from './sound-list.js?v=f5b8d2bf8700';
import {between,deck} from './sound-chance.js?v=f5b8d2bf8700';
import {takesOf} from './sound-bank.js?v=f5b8d2bf8700';
import {mixer} from './score.js?v=f5b8d2bf8700';
// What plays quietly behind the place on screen: our song in the lobby, birds in
// a garden, crickets at night, the weather in Tổ Ấm. It follows the page, so a
// new screen needs no wiring, and it uses the "Nhạc nền" slider. Mazes and
// shooting keep their own music. No weather or waves are heard in the lobby.
//
// Nothing here is a loop that can be learned by heart. A place has a steady air
// without a single sound that stands out, cut into long pieces that overlap in
// any order, and things that live there and call when they like: every visitor
// picks its take, its side, its distance and its moment by chance.
//
// A visitor: clip, seconds until it comes, how often it calls while it is here,
// seconds between those calls, loudness from far to near.
const birds=['garden/bird',[3,13],[1,3],[1.6,4.5],[.2,.85]],leaves=['wind/leaves',[14,45],[1,1],[0,0],[.2,.6]];
const drops=['rain/drip',[.3,2.6],[1,3],[.12,.7],[.2,.8]],gusts=(wait,loud)=>['wind/gust',wait,[1,1],[0,0],loud];
export const places={
 garden:{bed:'garden',life:[birds,['garden/bird',[9,32],[1,2],[2,6],[.08,.3]],['garden/coo',[25,85],[1,3],[3.5,7],[.2,.55]],['garden/cuckoo',[50,150],[1,2],[6,11],[.15,.4]],leaves]},
 dusk:{bed:'garden',life:[['garden/bird',[10,34],[1,2],[2,6],[.1,.5]],['garden/coo',[16,55],[1,3],[3.5,7],[.2,.6]],['night/cricket',[6,24],[1,4],[.9,3],[.15,.5]],leaves]},
 cold:{bed:'garden',life:[['garden/bird',[20,70],[1,2],[2,6],[.1,.45]],gusts([14,45],[.12,.4]),leaves]},
 night:{bed:'night',life:[['night/cricket',[2,10],[1,5],[.9,2.8],[.2,.85]],['night/cricket',[7,25],[1,4],[1,3],[.08,.3]],['night/frog',[14,60],[1,5],[.6,2.4],[.12,.6]],['night/owl',[40,130],[1,2],[4,9],[.2,.6]],['night/bird',[70,190],[1,3],[2.2,5],[.12,.4]],leaves]},
 frost:{bed:'snow',life:[['night/owl',[35,120],[1,2],[4,9],[.2,.6]],gusts([15,50],[.12,.4]),leaves]},
 rain:{bed:'rain',life:[drops,['rain/frog',[16,70],[1,4],[.6,2.2],[.12,.5]],gusts([25,80],[.08,.25])]},
 storm:{bed:'storm',life:[drops,gusts([7,24],[.14,.42]),['o.thunder',[16,55],[1,1],[0,0],[.04,.14]]]},
 snow:{bed:'snow',life:[gusts([12,42],[.12,.4])]},
 gale:{bed:'gale',life:[gusts([3,11],[.2,.56]),gusts([8,26],[.08,.28])]},
 sea:{bed:'sea',life:[['sea/bubble',[2,11],[1,3],[.5,2],[.2,.8]],['sea/whale',[35,130],[1,2],[5,10],[.15,.5]]]},
 beach:{bed:'beach',life:[['beach/gull',[10,42],[1,2],[2.5,6],[.12,.5]]]},
 fire:{bed:'fire',life:[['fire/pop',[.3,2.8],[1,4],[.08,.6],[.15,.65]]]}
};
const worlds=['garden','garden','garden','snow','night','beach','fire','snow'];
const skies={sang:'garden',chieu:'dusk',toi:'night',mua:'rain',giong:'storm',bao:'gale',tuyet:'snow'};
const winter={garden:'cold',dusk:'cold',night:'frost'};
const seen=doc=>selector=>{const el=doc.querySelector(selector);return el&&!el.closest('[hidden]')?el:null};
export function sceneOf(doc){
 const up=seen(doc);
 if(doc.hidden||doc.querySelector('dialog[open] video'))return '';
 const guard=up('.guard');if(guard)return worlds[guard.dataset.world]||'garden';
 const nest=up('.nest');
 if(nest){const place=skies[nest.dataset.sky]||'garden';return nest.dataset.season==='dong'&&winter[place]||place}
 if(up('.lagoon'))return 'sea';
 if(up('.fame'))return 'song';
 return up('#lobby')?'song':''
}
// What the player is about to need, so that the first tap there is not late.
export function packsFor(doc){
 const up=seen(doc);
 if(up('.guard'))return ['guard','boss','farm'];
 if(up('.nest'))return ['prize','kitchen','farm','yard','tune','sky','horn','call'];
 if(up('.lagoon'))return ['farm'];
 if(up('.fame'))return [];
 if(up('#kitchen'))return ['prize','kitchen'];
 if(up('#battle')||up('#maze')||up('#colorGame')||up('#duels')||up('#tableGames'))return ['games','prize'];
 return doc.querySelector('#modal[open] .skyFarm')?['prize','farm']:up('#lobby')?['prize']:[]
}
// Two pieces overlap without a dip or a bump when their loudness follows these.
const rise=new Float32Array(33).map((_,i)=>Math.sin(i/64*Math.PI)),fall=rise.slice().reverse();
const keyOf=name=>name.includes('/')?'air-'+name:name;
const takes=name=>{const [pack,clip]=name.split('/');return clip?Number(airs[pack][1].split(' ').find(word=>word.startsWith(clip+':')).split(':')[1]):takesOf(name)};

export function sceneAir(doc,audio,user,bank,moved=()=>{}){
 let now='',place='',near='',home=false,playing=null,timer,resting=0,turning=0;
 const fading=new Set();
 const parts=deck([...song.parts]),dealers=new Map();
 const take=name=>{if(!dealers.has(name))dealers.set(name,deck([...Array(takes(name)).keys()]));const n=dealers.get(name)();return keyOf(name)+(n?(name.includes('/')?'':'~')+n:'')};
 // Leaving a place takes its sound away within half a second. Only the weather
 // over one home may turn slowly.
 function stop(slow=.13){
  if(playing?.bus)fading.add(playing);
  playing=null;
  // Weather that was still turning must not follow the player out either.
  for(const old of fading){
   const at=old.ctx.currentTime;if(old.end<=at+slow*6)continue;
   old.end=at+slow*6;old.bus.gain.setTargetAtTime(0,at,slow);
   for(const source of old.sources)source.stop(old.end);
   clearTimeout(old.timer);old.timer=setTimeout(()=>{fading.delete(old);old.bus.disconnect()},slow*6000+400)
  }
 }
 function open(ctx,slow){
  const bus=ctx.createGain();bus.gain.value=0;bus.connect(mixer(ctx).air);
  bus.gain.setTargetAtTime(home?1.32:1,ctx.currentTime,slow);
  return bus
 }
 // Connect a source through the given nodes and forget it when it has ended.
 function run(mine,source,nodes,into=mine.bus){
  [source,...nodes,into].reduce((from,to)=>(from.connect(to),to));mine.sources.add(source);
  source.onended=()=>{mine.sources.delete(source);for(const node of [source,...nodes])node.disconnect()}
 }
 const side=(ctx,x)=>{if(!ctx.createStereoPanner)return [];const node=ctx.createStereoPanner();node.pan.value=x;return [node]};

 // The song: eight parts that fit after one another in any order, dealt like
 // cards. The next one is fetched while this one plays and starts on the beat,
 // under its tail. After a few parts the music rests for a while.
 async function sing(ctx){
  const mine=playing??={name:'song',ctx,sources:new Set(),bus:null,next:0};
  if(mine.busy)return;
  mine.busy=true;mine.part??=parts();
  try{
   const clip=await bank.clip(ctx,'song-'+mine.part+'/song',true);
   if(playing!==mine||ctx.state!=='running')return;
   mine.bus??=open(ctx,.5);
   const source=ctx.createBufferSource(),at=Math.max(mine.next,ctx.currentTime+.05);
   source.buffer=clip.buffer;run(mine,source,[]);
   source.start(at,clip.from);mine.next=at+song.length;mine.part=null;
   if(!resting)resting=4+Math.floor(Math.random()*4);
   if(!--resting)mine.next+=between(10,26)
  }catch{
   // Offline: the next look tries again.
   if(playing===mine&&!mine.bus)playing=null
  }finally{mine.busy=false}
 }

 async function start(name,ctx,slow){
  const {bed,life}=places[name];
  let clip;try{clip=await bank.clip(ctx,'air-'+bed+'/'+bed)}catch{return}
  // The player may have moved on while the file was on its way.
  if(now!==name||playing||ctx.state!=='running')return;
  const at=ctx.currentTime,level=ctx.createGain();level.gain.value=.6;
  playing={name,ctx,sources:new Set(),bus:open(ctx,slow),clip,seconds:airs[bed][0],level,
   ears:[{x:-.65,next:at},{x:.65,next:at}],swell:at+between(5,12),hush:at+between(45,120),
   life:life.map(([clip,wait,calls,gap,loud])=>({clip,wait,calls,gap,loud,left:0,next:at+between(.6,wait[1]*.6)}))};
  level.connect(playing.bus);live(playing)
 }
 // One more piece of the steady air for one ear, from anywhere in the file.
 function piece(mine,ear){
  const {ctx,clip,seconds,level}=mine,source=ctx.createBufferSource(),shape=ctx.createGain(),at=Math.max(ear.next,ctx.currentTime+.03),long=between(8,15),over=between(2,3.4);
  source.buffer=clip.buffer;source.loop=true;source.loopStart=.13;source.loopEnd=.13+seconds;source.playbackRate.value=between(.965,1.035);
  shape.gain.value=0;shape.gain.setValueCurveAtTime(rise,at,over);shape.gain.setValueCurveAtTime(fall,at+long-over,over);
  run(mine,source,[shape,...side(ctx,ear.x)],level);
  source.start(at,.13+Math.random()*seconds);source.stop(at+long);ear.next=at+long-over
 }
 async function call(mine,one,when){
  const {ctx}=mine,key=one.take,rate=one.rate*between(.985,1.015),loud=one.near*between(.8,1),x=one.x;
  let clip;try{clip=await bank.clip(ctx,key)}catch{return}
  if(playing!==mine||ctx.state!=='running')return;
  const source=ctx.createBufferSource(),gain=ctx.createGain(),air=ctx.createBiquadFilter();
  source.buffer=clip.buffer;source.playbackRate.value=rate;
  // Far away means softer and duller.
  gain.gain.value=loud;air.type='lowpass';air.frequency.value=one.dull;
  run(mine,source,[air,gain,...side(ctx,x)]);source.start(Math.max(when,ctx.currentTime+.03),clip.from)
 }
 function live(mine){
  const at=mine.ctx.currentTime;
  for(const ear of mine.ears)if(ear.next-at<2.5)piece(mine,ear);
  if(at>=mine.swell){mine.level.gain.setTargetAtTime(between(.38,.72),at,between(1.5,4));mine.swell=at+between(6,17)}
  // Now and then everybody is quiet for a moment.
  if(at>=mine.hush){
   const rest=between(7,18);mine.level.gain.setTargetAtTime(.25,at,2);mine.swell=at+rest;mine.hush=at+rest+between(45,140);
   for(const one of mine.life)if(one.wait[1]>8){one.left=0;one.next=Math.max(one.next,at+rest*between(.8,1.3))}
  }
  // Look a little ahead: a drop must not fall on the beat of our own timer.
  for(const one of mine.life)while(one.next<at+.7){
   if(!one.left){
    const near=Math.random()**1.4,[soft,loud]=one.loud;
    one.left=Math.round(between(...one.calls));one.take=take(one.clip);one.x=between(-.9,.9);one.rate=between(.95,1.05);
    one.near=soft+(loud-soft)*near;one.dull=1500+near*near*9000
   }
   call(mine,one,one.next);one.left--;one.next=Math.max(one.next,at-1)+(one.left?between(...one.gap):between(...one.wait))
  }
 }
 function look(){
  const ctx=audio();
  // Under the loading screen the network belongs to the game itself.
  if(!ctx||ctx.state!=='running'||seen(doc)('#islandLoad'))return;
  const here=sceneOf(doc),name=user.sound&&user.musicVolume!==0?here:'',inside=!!seen(doc)('.nest');
  const packs=user.sound?packsFor(doc):[];
  if(String(packs)!==near){near=String(packs);for(const pack of packs)bank.warm(pack)}
  if(playing&&playing.ctx!==ctx)playing=null;
  if(here!==place){place=here;moved(here)}
  // The sky over one home changes slowly, every other door closes at once.
  const slow=inside&&home&&now&&name?2.4:0;
  if(name!==now||inside!==home){now=name;stop(slow||undefined);if(slow)turning=ctx.currentTime+14}
  home=inside;
  if(name==='song'){if(!playing||playing.next-ctx.currentTime<9)sing(ctx)}
  else if(playing)live(playing);
  else if(name)start(name,ctx,ctx.currentTime<turning?2.4:.8)
 }
 return {look,stop,begin(){timer??=setInterval(look,400)},end(){clearInterval(timer);stop()}}
}
