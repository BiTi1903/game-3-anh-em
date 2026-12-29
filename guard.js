import {cols,plants,foes,bosses,worlds,modes,perWorld,levelCount,levelMode,levelName,petPowers,perks,upgradeCost,topLevel,levelPower,field as rule,combos,comboWords,charms,charmGoals,elites,sceneOf,forms,formGoals,prizesAt,free as offRoad,trek,chapters,chest} from './guard-data.js?v=2c10495ef722';
import {create,tick,place,refuse,dig,boost,collect,callPet,shelter,partners,choose,progress,flags,rating,calm,whack,pack} from './guard-rules.js?v=2c10495ef722';
import {guardState,has,slots,slotGoals,totalStars,upgrade,settle,dailyPlan,hardOpen,hasCharm,charmRoom,worn,goals,goalDone,claimGoal,formOpen,shaped,shape,loan,trekPlan,trekGifts} from './guard-progress.js?v=2c10495ef722';
import {guardPay as pay} from './guard-pay.js?v=2c10495ef722';
import {guardArt,foePicture,plantPictures,worldPicture} from './guard-art.js?v=2c10495ef722';
import {gardenMap,meadow,roads} from './guard-map.js?v=2c10495ef722';
import {lands} from './guard-scene.js?v=2c10495ef722';
import {petGrades,petSkill} from './pet-traits.js?v=2c10495ef722';
import {petData} from './guard-pets.js?v=2c10495ef722';
import {advanceTasks} from './growth.js?v=2c10495ef722';
import {gameDate} from './clock.js?v=2c10495ef722';
import {produce} from './planters.js?v=2c10495ef722';
import {preset} from './preferences.js?v=2c10495ef722';
import {money} from './format.js?v=2c10495ef722';
import {ic} from './art.js?v=2c10495ef722';

const svg=(path,box=24)=>'<svg viewBox="0 0 '+box+' '+box+'" aria-hidden="true">'+path+'</svg>';
const icons={
 plus:svg('<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 5v14M5 12h14"/>'),
 sun:svg('<path fill="#ffb21f" d="m12 0 2.6 4 4.6-1.6-.3 4.8 4.8.8-3 3.9 3 3.9-4.7.9.2 4.8-4.6-1.5L12 24l-2.6-4-4.6 1.5.2-4.8-4.7-.9 3-3.9-3-3.9L5 7.2 4.8 2.4 9.4 4z"/><circle cx="12" cy="12" r="6.6" fill="#ffe16b"/>'),
 star:svg('<path fill="currentColor" d="m12 1.5 3.2 6.9 7.5.9-5.5 5.2 1.4 7.5L12 18.3 5.4 22l1.4-7.5L1.3 9.3l7.5-.9z"/>'),
 seed:svg('<path fill="#9a6232" d="M12 23C4 23 2.5 14 7 8l5-6 5 6c4.5 6 3 15-5 15Z"/><path fill="#d49a5c" d="M11 20C6.5 19 6 13.5 8.5 10L11 7z"/>'),
 drop:svg('<path fill="#7feaf7" d="m12 1.5 3.2 6.9 7.5.9-5.5 5.2 1.4 7.5L12 18.3 5.4 22l1.4-7.5L1.3 9.3l7.5-.9z"/><path fill="#e6feff" d="M12 5v8l-6-3 4-.5z"/>'),
 shovel:svg('<g transform="rotate(40 12 12)"><path fill="#a8642f" d="M10.8 6h2.4v9h-2.4z"/><path fill="#f2a53a" d="M8 1h8v3q0 3-4 3T8 4z"/><path fill="#c3d2dc" d="M7 14h10v4q0 4-5 6-5-2-5-6z"/></g>'),
 pause:ic('pause'),
 fast:svg('<path fill="currentColor" d="m3 5 9 7-9 7zM12 5l9 7-9 7z"/>'),
 lock:svg('<path fill="currentColor" d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3h-2.5V7a1.5 1.5 0 0 0-3 0v3z"/>'),
 crown:svg('<path fill="currentColor" d="M3 19h18v2.5H3zM2 6l5.5 4L12 3l4.5 7L22 6l-1.5 11h-17z"/>'),
 cart:svg('<path fill="currentColor" d="M1 4h4l1 3h16l-2.5 9H8L4 6.5H1zM9 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4m9 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4"/>'),
 roll:svg('<path fill="currentColor" d="M11 6c-1-3 1-5 3-5l1 2c-1 0-2 1-2 3 6-1 9 3 9 8s-4 9-10 9S2 19 2 14s3-9 9-8"/>'),
 stock:svg('<path fill="currentColor" d="M8 2h8l-2 4c5 2 7 7 7 11q0 5-9 5t-9-5c0-4 2-9 7-11z"/>'),
 endless:svg('<path fill="none" stroke="currentColor" stroke-width="3" d="M12 12c-3-5-9-5-9 0s6 5 9 0 9-5 9 0-6 5-9 0Z"/>'),
 daily:svg('<path fill="currentColor" d="M3 5h4V2h3v3h4V2h3v3h4v16H3zm3 6v7h12v-7z"/>'),
 book:svg('<path fill="currentColor" d="M2 4q5-1 9 2v15q-4-3-9-2zM22 4q-5-1-9 2v15q4-3 9-2z"/>'),
 fog:svg('<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M3 7q4-3 8 0t10 0M3 13q4-3 8 0t10 0M3 19q4-3 8 0t10 0"/>'),
 keep:svg('<path fill="currentColor" d="M12 2q3 3 2 6 4-1 6 2-2 4-6 3-1 4-2 9-1-5-2-9-4 1-6-3 2-3 6-2-1-3 2-6"/>'),
 whack:svg('<path fill="currentColor" d="M3 3h13v8H3zM8 11h4v10H8z" transform="rotate(20 12 12)"/>'),
 trek:svg('<path fill="currentColor" d="M3 21V2h3l13 2-4 5 4 5-13 1v6zM17 16h4v5h-9l2-3z"/>'),
 cup:svg('<path fill="currentColor" d="M6 2h12v2h4v4q0 4-5 5-1 3-4 3v3h4v3H7v-3h4v-3q-3 0-4-3-5-1-5-5V4h4zm0 4H4v2q0 2 2 3zm12 0v5q2-1 2-3V6z"/>'),
 check:svg('<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="m4 13 5 5L20 6"/>'),
 back:svg('<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M15 4 7 12l8 8"/>')
};
// One small picture for each charm, by what the charm changes.
const charmIcons={
 sun:icons.sun,star:icons.drop,
 pet:svg('<path fill="#ffc22e" d="M12 2q7 1 7 9l2 6H3l2-6q0-8 7-9"/><path fill="#c97f12" d="M9 18h6q0 4-3 4t-3-4"/>'),
 slow:svg('<path fill="#6cb944" d="M4 22Q2 12 6 4q0 9 3 18zm5 0Q9 10 14 2q-3 10 0 20zm6 0q0-9 6-15-3 8-1 15z"/>'),
 cool:svg('<path fill="#f08a4a" d="M6 13V6q1-2 3 0V3q2-2 3 0v2q2-2 3 0v2q2-1 3 1v8q0 6-6 6t-7-5l-3-4q1-2 4 0"/>'),
 dig:svg('<path fill="#46ad55" d="M12 11Q5 10 5 6t5-3q2 1 2 3 0-2 2-3 5-1 5 3t-7 5m0 1q7 1 7 5t-5 3q-2-1-2-3 0 2-2 3-5 1-5-3t7-5"/>'),
 hp:svg('<path fill="#8a5a2c" d="M4 10q0-6 8-6t8 6z"/><path fill="#d79a52" d="M5 11h14q0 7-7 11-7-4-7-11"/>'),
 dmg:svg('<path fill="#c98d3a" d="M8 6q-6 6-5 12 1 4 9 4t9-4q1-6-5-12z"/><path fill="#8a5a2c" d="M7 2h10l-1 4H8z"/><path fill="#ffe16b" d="m12 9 1.6 3.4 3.7.4-2.700 2.500.7 3.700-3.300-1.800L8.700 19l.7-3.700-2.700-2.500 3.700-.4z"/>'),
 guard:svg('<path fill="#e2574c" d="M2 9h20v4h-6q0 7-6 7t-7-7z"/><circle cx="10" cy="13" r="3" fill="#fff"/>'),
 sky:svg('<path fill="#ff9fc6" d="M6 19q-5 0-5-4t4-4q1-6 7-6t7 6q4 0 4 4t-5 4z"/>'),
 combo:svg('<path fill="#d95fa8" d="M12 11Q5 4 2 7t10 5q12-2 10-5t-10 4M10 13l-5 9 4-1 3-7 3 7 4 1-5-9z"/>'),
 boss:svg('<circle cx="12" cy="12" r="8" fill="none" stroke="#5a78d8" stroke-width="3"/><path stroke="#5a78d8" stroke-width="3" d="M12 1v7m0 8v7M1 12h7m8 0h7"/>')
};
const roles={shot:'hit',corn:'hit',bounce:'hit',homing:'hit',lob:'hit',beam:'fire',fire:'fire',bomb:'fire',frost:'cold',sleep:'cold',gust:'cold',sun:'sun',heal:'help',wall:'help',thorn:'help'};
const starRow=(n,of=3)=>'<span class="gdStars" role="img" aria-label="'+n+' trên '+of+' sao">'+Array.from({length:of},(_,i)=>'<i class="'+(i<n?'on':'')+'">'+icons.star+'</i>').join('')+'</span>';
const petIcon=id=>'<i class="gdPet" style="background-position:'+(id-1)%7/.06+'% '+Math.floor((id-1)/7)/.06+'%"></i>';
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const landmark=i=>'<img src="art/guard-mark'+i+'.webp" alt="" width="100" height="100">';
// A round picture of a garden: its sky, its ground and the place its boss holds.
const medal=(i,on)=>'<i class="gdMedal'+(on?' on':'')+'" style="--sky0:'+lands[i].sky[0]+';--sky1:'+lands[i].sky[1]+';--land:'+lands[i].a+'">'+landmark(i)+'</i>';
let double=false,pictures;

