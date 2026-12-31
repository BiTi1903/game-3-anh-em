import test from 'node:test';
import assert from 'node:assert/strict';
import {items,cats,jobs,rideSpeed} from '../public/nest-data.js';
import {special,gates} from '../public/nest-special.js';
import {spells,plays,cheers,canCast,isSpecial,gleams} from '../public/nest-spells.js';
import {showOf,flights} from '../public/nest-magic.js';
import {canAct,canRide,verbOf} from '../public/nest-play.js';
import {useOf} from '../public/nest-use.js';
import {nestState,decode,encode,emptyHome,addItem,setWall,validNest,nestGems,shineCost,footprint,lean,most} from '../public/nest-rules.js';
import {ridersOf,spotOf,carry,settle} from '../public/nest-hands.js';
import {walkways} from '../public/nest-walk.js';
import {adorn} from '../public/nest-lights.js';
import {model} from '../public/nest-models.js';
import {isRow} from '../public/nest-rows.js';
import {stir} from '../public/nest-motion.js';
import {costOf,kindOf,lacks,canPay} from '../public/nest-price.js';
import * as view from '../public/nest-view.js';
import {applyNumbers} from '../public/numbers.js';
import {cue} from '../public/sound-cues.js';
import {known} from '../public/sound-bank.js';
import {player} from '../public/player.js';
import {validEconomy} from '../worker/economy.js';

const own=(level=1)=>{const s=nestState({start:0});return {...s,level}},copy=v=>structuredClone(v);
const profile=(nest,more={})=>({...player({hero:0,name:'M'}),...more,...(nest?{nest}:{})});
const fine=Object.values(items).filter(q=>isSpecial(q.id)),stones=fine.filter(q=>q.gems),room=(...list)=>{const h=emptyHome();for(const [id,x,z,o] of list)addItem(h,id,{x,z,...o});return h};

test('Each special piece is sold for gold or for diamonds, and stands at the front of the shop',()=>{
 assert.deepEqual(cats.slice(0,4).map(([k])=>k),['ngoc','canh','nhac','ho']);assert.equal(fine.length,135);
 for(const shelf of special){const list=fine.filter(q=>q.cat===shelf.id);assert.ok(list.length>=(shelf.id==='nhac'?8:16)&&list.some(q=>q.gems)&&list.some(q=>!q.gems),shelf.id)}
 for(const q of fine){
  assert.ok(q.price>0&&q.comfort>0&&q.level>=1,q.id);
  if(q.gems)assert.deepEqual([costOf(q),kindOf(q),lacks(q,{coins:1e6,gems:q.gems-1}),canPay(q,{coins:0,gems:q.gems})],[q.gems,'gem',1,true]);
  else assert.deepEqual([costOf(q),kindOf(q),lacks(q,{coins:q.price-5,gems:999})],[q.price,'coin',5])
 }
 assert.ok(Math.min(...stones.map(q=>q.gems))<=40,'one of them is within reach of a new player');
 // Something new waits at the first five levels of the home on both shelves.
 for(let level=1;level<=5;level++)assert.ok(fine.filter(q=>q.level===level).length>=4,'level '+level)
});

test('The owner changes a price in diamonds from the admin page, and the stars follow it',()=>{
 const q=items.zring,was=[q.gems,q.price,shineCost('zring',1)];
 try{applyNumbers({'nest.gems.zring.gems':70});assert.equal(q.gems,70);assert.equal(q.price,was[1]*2);assert.equal(shineCost('zring',1),was[2]*2)}finally{applyNumbers({})}
 assert.deepEqual([q.gems,q.price,shineCost('zring',1)],was)
});

