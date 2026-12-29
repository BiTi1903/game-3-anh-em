import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {cue} from '../public/sound-cues.js';
import {soundBank,openPack,packOf,takesOf,firstSound,known} from '../public/sound-bank.js';
import {packs,airs,song} from '../public/sound-list.js';
import {soundscape} from '../public/sound.js';
import {sceneOf,packsFor,sceneAir,places} from '../public/sound-scene.js';
import {between,deck} from '../public/sound-chance.js';
import {rides} from '../public/nest-play.js';
import {items} from '../public/nest-data.js';
import {startOf,hornOf} from '../public/nest-acts.js';
import {instruments,keyboard,nearest} from '../public/sound-keys.js';
import {kitOn,padAt,padFor,pads} from '../public/nest-drums.js';
import {packNote,validNotes} from '../public/nest-music.js';
import {recorded} from '../public/sound-keys-list.js';
import {traits} from '../public/pet-traits.js';

const folder=new URL('../public/art/sound/',import.meta.url);
const load=async name=>{const file=await readFile(new URL(name+'.bin',folder));return file.buffer.slice(file.byteOffset,file.byteOffset+file.length)};
const source=name=>readFile(new URL('../public/'+name,import.meta.url),'utf8');
const clipOf=name=>cue(name).parts[0][0];
const pause=(ms=0)=>new Promise(resolve=>setTimeout(resolve,ms));

