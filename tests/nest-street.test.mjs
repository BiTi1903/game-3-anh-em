import test from 'node:test';
import assert from 'node:assert/strict';
import {besides,neighbourhood,rowOf} from '../public/nest-neighbours.js';
import * as T from '../public/three.module.min.js';
import {crossing,layout,planks,slant,street,joined} from '../public/nest-street.js';
import {packs,decode,lotOf,roomsOf,edge,emptyHome,addItem,builtFloors} from '../public/nest-rules.js';
import {layRoom} from '../public/nest-hands.js';
import {walkways} from '../public/nest-walk.js';
import {buildCeiling,tallRule,wallSides} from '../public/nest-build.js';
import {paints} from '../public/nest-paint.js';

const people=n=>Array.from({length:n},(_,i)=>({id:'p'+i,name:'Bạn '+i}));

test('The friends a player knows live closest, and the row has an end',()=>{
 assert.deepEqual(rowOf(people(4),['p2','p0']),['','p2','p0','p1','p3']);
 assert.equal(rowOf(people(32),[]).length,12);assert.deepEqual(rowOf([],[]),[''])
});

test('A few players all live in the same row, so each sees who sees them',()=>{
 for(const n of [2,3,5,12]){
  const all=people(n).map(q=>({...q,id:'k'+(q.id.slice(1)*7%n)+q.id})),rows=all.map(me=>[me.id,rowOf(all.filter(q=>q!==me),[],me.id)]);
  for(const [me,row] of rows)for(const {side,id} of besides(row,'')){
   const back=besides(rows.find(([who])=>who===id)[1],'');assert.ok(back.some(q=>q.id===me&&q.side===-side),n+' '+me+' '+id)
  }
 }
 // An older server does not say who is asking, and a crowd does not fit.
 assert.deepEqual(rowOf(people(3),['p2']),['','p2','p0','p1']);assert.equal(rowOf(people(12),['p5'],'me')[1],'p5')
});

test('Every bridge leads back over the same side it came from',()=>{
 for(const n of [1,2,3,8]){
  const row=rowOf(people(n),[]);
  for(const at of row)for(const q of besides(row,at))assert.ok(besides(row,q.id).some(b=>b.id===at&&b.side===-q.side),n+' '+at+' '+q.id)
 }
 assert.deepEqual(besides([''],''),[]);
 // One friend: one bridge, not two to the same door.
 assert.deepEqual(besides(['','a'],''),[{side:1,id:'a'}]);assert.deepEqual(besides(['','a'],'a'),[{side:-1,id:''}]);
 // Somebody from the list of all homes stands next to the player's own.
 assert.deepEqual(besides(['','a','b'],'z'),[{side:1,id:'a'},{side:-1,id:''}])
});

test('Neighbours are asked for once and a closed home is passed over',async()=>{
 const asked=[],visit=async q=>{
  asked.push(q.target||q.garden);if(q.garden==='homes')return {homes:people(3)};
  if(q.target==='p0')throw Error('Nhà này tạm đóng cửa.');return {name:q.target,nest:{level:1}}
 },lane=neighbourhood({profile:'me',visit,known:()=>[]});
 assert.deepEqual((await lane.beside('')).map(q=>[q.side,q.id]),[[1,'p1'],[-1,'p2']]);
 const before=asked.length;await lane.beside('');assert.equal(asked.length,before);
 // On the far side the first home is the player's own, which nobody asks for.
 assert.deepEqual((await lane.beside('p1')).map(q=>[q.side,q.id]),[[1,'p2'],[-1,'']]);assert.equal(asked.length,before);
 assert.deepEqual(await neighbourhood({profile:'alone',visit:async()=>({homes:[]}),known:()=>[]}).beside(''),[])
});

test('Two homes of any size share one bridge, seen from both sides',()=>{
 for(const [a,b] of [[1,1],[3,8],[15,2],[15,15]])for(const side of [1,-1]){
  const go=crossing(a,b,side),back=crossing(b,a,-side);
  for(const [x,y] of [[go.from,back.to],[go.to,back.from]])assert.ok(Math.abs(x-go.x-y)<1e-9,a+' '+b);
  assert.ok(Math.abs(go.z-go.dz-back.z)<1e-9);assert.ok(Math.abs(go.x+back.x)<1e-9);
  // The planks rise in the middle, end level with the grass, and are nowhere else.
  const mid=(go.from+go.to)/2;assert.ok(planks(go,mid,go.z)>.4);assert.ok(planks(go,go.from,go.z)<.1);assert.ok(planks(go,go.to,go.z)<.1);
  assert.equal(planks(go,0,go.z),null);assert.equal(planks(go,mid,go.z+2),null)
 }
});