export function openTable({root,user,save,refresh,tone,toast,onBack,direct}){
 const box=document.createElement('div');
 box.className='guard';root.replaceChildren(box);
 let state=user.guard=guardState(user.guard);
 let g=null,plan=null,frame=0,stopPlay=null,screen='home',world=Math.min(worlds.length-1,Math.floor(state.wins.length/perWorld)),picked=null,tab='plants',alive=true,hard=false,drawnWorld=-1;
 const find=q=>box.querySelector(q);
 const owned=petData(user);
 pictures??=plantPictures(160);
 let faces=[];
 pictures.then(list=>{faces=list;if(alive)paintPictures()});
 // Menus hold empty canvases. They are filled here, once, from the baked art.
 const foeCache=new Map();
 function paintPictures(){
  for(const c of box.querySelectorAll('canvas[data-land]')){
   if(c.dataset.done)continue;
   c.width=c.clientWidth*2||260;c.height=c.clientHeight*2||170;c.getContext('2d').drawImage(worldPicture(Number(c.dataset.land),c.width,c.height),0,0);c.dataset.done=1
  }
  for(const c of box.querySelectorAll('canvas[data-plant],canvas[data-foe]')){
   if(c.dataset.done)continue;
   const id=c.dataset.plant,key=c.dataset.foe;
   let art;
   if(id!==undefined)art=faces[id];
   else{
    const k=isNaN(key)?key:Number(key);
    if(!foeCache.has(k))foeCache.set(k,foePicture(k,160));
    art=foeCache.get(k)
   }
   if(!art)continue;
   c.width=c.height=160;c.getContext('2d').drawImage(art,0,0);c.dataset.done=1
  }
 }
 const plantArt=id=>'<canvas data-plant="'+id+'" aria-hidden="true"></canvas>';
 const landArt=i=>'<canvas data-land="'+i+'" aria-hidden="true"></canvas>';
 const foeArt=key=>'<canvas data-foe="'+key+'" aria-hidden="true"></canvas>';
 const head=(title,extra='')=>'<div class="gdHead"><button data-do="back" aria-label="Quay lại">'+icons.back+'</button><h2>'+title+'</h2>'+extra+'</div>';
 const wallet=()=>'<span class="gdChip" aria-label="'+money(totalStars(state))+' sao"><i class="on">'+icons.star+'</i>'+money(totalStars(state))+'</span><span class="gdChip" aria-label="'+money(state.seeds)+' hạt giống">'+icons.seed+money(state.seeds)+'</span>';
 function show(name,html){
  stopPlay?.();stopPlay=null;screen=name;
  box.dataset.screen=name;box.dataset.mode=plan?.mode||'';box.dataset.world=plan&&name!=='home'?Math.floor(plan.level/perWorld):world;
  box.innerHTML=(name==='play'?'':'<canvas class="gdLand" aria-hidden="true"></canvas>')+html;paintPictures()
 }
 // The land fills the screen behind the buttons and is painted again when they move.
 function backdrop(draw,...parts){
  const canvas=find('.gdLand');let drawn='';
  const redraw=()=>{
   const scale=Math.min(devicePixelRatio||1,2),W=Math.round(canvas.clientWidth*scale),H=Math.round(canvas.clientHeight*scale);
   const rects=parts.map(el=>({x:(box.offsetLeft+el.offsetLeft)*scale,y:(box.offsetTop+el.offsetTop)*scale,w:el.clientWidth*scale,h:el.clientHeight*scale}));
   const key=JSON.stringify([W,H,rects]);
   if(drawn===key||!W||!H)return;
   drawn=key;canvas.width=W;canvas.height=H;draw(canvas,...rects)
  };
  redraw();
  const watch=new ResizeObserver(redraw);for(const el of [canvas,...parts])watch.observe(el);
  stopPlay=()=>watch.disconnect()
 }
 const pasture=()=>backdrop((c,head)=>meadow(c,Number(box.dataset.world),(head.y+head.h)*1.5),find('.gdHead'));

 const claimable=()=>goals.filter((_,i)=>!state.goals.includes(i)&&goalDone(state,user,i)).length;
 // What winning a level gives for the first time.
 const giftAt=level=>{
  const all=prizesAt(level),first=all[0];
  return first?{name:all.map(p=>(p.charm===undefined?'':'bùa ')+p.name).join(', '),art:first.charm===undefined?plantArt(first.plant):charmIcons[charms[first.charm].key]}:null
 };
 function home(){
  plan=null;state=guardState(user.guard);
  const cleared=state.wins.length>=(world+1)*perWorld;
  if(!cleared)hard=false;
  const list=hard?state.hard:state.wins,offset=world*perWorld,can=i=>hard?hardOpen(state,i):i<=state.wins.length;
  const helper=owned.find(p=>p.id===state.pet)||owned[0];
  const node=i=>{
   const level=offset+i,n=list[level]||0,open=can(level),mode=levelMode(level),gift=!hard&&level>=state.wins.length?giftAt(level):null,next=level===list.length&&open;
   const at=(p,k)=>k+'x:'+p[i][0]*100+'%;'+k+'y:'+p[i][1]*100+'%';
   return '<button data-level="'+level+'" class="gdNode'+(mode==='boss'?' boss':'')+(n?' won':'')+(next?' next':'')+'" style="--i:'+i+';'+at(roads.wide,'--w')+';'+at(roads.tall,'--t')+'"'+(open?'':' disabled')+
    ' aria-label="Màn '+levelName(level)+(hard?' Khó':'')+(mode!=='plain'?', '+modes[mode].name:'')+(open?n?', '+n+' sao':', chưa qua':', chưa mở')+(gift?', tặng '+gift.name:'')+'"><b>'+(mode==='boss'?open?icons.crown:foeArt(world):icons[mode]?icons[mode]+'<small>'+(i+1)+'</small>':i+1)+'</b>'+(gift?'<em>'+gift.art+'</em>':'')+(n?starRow(n):'')+(next&&helper?'<u aria-hidden="true">'+petIcon(helper.id)+'</u>':'')+'</button>'
  };
  const today=state.day===gameDate(),reach=state.wins.length,ready=claimable();
  // The big button always leads to the first level that is still to win.
  const goal=hard?state.hard.length:Math.min(reach,levelCount-1),go=can(goal)&&goal<levelCount,again=!hard&&reach>=levelCount;
  let prize='',gem='';
  for(let i=reach;!hard&&i<levelCount&&!prize;i++){const gift=giftAt(i);if(gift){prize='<small>Qua '+levelName(i)+' nhận '+gift.name+'</small>';gem='<i>'+gift.art+'</i>'}}
  const shown=reach>=offset,way=(key,on,icon,name,note,badge='')=>'<button data-do="'+key+'"'+(on?'':' disabled')+'><i>'+(on?icon:icons.lock)+badge+'</i><span>'+name+'<small>'+note+'</small></span></button>';
  show('home',head('Vườn Hộ Vệ',wallet())+
   '<div role="group" class="gdWorlds" aria-label="Khu vườn">'+worlds.map((w,i)=>{
    const open=reach>=i*perWorld,sum=l=>l.slice(i*perWorld,(i+1)*perWorld).reduce((a,b)=>a+b,0),n=sum(state.wins)+sum(state.hard);
    return '<button data-world="'+i+'" class="'+(open?'':'shut')+'" aria-pressed="'+(i===world)+'" style="--part:'+n/60+'" aria-label="'+w.name+(open?', '+n+' trên 60 sao':', qua '+levelName(i*perWorld-1)+' để mở')+'">'+medal(i,open)+(open?'':icons.lock)+'<span><b>'+w.name+'</b><small>'+(open?icons.star+n+'/60':'Qua '+levelName(i*perWorld-1))+'</small></span></button>'
   }).join('')+'</div>'+
   '<div class="gdPlate"><p><b>'+worlds[world].name+'</b><span>'+(shown?worlds[world].rule:'Qua màn '+levelName(offset-1)+' để mở khu vườn này.')+'</span></p>'+
   '<div role="group" class="gdHard" aria-label="Độ khó"><button data-hard="" aria-pressed="'+!hard+'">Thường</button><button data-hard="1" aria-pressed="'+hard+'"'+(cleared?'':' disabled')+'>'+(cleared?icons.crown:icons.lock)+'Khó</button></div></div>'+
   '<section class="gdMap'+(hard?' hard':'')+(world===drawnWorld?'':' fresh')+'">'+
   Array.from({length:perWorld},(_,i)=>node(i)).join('')+'<button data-do="story" class="gdPlace'+(cleared?' on':'')+'" aria-label="Truyện: '+chapters[world].place+(cleared?', đã sáng lại':', đang tắt đèn')+'">'+landmark(world)+'<span>'+chapters[world].place+'</span></button></section>'+
   '<button class="gdGo gdPlay" data-'+(go&&!again?'level="'+goal+'"':'do="endless"')+(go||again?'':' disabled')+'><span>'+(again?'Vào Vườn vô tận':go?'Chơi màn '+levelName(goal)+(hard?' Khó':''):goal<levelCount?'Hạ trùm vườn '+(Math.floor(goal/perWorld)+1)+' để mở tiếp':'Đã qua mọi màn Khó')+prize+'</span>'+gem+'</button>'+
   '<div class="gdModes">'+way('endless',reach>=5,icons.endless,'Vô tận',reach<5?'Qua 1-5':user.guardBest?'Kỷ lục '+user.guardBest:'Trụ thật lâu')+
   way('daily',reach>=3,icons.daily,'Thử thách',reach<3?'Qua 1-3':today?'Đã nhận':'Có quà')+
   way('trek',reach>=trek.open,icons.trek,'Viễn chinh',reach<trek.open?'Qua '+levelName(trek.open-1):trip?'Chặng '+(trip.leg+1)+'/'+trek.legs:state.trek?'Xa nhất '+state.trek+'/'+trek.legs:trek.legs+' vườn liền')+
   way('album',true,icons.book,'Sổ tay','Nâng cấp')+
   way('goals',true,icons.cup,'Thành tựu',ready?ready+' quà':state.goals.length+'/'+goals.length,ready?'<em>'+ready+'</em>':'')+'</div>');
  drawnWorld=world;
  const row=find('.gdWorlds'),chosen=find('.gdWorlds [aria-pressed=true]');
  row.scrollLeft=chosen.offsetLeft-row.offsetLeft-(row.clientWidth-chosen.offsetWidth)/2;
  const area=find('.gdMap'),walked=Math.max(0,Math.min(perWorld,list.length-offset));
  backdrop((canvas,part)=>{
   const high=part.h>part.w*.8;
   gardenMap(canvas,world,high?roads.tall:roads.wide,part,walked);area.classList.toggle('tall',high)
  },area);
  // A swipe across the map turns to the garden before or after.
  let from=null;
  area.onpointerdown=e=>{from=e.isPrimary?[e.clientX,e.clientY]:null};
  area.onpointerup=e=>{
   if(!from)return;
   const dx=e.clientX-from[0],to=world-Math.sign(dx);
   if(Math.abs(dx)<60||Math.abs(e.clientY-from[1])>Math.abs(dx)*.6||!worlds[to])return;
   world=to;tone('journey');home()
  }
 }
 function goalList(){
  state=guardState(user.guard);
  const row=(g,i)=>{
   const now=Math.min(g.of,g.read(state,user)),done=now>=g.of,got=state.goals.includes(i);
   return {got,done,html:'<li'+(got?' class="got"':'')+'><b>'+g.name+'</b><span class="gdMeter"><i style="width:'+now/g.of*100+'%"></i><small>'+now+'/'+g.of+'</small></span>'+(got?'<em aria-label="Đã nhận">'+icons.check+'</em>':'<button data-claim="'+i+'"'+(done?'':' disabled')+' aria-label="Nhận quà: '+g.name+'">'+(done?'Nhận':icons.seed+'+'+pay.goalSeeds)+'</button>')+'</li>'}
  };
  const rows=goals.map(row).sort((a,b)=>a.got-b.got||b.done-a.done);
  show('goals',head('Thành tựu',wallet())+'<div class="gdGoals"><p>Mỗi thành tựu tặng '+pay.goalSeeds+' hạt giống, '+pay.goalGold+' vàng và '+pay.goal+' EXP.</p>'+(claimable()>1?'<button data-claim="all" class="gdAll">Nhận tất cả '+claimable()+' quà</button>':'')+'<ul>'+rows.map(r=>r.html).join('')+'</ul></div>');
  pasture()
 }

 // Eight places on the island, lit again one by one.
 function story(){
  const lit=Math.floor(state.wins.length/perWorld);
  show('story',head('Chuyện trên đảo','<span class="gdChip">'+lit+'/'+chapters.length+' sáng đèn</span>')+'<div class="gdStory">'+chapters.map((c,i)=>{
   const open=state.wins.length>=i*perWorld;
   return '<article class="'+(i<lit?'on':'')+'">'+landmark(i)+'<p><b>'+(open?c.place:'Chưa tới')+'</b><br>'+(i<lit?c.after:open?c.before:'Đi hết '+worlds[i-1].name+' để nghe tiếp.')+'</p></article>'
  }).join('')+'</div>');
  pasture();find('.gdStory article:not(.on)')?.scrollIntoView({block:'nearest'})
 }

 // Before a match: who comes, who plants, which pet helps.
 const usable=i=>has(state,i)&&!(plan.mode==='stock'&&plants[i].kind==='sun');
 function defaultTeam(){
  const open=plants.map((_,i)=>i).filter(usable),room=slots(state);
  const team=state.team.filter(i=>open.includes(i)).slice(0,room);
  for(const i of [8,0,2,7,1,10,3,4,12,5,6,9,11,13,14])if(team.length<room&&open.includes(i)&&!team.includes(i))team.push(i);
  return team
 }
 // Some levels lend a pet with the right skill to a player who has none.
 function lent(){
  const kind=plan.kind||(offRoad(plan.mode)?null:sceneOf(plan.level).lend);
  if(!kind||!plan.kind&&owned.some(p=>p.kind===kind))return null;
  for(let id=1;id<=49;id++){const skill=petSkill(id,1,false);if(skill?.kind===kind)return {id,name:'Pet cho mượn',kind,grade:skill.grade,power:1,lent:true}}
  return null
 }
 function prepare(next){
  plan=next;state=guardState(user.guard);
  plan.fixed=['daily','cart','roll','whack'].includes(plan.mode);if(plan.mode==='whack')plan.team=[];
  if(plan.mode==='cart')plan.team=plants.map((_,i)=>i).filter(i=>has(state,i)&&i!==8&&i!==13);
  if(plan.mode==='roll')plan.team=[2];
  if(!plan.fixed)plan.team=defaultTeam();
  plan.loan=plan.fixed||offRoad(plan.mode)||plan.hard?null:loan(state,plan.level,plan.team);
  const extra=lent();
  plan.pets=plan.kind?[extra]:[...owned,extra].filter(Boolean);
  plan.pet=plan.kind?extra:owned.find(p=>p.id===state.pet)||owned[0];
  spy=null;part='plants';
  // Nothing to choose yet, so the very first level starts at once.
  if(plan.level===0&&plan.mode==='plain'&&!plan.hard&&!state.wins.length)start();else team()
 }
 // Everything the rules need for the planned match. The challenge of the day is
 // the same for all: no upgrades, charms or shapes of one's own.
 const levels=()=>plan.ranks||state.ranks.map((n,i)=>plan.loan?.id===i?Math.max(n,plan.loan.rank):n);
 const wearing=()=>plan.mode==='daily'?[]:worn(state);
 const shapes=()=>plan.mode==='daily'?[]:shaped(state);
 function ready(){
  const {level,mode,seed,team,pet,leg,grade,carry}=plan,g=create({level,mode,seed,team,pet,leg,grade,carry,levels:levels(),hard:!!plan.hard,kit:wearing(),shapes:shapes()});
  if(plan.gift){g.picks=[plan.gift];choose(g,0);g.state='ready'}
  return g
 }
 const shapeOf=i=>forms[shapes().find(id=>forms[id].plant===i)];
 const starGoals=(lines,met)=>'<ul class="gdAims">'+lines.map((text,i)=>'<li'+(met?.[i]?' class="on"':'')+'>'+icons.star+text+'</li>').join('')+'</ul>';
 const aims=mode=>mode==='whack'?['Hết giờ mà vẫn còn củ',"Mất ít hơn "+Math.ceil(rule.whackLives*.75)+' củ','Mất không quá '+rule.lost+' củ']:['Giữ được vườn','Không dùng lượt cứu làn','Mất không quá '+rule.lost+' cây'];
 function pairs(){
  return combos.filter(c=>c.pair.every(i=>plan.team.includes(i)))
 }
 let part='plants',held=null,wanted=null,flipped=0,spy=null,trip=null;
 function team(){
  state=guardState(user.guard);held=wanted=null;
  const mode=plan.mode,land=Math.floor(plan.level/perWorld),boss=mode==='boss'?bosses[land]:null,room=slots(state),where=worlds[land],free=offRoad(mode);
  const seen=mode==='whack'?['mole']:mode==='endless'?Object.keys(foes).filter(k=>k!=='mini'):ready().pool;
  const title=mode==='trek'?'Chặng '+(plan.leg+1)+'/'+trek.legs:free?modes[mode].name:'Màn '+levelName(plan.level)+(plan.hard?' Khó':'');
  const note=boss||mode==='plain'?where.rule:modes[mode].text,kit=wearing(),places=charmRoom(state),options=['roll','daily','whack'].includes(mode)?[]:forms.map((f,i)=>i).filter(i=>i%2===0&&formOpen(state,i)&&has(state,forms[i].plant));
  // Why one would pick this mode today, next to the button that starts it.
  const why=mode==='daily'?state.day===gameDate()?'Đã nhận quà hôm nay, chơi lại để luyện':'Ai cũng cùng đội cây · Thắng nhận '+pay.dailySeeds+' hạt giống':mode==='trek'?'Đi hết '+trek.legs+' vườn nhận thêm '+pay.trekEndSeeds+' hạt giống':'';
  const parts=[['plants','Cây'],...(options.length?[['shapes','Dạng']]:[]),...(mode==='daily'?[]:[['charms','Bùa <span id="gdKitCount">'+kit.length+'/'+places+'</span>']]),['pets','Pet']];
  if(!parts.some(p=>p[0]===part))part='plants';
  const fresh=k=>foes[k]?.from===plan.level&&!free&&plan.level>0;
  spy??=boss?land:seen.find(fresh)??seen.at(-1);
  const look=(k,name)=>'<button data-spy="'+k+'"'+(typeof k==='number'?' class="boss"':'')+' aria-pressed="'+(k===spy)+'" aria-label="'+name+(fresh(k)?', mới':'')+'">'+foeArt(k)+(fresh(k)?'<em>Mới</em>':'')+'</button>';
  const plain=mode==='plain',place=boss?boss.name:plain||free?where.name:modes[mode].name;
  show('team',head(title+'<small>'+place+'</small>',mode==='daily'?'':wallet())+
   '<div role="group" class="gdFoes" aria-label="'+(mode==='whack'?'Chuột sẽ trồi lên':'Quái sẽ tới')+', chọn để xem"><div>'+(boss?look(land,boss.name):'')+seen.map(k=>look(k,foes[k].name)).join('')+'</div></div>'+
   '<div class="gdPrep"><section class="gdBrief"><div class="gdTip" id="gdTip" aria-live="polite"></div>'+
   '<div class="gdRule"><p>'+(plain||free?'':'<b>'+modes[mode].goal+'.</b> ')+note+(plan.hard?' Quái ở chế độ Khó trâu và đông hơn.':'')+'</p><span id="gdBudget"></span></div>'+(mode==='trek'?trail():'')+'</section>'+
   (mode==='whack'?'':'<section class="gdSquad"><div role="group" class="gdTabs" aria-label="Chuẩn bị" style="--k:'+parts.length+'">'+parts.map(([k,name])=>'<button data-part="'+k+'" aria-pressed="'+(part===k)+'">'+name+'</button>').join('')+'</div>'+
   '<div data-panel="plants"><div class="gdPick">'+
   (plan.fixed?plan.team:plants.map((_,i)=>i).sort((a,b)=>has(state,b)-has(state,a)||(plants[a].kind!=='sun')-(plants[b].kind!=='sun')||plants[a].after-plants[b].after)).map(i=>{
    const open=plan.fixed||has(state,i),can=plan.fixed||usable(i),p=plants[i];
    return '<button data-pick="'+i+'" data-role="'+roles[p.kind]+'" aria-pressed="'+plan.team.includes(i)+'"'+(can&&!plan.fixed?'':' disabled')+(plan.fixed?' class="fixed"':'')+' aria-label="'+(open?p.name+', '+p.role+(can?', '+p.cost+' nắng':', nghỉ ở màn này'):'Mở khi qua màn '+levelName(p.after))+'">'+
     (open?plantArt(i)+'<b>'+p.name+'</b><small>'+(can?plan.loan?.id===i?'Mượn cấp '+plan.loan.rank:p.role:'Nghỉ màn này')+'</small>'+(['cart','roll'].includes(mode)?'':'<i class="gdCost">'+icons.sun+p.cost+'</i>'):plantArt(i)+'<small>'+icons.lock+'Màn '+levelName(p.after)+'</small>')+'</button>'
   }).join('')+'</div><p class="gdNote" id="gdPairs"></p>'+(plan.fixed||room>7?'':'<p class="gdNote">Đủ '+slotGoals[room-6]+' sao để mở thêm một ô cây.</p>')+'</div>'+
   (options.length?'<div data-panel="shapes"></div>':'')+'<div data-panel="charms">'+(places?'<div class="gdCharms">'+charms.map((c,i)=>hasCharm(state,i)?'<button data-charm="'+i+'" aria-pressed="'+kit.includes(i)+'">'+charmIcons[c.key]+'<span><b>'+c.name+'</b><small>'+c.text(c.value)+'</small></span></button>':'').join('')+'</div>':'')+
   (places<3?'<p class="gdNote">Thắng '+charmGoals[places]+' màn để mở ô bùa'+(places?' tiếp theo':' đầu tiên')+'.</p>':'')+'</div>'+
   '<div data-panel="pets"><div class="gdPets">'+plan.pets.map(p=>'<button data-pet="'+p.id+'" aria-pressed="'+(p===plan.pet)+'" aria-label="'+p.name+', '+petPowers[p.kind].name+'">'+petIcon(p.id)+(p.lent?'<em>Mượn</em>':'')+'</button>').join('')+'</div>'+
   '<p class="gdNote" id="gdPetNote"></p><p class="gdNote">Khi có cặp cây hợp sức, bạn có thể dùng lượt gọi Pet để che chở cặp đó trong '+String(rule.shelter).replace('.',',')+' giây.</p></div></section>')+
   (free?'':'<section class="gdWin"><h3>Mục tiêu ba sao</h3>'+starGoals(aims(mode))+(mode==='whack'?'':'<p class="gdNote" id="gdRescue"></p>')+'</section>')+'</div>'+
   (plan.fixed?'':'<div class="gdTray"><div class="gdSay"><p id="gdSay" role="status"></p><button data-do="keep" hidden>Hủy đổi</button></div><div role="group" class="gdDeck"></div></div>')+'<button data-do="start" class="gdGo"><span>Vào vườn'+(why?'<small>'+why+'</small>':'')+'</span></button>');
  foeNote();
  const row=find('.gdFoes'),at=find('.gdFoes [aria-pressed=true]').getBoundingClientRect();
  row.scrollLeft+=at.left-row.getBoundingClientRect().left-(row.clientWidth-at.width)/2;
  backdrop((canvas,part)=>meadow(canvas,land,part.y+part.h*.5),row);
  if(options.length)shapeList();
  if(mode!=='whack'){petNote();squadNote();turn()}
 }
 // Two shapes and the plain plant side by side, free to change.
 function shapeList(){
  const on=shapes(),pick=(plant,id,name,text,now)=>'<button data-form="'+id+'" data-of="'+plant+'" aria-pressed="'+now+'"><b>'+name+'</b><small>'+text+'</small></button>';
  find('[data-panel=shapes]').innerHTML='<p class="gdNote">Đổi miễn phí trước mỗi trận.</p>'+forms.map((f,i)=>i%2||!formOpen(state,i)||!has(state,f.plant)?'':
   '<div role="group" class="gdShape" aria-label="Dạng của '+plants[f.plant].name+'">'+plantArt(f.plant)+pick(f.plant,'',plants[f.plant].name,'Dạng gốc. '+plants[f.plant].text,!on.includes(i)&&!on.includes(i+1))+[i,i+1].map(id=>pick(f.plant,id,forms[id].name,forms[id].text,on.includes(id))).join('')+'</div>').join('');
  paintPictures()
 }
 // The gardens of the trip and what is carried along.
 function trail(){
  const c=plan.carry,name=k=>perks.find(p=>p.key===k)?.name;
  return '<ol class="gdTrail" aria-label="Đường đi">'+Array.from({length:trek.legs},(_,i)=>{const w=trekPlan(plan.trip,i,plan.grade).level/perWorld;return '<li class="'+(i<plan.leg?'done':i===plan.leg?'now':'')+'"'+(i===plan.leg?' aria-current="step"':'')+' aria-label="Chặng '+(i+1)+': '+worlds[w].name+'">'+landArt(w)+'<b>'+(i+1)+'</b></li>'}).join('')+'</ol>'+
   (c?'<p class="gdNote">Mang theo: '+c.guards.filter(Boolean).length+'/5 Pet canh làn, '+c.stars+' giọt sao'+[...c.taken,plan.gift].filter(k=>name(k)&&!['bag','gift','guard'].includes(k)).map(k=>', '+name(k)).join('')+'.'+(plan.gift==='chest'?' Thắng chặng này nhận thêm '+pay.trekChest+' hạt giống.':'')+'</p>':'')
 }
 function turn(){
  for(const el of box.querySelectorAll('[data-panel]'))el.hidden=el.dataset.panel!==part;
  for(const el of box.querySelectorAll('[data-part]'))el.setAttribute('aria-pressed',el.dataset.part===part);
  paintPictures()
 }
 // On a tall phone the part that was asked for starts below the fold.
 function showPart(){
  const prep=find('.gdPrep'),at=prep.getBoundingClientRect(),panel=find('[data-panel]:not([hidden])').getBoundingClientRect();
  if(panel.bottom<=at.bottom)return;
  prep.scrollBy({top:find('.gdTabs').getBoundingClientRect().top-at.top-8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 }
 // Who a foe is and two plants that answer it. The player decides what to swap.
 function foeNote(){
  const f=foes[spy]||bosses[spy],known=plan.mode==='whack'||plan.mode==='roll'?[]:f.beat.filter(i=>plan.fixed?plan.team.includes(i):usable(i)).slice(0,2);
  find('#gdTip').innerHTML='<p><b>'+f.name+'.</b> '+f.text+'</p>'+(known.length?'<div><small>Hợp để đối phó</small>'+known.map(i=>'<span data-role="'+roles[plants[i].kind]+'">'+plantArt(i)+plants[i].name+'</span>').join('')+'</div>':'');
  for(const el of box.querySelectorAll('[data-spy]'))el.setAttribute('aria-pressed',el.dataset.spy===String(spy));
  paintPictures()
 }
 const plantLine=i=>{const p=plants[i];return '<b>'+p.name+'</b> · '+p.cost+' nắng · hồi '+String(p.cool).replace('.',',')+' giây. '+(shapeOf(i)?'<b>'+shapeOf(i).name+':</b> '+shapeOf(i).text:p.text)+(plan.loan?.id===i?' <b>Cho mượn cấp '+plan.loan.rank+' ở màn này.</b>':'')};
 function squadNote(line){
  const list=pairs();
  find('#gdPairs').innerHTML=list.length?list.map(c=>'<b>'+c.name+':</b> '+plants[c.pair[0]].name+' cạnh '+plants[c.pair[1]].name+' '+comboWords[c.key]+' '+c.value+'%.').join('<br>'):'Trồng hai cây hợp nhau cạnh nhau sẽ mạnh hơn. Xem mục Hợp sức trong Sổ tay.';
  if(!['cart','roll'].includes(plan.mode))find('#gdBudget').innerHTML=icons.sun+'<b>'+ready().sun+'</b><small>'+(plan.mode==='stock'?'tổng cộng':'lúc đầu')+'</small>';
  // A rescue costs a star. New players and wearers of the whistle are told so.
  const whistle=wearing().some(i=>charms[i].key==='guard'),rescue=find('#gdRescue');
  if(rescue){
   rescue.hidden=state.wins.length>2&&!whistle;
   rescue.textContent='Mỗi làn có một Pet cứu làn đúng một lần. Dùng lượt cứu là mất sao này'+(whistle?', kể cả khi Còi cứu hộ gọi Pet trở về.':'.')
  }
  if(plan.fixed)return;
  for(const el of box.querySelectorAll('[data-pick]'))el.setAttribute('aria-pressed',plan.team.includes(Number(el.dataset.pick)));
  const room=slots(state),swapping=held!==null,card=(id,name,more)=>'<button '+name+' data-role="'+roles[plants[id].kind]+'" aria-label="'+more+plants[id].name+', '+plants[id].cost+' nắng">'+plantArt(id)+(shapeOf(id)?mark(id):'')+'<b>'+plants[id].cost+'</b></button>';
  const cards=swapping?spares():Array.from({length:room},(_,i)=>i),deck=find('.gdDeck');
  find('#gdSay').innerHTML=swapping?'<b>'+(held<plan.team.length?'Thay '+plants[plan.team[held]].name+' · '+plants[plan.team[held]].cost+' nắng':'Thêm một cây')+'</b><span>Chạm cây bạn muốn mang.</span>':
   '<b>'+(wanted===null?'Đội hình · '+plan.team.length+'/'+room:'Đội đã đủ, chạm cây muốn thay')+'</b><span>'+(line||(plan.loan?'Cây mới '+plants[plan.loan.id].name+' được mượn cấp '+plan.loan.rank+' ở màn này để bạn thử.':'Chạm một cây để đổi.'))+'</span>';
  // The team and what can take a place in it share one tray, so nothing moves.
  deck.style.setProperty('--m',room);deck.style.setProperty('--wide',Math.max(room,cards.length));
  deck.classList.toggle('ask',wanted!==null);deck.classList.toggle('two',room>6);deck.setAttribute('aria-label',swapping?'Cây có thể thay':'Đội đang mang');
  deck.innerHTML=swapping?cards.map(id=>card(id,'data-swap="'+id+'"','')).join(''):
   cards.map(i=>i<plan.team.length?card(plan.team[i],'data-deck="'+i+'"',wanted===null?'':'Thay '):spares().length?'<button data-deck="'+i+'" class="empty" aria-label="Thêm cây">'+icons.plus+'</button>':'<i></i>').join('');
  find('[data-do=keep]').hidden=!swapping&&wanted===null;paintPictures()
 }
 const spares=()=>plants.map((_,i)=>i).filter(i=>usable(i)&&!plan.team.includes(i)).sort((a,b)=>plants[b].after-plants[a].after);
 const mark=i=>'<i class="gdMark'+(forms.indexOf(shapeOf(i))%2?' b':'')+'"></i>';
 const bring=(at,id)=>{plan.team=at<plan.team.length?plan.team.with(at,id):[...plan.team,id]};
 function choosePlant(id){
  if(plan.team.includes(id)){plan.team=plan.team.filter(i=>i!==id);held=wanted=null;return squadNote('Đã bỏ '+plants[id].name+' ra khỏi đội.')}
  if(held===null&&plan.team.length>=slots(state)){wanted=id;return squadNote(plantLine(id))}
  bring(held??plan.team.length,id);held=wanted=null;squadNote(plantLine(id))
 }
 // A card of the team opens the plants that can take its place, in the same
 // tray. The second tap of a double tap must not already pick one of them.
 function chooseSlot(i){
  if(performance.now()-flipped<300)return;
  if(wanted!==null){const id=wanted;bring(i,id);wanted=null;return squadNote(plantLine(id))}
  if(!spares().length)return squadNote('Bạn chưa có cây khác để thay. '+plantLine(plan.team[i]));
  held=i;flipped=performance.now();squadNote();find('.gdDeck button').focus({preventScroll:true})
 }
 function swapIn(id){
  if(performance.now()-flipped<300)return;
  const at=held;bring(at,id);keepTeam(plantLine(id),at)
 }
 function keepTeam(line,at=held){
  held=wanted=null;flipped=performance.now();squadNote(line);find('[data-deck="'+(at??0)+'"]')?.focus({preventScroll:true})
 }
 function petNote(){
  const p=plan.pet;
  find('#gdPetNote').innerHTML='<b>'+p.name+' · '+petPowers[p.kind].name+'.</b> '+petPowers[p.kind].text+' '+petGrades[p.grade]+', mạnh '+Math.round(p.power*100)+'%.'
 }

 function album(){
  state=guardState(user.guard);
  const lock=(n,art)=>art+'<small>'+icons.lock+'Màn '+levelName(n)+'</small>';
  const card=(id,open,art,name,more,role='')=>'<button data-card="'+id+'"'+(role?' data-role="'+role+'"':'')+' aria-pressed="'+(picked===id)+'"'+(open===true?'':' disabled')+'>'+(open===true?art+'<b>'+name+'</b>'+more:lock(open,art))+'</button>';
  const list=tab==='plants'?plants.map((p,i)=>card(i,has(state,i)||p.after,plantArt(i),p.name,'<small>Cấp '+state.ranks[i]+'</small>',roles[p.kind])).join(''):
   tab==='charms'?charms.map((c,i)=>card(i,hasCharm(state,i)||c.open-1,charmIcons[c.key],c.name,'')).join(''):
   tab==='pairs'?combos.map(c=>'<article class="gdPair"><span>'+plantArt(c.pair[0])+plantArt(c.pair[1])+'</span><p><b>'+c.name+'</b><small>'+plants[c.pair[0]].name+' cạnh '+plants[c.pair[1]].name+': '+comboWords[c.key]+' '+c.value+'%.</small></p></article>').join(''):
   [...Object.keys(foes),...bosses.keys()].map(k=>{
    const from=k==='mini'?foes.slime.from:typeof k==='number'?k*perWorld+9:foes[k].from;
    return card(k,state.wins.length>=from||from,foeArt(k),(foes[k]||bosses[k]).name,'')
   }).join('');
  const one=tab!=='pairs'&&(tab!=='charms'||hasCharm(state,picked));
  show('album',head('Sổ tay',wallet())+'<div role="group" class="gdTabs">'+[['plants','Cây'],['pairs','Hợp sức'],['charms','Bùa'],['foes','Quái']].map(([k,name])=>'<button data-tab="'+k+'" aria-pressed="'+(tab===k)+'">'+name+'</button>').join('')+'</div>'+
   '<div class="gdAlbum" data-tab="'+tab+'">'+(one?'<section class="gdDetail" aria-live="polite"></section>':'')+'<section class="gdPick">'+list+'</section></div>');
  pasture();if(one)detail()
 }
 function detail(){
  const el=find('.gdDetail'),k=picked;
  if(tab==='charms'){
   const c=charms[k];
   el.innerHTML='<i class="gdCharm">'+charmIcons[c.key]+'</i><div><h3>'+c.name+'</h3><p>'+c.text(c.value)+'</p><p class="gdNote">'+(charmRoom(state)?'Đeo bùa ở màn chọn đội, tối đa '+charmRoom(state)+' bùa.':'Thắng '+charmGoals[0]+' màn để có ô bùa đầu tiên.')+'</p></div>'
  }else if(tab==='foes'){
   const f=foes[k]||bosses[k];
   el.innerHTML=foeArt(k)+'<div><h3>'+f.name+'</h3><p>'+f.text+'</p><dl><dt>Máu</dt><dd>'+f.hp+'</dd>'+(f.armor?'<dt>Giáp</dt><dd>'+f.armor+'</dd>':'')+(f.shield?'<dt>Khiên</dt><dd>'+f.shield+'</dd>':'')+(f.speed?'<dt>Tốc độ</dt><dd>'+(f.speed>.4?'Nhanh':f.speed>.24?'Vừa':f.speed>.15?'Chậm':'Rất chậm')+'</dd>':'')+'</dl></div>'
  }else{
   const both=forms.filter(f=>f.plant===k),p=plants[k],n=state.ranks[k],price=upgradeCost[n],power=levelPower(n);
   const stat=(label,v,next)=>'<dt>'+label+'</dt><dd>'+Math.round(v*power)+(n<topLevel?'<small> → '+Math.round(v*levelPower(n+1))+'</small>':'')+(next||'')+'</dd>';
   el.innerHTML=plantArt(k)+'<div><h3>'+p.name+' <span class="gdRank">Cấp '+n+'</span></h3><p>'+p.text+(p.star?' <b>Giọt sao:</b> '+p.star:'')+'</p><dl><dt>Giá</dt><dd>'+p.cost+' nắng</dd><dt>Hồi thẻ</dt><dd>'+p.cool+' giây</dd>'+
    (p.dmg?stat(p.kind==='heal'?'Hồi máu':'Sát thương',p.dmg):'')+(p.sun&&p.kind==='sun'?stat('Nắng',p.sun):'')+(p.kind==='bomb'?'':stat('Máu',p.hp))+'</dl>'+
    (n<topLevel?'<button data-do="upgrade" class="gdGo"'+(state.seeds>=price?'':' disabled')+'>Nâng cấp '+icons.seed+money(price)+'</button>'+(state.seeds<price?'<small>Còn thiếu '+money(price-state.seeds)+' hạt giống. Qua màn để nhận thêm.</small>':''):'<small>Đã đạt cấp cao nhất.</small>')+(both.length?'<small>Hai dạng: '+both.map(f=>f.name).join(', ')+'. '+(formOpen(state,forms.indexOf(both[0]))?'Đổi miễn phí ở mục Dạng khi chọn đội.':'Thắng '+formGoals[forms.indexOf(both[0])>>1]+' màn để mở.')+'</small>':'')+'</div>'
  }
  paintPictures()
 }

 // One match on screen.
 function start(){
  if(plan.mode==='endless')plan.seed=Math.floor(Math.random()*2**31);
  trip=null;g=ready();
  // A stock level leaves the sunflower at home, the saved team keeps it.
  const kept=plan.mode==='stock'?state.team.filter(i=>!usable(i)):[];
  user.guard={...guardState(user.guard),...(plan.fixed?{}:{team:[...kept,...plan.team].slice(0,slots(state))}),...(plan.pet.lent?{}:{pet:plan.pet.id})};
  const others=owned.filter(p=>p!==plan.pet),watch=Array.from({length:5},(_,i)=>(others.length?others[i%others.length]:plan.pet).id);
  show('play','<div class="gdTop"><output class="gdSun" aria-label="Nắng">'+icons.sun+'<b></b></output>'+
   '<div class="gdBar"><i></i>'+flags(g).map(x=>'<u style="left:'+x*100+'%"></u>').join('')+'<span></span></div><button data-do="speed" aria-pressed="'+double+'" aria-label="Chơi nhanh gấp đôi">'+icons.fast+'</button><button data-do="pause" aria-label="Tạm dừng">'+icons.pause+'</button></div>'+
   '<div class="gdField"><canvas class="gdGround" aria-hidden="true"></canvas><canvas class="gdStage" tabindex="0" role="application" aria-label="Vườn năm làn tám ô. Phím mũi tên để chọn ô, Enter để trồng, số để chọn thẻ."></canvas><output class="gdAir" hidden></output><strong class="gdCry" aria-live="assertive"></strong></div>'+
   '<div class="gdHint" role="status"></div><div class="gdTools"><div class="gdCards"></div><div class="gdKit"><button data-tool="dig" aria-label="Xẻng">'+icons.shovel+'<small>Xẻng</small></button><button data-tool="star" aria-label="Giọt sao">'+icons.drop+'<small></small></button><button data-do="pet" aria-label="'+petPowers[plan.pet.kind].name+'">'+petIcon(plan.pet.id)+'<small></small><em></em></button></div></div><div class="gdCover" hidden></div>');
  const field=find('.gdField'),ground=find('.gdGround'),stage=find('.gdStage'),art=guardArt(),ctx=stage.getContext('2d'),lawn=ground.getContext('2d');
  const sunText=find('.gdSun b'),fill=find('.gdBar i'),label=find('.gdBar span'),hint=find('.gdHint'),cry=find('.gdCry'),cardBox=find('.gdCards'),cover=find('.gdCover'),airBox=find('.gdAir');
  const digTool=find('[data-tool=dig]'),starTool=find('[data-tool=star]'),petTool=find('[data-do=pet]');
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const view={time:0,dt:0,still,guards:watch,cells:null,cursor:null,ghost:null,lead:null};
  let tool=null,last=0,due=0,hintUntil=0,marks='',cardKey='',drag=null,shown='';
  const set=(el,key,v)=>{if(el[key]!==v)el[key]=v};
  function say(text,time=2.6){hint.textContent=text;hintUntil=g.time+time}
  function shout(text){cry.textContent=text;cry.classList.remove('go');void cry.offsetWidth;cry.classList.add('go')}
  const why={sun:()=>'Cần thêm '+Math.ceil(plants[g.cards[tool].id].cost-g.sun)+' nắng',cool:()=>'Thẻ đang hồi',taken:()=>'Ô này đã có cây khác',flower:()=>'Đây là hoa quý, không trồng chồng lên được',top:()=>'Cây đã đủ ba sao',stump:()=>'Dùng xẻng dọn gốc cây trước',lane:()=>'Làn này chưa mở',left:()=>'Đặt bí ở hai cột bên trái',none:()=>'Chọn một thẻ cây trước'};
  // The bed and the card that the first level asks for.
  function lead(){
   if(g.level||g.mode!=='plain'||plan.hard)return null;
   const count=k=>g.grid.filter(p=>p?.kind===k).length,slot=k=>g.cards.findIndex(c=>plants[c.id].kind===k);
   if(!count('sun'))return {slot:slot('sun'),cell:2*cols};
   if(count('shot')||g.sun<100)return null;
   const row=g.foes[0]?.row??2,cell=[1,2,3].map(c=>row*cols+c).find(c=>!g.grid[c]);
   return cell===undefined?null:{slot:slot('shot'),cell}
  }
  const paired=()=>g.grid.some(p=>p?.link);
  function guide(){
   if(g.mode==='whack')return 'Còn '+g.lives+' củ. Chạm chuột khi nó trồi lên, đừng chạm Thỏ Con';
   if(g.mode==='roll')return 'Đặt bí vào làn có quái ở hai cột bên trái';
   if(g.mode==='cart')return g.cards.length?'Kéo thẻ từ xe hàng vào vườn':'Xe hàng đang tới';
   if(g.level===0&&g.mode==='plain'){
    const suns=g.grid.filter(p=>p?.kind==='sun').length,shots=g.grid.filter(p=>p?.kind==='shot').length;
    if(!suns)return 'Chạm thẻ Hướng dương, rồi chạm một ô trống sát nhà';
    if(!shots)return g.sun>=100?'Trồng Cà rốt ở làn có quái để bắn':'Chạm mặt trời để nhận nắng ngay';
    return 'Trồng thêm Hướng dương để có nhiều nắng, thêm Cà rốt ở mỗi làn'
   }
   if(g.level===1&&!g.grid.some(p=>p?.star>1))return 'Trồng cùng loại lên một cây để cây lên sao';
   if(tool==='pet')return 'Chạm một cặp cây sáng để che chở, hoặc chạm Pet lần nữa: '+petPowers[plan.pet.kind].name;
   if(tool==='dig')return 'Chạm cây để nhổ và lấy lại nửa số nắng';
   if(tool==='star')return 'Chạm một cây để tung đòn mạnh nhất';
   if(tool!==null&&g.cards[tool])return (shapeOf(g.cards[tool].id)||plants[g.cards[tool].id]).name+': '+(shapeOf(g.cards[tool].id)||plants[g.cards[tool].id]).text;
   return g.stars?'Bạn có giọt sao. Chạm nút sao rồi chạm một cây':'Kéo thẻ cây vào vườn, hoặc chạm thẻ rồi chạm ô'
  }
  function pick(next){tool=tool===next?null:next;hintUntil=0;panel(true)}
  function cells(){
   if(tool===null)return null;
   const out=[];
   for(let i=0;i<g.grid.length;i++){
    if(tool==='pet'){if(g.grid[i]?.link)out.push([i,'pair'])}
    else if(tool==='dig'){if(g.grid[i]&&g.grid[i].kind!=='flower'||g.marks[i]===2)out.push([i,true])}
    else if(tool==='star'){if(g.grid[i]&&!['bomb','flower'].includes(g.grid[i].kind))out.push([i,'star'])}
    else{const no=refuse(g,i,tool);if(!no||no==='sun'||no==='cool')out.push([i,g.grid[i]?'star':partners(g,i,g.cards[tool].id).length?'pair':true])}
   }
   return out
  }
  function panel(force){
   const key=g.cards.map(c=>c.id+(c.big?'b':'')).join();
   if(key!==cardKey){
    cardKey=key;if(typeof tool==='number'&&!g.cards[tool])tool=null;
    cardBox.style.setProperty('--n',g.cart||g.cards.length>6?4:3);cardBox.style.setProperty('--m',Math.max(6,g.cards.length));
    cardBox.innerHTML=g.cards.map((c,i)=>'<button data-slot="'+i+'" data-role="'+roles[plants[c.id].kind]+'" class="'+(c.big?'big':'')+'" aria-label="'+(c.big?'Bí nổ':plants[c.id].name)+(g.cart?'':', '+plants[c.id].cost+' nắng')+'">'+plantArt(c.id)+(shapeOf(c.id)?mark(c.id):'')+(g.cart?'':'<b>'+icons.sun+plants[c.id].cost+'</b>')+'<em></em></button>').join('');
    paintPictures();force=true
   }
   [...cardBox.children].forEach((el,i)=>{
    const c=g.cards[i],cool=Math.ceil(c.cool/c.max*24)/24;
    if(el.cool!==cool){el.cool=cool;el.lastChild.style.transform='scaleY('+cool+')'}
    const poor=!g.cart&&g.sun<plants[c.id].cost;
    if(el.poor!==poor){el.poor=poor;el.classList.toggle('poor',poor)}
    if(force)el.setAttribute('aria-pressed',tool===i)
   });
   if(force){digTool.setAttribute('aria-pressed',tool==='dig');starTool.setAttribute('aria-pressed',tool==='star');petTool.setAttribute('aria-pressed',tool==='pet')}
   const next=lead();view.lead=next&&tool===next.slot?next.cell:null;
   [...cardBox.children].forEach((el,i)=>{const on=tool===null&&next?.slot===i;if(el.lead!==on){el.lead=on;el.classList.toggle('lead',on)}});
   set(sunText,'textContent',g.mode==='whack'?g.lives+' củ':g.cart?'Miễn phí':String(Math.floor(g.sun)));
   set(starTool.querySelector('small'),'textContent',g.stars+'/3');starTool.classList.toggle('ready',g.stars>0);
   const wait=Math.ceil(g.charge);
   set(petTool.querySelector('small'),'textContent',wait?wait+' giây':'Gọi!');petTool.classList.toggle('ready',!wait);
   const now=progress(g).toFixed(2);
   if(shown!==now){shown=now;fill.style.transform='scaleX('+now+')'}
   set(label,'textContent',g.mode==='whack'?'Còn '+Math.max(0,Math.ceil(rule.whackTime-g.time))+' giây':g.mode==='boss'?bosses[g.world].name+(g.boss&&progress(g)<rule.rage/100?' nổi giận':''):g.mode==='endless'?'Đợt '+Math.max(1,g.wave):'Đợt '+Math.max(1,g.wave)+'/'+g.waves);
   const sky=air();airBox.hidden=!sky;if(sky){set(airBox,'textContent',sky);set(airBox.dataset,'gust',g.wind?(g.wind.way||g.wind.next)>0?'left':'right':'')}
   if(g.time>=hintUntil)set(hint,'textContent',guide())
  }
  // What the garden is about to do, in a few words.
  function air(){
   if(g.tide)return g.tide.wet?'Nước dâng, rút sau '+Math.ceil(g.tide.left)+' giây':g.tide.left<8?'Nước dâng sau '+Math.ceil(g.tide.left)+' giây':'';
   if(g.vent)return g.vent<5?'Lửa phun sau '+Math.ceil(g.vent)+' giây':'';
   if(g.wind&&!g.wind.way)return g.wind.left<rule.windWarn?(g.wind.next>0?'Gió xuôi sau ':'Gió ngược sau ')+Math.ceil(g.wind.left)+' giây':'';
   if(g.wind?.way)return g.wind.way>0?'Gió xuôi · Quái nhanh hơn':'Gió ngược · Quái chậm hơn';
   return ''
  }
  // Most events sound the same every time. The rest are answered in hear().
  const notes={
   plant:'g.plant',dig:'fx:dig',star:'g.star',sun:'g.sun',boost:'g.boost',drop:'g.drop',card:'g.card',reborn:'g.reborn',shelter:'g.shield',
   flame:'g.fire',blaze:'g.blaze',spikes:'g.thorn',thorns:'g.thorn',wind:'g.wind',beam:'g.beam',meteor:'g.boom',claw:'g.wind',heal:'g.heal',sleep:'g.sleep',roll:'g.roll',
   clink:'g.clink',break:'g.break',hide:'g.shell',pop:'g.balloon',bite:'g.bite',eaten:'g.eaten',jump:'g.jump',smash:'g.stomp',mud:'g.mud',hex:'g.hex',medic:'g.medic',cure:'g.medic',dropoff:'g.kite',steal:'g.monkey',angry:'g.bear',
   wave:'g.wave',portal:'g.portal',tide:'g.tide',ebb:'g.ebb',gale:'g.gale',erupt:'g.erupt',bolt:'g.bolt',honey:'g.honey',ink:'g.ink',frost:'g.freeze',snatch:'g.snatch',oops:'g.oops',guard:'g.dash',return:'g.back',combo:'g.combo'
  };
  const struck={frost:'g.cold',corn:'g.corn',bounce:'g.grape',homing:'g.starhit',roll:'g.whack'};
  let thrown=0;
  function hear(e){
   if(e.type==='hit')tone(struck[e.shot]||'g.hit');
   else if(e.type==='boom')tone(e.small?'g.burst':'g.boom');
   else if(e.type==='down')tone(e.boss?'bossdown:'+g.world:g.mode==='whack'?'g.whack':foes[e.key]?.big?'g.bigdown':['slime','mini'].includes(e.key)?'g.slime':'g.down');
   else if(e.type==='pet')tone('pet:play',plan.pet.id,5);
   else if(e.type==='big')tone(g.mode==='boss'?'boss:'+g.world:'g.big');
   else if(e.type==='omen')tone('omen:'+g.world);
   else if(e.type==='honey'&&e.ice)tone('g.cold');
   else if(notes[e.type])tone(notes[e.type]);
   if(e.type==='big')shout(g.mode==='boss'?bosses[g.world].name+' đã tới!':'Đợt lớn đang tới!');
   else if(e.type==='guard')say('Pet đã lao ra cứu làn. Làn này không còn ai canh'+(offRoad(g.mode)?'.':', màn này mất một sao.'),4);
   else if(e.type==='drop')say('Nhận một giọt sao. Dùng cho cây bạn cần nhất.');
   else if(e.type==='omen')say(bosses[g.world].name+' đang nhắm các ô đỏ!'+(paired()&&!g.charge?' Dùng Pet che chở cặp cây.':''),rule.warn);
   else if(e.type==='combo'){const c=combos[e.combo];say(c.name+': '+comboWords[c.key]+' '+c.value+'%',4)}
   else if(e.type==='steal'){if(!g.told){g.told=true;say('Khỉ đang trộm nắng! Hạ nó để lấy lại.')}}
   else if(e.type==='angry')say('Gấu tỉnh giấc và lao tới!');
   else if(e.type==='snatch')hintUntil=0;
   else if(e.type==='oops')say('Ôi, đó là Thỏ Con! Mất một củ.');
   else if(e.type==='return')say('Pet canh làn đã quay lại.');
   else if(e.type==='reborn')say('Quả phượng đã hồi sinh')
  }
  // Seeds that just left a plant. The rules give shots rising numbers.
  function hearShots(){
   let newest=thrown;for(const b of g.shots)newest=Math.max(newest,b.id);
   if(newest>thrown){thrown=newest;tone('g.throw')}
  }
  function redraw(){
   const key=g.marks.join('');
   if(key!==marks){marks=key;art.ground(lawn,g)}
  }
  function paint(dt){
   view.time+=dt;view.dt=dt;view.cells=cells();
   redraw();art.draw(ctx,g,view)
  }
  function loop(now){
   frame=requestAnimationFrame(loop);
   // Aim for 60 pictures a second on faster screens as well.
   if(now<due-2)return;
   due=Math.max(due+1000/60,now);
   const dt=Math.min(.1,(now-last)/1000);last=now;
   // A boss that takes aim is always shown at normal speed.
   for(let left=dt*(double&&!g.omens.length?2:1);left>0&&g.state==='playing';left-=1/30)tick(g,Math.min(left,1/30));
   for(const e of g.events){art.notice(e,g,still);hear(e)}
   g.events.length=0;hearShots();
   panel();paint(dt);
   if(g.state==='choosing'){cancelAnimationFrame(frame);offer()}
   else if(g.state!=='playing'){cancelAnimationFrame(frame);finish()}
  }
  function run(){
   cover.hidden=true;for(const el of box.children)el.inert=false;
   g.state='playing';last=due=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)
  }
  // `wait` seconds are left to see what is still falling. Everything is already
  // saved by then, so leaving early loses nothing.
  function curtain(html,wait=0){
   cancelAnimationFrame(frame);drag=null;view.ghost=null;
   for(const el of box.children)if(el!==cover)el.inert=true;
   cover.hidden=false;cover.innerHTML='<div class="gdSheet">'+html+'</div>';paintPictures();
   cover.classList.toggle('late',wait>0);cover.style.setProperty('--wait',wait+'s');
   const ready=()=>cover.querySelector('button')?.focus({preventScroll:true});
   if(!wait){ready();return}
   let left=wait+.4;last=performance.now();tool=view.cursor=null;
   const outro=now=>{
    const dt=Math.min(.1,(now-last)/1000);last=now;left-=dt;paint(dt);
    if(left>0)frame=requestAnimationFrame(outro);else ready()
   };
   frame=requestAnimationFrame(outro)
  }
  function pause(){
   if(g.state!=='playing')return;
   g.state='paused';
   curtain('<div class="gdTalk"></div><h2>Tạm dừng</h2><p>'+(g.mode==='endless'?'Nghỉ ở đợt '+Math.max(1,g.wave)+'. Về bản đồ sẽ kết thúc lượt và ghi kỷ lục.':g.mode==='trek'?'Về bản đồ sẽ kết thúc chuyến Viễn chinh. Phần thưởng các chặng đã qua vẫn giữ.':'Vườn vẫn giữ nguyên khi bạn nghỉ.')+'</p><button data-do="resume" class="gdGo">Chơi tiếp</button>'+(g.mode==='trek'?'':'<button data-do="again">Chơi lại từ đầu</button>')+'<button data-do="quit">Về bản đồ</button>')
  }
  // Something new gets a word before the match: a garden or a way to
  // play. New foes are shown earlier, while the team is chosen.
  function intro(){
   if(plan.hard||!plan.level||offRoad(plan.mode)||state.wins[plan.level])return false;
   const parts=[],land=worlds[g.world],tale=plan.level===1?0:plan.level%perWorld===0?g.world:-1;
   // Level 1-1 starts at once, so the first chapter waits for 1-2.
   if(tale>=0)parts.push([petIcon(plan.pet.id),chapters[tale].place,chapters[tale].before]);
   if(plan.level%perWorld===0)parts.push(['<canvas data-land="'+g.world+'" aria-hidden="true"></canvas>','Vườn mới: '+land.name,land.rule]);
   if(!['plain','boss'].includes(g.mode)&&Array.from({length:plan.level},(_,i)=>i).every(i=>levelMode(i)!==g.mode))parts.push(['<i>'+icons[g.mode]+'</i>',modes[g.mode].name,modes[g.mode].text]);
   if(plan.level+1===rule.eliteFrom)parts.push([foeArt('nibble'),'Quái tinh anh','Đội vương miện, dẫn đầu đợt lớn: '+Object.values(elites).join(', ').toLowerCase()+'. Hạ được sẽ rơi giọt sao.']);
   if(!parts.length)return false;
   curtain('<h2>Màn '+levelName(plan.level)+'</h2>'+parts.map(([art,name,text])=>'<div class="gdNew">'+art+'<p><b>'+name+'</b><br>'+text+'</p></div>').join('')+'<button data-do="resume" class="gdGo">Sẵn sàng</button>');
   return true
  }
  function offer(){
   curtain('<h2>Qua '+g.wave+' đợt</h2><p>Chọn một phép cho cả lượt chơi.</p><div class="gdPerks">'+g.picks.map((k,i)=>{const p=perks.find(p=>p.key===k);return '<button data-perk="'+i+'"><b>'+p.name+'</b><small>'+p.text+'</small></button>'}).join('')+'</div>');
   tone('reward')
  }
  // Names the foe that broke through and what answers it.
  function blame(){
   const f=foes[g.culprit],best=f?.beat.filter(usable).slice(0,2).map(i=>plants[i].name).join(' hoặc ');
   return (f?'<b>'+f.name+'</b>':'Quái')+(g.flowerLost?' đã phá bông hoa ở làn ':' lọt qua làn ')+((g.breach??0)+1)+'.'+(f?' '+f.text:'')+(best&&!plan.fixed?' Thử '+best+'.':'')
  }
  // The day's own best: fewer plants lost, then faster. It used to stay on the device.
  function dayBest(){
   const now={day:gameDate(),lost:g.lostPlants,time:Math.round(g.time)};let old=user.guardDay;
   if(!old)try{old=JSON.parse(localStorage.getItem('guardDay'))}catch{}
   if(old?.day!==now.day)old=null;
   const better=!old||now.lost<old.lost||now.lost===old.lost&&now.time<old.time,best=better?now:old;
   if(better){user.guardDay=now;save()}
   return '<p class="gdNote">'+(better&&old?'Tốt hơn lần trước. ':'')+'Tốt nhất hôm nay: '+clock(best.time)+', mất '+best.lost+' cây. Cả nhà cùng vườn, cùng cây và cùng Pet nên so được với nhau.</p>'
  }
  function finish(){
   const gift=settle(user,g,gameDate()),won=g.state==='won';
   if(won||gift.waves>4)advanceTasks(user,{play:1});
   state=guardState(user.guard);
   // A new plant joins the team by itself while there is room.
   if(gift.plant!==null&&state.team.length<slots(state)){user.guard.team.push(gift.plant);state=guardState(user.guard)}
   save();refresh?.();
   tone(won||gift.best?'g.win':'g.lose');
   const paid=[gift.coins?'<span>+'+money(gift.coins)+' vàng</span>':'',gift.xp?'<span>+'+gift.xp+' EXP</span>':'',gift.seeds?'<span>'+icons.seed+'+'+gift.seeds+' hạt giống</span>':''].join('');
   const more=won&&Number.isInteger(plan.level)&&!offRoad(g.mode)&&plan.level+1<levelCount&&(!plan.hard||hardOpen(state,plan.level+1));
   const swap=!won&&!plan.fixed&&g.mode!=='endless'&&state.wins.length>0;
   const boss=gift.first&&g.mode==='boss'&&!plan.hard?g.world:-1,learnt=boss<0?-1:formGoals.indexOf(state.wins.length),trekking=g.mode==='trek',going=trekking&&won&&!gift.end;
   if(going)trip={...trekPlan(plan.trip,plan.leg+1,plan.grade),carry:pack(g),gifts:trekGifts(g)};
   const title=trekking?gift.end?'Hết chuyến Viễn chinh!':won?'Qua chặng '+gift.leg+'/'+trek.legs:'Dừng ở chặng '+(plan.leg+1):boss>=0?chapters[boss].place+' sáng lại rồi!':'';
   const told=trekking?won?'<p>'+(going?'Chọn một món mang sang '+worlds[trip.level/perWorld].name+'.':'Bạn đã đi qua cả '+trek.legs+' khu vườn trong một chuyến.')+'</p>':'<p>'+blame()+'</p>':
    boss>=0?'<div class="gdLit">'+landmark(boss)+starRow(rating(g))+'</div><div class="gdNew">'+petIcon(plan.pet.id)+'<p>'+chapters[boss].after+'</p></div>'+
     (learnt>=0?'<div class="gdNew">'+plantArt(forms[learnt*2].plant)+'<p><b>Dạng mới: '+forms[learnt*2].name+' và '+forms[learnt*2+1].name+'</b><br>Đổi miễn phí ở mục Dạng khi chọn đội.</p></div>':''):'';
   curtain('<h2>'+(title?title:g.mode==='endless'?gift.best?'Kỷ lục mới!':'Hết lượt':won?'Giữ vườn thành công!':g.mode==='whack'?'Chuột lấy hết củ rồi':g.flowerLost?'Mất một bông hoa quý':'Quái đã vào nhà')+'</h2>'+
    (told?told:g.mode==='endless'?'<p>Trụ được <b>'+gift.waves+' đợt</b>, hạ '+g.kills+' quái. Kỷ lục: '+(user.guardBest||0)+' đợt.</p>':
     won?(g.mode==='daily'?'<p>'+'Giữ vườn trong <b>'+clock(g.time)+'</b>, mất <b>'+g.lostPlants+' cây</b>. '+(gift.first?'Đã nhận quà hôm nay.':'Quà hôm nay đã nhận trước đó.')+'</p>'+dayBest():starRow(rating(g))+starGoals(aims(g.mode),[true,calm(g),g.lostPlants<=rule.lost])):
     '<p>'+(g.mode==='whack'?'Chuột đội nồi cần gõ hai lần. Nhìn thanh màu cam để biết con nào sắp chạy.':blame())+'</p>')+
    (gift.plant!==null?'<div class="gdNew">'+plantArt(gift.plant)+'<p><b>Cây mới: '+plants[gift.plant].name+'</b><br>'+plants[gift.plant].text+'</p></div>':'')+
    (gift.charm!==null?'<div class="gdNew"><i>'+charmIcons[charms[gift.charm].key]+'</i><p><b>Bùa mới: '+charms[gift.charm].name+'</b><br>'+charms[gift.charm].text(charms[gift.charm].value)+'</p></div>':'')+
    (gift.slot?'<p><b>Mở thêm một ô cây!</b></p>':'')+(paid?'<div class="gdPay">'+paid+'</div>':'')+
    (going?'<div class="gdPerks">'+trip.gifts.map((k,i)=>{const p=k==='chest'?{name:chest.name,text:'Thắng chặng tới nhận thêm '+pay.trekChest+' hạt giống.'}:perks.find(p=>p.key===k);return '<button data-perk="'+i+'"><b>'+p.name+'</b><small>'+p.text+'</small></button>'}).join('')+'</div>':trekking?'<button data-do="trek" class="gdGo">Đi chuyến mới</button>'+(won?'':'<button data-do="album">Nâng cấp cây</button>'):
    (more?'<button data-do="next" class="gdGo">Màn '+levelName(plan.level+1)+(plan.hard?' Khó':'')+'</button>':'')+(swap?'<button data-do="retry" class="gdGo">Đổi đội rồi thử lại</button>':'')+'<button data-do="again"'+(more||swap?'':' class="gdGo"')+'>Chơi lại</button>'+(won||g.mode==='whack'?'':'<button data-do="album">Nâng cấp cây</button>'))+'<button data-do="quit">Bản đồ</button>',won&&!still?art.ending():0)
  }
  function use(cell){
   if(g.state!=='playing'||cell<0)return;
   if(g.mode==='whack'){whack(g,cell);return}
   const p=g.grid[cell];
   if(tool===null){if(p?.kind==='flower')say('Hoa quý, máu '+Math.ceil(p.hp)+'/'+Math.round(p.max));else if(p)say(plants[p.type].name+' '+p.star+' sao, máu '+Math.ceil(p.hp)+'/'+Math.round(p.max));return}
   if(tool==='dig'){if(dig(g,cell)){tool=null;panel(true)}else say(g.marks[cell]===2?'Cần '+rule.dig+' nắng để dọn gốc cây':'Ô này chưa có cây')}
   else if(tool==='pet'){if(shelter(g,cell)){tool=null;panel(true)}else say(g.charge?'Pet đang nghỉ':'Chạm một cặp cây hợp sức đang sáng')}
   else if(tool==='star'){if(boost(g,cell)){tool=null;panel(true)}else say(!g.stars?'Hạ quái phát sáng để nhận giọt sao':'Chạm vào một cây')}
   else{
    const no=refuse(g,cell,tool);
    if(no){say(why[no]());tone('error');return}
    place(g,cell,tool);tool=null;panel(true)
   }
   hintUntil=Math.min(hintUntil,g.time)
  }
  const point=e=>{const r=stage.getBoundingClientRect();return [(e.clientX-r.left)*stage.width/r.width,(e.clientY-r.top)*stage.height/r.height]};
  stage.onpointerdown=e=>{
   if(e.button||g.state!=='playing')return;
   view.cursor=view.ghost=null;const [x,y]=point(e);
   if(tool===null||typeof tool==='number'&&g.cards[tool]?.cool>0){const sun=art.sunAt(g,x,y);if(sun){collect(g,sun);return}}
   use(art.cell(x,y))
  };
  stage.onpointermove=e=>{
   if(g.state!=='playing')return;
   // Brushing over the sun is enough, no need to hit each one.
   const [x,y]=point(e);
   if(e.buttons||e.pointerType==='mouse'){const sun=art.sunAt(g,x,y);if(sun&&(e.buttons||tool===null))collect(g,sun)}
   if(e.pointerType==='mouse'&&tool!==null){const c=art.cell(x,y);view.cursor=c<0?null:c;view.ghost=typeof tool==='number'&&g.cards[tool]?{id:g.cards[tool].id,x,y}:null}
   else if(!drag)view.cursor=view.ghost=null
  };
  stage.onpointerleave=()=>{if(!drag)view.cursor=view.ghost=null};
  const tools=find('.gdTools');
  tools.onpointerdown=e=>{
   const b=e.target.closest('button[data-slot],button[data-tool],button[data-do=pet]');
   if(!b||e.button||g.state!=='playing'||b===petTool&&(g.charge||!paired()))return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,what:b===petTool?'pet':b.dataset.slot===undefined?b.dataset.tool:Number(b.dataset.slot),moved:false};
   b.setPointerCapture(e.pointerId)
  };
  tools.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){drag.moved=true;tool=drag.what;hintUntil=0;panel(true)}
   if(!drag.moved)return;
   const [x,y]=point(e);
   view.ghost=typeof drag.what==='number'&&g.cards[drag.what]?{id:g.cards[drag.what].id,x,y}:null;
   const c=art.cell(x,y);view.cursor=c<0?null:c
  };
  tools.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   const {moved}=drag;drag=null;view.ghost=view.cursor=null;
   if(!moved)return;
   tools.dragged=performance.now();
   const cell=art.cell(...point(e));
   if(cell>=0)use(cell);else{tool=null;panel(true)}
  };
  tools.onpointercancel=()=>{drag=null;view.ghost=view.cursor=null};
  const keys=e=>{
   if(!stage.isConnected||g.state!=='playing'||e.target.closest?.('input,textarea'))return;
   const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key];
   if(step){const c=(view.cursor??cols*2+1)+step;if(c>=0&&c<g.grid.length)view.cursor=c}
   else if(e.key==='Enter'&&document.activeElement===stage&&view.cursor!==null)use(view.cursor);
   else if(/^[1-8]$/.test(e.key)&&g.cards[e.key-1])pick(e.key-1);
   else if(e.key==='p'||e.key==='P')pause();
   else return;
   e.preventDefault()
  };
  addEventListener('keydown',keys);
  const hidden=()=>{if(document.hidden)pause()};
  document.addEventListener('visibilitychange',hidden);
  function fit(){
   const scale=Math.min(devicePixelRatio||1,preset(document.body.dataset.graphics)==='speed'?1.5:2),width=field.clientWidth,height=field.clientHeight;
   if(!width||!height)return;
   for(const c of [ground,stage]){c.width=Math.round(width*scale);c.height=Math.round(height*scale)}
   art.size(stage.width,stage.height,scale,g.lanes.length);marks='';paint(0)
  }
  const watchSize=new ResizeObserver(fit);watchSize.observe(field);
  stopPlay=()=>{
   cancelAnimationFrame(frame);watchSize.disconnect();removeEventListener('keydown',keys);document.removeEventListener('visibilitychange',hidden)
  };
  // With a working pair on the lawn the first tap asks what the pet should do,
  // a second tap is the usual skill.
  function pet(){
   if(!g.charge&&tool!=='pet'&&paired()){pick('pet');return true}
   if(tool==='pet')pick(null);
   return callPet(g)
  }
  play={pause,run,pick,pet,panel,use,finish,tools,redraw:()=>paint(0)};
  panel(true);
  art.load(['art/portraits.webp',...new Set([...g.team,2].map(produce))]).then(()=>{
   if(screen!=='play'||!stage.isConnected)return;
   marks='';paint(0);if(g.state==='ready'&&!intro())run()
  })
 }
 let play=null;
 function leave(){
  // Leaving an endless run still counts the waves that were held.
  if(g?.mode==='endless'&&g.state==='paused'&&g.wave>1){g.state='lost';play.finish();return}
  g=null;home()
 }
 const nextPlan=level=>({level,mode:levelMode(level),hard});
 function back(){
  if(screen==='play'){
   if(g.state==='playing')play.pause();
   else if(g.state==='choosing')return;
   else leave()
  }else if(screen==='home')onBack();
  else if(screen==='album'&&plan)team();
  else if(screen==='team'&&(held??wanted)!==null)keepTeam();
  else home()
 }
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.level!==undefined){tone('tab',Number(d.level)%5);prepare(nextPlan(Number(d.level)));return}
  if(d.world!==undefined){world=Number(d.world);tone('journey');home();return}
  if(d.hard!==undefined){hard=!!d.hard;if(hard&&hardOpen(state,state.hard.length))world=Math.min(worlds.length-1,Math.floor(state.hard.length/perWorld));tone('tab',hard?4:0);home();return}
  if(d.claim!==undefined){
   const got=(d.claim==='all'?goals.map((_,i)=>i):[Number(d.claim)]).filter(i=>claimGoal(user,i)).length;
   if(!got)return;
   tone('reward');save();refresh?.();goalList();
   if(got>1)toast('Đã nhận '+got+' quà: '+got*pay.goalSeeds+' hạt giống, '+money(got*pay.goalGold)+' vàng và '+got*pay.goal+' EXP.');
   return
  }
  if(d.part){part=d.part;tone('tab',1);turn();showPart();return}
  if(d.spy!==undefined){spy=/^\d$/.test(d.spy)?Number(d.spy):d.spy;tone('seed',1);foeNote();return}
  if(d.deck!==undefined){tone('seed',2);chooseSlot(Number(d.deck));return}
  if(d.swap!==undefined){tone('seed',3);swapIn(Number(d.swap));return}
  if(d.tab){tab=d.tab;picked=tab==='plants'?8:tab==='charms'?0:'nibble';tone('tab',1);album();return}
  if(d.card!==undefined){
   picked=tab!=='foes'||/^\d$/.test(d.card)?Number(d.card):d.card;
   for(const el of box.querySelectorAll('[data-card]'))el.setAttribute('aria-pressed',el===b);
   tone('seed',1);detail();return
  }
  if(d.pick!==undefined){
   const id=Number(d.pick);
   tone('seed',plan.team.includes(id)?0:3);choosePlant(id);return
  }
  if(d.form!==undefined){
   if(!shape(user,Number(d.of),d.form===''?null:Number(d.form)))return;
   state=guardState(user.guard);save();tone('improve');shapeList();squadNote();return
  }
  if(d.charm!==undefined){
   const id=Number(d.charm),kit=worn(state),on=kit.includes(id);
   if(!on&&kit.length>=charmRoom(state)){toast('Tháo một bùa ra trước nhé.');return}
   user.guard={...guardState(user.guard),kit:on?kit.filter(i=>i!==id):[...kit,id]};state=guardState(user.guard);save();
   tone('seed',on?0:3);b.setAttribute('aria-pressed',!on);find('#gdKitCount').textContent=worn(state).length+'/'+charmRoom(state);squadNote();return
  }
  if(d.pet){
   plan.pet=plan.pets.find(p=>p.id===Number(d.pet));if(!plan.pet.lent)user.guard={...guardState(user.guard),pet:plan.pet.id};
   for(const el of box.querySelectorAll('[data-pet]'))el.setAttribute('aria-pressed',el===b);
   tone('pet:play',plan.pet.id,5);petNote();return
  }
  if(d.perk!==undefined&&g.mode==='trek'){tone('unlock');trip.gift=trip.gifts[d.perk];g=null;prepare(trip);return}
  if(d.perk!==undefined){tone('unlock');choose(g,Number(d.perk));play.run();return}
  if(d.slot!==undefined||d.tool){
   if(performance.now()-(play.tools.dragged||0)<350)return;
   tone('seed',2);play.pick(d.slot===undefined?d.tool:Number(d.slot));return
  }
  switch(d.do){
   case 'back':tone('back');back();break;
   case 'keep':tone('back');keepTeam();break;
   case 'endless':tone('modes');prepare({level:0,mode:'endless'});break;
   case 'daily':tone('modes');prepare(dailyPlan(gameDate()));break;
   case 'trek':tone('modes');g=null;prepare(trip||trekPlan(Math.floor(Math.random()*2**30),0,Math.floor(state.wins.length/perWorld)));break;
   case 'story':tone('guide');story();break;
   case 'album':tone('guide');picked=8;tab='plants';if(screen!=='team')plan=null;album();break;
   case 'goals':tone('guide');goalList();break;
   case 'upgrade':
    if(upgrade(user,picked)){tone('improve');save();state=guardState(user.guard);album()}
    break;
   case 'start':
    if(plan.mode!=='whack'&&!plan.team.some(i=>plants[i].dmg&&plants[i].kind!=='heal')&&plan.mode!=='roll'){toast('Chọn ít nhất một cây biết đánh.');break}
    tone('ready');start();break;
   case 'pause':play.pause();break;
   case 'resume':tone('resume');play.run();break;
   case 'again':tone('ready');start();break;
   case 'retry':tone('modes');spy=foes[g.culprit]?g.culprit:null;part='plants';g=null;team();break;
   case 'next':tone('nextMaze');world=Math.floor((plan.level+1)/perWorld);prepare(nextPlan(plan.level+1));break;
   case 'quit':tone('leave');leave();break;
   case 'speed':double=!double;b.setAttribute('aria-pressed',double);tone('tab',double?4:0);break;
   case 'pet':
    if(performance.now()-(play.tools.dragged||0)<350)break;
    if(play.pet())play.panel();
    else tone('error')
  }
 };
 box.oncontextmenu=e=>e.preventDefault();
 home();
 // The gate in the lobby leads to the level that is still to win.
 if(direct&&state.wins.length<levelCount)prepare(nextPlan(state.wins.length));
 return {back,stop(){alive=false;stopPlay?.();cancelAnimationFrame(frame);box.remove()}}
}
