import {cols,rows,plants,foes,bosses,levels as plans,combos,charms,elites,starPower,starHealth,levelPower,levelFoes,levelMode,perWorld,petWait,perks,dice,field,magic,sceneOf,forms,free,dailyRule,trek} from './guard-data.js?v=eac5bb93b082';
// The whole match without a picture or a sound. guard.js draws `g` and reads
// g.events after every step. The caller keeps a step at 1/30 s or less.
const edge=cols+.55;
const ev=(g,type,row,x,more)=>{if(g.events.length<160)g.events.push({type,row,x,...more})};
const at=(g,row,col)=>row>=0&&row<rows&&col>=0&&col<cols?g.grid[row*cols+col]:null;

// What hard mode adds on this level: all of it at 100, less where a level says so.
const harder=(g,extra)=>g.hard?1+extra/100*(g.plan?.hard??100)/100:1;
function budget(g,k){
 return crowd(g,k)*(g.plan?.crowd??100)/100*harder(g,field.hardCrowd)
}
function crowd(g,k){
 if(g.mode==='endless')return 1.3+k*1.15+k*k*.045;
 if(g.mode==='daily')return 1.6+k*1.25;
 if(g.mode==='trek')return (1.8+k*1.35)*(1+trek.crowd/100*g.leg)*(1+trek.fuller/100*g.grade);
 if(g.mode==='roll')return 1.5+k*1.7;
 const w=Math.floor(g.level/perWorld),n=g.level%perWorld;
 return 1+k*(.6+.12*w+.035*n)+w*.35
}
// One wave: spend the budget on foes this match allows.
function wave(g,k){
 const big=g.mode==='endless'?k%5===4:k===g.waves-1||g.waves>6&&k===Math.floor(g.waves/2)-1;
 let left=budget(g,k)*(big?1.75:1);
 const pool=g.pool.filter(key=>foes[key].cost<=Math.max(1,left*(big?.75:.6))&&(k>0||foes[key].cost<=2.2)&&(!foes[key].big||k>=Math.min(g.waves,12)*.55)),list=[];
 const newest=g.pool.at(-1);
 if(k===2&&!foes[newest].big&&foes[newest].cost<=left+2){list.push(newest);left-=foes[newest].cost}
 while(left>=.95&&list.length<26){
  const fit=pool.filter(key=>foes[key].cost<=left+.05);
  if(!fit.length)break;
  // Plain foes stay common, so a new kind stands out.
  const key=g.roll()<.34?fit[0]:fit[Math.floor(g.roll()*fit.length)];
  list.push(key);left-=foes[key].cost
 }
 const lanes=[];
 const units=list.map((key,j)=>{
  if(!lanes.length){
   lanes.push(...g.lanes);
   for(let i=lanes.length-1;i>0;i--){const n=Math.floor(g.roll()*(i+1));[lanes[i],lanes[n]]=[lanes[n],lanes[i]]}
  }
  return {key,row:lanes.pop(),wait:j*(big?.55:1.15)+g.roll()*.5,star:j===0&&k%3===1}
 });
 // A big wave is led by one or two elites.
 if((big||g.hard&&k%3===2)&&g.elites)for(const u of units.filter(u=>!foes[u.key].small&&!foes[u.key].big).slice(-g.elites))u.elite=Object.keys(elites)[Math.floor(g.roll()*4)];
 return {big,units}
}

export function create({level=0,mode=levelMode(level),team=[0,8],levels=[],pet={id:1,kind:'cook',power:1},seed,hard=false,kit=[],shapes=[],leg=0,grade=0,carry}={}){
 const world=Math.floor(level/perWorld),roll=dice(seed??level*7919+13);
 const plan=free(mode)?null:plans[level],worn=Object.fromEntries(kit.map(i=>[charms[i].key,charms[i].value]));
 const cart=mode==='cart'||mode==='roll';
 const g={level,mode,world,team,levels,pet,roll,plan,hard,worn,leg,grade,shapes:Object.fromEntries(shapes.map(i=>[forms[i].plant,forms[i]])),elites:free(mode)?1:level+1<field.eliteFrom?0:world>4||hard?2:1,time:0,state:'ready',events:[],
  sun:mode==='stock'?(world>2?field.sunStockLate:field.sunStock):mode==='boss'?field.sunBoss+(world===4?200:0):world===4?field.sunNight:mode==='endless'?field.sunEndless:field.sun,sky:6,suns:[],stars:worn.star||0,charge:petWait*.5*(1-(worn.pet||0)/100),frenzy:0,tide:null,wind:null,vent:0,pops:[],lives:0,found:[],recall:null,
  lanes:level===0&&mode==='plain'?[1,2,3]:[0,1,2,3,4],
  grid:Array(rows*cols).fill(null),marks:Array(rows*cols).fill(0),
  foes:[],shots:[],dashes:[],rolls:[],portals:[],omens:[],scene:free(mode)?{}:sceneOf(level),
  guards:Array(rows).fill(true),rescues:0,lostPlants:0,kills:0,
  mods:{dmg:1+(worn.dmg||0)/100,hp:1+(worn.hp||0)/100,sun:1,cool:1-(worn.cool||0)/100,pet:1-(worn.pet||0)/100},picks:null,taken:[],id:0,
  waves:0,wave:0,next:mode==='roll'?7:mode==='boss'?(world===4?28:20):cart?10:world===4?22:17,queue:[],current:null,boss:null,flash:0,shake:0};
 g.pool=mode==='endless'?['nibble','pot','dash']:mode==='daily'||mode==='trek'?someFoes(roll,world):levelFoes(level);
 g.waves=mode==='endless'?Infinity:mode==='daily'?dailyRule.waves:mode==='trek'?trek.waves:mode==='boss'||mode==='whack'?1:plan.waves;
 if(plan?.sun)g.sun=plan.sun;
 if(!cart&&mode!=='whack')g.sun+=worn.sun||0;
 // The next leg of an expedition goes on with what the last one left.
 if(carry){g.stars=carry.stars;g.guards=[...carry.guards];g.mods={...carry.mods};g.taken=[...carry.taken]}
 if(world===5)g.tide={wet:false,left:field.tideDry};
 if(world===7)g.wind={way:0,left:field.windEvery*.7,next:g.scene.gale||roll()<.5?1:-1};
 if(mode==='whack'){g.lives=field.whackLives;g.next=2.5}
 g.cards=cart||mode==='whack'?[]:team.filter(id=>mode!=='stock'||plants[id].kind!=='sun').map(id=>({id,cool:0,max:cooling(g,id)}));
 g.cart=cart;g.belt=1;g.dealt=0;
 const spots=[];
 for(let r=0;r<rows;r++)for(let c=1;c<cols-1;c++)spots.push(r*cols+c);
 const pick=()=>spots.splice(Math.floor(roll()*spots.length),1)[0];
 if(mode==='keep')for(const row of [0,2,4]){
  const cell=row*cols+1,hp=field.flower;
  spots.splice(spots.indexOf(cell),1);
  g.grid[cell]={type:-1,kind:'flower',row,col:1,star:1,hp,max:hp,wait:0,pulse:0,stun:0,rapid:0,grow:0,hurt:0}
 }
 if(mode!=='roll'&&mode!=='whack'){
  if(world===1)for(let i=0;i<7;i++)g.marks[pick()]=1;
  if(world===2)for(let i=0;i<4+level%3;i++)g.marks[pick()]=2;
  if(world===6){g.vent=field.ventEvery;for(let i=0;i<4;i++)g.marks[pick()]=3}
 }
 return g
}
// What an expedition takes along to its next leg.
export const pack=({stars,guards,mods,taken})=>({stars,guards:[...guards],mods:{...mods},taken:[...taken]});
function someFoes(roll,world){
 const rest=Object.keys(foes).filter(k=>!['mini','nibble','pot'].includes(k)&&(world>2||k!=='crab')&&foes[k].from<50+world*4),picked=[];
 while(picked.length<4)picked.push(rest.splice(Math.floor(roll()*rest.length),1)[0]);
 return ['nibble','pot',...picked.sort((a,b)=>foes[a].cost-foes[b].cost)]
}
const tideCol=cols-3;
export const wet=(g,x)=>!!g.tide?.wet&&x>=tideCol;
export const fogFrom=g=>g.mode==='fog'?cols-field.fog:cols;
const lights=['sun','fire','beam'];
// Fog hides a foe from the player, never from the plants.
export const hidden=(g,row,x)=>g.mode==='fog'&&x>=fogFrom(g)&&!g.grid.some(p=>p&&lights.includes(p.kind)&&Math.abs(p.row-row)<=1&&Math.abs(p.col+.5-x)<2.3);
export const icy=(g,row)=>g.world===3&&(row===1||row===3);
const scale=g=>(g.plan?.health??100)/100*harder(g,field.hardHealth)*strain(g);
const strain=g=>g.mode==='endless'?(1+Math.max(0,g.wave-6)*.045)*1.055**Math.max(0,g.wave-14):g.mode==='daily'?1.15:g.mode==='trek'?(1+trek.grow/100*g.grade)*(1+trek.health/100*g.leg):1+field.world/100*g.world+.006*(g.level%perWorld);

