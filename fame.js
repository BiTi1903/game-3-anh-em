import {boards,fame,ladderSize} from './fame-rules.js?v=f5b8d2bf8700';
import {glyph} from './scene-ui.js?v=f5b8d2bf8700';
import {request} from './duels.js?v=f5b8d2bf8700';
import {lookFor} from './closet.js?v=f5b8d2bf8700';
import {fameScene} from './fame-scene.js?v=f5b8d2bf8700';
// Sảnh Danh Vọng: four independent halls. A swipe goes to the next
// hall, a tap on a winner brings them close.
export const halls=boards;
const panoramas={farm:'app/hall-farm.webp',pets:'app/hall-pets.webp',fish:'app/hall-fish.webp',nest:'app/hall-nest.webp'};
const islands={farm:'app/windmill.webp',pets:'app/hatchling.webp',fish:'app/coral.webp',nest:'app/manor.webp'};
const signs={
 heart:'M12 21C2 14 1 8 5 5q4-3 7 1 3-4 7-1c4 3 3 9-7 16Z',
 nest:'M12 2.5L22 11h-2.8v10h-5.2v-6h-4v6H4.8V11H2z',
 farm:'M12 22V11Q1 12 2 3q10 0 10 8 0-9 10-9 0 9.5-9 10V22z',pets:'M12 11.5c3.5 0 6.5 4 6.5 6.7 0 2-1.5 2.8-3 2.8-1.3 0-2.2-.6-3.5-.6S9.8 21 8.5 21c-1.5 0-3-.8-3-2.8 0-2.7 3-6.7 6.5-6.7zM4 9.3a2 2.7 0 1 0 .01 0zM8.8 3.5a2 2.8 0 1 0 .01 0zM15.2 3.5a2 2.8 0 1 0 .01 0zM20 9.3a2 2.7 0 1 0 .01 0z',
 fish:'M22 12c-3 5-7.5 7-11.5 6-2-.5-3.5-1.7-4.7-3.3L2 18.5l1-6.5-1-6.5 3.8 3.8C7 7.7 8.5 6.5 10.5 6c4-1 8.5 1 11.5 6zM16.5 9.6a1.3 1.3 0 1 0 .01 0z'
};
const rankText=mine=>mine[2]??ladderSize+'+';
const heart='<svg class="fameHeart" aria-hidden="true" viewBox="0 0 24 24"><path d="'+signs.heart+'"/></svg>';
const sign=key=>'<svg class="fameSign" aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+signs[key]+'"/></svg>';
const css=c=>'#'+c.toString(16).padStart(6,'0'),places=['Hạng nhất','Hạng nhì','Hạng ba'];
let kept=null;