test('The server takes diamonds for them and refuses a save that did not pay',()=>{
 const a=profile(own(4),{gems:300,coins:50000,xp:900}),next=f=>{const n=copy(a);f(n);return n},ok=f=>validEconomy(next(f),a,60000);
 const buy=n=>{n.nest.own.zring=1;n.nest.own.yswan=1},cost=items.zring.gems+items.yswan.gems;
 assert.equal(validNest(next(buy),a),0);assert.equal(nestGems(next(buy),a),cost);
 assert.ok(ok(n=>{buy(n);n.gems-=cost}));
 for(const cheat of [n=>{},n=>{n.gems-=cost-1},n=>{n.gems-=cost-10},n=>{n.coins-=items.zring.price+items.yswan.price},n=>{n.gems-=cost;n.coins+=300}])assert.ok(!ok(n=>{buy(n);cheat(n)}),String(cheat));
 // Diamonds can be spent and changed into gold in the same save.
 assert.ok(ok(n=>{buy(n);n.gems-=cost+20;n.coins+=600}));assert.ok(!ok(n=>{buy(n);n.gems-=cost+20;n.coins+=900}));
 assert.ok(ok(n=>{n.nest.own.zcake=1;n.coins-=items.zcake.price}));assert.ok(!ok(n=>{n.nest.own.zcake=1}));
 // Another star is paid for in gold, whatever the piece was bought with.
 assert.ok(ok(n=>{buy(n);n.gems-=cost;n.nest.shine.zring=1;n.coins-=shineCost('zring',1)}));assert.ok(!ok(n=>{buy(n);n.gems-=cost;n.nest.shine.zring=1}));
 const poor=profile(own(4),{gems:10});assert.ok(!validEconomy({...copy(poor),gems:0,nest:{...copy(poor.nest),own:{...poor.nest.own,zring:1}}},poor,60000));
 assert.ok(!validEconomy(profile({...own(1),own:{...own(1).own,zring:1}}),null,0),'a new home starts without them')
});

test('A touch is answered: each spell has words, a sound that exists and a show that ends',()=>{
 for(const id of Object.keys({...spells,...plays}))assert.ok(items[id]&&isSpecial(id)&&gleams(id),id);
 for(const id of Object.keys(plays))assert.ok(canAct(id),id);
 for(const id of Object.keys(spells)){assert.ok(!canAct(id)&&!canRide(id),id+' has one use');assert.equal(useOf(id),'cast');assert.equal(verbOf(id),spells[id].say);if(spells[id].sit)assert.ok(items[id].seat,id)}
 for(const {sound} of [...Object.values(spells),...Object.values(plays),{sound:'nest:spark'}])for(const [clip] of cue(sound).parts){assert.notEqual(clip,'tap',sound);assert.ok(known(clip),sound+' '+clip)}
 const all=[...Object.keys(spells).map(id=>[id,spells[id].show]),...Object.keys(plays).map(id=>[id,plays[id].show]),...Object.values(cheers).flatMap(q=>Array.isArray(q[0])?q:[q]).map(show=>['zstars',show])],used=new Set();
 for(const [id,show] of all)for(const few of [1,.28]){
  const {w,d,h}=items[id],bits=showOf(show,{w,d,h},{few});assert.ok(bits.length>2&&bits.length<400,id+' '+bits.length);
  for(const {kind} of show){assert.ok(flights.includes(kind),kind);used.add(kind)}
  for(const [,color,wait,life,size,,at] of bits){
   assert.ok(color>=0&&color<=0xffffff&&wait>=0&&life>0&&wait+life<9&&size>0&&size<1.5,id);
   for(const u of [0,.5,1]){const p=at(life*u);assert.ok(p.every(Number.isFinite)&&Math.abs(p[0])<9&&Math.abs(p[2])<9&&p[1]>-1&&p[1]<14,id+' '+p)}
  }
 }
 assert.deepEqual([...used].sort(),[...flights].sort());
 assert.ok(!canCast('sofa3')&&!isSpecial('sofa3'))
});

test('Two stars twinkle and three also have gold sparks that circle the piece',()=>{
 const body=()=>({add(){},userData:{moves:[],stars:[],lights:[]}}),count=n=>{const b=body();adorn(b,{id:'ydeer'},n);return b};
 assert.equal(count(0).userData.lights.length,0);assert.ok(!count(0).userData.lively);
 const two=count(1).userData,three=count(2).userData;assert.equal(two.stars.length,4);assert.equal(two.moves.length,0);assert.ok(two.lively);
 assert.ok(three.stars.length>two.stars.length&&three.moves.length===4&&three.lights.length>three.stars.length);
 const b=count(2),at=()=>b.userData.moves.map(o=>[...o.matrix.elements.slice(12,15)]);stir(b,0);const first=at();stir(b,2);
 for(const [i,p] of at().entries())assert.ok(Math.hypot(p[0]-first[i][0],p[2]-first[i][2])>.2,'spark '+i+' moves');
 for(const s of b.userData.stars)assert.ok(s.k>=0&&s.k<=1)
});

