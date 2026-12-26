import {catalog,plain,record} from './settings.js';
import {shownName} from './names.js';
import {options} from '../public/closet.js';
import {eggs,petGrade,petGrades} from '../public/pet-traits.js';
import {gardenState} from '../public/farm.js';
import {gardenScore,scoreLimit} from '../public/farm-catalog.js';
import {species,aquarium,fishLimit} from '../public/aquarium.js';
import {guardState} from '../public/guard-progress.js';
import {levelCount} from '../public/guard-data.js';
import {nestState,packs,placed,decode} from '../public/nest-rules.js';
import {items,levels} from '../public/nest-data.js';
import {changeSeason} from '../public/world.js';

// What the owner may change in one save, and how to take exactly that change
// back later without touching what the player did since.
const petNames=options.find(o=>o.group===6)?.list||[];
const petName=id=>petNames[id]||'#'+id;
export const petCatalog=()=>eggs.map(({pet})=>({id:pet,name:petNames[pet]||'Pet '+pet,grade:petGrades[petGrade(pet)]||'Thường'}));
export const fishCatalog=()=>species.map((s,id)=>({id,name:s[0]}));
export const nestCatalog=()=>Object.entries(items).map(([id,q])=>({id,name:q.name}));
export const tankSize=20;

const money=99999999,small=999999;
// Shown name and the largest value allowed, for every number of a save.
const fields={
 coins:['Vàng',money],gems:['Kim cương',money],xp:['EXP',money],tasksDone:['Nhiệm vụ đã xong',money],
 'farm.harvests':['Điểm vườn',scoreLimit],'farm.stars':['Sao',small],'farm.food':['Thức ăn',small],'farm.seeds':['Hạt hiếm',small],
 'farm.drops':['Giọt nước',small],'farm.nectar':['Mật dâu',small],
 'aquarium.pearls':['Ngọc cá',small],'aquarium.shells':['Vỏ ốc',small],'aquarium.rank':['Cấp bể cá (0–4)',4],
 'nest.level':['Cấp nhà Tổ Ấm (1–'+levels.length+')',levels.length],
 'guard.wins':['Số màn Vườn Hộ Vệ đã qua (0–'+levelCount+')',levelCount],'guard.seeds':['Hạt giống Vườn Hộ Vệ',small]
};
export const resources=Object.fromEntries(Object.entries(fields).map(([k,[name]])=>[k,name]));
export const limits=Object.fromEntries(Object.entries(fields).map(([k,[,max]])=>[k,max]));

function field(user,k){
 const [section,sub]=k.split('.');
 return sub?[user[section],sub]:[user,k]
}
function valuesOf(user){
 const values={};
 for(const k of Object.keys(fields)){
  const [obj,prop]=field(user,k);
  if(k==='nest.level'){if(record(obj))values[k]=nestState(obj)?.level??1}
  else if(k==='guard.wins')values[k]=guardState(obj).wins.length;
  else if(k==='farm.harvests')values[k]=gardenScore(obj);
  else if(record(obj))values[k]=obj[prop]??(k==='gems'?30:0);
  else if(k.includes('.'))values[k]=0
 }
 return values
}
// Keep starter furniture and every copy needed by the active or saved plans.
function furniture(state){
 if(!state)return [];
 const held={...packs[state.start].own};
 for(const plan of [state.plan,...state.saves.map(s=>s?.plan)].filter(Boolean)){
  for(const [id,n] of Object.entries(placed(decode(plan))))held[id]=Math.max(held[id]||0,n)
 }
 return Object.entries(state.own).map(([id,n])=>({id,n,free:Math.max(0,n-(held[id]||0))}))
}
export function detail(row){
 const user=JSON.parse(row.data),own=nestState(user.nest)?.own||{};
 return {id:row.id,rev:row.rev,updated:row.updated,blocked:!!row.blocked,hero:user.hero,
  codeUntil:row.codeUntil>Date.now()?row.codeUntil:0,resetAt:row.resetAt||0,name:shownName(user),values:valuesOf(user),
  items:(Array.isArray(user.purchases)?user.purchases:[]).filter(x=>typeof x==='string'&&/^(hand:[01]:)?\d+:\d+$/.test(x)),
  ownedPets:Array.isArray(user.farm?.hatched)?user.farm.hatched.filter(n=>Number.isInteger(n)&&n>=1&&n<=eggs.length):[],
  ownedFishList:Array.isArray(user.aquarium?.fish)?user.aquarium.fish.filter(f=>Number.isInteger(f?.id)&&!!species[f.id]&&Number.isSafeInteger(f?.key)).map(f=>({key:f.key,id:f.id,name:species[f.id][0],form:f.form||0,rare:!!f.rare,diving:user.aquarium?.dive?.key===f.key})):[],
  ownedNest:furniture(nestState(user.nest)),hasNest:!!nestState(user.nest),nestThings:Object.values(own).reduce((a,b)=>a+b,0),
  hasEgg:!!user.aquarium?.egg,hasArchive:!!user.islandArchive,
  pets:user.farm?.hatched?.length||0,fish:user.aquarium?.fish?.length||0,harvests:gardenScore(user.farm)}
}

