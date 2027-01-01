// What a piece offers whoever stands beside it, the quiet doings at home and all lamps at once.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {items} from '../public/nest-data.js';
import {addItem,emptyHome,decode,encode,fromStore,nestState,storePieces,validNest} from '../public/nest-rules.js';
import {cue} from '../public/sound-cues.js';
import {acts} from '../public/nest-play.js';
import {chores} from '../public/nest-chores.js';
import {propNames} from '../public/nest-props.js';
import {lockOf} from '../public/nest-share.js';
import {nestUse,isQuiet,nearestOf,offerOf,switchAll,useOf} from '../public/nest-use.js';
import {dimmed,flood,isDark,lightsOf} from '../public/nest-dusk.js';
import {yardGlow} from '../public/nest-meadow.js';
import {roomsOf,lotOf,packs} from '../public/nest-rules.js';

test('Every quiet doing belongs to a piece and has words, a movement, a sound and a prop that exist',()=>{
 const play=readFileSync(new URL('../public/nest-play.js',import.meta.url),'utf8');
 assert.ok(Object.keys(chores).length>60);
 for(const [id,a] of Object.entries(chores)){
  assert.ok(items[id],id);assert.equal(acts[id],a,id+' has one doing');assert.ok(a.say&&a.say.length<=20,id+' '+a.say);assert.equal(useOf(id),'act',id);
  if(a.arms)assert.match(play,new RegExp('\\b'+a.arms+'\\b'),id+' '+a.arms);
  if(a.prop)assert.ok(propNames.includes(a.prop),id+' '+a.prop);
  if(a.sound)assert.ok(cue(a.sound)?.parts?.length,id+' '+a.sound)
 }
});
test('The button names the use of each piece, and the one the player faces comes first',()=>{
 const home=emptyHome(),chair=addItem(home,'armchair',{x:0,z:1}),lamp=addItem(home,'lampfloor',{x:.4,z:.8}),stairs=addItem(home,'stairs',{x:4,z:4});
 assert.deepEqual([useOf('armchair'),useOf('bed2'),useOf('lampfloor'),useOf('stairs'),useOf('rugr')],['sit','lie','lamp','stairs','']);
 assert.equal(offerOf(lamp,0).say,'Tắt đèn');lamp.off=1;assert.equal(offerOf(lamp,0).say,'Bật đèn');
 assert.equal(offerOf(stairs,0).say,'Lên tầng 2');assert.equal(offerOf(stairs,1).say,'Xuống tầng 1');
 assert.ok(offerOf(chair,0,1).full);assert.equal(offerOf(chair,0,1).say,'Đang có người');
 const gap=(it)=>Math.hypot(it.x,it.z)-.5,me={f:0,x:0,z:0,yaw:0};
 assert.equal(nearestOf(home.items,me,gap),chair);assert.equal(nearestOf([lamp],me,gap),lamp);assert.equal(nearestOf(home.items,{...me,f:1},gap),null);
 assert.equal(nearestOf([],me,gap),null);
 // Beside a bridge only the lively pieces keep the button.
 assert.deepEqual(['armchair','lampfloor','fridge','swing','scooter','zcrown'].map(isQuiet),[true,true,true,false,false,false])
});
test('Friends may use the things unless the owner says otherwise, and the save keeps the choice',()=>{
 const id='a'.repeat(10),plain=nestState({start:0});
 assert.equal(plain.share,'friends');assert.equal(nestState({start:0,share:'none'}).share,'none');assert.equal(nestState({start:0,share:'constructor'}).share,'friends');
 assert.deepEqual([lockOf(undefined,[id],id),lockOf('friends',[],id),lockOf('friends',null,id),lockOf('all',[],id),lockOf('none',[id],id)],['','friends','friends','','none']);
 assert.deepEqual([lockOf('friends',[],id,[id]),lockOf('none',[],id,[id]),lockOf('none',[],id,[])],['','','none']);
 const ok=share=>validNest({nest:{...plain,share}},{nest:plain});
 for(const k of ['friends','all','none',undefined])assert.equal(ok(k),0,k);
 for(const k of ['x','toString',1,null])assert.equal(ok(k),false,String(k))
});
test('In a home that is not shared a guest gets no answer from its things, only the stairs',()=>{
 const said=[],home=emptyHome(),chair=addItem(home,'armchair',{x:0,z:1}),rug=addItem(home,'rugr',{x:0,z:0}),stairs=addItem(home,'stairs',{x:4,z:4});
 const ui={ctx:{kind:'guest',name:'An',locked:'none'},home,scene:{playing:null,hero:{}},outing:{cut:()=>said.push('cut'),off:()=>said.push('off')}};
 const {locked,lockTo,whyLocked}=nestUse({ui,tone(){},toast:text=>said.push(text),mine:()=>false,done(){},castOn(){},bar(){},feasting:()=>false});
 assert.deepEqual([chair,rug,stairs].map(locked),[true,false,false]);assert.match(whyLocked(),/An chưa cho khách/);
 lockTo('');assert.deepEqual([locked(chair),whyLocked()],[false,'']);said.length=0;
 // Whoever sits, plays or drives stops. A car from another home drives on.
 for(const [scene,want] of [[{hero:{rest:{}}},'off'],[{playing:{kind:'act'}},'off'],[{playing:{kind:'ride'}},'cut'],[{playing:{kind:'ride',foreign:true}},'']]){
  ui.ctx.locked='';ui.scene=scene;said.length=0;lockTo('friends');assert.deepEqual(said.slice(0,-1),want?[want]:[])
 }
 ui.ctx={kind:'mine'};assert.equal(locked(chair),false)
});
test('The master switch turns every lamp off, then every lamp on, also after a reload',()=>{
 const home=emptyHome();assert.equal(switchAll(home),'');assert.deepEqual(lightsOf(home),{n:0,lit:false});assert.ok(!isDark(home));
 const a=addItem(home,'lampfloor',{x:1,z:1}),b=addItem(home,'lampfloor',{x:2,z:1}),chair=addItem(home,'armchair');a.off=1;
 assert.equal(switchAll(home),'off');assert.deepEqual([a.off,b.off],[1,1]);assert.ok(!chair.off);assert.deepEqual(lightsOf(home),{n:2,lit:false});assert.ok(isDark(home));
 // One that was dark before comes on with the others. Plans of older versions named those that shone.
 const reload=decode({...encode(home),lights:[1]});assert.equal(switchAll(reload),'on');assert.deepEqual(reload.items.slice(0,2).map(it=>it.off),[0,0]);
 a.off=0;assert.equal(switchAll(home),'off');assert.equal(switchAll(home),'on');assert.deepEqual([a.off,b.off],[0,0]);assert.ok(!isDark(home))
});
test('With every lamp off the gate, the way and the towers go dark too, and come back',()=>{
 const level=12,home=decode(packs[0].plan,{level}),rooms=roomsOf(home,0,lotOf(level));if(!lightsOf(home).n)addItem(home,'lampfloor');
 const lamps=home.items.filter(it=>items[it.id].lamp);for(const it of lamps)it.off=0;
 assert.ok(yardGlow(home,level,rooms).length);switchAll(home);assert.deepEqual(yardGlow(home,level,rooms),[]);switchAll(home);assert.ok(yardGlow(home,level,rooms).length);
 const paint={solid:{},leaf:{},dimSolid:{},dimLeaf:{},glass:{}},all=[{material:paint.solid},{material:paint.leaf},{material:paint.glass}],halo={visible:true},group={userData:{life:{userData:{lights:[halo]}}},traverse:fn=>all.forEach(fn)};
 dimmed(group,paint,true);assert.deepEqual(all.map(o=>Object.keys(paint).find(k=>paint[k]===o.material)),['dimSolid','dimLeaf','glass']);assert.ok(!halo.visible);
 dimmed(group,paint,false);assert.deepEqual(all.map(o=>Object.keys(paint).find(k=>paint[k]===o.material)),['solid','leaf','glass']);assert.ok(halo.visible);
 const map={image:{data:new Uint8Array(8).fill(255)}};flood(map,false);assert.deepEqual([...map.image.data],[0,255,255,255,0,255,255,255]);flood(map,true);assert.equal(map.image.data[4],255)
});

test('Stored copies keep their own finish, consume no stock until placed and cannot grant items',()=>{
 const home=emptyHome(),id='armchair',one=addItem(home,id,{s:135,t:12,c:5,r:45}),two=addItem(home,id,{c:4,s:90});
 storePieces(home,[one,two]);
 const data=JSON.parse(JSON.stringify(encode(home)));
 assert.equal(decode(data,{own:{}}).stored.length,0);
 const saved=decode(data,{own:{armchair:2}});
 const out=addItem(saved,id),take=fromStore(saved,out);
 assert.equal(saved.stored.length,2);assert.equal(out.c,4);take();
 const next=addItem(saved,id);fromStore(saved,next)();
 assert.deepEqual([next.s,next.c,next.t,next.r],[135,5,12,45]);assert.equal(saved.stored.length,0)
});