test('Each star changes the piece itself and never where it stands',()=>{
 const g=(id,n)=>model(id,0,1,0,n),size=q=>q.solid.attributes.position.count;
 for(const [id,q] of Object.entries(items)){
  const looks=[0,1,2].map(n=>g(id,n));if(looks[0].wait||!looks[0].solid)continue;
  const tone=s=>[...s.solid.attributes.color.array.slice(0,s.solid.attributes.color.array.length)].reduce((a,v,i)=>a+v*(i%3+1),0)+[...s.solid.attributes.surf.array].reduce((a,v)=>a+v,0);
  if(!isRow({id})&&!q.tags.includes('stair'))assert.ok(size(looks[1])>size(looks[0])&&size(looks[2])>size(looks[1]),id+' has a finer setting with every star');
  else assert.ok(tone(looks[0])!==tone(looks[1])&&tone(looks[1])!==tone(looks[2]),id+' is made of something finer with every star');
  // The setting keeps close to the piece, so that it does not reach into its neighbours.
  const [a,b]=[looks[0],looks[2]].map(s=>s.solid.boundingBox),room=Math.max(.2,Math.max(q.w,q.d)*.2)+(q.kind==='c'?.2:0);
  assert.ok(b.max.x<=Math.max(a.max.x,q.w/2)+room&&b.min.z>=Math.min(a.min.z,-q.d/2)-room,id+' stays in its place')
 }
 // A star costs less than the piece, two of them hardly more.
 for(const id of ['bed1','jpagoda'])assert.ok(shineCost(id,1)<items[id].price&&shineCost(id,1)+shineCost(id,2)<items[id].price*1.5)
});

test('A raised vehicle wears its silver, gold and stones on the bodywork, with nothing on the ground',()=>{
 const box=(m,k)=>[m,...m.parts||[]].filter(s=>s.solid&&!s.base).map(s=>s.solid.boundingBox)[0][k];
 for(const id of Object.keys(rideSpeed)){
  const [plain,...raised]=[0,1,2].map(n=>model(id,0,1,0,n));
  for(const m of raised){
   for(const k of ['x','z'])assert.ok(box(m,'max')[k]<=Math.max(box(plain,'max')[k],items[id][k==='x'?'w':'d']/2)+.16,id+' has no ring around it');
   assert.ok(box(m,'min').y>=box(plain,'min').y-.02,id);assert.equal((m.parts||[]).length,(plain.parts||[]).length,id);
   for(const s of [m,...m.parts||[]])if(s.solid)assert.ok(s.solid.attributes.position.array.every(Number.isFinite),id)
  }
 }
 // What lies on a door opens with it, and the stones of a wheel turn with it.
 const [a,b]=[0,2].map(n=>model('neptunegt',0,1,0,n).parts),grown=k=>a.filter((p,i)=>p.move[k]&&b[i].solid.index.count>p.solid.index.count).length;
 assert.equal(grown('lid'),2);assert.equal(grown('roll'),2)
});

test('A piece may lean, float and be far larger or smaller, and an older plan stays as it was',()=>{
 const home=room(['ydeer',1,2,{t:25,s:300,y:6}],['duck',2,2,{s:30}],['chair',0,0]),plan=encode(home);
 assert.equal(plan.i[0].length,10);assert.equal(plan.i[1].length,9);assert.equal(plan.i[2].length,9);
 const [deer,duck,chair]=decode(plan,{level:3}).items;assert.deepEqual([deer.t,deer.s,deer.y],[25,300,6]);assert.equal(duck.s,30);assert.ok(!('t' in chair));assert.deepEqual(encode(decode(plan,{level:3})),plan);
 const odd=decode({...plan,i:[['duck',0,0,0,99999,0,0,9000,0,91],['duck',0,0,0,0,0,0,100,0,'x']]},{level:3}).items;assert.deepEqual([odd[0].s,odd[0].y,odd[0].t,odd[1].t],[100,most.high,undefined,undefined]);
 // The lowest corner of what leans stays on the ground; a picture turns about its middle.
 assert.deepEqual(lean(chair),{t:0,x:0,y:0,z:0});
 const {w}=items.ydeer,l=lean({id:'ydeer',s:100,r:0,t:30});assert.ok(Math.abs(l.y-Math.sin(Math.PI/6)*w/2)<1e-9&&l.x===0);
 const p={id:'zmirror',s:100,r:0,t:90},q=lean(p),h=items.zmirror.h;assert.ok(Math.abs(q.x-h/2)<1e-9&&Math.abs(q.y-h/2)<1e-9)
});