test('A visit can reach a distant room but ordinary walking and blocked floors keep their limits',()=>{
 const home=emptyHome();
 assert.deepEqual(builtFloors(home,6),[0]);
 layRoom(home,2,{x1:-8,z1:-7,x2:-4,z2:-3});
 assert.deepEqual(builtFloors(home,6),[0,2]);
 const ways=walkways(home,6),p=ways.landing(2,7,7);
 assert.ok(p&&ways.free(p.f,p.x,p.z));assert.equal(p.f,2);
 assert.equal(ways.reach(2,7,7),null);assert.equal(ways.landing(1,7,7),null);
 assert.equal(ways.landing(3,0,0),null);
 addItem(home,'bed2',{f:2,x:-6,z:-5,s:300});
 assert.equal(walkways(home,6).landing(2,7,7),null)
});

test('The homes beside are looked at like the own one: roof, walls and floor',async()=>{
 globalThis.requestAnimationFrame??=fn=>setTimeout(fn,0);
 globalThis.document??={createElement:()=>({getContext:()=>new Proxy({},{get:(_,k)=>k==='createImageData'||k==='getImageData'?(w,h)=>({data:new Uint8ClampedArray((w||1)*(h||1)*4)}):()=>({addColorStop(){}}),set:()=>true})})};
 const world=new T.Group(),two=decode(packs.at(-1).plan,{level:15}),one=decode(packs[0].plan,{level:3});let drawn=0;
 const lane=street({world,extras:new T.Group(),low:true,cpu:true,paint:paints(true),level:()=>6,changed(){},redraw(){drawn++}});
 const shown=i=>lane.list[i].far.children.filter(o=>o.visible).map(o=>o.name),has=(i,q)=>shown(i).some(k=>k.startsWith(q)),still=async()=>{for(let was=-1;was!==drawn;){was=drawn;await new Promise(r=>setTimeout(r,250))}};
 lane.view({out:true,walls:'cut',f:0,face:[1,1]});
 await lane.set([{slot:0,key:'a',name:'A',home:two,level:15},{slot:1,key:'b',name:'B',home:one,level:3}]);
 for(const i of [0,1]){assert.ok(has(i,'roof0'));assert.ok(has(i,'walls0full'));assert.ok(has(i,'in,'),'glass can expose furnished rooms under a roof')}
 for(const [v,walls] of [[{walls:'cut',face:[1,1]},'walls0cut'],[{walls:'cut',face:[-1,1]},'walls0cut'],[{walls:'low',face:[1,1]},'walls0low'],[{walls:'full',face:[1,1]},'walls0full']]){
  lane.view({out:false,f:0,...v});await still();
  for(const i of [0,1]){assert.ok(!has(i,'roof'));assert.deepEqual(shown(i).filter(k=>k.startsWith('walls')).map(k=>k.replace(/cut[01]+$/,'cut')),[walls]);assert.ok(has(i,'floor0'));assert.ok(has(i,'in,'),'furniture stands in the open rooms')}
 }
 // A home without a second floor keeps showing its ground floor.
 lane.view({out:false,f:1,walls:'cut',face:[1,1]});await still();
 const walls=i=>shown(i).filter(k=>k.startsWith('walls')).map(k=>k.replace(/cut[01]+$/,'cut'));assert.deepEqual(walls(1),['walls0cut']);
 const tall=two.floors.slice(0,lotOf(15).floors).filter((q,f)=>f<2&&(q.walls.size||q.tiles.size)).length;assert.deepEqual(walls(0),tall>1?['walls0full','walls1cut']:['walls0cut']);
 lane.view({out:true,f:0,walls:'cut',face:[1,1]});await still();assert.ok(has(0,'roof0')&&has(1,'roof0'))
 const friend=emptyHome();
 for(const f of [0,1,2])layRoom(friend,f,{x1:-4,z1:-4,x2:4,z2:4});
 // Fill the ground floor budget before placing a smaller piece upstairs.
 for(let i=0;i<14;i++)addItem(friend,'bed1',{f:0,x:i%5-2,z:Math.floor(i/5)-2});
 for(let i=0;i<10;i++)addItem(friend,'hbumper',{f:0,x:i-5,z:5});
 addItem(friend,'stool',{f:2,x:0,z:0});
 await lane.set([0,1].map(slot=>({slot,key:'home'+slot,id:String(slot),name:'Home',home:friend,level:6})));
 for(const i of [0,1])assert.equal(lane.list[i].far.children.filter(o=>o.visible&&o.name.startsWith('out,')&&o.children.length).length,10);
 const view={out:false,f:0,walls:'cut',face:[1,1]};
 // One floor for the whole street: both sides show the same pieces.
 for(const f of [2,1,0]){
  lane.view({...view,f});await still();
  for(const i of [0,1]){
   assert.ok(has(i,'floor'+f)&&has(i,'walls'+f+'cut')&&!has(i,'floor'+(f+1))&&!has(i,'roof'));
   assert.ok(has(i,'in,0,'),'ground-floor furniture stays visible through glass from above')
   if(f!==1)assert.ok(has(i,'in,'+f+','))
  }
  assert.deepEqual(shown(0).sort(),shown(1).sort())
 }
 lane.clear()
});

