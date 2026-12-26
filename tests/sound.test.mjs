import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {cue} from '../public/sound-cues.js';
import {soundBank,openPack,packOf,takesOf,firstSound,known} from '../public/sound-bank.js';
import {packs,airs,song} from '../public/sound-list.js';
import {soundscape} from '../public/sound.js';
import {sceneOf,packsFor,sceneAir} from '../public/sound-scene.js';
import {rides} from '../public/nest-play.js';
import {startOf,hornOf} from '../public/nest-acts.js';
import {traits} from '../public/pet-traits.js';

const folder=new URL('../public/art/sound/',import.meta.url);
const load=async name=>{const file=await readFile(new URL(name+'.bin',folder));return file.buffer.slice(file.byteOffset,file.byteOffset+file.length)};
const source=name=>readFile(new URL('../public/'+name,import.meta.url),'utf8');
const clipOf=name=>cue(name).parts[0][0];
const pause=(ms=0)=>new Promise(resolve=>setTimeout(resolve,ms));

test('Every clip in the list is in its pack, and every pack is one the game can ask for',async()=>{
 const wanted=new Set([...Object.keys(packs),...Object.keys(airs).map(k=>'air-'+k),...[...song.order].map(k=>'song-'+k),...traits.slice(1).map((_,i)=>'pet-'+(i+1))]);
 assert.deepEqual((await readdir(folder)).map(f=>f.replace('.bin','')).sort(),[...wanted].sort());
 for(const [pack,line] of Object.entries(packs)){
  const read=openPack(await load(pack));
  for(const word of line.split(' ')){
   const [name,count=1]=word.split(':');
   for(let i=0;i<count;i++)assert.ok(read(name+(i||'')).byteLength>300,name+i);
   assert.equal(packOf(name),pack);assert.equal(takesOf(name),Number(count))
  }
 }
 for(const k of Object.keys(airs))assert.ok(openPack(await load('air-'+k))(k).byteLength>50000,k);
 for(const k of song.order)assert.ok(openPack(await load('song-'+k))('song').byteLength>200000,k)
});
test('A pack stays small enough for a phone on a slow connection',async()=>{
 let total=0;
 for(const name of await readdir(folder)){const size=(await load(name.replace('.bin',''))).byteLength;total+=size;assert.ok(size<420*1024,name+' '+size)}
 assert.ok(total<5*1024*1024,String(total))
});
test('All buttons share one sound, also the ones nobody has thought of yet',()=>{
 for(const key of ['tab','back','close','settings','modes','home','join','leave','start','journey','level','farm','wallet','seed','guide','a-new-button','constructor','toString'])assert.equal(clipOf(key),'tap',key)
});
test('Actions answer with a sound of their own that exists',async()=>{
 const keys=['buy','sold','reward','unlock','upgrade','error','sow','harvest','water','mill','cook','barn','rain','breed','cardPick','cardDrop','shuffle','stone','ball','rail','pocket','cue','bomb','arenaWin','arenaEnd','bloomWin','mazeClear','message','chatSend','shutter','adjust','tryClothes','tryShoe','tryHair','tryJewel','pan:cut','pan:bake','pan:pour','pan:serve','pan:mix','fx:shot','fx:cannon','fx:hurt','fx:kill','fx:heal','fx:dash','fx:reload','fx:vanish','fx:punch','fx:spray','fx:bump','fx:right','fx:wrong','fx:timeup','fx:count','fx:step','fx:blast','fx:power','hue:right','g.hit','g.boom','boss:3','omen:3','bossdown:3','t.piano'];
 for(const key of keys)for(const [clip] of cue(key,3).parts){assert.notEqual(clip,'tap',key);assert.ok(known(clip),key+' '+clip)}
 // Names used by the screens, so that a typing mistake does not become a tap.
 const files=(await readdir(new URL('../public/',import.meta.url))).filter(f=>f.endsWith('.js')&&!f.startsWith('sound'));
 let seen=0;
 for(const file of files)for(const [,name] of (await source(file)).matchAll(/['"]((?:fx:|hue:|[gto]\.)[a-z][A-Za-z]*\d?)['"]/g)){
  assert.notEqual(clipOf(name),'tap',file+' '+name);seen++
 }
 assert.ok(seen>70,String(seen))
});
test('The eight bosses each have a voice',async()=>{
 const read=openPack(await load('boss')),voices=new Set();
 for(let i=0;i<8;i++){assert.ok(cue('boss:'+i).parts.some(([clip])=>clip==='g.boss'+i));voices.add(Buffer.from(read('g.boss'+i)).toString('base64'))}
 assert.equal(voices.size,8)
});
test('A pet sounds different in every kind of care and grows a deeper voice',()=>{
 for(let id=1;id<traits.length;id++){
  const say=(action,level)=>JSON.stringify(cue('pet:'+action,id,level).parts);
  const actions=['hatch','pet','play','dance','level','feed','awaken','trip','home','work','away','helper','join','greet'];
  assert.equal(new Set(actions.map(k=>say(k,1))).size,actions.length);
  assert.equal(new Set([1,4,7,10,11].map(level=>say('greet',level))).size,5);
  for(const action of actions)for(const [clip] of cue('pet:'+action,id,1).parts)assert.ok(clip.startsWith('pet-'+id+'/')||known(clip),clip)
 }
});

// A device that only writes down what it was asked to play.
function device(){
 const started=[],param=()=>({value:0,setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=more=>({connect(){},disconnect(){},gain:param(),frequency:param(),playbackRate:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),...more});
 const ctx={state:'running',currentTime:1,sampleRate:44100,destination:node(),
  createGain:()=>node(),createDynamicsCompressor:()=>node(),
  createOscillator:()=>node({start:at=>started.push(['note',at]),stop(){}}),
  createBufferSource(){const n=node({stop(){n.stopped=true}});n.start=(at,from)=>{n.at=at;n.from=from;started.push([n.buffer.name,at,n])};return n},
  resume:async()=>{},suspend:async()=>{}};
 return {ctx,started}
}
const bankOf=(late=0)=>({clip:(ctx,name)=>{const hit={buffer:{name},from:0};return late?pause(late).then(()=>hit):hit},warm:async()=>{}});

test('Sound off, a muted slider and fast repeats stay silent',()=>{
 const {ctx,started}=device(),user={sound:true},{tone}=soundscape(user,()=>ctx,bankOf());
 tone('tab');tone('back');assert.equal(started.length,1,'one press, two screens, one sound');
 ctx.currentTime+=.2;user.fxVolume=0;tone('tab');assert.equal(started.length,1);
 tone('pet:greet',3,1);assert.equal(started.at(-1)[0],'pet-3/call');
 user.petVolume=0;ctx.currentTime+=1;tone('pet:greet',4,1);assert.equal(started.length,2);
 user.sound=false;user.fxVolume=85;tone('buy');assert.equal(started.length,2)
});
test('A new pet voice replaces the one before it and leaves the other sounds alone',()=>{
 const {ctx,started}=device(),{tone}=soundscape({sound:true},()=>ctx,bankOf());
 tone('g.boom');tone('pet:greet',3,1);ctx.currentTime+=.3;tone('pet:greet',4,1);
 assert.ok(started[1][2].stopped);assert.ok(!started[0][2].stopped);assert.ok(!started[2][2].stopped)
});
test('Takes of one sound follow each other, and a plain number is still a note',()=>{
 const {ctx,started}=device(),{tone}=soundscape({sound:true},()=>ctx,bankOf());
 for(let i=0;i<4;i++){tone('g.bite');ctx.currentTime+=.5}
 assert.equal(new Set(started.map(([name])=>name)).size,4);
 tone(660,.06,990,.03);assert.equal(started.at(-1)[0],'note')
});
test('A recording that arrives too late is dropped instead of surprising the player',async()=>{
 const {ctx,started}=device(),{tone}=soundscape({sound:true},()=>ctx,bankOf(15));
 tone('buy');await pause(30);assert.equal(started.length,1);
 tone('sold');ctx.currentTime+=3;await pause(30);assert.equal(started.length,1)
});
test('The bank asks for a pack once, tries again after a failure and drops old clips, never the buttons',async()=>{
 let asked=0,down=true;
 const ctx={decodeAudioData:async(data,done)=>done({duration:40,sampleRate:44100,getChannelData:()=>new Float32Array(64).fill(.5)})};
 const bank=soundBank(async pack=>{asked++;if(down)throw Error('offline');return load(pack)},100);
 await assert.rejects(Promise.resolve(bank.clip(ctx,'tap')));
 down=false;const again=soundBank(async pack=>{asked++;return load(pack)},100);asked=0;
 const [a,b]=await Promise.all([again.clip(ctx,'tap'),again.clip(ctx,'tap')]);
 assert.equal(a,b);assert.equal(asked,1);
 assert.equal(again.clip(ctx,'tap').buffer,a.buffer,'ready at once the second time');
 for(const name of ['card','stone','ball'])await again.clip(ctx,name);
 assert.ok(again.clip(ctx,'tap').buffer);assert.ok(again.clip(ctx,'ball').buffer);assert.ok(!again.clip(ctx,'card').buffer)
});
test('Silence added by the encoder is skipped',()=>{
 const wave=new Float32Array(4000);wave.fill(.4,1105);
 assert.ok(Math.abs(firstSound(wave,44100)-(1105/44100-.002))<1e-4);
 assert.equal(firstSound(new Float32Array(100),44100),0)
});
test('Each place has its own air, and a match or a video has none',()=>{
 const page=({open=[],data={},hidden=false})=>({hidden,querySelector:s=>open.includes(s)?{dataset:data,closest:()=>null}:null});
 assert.equal(sceneOf(page({open:['#lobby']})),'song');
 assert.equal(sceneOf(page({open:['#lobby','#modal[open] .skyFarm']})),'song');
 assert.equal(sceneOf(page({open:['.lagoon']})),'sea');
 assert.equal(sceneOf(page({open:['.guard'],data:{world:'4'}})),'night');
 assert.equal(sceneOf(page({open:['.nest'],data:{sky:'mua'}})),'rain');
 assert.equal(sceneOf(page({open:['#battle']})),'');
 assert.equal(sceneOf(page({open:['#lobby','dialog[open] video']})),'');
 assert.equal(sceneOf(page({open:['#lobby'],hidden:true})),'');
 for(const open of ['.guard','.nest','.lagoon','#kitchen','#battle','#maze'])for(const pack of packsFor(page({open:[open]})))assert.ok(Object.hasOwn(packs,pack),pack);
 for(const world of [0,1,2,3,4,5,6,7])assert.ok(Object.hasOwn(airs,sceneOf(page({open:['.guard'],data:{world:String(world)}}))))
});
test('Every vehicle has a sound for setting off and one for its horn',()=>{
 for(const id of Object.keys(rides))for(const name of [startOf(id),hornOf(id)])assert.notEqual(clipOf(name),'tap',id+' '+name);
 assert.equal(hornOf('police'),'o.siren');assert.equal(hornOf('car'),'o.horn');assert.equal(startOf('xemay'),'o.motor');assert.equal(hornOf('pony'),'o.whinny')
});
// Places on screen by selector, and every recording the scene starts there.
function stage(...open){
 const started=[],param=()=>({value:0,setTargetAtTime(){},setValueAtTime(){},cancelScheduledValues(){}});
 const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param(),Q:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()});
 const ctx={state:'running',currentTime:1,destination:{},createGain:node,createBiquadFilter:node,createDynamicsCompressor:node,createBufferSource:()=>{const n={...node(),start(at){n.at=at;started.push(n)},stop(at){n.ends=at}};return n}};
 const place={open,sky:''},doc={hidden:false,querySelector:selector=>place.open.includes(selector)?{closest:()=>null,dataset:{sky:place.sky}}:null};
 // Like the real bank: a promise the first time, the clip itself after that.
 const ready=new Set(),bank={warm(){},clip:(_,key)=>ready.has(key)?{buffer:{key},from:0}:(ready.add(key),Promise.resolve({buffer:{key},from:0}))};
 const moves=[],user={sound:true},air=sceneAir(doc,()=>ctx,user,bank,name=>moves.push(name));
 return {started,ctx,place,user,moves,look:async()=>{air.look();await pause()}}
}
test('The air of a place comes back when the player returns to it',async()=>{
 const {started,place,look}=stage('.lagoon');
 await look();assert.equal(started.length,1);
 place.open=['#battle'];await look();assert.equal(started.length,1);
 place.open=['.lagoon'];await look();assert.equal(started.length,2)
});
test('The lobby plays its song without a gap and never the weather',async()=>{
 const {started,ctx,look}=stage('#lobby');
 for(let i=0;i<460;i++){await look();ctx.currentTime+=.5}
 assert.ok(started.length>=8);
 assert.equal(started.slice(0,8).map(n=>n.buffer.key).join(),[...song.order].map(k=>'song-'+k+'/song').join());
 for(let i=1;i<started.length;i++)assert.ok(Math.abs(started[i].at-started[i-1].at-song.length)<1e-6)
});
test('The weather of Tổ Ấm ends at the door, and the song goes on with its next part',async()=>{
 const {started,ctx,place,user,moves,look}=stage('#lobby');
 await look();assert.equal(started[0].buffer.key,'song-1/song');
 Object.assign(place,{open:['.nest','#lobby'],sky:'bao'});await look();
 assert.equal(started[1].buffer.key,'air-storm/storm');assert.ok(started[1].loop);assert.ok(started[0].ends<ctx.currentTime+1);
 ctx.currentTime+=5;place.open=['#lobby'];await look();
 assert.ok(started[1].ends<ctx.currentTime+1);assert.equal(started[2].buffer.key,'song-2/song');
 assert.deepEqual(moves,['song','storm','song']);
 user.musicVolume=0;await look();assert.ok(started[2].ends<ctx.currentTime+1);await look();assert.equal(started.length,3)
});
test('Thunder that is still rolling fades when the player walks out',()=>{
 const {ctx,started}=device(),old=globalThis.document;let open='.nest';
 globalThis.document={hidden:false,addEventListener(){},querySelector:s=>s===open?{closest:()=>null,dataset:{sky:'bao'}}:null};
 try{
  const {tone,mix}=soundscape({sound:true},()=>ctx,bankOf());
  tone('nest:thunder');tone('buy');mix();assert.ok(!started[0][2].stopped);
  open='#lobby';mix();assert.ok(started[0][2].stopped);assert.ok(!started[1][2].stopped)
 }finally{globalThis.document=old}
});