test('Every clip in the list is in its pack, and every pack is one the game can ask for',async()=>{
 const wanted=new Set([...Object.keys(packs),...Object.keys(airs).map(k=>'air-'+k),...[...song.parts].map(k=>'song-'+k),...traits.slice(1).map((_,i)=>'pet-'+(i+1)),...instruments.map(k=>'keys-'+k)]);
 assert.deepEqual((await readdir(folder)).map(f=>f.replace('.bin','')).sort(),[...wanted].sort());
 for(const [pack,line] of Object.entries(packs)){
  const read=openPack(await load(pack));
  for(const word of line.split(' ')){
   const [name,count=1]=word.split(':');
   for(let i=0;i<count;i++)assert.ok(read(name+(i||'')).byteLength>300,name+i);
   assert.equal(packOf(name),pack);assert.equal(takesOf(name),Number(count))
  }
 }
 // The steady air of a place, then the takes of everything that lives there.
 for(const [k,[seconds,life]] of Object.entries(airs)){
  const read=openPack(await load('air-'+k));if(seconds)assert.ok(read(k).byteLength>50000,k);
  for(const word of life.split(' ').filter(Boolean)){const [name,count]=word.split(':');for(let i=0;i<count;i++)assert.ok(read(name+(i||'')).byteLength>1000,k+' '+name+i)}
 }
 for(const k of song.parts)assert.ok(openPack(await load('song-'+k))('song').byteLength>200000,k)
});
test('A pack stays small enough for a phone on a slow connection',async()=>{
 // The keys of an instrument are only fetched by somebody who sits down at it.
 let total=0,keys=0,horns=0;
 for(const name of await readdir(folder)){const size=(await load(name.replace('.bin',''))).byteLength;if(name.startsWith('keys-'))keys+=size;else if(['horn','call'].includes(name.replace('.bin','')))horns+=size;else total+=size;assert.ok(size<420*1024,name+' '+size)}
 assert.ok(total<8*1024*1024,String(total));assert.ok(horns<500*1024,String(horns));assert.ok(keys<2*1024*1024,String(keys))
});
test('Every recorded key is in its pack, and a key between two recordings bends the nearest',async()=>{
 assert.deepEqual(Object.keys(recorded).sort(),[...instruments].sort());
 for(const k of instruments){
  const read=openPack(await load('keys-'+k));for(const key of recorded[k])assert.ok(read(String(key)).byteLength>1000,k+' '+key);
  // Bent by more than half an octave a recording no longer sounds like the instrument.
  for(let key=recorded[k][0];key<=recorded[k].at(-1);key++)assert.ok(Math.abs(nearest(k,key)-key)<=6,k+' '+key)
 }
});
test('Every piece of the drum kit has a sound and a letter of its own, and lies on the panel of every screen',()=>{
 assert.deepEqual(pads.map(p=>p.key).sort((a,b)=>a-b),recorded.kit);assert.equal(new Set(pads.map(p=>p.hint)).size,pads.length);
 for(const p of pads){assert.equal(padFor(p.hint),p);assert.ok(validNotes([packNote(0,p.key,3.5,.9)]),p.name)}
 for(const [w,h] of [[380,430],[308,270],[450,330],[610,540],[300,262]]){
  const list=kitOn(w,h);
  list.forEach((p,i)=>{
   assert.ok(p.x-p.r>-3&&p.x+p.r<w+3&&p.y-p.r>-3&&p.y+p.r<h+3,p.name+' '+w);assert.ok(p.r>=30,p.name+' is wide enough for a finger at '+w);
   assert.equal(padAt(list,p.x,p.y).pad,p);assert.ok(padAt(list,p.x,p.y).off<.01);
   for(const q of list.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>(p.r+q.r)*.97,p.name+' and '+q.name+' at '+w)
  });
  assert.equal(padAt(list,-200,-200),null)
 }
});
test('An instrument is silent until its keys are there, and stops when the player gets up',async()=>{
 const made=[],param=()=>({value:0,setValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}});
 const node=()=>({gain:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(o){return o},disconnect(){}});
 const context={currentTime:1,sampleRate:8000,destination:{},createGain:node,createDynamicsCompressor:node,createConvolver:node,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)}),
  createBufferSource(){const s={...node(),playbackRate:param(),start(t){s.at=t},stop(t){s.end=t}};made.push(s);return s}};
 const asked=[],user={sound:true},keys=keyboard({context:()=>context,user,bank:{clip:async(_,name)=>{asked.push(name);return {buffer:{},from:0}}}});
 assert.equal(keys.strike(60),false);await keys.ready('grand');assert.deepEqual(asked,recorded.grand.map(k=>'keys-grand/'+k));
 assert.equal(keys.strike(62,{at:.5}),true);assert.ok(Math.abs(made[0].at-1.502)<1e-9);assert.ok(Math.abs(made[0].playbackRate.value-2**((62-nearest('grand',62))/12))<1e-9);
 user.sound=false;assert.equal(keys.strike(62),false);user.sound=true;
 for(let i=0;i<60;i++)keys.strike(60);assert.ok(made[1].end<1.5,'the oldest note makes room');
 await keys.ready('grand');assert.equal(asked.length,recorded.grand.length);
 // The hi-hat that shuts ends the open one, and nothing else.
 await keys.ready('kit');made.length=0;for(const key of [46,49,42])keys.strike(key,{long:3});assert.ok(made[0].end<1.3);assert.ok(made[1].end>4);
 keys.drop();assert.equal(keys.strike(60),false)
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
test('Takes of one sound change every time, and a plain number is still a note',()=>{
 const {ctx,started}=device(),{tone}=soundscape({sound:true},()=>ctx,bankOf());
 for(let i=0;i<4;i++){tone('g.bite');ctx.currentTime+=.5}
 assert.equal(new Set(started.map(([name])=>name)).size,4);
 for(let i=0;i<40;i++){tone('o.thunder');ctx.currentTime+=.5}
 const claps=started.slice(4);for(let i=1;i<40;i++)assert.notEqual(claps[i][0],claps[i-1][0]);
 assert.ok(new Set(claps.map(([,,n])=>n.playbackRate.value.toFixed(3))).size>20);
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
 for(const world of [0,1,2,3,4,5,6,7])assert.ok(Object.hasOwn(places,sceneOf(page({open:['.guard'],data:{world:String(world)}}))));
 const home=data=>sceneOf(page({open:['.nest'],data}));
 assert.equal(home({sky:'giong',season:'ha'}),'storm');assert.equal(home({sky:'bao',season:'dong'}),'gale');
 assert.equal(home({sky:'sang',season:'dong'}),'cold');assert.equal(home({sky:'toi',season:'dong'}),'frost');assert.equal(home({sky:'toi',season:'thu'}),'night');
 // Every visitor is a recording that exists.
 for(const {bed,life} of Object.values(places)){
  assert.ok(airs[bed][0]>10,bed);
  for(const [clip] of life){const [pack,name]=clip.split('/');assert.ok(name?airs[pack][1].includes(name+':'):known(clip),clip)}
 }
});
test('Every vehicle has a sound for setting off and one for its horn',()=>{
 for(const id of Object.keys(rides))for(const name of [startOf(id),hornOf(id)])assert.notEqual(clipOf(name),'tap',id+' '+name);
 assert.equal(hornOf('police'),'o.siren');assert.equal(startOf('xemay'),'o.motor');assert.equal(hornOf('pony'),'o.whinny');
 // No two share a horn, and the rarest have the long calls.
 assert.equal(new Set(Object.keys(rides).map(hornOf)).size,Object.keys(rides).length);
 for(const id of Object.keys(rides))if(hornOf(id).startsWith('h.'))assert.equal(packOf(hornOf(id)),items[id].tier===4?'call':'horn',id);
 for(const pack of ['horn','call'])for(const name of packs[pack].split(' '))assert.ok(rides[name.slice(2)],name)
});
// Places on screen by selector, and every recording the scene starts there.
function stage(...open){
 const started=[],param=()=>({value:0,setTargetAtTime(){},setValueAtTime(){},setValueCurveAtTime(){},cancelScheduledValues(){}});
 const node=()=>({connect(){},disconnect(){},gain:param(),playbackRate:param(),frequency:param(),Q:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()});
 const ctx={state:'running',currentTime:1,destination:{},createGain:node,createBiquadFilter:node,createDynamicsCompressor:node,createBufferSource:()=>{const n={...node(),start(at,from){n.at=at;n.from=from;started.push(n)},stop(at){n.ends=at}};return n}};
 const place={open,sky:'',season:'ha'},doc={hidden:false,querySelector:selector=>place.open.includes(selector)?{closest:()=>null,dataset:{sky:place.sky,season:place.season}}:null};
 // Like the real bank: a promise the first time, the clip itself after that.
 const ready=new Set(),bank={warm(){},clip:(_,key)=>ready.has(key)?{buffer:{key},from:0}:(ready.add(key),Promise.resolve({buffer:{key},from:0}))};
 const moves=[],user={sound:true},air=sceneAir(doc,()=>ctx,user,bank,name=>moves.push(name));
 const look=async()=>{air.look();await pause()},stay=async(seconds,step=.4)=>{for(let t=0;t<seconds;t+=step){await look();ctx.currentTime+=step}};
 return {started,ctx,place,user,moves,look,stay}
}
test('A deck deals every card once a round and never the same one twice in a row',()=>{
 const deal=deck([0,1,2,3,4]);let last;
 for(let round=0;round<200;round++){const cards=Array.from({length:5},deal);assert.equal(new Set(cards).size,5);assert.notEqual(cards[0],last);last=cards[4]}
 assert.equal(deck(['only'])(),'only');
 for(let i=0;i<50;i++){const n=between(2,3);assert.ok(n>=2&&n<3)}
});
test('The air of a place comes back when the player returns to it',async()=>{
 const {started,place,look}=stage('.lagoon'),beds=()=>started.filter(n=>n.buffer.key==='air-sea/sea').length;
 await look();await look();assert.equal(beds(),2,'one for each ear');
 place.open=['#battle'];await look();await look();assert.equal(beds(),2);
 place.open=['.lagoon'];await look();await look();assert.equal(beds(),4)
});
test('A garden is never the same loop twice',async()=>{
 const {started,stay}=stage('.guard');await stay(600);
 const beds=started.filter(n=>n.loop),calls=started.filter(n=>!n.loop);
 // The air: always covered, from ever another place in the recording.
 assert.ok(beds.length>90);assert.ok(new Set(beds.map(n=>n.from.toFixed(1))).size>50);
 for(let at=5;at<590;at++)assert.ok(beds.filter(n=>n.at<=at&&n.ends>at).length>1,'air at '+at);
 // The birds: many takes, no two alike in a row, no regular beat between them.
 const visits=calls.filter(n=>n.buffer.key.startsWith('air-garden/')).sort((a,b)=>a.at-b.at),gaps=visits.slice(1).map((n,i)=>n.at-visits[i].at);
 assert.ok(visits.length>60&&visits.length<400,String(visits.length));
 assert.ok(new Set(visits.map(n=>n.buffer.key)).size>14);
 assert.ok(new Set(gaps.map(gap=>gap.toFixed(1))).size>30);
 assert.ok(calls.every(n=>n.at>=1&&n.playbackRate.value>.9&&n.playbackRate.value<1.1))
});
test('The lobby deals the parts of its song in a new order, on the beat, and rests now and then',async()=>{
 const {started,stay}=stage('#lobby');await stay(1500,.5);
 const order=started.map(n=>n.buffer.key);assert.ok(order.length>35);
 assert.ok(order.every(key=>/^song-[1-8]\/song$/.test(key)));
 for(let i=0;i+8<=order.length;i+=8)assert.equal(new Set(order.slice(i,i+8)).size,8);
 const waits=started.slice(1).map((n,i)=>n.at-started[i].at-song.length),rests=waits.filter(wait=>wait>1e-6);
 assert.ok(waits.every(wait=>wait>-1e-6));assert.ok(rests.length>=4&&rests.length<=waits.length/3,String(rests.length));
 assert.ok(rests.every(rest=>rest>=9&&rest<=27));
 for(let i=1;i<order.length;i++)assert.notEqual(order[i],order[i-1])
});
test('The weather of Tổ Ấm ends at the door, and the song goes on with its next part',async()=>{
 const {started,ctx,place,user,moves,look,stay}=stage('#lobby'),bed=()=>started.filter(n=>n.loop&&n.buffer.key==='air-storm/storm');
 await look();const first=started[0].buffer.key;assert.match(first,/^song-/);
 Object.assign(place,{open:['.nest','#lobby'],sky:'giong'});await look();await look();
 assert.equal(bed().length,2);assert.ok(started[0].ends<ctx.currentTime+1);
 await stay(5);place.open=['#lobby'];await look();
 assert.ok(started.filter(n=>!/^song/.test(n.buffer.key)).every(n=>n.ends<ctx.currentTime+1));
 const songs=()=>started.filter(n=>/^song/.test(n.buffer.key));assert.equal(songs().length,2);assert.notEqual(songs()[1].buffer.key,first);
 assert.deepEqual(moves,['song','storm','song']);
 user.musicVolume=0;await look();assert.ok(songs()[1].ends<ctx.currentTime+1);const before=started.length;await look();assert.equal(started.length,before)
});
test('Over one home the weather turns slowly, and the old one does not follow the player out',async()=>{
 const {started,ctx,place,look,stay}=stage('.nest');place.sky='mua';await stay(6);
 place.sky='sang';await look();
 const rain=started.filter(n=>n.loop&&n.buffer.key==='air-rain/rain'&&n.ends>ctx.currentTime);
 assert.ok(rain.length&&rain.some(n=>n.ends>ctx.currentTime+5),'still fading');
 await look();assert.ok(started.some(n=>n.buffer.key==='air-garden/garden'));
 place.open=['#lobby'];await look();
 assert.ok(started.filter(n=>n.buffer.key.startsWith('air-')).every(n=>n.ends<ctx.currentTime+1))
});
test('A tune in Tổ Ấm changes from one touch to the next',()=>{
 for(const name of ['nest:harp','nest:box','nest:tune','nest:works','nest:spark','nest:open']){
  const heard=Array.from({length:12},()=>JSON.stringify(cue(name).parts));
  assert.ok(new Set(heard).size>3,name);for(let i=1;i<12;i++)assert.notEqual(heard[i],heard[i-1],name);
  for(const [clip,wait,gain,rate] of cue(name).parts)assert.ok(known(clip)&&wait>=0&&wait<12&&gain>0&&gain<=1&&rate>.5&&rate<3,name)
 }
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