test('A wall between the camera and a room is cut from every side, also when the view is nearly straight',()=>{
 const home=emptyHome();layRoom(home,0,{x1:-6,z1:-3,x2:0,z2:3});layRoom(home,0,{x1:0,z1:-3,x2:6,z2:3});
 const {walls}=home.floors[0],rooms=roomsOf(home,0,lotOf(6)),ask=wallSides(walls),up=(x,z)=>{const rule=tallRule(rooms,'cut',ask({x,z,far:16}).side),at=(x,z,d)=>!!rule(walls.get(edge(x,z,d)));return {left:at(-6,0,1),middle:at(0,0,1),right:at(6,0,1),back:at(-2,-3,0),front:at(-2,3,0)}};
 // Straight ahead only the front is in the way, and the partition is seen from its edge.
 assert.deepEqual(up(0,14),{left:true,middle:true,right:true,back:true,front:false});
 // A little to one side the partition hides a corner, further on the outer wall does.
 assert.deepEqual(up(-3,14),{left:true,middle:false,right:true,back:true,front:false});
 assert.deepEqual(up(-9,12),{left:false,middle:false,right:true,back:true,front:false});
 assert.deepEqual(up(9,-12),{left:true,middle:false,right:false,back:false,front:true});
 // It takes more to change a wall than to keep it as it is.
 up(0,14);assert.equal(up(.8,14).middle,true);up(3,14);assert.equal(up(.8,14).middle,false)
});

test('Lamps and roofs of homes side by side share one map without mixing',()=>{
 const tile=(x,z,w,d,rows,v)=>{const data=new Uint8Array(w*2*d*2*rows*4);for(let i=0;i<data.length;i++)data[i]=i%4===3?200:v+Math.floor(i/(w*2*d*2*4));const map=new T.DataTexture(data,w*2,d*2*rows);return {map,rows,box:{x,z,w,d}}};
 const own=tile(-3,-2,6,4,1,10);assert.equal(joined([own]),own);
 const all=joined([own,tile(5,-3.5,4,4,2,50),tile(-9,0,4,2,1,90)]),{map:{image},box,rows}=all;
 assert.deepEqual([box,rows,image.width,image.height],[{x:-9,z:-3.5,w:18,d:5.5},2,36,22]);
 const at=(x,z,f)=>{const k=((f*11+Math.floor((z-box.z)*2))*36+Math.floor((x-box.x)*2))*4;return [image.data[k],image.data[k+3]]};
 assert.deepEqual(at(0,0,0),[10,200]);assert.deepEqual(at(0,0,1),[10,200],'the air above the last floor belongs to it');
 assert.deepEqual([at(6,-3,0),at(6,-3,1),at(-8,1,0),at(4,0,0),at(-8,-3,1)],[[50,200],[51,200],[90,200],[0,255],[0,255]])
});

test('A home next door brings every map that the home in the middle has',async()=>{
 globalThis.requestAnimationFrame??=fn=>setTimeout(fn,0);
 const pen={canvas:{},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:()=>({width:0})},real=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy(pen,{get:(o,k)=>o[k]??(()=>({addColorStop(){}})),set:()=>true})})};
 try{
  // As with a graphics card: only then the light of every home is painted into maps.
  const lane=street({world:new T.Group(),extras:new T.Group(),low:true,cpu:false,paint:paints(true),level:()=>6,changed(){},redraw(){}});
  lane.view({out:true,walls:'cut',f:0,face:[1,1]});
  await lane.set([{slot:0,key:'a',name:'A',home:decode(packs[0].plan,{level:3}),level:3}]);
  const [q]=lane.maps();assert.ok(q.box.x>5);
  for(const key of ['lamp','roof','day'])assert.ok(q[key]?.image?.data,key);
  lane.clear()
 }finally{globalThis.document=real}
});