export function spawn(g,key,row,x=edge,more={}){
 const t=foes[key],k=scale(g);
 const e={id:++g.id,key,row,x,hp:t.hp*k,max:t.hp*k,armor:(t.armor||0)*k,shield:(t.shield||0)*k,
  slow:0,sleep:0,hit:0,eat:0,wait:2,push:0,fly:!!t.fly,under:key==='mole',air:0,step:g.roll()*6,...more};
 if(e.elite){
  e.star=true;e.hp=e.max*=1+field.eliteHealth/100*(e.elite==='thick'?2:1);
  if(e.elite==='shell')e.armor+=260*k
 }
 e.armorMax=e.armor;e.shieldMax=e.shield;
 g.foes.push(e);return e
}
const covers=(e,row)=>e.boss?Math.abs(e.row-row)<=1:e.row===row;
const seen=e=>e.hp>0&&!e.under&&e.x<cols+.3;
const straight=e=>seen(e)&&e.air<=0&&!(e.key==='ghost'&&e.x>4.6&&!e.sleep);

export function hurt(g,e,amount,how=''){
 if(e.hp<=0)return;
 e.how=how;
 const icyShot=how==='cold';if(icyShot)how='shot';
 e.hit=.13;
 if(e.shell>0&&how==='shot'){ev(g,'clink',e.row,e.x);return}
 if(e.shell>0&&how!=='pure')amount*=.5;
 if(e.boss||e.elite)amount*=1+(g.worn.boss||0)/100;
 if(e.shield>0&&how==='shot'){e.shield-=amount;if(e.shield<=0)ev(g,'break',e.row,e.x,{id:e.id});return}
 if(how==='fire'&&foes[e.key]?.cold)amount*=1.6;
 if(foes[e.key]?.hot){if(how==='fire')return;if(icyShot)amount*=1.8}
 if(e.armor>0&&how!=='pure'){
  const taken=Math.min(e.armor,amount);
  e.armor-=taken;amount-=taken;
  if(e.armor<=0)ev(g,'break',e.row,e.x,{id:e.id})
 }
 e.hp-=amount;
 if(e.key==='snail'&&!e.hid&&e.hp>0&&e.hp<e.max*.5){e.hid=true;e.shell=5;ev(g,'hide',e.row,e.x)}
 if(e.key==='bear'&&!e.angry&&e.hp>0&&e.hp<e.max*.5){e.angry=true;e.sleep=0;ev(g,'angry',e.row,e.x)}
}
const chill=(e,t)=>{if(!foes[e.key]?.cold)e.slow=Math.max(e.slow,e.boss?t*.4:t)};
const doze=(e,t)=>{e.sleep=Math.max(e.sleep,e.boss?t*.25:t)};
function pushBack(g,e,d){
 if(e.boss||e.under)return;
 e.push=Math.max(e.push,foes[e.key].big?d*.3:d);
 if(e.fly){e.fly=false;ev(g,'pop',e.row,e.x)}
}
const stun=(p,t)=>{if(!(p.safe>0)&&p.kind!=='flower')p.stun=Math.max(p.stun,t)};
// `by` is the foe that did it, so a lost match can name it.
function wound(g,p,amount,by){
 if(p.kind==='thorn')return;
 if(p.safe>0){ev(g,'clink',p.row,p.col+.5);return}
 p.hp-=amount/(1+(p.link?.hp||0)/100);p.hurt=.2;
 if(p.hp>0)return;
 const cell=p.row*cols+p.col;
 if(p.kind==='beam'&&!p.reborn){p.reborn=true;p.hp=p.max*.5;ev(g,'reborn',p.row,p.col+.5);return}
 if(g.grid[cell]===p){g.grid[cell]=null;g.lostPlants++;ev(g,'eaten',p.row,p.col+.5,{plant:p.type,by})}
 if(p.kind==='flower'){g.state='lost';g.breach=p.row;g.flowerLost=true;g.culprit=by}
}
// Which neighbours help each other. Worked out again as the beds change.
export function link(g){
 const more=1+(g.worn.combo||0)/100;
 for(const p of g.grid){
  if(!p)continue;
  p.link=null;
  if(p.kind==='flower')continue;
  for(const [r,c] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const q=at(g,p.row+r,p.col+c);
   if(!q||q.kind==='flower')continue;
   const i=combos.findIndex(({pair:[a,b]})=>a===p.type&&b===q.type||b===p.type&&a===q.type);
   if(i<0||p.link?.ids.includes(i))continue;
   p.link??={ids:[],rate:0,dmg:0,hp:0,sun:0};p.link.ids.push(i);p.link[combos[i].key]+=combos[i].value*more
  }
 }
}
// Neighbours that a plant of kind `id` on this bed works with.
export const partners=(g,cell,id)=>[[0,1],[0,-1],[1,0],[-1,0]].map(([r,c])=>at(g,Math.floor(cell/cols)+r,cell%cols+c)).filter(q=>q&&combos.some(({pair:[a,b]})=>a===id&&b===q.type||b===id&&a===q.type));
// The shape a plant grows in, as a share of its own numbers.
const share=(g,type,key)=>(g.shapes[type]?.[key]??100)/100;
const cooling=(g,id)=>plants[id].cool*share(g,id,'cool');
const strength=(g,p)=>plants[p.type].dmg*share(g,p.type,'dmg')*starPower[p.star]*levelPower(g.levels[p.type])*g.mods.dmg*(1+(p.link?.dmg||0)/100);
const fullHealth=(g,type,star)=>plants[type].hp*share(g,type,'hp')*starHealth[star]*levelPower(g.levels[type])*g.mods.hp;