function setValue(user,key,value,now){
 if(key.startsWith('farm.'))user.farm=gardenState(user.farm);
 if(key.startsWith('aquarium.'))user.aquarium=aquarium(user.aquarium,now);
 if(key.startsWith('guard.'))user.guard=guardState(user.guard);
 if(key==='guard.wins'){
  // Levels handed out count as won with one star. The hard round never runs ahead.
  const g=user.guard;
  g.wins=Array.from({length:value},(_,i)=>g.wins[i]||1);g.hard=g.hard.slice(0,value);
  return
 }
 const [obj,prop]=field(user,key);
 obj[prop]=value
}
function dropItem(user,k){
 const at=Array.isArray(user.purchases)?user.purchases.indexOf(k):-1;
 if(at<0)return false;
 user.purchases.splice(at,1);
 const parts=k.split(':').map(Number),list=k.startsWith('hand:')?user.handStyle:user.look;
 const [slot,item]=parts.slice(-2);
 if(Array.isArray(list)&&list[slot]===item)list[slot]=0;
 return true
}
function addItem(user,k){
 user.purchases??=[];
 if(user.purchases.includes(k))return false;
 user.purchases.push(k);return true
}
function dropPet(user,farm,id){
 const at=farm.hatched.indexOf(id);
 if(at<0)return false;
 farm.hatched.splice(at,1);
 if(farm.helper===id)farm.helper=0;
 if(farm.preferred===id)farm.preferred=farm.hatched[0]||0;
 if(farm.trip?.id===id)farm.trip=null;
 farm.homes=farm.homes.map(list=>list.filter(j=>j.id!==id));
 farm.layout=farm.layout.map(list=>list.filter(p=>p!==id));
 if(Array.isArray(user.look)&&user.look[32]===id){user.look[32]=0;user.look[51]=0}
 return true
}
function addPet(farm,id){
 if(farm.hatched.includes(id))return false;
 farm.hatched.push(id);
 if(!farm.preferred)farm.preferred=id;
 return true
}
function addFish(tank,fish){
 if(tank.fish.length+(tank.egg?1:0)>=tankSize)return false;
 tank.fish.push(fish);
 if(!tank.seen.includes(fish.id))tank.seen.push(fish.id);
 if(tank.fish.length>fishLimit(tank))tank.cap=Math.max(tank.cap||0,tank.fish.length);
 return true
}
function dropFish(tank,key){
 const at=tank.fish.findIndex(f=>f.key===key);
 // One fish always stays in the water, next to one that is out diving.
 if(at<0||tank.fish.length<=(tank.dive&&tank.dive.key!==key?2:1))return null;
 const [gone]=tank.fish.splice(at,1);
 if(tank.dive?.key===key)tank.dive=null;
 return gone
}
const addThings=(user,id,n)=>{
 const nest=user.nest;nest.own=record(nest.own)?nest.own:{};
 nest.own[id]=Math.max(0,(nestState(nest).own[id]||0)+n)
};