test('Half spans line up for every pair, including the level road of a rainbow',async()=>{
 const {bridges}=await import('../public/nest-data.js');
 for(const a of Object.keys(bridges))for(const b of Object.keys(bridges)){
  const go=crossing(6,1,1,a,b),back=crossing(1,6,-1,b,a);
  for(let i=0;i<=32;i++)for(const d of [0,.9,1.2,1.6,2.1]){
   const x=go.from+i/4,h=planks(go,x,go.z+d),q=planks(back,x-go.x,go.z+d-go.dz);
   if(a==='rainbow'&&d<1)assert.equal(h,0);
   if(h===null||q===null)assert.equal(q,h);else assert.ok(Math.abs(h-q)<1e-6)
  }
 }
});

test('Seen from the eyes a room is closed by a ceiling wherever only the roof is above it',()=>{
 const home=decode(packs[0].plan,{level:8}),options={low:true,paint:paints(true)},area=home.floors.map((_,f)=>roomsOf(home,f,lotOf(8))),cells=g=>{let n=0;g.traverse(m=>{if(!m.isMesh)return;const {normal,position}=m.geometry.attributes;for(let i=0;i<position.count;i++)if(normal.getY(i)<-.99&&position.getY(i)===0)n++});return n/4};
 const lid=buildCeiling(home,0,area,options);assert.equal(cells(lid),[...home.floors[0].tiles.values()].filter(t=>area[0].at(t.x+.5,t.z+.5)?.inside).length);
 assert.ok(lid.children.every(m=>!m.castShadow))
});

test('A newer save supersedes an in-flight visit, even at the same score, without touching the guest save',async t=>{
 const {nestVisits}=await import('../public/nest-visits.js');
 const {encode,decode}=await import('../public/nest-rules.js');
 const plan=structuredClone(packs[0].plan),id='a'.repeat(10),loaded=[];
 const ui={alive:true,mode:'walk',level:1,ctx:{kind:'guest',id,score:100},state:{plan},last:JSON.stringify(plan),home:decode(plan,{level:1}),
  scene:{beside:[],load(home){loaded.push(encode(home))},neighbours(){}},outing:{cut(){}}};
 const requests=[];
 const visit=q=>q.garden==='homes'?{homes:[]}:new Promise(resolve=>requests.push(resolve));
 const idle=()=>{},app={ui,visit,profile:'live',mine:()=>false,free:()=>false,lockTo:idle,bar:idle,side:idle,seasons:idle,visitor:idle,picture:()=>JSON.stringify(encode(ui.home))};
 const {changedHome}=nestVisits(app);
 const answer=p=>({name:'Bạn',nest:{level:1,score:100,plan:p}});
 t.mock.timers.enable({apis:['setTimeout']});
 changedHome(id);t.mock.timers.tick(110);
 changedHome(id);requests.shift()(answer(packs[1].plan));await Promise.resolve();
 assert.deepEqual(loaded,[]);
 ui.scene.crossing=true;t.mock.timers.tick(210);assert.equal(requests.length,0);
 ui.scene.crossing=false;t.mock.timers.tick(360);
 const newer=structuredClone(plan);newer.i[0][8]=1;
 requests.shift()(answer(newer));await Promise.resolve();
 assert.equal(loaded.length,1);assert.equal(loaded[0].i[0][8],1);
 assert.deepEqual(ui.state.plan,packs[0].plan);
 changedHome(id);t.mock.timers.tick(110);ui.ctx={kind:'mine'};
 requests.shift()(answer(packs[1].plan));await Promise.resolve();assert.equal(loaded.length,1)
});