test('What stands on a piece goes along with it, also a tower of pieces',()=>{
 const home=room(['yrock',0,0,{s:200}],['ydeer',.1,0,{y:1.3}],['duck',.1,0,{y:3.3}],['duck',4,4]),[rock,deer,duck,far]=home.items;
 const riders=ridersOf(home,rock);assert.deepEqual(new Set(riders),new Set([deer,duck]));assert.ok(!riders.includes(far));assert.deepEqual(ridersOf(home,deer),[duck]);
 const was=spotOf(rock);Object.assign(rock,{x:3,z:-2,r:90,y:.5});carry(riders,was,rock);
 assert.ok(Math.abs(deer.x-3)<1e-9&&Math.abs(deer.z+2.1)<1e-9&&Math.abs(deer.y-1.8)<1e-9&&deer.r===90,JSON.stringify(deer));assert.ok(Math.abs(duck.y-3.8)<1e-9);
 // Lamps and pictures belong to the house, not to the table below them.
 const table=room(['table2',0,0],['pendant',0,0,{y:.9}]);assert.deepEqual(ridersOf(table,table.items[0]),[]);
 const free=addItem(home,'chair');setWall(home,0,1,0,1);settle(home,free,.58,.33,{free:true});assert.deepEqual([free.x,free.z].map(v=>v.toFixed(2)),['0.60','0.35'])
});

test('An arch can be walked through and what floats blocks nobody',()=>{
 for(const id of Object.keys(gates)){
  const home=room([id,0,0]),ways=walkways(home,3),f=footprint(home.items[0]);
  assert.ok(ways.free(0,0,0),id+' is open');assert.ok(!ways.free(0,f.half-.1,0),id+' has a side');
  assert.ok(!walkways(room([id,0,0,{r:90}]),3).free(0,0,f.half-.1),id+' turned')
 }
 assert.ok(!walkways(room(['yrock',0,0]),3).free(0,0,0));assert.ok(walkways(room(['yrock',0,0,{y:2.4}]),3).free(0,0,0))
});

test('Stair cards explain the current flight in both shelves, storage and search',()=>{
 const ids=view.listOf('thang',{}),user={coins:3000,gems:0};
 const shop=(level,f)=>({state:own(level),f,user,placed:{},kind:'mine',query:'cau thang'});
 assert.equal(ids.length,5);
 for(const id of ids){
  assert.equal(view.listOf('khach',shop(3,0)).filter(k=>k===id).length,1);
  assert.ok(view.onShelf('khach',id)&&view.onShelf('thang',id));
  assert.match(view.card(id,shop(2,0)),/T1 → T2 · Cần nhà cấp 3/);
  assert.match(view.card(id,shop(3,0)),/T1 → T2 · Nhà cấp 3.*class="cost"/);
  const above=shop(3,1);above.state.own[id]=1;
  assert.match(view.card(id,above),/T2 → Sân thượng · Cần nhà cấp 4.*Có 1/);
  assert.match(view.card(id,shop(6,1)),/T2 → T3 · Nhà cấp/);
  assert.match(view.card(id,shop(6,2)),/T3 → Sân thượng · Nhà cấp/);assert.match(view.card(id,shop(9,2)),/T3 → T4/);
  assert.match(view.card(id,shop(9,4)),/Đặt ở T4 để lên sân thượng/);
 }
 assert.ok(!view.matches({...shop(3,1),sieve:'mua'}).some(id=>id.startsWith('stair')));
 assert.ok(view.matches({...shop(6,1),sieve:'mua'}).includes('stairnight'));
 assert.ok(!view.matches({...shop(9,4),sieve:'mua'}).some(id=>id.startsWith('stair')));
});