// Changes the save in place. Returns what was done, a note for taking it back,
// or a problem: the text to show, or nothing for a request the page never sends.
export function applyPatch(user,current,patch,now){
 const changes=[],undo={},done=()=>({changes,undo,block:undo.block?.[1]}),bad=(problem='')=>({problem});
 if(patch.restoreArchive===true){
  if(!user.islandArchive||!changeSeason(user,true,now))return bad();
  undo.full=true;changes.push('Khôi phục vườn, Pet & cá cũ')
 }
 for(const [key,value] of Object.entries(patch)){
  if(key==='restoreArchive')continue;
  if(key==='name'){
   if(!plain(value,14)||!value.trim())return bad();
   const name=value.trim();
   if(name===current.name)continue;
   undo.name={name:user.name,followName:!!user.followName,hero:user.heroNames?.[user.hero],now:name};
   user.name=name;user.followName=false;
   if(user.heroNames&&typeof user.heroNames==='object')user.heroNames[user.hero]=name;
   changes.push('Tên hiển thị '+current.name+' → '+name)
  }else if(key==='blocked'){
   if(typeof value!=='boolean')return bad();
   if(value!==current.blocked){undo.block=[current.blocked,value];changes.push(value?'Khóa tài khoản':'Mở khóa tài khoản')}
  }else if(key==='grant'||key==='revoke'){
   const giving=key==='grant';
   if(!Array.isArray(value)||value.length>(giving?30:50))return bad();
   const list=new Map(catalog().filter(item=>!giving||item.heroes.includes(user.hero)).map(item=>[item.key,item]));
   for(const k of value){
    const item=list.get(k);
    if(giving?!item:typeof k!=='string')return bad();
    if(!(giving?addItem:dropItem)(user,k))continue;
    (undo[key]??=[]).push(k);
    changes.push(giving?'Tặng '+item.name+' ('+item.group+')':'Xóa '+(item?item.name:k)+' ['+k+']')
   }
  }else if(key==='grantPets'||key==='revokePets'){
   const giving=key==='grantPets';
   if(!Array.isArray(value)||value.length>eggs.length||value.some(id=>!Number.isInteger(id)||id<1||id>eggs.length))return bad();
   const farm=gardenState(user.farm),moved=value.filter(id=>giving?addPet(farm,id):dropPet(user,farm,id));
   if(!moved.length)continue;
   user.farm=gardenState(farm);undo[key]=moved;
   for(const id of moved)changes.push((giving?'Tặng Pet ':'Xóa Pet ')+petName(id)+' (#'+id+')')
  }else if(key==='grantFish'){
   if(!Array.isArray(value)||value.length>tankSize||value.some(id=>!Number.isInteger(id)||!species[id]))return bad();
   const tank=aquarium(user.aquarium,now);
   for(const id of value){
    const fish={id,key:tank.next,mark:0,form:0,meals:0,fed:0,bond:0,rare:false};
    if(!addFish(tank,fish))return bad('Bể cá đã đầy tối đa '+tankSize+' con (tính cả trứng đang ấp).');
    tank.next++;(undo.grantFish??=[]).push(fish.key);
    changes.push('Tặng cá '+species[id][0]+' (#'+fish.key+')')
   }
   if(value.length)user.aquarium=aquarium(tank,now)
  }else if(key==='revokeFish'){
   if(!Array.isArray(value)||value.length>tankSize||value.some(k=>!Number.isSafeInteger(k)))return bad();
   const tank=aquarium(user.aquarium,now);
   for(const fk of value){
    if(!tank.fish.some(f=>f.key===fk))continue;
    const gone=dropFish(tank,fk);
    if(!gone)return bad('Cần giữ lại ít nhất 1 con cá đang hoạt động trong bể.');
    (undo.revokeFish??=[]).push(gone);
    changes.push('Xóa cá '+(species[gone.id]?.[0]||'#'+gone.id)+' (#'+gone.key+', bậc '+(gone.form||0)+(gone.rare?', hiếm':'')+')')
   }
   if(undo.revokeFish)user.aquarium=aquarium(tank,now)
  }else if(key==='grantNest'||key==='revokeNest'){
   // Furniture as [item, count]. Only a player who has moved in has a home to put it in.
   if(!Array.isArray(value)||value.length>30||!nestState(user.nest))return bad();
   const giving=key==='grantNest',inventory=new Map(furniture(nestState(user.nest)).map(v=>[v.id,v]));
   const used=new Set();
   for(const row of value){
    const [id,n]=Array.isArray(row)?row:[];
    if(typeof id!=='string'||used.has(id)||(undo[giving?'revokeNest':'grantNest']||[]).some(v=>v[0]===id))return bad();
    used.add(id);
    if(!Object.hasOwn(items,id)||!Number.isInteger(n)||n<1||n>20)return bad();
    if(giving&&(inventory.get(id)?.n||0)+n>999)return bad('Vượt số lượng đồ có thể cất trong kho.');
    if(!giving&&n>(inventory.get(id)?.free||0))return bad('Chỉ thu hồi được đồ dư trong kho, chưa dùng trong nhà và các bản lưu.');
    addThings(user,id,giving?n:-n);(undo[key]??=[]).push([id,n]);
    changes.push((giving?'Tặng ':'Thu hồi ')+items[id].name+(n>1?' × '+n:'')+' (Tổ Ấm)')
   }
  }else{
   const max=Object.hasOwn(limits,key)?limits[key]:-1;
   if(!Object.hasOwn(current.values,key)||!Number.isSafeInteger(value)||value<(key==='nest.level'?1:0)||value>max)return bad();
   if(value===current.values[key])continue;
   setValue(user,key,value,now);
   (undo.add??={})[key]=value-current.values[key];
   changes.push(resources[key].replace(/ \(.*/,'')+' '+current.values[key]+' → '+value)
  }
 }
 return done()
}

// Takes one earlier change back and leaves everything earned since in place.
export function revert(user,undo,blocked,now){
 const changes=[];
 let block;
 if(undo.name&&shownName(user)===undo.name.now){
  user.name=undo.name.name;user.followName=undo.name.followName;
  if(user.heroNames&&typeof user.heroNames==='object'&&undo.name.hero)user.heroNames[user.hero]=undo.name.hero;
  changes.push('Tên hiển thị '+undo.name.now+' → '+shownName(user))
 }
 if(undo.block&&blocked===undo.block[1]){block=undo.block[0];changes.push(block?'Khóa tài khoản':'Mở khóa tài khoản')}
 const values=valuesOf(user);
 for(const [key,n] of Object.entries(undo.add||{})){
  if(!Object.hasOwn(values,key))continue;
  const value=Math.max(key==='nest.level'?1:0,Math.min(limits[key],values[key]-n));
  if(value===values[key])continue;
  setValue(user,key,value,now);changes.push(resources[key].replace(/ \(.*/,'')+' '+values[key]+' → '+value)
 }
 const things=list=>list.length+' món';
 const taken=(undo.grant||[]).filter(k=>dropItem(user,k)),back=(undo.revoke||[]).filter(k=>addItem(user,k));
 if(taken.length)changes.push('Thu lại '+things(taken)+' trang phục');
 if(back.length)changes.push('Trả lại '+things(back)+' trang phục');
 if(undo.grantPets||undo.revokePets){
  const farm=gardenState(user.farm);
  const gone=(undo.grantPets||[]).filter(id=>dropPet(user,farm,id)),home=(undo.revokePets||[]).filter(id=>addPet(farm,id));
  if(gone.length||home.length)user.farm=gardenState(farm);
  if(gone.length)changes.push('Thu lại Pet '+gone.map(petName).join(', '));
  if(home.length)changes.push('Trả lại Pet '+home.map(petName).join(', '))
 }
 if(undo.grantFish||undo.revokeFish){
  const tank=aquarium(user.aquarium,now);
  const gone=(undo.grantFish||[]).filter(key=>dropFish(tank,key)),home=(undo.revokeFish||[]).filter(f=>!tank.fish.some(o=>o.key===f.key)&&addFish(tank,f));
  if(gone.length||home.length)user.aquarium=aquarium(tank,now);
  if(gone.length)changes.push('Thu lại '+gone.length+' cá');
  if(home.length)changes.push('Trả lại '+home.length+' cá')
 }
 if((undo.grantNest||undo.revokeNest)&&nestState(user.nest)){
  const inventory=new Map(furniture(nestState(user.nest)).map(v=>[v.id,v]));
  for(const [id,n] of undo.grantNest||[]){
   const take=Math.min(inventory.get(id)?.free||0,n);
   if(take){addThings(user,id,-take);changes.push('Thu lại '+items[id].name+' × '+take)}
  }
  for(const [id,n] of undo.revokeNest||[]){
   const give=Math.min(999-(inventory.get(id)?.n||0),n);
   if(give){addThings(user,id,give);changes.push('Trả lại '+items[id].name+' × '+give)}
  }
 }
 return {changes,block}
}