// Why a plant cannot go there, or '' when it can.
export function refuse(g,cell,slot){
 const card=g.cards[slot];
 if(!card||g.state!=='playing'||!(cell in g.grid))return 'none';
 const p=g.grid[cell],s=plants[card.id],row=Math.floor(cell/cols);
 if(!g.lanes.includes(row))return 'lane';
 if(g.marks[cell]===2)return 'stump';
 if(g.mode==='roll')return cell%cols>1?'left':'';
 if(p?.kind==='flower')return 'flower';
 if(p&&p.type!==card.id)return 'taken';
 if(p&&(p.star===3||s.kind==='bomb'))return 'top';
 if(card.cool>0)return 'cool';
 if(!g.cart&&g.sun<s.cost)return 'sun';
 return ''
}
export function place(g,cell,slot){
 if(refuse(g,cell,slot))return false;
 const card=g.cards[slot],s=plants[card.id],row=Math.floor(cell/cols),col=cell%cols;
 if(g.cart)g.cards.splice(slot,1);
 else{g.sun-=s.cost;card.max=card.cool=cooling(g,card.id)*g.mods.cool}
 if(g.mode==='roll'){
  g.rolls.push({id:++g.id,row,to:row,x:col+.4,hits:0,big:!!card.big});
  ev(g,'roll',row,col+.5);return true
 }
 const old=g.grid[cell];
 if(old){
  old.star++;old.max=fullHealth(g,old.type,old.star);old.hp=old.max;old.grow=.5;
  ev(g,'star',row,col+.5,{star:old.star});return true
 }
 const max=fullHealth(g,card.id,1);
 g.grid[cell]={type:card.id,kind:s.kind,row,col,star:1,hp:max,max,wait:s.kind==='sun'?4.5:s.kind==='bomb'?1:.5,
  pulse:0,stun:0,rapid:0,grow:.5,hurt:0};
 link(g);
 for(const i of g.grid[cell].link?.ids||[])if(!g.found.includes(i)){g.found.push(i);ev(g,'combo',row,col+.5,{combo:i})}
 ev(g,'plant',row,col+.5);
 return true
}
export function dig(g,cell){
 if(g.state!=='playing')return false;
 const row=Math.floor(cell/cols),x=cell%cols+.5;
 if(g.marks[cell]===2){
  if(g.sun<field.dig&&!g.cart)return false;
  if(!g.cart)g.sun-=field.dig;
  g.marks[cell]=0;ev(g,'dig',row,x);return true
 }
 const p=g.grid[cell];
 if(!p||p.kind==='flower')return false;
 if(!g.cart)g.sun+=Math.floor(plants[p.type].cost*p.star*(g.worn.dig||50)/100);
 g.grid[cell]=null;link(g);ev(g,'dig',row,x);
 return true
}
// A drop of starlight sets off the plant's strongest move.
export function boost(g,cell){
 const p=g.grid[cell];
 if(g.state!=='playing'||!g.stars||!p||p.kind==='bomb'||p.kind==='flower')return false;
 g.stars--;
 const power=levelPower(g.levels[p.type])*g.mods.dmg*(.8+.2*p.star),all=g.foes.filter(seen);
 p.stun=0;
 switch(p.kind){
  case 'sun':gain(g,p.row,p.col+.5,field.gift);break;
  case 'wall':p.max=fullHealth(g,p.type,p.star)*2;p.hp=p.max;p.shell=true;break;
  case 'heal':for(const q of g.grid)if(q){q.hp=q.max;q.stun=0}break;
  case 'fire':for(const e of all)if(covers(e,p.row))hurt(g,e,620*power,'fire');ev(g,'blaze',p.row,p.col+1);break;
  case 'thorn':for(const e of all)if(covers(e,p.row)){hurt(g,e,360*power,'thorn');chill(e,3)}ev(g,'spikes',p.row,p.col);break;
  case 'lob':for(const e of all.toSorted((a,b)=>a.x-b.x).slice(0,8)){hurt(g,e,230*power,'arc');ev(g,'boom',e.row,e.x,{small:true})}break;
  case 'gust':for(const e of all)pushBack(g,e,2.4);ev(g,'wind',p.row,p.col);break;
  case 'sleep':for(const e of all)doze(e,4);break;
  case 'beam':for(const e of all)if(e.boss||Math.abs(e.row-p.row)<=1)hurt(g,e,820*power,'fire');
   for(const r of [p.row-1,p.row,p.row+1])if(r>=0&&r<rows)ev(g,'beam',r,p.col+.5);break;
  default:p.rapid=4
 }
 ev(g,'boost',p.row,p.col+.5);
 return true
}
// A stock level pays no new sun. What a thief drops was the player's own.
function gain(g,row,x,value,own=false){
 if(g.mode==='stock'&&!own)return;
 g.suns.push({id:++g.id,row,x:x+.27,value:Math.round(value*g.mods.sun),life:5,drop:0});
 if(g.suns.length>30)collect(g,g.suns[0].id)
}
// Sun flies in by itself after a while. A tap brings it at once.
export function collect(g,id){
 const i=g.suns.findIndex(s=>s.id===id);
 if(i<0)return false;
 const [s]=g.suns.splice(i,1);
 g.sun=Math.min(9990,g.sun+s.value);ev(g,'sun',s.row,s.x,{value:s.value});
 return true
}
export function callPet(g){
 if(g.state!=='playing'||g.charge>0)return false;
 const {kind,power}=g.pet,targets=g.foes.filter(e=>e.hp>0&&e.x<cols+.4);
 if(!targets.length&&!['order','grow','bounty'].includes(kind))return false;
 g.charge=petWait*g.mods.pet;g.flash=.4;
 let row=2;
 switch(kind){
  case 'order':
   // The cart needs no sun, so the bag becomes fresh plants instead.
   if(g.cart)g.belt=0;
   if(g.mode==='stock')for(const c of g.cards)c.cool=0;
   else g.sun+=Math.round(130*power*g.mods.sun);break;
  case 'grow':g.frenzy=8*power;break;
  case 'bounty':for(const p of g.grid)if(p){p.hp=Math.min(p.max,p.hp+p.max*.65*power);p.stun=0}break;
  case 'pearl':for(const e of targets)if(!e.under)doze(e,3.6*power);break;
  case 'lucky':for(let i=0;i<Math.round(9*power);i++){
   const e=targets[Math.floor(g.roll()*targets.length)];
   hurt(g,e,130,'star');ev(g,'meteor',e.row,e.x)
  }break;
  case 'water':for(const e of targets){pushBack(g,e,1.7*power);chill(e,4);hurt(g,e,60*power,'water')}break;
  case 'expedition':for(let r=0;r<rows;r++){
   const e=targets.filter(e=>covers(e,r)&&!e.under).sort((a,b)=>a.x-b.x)[0];
   if(e){hurt(g,e,330*power*(e.boss?.5:1),'wind');pushBack(g,e,1);ev(g,'claw',r,e.x)}
  }break;
  default:{
   const load=Array.from({length:rows},(_,r)=>targets.reduce((n,e)=>n+(covers(e,r)?e.hp+e.armor:0),0));
   row=load.indexOf(Math.max(...load));
   for(const e of targets)if(covers(e,row))hurt(g,e,520*power,'fire');
   ev(g,'blaze',row,0)
  }
 }
 ev(g,'pet',row,0,{kind});
 return true
}