test('The shop keeps gold and diamonds apart in words and pictures',()=>{
 const user={coins:2000,gems:40},state=own(3),s={state,placed:{},free:false,coins:2000,gems:40,user},ids=view.shelves.ngoc,part=coin=>view.fineShelf(ids,{...s,coin});
 const shown=html=>[...html.matchAll(/data-item="(\w+)"/g)].map(m=>m[1]);
 assert.deepEqual([...shown(part('coin')),...shown(part('gem'))].sort(),[...ids].sort());
 for(const id of shown(part('gem')))assert.ok(items[id].gems,id);for(const id of shown(part('coin')))assert.ok(!items[id].gems,id);
 assert.match(view.card('zring',s),/class="nsCard gem".*35 kim cương/);assert.match(view.card('zcake',s),/class="nsCard fine".*440 vàng/);
 assert.equal(shown(view.fineShelf(ids,{...s,free:true})).length,ids.length);
 const mine=view.matches({...s,sieve:'mua',kind:'mine'});assert.ok(!mine.includes('zslipper')&&mine.includes('zring'));
 assert.deepEqual(view.tabsOf('mine',null,['khach']).slice(0,7).map(t=>t[0]),['kho','bau','ngoc','canh','nhac','ho','khach']);
 const it={id:'zslipper',n:1,s:100,y:0,r:0,c:0},panel=more=>view.inspector(it,{...s,ghost:true,room:9,gain:4,short:-1,...more});
 assert.match(panel(),/data-do="purse">Thiếu .*nsGem.*>5</);assert.match(panel({user:{coins:0,gems:45}}),/class="go gem" data-do="buy".*nsGem.*>45</);
 const sheet=view.purseSheet({coins:9,gems:4,want:{n:5,kind:'gem',name:'giày thủy tinh'},topup:false});assert.match(sheet,/thiếu <b>5 kim cương<\/b>/);assert.doesNotMatch(sheet,/topup/);assert.match(view.purseSheet({coins:9,gems:4,topup:true}),/data-away="topup"/);
 // A piece is turned, bought and put away here. Its look waits behind Chỉnh mẫu.
 for(const held of [panel(),panel({ghost:false}),panel({ghost:false,part:'more'}),panel({ghost:false,free:true})]){const tools=[...held.matchAll(/data-tool="(\w+)"/g)].map(m=>m[1]);assert.ok(tools.includes('turn')&&!tools.some(k=>['color','size','loose','demo'].includes(k)),tools.join());assert.doesNotMatch(held,/data-(slide|knob|tint|wood)|Chỉnh(?! mẫu)|Tự do|Màu/)}
 assert.ok(!view.inspector({...it,id:Object.keys(items).find(id=>items[id].kind==='w')},{...s,ghost:true,room:9}).includes('nsTools'),'nothing to turn on a wall')
});

test('No shelf stands in the row twice, and a whole style is on its own shelf',()=>{
 for(const [kind,job] of [['mine',null],...jobs.map(job=>['job',job])]){
  const row=view.tabsOf(kind,job),keys=row.map(t=>t[0]),names=row.map(t=>t[1]);
  assert.equal(new Set(keys).size,keys.length,names.join());assert.equal(new Set(names).size,names.length,names.join())
 }
 const state={state:own(3),placed:{}};
 for(const k of ['viet','le']){
  const list=view.listOf(k,state);
  assert.equal(new Set(list).size,list.length);
  for(const id of view.shelves[k])assert.ok(list.includes(id),id);
  for(const id of list)assert.ok(view.onShelf(k,id),id);
  assert.ok(list.length>=view.shelves[k].length)
 }
});

test('A long shelf hangs its cards in parts and leaves none out',()=>{
 const user={coins:1e6,gems:1e6},s={state:own(12),placed:{},free:false,coins:1e6,gems:1e6,user,sieve:'mua'},all=view.matches(s),ids=html=>[...html.matchAll(/data-item="(\w+)"/g)].map(m=>m[1]);
 let html=view.finds(s),seen=ids(html),more=0;assert.ok(all.length>100&&seen.length<50);
 for(let at;(at=html.match(/data-from="(\d+)"/)?.[1]);more++){html=view.moreCards(s,all,+at);seen.push(...ids(html))}
 assert.ok(more>1);assert.deepEqual(seen,all)
});
