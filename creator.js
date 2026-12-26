import {choose,items} from './wardrobe.js?v=fa2810515abb';
import {symbol} from './symbols.js?v=fa2810515abb';
import {genders,choices,initialLook,player} from './player.js?v=fa2810515abb';
import {options,starterChoices} from './closet.js?v=fa2810515abb';
import {preset} from './preferences.js?v=fa2810515abb';
import {warmPreviews} from './preview-queue.js?v=fa2810515abb';
import {stage,outfitPreviews} from './doll.js?v=fa2810515abb';

const tabs=[
 ['Da','skin',15],['Tóc','hair',7],['Mặt','face',12,10,11,13,40],
 ['Áo','shirt',21,48],['Quần','pants',23],['Giày','shoes',24],
 ['Cảm xúc','pose',37]
];
const views=[['turnL','Nghiêng trái'],['front','Chính diện'],['turnR','Nghiêng phải'],['back','Mặt sau'],['top','Nhìn từ trên'],['zoom','Cận mặt']];
const frames={37:[1.28,.58],13:[1.22,.4],7:[1.31,.74],9:[1.32,.62],10:[1.27,.43],12:[1.3,.6],16:[1.25,.42],17:[1.31,.41],18:[1.3,.55],19:[1.46,.83],20:[1.37,.61],21:[.63,.5],23:[.371,.422],24:[.19,.337],48:[.64,.4]};
const iconsForView=list=>list.map(([k,label])=>'<button type="button" data-camera="'+k+'" aria-label="'+label+'" title="'+label+'">'+symbol(k)+'</button>').join('');
const paint=n=>'#'+n.toString(16).padStart(6,'0');
const pressed=b=>' aria-pressed="'+b+'"';
// What trying on something from each tab sounds like. The rest are plain buttons.
const tries=['','tryHair','','tryClothes','tryClothes','tryShoe',''];
export function createPlayer(root,draft,back,next,tone=()=>{}){
 document.body.dataset.graphics=preset(draft?.graphics);
 const u=draft||player({hero:1,name:'',followName:false,journey:{done:[]}});
 const fitting=new Map([[u.hero,u.look]]);
 root.innerHTML=`<section id="firstFit">
  <div class="firstTitle"><button id="returnGate" type="button" aria-label="Quay lại">${symbol('prev')}</button>
   <h1>Tạo nhân vật</h1><span>1 / 2</span></div>
  <div class="fitView"><canvas aria-label="Kéo để xoay nhân vật"></canvas>
   <div class="angles sideL">${iconsForView(views.slice(0,3))}</div>
   <div class="angles sideR">${iconsForView(views.slice(3))}</div>
   <small id="angleText" aria-live="polite">↔ Kéo để xoay</small>
  </div>
  <div class="sheet">
   <div class="nameRow"><input type="text" id="firstName" maxlength="14" autocomplete="off" placeholder="Tên nhân vật" aria-label="Tên nhân vật">
   <div id="gender" role="group" aria-label="Chọn một nhân vật cho tài khoản"></div></div>
   <div class="firstTabs"></div>
   <div id="firstOptions"></div>
   <p class="warn" role="alert"></p>
   <button id="choosePin" type="button" class="sun">${symbol('key')} Tạo tài khoản ${symbol('next')}</button>
  </div></section>`;
 root.className='editing';
 const $=s=>root.querySelector(s),canvas=$('.fitView canvas'),v=stage(canvas),name=$('#firstName');
 name.value=u.name;let tab=0,x,yaw=0,tilt=0,zoom=false,dir='front';
 let redraw=0,dress=false;
 // Camera, selection, drag and resize can all change in one display frame.
 function repaint(updateLook=false){
  dress||=updateLook;
  if(!redraw)redraw=requestAnimationFrame(()=>{
   redraw=0;
   v.view(yaw,tilt,zoom,dress);
   if(dress){dress=false;v.dress(u.hero,u.look,zoom)}
  })
 }
 const resize=new ResizeObserver(()=>repaint());resize.observe(canvas);
 // A bar that goes on past its edge fades there.
 const bar=$('.firstTabs');
 function edges(){
  bar.classList.toggle('moreLeft',bar.scrollLeft>2);
  bar.classList.toggle('moreRight',bar.scrollLeft+bar.clientWidth<bar.scrollWidth-2)
 }
 bar.onscroll=edges;
 const width=new ResizeObserver(edges);width.observe(bar);
 const tiles=outfitPreviews($('#firstOptions'));
 const warm=setTimeout(warmPreviews,220);
 function done(){clearTimeout(warm);cancelAnimationFrame(redraw);resize.disconnect();width.disconnect();tiles.dispose();v.dispose()}
 function point(k){
  const zoomButton=$('[data-camera=zoom]');
  if(k==='zoom')zoom=!zoom;
  else{
   dir=k;tilt=k==='top'?.48:0;
   yaw=({turnL:-1.04,turnR:1.04,front:0,back:Math.PI,top:-.38})[k]
  }
  root.classList.toggle('closeUp',zoom);
  zoomButton.innerHTML=symbol(zoom?'shrink':'zoom');
  zoomButton.title=zoom?'Toàn thân':'Cận mặt';zoomButton.setAttribute('aria-label',zoomButton.title);
  for(const b of root.querySelectorAll('[data-camera]'))b.setAttribute('aria-pressed',String(b.dataset.camera==='zoom'?zoom:b.dataset.camera===dir));
  $('#angleText').textContent=k==='zoom'?(zoom?'Cận mặt':'Toàn thân'):views.find(([id])=>id===k)[1];
  repaint()
 }
 $('.fitView').onclick=e=>{const b=e.target.closest('[data-camera]');if(b)point(b.dataset.camera)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX};
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  const dx=(e.clientX-x)*.018;x=e.clientX;yaw+=dx;repaint();
  if(dir){$('[data-camera='+dir+']').setAttribute('aria-pressed','false');dir='';$('#angleText').textContent='Xoay tự do'}
 };
 function previews(){
  for(const el of root.querySelectorAll('.cuts canvas')){
    const {slot,index}=el.parentElement.dataset;
    const look=u.look.slice();
    if([7,9,10,12,16,17].includes(+slot)){look[19]=0;look[20]=0;look[18]=0}
    if(+slot===19)look[20]=0;
    if(+slot===20)look[19]=0;
    if(+slot===24)look[23]=0;
    if(+slot===23)look[24]=0;
    look[+slot]=+index;
    const angle=+slot===7&&+index===6?1.17:-.15;
    el.dataset.look=JSON.stringify([u.hero,look,angle,frames[slot]||false])
  }
  tiles.update()
 }
 function show(updateLook=true){
  root.dataset.theme=u.hero===1?'ocean':'peach';
  if(!$('#gender').childElementCount)$('#gender').innerHTML=choices.map(h=>'<button data-h="'+h+'"'+pressed(h===u.hero)+'>'+symbol(h===1?'boy':'girl')+genders[h]+'</button>').join('');
  if(!$('.firstTabs').childElementCount)$('.firstTabs').innerHTML=tabs.map(([label,icon],n)=>'<button data-t="'+n+'" aria-label="'+label+'" title="'+label+'"'+pressed(n===tab)+'>'+symbol(icon)+'<span>'+label+'</span></button>').join('');
  for(const b of $('#gender').children)b.setAttribute('aria-pressed',String(+b.dataset.h===u.hero));
  for(const b of $('.firstTabs').children)b.setAttribute('aria-pressed',String(+b.dataset.t===tab));
  const list=$('#firstOptions');
  list.innerHTML=tabs[tab].slice(2).map(slot=>{
   const o=options[slot-7],index=u.look[slot],colors=o.colors;
   const order=slot===15?[6,1,7,0,8,9,2,10,3,11,12,4,13,14,5,15]:starterChoices(u.hero,slot);
   return '<div class="part"><p>'+o.name+' <b>'+o.list[index]+'</b></p><div class="'+(slot===15?'skinGrid':colors?'inks':'cuts')+'">'+order.map(i=>{
    const swatch=colors?.[i],label=o.list[i];
    return '<button data-slot="'+slot+'" data-index="'+i+'" aria-label="'+o.name+' · '+label+'" title="'+label+'"'+pressed(i===index)+'>'+
     (colors?'<i style="--paint:'+(swatch?paint(swatch):'linear-gradient(135deg,#e5f2ff 46%,#cf5767 46% 54%,#fff 54%)')+'"></i>'+(slot===15?label:''):'<canvas width="100" height="100" aria-hidden="true"></canvas>')+'</button>'
   }).join('')+'</div></div>'
  }).join('');
  repaint(updateLook);previews()
 }
 $('.sheet').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {h,t,slot,index}=b.dataset;
  if(h!==undefined){
   if(u.hero===+h)return;
   u.hero=+h;
   if(!fitting.has(u.hero))fitting.set(u.hero,initialLook(u.hero));
   u.look=fitting.get(u.hero);
   zoom=false;point('front')
  }else if(t!==undefined){
   if(tab===+t)return;
   tab=+t;$('#firstOptions').scrollTop=0;
   zoom=false;point('front')
  }else if(slot!==undefined){
   if(b.getAttribute('aria-pressed')==='true')return;
   if(tries[tab])tone(tries[tab]);
   u.look=choose(u.look,+slot,items(+slot)[+index]);fitting.set(u.hero,u.look);
   if(+slot===20&&+index)u.look[19]=0;
   if(+slot===19&&+index)u.look[20]=0;
   if(+slot===7&&u.look[19]===1)u.look[19]=0;
   if(+slot===7&&+index===6)point('turnR');
   const part=b.closest('.part');
   part.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
   b.setAttribute('aria-pressed','true');
   part.querySelector('p b').textContent=options[slot-7].list[index];
   repaint(true);
   if($('#firstOptions').childElementCount>1)previews();
   return
  }else return;
  show(t===undefined);
  if(t!==undefined)b.scrollIntoView({block:'nearest',inline:'center'})
 };
 $('#returnGate').onclick=()=>{done();back()};
 $('#choosePin').onclick=()=>{
  u.name=name.value.replace(/[<>\x00-\x1f]/g,'').trim();
  if(!u.name){tone('error');$('.warn').textContent='Đặt tên nhân vật trước nhé!';name.focus();return}
  u.looks={[u.hero]:u.look};
  tone('tableReady');done();next(u)
 };
 name.oninput=()=>$('.warn').textContent='';
 name.onkeydown=e=>{if(e.key==='Enter')name.blur()};
 show();edges();$('[data-camera=front]').setAttribute('aria-pressed','true')
}