// The other use of the pet's turn: keep one working pair from any harm.
export function shelter(g,cell){
 const p=g.grid[cell],near=p?partners(g,cell,p.type):[];
 if(g.state!=='playing'||g.charge>0||!near.length)return false;
 g.charge=petWait*g.mods.pet;
 for(const q of [p,...near]){q.safe=field.shelter;q.stun=0;ev(g,'shelter',q.row,q.col+.5)}
 return true
}

function fire(g,p,kind,dmg,more={}){g.shots.push({id:++g.id,row:p.row,x:p.col+.75,from:p.col+.5,kind,type:p.type,dmg,speed:5.4,...more})}
function act(g,p,dt){
 const s=plants[p.type],shape=g.shapes[p.type]||{};
 p.pulse=Math.max(0,p.pulse-dt);p.grow=Math.max(0,p.grow-dt);p.hurt=Math.max(0,p.hurt-dt);p.safe=Math.max(0,(p.safe||0)-dt);
 if(p.stun>0){p.stun-=dt;return}
 p.rapid=Math.max(0,p.rapid-dt);
 if(p.queue){
  p.gap-=dt;
  if(p.gap<=0){p.queue--;p.gap=.11;fire(g,p,'corn',strength(g,p))}
 }
 if(p.kind==='wall'||p.kind==='flower')return;
 const fast=(g.marks[p.row*cols+p.col]===1?1+field.blossom/100:1)*(g.frenzy>0?2:1)*(p.rapid>0?6:1)*(1+(p.link?.rate||0)/100)*(wet(g,p.col)?1-field.tideSlow/100:1);
 p.wait-=dt*(p.kind==='bomb'?1:fast);
 if(p.wait>0)return;
 const x=p.col+.5,lane=g.foes.filter(e=>covers(e,p.row)&&e.x>x-.35);
 const ahead=lane.some(e=>straight(e)&&!(e.x>x+shape.range));
 let done=true;
 switch(p.kind){
  case 'shot':case 'frost':case 'bounce':
   if(!ahead)return;
   fire(g,p,p.kind,strength(g,p),p.kind==='bounce'?{left:1+p.star}:shape.pierce?{pierce:shape.pierce/100}:{});break;
  case 'corn':if(!ahead)return;p.queue=4;p.gap=0;break;
  case 'homing':if(!g.foes.some(seen))return;fire(g,p,'homing',strength(g,p),{speed:6.4});break;
  case 'lob':{
   const e=lane.filter(seen).sort((a,b)=>a.x-b.x)[0];
   if(!e)return;
   fire(g,p,'lob',strength(g,p),{speed:Math.max(2,(e.x-x)/.85),goal:e.x-(e.sleep||e.eat?0:foes[e.key]?.speed*.7||0)});break
  }
  case 'fire':{
   const near=lane.filter(e=>seen(e)&&!e.fly&&e.x<x+s.range+(e.boss?.8:0));
   if(!near.length)return;
   for(const e of near)hurt(g,e,strength(g,p),'fire');
   ev(g,'flame',p.row,x);break
  }
  case 'thorn':{
   const near=g.foes.filter(e=>e.hp>0&&!e.boss&&!e.fly&&e.air<=0&&e.row===p.row&&Math.abs(e.x-x)<.7);
   if(!near.length)return;
   for(const e of near){hurt(g,e,strength(g,p),'thorn');chill(e,.9)}
   break
  }
  case 'beam':
   if(!lane.some(seen)&&!(shape.lanes>1&&g.foes.some(e=>seen(e)&&e.x>x&&Math.abs(e.row-p.row)<=1)))return;
   for(let r=p.row-(shape.lanes>1);r<=p.row+(shape.lanes>1);r++)if(r>=0&&r<rows)ev(g,'beam',r,x);
   for(const e of shape.lanes>1?g.foes.filter(e=>e.x>x-.35&&(e.boss||Math.abs(e.row-p.row)<=1)):lane)if(seen(e))hurt(g,e,strength(g,p),'fire');
   break;
  case 'gust':{
   const near=g.foes.filter(e=>seen(e)&&!e.boss&&Math.abs(e.row-p.row)<=(shape.lanes===1?0:1)&&e.x>x-.3&&e.x<x+s.range);
   if(!near.length)return;
   for(const e of near){pushBack(g,e,(.75+.2*p.star)*share(g,p.type,'push'));if(shape.slow)chill(e,shape.slow);hurt(g,e,strength(g,p),'wind')}
   ev(g,'wind',p.row,x,{one:shape.lanes===1});break
  }
  case 'sleep':{
   const e=lane.filter(e=>seen(e)&&e.x<x+s.range&&!(e.sleep>0)).sort((a,b)=>a.x-b.x)[0];
   if(e){doze(e,2.6+.9*p.star);ev(g,'sleep',e.row,e.x)}
   gain(g,p.row,x,s.sun*starPower[p.star]);break
  }
  case 'sun':gain(g,p.row,x,s.sun*starPower[p.star]*levelPower(g.levels[p.type])*(1+(p.link?.sun||0)/100));break;
  case 'heal':{
   let used=false;
   for(let r=p.row-1;r<=p.row+1;r++)for(let c=p.col-1;c<=p.col+1;c++){
    const q=at(g,r,c);
    if(q&&q.hp<q.max){q.hp=Math.min(q.max,q.hp+strength(g,p));used=true;ev(g,'heal',r,c+.5)}
   }
   done=used;break
  }
  case 'bomb':
   for(const e of g.foes)if(e.hp>0&&Math.abs(e.row-p.row)<=(e.boss?2:1)&&Math.abs(e.x-x)<1.75)hurt(g,e,s.dmg*levelPower(g.levels[p.type])*g.mods.dmg*(e.boss?.6:1),'pure');
   g.grid[p.row*cols+p.col]=null;g.shake=.35;ev(g,'boom',p.row,x);return
 }
 if(done)p.pulse=.24;
 p.wait=done?s.every*share(g,p.type,'every'):.6
}
function land(g,b,e){
 hurt(g,e,b.dmg,b.kind==='homing'?'arc':b.kind==='frost'?'cold':'shot');
 if(b.kind==='frost')chill(e,2.5);
 ev(g,'hit',e.row,b.x,{shot:b.kind,id:e.id});
 if(b.pierce)return {...b,id:++g.id,x:e.x+.05,past:e.id,pierce:0,dmg:b.dmg*b.pierce};
 if(b.kind==='bounce'&&b.left>0){
  const next=g.foes.filter(q=>q!==e&&straight(q)&&!q.boss&&Math.abs(q.row-e.row)===1&&Math.abs(q.x-e.x)<2.6).sort((p,q)=>Math.abs(p.x-e.x)-Math.abs(q.x-e.x))[0];
  if(next)return {...b,id:++g.id,x:e.x,row:e.row,aim:next.id,left:b.left-1,dmg:b.dmg*.75}
 }
}
// Returns the shot while it is in the air, or the next hop of a grape.
function fly(g,b,dt){
 if(b.kind==='mud'){
  b.x-=dt*4.2;
  const p=at(g,b.row,Math.floor(b.x));
  if(p&&p.kind!=='thorn'){wound(g,p,b.dmg,'mud');ev(g,'mud',b.row,b.x);return}
  return b.x>-.4?b:null
 }
 if(b.kind==='lob'){
  b.x+=b.speed*dt;
  if(b.x<b.goal)return b;
  for(const e of g.foes)if(covers(e,b.row)&&e.hp>0&&!e.under&&Math.abs(e.x-b.goal)<(e.boss?1.2:.95))hurt(g,e,b.dmg,'arc');
  ev(g,'boom',b.row,b.goal,{small:true});return
 }
 if(b.kind==='homing'||b.aim){
  let e=g.foes.find(e=>e.id===b.aim&&seen(e));
  if(!e&&b.kind==='homing'){
   e=g.foes.filter(seen).sort((p,q)=>p.x-q.x)[0];
   b.aim=e?.id
  }
  if(!e)return;
  const dx=e.x-b.x,dy=e.row-b.row,d=Math.hypot(dx,dy),step=b.speed*dt*1.15;
  if(d<=step+.22)return land(g,b,e);
  b.x+=dx/d*step;b.row+=dy/d*step;return b
 }
 b.x+=b.speed*dt;
 let hit;
 for(const e of g.foes)if(e.id!==b.past&&covers(e,b.row)&&straight(e)&&Math.abs(e.x-b.x)<(e.boss?.65:.3)&&(!hit||e.x<hit.x))hit=e;
 if(hit)return land(g,b,hit);
 return b.x<cols+.4?b:null
}
// Where a kite lets its three soldiers go, and the plant a witch is after.
export const dropAt=3.4;
export const hexed=(g,e)=>g.grid.filter(p=>p&&p.row===e.row&&p.col<e.x&&p.kind!=='thorn'&&p.kind!=='flower').sort((a,b)=>b.col-a.col)[0];
function walk(g,e,dt){
 const t=foes[e.key];
 e.hit=Math.max(0,e.hit-dt);
 if(e.push>0){const d=Math.min(e.push,dt*5);e.push-=d;e.x=Math.min(edge,e.x+d);return}
 if(e.air>0){e.air-=dt;e.x-=dt*2.05;return}
 if(e.sleep>0){e.sleep-=dt;return}
 e.slow=Math.max(0,e.slow-dt);
 const pace=e.slow>0?.5:1;
 if(e.elite==='mend'&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.03*dt);
 if(e.shell>0){e.shell-=dt;return}
 if(e.key==='thief'&&e.x<cols&&!g.cart&&(e.wait-=dt)<=0){
  e.wait=2.4;const take=Math.min(15,Math.floor(g.sun));
  if(take>0){g.sun-=take;e.bag=(e.bag||0)+take;ev(g,'steal',e.row,e.x,{value:take})}
 }
 if(e.key==='witch'&&e.x<cols&&(e.wait-=dt)<=0){
  e.wait=7;const p=hexed(g,e);
  if(p){stun(p,4);ev(g,'hex',p.row,p.col+.5)}
 }
 if(e.key==='kite'&&e.fly&&e.x<dropAt){
  for(const x of [-.4,.1,.6])spawn(g,'mini',e.row,e.x+x);
  e.gone=true;ev(g,'dropoff',e.row,e.x);return
 }
 if(e.key==='medic'&&(e.wait-=dt)<=0){
  e.wait=2.6;let used=false;
  for(const q of g.foes)if(q!==e&&!q.boss&&q.hp>0&&q.hp<q.max&&Math.abs(q.row-e.row)<=1&&Math.abs(q.x-e.x)<1.8){q.hp=Math.min(q.max,q.hp+60*scale(g));used=true;ev(g,'cure',q.row,q.x)}
  if(used)ev(g,'medic',e.row,e.x)
 }
 const front=e.x-.42,col=Math.floor(front),p=at(g,e.row,col);
 e.eat=0;
 if(e.under){
  if(e.x<3.6){e.under=false;ev(g,'dig',e.row,e.x)}
 }else if(!e.fly&&p&&p.kind!=='thorn'&&p.kind!=='bomb'&&front<col+.86){
  if(e.key==='frog'&&!e.jumped&&p.kind!=='flower'){
   e.jumped=true;e.air=.62;ev(g,'jump',e.row,e.x);return
  }
  e.eat=1;
  const thorns=()=>{if(g.shapes[p.type]?.spike)hurt(g,e,g.shapes[p.type].spike*starPower[p.star]*levelPower(g.levels[p.type])*g.mods.dmg,'thorn')};
  if(t.big){
   e.wait-=dt*pace;
   if(e.wait<=0){e.wait=1.9;wound(g,p,p.kind==='flower'?400:1500,e.key);thorns();g.shake=.22;ev(g,'smash',e.row,col+.5,{id:e.id})}
   return
  }
  e.bite=(e.bite||0)+dt*pace;
  if(e.bite>.4){e.bite=0;wound(g,p,t.bite*.4*(1+.08*g.world)*(e.angry?1.5:1),e.key);thorns();ev(g,'bite',e.row,col+.6)}
  return
 }else if(t.big&&p?.kind==='thorn'&&front<col+.5){
  g.grid[e.row*cols+col]=null;g.lostPlants++;ev(g,'eaten',e.row,col+.5,{plant:p.type,by:e.key})
 }
 if(e.key==='mud'){
  let c=Math.min(col,cols-1);
  while(c>=0&&(!at(g,e.row,c)||at(g,e.row,c).kind==='thorn'))c--;
  if(c>=0&&e.x-c<4.2&&e.x<cols-.2){
   e.wait-=dt*pace;
   if(e.wait<=0){e.wait=2.3;g.mudding.push({id:++g.id,kind:'mud',row:e.row,x:e.x-.4,dmg:48*(1+.1*g.world)})}
   return
  }
 }
 let v=t.speed*pace*(e.under?1.9:1)*(e.angry?2.8:1)*(e.elite==='swift'?1+field.eliteSpeed/100:1)*(1-(g.worn.slow||0)/100);
 if(wet(g,e.x)&&!e.fly)v*=1+field.tideSwim/100;
 if(g.wind?.way)v*=1+g.wind.way*field.windPower/100;
 if(icy(g,e.row)&&!e.fly)v*=1+field.ice/100;
 if(e.key!=='drum'&&g.foes.some(q=>q.key==='drum'&&q.hp>0&&Math.abs(q.row-e.row)<=1&&Math.abs(q.x-e.x)<2.6))v*=1.45;
 e.x-=v*dt;e.step+=v*dt;
 if(e.x>-.1)return;
 if(g.guards[e.row]){
  g.guards[e.row]=false;g.rescues++;if(g.worn.guard&&!g.recall)g.recall={row:e.row,left:g.worn.guard};
  g.dashes.push({row:e.row,x:-.6});ev(g,'guard',e.row,0)
 }else if(e.x<-.45&&!g.dashes.some(d=>d.row===e.row)){g.state='lost';g.breach=e.row;g.culprit=e.key}
}
function bossTurn(g,b,dt){
 const t=bosses[b.level],hot=b.hp<b.max*field.rage/100;
 b.hit=Math.max(0,b.hit-dt);b.step+=dt*.2;
 if(b.sleep>0){b.sleep-=dt;return}
 b.slow=Math.max(0,b.slow-dt);
 const pace=(b.slow>0?.6:1)*(hot?1.35:1);
 b.x+=(cols-.75-b.x)*Math.min(1,dt*1.5);
 b.row+=Math.sign(b.goal-b.row)*Math.min(Math.abs(b.goal-b.row),dt*1.1);
 b.call-=dt*pace;b.trick-=dt*pace;b.cast=Math.max(0,b.cast-dt);
 if(b.call<=0){
  b.call=t.call;b.goal=1+Math.floor(g.roll()*3);b.turn++;
  const n=2+(b.turn>5)+(b.turn>10);
  for(let i=0;i<n;i++){
   const pool=['nibble',...t.calls].slice(0,1+b.turn).filter(k=>k!=='giant'||hot&&b.turn%4===0),key=pool[Math.floor(g.roll()*pool.length)];
   g.queue.push({key,row:Math.floor(g.roll()*rows),wait:i*.8,star:b.turn%2===1&&i===0})
  }
 }
 if(b.trick>0)return;
 b.trick=t.cast;b.cast=.8;
 const living=g.grid.filter(p=>p&&p.kind!=='flower'),row=Math.floor(g.roll()*rows),cell=p=>p.row*cols+p.col;
 const some=(list,n)=>Array.from({length:Math.min(n,list.length)},()=>list.splice(Math.floor(g.roll()*list.length),1)[0]);
 ev(g,'trick',b.row,b.x,{trick:t.trick});
 if(t.trick==='eclipse'){g.sun=Math.max(0,g.sun-50);openPortal(g,row);if(hot)openPortal(g,(row+2)%rows);return}
 let cells=[];
 switch(t.trick){
  case 'stomp':for(let r=0;r<rows;r++){
   const p=living.filter(p=>p.row===r&&p.kind!=='thorn').sort((a,b)=>b.col-a.col)[0];
   if(p)cells.push(cell(p))
  }break;
  case 'honey':cells=some(living,3).map(cell);break;
  case 'ink':cells=some(living,4).map(cell);
   if(g.tide&&!g.tide.wet&&hot)g.tide.left=Math.min(g.tide.left,1.5);break;
  case 'stump':cells=some(g.grid.flatMap((p,c)=>!p&&!g.marks[c]&&c%cols>1&&c%cols<cols-1?[c]:[]),Math.min(2,8-g.marks.filter(m=>m===2).length));break;
  case 'storm':cells=living.sort((a,b)=>plants[b.type].cost*b.star-plants[a.type].cost*a.star).slice(0,3).map(cell);
   // Angry, he sends a fair wind right behind the lightning.
   if(g.wind&&hot&&!g.wind.way)Object.assign(g.wind,{next:1,left:field.warn});break;
  default:cells=Array.from({length:cols},(_,c)=>row*cols+c);
   if(t.trick==='lava'&&g.vent>field.warn+2.5)g.vent=field.warn+2.5
 }
 if(!cells.length)return;
 g.omens.push({trick:t.trick,row,cells,left:field.warn,span:field.warn});ev(g,'omen',b.row,b.x)
}
// What a boss has aimed at lands here, on whatever still stands in those beds.
function strike(g,o){
 const hits=o.cells.map(c=>g.grid[c]).filter(p=>p&&p.kind!=='flower'),x=p=>p.col+.5;
 switch(o.trick){
  case 'stomp':g.shake=.4;for(const p of hits){wound(g,p,130);ev(g,'smash',p.row,x(p))}break;
  case 'honey':for(const p of hits){stun(p,5);ev(g,'honey',p.row,x(p))}break;
  case 'ink':for(const p of hits){stun(p,4);ev(g,'ink',p.row,x(p))}break;
  case 'stump':for(const c of o.cells)if(!g.grid[c]&&!g.marks[c]){g.marks[c]=2;ev(g,'dig',Math.floor(c/cols),c%cols+.5)}break;
  case 'lava':for(const p of hits)wound(g,p,150);ev(g,'blaze',o.row,0);break;
  case 'freeze':for(const p of hits)stun(p,4.5);ev(g,'frost',o.row,4);break;
  case 'storm':for(const c of o.cells){const p=g.grid[c];if(p&&p.kind!=='flower')wound(g,p,230);ev(g,'bolt',Math.floor(c/cols),c%cols+.5)}
 }
}
function openPortal(g,row){
 const col=4+Math.floor(g.roll()*3);
 g.portals.push({row,x:col+.5,life:7,wait:2.2,left:2});ev(g,'portal',row,col+.5)
}
const newcomers=['shield','frog','balloon','slime','medic','mole','drum','mud','giant','ghost','crab','snail','thief','puffer','ember','bear','kite','witch'];
function send(g){
 const w=wave(g,g.wave);
 if(g.scene.split&&(g.wave===Math.floor(g.waves/2)||g.wave===g.waves-2)){
  const row=Math.floor(g.roll()*rows);
  w.units.splice(1,2,{key:'kite',row,wait:1},{key:'witch',row:(row+2+Math.floor(g.roll()*2))%rows,wait:1})
 }
 g.current=w;g.wave++;
 if(g.mode==='endless'&&g.wave%2===0){
  const more=newcomers.find(k=>!g.pool.includes(k));
  if(more)g.pool.push(more)
 }
 g.queue.push(...w.units);
 if(g.world===4&&(w.big||g.wave%3===0))openPortal(g,g.lanes[Math.floor(g.roll()*g.lanes.length)]);
 ev(g,w.big?'big':'wave',2,cols)
}
export function choose(g,i){
 const key=g.picks?.[i];
 if(!key)return false;
 g.picks=null;g.taken.push(key);
 const m=g.mods;
 if(key==='dmg')m.dmg*=1+magic.dmg/100;
 else if(key==='hp'){const more=1+magic.hp/100;m.hp*=more;for(const p of g.grid)if(p){p.max*=more;p.hp=p.max}}
 else if(key==='sun')m.sun*=1+magic.sun/100;
 else if(key==='cool')m.cool*=1-magic.cool/100;
 else if(key==='pet')m.pet*=1-magic.pet/100;
 else if(key==='guard')g.guards.fill(true);
 else if(key==='gift')g.stars=3;
 else if(key==='chest')g.chest=true;
 else g.sun+=magic.bag;
 g.state='playing';return true
}
function fall(g,e){
 if(e.gone)return;
 g.kills++;
 if(e.bag)gain(g,e.row,Math.min(e.x,cols-1),e.bag/g.mods.sun,true);
 if(e.key==='puffer'){
  ev(g,'boom',e.row,e.x,{small:true,spines:true});
  for(const p of g.grid)if(p&&Math.abs(p.row-e.row)<=1&&Math.abs(p.col+.5-e.x)<1.4)wound(g,p,220)
 }
 ev(g,'down',e.row,e.x,{key:e.key,boss:e.boss,id:e.id});
 if(e.star&&g.stars<3){g.stars++;ev(g,'drop',e.row,e.x)}
 if(e.key==='slime')for(const [r,x] of [[e.row,.35],[e.row-1,0],[e.row+1,0]])
  if(g.lanes.includes(r))spawn(g,'mini',r,Math.min(edge,e.x+x));
 if(e.key==='crab')for(const p of g.grid)if(p&&Math.abs(p.row-e.row)<=1&&Math.abs(p.col+.5-e.x)<1.4){stun(p,3);ev(g,'honey',p.row,p.col+.5,{ice:true})}
}
function deal(g,dt){
 if((g.belt-=dt)>0)return;
 g.belt=g.mode==='roll'?2.6:Math.max(3.4,5-g.time*.012);
 if(g.cards.length>7)return;
 // The cart starts with things that can shoot.
 const first=[0,2,0,1][g.dealt++];
 const id=g.mode==='roll'?2:g.team.includes(first)?first:g.team[Math.floor(g.roll()*g.team.length)];
 g.cards.push({id,cool:0,max:1,big:g.mode==='roll'&&g.roll()<.18});ev(g,'card',0,0)
}
export function tick(g,dt){
 if(g.state!=='playing')return;
 g.time+=dt;g.mudding=[];
 for(const k of ['charge','flash','shake','frenzy'])g[k]=Math.max(0,g[k]-dt);
 for(const c of g.cards)c.cool=Math.max(0,c.cool-dt);
 if(g.recall&&!g.recall.done&&(g.recall.left-=dt)<=0){g.recall.done=true;g.guards[g.recall.row]=true;ev(g,'return',g.recall.row,.3)}
 if(g.mode==='whack')return hunt(g,dt);
 weather(g,dt);
 if(g.cart)deal(g,dt);
 else if(g.mode!=='stock'&&g.world!==4&&(g.sky-=dt)<=0){
  g.sky=field.dropEvery/(1+(g.worn.sky||0)/100);gain(g,g.lanes[Math.floor(g.roll()*g.lanes.length)],1+g.roll()*5,field.drop)
 }
 for(const s of [...g.suns]){s.drop+=dt;if((s.life-=dt)<=0)collect(g,s.id)}
 if(g.mode==='boss'){
  if(!g.wave&&g.time>g.next){
   const hp=bosses[g.world].hp*scale(g)/strain(g);
   g.wave=1;g.boss={id:++g.id,key:'boss',boss:true,level:g.world,row:2,goal:2,x:cols+1.6,hp,max:hp,armor:0,shield:0,slow:0,sleep:0,hit:0,eat:0,push:0,air:0,call:6,trick:bosses[g.world].cast+3,turn:0,cast:0,step:0};
   g.foes.push(g.boss);ev(g,'big',2,cols)
  }
 }else if(g.wave<g.waves){
  g.next-=dt;
  // Clearing most of a wave early calls the next one.
  if(g.current&&g.next>2.5&&g.foes.length+g.queue.length<=g.current.units.length*.34)g.next=2.5;
  if(g.next<=0){
   if(g.mode==='endless'&&g.wave&&g.wave%5===0&&g.taken.length<g.wave/5){
    const bag=perks.map(p=>p.key).filter(k=>(k!=='guard'||g.guards.includes(false))&&(k!=='gift'||g.stars<2));
    g.picks=Array.from({length:3},()=>bag.splice(Math.floor(g.roll()*bag.length),1)[0]);
    g.next=1.5;g.state='choosing';return
   }
   send(g);
   const rest=g.plan?.rest??19;
   g.next=g.mode==='roll'?rest*13/19:g.current.big?rest+6:rest
  }
 }
 g.queue=g.queue.filter(u=>{
  if((u.wait-=dt)>0)return true;
  spawn(g,u.key,u.row,edge,{star:u.star,elite:u.elite});return false
 });
 g.omens=g.omens.filter(o=>{
  if((o.left-=dt)>0)return true;
  strike(g,o);return false
 });
 g.portals=g.portals.filter(o=>{
  o.life-=dt;o.wait-=dt;
  if(o.wait<=0&&o.left>0){
   o.left--;o.wait=1.8;
   spawn(g,g.pool.includes('ghost')&&g.roll()<.35?'ghost':['nibble','pot','dash'][Math.floor(g.roll()*3)],o.row,o.x)
  }
  return o.life>0
 });
 if((g.relink=(g.relink||0)-dt)<=0){g.relink=.3;link(g)}
 for(const p of g.grid)if(p)act(g,p,dt);
 g.shots=g.shots.map(b=>fly(g,b,dt)).filter(Boolean);
 g.rolls=g.rolls.filter(b=>roll(g,b,dt));
 g.dashes=g.dashes.filter(d=>{
  d.x+=dt*5.2;
  for(const e of g.foes)if(!e.boss&&e.row===d.row&&e.hp>0&&Math.abs(e.x-d.x)<.5&&e.dash!==d){
   e.dash=d;e.under=false;hurt(g,e,foes[e.key].big?1900:9999,'pure')
  }
  return d.x<cols+.6
 });
 for(const e of g.foes)if(e.hp>0){if(e.boss)bossTurn(g,e,dt);else walk(g,e,dt)}
 g.shots.push(...g.mudding);
 const gone=g.foes.filter(e=>e.hp<=0||e.gone);
 if(gone.length){
  g.foes=g.foes.filter(e=>e.hp>0&&!e.gone);
  for(const e of gone)fall(g,e)
 }
 if(g.state==='lost')return;
 if(g.boss?.hp<=0){
  g.boss=null;g.queue=[];g.portals=[];
  for(const e of g.foes)ev(g,'down',e.row,e.x,{key:e.key,id:e.id});
  g.foes=[];g.state='won'
 }else if(g.mode!=='boss'&&g.wave>=g.waves&&!g.queue.length&&!g.foes.length&&!g.portals.some(o=>o.left))g.state='won'
}
// What the garden itself does: tide, vents and wind.
function weather(g,dt){
 if(g.tide&&(g.tide.left-=dt)<=0){
  g.tide.wet=!g.tide.wet;g.tide.left=g.tide.wet?field.tideWet:field.tideDry;
  ev(g,g.tide.wet?'tide':'ebb',2,tideCol+1.5)
 }
 if(g.wind&&(g.wind.left-=dt)<=0){
  const w=g.wind;
  if(w.way){w.next=g.scene.gale?-w.way:g.roll()<.5?-1:1;w.way=0;w.left=field.windEvery}
  else{
   w.way=w.next;w.left=field.windLast;ev(g,'gale',2,4,{way:w.way});
   if(g.scene.gale&&w.way>0&&g.wave&&g.wave<g.waves){
    const from=Math.floor(g.roll()*rows);
    for(let i=0;i<field.runners;i++)g.queue.push({key:'dash',row:(from+i*2)%rows,wait:i*.25})
   }
  }
 }
 if(g.vent&&(g.vent-=dt)<=0){
  g.vent=field.ventEvery;
  g.marks.forEach((m,i)=>{
   if(m!==3)return;
   const row=Math.floor(i/cols),x=i%cols+.5,p=g.grid[i];
   ev(g,'erupt',row,x);
   for(const e of g.foes)if(!e.fly&&!e.boss&&e.row===row&&Math.abs(e.x-x)<.85)hurt(g,e,field.ventFoe,'fire');
   if(p&&p.kind!=='flower')wound(g,p,field.ventPlant)
  })
 }
}
// The mole hunt: they come up faster and faster, each one is after a carrot.
function hunt(g,dt){
 g.wave=1;
 const part=Math.min(1,g.time/field.whackTime);
 g.pops=g.pops.filter(o=>{
  if(o.hit)return (o.hit-=dt)>0;
  if((o.life-=dt)>0)return true;
  if(!o.friend)lose(g,'snatch',o);
  return false
 });
 if(g.state==='lost')return;
 if(part>=1){if(!g.pops.length){g.guards.fill(g.lostPlants<field.whackLives*.75);g.state='won'}return}
 if((g.next-=dt)>0)return;
 g.next=(1.15-.6*part)*(.8+g.roll()*.4)*100/g.plan.crowd/harder(g,field.hardCrowd);
 const free=g.grid.flatMap((_,c)=>c%cols>0&&!g.pops.some(o=>o.cell===c)?[c]:[]),cell=free[Math.floor(g.roll()*free.length)];
 const tough=part>.35&&g.roll()<.25,life=2.1-.85*part;
 g.pops.push({id:++g.id,cell,row:Math.floor(cell/cols),col:cell%cols,life,span:life,friend:g.roll()<.14,hp:tough?2:1,tough,hit:0})
}
function lose(g,type,o){
 g.lives--;g.lostPlants++;ev(g,type,o.row,o.col+.5);
 if(g.lives<=0)g.state='lost'
}
export function whack(g,cell){
 const o=g.pops.find(o=>o.cell===cell&&!o.hit);
 if(g.state!=='playing'||!o)return false;
 if(o.friend){o.hit=.4;lose(g,'oops',o);return true}
 ev(g,'hit',o.row,o.col+.5,{shot:'roll'});
 if(--o.hp>0){o.life=Math.min(o.span,o.life+.5);return true}
 o.hit=.3;g.kills++;ev(g,'down',o.row,o.col+.5,{key:'mole'});return true
}
function roll(g,b,dt){
 b.x+=dt*3.4;
 b.row+=Math.sign(b.to-b.row)*Math.min(Math.abs(b.to-b.row),dt*3.4);
 const e=g.foes.find(e=>e.hp>0&&e.id!==b.last&&Math.abs(e.row-b.row)<.5&&Math.abs(e.x-b.x)<.5);
 if(e){
  b.last=e.id;b.hits++;
  if(b.big){
   for(const q of g.foes)if(Math.abs(q.row-e.row)<=1&&Math.abs(q.x-e.x)<1.6)hurt(g,q,900,'pure');
   g.shake=.3;ev(g,'boom',e.row,e.x);return false
  }
  hurt(g,e,420+b.hits*60,'roll');ev(g,'hit',e.row,e.x,{shot:'roll',id:e.id});
  const row=Math.round(b.row);
  b.way=row===0?1:row===rows-1?-1:b.way?-b.way:g.roll()<.5?1:-1;
  b.to=row+b.way
 }
 return b.x<cols+.6
}
// 0 to 1 for the bar at the top.
export function progress(g){
 if(g.boss)return Math.max(0,g.boss.hp/g.boss.max);
 if(g.mode==='whack')return Math.min(1,g.time/field.whackTime);
 if(g.mode==='boss')return g.state==='won'?0:1;
 if(g.mode==='endless')return g.wave%5/5;
 const n=g.current?.units.length;
 return Math.max(0,(g.wave-(n?Math.min(1,(g.queue.length+g.foes.length)/n):0))/g.waves)
}
// Marks on that bar: the big waves, or the point where a boss gets angry.
export const flags=g=>g.mode==='boss'?[field.rage/100]:Number.isFinite(g.waves)&&g.mode!=='whack'?[...(g.waves>6?[Math.floor(g.waves/2)/g.waves]:[]),1]:[];
// Three stars: win, no lane's pet ever had to run out, few plants lost. A pet
// that a charm brought back still counts as one that ran.
export const calm=g=>!g.rescues&&g.guards.every(Boolean);
export const rating=g=>g.state==='won'?1+(calm(g)?1:0)+(g.lostPlants<=field.lost?1:0):0;