test('A friend\'s vehicle stays in their home, and only a player\'s own one crosses the bridge',async()=>{
 const {nestVisits}=await import('../public/nest-visits.js');
 const steps=[];let playing=null,landed=null;
 const ui={alive:true,mode:'walk',ctx:{kind:'guest',id:'a'.repeat(10),name:'Bé Sóc'},scene:{get playing(){return playing},cross(side){steps.push('cross '+side+(playing?' riding':' on foot'));return true}},
  outing:{riding:()=>playing?.kind==='ride',cut(){steps.push('cut');playing=null},giveBack(then){steps.push('give back');landed=()=>{playing=null;then()}}}};
 const {crossTo,borrowed}=nestVisits({ui,toast(){},tone(){}}),bridge={side:1,slot:0,id:''},go=()=>{steps.length=0;crossTo(bridge);return [...steps]};
 // The friend's: down on the ground first, then on foot.
 playing={kind:'ride'};assert.equal(borrowed(),true);assert.deepEqual(go(),['give back']);landed();assert.deepEqual(steps,['give back','cross 0 on foot']);
 // The view may have changed while a balloon came down.
 playing={kind:'ride'};go();ui.mode='deco';landed();assert.deepEqual(steps,['give back']);ui.mode='walk';
 // The player's own, on the way back from a friend and out from home.
 playing={kind:'ride',origin:'',foreign:true};assert.equal(borrowed(),false);assert.deepEqual(go(),['cross 0 riding']);
 ui.ctx={kind:'mine'};playing={kind:'ride'};assert.deepEqual(go(),['cross 0 riding']);assert.equal(playing.origin,'');
 // A swing or a seat beside the driver is left where it is.
 ui.ctx={kind:'guest',id:'b'.repeat(10),name:'Mây'};playing={kind:'passenger'};assert.equal(borrowed(),false);assert.deepEqual(go(),['cut','cross 0 on foot'])
});

test('The home behind and the one in front share a bridge that starts and ends on grass',()=>{
 for(const a of [1,4,8,15])for(const b of [1,4,8,15]){
  const go=slant(a,b,2),back=slant(b,a,3),home=emptyHome();
  for(const [p,q] of [[go.ax,back.bx+go.x],[go.az,back.bz+go.dz],[go.bx,back.ax+go.x],[go.bz,back.az+go.dz],[go.x,-back.x],[go.dz,-back.dz]])assert.ok(Math.abs(p-q)<1e-9,a+' '+b);
  assert.ok(planks(go,(go.ax+go.bx)/2,(go.az+go.bz)/2)>.4);for(const [x,z] of [[go.ax,go.az],[go.bx,go.bz]])assert.notEqual(planks(go,x,z),null);assert.equal(planks(go,0,0),null);
  // One who walks to it gets there, and finds the lawn on the far side.
  for(const [level,x,z] of [[a,go.ax-go.ux*.5,go.az-go.uz*.5],[b,back.ax-back.ux*.5,back.az-back.uz*.5]]){const at=walkways(home,level).reach(0,x,z);assert.ok(at&&Math.hypot(at.x-x,at.z-z)<1.6,level+' '+JSON.stringify(at))}
 }
});

test('Four homes of any size stand clear of each other and of the one in the middle',()=>{
 const sizes=[1,5,9,15];
 for(const own of sizes)for(const r of sizes)for(const l of sizes)for(const b of sizes)for(const f of sizes){
  const levels=[r,l,b,f],boxes=[{x:0,z:0,...lotOf(own)},...layout(own,levels.map((level,slot)=>({slot,level}))).map((c,i)=>({x:c.x,z:c.dz,...lotOf(levels[i])}))];
  for(let i=0;i<5;i++)for(let j=0;j<i;j++){const p=boxes[i],q=boxes[j];assert.ok(Math.abs(p.x-q.x)>(p.w+q.w)/2+4||Math.abs(p.z-q.z)>(p.d+q.d)/2+4,[own,...levels].join()+' '+j+i)}
  // Nobody stands before the front door.
  assert.ok(boxes[4].x+boxes[4].w/2<1,[own,f].join())
 }
});

test('Chosen neighbours stand beside a home from both sides, and only they',async()=>{
 const me='m'.repeat(10),near={a:[{id:me,slot:1},{id:'c',slot:2}],c:[{id:'a',slot:3}]};
 const visit=async q=>q.garden==='links'?{me,near:[{id:'a',slot:0}]}:q.garden==='homes'?{me,homes:people(2)}:{name:q.target,nest:{level:1},near:near[q.target]||null},lane=neighbourhood({profile:'chosen',visit,known:()=>[]}),at=async id=>(await lane.beside(id)).map(q=>[q.slot,q.id]);
 assert.deepEqual(await at(''),[[0,'a']]);assert.deepEqual(await at('a'),[[1,''],[2,'c']]);assert.deepEqual(await at('c'),[[3,'a']]);
 // Somebody who never chose lives on a street without those who did.
 assert.deepEqual(await at('p0'),[[0,'p1']]);
 lane.learn({me,near:[]});assert.deepEqual(await at(''),[])
});