export function openTable({root,user,profile,offline,esc,tone,toast,onBack,door}){
 const box=document.createElement('div');box.className='fame';
 box.innerHTML='<img class="fameVista" alt=""><canvas class="fameView" aria-hidden="true"></canvas><div class="fameVeil" aria-hidden="true"><i></i></div>'+
  '<header class="fameTop"><button type="button" data-f="back" aria-label="Về sảnh">'+glyph('back')+'</button><div class="fameName" aria-live="polite"><strong></strong><span></span></div><button type="button" class="fameLeft" data-f="hearts"></button></header>'+
  '<div class="fameTags"></div><button type="button" class="fameTurn prev" data-f="prev" aria-label="Sảnh trước">'+glyph('back')+'</button><button type="button" class="fameTurn next" data-f="next" aria-label="Sảnh sau">'+glyph('next')+'</button>'+
  '<footer class="fameDock"><div class="fameMine"><span></span><button type="button" class="fameGo" data-f="list">Top 10</button></div><nav class="fameHalls" aria-label="Các sảnh">'+
  halls.map((h,i)=>'<button type="button" data-hall="'+i+'" aria-label="'+esc(h.hall)+'" style="--hue:'+css(h.color)+'"><img alt="" src="'+islands[h.key]+'"><small>'+esc(h.hall.replace('Sảnh ',''))+'</small></button>').join('')+'</nav></footer>'+
  '<section class="famePanel" hidden></section>';
 root.replaceChildren(box);
 const $=q=>box.querySelector(q),canvas=$('.fameView'),backdrop=$('.fameVista'),panel=$('.famePanel'),tags=$('.fameTags'),veil=$('.fameVeil');
 let data=null,at=0,focus=-1,guest=null,scene=null,alive=true,moving=0,open='',busy=false,failed='';
 const hall=()=>halls[at],rows=()=>data?.boards[hall().key]||[],who=r=>r&&data.people[r[0]];
 const wide=()=>box.clientWidth>box.clientHeight;
 // The clothes are the ones they wear; the pose is theirs, or the one of the hall.
 function dressed(row){
  const p=who(row);if(!p)return null;
  const look=lookFor(p.hero,p.look);
  look[32]=0; // Keep the podium clear without changing the player's outfit.
  if(!look[38])look[38]=hall().pose;
  return {pid:row[0],name:p.name,hero:p.hero,look}
 }

 // ---- Data ---------------------------------------------------------------------------
 async function load(){
  if(offline){failed='Sảnh Danh Vọng cần bản online để xem người đứng đầu.';return}
  if(kept&&kept.profile===profile&&Date.now()-kept.at<60000){data=kept.data;return}
  try{data=await request({op:'fame'});kept={profile,at:Date.now(),data};failed=''}
  catch(e){failed=e.status?e.message:'Chưa tải được bảng danh vọng. Kiểm tra mạng rồi thử lại.'}
 }

 // ---- Words on the page -----------------------------------------------------------------
 function drawTags(){
  tags.innerHTML=[0,1,2].map(i=>{
   const r=rows()[i],p=who(r);
   return p?'<button type="button" class="fameTag place'+(i+1)+(r[0]===data.me?' mine':'')+'" data-spot="'+i+'" aria-label="'+esc(places[i]+': '+p.name+', '+hall().value(r))+'"><i>'+(i+1)+'</i><b'+(p.name.split(/\s+/).some(w=>w.length>10)?' class="long"':'')+'>'+esc(p.name)+'</b><small>'+esc(hall().value(r))+'</small></button>':
    '<span class="fameTag empty place'+(i+1)+'"><i>'+(i+1)+'</i><b>'+(data?'Chờ chủ nhân':'…')+'</b></span>'
  }).join('')
 }
 function drawFrame(){
  const h=hall(),mine=data?.mine[h.key];
  if(box.dataset.hall!==h.key){backdrop.hidden=false;backdrop.src=panoramas[h.key]}
  box.dataset.hall=h.key;box.style.setProperty('--hue',css(h.color));
  $('.fameName strong').textContent=h.hall;$('.fameName span').textContent=h.name;
  $('.fameMine span').innerHTML=failed?'<small>'+esc(failed)+'</small>':!data?'<small>Đang tải bảng danh vọng…</small>':mine?'<small>Hạng của bạn</small><b>'+rankText(mine)+' · '+esc(h.value([0,...mine]))+'</b>':'<small>Hạng của bạn</small><b>Chưa có điểm</b>';
  $('[data-f=list]').textContent=failed&&!offline?'Thử lại':'Top 10';$('[data-f=list]').hidden=offline;
  const left=$('.fameLeft');left.hidden=!data;if(data){left.innerHTML=heart+'<b>'+data.left+'</b>';left.setAttribute('aria-label','Còn '+data.left+' tim để tặng hôm nay')}
  for(const b of box.querySelectorAll('button[data-hall]'))b.setAttribute('aria-pressed',+b.dataset.hall===at);
  drawTags();frame()
 }
 // The scene keeps clear of whatever lies over it.
 let tagWidth=0,tagBottom=0,width=0;
 function frame(){
  const top=$('.fameTop').offsetHeight+4,dock=$('.fameDock').offsetHeight,sheet=panel.hidden?0:panel.offsetHeight,side=panel.hidden?0:panel.offsetWidth;
  if(!open&&tags.firstElementChild){
   width=box.clientWidth;tagWidth=tags.firstElementChild.offsetWidth;
   tagBottom=box.clientHeight-dock-Math.max(...[...tags.children].map(e=>e.offsetHeight))+8
  }
  scene?.view(open&&wide()?{top,right:side,bottom:0,left:0}:{top,right:0,bottom:open?sheet:dock+(wide()?34:8),left:0})
 }
 function show(kind,html){
  open=kind;box.dataset.open=kind;panel.hidden=!kind;panel.className='famePanel '+kind;panel.innerHTML=html||'';frame()
 }

 // ---- A winner up close --------------------------------------------------------------------
 const shown=()=>guest??rows()[focus];
 function card(){
  const r=shown(),p=who(r);if(!p)return;
  const place=rows().indexOf(r),self=r[0]===data.me,note=self?'Đây là bạn!':p.given?'Đã tặng tim hôm nay':data.left?'Còn '+data.left+' tim hôm nay':'Mai lại có tim mới',more=hall().more(r);
  show('card','<button type="button" class="fameClose" data-f="shut" aria-label="Đóng">'+glyph('close')+'</button>'+
   '<div class="fameWho"><i class="place'+(place+1)+'">'+(place+1)+'</i><div><h2>'+esc(p.name)+'</h2><p>Cấp '+p.level+' · '+esc(place?'Hạng '+(place+1):hall().name)+'</p></div></div>'+
   '<dl><div><dt>Thành tích</dt><dd>'+esc(hall().value(r))+'</dd></div>'+(more?'<div><dt>Chi tiết</dt><dd>'+esc(more)+'</dd></div>':'')+'<div><dt>Tim</dt><dd>'+heart+p.hearts+'</dd></div></dl>'+
   '<div class="fameDo"><button type="button" class="fameSide" data-f="before" aria-label="Người trước">'+glyph('back')+'</button><button type="button" class="fameGo" data-f="love"'+(self||p.given||!data.left?' disabled':'')+'>'+heart+'Thả tim</button><button type="button" class="fameSide" data-f="after" aria-label="Người sau">'+glyph('next')+'</button></div><small>'+note+' · Vuốt để xoay nhân vật</small>')
 }
 async function look(i,row=null){
  if(busy||!scene)return;
  if(!row&&!who(rows()[i])){tone('error');return}
  busy=true;
  try{
   // Those below third place borrow the highest podium for a moment.
   if(guest&&!row){guest=null;await scene.stand(0,dressed(rows()[0]))}
   if(row){guest=row;await scene.stand(0,dressed(row))}
   focus=i;scene.focus(i);card()
  }finally{busy=false}
 }
 async function away(){
  focus=-1;scene?.focus(-1);show('');
  if(guest){guest=null;await scene.stand(0,dressed(rows()[0]))}
 }
 function step(way){
  const list=rows(),n=(list.indexOf(shown())+way+list.length)%list.length;tone('tab');n<3?look(n):look(0,list[n])
 }
 async function love(button){
  const r=shown(),p=who(r);if(!p||button.disabled)return;button.disabled=true;
  try{
   const now=await request({op:'heart',to:r[0]});p.hearts=now.hearts;p.given=true;data.left=now.left;tone('reward');scene.love(focus);drawFrame();if(open==='card')card()
  }catch(e){tone('error');toast(e.status?e.message:'Mạng chập chờn, chưa tặng được tim.');if(open==='card')card()}
 }

 // ---- The list of ten ------------------------------------------------------------------------
 function list(){
  const h=hall(),mine=data.mine[h.key];
  show('list','<div class="fameHead"><h2>'+esc(h.name)+'</h2><button type="button" class="fameClose" data-f="shut" aria-label="Đóng">'+glyph('close')+'</button></div><p class="fameHow">'+esc(h.how())+'</p><ol>'+
   (rows().map((r,i)=>'<li><button type="button" data-row="'+i+'"'+(r[0]===data.me?' class="mine"':'')+'><i class="place'+(i+1)+'">'+(i+1)+'</i><span><b>'+esc(who(r).name)+'</b><small>'+esc(h.more(r))+'</small></span><strong>'+esc(h.value(r))+'</strong></button></li>').join('')||'<li class="fameNone">Chưa có ai. Hãy là người đầu tiên!</li>')+
   '</ol>'+(mine&&(mine[2]===null||mine[2]>rows().length)?'<p class="fameSelf">Bạn đang ở hạng '+rankText(mine)+' với '+esc(h.value([0,...mine]))+'.</p>':'')+'<small>Chạm một người để ngắm trang phục. Bảng tính lại mỗi '+fame.minutes+' phút.</small>')
 }

 // ---- From hall to hall ------------------------------------------------------------------------
 async function go(n,sound=true){
  if(!scene||!alive)return;
  const turn=++moving;at=(n+halls.length)%halls.length;focus=-1;guest=null;show('');if(sound)tone('tab');
  veil.firstElementChild.innerHTML=sign(hall().key);veil.classList.add('on');box.classList.add('moving');drawFrame();
  await new Promise(done=>setTimeout(done,190));if(turn!==moving||!alive)return;
  try{await scene.open(hall().key,[0,1,2].map(i=>data&&dressed(rows()[i])))}
  catch(e){console.error(e);if(turn===moving&&alive){toast('Chưa dựng được sảnh này. Hãy thử lại.');veil.classList.remove('on');box.classList.remove('moving')}return}
  if(turn!==moving||!alive)return;
  frame();veil.classList.remove('on');box.classList.remove('moving')
 }
 // Keep labels inside the viewport and away from each other and the dock.
 // All layout measurements happen in frame(), never during animation.
 function place(spots){
  if(open||!width)return;
  const pad=tagWidth/2+3,step=tagWidth+4;
  const centre=Math.max(pad+step,Math.min(width-pad-step,spots[0].x));
  for(const [i,el] of [...tags.children].entries()){
   const s=spots[i],x=i===0?centre:i===1?Math.max(pad,Math.min(centre-step,s.x)):Math.min(width-pad,Math.max(centre+step,s.x));
   const pos=x.toFixed(1)+'px '+Math.min(s.y,tagBottom).toFixed(1)+'px';
   if(el.style.translate!==pos)el.style.translate=pos
  }
 }

 // ---- Touch, mouse and keys ----------------------------------------------------------------------
 const ears=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:ears.signal});
 let drag=null;
 on(canvas,'pointerdown',e=>{if(drag||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,at:performance.now(),far:0};canvas.setPointerCapture(e.pointerId)});
 on(canvas,'pointermove',e=>{
  if(e.pointerId!==drag?.id)return;const dx=e.clientX-drag.x;drag.far=Math.max(drag.far,Math.hypot(dx,e.clientY-drag.y));
  if(focus>=0)scene?.turn((e.clientX-drag.last)*.012);else scene?.nudge(-dx/box.clientWidth);drag.last=e.clientX
 });
 on(canvas,'pointerup',e=>{
  if(e.pointerId!==drag?.id)return;const {x,far,at:since}=drag,dx=e.clientX-x,fast=Math.abs(dx)/Math.max(1,performance.now()-since)>.45;drag=null;scene?.nudge(0);
  if(open==='list'){show('');return}
  if(far<9){const r=canvas.getBoundingClientRect(),i=scene?.at(e.clientX-r.left,e.clientY-r.top)??-1;if(i>=0&&i!==focus){tone('zoom');look(i)}else if(focus>=0&&i<0){tone('back');away()}return}
  if(focus<0&&(Math.abs(dx)>box.clientWidth*.18||fast&&Math.abs(dx)>34))go(at+(dx<0?1:-1))
 });
 on(canvas,'pointercancel',()=>{drag=null;scene?.nudge(0)});
 on(window,'resize',()=>frame());
 on(window,'keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
  const way={ArrowLeft:-1,ArrowRight:1}[e.key];if(!way)return;e.preventDefault();focus>=0?step(way):open||go(at+way)
 });
 function back(){tone('back');if(open==='list'){show('');return}if(focus>=0){away();return}onBack()}
 const acts={
  back,prev:()=>go(at-1),next:()=>go(at+1),shut(){tone('back');open==='list'?show(''):away()},before:()=>step(-1),after:()=>step(1),love,
  hearts(){tone('tab');toast(data.left?'Hôm nay bạn còn '+data.left+' tim. Chạm một người đứng đầu rồi bấm Thả tim.':'Hôm nay bạn đã tặng hết tim. Mai quay lại nhé!')},
  async list(){tone('tab');if(failed){await load();if(!alive)return;drawFrame();if(!failed)go(at,false);return}if(data)list()}
 };
 on(box,'click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const {f,hall:h,spot,row}=b.dataset;
  if(f)acts[f](b);else if(h!==undefined){if(+h!==at)go(+h)}else if(spot!==undefined){tone('zoom');look(+spot)}else if(row!==undefined){tone('zoom');+row<3?look(+row):look(0,rows()[+row])}
 });

 // ---- Opening ------------------------------------------------------------------------------------
 on(backdrop,'error',()=>{backdrop.hidden=true});
 drawFrame();door?.take(()=>onBack()).step(.3,'Đang mời các nhà vô địch…');
 (async()=>{
  await load();if(!alive)return;door?.step(.55,'Đang thắp sáng sảnh…');drawFrame();
  try{scene=fameScene(canvas,{backdrop,onTags:place,onLost(){if(alive){toast('Máy vừa thu hồi bộ nhớ đồ họa. Hãy vào lại sảnh.');onBack()}}})}
  catch(e){console.error(e);door?.close();toast('Máy này chưa mở được cảnh 3D.');onBack();return}
  await go(0,false);if(!alive)return;await door?.done()
 })();
 return {back,stop(){alive=false;moving++;ears.abort();scene?.stop();scene=null;door?.close();root.replaceChildren()}}
}
