import {knownFriends,rememberFriend} from './known-friends.js?v=df760cc5ab3e';
import {gameDate} from './clock.js?v=df760cc5ab3e';
import {photoURL,releasePhoto} from './photo-export.js?v=df760cc5ab3e';
import {petNames} from './pet-names.js?v=df760cc5ab3e';
import {items,levels,jobs,nestPay,openings} from './nest-data.js?v=df760cc5ab3e';
import {nestState,packs,encode,decode,addItem,lotOf,placed,tally,hasSkin,shineCost,edge,groundAt,isDoor,wallHigh,storey,sidesOf} from './nest-rules.js?v=df760cc5ab3e';
import {jobOfDay,jobRoom,judge,inRoom,lent,levelOf,limitOf,isVip,jobReady,newJobs,payOf,keepDraft,findDraft,forgetDraft,adoptDrafts} from './nest-orders.js?v=df760cc5ab3e';
import {ranks,rankOpen} from './nest-vip.js?v=df760cc5ab3e';
import {ladder,ladders,openNow,mayBuy,isPrize,placeOf} from './nest-ladder.js?v=df760cc5ab3e';
import {ridersOf,spotOf,carry,settle,hang,onCeiling,trouble,openSpot,openTop,openWall,span,canCarry,layFloor,layRoom,wallRun,layWall,wipe,upstairsFalls,sweep,headOf,reach} from './nest-hands.js?v=df760cc5ab3e';
import * as view from './nest-view.js?v=df760cc5ab3e';
import {effectsOf,demoOf,soundOf} from './nest-acts.js?v=df760cc5ab3e';
import {spells,plays,canCast,isSpecial,gleams} from './nest-spells.js?v=df760cc5ab3e';
import {kindOf,lacks,canPay,units} from './nest-price.js?v=df760cc5ab3e';
import {site} from './site.js?v=df760cc5ab3e';
import {nestScene} from './nest-scene.js?v=df760cc5ab3e';
import {outings,outingHTML} from './nest-outing.js?v=df760cc5ab3e';
import {canRide,canAct,rides} from './nest-play.js?v=df760cc5ab3e';
import {openSky,partOf} from './nest-weather.js?v=df760cc5ab3e';
import {corners,finds,foundToday,pickUp,stageOf} from './nest-finds.js?v=df760cc5ab3e';
import {neighbourhood} from './nest-neighbours.js?v=df760cc5ab3e';
import {guide as guideOf,guideHTML} from './nest-guide.js?v=df760cc5ab3e';
import {cover,painted,sips} from './nest-loading.js?v=df760cc5ab3e';
// Tổ Ấm: a home to build, furnish and walk through. This file joins the finger,
// the plan and the picture; the rules live in nest-rules.js, the words in nest-view.js.
const {icon,money}=view;
const modes=[['walk','walk','Dạo chơi'],['deco','sofa','Trang trí'],['build','hammer','Xây nhà'],['paint','brush','Sơn sửa'],['jobs','mail','Đơn khách']];
const tools=[['room','Phòng'],['wall','Tường'],['door','Cửa'],['tile','Nền'],['erase','Xóa'],['roof','Mái'],['ground','Đất']];
// The collection a player was looking at when they left for another island.
let comeBack='';
export function openTable({root,user,save,name,profile,tone,toast,esc,onBack,offline,visit,door}){
 const box=document.createElement('div');box.className='nest';root.replaceChildren(box);
 const find=q=>box.querySelector(q),wide=()=>box.clientWidth>box.clientHeight;
 let state=nestState(user.nest),scene=null,home=null,level=1,ctx={kind:'mine'},mode='walk',alive=true;
 let held=null,ghost=false,wasAt=null,panel='',knob='s',tab='kho',tool='room',skin={w:'w0',f:'f0',o:'o1'},laid='f0',score=null,hush=0,want='';
 let known=null,told=0,coin='coin',unsaved=false,open=false,ask='',query='',sieve='',recent=[],tabs=[],drags=0,asked=0,cams=0,closeUp=null,marked='',mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
 // How much one touch of paper or floor changes, and what was touched last.
 const scope={w:'room',f:'room'},touched={w:null,f:null},paints=()=>tab==='f'?'f':'w';
 let outing=null,guide=null,trial=null,demo=null,past=[],ahead=[],last='',sheetName='',photoUrl='',shooting=false,guests=null;
 const drafts={};
 adoptDrafts(user,{id:profile??name,name},save);
 const mine=()=>ctx.kind==='mine',free=()=>ctx.kind==='job',room=()=>free()?limitOf(ctx.job):lotOf(level).room,vip=()=>free()&&isVip(ctx.i);
 const seen=()=>({state,placed:placed(home),free:free(),coins:user.coins,gems:user.gems||0,user});
 // Placing freely: no grid, no walls that pull, pieces on top of each other.
 const loose=()=>state.look.loose===true,isShelf=k=>['ngoc','canh'].includes(k);
 const usable=key=>free()||hasSkin(state,key),kit=()=>free()?tools.slice(0,5):tools;
 // What a new room is laid with. A floor that is only being looked at never counts.
 const floorKey=()=>usable(laid)?laid:'f0';

 // ---- Saving, undo and score ----------------------------------------------
 function keep(now){
  if(!state||!mine()&&!vip())return;
  // Every finished change is on this device before the next one. Only the server
  // waits, until the hands rest.
  if(vip())keepDraft(user,ctx.i,JSON.parse(last));
  else{state.plan=JSON.parse(last);user.nest=state}
  const ok=save(now?undefined:900)!==false;
  unsaved=!ok;stamp()
 }
 // A warning goes away once the server or this device has the change after all.
 const recheck=()=>{if(unsaved){unsaved=save()===false;stamp()}};
 window.addEventListener('progresskept',recheck);
 // How the player likes to see things is theirs in every home.
 const remember=()=>{user.nest=state;save(900)};
 let stamped=0;
 function stamp(){
  const el=find('.nsSaved');if(!el)return;
  clearTimeout(stamped);el.classList.toggle('bad',unsaved);el.innerHTML=unsaved?'Chưa lưu được':icon('check')+'Đã lưu';el.hidden=mode==='walk'&&!unsaved;
  if(!unsaved)stamped=setTimeout(()=>{el.hidden=true},1600)
 }
 const picture=()=>JSON.stringify(encode(home));
 // Call this once a change is complete.
 function done(){
  untry();
  const now=picture();
  if(now!==last){past.push(last);if(past.length>80)past.shift();ahead=[];last=now;keep()}
  count();bar();if(mode==='build')drawer()
 }
 function jump(from,to){
  if(!from.length)return;
  drop();const was=mine()&&placed(home);to.push(last);last=from.pop();adopt(JSON.parse(last));keep();tone('undo');count();bar();drawer();
  // Taking back a purchase moves the piece, not the gold.
  if(!was)return;
  const now=placed(home),id=Object.keys(was).find(id=>was[id]>(now[id]||0));if(id)toast('Đã cất '+items[id].name.toLowerCase()+' vào kho. Bạn vẫn sở hữu món này.')
 }
 function adopt(plan){outing?.cut();trial=null;home=decode(plan,mine()?{level,own:state.own,paid:state.skins}:{level});scene.load(home,level)}
 // A piece that is only being tried on adds nothing: every score on the page and
 // the price of the next level come from here.
 const settled=()=>ghost&&held?{...home,items:home.items.filter(it=>it!==held)}:home;
 function count(){score=mine()?tally(settled(),level,state):null;if(mine())news()}
 const gain=()=>ghost&&score?tally(home,level,state).total-score.total:0;
 // What the piece in hand does for the home and in it.
 const effects=()=>effectsOf(held,{now:score,then:tally(home,level,state),moves:scene.moves(held)});
 // Say it once when a goal is met and a rare piece can be had.
 function news(){
  const open=openNow(state,user),fresh=known&&open.find(id=>!known.includes(id));known=open;
  if(fresh)setTimeout(()=>{if(!alive||!mine())return;tone('unlock');toast('Kho báu vừa mở: '+items[fresh].name+'!');dock();if(tab==='bau')drawer()},900)
 }
 const rareNow=()=>mine()&&known?.some(id=>isPrize(id)||canPay(items[id],user));
 function spend(price){
  if(user.coins<price){tone('error');toast('Còn thiếu '+money(price-user.coins)+' vàng. Đơn của khách trả nhiều vàng lắm!');return false}
  user.coins-=price;return true
 }
 // Pay for a piece or a finish, in gold or in diamonds.
 function pay(q){
  if(!q.gems)return spend(q.price);
  if(lacks(q,user)){tone('error');toast('Còn thiếu '+money(lacks(q,user))+' kim cương. Làm nhiệm vụ hằng ngày để có thêm.');return false}
  user.gems-=q.gems;return true
 }

 // ---- Frame ------------------------------------------------------------------
 function frame(){
  box.innerHTML='<canvas class="nsView" tabindex="0" role="application" aria-label="Ngôi nhà. Kéo để xoay góc nhìn, phím mũi tên để đi hoặc dời món đồ."></canvas>'+
   '<header class="nsHead"></header><div class="nsSide" role="group" aria-label="Góc nhìn"></div><div class="nsBack" role="group" aria-label="Hoàn tác"></div><div class="nsTalk"></div>'+
   '<span class="nsSaved" aria-hidden="true" hidden></span><p class="nsHint" role="status" hidden></p><button class="nsVisitor" data-do="gift" hidden></button>'+outingHTML+
   '<section class="nsDrawer" hidden></section><nav class="nsDock" aria-label="Việc trong nhà"></nav><div class="nsShoot" hidden></div><div class="nsVeil" hidden><section class="nsSheet" role="dialog" aria-modal="true" aria-label="Tổ Ấm"></section></div>'+guideHTML;
  scene=nestScene(find('.nsView'),{onCamera:follow,onPlay:played,onSky:skied,behind:true});
  outing=outings({box,scene,home:()=>home,free:()=>mode==='walk'&&!shooting&&!sheetName,tone,toast,parked,started:()=>visitor(),cross:crossTo,sight:walkView,cast:castOn});
  scene.shines(id=>free()?0:ctx.kind==='guest'?ctx.shine?.[id]||0:state.shine[id]||0);
  guide=guideOf({box,face:view.petFace(1),icon,who:profile??name,look:doing,open:goTo,spot:pointAt,finish:taught,refit:layout,tone});
  hands(find('.nsView'));
  // scripts/check-nest.mjs asks the picture where a spot of the home is.
  Object.assign(find('.nsView'),{pointOf:scene.screen,yawOf:()=>scene.goal.yaw})
 }
 // Fill a part of the page and keep the player's place in it: what the keyboard
 // was on, and how far every row had been moved. `spots` remembers the rows of
 // panels that are closed, too.
 const spots=new Map(),nameOf=el=>{const q=Object.entries(el.dataset)[0];return q?'[data-'+q[0]+'="'+q[1]+'"]':''};
 function fill(el,html){
  if(el.said===html)return;
  const at=document.activeElement,inside=el!==at&&el.contains(at),key=inside&&nameOf(at);
  for(const r of el.querySelectorAll('[data-row]'))spots.set(r.dataset.row,[r.scrollLeft,r.scrollTop]);
  el.innerHTML=html;el.said=html;
  for(const r of el.querySelectorAll('[data-row]')){const p=spots.get(r.dataset.row);if(p){r.scrollLeft=p[0];r.scrollTop=p[1]}}
  if(!inside)return;
  for(const q of [key,'[data-tool=done]','[aria-pressed=true]','button:enabled']){const to=q&&el.querySelector(q);to?.focus({preventScroll:true});if(to&&document.activeElement===to)return}
  find('.nsDock [aria-pressed=true]')?.focus({preventScroll:true})
 }
 // Move each row just far enough to show what is chosen.
 function reveal(){
  // A choice just made in a list stays in sight when the price opens below it.
  const card=find('.nsList [data-skin][aria-pressed=true]'),mark=card?mode+card.dataset.skin:'';
  if(mark&&mark!==marked){const l=card.closest('.nsList'),a=card.getBoundingClientRect(),b=l.getBoundingClientRect();if(a.bottom>b.bottom-6)l.scrollTop+=Math.min(a.bottom-b.bottom+6,a.top-b.top-6);else if(a.top<b.top)l.scrollTop-=b.top-a.top+6}
  marked=mark;
  for(const r of box.querySelectorAll('.nsDrawer :is(.nsTabs,.nsScope,.nsDots)')){
   const on=r.querySelector('[aria-pressed=true]');if(!on||r.scrollWidth<=r.clientWidth)continue;
   const a=on.getBoundingClientRect(),b=r.getBoundingClientRect(),edge=Math.min(24,b.width/6);
   if(a.left<b.left+edge)r.scrollLeft-=b.left+edge-a.left;else if(a.right>b.right-edge)r.scrollLeft+=a.right-b.right+edge
  }
 }
 function bar(){
  const head=find('.nsHead');if(!head)return;
  const back='<button data-do="back" aria-label="Quay lại">'+icon('back')+'</button>',purse=view.purse(user),more='<button data-do="extras" aria-label="Thêm">'+icon('more')+'</button>';
  if(free()){
   const mark=judge(ctx.job,home),lack=!mark.done&&view.lackOf(mark);
   fill(head,back+'<button class="nsHome" data-do="brief"><b>'+ctx.job.name+'</b><small>'+(mark.done?view.starRow(mark.stars)+(mark.stars<3?'Thêm sao':''):'Xem lời khách')+'</small></button>'+(lack?'<button class="nsLack" data-do="lack"><b>'+lack.text+'</b><small>'+lack.more+'</small></button>':'<button class="go" data-do="deliver">Giao phòng</button>')+view.needRow(ctx.job,mark))
  }else if(ctx.kind==='guest')fill(head,back+'<div class="nsHome"><b>Nhà '+esc(ctx.name)+'</b><small>'+levels[level-1].name+' · '+icon('heart')+money(ctx.score)+'</small></div>'+more);
  else{
   const next=levels[level],ready=next&&score.total>=next.need&&user.coins>=next.cost;
   fill(head,back+'<button class="nsHome'+(ready?' ready':'')+'" data-do="grow" aria-label="Nhà cấp '+level+', '+score.total+' điểm ấm cúng. Xem nâng cấp"><b>'+levels[level-1].name+'</b><small>'+icon('heart')+money(score.total)+(next?'/'+money(next.need):'')+(ready?' · Lên cấp!':'')+'</small></button>'+purse+more)
  }
  const edit=mode!=='walk'&&ctx.kind!=='guest';
  fill(find('.nsBack'),edit?'<button data-do="undo" aria-label="Hoàn tác" title="Hoàn tác · Ctrl + Z"'+(past.length?'':' disabled')+'>'+icon('undo')+'</button><button data-do="redo" aria-label="Làm lại" title="Làm lại · Ctrl + Y"'+(ahead.length?'':' disabled')+'>'+icon('redo')+'</button>':'');
  side()
 }
 function side(){
  const lot=lotOf(level),v=scene.view,edit=mode!=='walk',names={cut:['wallcut','Cắt tường'],full:['wallfull','Đủ tường'],low:['walllow','Tường thấp']},b=(k,text,face,more='')=>'<button data-do="'+k+'" aria-label="'+text+'" title="'+text+'"'+more+'>'+face+'</button>';
  // With a piece in hand only two ways to look stay out. The rest folds away.
  const turns=edit?b('swing','Xoay góc nhìn',icon('swing'))+b('top','Nhìn từ trên xuống',icon('top'),' aria-pressed="'+(scene.goal.pitch>1.4)+'"'):'',
   rest=(lot.floors>1&&(!free()||ctx.job.build)?b('floor','Đang ở tầng '+(v.f+1)+'. Đổi tầng','<b>T'+(v.f+1)+'</b>'):'')+b('walls',names[v.walls][1]+'. Đổi cách xem tường',icon(names[v.walls][0]))+(free()&&!vip()?'':b('out','Xem mái nhà',icon('roof'),' aria-pressed="'+v.out+'"'))+
    (edit?'':b('cam',camera()==='back'?'Camera tự xoay theo hướng đi. Về góc tổng quát':'Camera góc tổng quát. Cho tự xoay theo hướng đi',icon('chase'),' aria-pressed="'+(camera()==='back')+'"')+(user.farm?.hatched?.length?b('pets',state.look.pets?'Pet đang đi theo. Cho pet nghỉ':'Pet đang nghỉ. Gọi pet đi theo',icon('paw'),' aria-pressed="'+state.look.pets+'"'):''));
  fill(find('.nsSide'),held?turns+b('views',open?'Thu gọn góc nhìn':'Thêm góc nhìn',icon('eye'),' aria-expanded="'+open+'"')+(open?rest:''):rest+turns)
 }
 function dock(){
  const list=ctx.kind==='guest'?[]:free()?modes.slice(1,4).filter(m=>m[0]!=='build'||ctx.job.build):modes,fresh=mine()&&newJobs(state).length>0;
  fill(find('.nsDock'),list.map(([k,i,t])=>'<button data-mode="'+k+'" aria-pressed="'+(k===mode)+'">'+icon(i)+'<span>'+t+'</span>'+(k==='jobs'&&fresh||k==='deco'&&rareNow()?'<em></em>':'')+'</button>').join(''));
  find('.nsDock').hidden=!list.length
 }
 function hint(key){
  // The panel of the builder explains its own tools, so nothing is said twice.
  const el=find('.nsHint'),text=mode==='build'?'':key==='inside'?'Kéo '+items[held.id].name.toLowerCase()+' vào trong phòng nhé. Đồ ngoài sân chưa được tính.':view.hintOf(key,mouse);clearTimeout(hush);
  el.hidden=!text;el.textContent=text;el.dataset.stay=key==='inside'?'1':'';if(text)hush=setTimeout(()=>{el.hidden=true},5200)
 }
 // ---- Lessons --------------------------------------------------------------------
 // nest-guide.js leads the player by the hand. It asks what they are doing and
 // has the right part of the home opened.
 const doing=()=>({mode,sheet:sheetName,held:!!held,ghost,drags,asked,cams,mouse,trial:!!trial,placed:home.items.length,changes:past.length,using:!!scene.hero?.rest||!!outing.on(),lack:free()&&!judge(ctx.job,home).done,talk:!!find('.nsTalk button'),
  // The cheapest thing in the open list that stands on the floor: it is easy to move and to keep.
  card:mode==='deco'&&!held&&[...box.querySelectorAll('.nsCards [data-item]')].filter(e=>items[e.dataset.item].kind==='f'&&!items[e.dataset.item].gems&&items[e.dataset.item].level<=level&&!stockOf(e.dataset.item)).map(e=>e.dataset.item).sort((a,b)=>items[a].price-items[b].price).map(id=>'[data-item="'+id+'"]')[0]||'.nsDrawer',
  x:scene.hero?.x||0,z:scene.hero?.z||0,yaw:scene.goal.yaw,pitch:scene.goal.pitch,dist:scene.goal.dist});
 const stockOf=id=>(state.own[id]||0)-(placed(home)[id]||0);
 function goTo(place){
  if(!place)return;
  if(place!=='orders'||sheetName!=='orders')shut();
  if(place==='room')return;
  if(place==='orders'){drop();if(!sheetName)openSheet('orders');return}
  const to=['shelf','shop'].includes(place)?'deco':place;if(place!=='deco')drop();
  if(mode!==to)setMode(to);
  if(place==='shop'||place==='shelf'&&tab==='bau'){openTab('khach');spots.delete('deco:khach');drawer()}
 }
 // Where the hand of a lesson points: a free spot to walk to, something to sit
 // on, to light or to lift, or the piece in hand. `anew` looks for another one.
 let mark=null;
 function pointAt(what,anew){
  if(held)return scene.screen(held.x,held.f*storey+held.y+.3,held.z);
  const h=scene.hero,f=scene.view.f;if(what==='drag'||!h&&what!=='lift')return null;
  const view3=find('.nsView').getBoundingClientRect(),panel=find('.nsDrawer'),side3=!panel.hidden&&panel.getBoundingClientRect(),beside=side3&&side3.left>view3.left+view3.width*.4,wall={x:beside?side3.left:Infinity,y:side3&&!beside?side3.top:Infinity},clear=(x,y,z,it)=>{const p=scene.screen(x,y,z),q=scene.itemAt(p.x,p.y,o=>items[o.id].kind!=='r');return p.front&&p.x>view3.left+60&&p.x<Math.min(view3.right,wall.x)-60&&p.y>view3.top+110&&p.y<Math.min(view3.bottom-190,wall.y-20)&&(it?q===it:!q)};
  if(anew){
   mark=null;const near=[];
   if(what==='walk')for(const far of [2,1.4,3])for(let k=0;k<8;k++){const a=scene.goal.yaw+k*2.4,q=scene.ways().reach(f,h.x+Math.sin(a)*far,h.z+Math.cos(a)*far);if(q&&Math.hypot(q.x-h.x,q.z-h.z)>1.1)near.push({x:q.x,y:f*storey,z:q.z})}
   else if(what==='lift')for(const it of home.items.filter(o=>o.f===f&&items[o.id].kind==='f').sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)))near.push({it,x:it.x,y:f*storey+it.y+items[it.id].h*.6*it.s/100,z:it.z});
   else for(const it of home.items.filter(o=>o.f===f&&(items[o.id].seat||items[o.id].lie||items[o.id].lamp)).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z)))near.push({it,x:it.x,y:f*storey+it.y+(items[it.id].seat||items[it.id].h*.8)*it.s/100,z:it.z});
   mark=near.find(q=>clear(q.x,q.y,q.z,q.it))||null
  }
  return mark&&scene.screen(mark.x,mark.y,mark.z)
 }
 // Work and lessons get a clear day, unless the player has chosen the sky.
 const easy=()=>{scene.calm(mode!=='walk'||guide.on==='home');skyline()};
 const teach=chapter=>{if(!state.guide.includes(chapter)){guide.start(chapter);easy();side()}};
 function taught(chapter){
  easy();side();tone('bloomWin');if(!state.guide.includes(chapter)){state.guide.push(chapter);user.nest=state;save()}
  if(chapter==='home')nextDoor()
 }
 // Panels leave the middle of the home in the middle of what is left.
 function layout(){
  if(!alive||!scene)return;
  const land=wide(),at=q=>{const e=find(q);return e&&!e.hidden?e.getBoundingClientRect():null},r=box.getBoundingClientRect(),c=at('.nsView'),panelAt=at('.nsDrawer'),low=panelAt||at('.nsDock');
  scene.inset(shooting?{top:0,right:0,bottom:0,left:0}:{top:find('.nsHead').getBoundingClientRect().bottom-c.top+(guide?.cover||0),right:land&&panelAt?c.right-panelAt.left:0,bottom:!land&&panelAt?c.bottom-panelAt.top:0,left:0});
  box.style.setProperty('--drawer',(land||!low?0:r.bottom-low.top)+'px');reveal()
 }

 // ---- Drawer -------------------------------------------------------------------
 function drawer(){
  const el=find('.nsDrawer');if(!el||!home)return;
  let html='',kind='';const list=(key,inner)=>'<div class="nsList" data-row="'+key+'">'+inner+'</div>';
  const s=seen();
  if(ctx.kind==='guest'||mode==='walk')html='';
  else if(mode==='deco'&&held){kind='held';const plus=gain(),next=mine()&&levels[level];html=view.inspector(held,{...s,ghost,shut:ghost?shutBy(held.id):null,effects:ghost?effects():[],demo:ghost?demoOf(held.id):'',showing:!!demo,part:panel,knob,room:room()-home.items.length+1,gain:plus,short:next?Math.max(0,next.need-score.total-plus):-1,stock:(state.own[held.id]||0)-(s.placed[held.id]||0),told:told===held.n?icon('check')+'Đã mua · còn '+money(items[held.id].gems?user.gems:user.coins)+' '+units[kindOf(items[held.id])]:'',loose:loose()})}
  else if(mode==='deco'){
   kind='deco:'+tab;const all=view.listOf(tab,{...s,job:ctx.job,ask});
   html=view.tabRow(tabs,tab,'Loại đồ',rareNow()?'bau':'')+list(kind,tab==='bau'?view.treasury(ladders(state,user)):isShelf(tab)?view.fineShelf(all,{...s,coin}):all.length?'<div class="nsCards">'+all.map(id=>view.card(id,s)).join('')+'</div>':'<p class="nsNote">'+(tab==='kho'?'Kho đang trống. Đồ mua thêm, đồ được tặng và đồ bạn cất đi sẽ nằm ở đây.':'Chưa có món nào.')+'</p>')
  }else if(mode==='build'){
   kind='build:'+tool;const key={door:skin.o,roof:'r'+home.roof[0],ground:'g'+home.ground,}[tool]||'',chosen=want||key,say='<p class="nsNote">'+view.hintOf(tool,mouse)+'</p>';
   html=view.toolGrid(kit(),tool)+(tool==='erase'?view.eraser(view.hintOf(tool,mouse),past.length):list(kind,say+
    (tool==='door'?view.parts('o',{...s,chosen}):tool==='roof'?view.roofRow(home.roof[1])+view.parts('r',{...s,chosen}):tool==='ground'?view.swatches('g',{...s,chosen}):
     tool==='wall'?'':view.swatches('f',{...s,chosen:floorKey(),owned:true}))))+
    (['door','roof','ground'].includes(tool)?view.buyBar(state,chosen,user,free(),trial):'')
  }else if(mode==='paint'){
   const k=tab==='f'?'f':'w';kind='paint:'+k;
   html=view.paintTabs(k,scope[k])+list(kind,view.swatches(k,{...s,chosen:skin[k]}))+view.buyBar(state,skin[k],user,free(),trial)
  }
  el.hidden=!html;fill(el,html);box.dataset.open=kind.split(':')[0];layout()
 }
 // The shelves of the shop, with the last two used right behind Kho báu.
 const shelve=()=>{tabs=view.tabsOf(ctx.kind,ctx.job,recent)};
 function openTab(k){tab=k;ask='';if(!['kho','bau','can'].includes(k)&&!(isShelf(k)&&mine()))recent=[k,...recent.filter(q=>q!==k)].slice(0,2)}

 // ---- Moving between parts ---------------------------------------------------------
 function setMode(next,key){
  if(next==='jobs'){openSheet('orders');return}
  drop();outing.cut();const from=mode;mode=next;want='';box.dataset.mode=mode;
  // The tool of another home may not exist in this one.
  if(!kit().some(t=>t[0]===tool))tool='room';
  const live=mode==='walk';easy();scene.sideBy(live);if(live)seasons();
  if(live){
   scene.set({out:false});scene.grid(false);
   if(!scene.hero)arrive();
   walkView();scene.live(true,true)
  }else{
   if(from==='walk'||key==='new'){scene.leave();scene.live(false,false);scene.frameAll({pitch:mode==='build'?1.05:.86,k:.86})}
   if(mode==='paint'&&tab!=='f')tab='w';
   if(mode==='deco'&&(key!=='same'))tab=free()?'can':view.listOf('kho',seen()).length?'kho':'khach';
   if(mode==='deco')shelve();
   if(mode==='build')scene.set({out:['roof','ground'].includes(tool)});else scene.set({out:false});
   scene.grid(mode==='build'&&!scene.view.out)
  }
  hint(live?'walk':mode==='deco'?'deco':mode==='build'?tool:paints()+':'+scope[paints()]);
  dock();bar();drawer();visitor();if(live)nextDoor();
  // Walls are painted from closer by, once the drawer has taken its place.
  if(mode==='paint'&&!facade()&&from==='walk')scene.frameHome({pitch:.86})
 }
 // Pets that walk along: the last three to hatch, unless the player leaves them at home.
 const pack=()=>state.look.pets?(user.farm?.hatched||[]).slice(-3).reverse().map(id=>({id,grade:Math.min(10,Number(user.farm?.awakened?.includes(id))*10)})):[];
 // Where the camera starts on a walk. A phone held upright sees less to the sides.
 // Then on the road and in the air.
 const walkViews={free:[9.5,11,.62,13,24,.5],back:[7.4,8.6,.46,10,17,.42]},camera=()=>state.look.cam;
 function walkView(ride=rides[scene.playing?.it.id]){
  const kind=camera(),[across,tall,pitch,road,air,down]=walkViews[kind],h=scene.hero;scene.cam=kind;
  Object.assign(scene.goal,{dist:ride?ride.fly?air:road:wide()?across:tall,pitch:ride?.fly?down:pitch});
  if(kind==='back'&&h){const to=(scene.playing?.yaw??h.yaw)+Math.PI-scene.goal.yaw;scene.goal.yaw+=Math.atan2(Math.sin(to),Math.cos(to))}
 }
 function arrive(){
  scene.enter({hero:user.hero,look:user.look||[]},pack());
  // Step in through the front door.
  const rooms=scene.rooms(0);let at=null;
  for(const w of home.floors[0].walls.values()){
   if(!isDoor(w))continue;
   const [bx,bz,ax,az]=[w.x+.5,w.z+.5,w.d?w.x-.5:w.x+.5,w.d?w.z+.5:w.z-.5],b=rooms.at(bx,bz)?.inside,a=rooms.at(ax,az)?.inside;
   if(a!==b&&(!at||w.z>at.w.z))at={w,x:(w.d?w.x:w.x+.5)+(w.d?(b?1:-1)*1.8:0),z:(w.d?w.z+.5:w.z)+(w.d?0:(b?1:-1)*1.8)}
  }
  const spot=scene.ways().reach(0,at?.x??0,at?.z??lotOf(level).d/2);if(spot)put(spot)
 }
 // Each pet gets a place of its own beside the player, not one heap in the doorway.
 function gatherPets(spot,y){const taken=[spot];for(const p of scene.herd){const q=scene.ways().beside(spot.f,spot.x,spot.z,taken)||spot;taken.push(q);Object.assign(p,{f:spot.f,x:q.x,z:q.z,y,path:[]})}}
 function put(spot){
  const h=scene.hero;if(!h)return;if(h.rest)scene.stand();
  h.path=[];h.then=null;Object.assign(h,{f:spot.f,x:spot.x,z:spot.z,y:groundAt(home,spot.f,spot.x,spot.z)});
  gatherPets(spot,h.y)
 }
 let onFloor=0;
 // ---- Out in the yard ---------------------------------------------------------------
 const sounds={score:'reward',bounce:'o.boing',slide:'o.slide',swim:'fx:splash',bump:'fx:bump',cook:'fx:sizzle',pour:'water',drum:'o.tom',toss:'fx:bubble',pull:'cue',dig:'fx:dig',well:'water',arcade:'t.arcade',hoop:'o.basket',goalpost:'fx:bump'};
 const played=(what,it=scene.playing?.it)=>{const sound=what==='cast'?spells[it.id].sound:what==='bump'?sounds.bump:plays[it?.id]?.sound||sounds[it?.id]||sounds[what];if(sound&&!sheetName)tone(sound)};
 // One touch of a special piece: the player goes there, reaches out, and it answers.
 const castOn=it=>{outing.cut();scene.cast(it,open=>tone(open===false?'pan:lid':spells[it.id].sound))};
 // The sky has changed by itself, or thunder follows its light.
 function skied(at){
  if(at==='thunder'){if(!sheetName)setTimeout(()=>{if(alive&&!document.hidden)tone('nest:thunder')},500+Math.random()*1000);return}
  if(alive&&home){skyline();side();seasons();visitor()}
 }
 // The corner of the season, and in the player's own yard the things of today.
 function seasons(){
  const day=gameDate(),f=mine()?state.finds:ctx.finds;
  scene.season({stage:k=>stageOf(f,k),hunt:mine()&&guide?.on!=='home'?{day,gone:i=>state.finds.day===day&&!!(state.finds.got>>i&1),found}:null})
 }
 function found(i){
  const season=scene.sky.season,q=pickUp(state.finds,season,i,gameDate());if(!q)return;
  user.coins+=q.gold;user.xp+=q.xp;keep(q.done);tone(q.done||q.grown?'reward':'coin');bar();visitor();
  const {name,thing,steps}=corners[season],pay='+'+money(q.gold)+' vàng, +'+q.xp+' EXP';
  if(q.grown)seasons();
  toast(q.grown?name+' lớn thêm: '+steps[q.stage]+'! '+pay+'.':q.done?'Nhặt đủ '+thing+' hôm nay! '+pay+'.':'Nhặt được '+thing+' '+q.n+'/'+finds.most+'. '+pay+'.')
 }
 // Rain, wind and crickets come from sound-scene.js, which reads this mark.
 const skyline=()=>{const {sky,t}=scene.sky;box.dataset.sky={mua:'mua',giong:'mua',bao:'bao',tuyet:'tuyet'}[sky]||partOf(t)};
 // A vehicle stays where its owner parks it, as long as that is on their land.
 function parked({kind,it,was,moved}){
  visitor();if(kind!=='ride'||!moved)return;
  if(trouble(home,it,level)){Object.assign(it,was);toast('Chỗ đó nằm ngoài khu đất, xe đã về chỗ cũ.')}
  scene.refresh('items');if(mine())done()
 }
 // The view climbs the stairs with the player.
 function follow(){
  outing?.tick();
  if(mode==='walk'&&scene.hero&&scene.hero.f!==onFloor){onFloor=scene.hero.f;scene.set({f:onFloor});side()}
 }
 function setFloor(f){
  const lot=lotOf(level);f=(f+lot.floors)%lot.floors;
  if(mode==='walk'&&scene.hero){
   const spot=scene.ways().reach(f,scene.hero.x,scene.hero.z);
   if(!spot||f&&!home.floors[f].tiles.size){toast('Tầng '+(f+1)+' chưa có sàn. Vào Xây nhà để làm nhé.');tone('error');return}
   put(spot);return
  }
  drop();scene.set({f});scene.goal.y=f*storey;tone('floor',f);bar();drawer()
 }
 function enterMine(){
  outing.cut();trial=null;ctx={kind:'mine'};level=state.level;past=[];ahead=[];home=decode(state.plan,{level,own:state.own,paid:state.skins});last=picture();unsaved=false;
  scene.view.f=0;onFloor=0;scene.set({walls:['cut','full','low'].includes(state.look.walls)?state.look.walls:'cut'});scene.load(home,level);scene.setAir(openSky(),{now:true,calm:false});
  scene.leave();count();scene.frameAll({yaw:.62,now:true});setMode('walk')
 }

 // ---- A finish on trial -----------------------------------------------------------
 // The home wears it at once, so that nobody buys a paper, a roof or a door from
 // a small picture. The plan, the score and the save never learn of it: `undo`
 // takes it off again, and buying or using it keeps what is on show.
 function untry(){
  if(!trial)return false;
  const {undo,shows,look,from}=trial;trial=null;for(const back of undo.reverse())back();
  // The camera goes back, too, unless the player has moved it since.
  if(look&&['x','z','dist'].every(k=>scene.goal[k]===look[k]))Object.assign(scene.goal,from);
  scene.refresh(...shows);return true
 }
 // ---- Behind the loading screen ----------------------------------------------------
 // The home, its people and its light are made ready in small helpings.
 let arriving=null;
 async function furnish(way,rest,list,from=.4,to=.76){
  const kinds=[...new Map(list.map(it=>[it.id+':'+it.c,it])).values()];let clay=false;
  for(const [i,it] of kinds.entries()){clay=scene.warm(it)||clay;way.step(from+(to-from)*i/kinds.length,'Đang bày đồ vào nhà…');await rest();if(!alive)return false}
  if(clay)await Promise.race([scene.clay().catch(()=>{}),new Promise(done=>setTimeout(done,2500))]);
  return alive
 }
 async function moveIn(way,then){
  const rest=sips();arriving=way.take(()=>onBack());
  try{
   way.step(.34,'Đang dọn sân vườn…');await rest(true);if(!alive)return;
   frame();await rest(true);
   if(!alive||!await furnish(way,rest,decode(state.plan,{level:state.level,own:state.own,paid:state.skins}).items))return;
   way.step(.8,'Đang gọi mọi người về…');await rest(true);if(!alive)return;
   enterMine();then?.();
   way.step(.9,'Đang bật đèn…');await rest(true);if(!alive)return;
   await scene.prepare(rest);if(!alive)return;
   arriving=null;await way.done()
  }catch(e){if(alive){console.error(e);way.close();toast('Chưa mở được Tổ Ấm. Thử lại nhé.');onBack()}}
 }
 // The room the camera looks at, or the one closest to it.
 function roomInView(f){
  const {list,at}=scene.rooms(f),{x,z}=scene.goal,here=at(x,z);if(here?.inside)return here;
  const far=q=>Math.min(...q.cells.map(c=>Math.hypot(c[0]+.5-x,c[1]+.5-z)));
  return list.filter(q=>q.inside&&q.cells.length>1).sort((a,b)=>far(a)-far(b))[0]||null
 }
 // What the brush starts from before anybody has touched the home: the last thing
 // the finger was on while it is in sight, or else what stands closest.
 function startAt(k){
  const f=scene.view.f,t=touched[k],here=home.floors[f],{x,z}=scene.goal,mid=o=>k==='w'?[o.d?o.x:o.x+.5,o.d?o.z+.5:o.z]:[o.x+.5,o.z+.5];
  if(t?.f===f&&(!t.from||Math.hypot(t.from.x-x,t.from.z-z)<1.5)&&(k==='w'?here.walls.get(edge(t.o.x,t.o.z,t.o.d)):here.tiles.get((t.o.x+40)*100+t.o.z+40))===t.o){
   const [a,b]=mid(t.o),p=scene.screen(a,f*storey+(k==='w'?1.3:0),b),r=find('.nsView').getBoundingClientRect();if(p.front&&p.x>r.left&&p.x<r.right&&p.y>r.top&&p.y<r.bottom)return t
  }
  const room=roomInView(f),far=o=>{const [a,b]=mid(o);return Math.hypot(a-x,b-z)},close=list=>list.sort((a,b)=>far(a[0])-far(b[0]))[0];
  let best;
  if(k==='f')best=close((room?tilesOf(f,room):[...here.tiles.values()]).map(t=>[t,'id']));
  else{
   // Without a room any wall will do, on the side that faces the camera.
   const all=room?[...sidesOf(home,f,room)]:[...here.walls.values()].map(w=>[w,Math[w.d?'sin':'cos'](scene.goal.yaw)>0?'b':'a']),tall=all.filter(([w])=>scene.tall(w));best=close(tall.length?tall:all)
  }
  return best?{f,o:best[0],n:best[1]}:null
 }
 // The outer walls are painted from outside, with the roof on.
 function facade(){
  const out=tab!=='f'&&scope.w==='out';if(scene.view.out===out)return false;
  scene.set({out});scene.frameHome(out?{pitch:.52,high:7}:{pitch:.86});side();return true
 }
 function rescope(s){
  const k=paints(),shown=trial?.key===skin[k];untry();scope[k]=s;facade();hint(k+':'+s);
  // What is on show grows or shrinks at once: that says best what a word means.
  if(shown||touched[k])tryOn(skin[k]);
  tone('tab',1);drawer()
 }
 const tilesOf=(f,room)=>[...home.floors[f].tiles.values()].filter(t=>scene.rooms(f).at(t.x+.5,t.z+.5)===room);
 // A door or a window to change: the closest one that stands at full height.
 function openingInView(f,id){
  const door=!!openings[id].door,{x,z}=scene.goal,far=w=>Math.hypot((w.d?w.x:w.x+.5)-x,(w.d?w.z+.5:w.z)-z);
  const walls=[...home.floors[f].walls.values()].sort((a,b)=>far(a)-far(b)),same=walls.filter(w=>w.o&&!!openings[w.o].door===door);
  return same.find(scene.tall)||walls.find(w=>scene.tall(w)&&!w.o)||same[0]||walls[0]
 }
 // `at` is what the finger chose: places for papers and floors, a wall for doors.
 function tryOn(key,at){
  untry();
  const k=key[0],id=Number(key.slice(1)),f=scene.view.f,undo=[],set=(o,name,v)=>{if(o[name]===v)return;const was=o[name];undo.push(()=>{o[name]=was});o[name]=v};
  let shows,look=null,how='',spots=[];
  if(k==='r'){set(home.roof,0,id);shows=['roof']}
  else if(k==='g'){set(home,'ground',id);shows=['ground']}
  else if(k==='o'){
   const w=at||openingInView(f,id);if(!w){toast('Dựng tường trước rồi gắn cửa nhé.');return}
   // A near wall is cut away: walk around the home to see it.
   if(!scene.tall(w))scene.goal.yaw+=Math.PI;
   set(w,'o',id);shows=['walls','items'];look={x:w.d?w.x:w.x+.5,z:w.d?w.z+.5:w.z,dist:11}
  }else{
   how=scope[k];spots=at||[startAt(k)].filter(Boolean);if(!spots.length&&!['out','all'].includes(how)){toast(k==='w'?'Tầng này chưa có tường để xem thử.':'Tầng này chưa có sàn để xem thử.');return}
   for(const spot of spots.length?spots:[null])for(const [o,n] of reach(home,level,k,how,spot))set(o,n,id);
   shows=[k==='w'?'walls':'floors'];const room=how==='room'&&!at&&!usable(key)&&roomInView(f);
   if(room){const n=room.cells.length,mid=i=>room.cells.reduce((sum,c)=>sum+c[i]+.5,0)/n;look={x:mid(0),z:mid(1),dist:12+Math.sqrt(n)*2}}
  }
  if(!undo.length)return;
  const {x,z,dist}=scene.goal,from={x,z,dist};if(look){look.dist=Math.min(dist,look.dist);Object.assign(scene.goal,look)}
  // Shown without a finger: it counts as touched until the camera goes elsewhere.
  if(how&&!at&&spots[0])touched[k]={...spots[0],from:{x:scene.goal.x,z:scene.goal.z}};
  trial={key,undo,shows,look,from,scope:how,spots,gain:score?tally(home,level,state).total-score.total:0};scene.refresh(...shows)
 }
 // What is on show stays: it was just bought, or it already belongs to the home.
 function wearTrial(){trial=null;done()}

 // ---- The piece in hand ----------------------------------------------------------
 function hold(it,isNew=false){
  if(held===it)return;
  drop();held=it;ghost=isNew;panel='';told=0;open=false;wasAt=spotOf(it);scene.hold(it,!!trouble(home,it,level),ridersOf(home,it));hint(isNew?'ghost':'held');glow();
  // Something new is seen from close by, a lamp after dark.
  if(isNew){near();if(['lamp','cast'].includes(demoOf(it.id)))show()}
  drawer();side()
 }
 // Words about the piece in hand leave with it, and so does the close view.
 function quiet(){
  find('.nsHint').hidden=true;
  const g=scene.goal;if(closeUp&&['x','z','y','dist'].every(k=>g[k]===closeUp.to[k]))Object.assign(g,closeUp.from);
  closeUp=null
 }
 // Let go. A piece that was never paid for goes back to the shop.
 function drop(){
  if(untry()){want='';drawer()}
  if(!held)return;quiet();endShow();
  const it=held,paid=!ghost;let lost=false;held=null;ghost=false;scene.hold(null);scene.zone([]);
  if(!paid||trouble(home,it,level)){
   if(paid&&wasAt&&!trouble(home,Object.assign(it,wasAt),level))scene.touch(it);
   else{home.items=home.items.filter(o=>o!==it);lost=paid}
  }
  scene.refresh('items');if(lost)done();if(mode==='deco')drawer();side()
 }
 // A guest's bed that stands in the garden: light up the room it belongs in.
 function glow(){
  const out=free()&&held&&items[held.id].tags.some(t=>ctx.job.needs[t]&&inRoom(ctx.job,t))&&!scene.rooms(held.f).at(held.x,held.z)?.inside;
  scene.zone(out?scene.rooms(held.f).list.filter(r=>r.inside).flatMap(r=>r.cells):[],held?.f);
  if(out)hint('inside');else if(free()&&find('.nsHint').dataset.stay)find('.nsHint').hidden=true
 }
 function after(it){
  it.id==='stairs'?scene.refresh('floors','walls','items'):scene.refresh('items');wasAt=spotOf(it);if(!ghost)done();glow();if(held===it)drawer()
 }
 function pick(id){
  const q=items[id],stock=(state.own[id]||0)-(placed(home)[id]||0),borrow=free();
  // What cannot be bought yet may still be looked at in the home.
  if(borrow?!lent(ctx.job,id):stock<1&&isPrize(id)&&state.own[id]){tone('error');toast('Mỗi nhà chỉ có một '+q.name.toLowerCase()+'.');return}
  if(home.items.length>=room()&&(borrow||stock>0)){tone('error');toast(borrow?'Phòng này đã đầy đồ rồi.':'Nhà đã đầy '+room()+' món. Nâng cấp nhà để đặt thêm.');return}
  const f=scene.view.f,{x,z}=scene.goal;
  if(id==='stairs'&&f+1>=lotOf(level).floors){tone('error');toast('Cầu thang cần có tầng trên. Lên nhà cấp 3 để xây hai tầng.');return}
  drop();
  const it=addItem(home,id,{f,x,z}),lost=()=>{home.items=home.items.filter(o=>o!==it);tone('error')};
  if(q.kind==='w'){if(!openWall(home,it,x,z,scene.tall)&&!openWall(home,it,x,z,()=>true)){lost();toast('Tầng này chưa có tường để treo.');return}}
  else if(q.kind==='c'){openSpot(home,it,x,z,level);const at=scene.rooms(f).at(x,z);if(at?.inside){const c=at.cells;it.x=c.reduce((n,p)=>n+p[0]+.5,0)/c.length;it.z=c.reduce((n,p)=>n+p[1]+.5,0)/c.length;settle(home,it,it.x,it.z)}onCeiling(it)}
  else if(q.kind!=='t'||!openTop(home,it,x,z))openSpot(home,it,x,z,level,{x:Math.sin(scene.goal.yaw),z:Math.cos(scene.goal.yaw)});
  if(trouble(home,it,level)){lost();toast(trouble(home,it,level)||'Chưa có chỗ trống ở tầng này.');return}
  tone('pan:take');scene.refresh('items');const isNew=!borrow&&stock<1;if(!isNew&&Math.hypot(it.x-x,it.z-z)>3)Object.assign(scene.goal,{x:it.x,z:it.z});
  hold(it,isNew);if(!ghost)after(it)
 }
 // Why the piece in hand cannot be bought yet: a home level or a collection.
 const shutBy=id=>{const at=placeOf(id);return mayBuy(id,state,user)?null:at?{set:at.set.id,name:at.set.name}:{level:items[id].level}};
 // ---- What the piece in hand does -------------------------------------------------
 function show(){
  const kind=demoOf(held.id);endShow();
  if(kind==='lamp'){demo={kind,air:scene.air};scene.setAir({...scene.air,hour:'toi',sky:'nang'});scene.lit(true);return}
  // A piece that answers a touch does so at once, a shining one in the dark.
  if(kind==='cast'){if(items[held.id].lamp){demo={kind:'lamp',air:scene.air};scene.setAir({...scene.air,hour:'toi',sky:'nang'});scene.lit(true)}const it=held;scene.cast(it,open=>tone(open===false?'pan:lid':spells[it.id].sound),true);return}
  if(kind==='sound'){tone(soundOf(held.id));return}
  // Somebody comes in and tries it.
  scene.enter({hero:user.hero,look:user.look||[]});Object.assign(scene.hero,{f:held.f,x:held.x,z:held.z});kind==='ride'||kind==='play'?scene.try(held):scene.rest(held);scene.live(true,false);demo={kind};tone('dress')
 }
 function endShow(){
  if(!demo)return;const {kind,air}=demo;demo=null;
  if(kind==='lamp'){scene.lit(false);scene.setAir(air)}else{scene.leave();scene.live(false,false)}
 }
 function buyHeld(){
  const q=items[held.id];if(shutBy(held.id))return;
  if(home.items.length>room()){toast('Nhà đã đầy. Nâng cấp nhà để đặt thêm.');return}
  const why=trouble(home,held,level);if(why){tone('error');toast(why);return}
  if(!pay(q))return;
  state.own[held.id]=(state.own[held.id]||0)+1;ghost=false;tone('buy');scene.cheer(held,'buy');after(held);keep(true);told=held.n;scene.hold(held,false,ridersOf(home,held));bar();drawer();hint('held')
 }
 function stow(it){
  const riders=ridersOf(home,it);quiet();endShow();held=null;ghost=false;scene.hold(null);scene.zone([]);
  home.items=home.items.filter(o=>o!==it&&!riders.includes(o));tone('barn');it.id==='stairs'?scene.refresh('floors','walls','items'):scene.refresh('items');done();drawer();side()
 }
 // Bring the piece to the middle of what the panel leaves free.
 const near=()=>{const {x,z,y,dist}=scene.goal,q=items[held.id],size=Math.max(q.w,q.d,q.h)*held.s/100,close=ghost?isSpecial(held.id)?Math.max(4.6,size*2.6+3.4):Math.max(7.5,size*3+5):wide()?10:12;closeUp={from:closeUp?.from||{x,z,y,dist},to:{x:held.x,z:held.z,y:held.f*storey+held.y+(isSpecial(held.id)&&q.kind!=='c'?Math.min(1.6,q.h*held.s*.004):0),dist:Math.min(dist,close)}};Object.assign(scene.goal,closeUp.to)};
 function change(fn,quiet){
  const it=held,riders=ridersOf(home,it),was=spotOf(it);told=0;if(demo?.kind!=='lamp')endShow();fn(it);
  const q=items[it.id];
  // A lamp keeps to the ceiling unless its height is what changes.
  if(q.kind==='c'&&!loose()&&was.s!==it.s)onCeiling(it);
  if(q.kind==='w')it.y=Math.min(it.y,Math.max(0,wallHigh-headOf(it)));
  carry(riders,was,it);for(const o of riders)scene.touch(o);scene.touch(it);scene.hold(it,!!trouble(home,it,level),riders);
  if(!quiet)after(it)
 }
 function handTool(k){
  const it=held;if(!it)return;told=0;
  if(k==='done'){drop();tone('pan:place');return}
  if(k==='drop'){drop();tone('back');return}
  if(k==='store'){stow(it);return}
  if(k==='demo'){demo?endShow():show();if(demo)tone('tab',2);drawer();return}
  if(k==='loose'){state.look.loose=!loose();if(mine())keep();else remember();tone('tab',loose()?3:0);hint(loose()?'loose':'held');drawer();return}
  if(k==='turn'&&loose()&&it.id!=='stairs'){change(o=>{o.r=(Math.round(o.r/15)*15+15)%360});tone('adjust',it.r/12);drawer();return}
  if(k==='turn'){change(o=>{o.r=(Math.round(o.r/45)*45+(o.id==='stairs'?90:45))%360;if(o.id==='stairs'||items[o.id].kind!=='t'&&o.r%90===0)settle(home,o,o.x,o.z,{lot:lotOf(level)})});tone('adjust',it.r/12);drawer();return}
  if(k==='copy'){const {c,s,r}=it,id=it.id;pick(id);if(held&&held!==it&&held.id===id){change(o=>{o.c=c;o.s=s;if(items[id].kind!=='w')o.r=r});drawer()}return}
  panel=panel===k?'':k;tone('tab',1);if(panel==='size'||panel==='color')near();drawer()
 }

 // ---- Fingers ----------------------------------------------------------------------
 function hands(canvas){
  const fingers=new Map();let act=null,start=null,long=0;
  const spread=()=>{const [a,b]=[...fingers.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1,a:Math.atan2(b.y-a.y,b.x-a.x)}};
  const at=(e,f=scene.view.f)=>{const p=scene.onFloor(e.x,e.y,f);return p&&{x:Math.floor(p.x),z:Math.floor(p.z),px:p.x,pz:p.z}};
  function dragHeld(e){
   const it=held,q=items[it.id],riders=ridersOf(home,it),was=spotOf(it),from=e,grab={dx:0,dz:0},p=scene.onFloor(e.x,e.y,it.f,it.y);
   if(p&&['f','r','c'].includes(q.kind)&&Math.hypot(p.x-it.x,p.z-it.z)<3)Object.assign(grab,{dx:it.x-p.x,dz:it.z-p.z});
   const skip=new Set([it.n,...riders.map(r=>r.n)]),base=loose()&&scene.screen(it.x,it.f*storey+it.y,it.z);let moved=false;
   return {
    move(e){
     const old=spotOf(it);if(demo&&demo.kind!=='lamp')endShow();
     if(q.kind==='w'){const hit=scene.wallAt(e.x,e.y);if(!hit)return;hang(it,hit,loose())}
     // Placed freely, the foot of the piece rests on whatever lies under it.
     else if(loose()&&it.id!=='stairs'&&q.kind!=='c'){const at=scene.restAt(e.x+base.x-from.x,e.y+base.y-from.y,skip);if(!at)return;settle(home,it,at.x,at.z,{free:true,lot:lotOf(level)});it.y=at.y}
     else if(q.kind==='t'){
      const top=scene.topAt(e.x,e.y,skip);
      if(top){it.x=Math.round(top.x*20)/20;it.z=Math.round(top.z*20)/20;it.y=top.y}else{const g=scene.onFloor(e.x,e.y,it.f);if(!g)return;settle(home,it,g.x,g.z,{lot:lotOf(level)});it.y=0}
     }else{const g=scene.onFloor(e.x,e.y,it.f,q.kind==='c'?it.y:was.y);if(!g)return;settle(home,it,g.x+grab.dx,g.z+grab.dz,{lot:lotOf(level),free:loose()})}
     if(old.x!==it.x||old.z!==it.z||old.y!==it.y||old.r!==it.r){moved=true;carry(riders,old,it);for(const o of riders)scene.touch(o);scene.hold(it,!!trouble(home,it,level),riders);scene.touch(it);if(free())glow()}
    },
    end(){
     const why=trouble(home,it,level);
     if(why&&!ghost){carry(riders,spotOf(it),Object.assign(it,was));for(const o of riders)scene.touch(o);scene.touch(it);scene.hold(it,false,riders);tone('error');toast(why);return}
     if(moved){tone('pan:place');told=0;after(it);drags++}
    }
   }
  }
  // Drawing on the ground.
  function draft(e){
   const f=scene.view.f,y=f*storey+.03,first=at(e);if(!first)return null;
   const corner=p=>({x:Math.round(p.px),z:Math.round(p.pz)}),lot=lotOf(level),hold=p=>({x:Math.min(lot.w/2-1,Math.max(-lot.w/2,p.x)),z:Math.min(lot.d/2-1,Math.max(-lot.d/2,p.z))}),knot=p=>({x:Math.min(lot.w/2,Math.max(-lot.w/2,p.x)),z:Math.min(lot.d/2,Math.max(-lot.d/2,p.z))});
   let area=null,run=[],bad=false,shown='';
   const show=now=>{
    // The outline changes when the finger reaches another square, not before.
    const at=tool==='wall'?knot(corner(now)):hold(now),key=at.x+','+at.z;if(key===shown)return;shown=key;
    scene.clearGuide();
    if(tool==='wall'){
     run=wallRun(knot(corner(first)),knot(corner(now)));bad=f>0&&run.some(([x,z,d])=>!canCarry(home,f,{x1:x-(d?1:0),z1:z-(d?0:1),x2:x+1,z2:z+1})&&!canCarry(home,f,{x1:x,z1:z,x2:x+1,z2:z+1}));
     for(const [x,z,d] of run)scene.slab(d?x:x+.5,y+.45,d?z+.5:z,d?.16:1,.9,d?1:.16,bad)
    }else{
     area=span(hold(first),hold(now));bad=tool==='erase'||!canCarry(home,f,area);
     scene.patch(area.x1,area.z1,area.x2,area.z2,y,bad);
     if(tool==='room')for(const [x1,z1,x2,z2] of [[area.x1,area.z1,area.x2,area.z1],[area.x1,area.z2,area.x2,area.z2],[area.x1,area.z1,area.x1,area.z2],[area.x2,area.z1,area.x2,area.z2]])scene.slab((x1+x2)/2,y+.45,(z1+z2)/2,Math.max(.12,x2-x1),.9,Math.max(.12,z2-z1),bad);
     sizeNote((area.x2-area.x1)+' × '+(area.z2-area.z1)+' m')
    }
   };
   show(first);
   return {move(e){const now=at(e);if(now)show(now)},
    cancel(){scene.clearGuide();sizeNote('')},
    end(moved){
     scene.clearGuide();sizeNote('');
     if(tool==='erase'){
      if(!moved){const hit=scene.wallAt(e.x,e.y);if(hit){home.floors[f].walls.delete(edge(hit.w.x,hit.w.z,hit.w.d));built('pan:cut')}else{const p=hold(first);wipe(home,f,span(p,p),{tiles:true})&&built('pan:cut')}return}
      if(wipe(home,f,area))built('pan:trash');return
     }
     if(!moved&&tool!=='tile')return;
     if(bad){tone('error');toast('Tầng trên chỉ được nhô ra 1 ô so với tầng dưới.');return}
     if(tool==='room'){if(area.x2-area.x1<2||area.z2-area.z1<2){toast('Phòng cần rộng ít nhất 2 ô mỗi chiều.');return}layRoom(home,f,area,{tile:Number(floorKey().slice(1)),paper:0,face:outside()})}
     else if(tool==='tile')layFloor(home,f,area,Number(floorKey().slice(1)));
     else if(!layWall(home,f,run,0))return;
     built('barn')
    }}
  }
  // The colour most outer walls have now, so that an extension matches.
  function outside(){
   const n={},f=Math.min(scene.view.f,home.floors.length-1);
   for(const g of [f,0]){const rooms=scene.rooms(g);for(const w of home.floors[g].walls.values())for(const [s,r] of [['a',rooms.where.get(w.d?(w.x-1+40)*100+w.z+40:(w.x+40)*100+w.z-1+40)],['b',rooms.where.get((w.x+40)*100+w.z+40)]])if(!r?.inside)n[w[s]]=(n[w[s]]||0)+1;if(Object.keys(n).length)break}
   return Number(Object.entries(n).sort((a,b)=>b[1]-a[1])[0]?.[0]||0)
  }
  function built(sound){
   if(upstairsFalls(home,level)){tone('error');toast('Tầng trên đang đứng trên chỗ này. Dọn tầng trên trước nhé.');adopt(JSON.parse(last));return}
   const lost=sweep(home,level);if(lost.length)toast(lost.length+(mine()?' món đồ đã được cất vào kho.':' món đồ mượn đã trả lại khách.'));
   scene.refresh('walls','floors','items');tone(sound);done()
  }
  // The wall side or the square of floor under the finger.
  function surface(e){
   if(paints()==='w'){const out=scene.view.out,hit=scene.wallAt(e.x,e.y,out?null:undefined);return hit&&{f:hit.f,o:hit.w,n:hit.side}}
   const f=scene.view.f,p=at(e),t=p&&home.floors[f].tiles.get((p.x+40)*100+p.z+40);return t?{f,o:t,n:'id'}:null
  }
  // Paint what is under the finger and as much around it as the player chose. A
  // finish that nobody has bought is only put on show. True when something stays.
  function paintAt(e,dragged){
   const k=paints(),key=skin[k],how=scope[k],spot=surface(e);if(!spot)return false;
   const id=Number(key.slice(1));touched[k]=spot;
   if(!usable(key)){
    let spots=[spot];
    if(['one','line'].includes(how)&&trial?.key===key){
     // Piece after piece joins the show. A second tap takes one off again.
     const had=trial.spots.findIndex(q=>reach(home,level,k,how,q).some(([o,n])=>o===spot.o&&n===spot.n));
     if(had>=0&&dragged)return false;
     spots=had>=0?trial.spots.filter((_,i)=>i!==had):[...trial.spots,spot]
    }
    if(spots.length)tryOn(key,spots);else untry();
    tone('tab',1);return false
   }
   untry();let n=0;
   for(const [o,name] of reach(home,level,k,how,spot))if(o[name]!==id){o[name]=id;n++}
   if(!n)return false;
   scene.refresh(k==='w'?'walls':'floors');return true
  }
  function door(e){
   const hit=scene.wallAt(e.x,e.y);if(!hit){toast('Chạm đúng vào một bức tường để gắn cửa.');return}
   if(!usable(skin.o)){tryOn(skin.o,hit.w);tone('tab',1);drawer();return}
   untry();const id=Number(skin.o.slice(1));hit.w.o=hit.w.o===id?0:id;scene.refresh('walls','items');tone(hit.w.o?'pan:lid':'pan:cut');done()
  }
  function walkTo(e){
   const pet=scene.petAt(e.x,e.y);if(pet){scene.pet(pet);tone('pet:pet',pet.id);return}
   if(scene.crossing)return;
   const it=scene.itemAt(e.x,e.y,o=>items[o.id].kind!=='r'),q=it&&items[it.id];
   if(outing.riding()){const p=scene.onFloor(e.x,e.y,0);if(p)scene.driveTo(p.x,p.z);return}
   // A fire goes on and off with a tap. The button beside it is for warming up.
   if(it&&(canRide(it.id)||canAct(it.id))&&it.id!=='campfire'&&scene.playing?.it!==it){outing.cut();outing.use(it);return}
   if(outing.on()){outing.off();if(!q)return}
   if(it&&canCast(it.id)){castOn(it);return}
   if(q&&(q.seat||q.lie)){if(!scene.go(it.f,it.x,it.z,()=>{scene.rest(it);tone('dress');if(isSpecial(it.id))scene.cheer(it,'light')})){tone('error')}return}
   if(it?.id==='stairs'){const up=scene.hero.f===it.f?1:0,a=it.r*Math.PI/180,s=up?-1.9:1.9;scene.go(it.f+up,it.x+Math.sin(a)*s,it.z+Math.cos(a)*s);return}
   if(q&&q.lamp){it.off=it.off?0:1;scene.refresh('items');tone('adjust',it.off?10:40);if(!it.off&&gleams(it.id)){scene.cheer(it,'light');tone('nest:spark')}if(mine())done();return}
   if(q&&gleams(it.id)&&!soundOf(it.id)){scene.cheer(it,'light');tone('nest:spark')}
   if(q&&soundOf(it.id))tone(soundOf(it.id));
   const p=q?{x:it.x,z:it.z}:scene.onFloor(e.x,e.y),next=p&&!q&&!scene.view.f&&scene.bridgeAt(p.x,p.z);if(next){crossTo(next);return}
   if(p)scene.go(scene.view.f,p.x,p.z)
  }
  function press(e){
   if(e.button===1||e.button===2)return {free:true,move:(e,dx,dy)=>scene.pan(dx,dy)};
   const turn={free:true,move:(e,dx,dy)=>scene.orbit(dx,dy)};
   if(shooting)return turn;
   if(mode==='walk')return {...turn,tap:()=>walkTo(e)};
   if(mode==='deco'){
    if(held){
     const over=scene.itemsAt(e.x,e.y),mineHit=over.find(q=>q.it===held);
     if(mineHit&&(mineHit.exact||over[0].it===held))return dragHeld(e);
     return {...turn,tap(){const other=over.length&&scene.itemAt(e.x,e.y);if(ghost){const drag=dragHeld(e);drag.move(e);drag.end();return}if(other&&other!==held){drop();hold(other);tone('pan:take')}else{drop();tone('pan:place')}}}
    }
    const it=scene.itemAt(e.x,e.y);
    if(it)long=setTimeout(()=>{if(act?.wait===it){hold(it);tone('pan:take');act=dragHeld(e);navigator.vibrate?.(12)}},330);
    return {...turn,wait:it,tap(){if(it){hold(it);tone('pan:take')}}}
   }
   if(mode==='paint'){
    if(scope[paints()]!=='one'||!surface(e))return {...turn,tap(){if(paintAt(e)){tone('apply');done()}drawer()}};
    // A drag along a wall or over a floor goes on painting. From anywhere else it turns the view.
    let n=0,from=e;const one=(e,dragged)=>{if(paintAt(e,dragged)){n++;tone('pan:apply')}},end=()=>{if(n)done();drawer()};
    return {move(e){if(from){one(from,true);from=null}one(e,true)},tap(){one(e);end()},end,cancel:end}
   }
   if(tool==='door')return {...turn,tap:()=>door(e)};
   if(tool==='roof'||tool==='ground')return turn;
   return draft(e)||turn
  }
  const point=e=>({x:e.clientX,y:e.clientY,button:e.button});
  canvas.addEventListener('pointerdown',e=>{
   if(fingers.size>1)return;
   // Words over the home step aside for the first touch.
   mouse=e.pointerType==='mouse';if(!find('.nsHint').dataset.stay)find('.nsHint').hidden=true;
   canvas.setPointerCapture?.(e.pointerId);fingers.set(e.pointerId,point(e));clearTimeout(long);
   if(fingers.size===2){act?.cancel?.();if(!act?.free&&act?.end&&!act.cancel)act.end(true);act=null;start=spread();return}
   start={x:e.clientX,y:e.clientY,moved:false};act=press(point(e))
  });
  canvas.addEventListener('pointermove',e=>{
   const p=fingers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
   if(fingers.size===2){
    const now=spread();scene.pan(now.x-start.x,now.y-start.y);scene.zoom(start.d/now.d);scene.goal.yaw+=Math.atan2(Math.sin(now.a-start.a),Math.cos(now.a-start.a));
    if(mode==='walk')scene.live(true,false);start=now;return
   }
   if(!act||!start)return;
   if(!start.moved){if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<(e.pointerType==='touch'?9:5))return;start.moved=true;clearTimeout(long)}
   act.move?.(point(e),dx,dy)
  });
  const up=e=>{
   if(!fingers.delete(e.pointerId))return;clearTimeout(long);
   if(fingers.size){act=null;start=null;return}
   const now=act,moved=start?.moved;act=null;start=null;if(!now)return;
   if(e.type==='pointercancel'){now.cancel?now.cancel():now.end?.(moved);return}
   if(!moved)now.tap?.();now.end?.(moved)
  };
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{e.preventDefault();scene.zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0022))},{passive:false});
  canvas.addEventListener('keydown',keys)
 }
 const sizeNote=t=>{const el=find('.nsHint');el.dataset.stay='';if(t){clearTimeout(hush);el.hidden=false;el.textContent=t}else el.hidden=true};
 function keys(e){
  const k=e.key.toLowerCase(),move={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[k];
  if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();if(mode!=='walk'){k==='y'||e.shiftKey?jump(ahead,past):jump(past,ahead)}return}
  if(held){
   if(k==='r'){handTool('turn');return}
   if(k==='delete'||k==='backspace'){e.preventDefault();ghost?drop():stow(held);return}
   if(k==='enter'){e.preventDefault();ghost?buyHeld():handTool('done');return}
  }
  if(!move)return;
  e.preventDefault();
  // Arrows follow the screen, whichever way the camera looks.
  const c=Math.cos(scene.goal.yaw),s=Math.sin(scene.goal.yaw),dx=move[0]*c+move[1]*s,dz=-move[0]*s+move[1]*c;
  if(mode==='walk'&&scene.hero){scene.byKey();scene.go(scene.hero.f,scene.hero.x+dx*1.1,scene.hero.z+dz*1.1);return}
  if(held&&items[held.id].kind!=='w'){const X=Math.abs(dx)>Math.abs(dz)?Math.sign(dx):0,Z=X?0:Math.sign(dz);change(o=>{settle(home,o,o.x+X*.25,o.z+Z*.25,{free:true,lot:lotOf(level)})});return}
  scene.pan(-move[0]*40,-move[1]*40)
 }

 // ---- Sheets --------------------------------------------------------------------------
 let opener=null;
 function openSheet(key,html){
  const veil=find('.nsVeil'),el=find('.nsSheet');if(veil.hidden)opener=document.activeElement;
  sheetName=key;const top=el.querySelector('.nsBody')?.scrollTop||0,same=el.dataset.key===key;
  el.innerHTML=html??{
   grow:()=>view.growth(state,score,user.coins,home.items.length),orders:()=>view.orders(state,{tab:guests??=newJobs(state).some(i=>!isVip(i))?'':'vip',daily:jobOfDay(state,gameDate()),done:state.order===gameDate(),user,coins:user.coins,score:score.total}),catalogue:()=>view.catalogue(finding()),extras:()=>view.extras(state,free()?null:scene.sky,ctx.kind!=='mine'),help:()=>view.help(ctx.kind==='guest'?'':free()?'job':'home'),brief:()=>view.brief(ctx.job,judge(ctx.job,home),{vip:vip(),half:home.items.length>0})
  }[key]();
  el.dataset.key=key;veil.hidden=false;el.setAttribute('aria-label',el.querySelector('h2')?.textContent||'Tổ Ấm');if(same)el.querySelector('.nsBody').scrollTop=top;
  (el.querySelector('footer .go:enabled')||el.querySelector('header button')).focus({preventScroll:true});
  // Nothing moves behind a sheet once it is up.
  scene.hush(true)
 }
 const finding=()=>({...seen(),kind:ctx.kind,job:ctx.job,query,sieve});
 function shut(){
  const veil=find('.nsVeil');if(!veil||veil.hidden)return false;
  veil.hidden=true;sheetName='';find('.nsSheet').innerHTML='';scene.hush(false);if(photoUrl){releasePhoto(photoUrl);photoUrl=''}
  if(opener?.isConnected)opener.focus({preventScroll:true});return true
 }
 function levelUp(){
  // Ask the home itself once more before any gold is spent.
  count();const next=levels[state.level];if(!next||score.total<next.need||!spend(next.cost))return;
  state.level++;user.xp+=nestPay.up;level=state.level;adopt(JSON.parse(last));keep(true);tone('upgrade');shut();count();scene.frameAll({k:1});bar();drawer();if(mode==='walk')nextDoor();
  const came=ranks.filter((r,n)=>r.level===level&&rankOpen(n,level,state.jobs)).map(r=>r.name);
  toast('Chào mừng tới '+next.name+'! Được thêm '+nestPay.up+' EXP.'+(came.length?' '+came[0]+' vừa gửi đơn cho bạn.':''))
 }

 // ---- Kho báu ------------------------------------------------------------------------------
 const showSet=id=>{openSheet('set',view.collection(ladders(state,user).find(l=>l.set.id===id),seen()));find('.nsSheet').dataset.set=id};
 function takeRare(id){
  const {set}=placeOf(id),prize=isPrize(id);
  if(!mayBuy(id,state,user)&&!(prize&&ladder(set,state,user).now?.state==='gift')||!prize&&!spend(items[id].price))return;
  const again=state.own[id]>0;state.own[id]=(state.own[id]||0)+1;keep(true);tone(prize?'bloomWin':'unlock');count();bar();dock();drawer();
  if(again){toast('Đã mua thêm '+items[id].name.toLowerCase()+'.');showSet(set.id)}else openSheet('found',view.found(id,ladder(set,state,user)))
 }
 // Where the next piece of a collection is earned.
 function pursue(goal,id){
  if(goal==='kinds'){query='';sieve='moi';openSheet('catalogue');return}
  if(goal==='stars'||goal==='full'){guests=null;openSheet('orders');return}
  if(goal==='skins'){shut();setMode('paint');return}
  if(goal==='gleam'){shut();if(mode!=='deco')setMode('deco');query='';sieve='co';openSheet('catalogue');toast('Chọn một món, vào Thêm rồi bấm Nâng sao.');return}
  comeBack=id;onBack({door:{pets:'pets',fish:'fish',garden:'farm',guard:'greenhouse'}[goal]})
 }
 function placeRare(id){shut();if(mode!=='deco')setMode('deco');pick(id)}

 // ---- Guests and their rooms ---------------------------------------------------------------
 function takeJob(i,fresh){
  if(!jobReady(state,i))return;
  shut();drop();
  const job=jobs[i],hard=isVip(i);ctx={kind:'job',job,i};level=levelOf(job);
  if(fresh){forgetDraft(user,i);save(900)}unsaved=false;ask='';
  home=hard?findDraft(user,i,job)||jobRoom(job):drafts[i]?decode(drafts[i],{level}):jobRoom(job);last=picture();past=[];ahead=[];score=null;
  scene.leave();scene.live(false,false);onFloor=0;scene.set({f:0,out:false});scene.load(home,level);scene.setAir({hour:job.hour==='mua'?'sang':job.hour||'sang',sky:job.hour==='mua'?'mua':'nang',season:null},{now:true,calm:false});mode='deco';
  const k=Math.max(job.size[0]/lotOf(level).w,job.size[1]/lotOf(level).d)*1.25;setMode('deco','new');scene.frameAll({k:Math.min(1,k),yaw:.62,pitch:.86,now:true});openSheet('brief');tone('bloom');teach('job')
 }
 function deliver(){
  drop();const mark=judge(ctx.job,home);if(!mark.done)return;
  const key=ctx.i+1,rate=payOf(ctx.job),old=state.jobs[key]||0,today=gameDate(),daily=!old?false:state.order!==today&&jobOfDay(state,today)===ctx.i,stars=mark.stars,more=Math.max(0,stars-old),pay={xp:0,gold:0};
  if(!old||daily){pay.xp+=rate.xp;pay.gold+=rate.gold}
  const paid=daily?stars:more;pay.xp+=paid*rate.starXp;pay.gold+=paid*rate.starGold;
  const {gift,skin}=ctx.job,before=ranks.map((_,n)=>rankOpen(n,state.level,state.jobs)),waiting=newJobs(state);
  if(!old){state.own[gift]=(state.own[gift]||0)+1;if(skin&&!hasSkin(state,skin))state.skins.push(skin)}
  state.jobs[key]=Math.max(old,stars);if(daily)state.order=today;
  user.coins+=pay.gold;user.xp+=pay.xp;user.nest=state;
  // A hard room that can still win a star waits for its builder.
  const kept=vip()&&stars<3;if(kept)keepDraft(user,ctx.i,JSON.parse(last));else{forgetDraft(user,ctx.i);delete drafts[ctx.i]}
  save();tone(stars>2?'bloomWin':'reward');ctx.over=true;
  openSheet('thanks',view.thanks(ctx.job,stars,pay,old?'':gift,{skin,kept,opened:ranks.map((_,n)=>n).filter(n=>!before[n]&&rankOpen(n,state.level,state.jobs)),next:vip()?newJobs(state).find(i=>!waiting.includes(i)):undefined}))
 }
 function goHome(){
  // A room that could not be kept asks once more before it is left.
  recheck();
  if(vip()&&unsaved&&!ctx.over&&!ctx.sure){ctx.sure=true;tone('error');toast('Phòng này chưa lưu được. Bấm quay lại lần nữa để rời đi và bỏ phần chưa lưu.');return}
  if(free()&&!vip()&&!ctx.over)drafts[ctx.i]=encode(home);
  held=null;ghost=false;shut();enterMine()
 }
 // Once a day a pet from the island drops in and leaves something for a cosy home.
 const visitorPay=()=>{const xp=Math.min(nestPay.guestMost,nestPay.guest+Math.floor(score.total/nestPay.guestPer));return {xp,gold:xp*nestPay.guestGold}};
 function visitor(){
  const el=find('.nsVisitor'),day=gameDate(),here=mine()&&!outing.on()&&mode==='walk'&&!shooting,gift=here&&state.day!==day,n=foundToday(state.finds,day),seek=here&&!gift&&n<finds.most&&!guide?.on;
  el.hidden=!gift&&!seek;el.dataset.do=seek?'seek':'gift';if(el.hidden)return;
  if(seek){el.innerHTML=view.findChip(scene.sky.season,n);return}
  const who=1+[...day].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,3)%(petNames.length-1),pay=visitorPay();
  el.innerHTML=view.petFace(who)+'<span><b>'+petNames[who]+' ghé chơi</b><small>Nhận quà '+money(pay.gold)+' vàng, '+pay.xp+' EXP</small></span>'
 }
 function seek(){if(!scene.toFind()){tone('error');toast(scene.finds?'Chưa có lối đi tới đó.':'Sân đang chật, dọn bớt đồ rồi quay lại nhé.')}else tone('tab',2)}
 function takeGift(){
  const day=gameDate();if(state.day===day)return;
  const pay=visitorPay();state.day=day;user.coins+=pay.gold;user.xp+=pay.xp;keep(true);tone('reward');toast('Khách khen nhà ấm cúng! Bạn nhận '+money(pay.gold)+' vàng và '+pay.xp+' EXP.');visitor();bar()
 }

 // ---- Visits --------------------------------------------------------------------------------
 async function findFriends(){
  if(offline||!visit){toast('Vào mạng để thăm nhà bạn nhé.');return}
  openSheet('friends',view.neighbours(null));
  try{const homes=await neighbours();if(alive&&sheetName==='friends')openSheet('friends',view.neighbours(homes))}
  catch(e){if(alive){shut();toast(e.message||'Chưa tìm được hàng xóm. Thử lại nhé.')}}
 }
 const neighbours=async q=>(await visit({garden:'homes',known:knownFriends(),q})).homes.map(h=>({id:h.id,name:esc(h.name)}));
 // Typing asks once the player pauses, and only the last answer is shown.
 let asking=0;
 function searchFriends(q){
  const turn=++asking;
  setTimeout(async()=>{
   if(turn!==asking||!alive)return;
   try{const homes=await neighbours(q),list=find('.nsNeighbours');if(turn===asking&&alive&&list)list.innerHTML=view.friendRows(homes,q)}
   catch(e){if(turn===asking&&alive)toast(e.message||'Chưa tìm được hàng xóm. Thử lại nhé.')}
  },450)
 }
 async function callOn(id){
  const way=cover({title:'Thăm nhà bạn',say:'Đang gõ cửa…'});
  try{
   const {nest,name:who}=await visit({garden:'home',target:id});if(!alive||way.open)return;
   const next=decode(nest.plan,{level:nest.level}),rest=sips();way.step(.3,'Đang sang nhà '+who+'…');if(!await furnish(way,rest,next.items,.35,.85)||way.open)return;
   way.take(null);rememberFriend(id);shut();outing.cut();level=nest.level;home=next;ctx={kind:'guest',id,name:who,score:nest.score,shine:nest.shine,finds:nest.finds};lane?.keep(id,who,nest);last=picture();past=[];ahead=[];
   scene.leave();scene.view.f=0;onFloor=0;scene.load(home,level);scene.setAir(openSky(),{now:true,calm:false});scene.frameAll({yaw:.62,now:true});setMode('walk');
   way.step(.92);await scene.prepare(rest);if(!alive)return;await way.done();tone('bloom')
  }catch(e){way.close();if(alive)toast(e.message||'Nhà này tạm đóng cửa.')}
 }

 // ---- Next door -----------------------------------------------------------------------------
 // Friends live on the islands beside this one. A bridge leads over, and the
 // walk goes on in the next home as if it were one street.
 const lane=visit&&!offline?neighbourhood({profile:profile??name,visit,known:knownFriends}):null;
 let calls=0,pointed=false;
 async function nextDoor(){
  const at=ctx.id||'',turn=++calls;if(!lane||free())return;
  try{
   const list=await lane.beside(at);if(!alive||turn!==calls||mode!=='walk'||free()||(ctx.id||'')!==at)return;
   const built=scene.neighbours(list.map(({side,id,name:who,nest})=>id?{side,id,key:id+nest.score,label:'Nhà '+esc(who),name:'Nhà '+who,who,nest,home:decode(nest.plan,{level:nest.level}),level:nest.level,finds:nest.finds}:
    {side,id,key:'me',label:'Nhà mình',name:'Nhà mình',home:decode(state.plan,{level:state.level,own:state.own,paid:state.skins}),level:state.level,finds:state.finds}));
   if(!pointed&&list.some(q=>q.id)&&mine()&&!guide.on){pointed=true;toast('Có cầu sang '+list.filter(q=>q.id).map(q=>'nhà '+q.name).join(' và ')+' ở hai bên sân.')}
   await built
  }catch{/* Without neighbours the home stands alone. */}
 }
 function crossTo(n){
  if(outing.riding()){toast('Xuống xe rồi hãy qua cầu nhé.');return}
  outing.cut();if(!scene.cross(n.side,land)){tone('error');toast('Chưa có lối đi tới cây cầu.')}
 }
 function land(n){
  if(!alive||mode!=='walk')return;
  shut();trial=null;past=[];ahead=[];onFloor=0;unsaved=false;level=n.level;
  if(n.id){rememberFriend(n.id);ctx={kind:'guest',id:n.id,name:n.who,score:n.nest.score,shine:n.nest.shine,finds:n.nest.finds};home=decode(n.nest.plan,{level})}
  else{ctx={kind:'mine'};level=state.level;home=decode(state.plan,{level,own:state.own,paid:state.skins})}
  last=picture();scene.walkOn(n,home,level);scene.setAir(openSky(),{calm:false});count();
  dock();bar();drawer();visitor();skyline();tone('bloom');toast(n.id?'Bạn đang ở nhà '+n.who+'. Qua cầu để về.':'Về tới nhà rồi!');nextDoor()
 }

 // ---- Photos ---------------------------------------------------------------------------------
 function shoot(on){
  shut();drop();shooting=on;const el=find('.nsShoot');el.hidden=!on;box.classList.toggle('shooting',on);scene.grid(!on&&mode==='build'&&!scene.view.out);
  if(on)el.innerHTML='<button data-do="unshoot">'+icon('back')+'Xong</button><button data-do="walls" aria-label="Đổi cách xem tường">'+icon('wallcut')+'</button><button data-do="out" aria-label="Xem mái nhà">'+icon('roof')+'</button><button class="go" data-do="snapNow">'+icon('camera')+'Chụp</button>';
  layout();visitor()
 }
 async function snapNow(){
  tone('shutter');const canvas=scene.photo(2);
  try{photoUrl=await photoURL(canvas)}catch(e){toast(e.message||'Không thể lưu ảnh.');return}finally{scene?.afterPhoto()}
  if(alive)openSheet('photo',view.photo(photoUrl))
 }

 // ---- Buttons --------------------------------------------------------------------------------
 const actions={
  back,shut(){shut();tone('close')},undo:()=>jump(past,ahead),redo:()=>jump(ahead,past),
  grow(){drop();openSheet('grow');tone('homes')},jobs(){drop();openSheet('orders');tone('mail')},vip(){drop();guests='vip';openSheet('orders');tone('mail')},
  restart(b){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Xóa phòng này?';return}takeJob(ctx.i,true)},extras(){openSheet('extras');tone('more')},help(){openSheet('help');tone('guide')},brief(){openSheet('brief')},
  more(b){shut();setMode(b.dataset.to)},floor:()=>setFloor(scene.view.f+1),
  walls(){const list=['cut','full','low'],next=list[(list.indexOf(scene.view.walls)+1)%3];scene.set({walls:next});if(mine()){state.look.walls=next;keep()}tone('tab',2);side()},
  out(){drop();scene.set({out:!scene.view.out});if(mode!=='walk')scene.grid(mode==='build'&&!scene.view.out);tone('tab',3);side()},
  swing(){scene.goal.yaw+=Math.PI/2;tone('zoom')},top(){const up=scene.goal.pitch>1.4;scene.goal.pitch=up?.86:1.5;tone('zoom');setTimeout(side,30)},
  cam(){
   cams++;
   const back=camera()!=='back';state.look.cam=back?'back':'free';remember();walkView();if(!back)scene.goal.yaw=scene.near(.62);tone('zoom');side();
   if(!guide.on)toast(back?'Camera tự xoay theo hướng bạn đi.':'Về góc tổng quát.')
  },
  pets(){
   const on=state.look.pets=!state.look.pets;remember();scene.pets(pack());const h=scene.hero;
   if(h){const spot=scene.ways().reach(h.f,h.x,h.z);if(spot)gatherPets(spot,groundAt(home,spot.f,spot.x,spot.z))}
   tone(on?'pan:take':'pan:place');side();toast(on?'Pet ra chơi cùng bạn.':'Pet ở nhà nghỉ, không đi theo nữa.')
  },
  views(){open=!open;tone('more');side()},endErase(){tool='room';tone('back');drawer()},shelves(){query=sieve='';openSheet('catalogue');tone('more')},
  replay(b){shut();guide.start(free()?'job':'home',true,b.dataset.part);easy()},
  lack(){
   asked++;
   const lack=view.lackOf(judge(ctx.job,home));if(!lack.kind){openSheet('brief');return}
   drop();if(mode!=='deco')setMode('deco');
   // A piece that stands in the wrong place is picked up, one that is missing is shown.
   const it=lack.away&&home.items.find(o=>items[o.id].tags.includes(lack.kind)&&!scene.rooms(o.f).at(o.x,o.z)?.inside);
   if(it){if(scene.view.f!==it.f)scene.set({f:it.f});hold(it);tone('pan:take');return}
   tab='can';ask=lack.kind;spots.delete('deco:can');tone('tab',1);drawer()
  },
  purse(){
   const q=held&&ghost?items[held.id]:null,n=q?lacks(q,user):0;tone('more');
   openSheet('purse',view.purseSheet({coins:user.coins,gems:user.gems||0,want:n?{n,kind:kindOf(q),name:q.name.toLowerCase()}:null,topup:site.topup&&!offline,away:!mine()}))
  },
  buy:buyHeld,buySkin(){
   const key=want||skin[mode==='paint'?tab==='f'?'f':'w':'o'],q=view.skinOf(key);if(hasSkin(state,key)||q.only||q.level>state.level||!pay(q))return;
   state.skins.push(key);if(key[0]==='f')laid=key;tone('buy');const worn=trial?.key===key;if(worn)wearTrial();else if(want)wear(key);want='';keep(true);count();bar();drawer();
   if(key[0]==='o'&&worn)toast('Đã gắn '+q.name.toLowerCase()+'. Chạm bức tường khác để gắn thêm.')
  },
  useSkin(){if(!trial)return;tone('apply');wearTrial();drawer()},untry(){untry();want='';tone('back');drawer()},
  shine(){
   const id=held.id,to=(state.shine[id]||0)+1;if(to>2||!spend(shineCost(id,to)))return;
   state.shine[id]=to;told=0;tone('improve');scene.cheer(held,'star');scene.refresh('items');keep(true);count();bar();drawer();toast(items[id].name+' đã lên '+(to+1)+' sao!')
  },
  levelUp,deliver,leaveJob:goHome,gift:takeGift,seek,visit:findFriends,snap:()=>shoot(true),unshoot:()=>shoot(false),snapNow
 };
 // Roofs and ground change the whole home as soon as they are owned.
 function wear(key){untry();if(key[0]==='r'){home.roof=[Number(key.slice(1)),home.roof[1]];scene.refresh('roof')}else{home.ground=Number(key.slice(1));scene.refresh('ground')}done()}
 box.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target.classList.contains('nsVeil')&&sheetName!=='thanks')shut();return}
  if(b.disabled)return;
  const d=b.dataset;
  if(d.pack!==undefined){
   chosen=Number(d.pack);for(const q of box.querySelectorAll('[data-pack]'))q.setAttribute('aria-pressed',q===b);
   const go=find('[data-do=choose]');go.disabled=false;go.textContent='Chọn '+packs[chosen].name;tone('tab',chosen);return
  }
  if(d.do==='choose'){state=nestState({start:chosen});user.nest=state;save();tone('unlock');moveIn(cover({say:'Đang dựng ngôi nhà đầu tiên…'}),()=>teach('home'));return}
  if(d.do){actions[d.do]?.(b);return}
  if(d.mode){if(d.mode!==mode){setMode(d.mode);tone('tab',modes.findIndex(m=>m[0]===d.mode))}return}
  if(d.guests!==undefined){guests=d.guests;tone('tab',guests?1:0);openSheet('orders');return}
  if(d.sieve!==undefined){sieve=d.sieve;tone('tab',1);openSheet('catalogue');find('[data-sieve="'+sieve+'"]')?.focus({preventScroll:true});return}
  if(d.goal){pursue(d.goal,find('.nsSheet').dataset.set);return}
  if(d.tab){
   if(sheetName==='catalogue'){shut();openTab(d.tab);shelve();if(mode==='deco'){tone('tab',1);drop();drawer()}else setMode('deco','same');return}
   untry();
   if(mode==='build'){tool=d.tab;want='';scene.set({out:['roof','ground'].includes(tool)});scene.grid(!scene.view.out);if(scene.view.out)scene.frameAll({pitch:.52,k:.95});hint(tool);side()}
   else if(mode==='paint'){tab=d.tab;facade();hint(paints()+':'+scope[paints()])}
   else openTab(d.tab);
   tone('tab',1);drawer();return
  }
  if(d.scope){rescope(d.scope);return}
  if(d.coin){coin=d.coin;spots.delete('deco:'+tab);tone('tab',coin==='gem'?2:1);drawer();return}
  if(d.away){shut();onBack({door:d.away});return}
  if(d.item){if(sheetName){shut();if(mode!=='deco')setMode('deco')}pick(d.item);return}
  if(d.knob){knob=d.knob;tone('tab',1);drawer();return}
  if(d.step){const k=view.knobs(held,loose())[knob]?knob:'s';turnKnob(k,Number(d.step));tone('adjust',Math.abs(view.knobs(held,loose())[k].at)/6);return}
  if(d.set){drop();tone('tab',2);showSet(d.set);return}
  if(d.try){placeRare(d.try);return}
  if(d.take){takeRare(d.take);return}
  if(d.place){placeRare(d.place);return}
  if(d.tool){handTool(d.tool);return}
  if(d.tint!==undefined){change(it=>{it.c=(it.c>>4)*16+Number(d.tint)});tone('mix');drawer();return}
  if(d.wood!==undefined){change(it=>{it.c=it.c%16+Number(d.wood)*16});tone('mix');drawer();return}
  if(d.roof!==undefined){const shown=trial?.key;untry();home.roof=[home.roof[0],Number(d.roof)];scene.refresh('roof');tone('mix');done();if(shown)tryOn(shown);drawer();return}
  if(d.skin){
   const k=d.skin[0],off=trial?.key===d.skin;tone('tab',1);
   if(k==='f'&&mode==='build')laid=d.skin;
   else if((k==='r'||k==='g')&&usable(d.skin)){want='';wear(d.skin)}
   else{
    if(k==='r'||k==='g')want=off?'':d.skin;else{skin[k]=d.skin;if(k==='f'&&usable(d.skin))laid=d.skin}
    // Touching what is on show takes it off again. A door that is already theirs
    // waits for the wall it goes on.
    if(off||k==='o'&&usable(d.skin))untry();else{tryOn(d.skin);if(!trial&&mode==='paint'&&usable(d.skin))toast(k==='f'?'Sàn ở đây đang là mẫu này rồi. Chạm chỗ khác để lát.':'Tường ở đây đang là mẫu này rồi. Chạm chỗ khác để dán.')}
   }
   drawer();return
  }
  if(d.keep!==undefined){
   const i=Number(d.keep),old=state.saves[i];if(old&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Chắc chưa?';return}
   state.saves[i]={name:levels[level-1].name+' · '+score.total+' điểm',plan:JSON.parse(last)};keep(true);tone('handSave');openSheet('extras');toast('Đã lưu bản thiết kế '+(i+1)+'.');return
  }
  if(d.load!==undefined){drop();adopt(state.saves[d.load].plan);done();shut();tone('homes');toast('Đã đổi sang bản thiết kế '+(Number(d.load)+1)+'. Bấm hoàn tác nếu muốn quay lại.');if(mode==='walk'){scene.leave();arrive()}return}
  if(d.job){takeJob(Number(d.job));return}
  if(d.friend)callOn(d.friend)
 });
 // One step of what the slider turns. A turn goes round, the others end.
 function turnKnob(k,by){
  const {min,max,at}=view.knobs(held,loose())[k],v=k==='r'?(Math.round(at/5)*5+by*5+360)%360:Math.min(max,Math.max(min,at+by*5));
  change(it=>{it[k]=k==='y'?v/100:v})
 }
 // A finger that slides past a right angle is caught by it. Keys and the two
 // buttons still reach every step.
 let sliding=false;
 box.addEventListener('pointerdown',e=>{sliding=!!e.target.dataset?.slide},true);
 box.addEventListener('keydown',()=>{sliding=false},true);
 box.addEventListener('input',e=>{
  if(e.target.dataset.friends){searchFriends(e.target.value.trim());return}
  if(e.target.dataset.find){query=e.target.value;find('.nsFinds').innerHTML=view.finds(finding());return}
  const d=e.target.dataset.slide;if(!d||!held)return;let v=Number(e.target.value);
  if(sliding&&d==='r'&&Math.abs(v-Math.round(v/90)*90)<=5&&v<355){v=Math.round(v/90)*90;e.target.value=v}
  change(it=>{it[d]=d==='y'?v/100:v},true);const text=view.knobText(d,v);e.target.setAttribute('aria-valuetext',text);find('.nsKnobs [aria-pressed=true] b').textContent=text
 });
 box.addEventListener('change',e=>{if(e.target.dataset.slide&&held)after(held)});
 // Tab stays inside an open sheet.
 box.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||!sheetName)return;
  const list=[...find('.nsSheet').querySelectorAll('button:enabled,a[href],input')],first=list[0],end=list.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus()}else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}
 });
 const watch=new ResizeObserver(()=>{if(scene)layout()});watch.observe(box);

 function back(){
  if(arriving){arriving.close();onBack();return}
  // Lessons go on where they were left the next time. Seen again, they just end.
  if(guide?.on){
   const {on}=guide,again=state.guide.includes(on);guide.stop();shut();tone('back');
   if(again){easy();side();return true}
   if(on==='job'){goHome();return true}
   onBack();return
  }
  if(shut()){if(ctx.over)goHome();return true}
  if(shooting){shoot(false);return true}
  if(held){drop();tone('back');return true}
  if(!state){onBack();return}
  if(ctx.kind!=='mine'){goHome();tone('back');return true}
  if(mode!=='walk'){setMode('walk');tone('back');return true}
  onBack()
 }
 let chosen=-1;
 if(state){
  const id=comeBack;comeBack='';
  moveIn(door||cover(),()=>{
   teach('home');
   // Back from another island: open the collection the player came from.
   if(id&&!guide.on&&ladders(state,user).some(l=>l.set.id===id)){setMode('deco');tab='bau';drawer();showSet(id)}
  })
 }else{
  box.innerHTML='<header class="nsHead"><button data-do="back" aria-label="Quay lại">'+icon('back')+'</button><div class="nsHome"><b>Tổ Ấm</b></div></header>'+view.start(packs.map(p=>{const q=decode(p.plan,{level:1,own:p.own});return {score:tally(q,1,{shine:{}}).total,count:q.items.length}}));
  if(door)painted().then(()=>door.take(null).done())
 }
 return {
  back,
  stop(){
   if(!alive)return;
   arriving?.close();guide?.stop();drop();outing?.cut();outing?.stop();alive=false;window.removeEventListener('progresskept',recheck);clearTimeout(hush);clearTimeout(stamped);watch.disconnect();if(photoUrl)releasePhoto(photoUrl);scene?.stop();scene=null;box.remove()
  }
 }
}
