// The page over the home: its frame, the bar, the buttons for the view, the dock and the hint line.
import {items,levels,isStair} from './nest-data.js';
import {riseOf} from './nest-rise.js';
import {judge,newJobs} from './nest-orders.js';
import * as view from './nest-view.js';
import {icon,money} from './nest-view.js';
import {nestScene} from './nest-scene.js';
import {outingHTML,outings} from './nest-outing.js';
import {lightsOf} from './nest-dusk.js';
import {guide as guideOf,guideHTML} from './nest-guide.js';

export const modes=[['walk','walk','Dạo chơi'],['deco','sofa','Trang trí'],['build','hammer','Xây nhà'],['paint','brush','Sơn sửa'],['jobs','mail','Đơn khách']];
export const views={
 free:{name:'Tổng quát',next:'back',icon:'cam',hint:'Kéo để dời, dùng hai ngón để phóng và xoay.'},
 back:{name:'Góc thứ ba',next:'first',icon:'chase',hint:'Camera theo sau lưng. Chụm hoặc tách hai ngón để thu phóng.'},
 first:{name:'Góc thứ nhất',next:'free',icon:'eye',hint:'Vuốt để nhìn quanh, gạt cần để đi.'}
};
export function nestPage(app){
 const {ui,user,name,profile,tone,toast,esc,box,find,wide,mine,free,vip,rareNow}=app;
 let marked='';
 function frame(){
  box.innerHTML='<canvas class="nsView" tabindex="0" role="application" aria-label="Ngôi nhà. Kéo để đổi góc nhìn, phím mũi tên để đi hoặc dời món đồ."></canvas>'+
   '<header class="nsHead"></header><div class="nsSide" role="group" aria-label="Góc nhìn"></div><div class="nsBack" role="group" aria-label="Hoàn tác và bạn bè"></div><div class="nsTalk"></div>'+
   '<div class="nsEyes" role="status" hidden><button data-do="peek">'+icon('eye')+'<span><b>Xem bằng góc thứ nhất</b><small>Nhìn từ mắt nhân vật</small></span></button><button data-do="unpeek" aria-label="Đóng gợi ý">'+icon('close')+'</button></div>'+
   '<div class="nsCall" role="status" hidden></div><div class="nsParty" role="group" aria-label="Tiệc" hidden></div>'+
   '<span class="nsSaved" aria-hidden="true" hidden></span><p class="nsHint" role="status" hidden></p><button class="nsVisitor" data-do="gift" hidden></button>'+outingHTML+
   '<section class="nsDrawer" hidden></section><section class="nsTune" aria-label="Bản nhạc" hidden></section><nav class="nsDock" aria-label="Việc trong nhà"></nav><div class="nsShoot" hidden></div><div class="nsVeil" hidden><section class="nsSheet" role="dialog" aria-modal="true" aria-label="Tổ Ấm"></section></div>'+guideHTML;
  ui.scene=nestScene(find('.nsView'),{onCamera(){app.follow();app.gazeTick()},onPlay:app.played,onSky:app.skied,behind:true});
  ui.outing=outings({box,scene:ui.scene,home:()=>ui.home,free:()=>ui.mode==='walk'&&!ui.shooting&&!ui.sheetName&&!ui.recital,tone,toast,parked:app.parked,returned:app.returned,started(it){app.visitor();if(it)app.sitDown(it)},songs:app.openSongs,cross:app.crossTo,borrowed:app.borrowed,sight:app.walkView,act:app.useAt,locked:app.locked,motor:app.motor});
  ui.scene.shines(id=>free()?0:ui.ctx.kind==='guest'?ui.ctx.shine?.[id]||0:ui.state.shine[id]||0);
  ui.guide=guideOf({box,face:view.petFace(1),icon,who:profile??name,look:app.doing,open:app.goTo,spot:app.pointAt,finish:app.taught,refit:layout,tone});
  app.hands(find('.nsView'));
  // scripts/check-nest.mjs asks the picture where a spot of the home is.
  Object.assign(find('.nsView'),{pointOf:ui.scene.screen,yawOf:()=>ui.scene.goal.yaw,heroOf:()=>{const {f,x,z}=ui.scene.hero||{};return {f,x,z}}});
 }
 // Fill a part of the page and keep the player's place in it: what the keyboard
 // was on, and how far every row had been moved. `spots` remembers the rows of
 // panels that are closed, too.
 const spots=new Map();
 const nameOf=el=>{const q=Object.entries(el.dataset)[0];return q?'[data-'+q[0]+'="'+q[1]+'"]':''};
 // Choosing one card out of forty changes two of them: what stays the same is not drawn again.
 function renew(was,now){
  const a=[...was.childNodes],b=[...now.childNodes];
  if(a.length!==b.length||a.some((q,i)=>q.nodeName!==b[i].nodeName)){was.replaceChildren(...b);return}
  a.forEach((q,i)=>{
   const to=b[i];if(q.nodeType!==1){if(q.data!==to.data)q.data=to.data;return}
   if(q.outerHTML===to.outerHTML)return;
   if(/^(INPUT|CANVAS|svg)$/.test(q.nodeName)){q.replaceWith(to);return}
   for(const {name} of [...q.attributes])if(!to.hasAttribute(name))q.removeAttribute(name);
   for(const {name,value} of to.attributes)if(q.getAttribute(name)!==value)q.setAttribute(name,value);
   renew(q,to)
  })
 }
 // `keep` is a first button that stays as it is: one drawn anew under a finger or a
 // mouse that is already down never hears its click.
 function fill(el,html,keep=''){
  if(el.said===html)return;
  const at=document.activeElement,inside=el!==at&&el.contains(at),key=inside&&nameOf(at);
  for(const r of el.querySelectorAll('[data-row]'))spots.set(r.dataset.row,[r.scrollLeft,r.scrollTop]);
  const first=keep&&el.firstElementChild;
  if(first){while(first.nextSibling)first.nextSibling.remove();first.insertAdjacentHTML('afterend',html)}else if(el.said&&html&&!keep){const next=document.createElement('div');next.innerHTML=html;renew(el,next)}else el.innerHTML=keep+html;
  el.said=html;
  for(const r of el.querySelectorAll('[data-row]')){const p=spots.get(r.dataset.row);if(p){r.scrollLeft=p[0];r.scrollTop=p[1]}}
  if(!inside)return;
  for(const q of [key,'[data-tool=done]','[aria-pressed=true]','button:enabled']){const to=q&&el.querySelector(q);to?.focus({preventScroll:true});if(to&&document.activeElement===to)return}
  find('.nsDock [aria-pressed=true]')?.focus({preventScroll:true})
 }
 // Move each row just far enough to show what is chosen.
 function reveal(){
  // A choice just made in a list stays in sight when the price opens below it.
  const card=find('.nsList [data-skin][aria-pressed=true]'),mark=card?ui.mode+card.dataset.skin:'';
  if(mark&&mark!==marked){const l=card.closest('.nsList'),a=card.getBoundingClientRect(),b=l.getBoundingClientRect();if(a.bottom>b.bottom-6)l.scrollTop+=Math.min(a.bottom-b.bottom+6,a.top-b.top-6);else if(a.top<b.top)l.scrollTop-=b.top-a.top+6}
  marked=mark;
  for(const r of box.querySelectorAll('.nsDrawer :is(.nsTabs,.nsScope,.nsDots)')){
   const on=r.querySelector('[aria-pressed=true]');if(!on||r.scrollWidth<=r.clientWidth)continue;
   const a=on.getBoundingClientRect(),b=r.getBoundingClientRect(),edge=Math.min(24,b.width/6);
   if(a.left<b.left+edge)r.scrollLeft-=b.left+edge-a.left;else if(a.right>b.right-edge)r.scrollLeft+=a.right-b.right+edge
  }
 }
 // One button for all lamps, for the owner alone.
 function lamps(){
  if(!mine())return '';
  const {n,lit}=lightsOf(ui.home),text=lit?'Tắt đèn cả nhà':'Bật đèn cả nhà';
  return n?'<button data-do="lights" aria-label="'+text+'" title="'+text+'">'+icon(lit?'bulb':'bulboff')+'</button>':''
 }
 function bar(){
  const head=find('.nsHead');if(!head)return;
  const back='<button data-do="back" aria-label="Quay lại">'+icon('back')+'</button>',purse=view.purse(user),more='<button data-do="extras" aria-label="Thêm">'+icon('more')+'</button>';
  if(free()){
   const mark=judge(ui.ctx.job,ui.home),lack=!mark.done&&view.lackOf(mark);
   fill(head,'<button class="nsHome" data-do="brief"><b>'+ui.ctx.job.name+'</b><small>'+(mark.done?view.starRow(mark.stars)+(mark.stars<3?'Thêm sao':''):'Xem lời khách')+'</small></button>'+(lack?'<button class="nsLack" data-do="lack"><b>'+lack.text+'</b><small>'+lack.more+'</small></button>':'<button class="go" data-do="deliver">Giao phòng</button>')+view.needRow(ui.ctx.job,mark),back)
  }else if(ui.ctx.kind==='guest')fill(head,'<div class="nsHome"><b>Nhà '+esc(ui.ctx.name)+'</b><small>'+levels[ui.level-1].name+' · '+icon('heart')+money(ui.ctx.score)+view.medal(ui.love?.id===ui.ctx.id&&ui.love.medal)+(ui.ctx.locked?' · '+icon('lock')+'Chỉ xem':'')+'</small></div>'+more,back);
  else{
   const next=levels[ui.level],ready=!!riseOf(ui.state,ui.score,user.coins);
   const score='<span class="nsScore">'+money(ui.score.total)+(next?'<span class="nsGoal">/'+money(next.need)+'</span>':'')+(ready?' · ':'')+'</span>';
   fill(head,'<button class="nsHome'+(ready?' ready':'')+'" data-do="grow" aria-label="Nhà cấp '+ui.level+', '+ui.score.total+' điểm ấm cúng. '+(ready?'Lên cấp được rồi':next?'Xem nâng cấp':'Xem điểm của nhà')+'"><b>'+levels[ui.level-1].name+'</b><small>'+icon('heart')+score+view.medal(ui.medal)+(ready?'Lên cấp!':'')+'</small>'+(ready?'<i class="nsRise">'+icon('up')+'</i>':'')+'</button>'+purse+more,back);
   app.watchRise()
  }
  const edit=ui.mode!=='walk'&&ui.ctx.kind!=='guest';
  fill(find('.nsBack'),edit?'<button data-do="undo" aria-label="Hoàn tác" title="Hoàn tác · Ctrl + Z"'+(ui.past.length?'':' disabled')+'>'+icon('undo')+'</button><button data-do="redo" aria-label="Làm lại" title="Làm lại · Ctrl + Y"'+(ui.ahead.length?'':' disabled')+'>'+icon('redo')+'</button>':ui.mode==='walk'&&!free()?lamps()+'<button data-do="beauty" aria-label="Nhà đẹp trong tuần" title="Nhà đẹp trong tuần">'+icon('trophy')+'</button><button data-do="visit" aria-label="Bạn bè'+(ui.links?.asks.length?', có lời mời làm hàng xóm':'')+'" title="Bạn bè"><span>'+icon('friends')+'Thăm nhà</span>'+(ui.links?.asks.length?'<em>'+ui.links.asks.length+'</em>':'')+'</button>':'');
  side()
 }
 function side(){
  const v=ui.scene.view,edit=ui.mode!=='walk',names={cut:['wallcut','Cắt tường'],full:['wallfull','Đủ tường'],low:['walllow','Tường thấp']},b=(k,text,face,more='')=>'<button data-do="'+k+'" aria-label="'+text+'" title="'+text+'"'+more+'>'+face+'</button>';
  // Keep the floor switch handy. Fold the camera controls while building.
  const cam=app.camera(),current=views[cam],blank=edit?'':app.blankAbove();
  const turns=edit?b('swing','Xoay góc nhìn',icon('swing'))+b('top','Nhìn từ trên xuống',icon('top'),' aria-pressed="'+(ui.scene.goal.pitch>1.4)+'"'):'',
   floor=((edit||cam==='free')&&app.floorsSeen().length>1?b('floor','Đang xem '+app.streetFloor().toLowerCase()+(blank?'. Tầng trên còn trống, bấm để xây '+blank:'. Đổi tầng'),(app.streetFloor()==='Sân thượng'?icon('deck'):'<b>T'+(ui.scene.street+1)+'</b>')+(blank?'<small>Xây '+blank+'</small>':'')):''),viewsMenu=(!edit&&cam==='first'?'':b('walls',names[v.walls][1]+'. Đổi cách xem tường',icon(names[v.walls][0]))+(free()&&!vip()?'':b('out','Xem mái nhà',icon('roof'),' aria-pressed="'+v.out+'"')))+
    (edit?'':b('cam',current.name+'. Chuyển sang '+views[current.next].name,icon(current.icon),' data-view="'+cam+'" aria-pressed="'+(cam!=='free')+'"')+(app.equipped()?b('pets',ui.state.look.pets?'Pet đang đi theo. Cho Pet nghỉ':'Pet đang nghỉ. Gọi Pet đi theo',icon('paw'),' aria-pressed="'+ui.state.look.pets+'"'):''));
  const toggle=b('views',ui.open?'Thu gọn góc nhìn':'Thêm góc nhìn',icon('eye'),' aria-expanded="'+ui.open+'"');
  const buttons=ui.mode==='build'?floor+toggle+(ui.open?viewsMenu+turns:''):
   ui.held?turns+toggle+(ui.open?floor+viewsMenu:''):(ui.mode==='walk'&&cam==='free'?v.out&&!ui.fitted?b('locate','Xem trọn ngôi nhà',icon('lot')):v.out||ui.scene.close?b('locate','Xem toàn khu đất',icon('lot')):b('locate','Về vị trí của mình',icon('locate')):'')+floor+viewsMenu+turns;
  fill(find('.nsSide'),buttons);box.classList.toggle('roofed',!!ui.scene.view.out&&ui.mode==='walk')
 }
 function dock(){
  const list=ui.ctx.kind==='guest'?[]:free()?modes.slice(1,4).filter(m=>m[0]!=='build'||ui.ctx.job.build):modes,fresh=mine()&&newJobs(ui.state).length>0;
  fill(find('.nsDock'),list.map(([k,i,t])=>'<button data-mode="'+k+'" aria-pressed="'+(k===ui.mode)+'">'+icon(i)+'<span>'+t+'</span>'+(k==='jobs'&&fresh||k==='deco'&&rareNow()?'<em></em>':'')+'</button>').join(''));
  find('.nsDock').hidden=!list.length
 }
 function hint(key){
  // The panel of the builder explains its own tools, so nothing is said twice.
  const stair=(key==='held'||key==='ghost')&&ui.held&&isStair(ui.held.id),f=ui.held?.f;
  const el=find('.nsHint'),text=ui.mode==='build'?'':stair?
   (ui.home.floors[f+1]?.tiles.size?'T'+(f+1)+' → '+(app.floorName(f+1)==='Sân thượng'?'Sân thượng':'T'+(f+2))+'. Chừa một ô trống ở mỗi đầu thang.':'Vào Xây nhà, chọn T'+(f+2)+' rồi kéo để vẽ phòng phía trên thang.'):
   key==='inside'?'Kéo '+items[ui.held.id].name.toLowerCase()+' vào trong phòng nhé. Đồ ngoài sân chưa được tính.':view.hintOf(key==='walk'&&app.whyLocked()?'look':key,ui.mouse);clearTimeout(ui.hush);
  el.hidden=!text;el.textContent=text;el.dataset.stay=key==='inside'?'1':'';if(text)ui.hush=setTimeout(()=>{el.hidden=true},5200)
 }
 // Panels leave the middle of the home in the middle of what is left.
 function layout(){
  if(!ui.alive||!ui.scene)return;
  box.classList.toggle('roofed',!!ui.scene.view.out&&ui.mode==='walk');
  const land=wide(),at=q=>{const e=find(q);return e&&!e.hidden?e.getBoundingClientRect():null},r=box.getBoundingClientRect(),c=at('.nsView'),panelAt=at('.nsTune')||at('.nsDrawer'),low=panelAt||at('.nsDock');
  ui.scene.inset(ui.shooting?{top:0,right:0,bottom:ui.shooting==='try'?c.bottom-at('.nsShoot').top:0,left:0}:{top:find('.nsHead').getBoundingClientRect().bottom-c.top+(ui.guide?.cover||0),right:land&&panelAt?c.right-panelAt.left:0,bottom:!land&&panelAt?c.bottom-panelAt.top:0,left:0});
  if(ui.closeUp)app.fitHeld();
  app.placeEyes();
  box.style.setProperty('--drawer',(land||!low?0:r.bottom-low.top)+'px');reveal();for(const r of box.querySelectorAll('.nsScope'))more(r)
 }
 // The drawer slides in from a little lower. Measured on the way, it would cover what stands over it.
 box.addEventListener('animationend',e=>{if(e.target.matches?.('.nsDrawer'))layout()});
 // A row that goes on past its edge fades out there.
 function more(r){r.classList.toggle('nsLess',r.scrollLeft>3);r.classList.toggle('nsMore',r.scrollLeft+r.clientWidth<r.scrollWidth-3)}
 box.addEventListener('scroll',e=>{if(e.target.classList?.contains('nsScope'))more(e.target)},{capture:true,passive:true});
 const sizeNote=t=>{const el=find('.nsHint');el.dataset.stay='';if(t){clearTimeout(ui.hush);el.hidden=false;el.textContent=t}else el.hidden=true};
 return {frame,spots,fill,bar,side,dock,hint,layout,sizeNote};
}
