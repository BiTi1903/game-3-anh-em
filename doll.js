import {confirmPurchase} from './purchase.js?v=1ec2045ae943';
import {setCount,outfitSet,buySet,matchingSet} from './outfit-sets.js?v=1ec2045ae943';
import {petLevel,harvestGoals} from './farm.js?v=1ec2045ae943';
import {initialLook,petMilestones,evolution} from './player.js?v=1ec2045ae943';
import {suggestions,recover} from './collection.js?v=1ec2045ae943';
import * as T from './three.module.min.js?v=1ec2045ae943';
import {petAction,petLine,petFrame} from './pets.js?v=1ec2045ae943';
import {studio} from './models.js?v=1ec2045ae943';
import {rendererFor,software,lowPower} from './render.js?v=1ec2045ae943';
import {options,fits,radiant,lookFor,outfitOrder,priceOf} from './closet.js?v=1ec2045ae943';
import {symbol} from './symbols.js?v=1ec2045ae943';
import {items,selected,choose,access} from './wardrobe.js?v=1ec2045ae943';
import {ic,names} from './art.js?v=1ec2045ae943';

// Cache only small, final thumbnails. Never keep live WebGL scenes here.
const swatches=new Map();
export function stage(canvas,thumb=false,tile=false){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,20);
 const renderer=thumb?software(canvas,true):rendererFor(canvas,true,{antialias:!lowPower()});
 const S=studio({compact:thumb||lowPower()||document.body.dataset.graphics!=='detail'&&!!canvas.closest('.mirror'),
  redraw:!thumb&&!lowPower()&&!renderer.cpu?render:undefined});
 const light=new T.DirectionalLight(0xfff1dc,1.76);light.position.set(3.2,7.2,6.2);
 const rim=new T.DirectionalLight(0xcde4f3,.92);rim.position.set(-4.5,4.2,-5.5);
 const bounce=new T.DirectionalLight(0xffe0d2,.41);bounce.position.set(2.5,-2.5,3.5);
 scene.add(light,rim,bounce,new T.HemisphereLight(0xf6fbff,0xffe5d7,1.5));
 let displayPose=0;
 function poseAngle(pose){
  if(pose===17)return -1.92;
  if(pose!==15)return 0;
  if(reduced||thumb)return .65;
  const t=Math.min(1,(stamp%4200)/2400);
  return Math.PI*2*t*t*(3-2*t)
 }
 let model,angle=-.15,zoom=false,tilt=0,bounds,lastSize='',frame=0,stamp=0;
 const lobby=canvas.parentElement?.id==='hero';
 const others=new Map();
 let lineup=[],self=0;
 // Reuse each rig across heartbeats, changing it only when the seat's outfit changes.
 function group(members,me){
  lineup=members;self=me;
  const active=new Set(members.map(p=>p.id));
  for(const [id,other] of others)if(!active.has(id)||id===me){
   S.clear(other.a);other.a.removeFromParent();others.delete(id)
  }
  for(const p of members){
   if(p.id===me)continue;
   const key=p.hero+':'+p.look;
   const old=others.get(p.id);if(old?.key===key)continue;
   if(old){S.clear(old.a);old.a.removeFromParent()}
   const other=S.chef(scene,p.hero,p.look,'',true,false);
   other.key=key;others.set(p.id,other)
  }
  canvas.dataset.players=members.length;
  render()
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const idle=lobby&&!reduced&&!renderer.cpu;
 const interval=renderer.cpu?90:lowPower()?64:lobby?48:32;
 let lastPose='',transition;
 const joints=actor=>[actor.top,...actor.limbs];
 function tweenPose(now){
  const {from,to,start}=transition;
  const t=Math.max(0,Math.min(1,(now-start)/380));
  const ease=t*t*(3-2*t);
  joints(model).forEach((part,i)=>part.quaternion.slerpQuaternions(from[i],to[i],ease));
  if(t===1)transition=null
 }
 function render(){
  if(!model)return;
  const w=tile?100:canvas.clientWidth||350,h=tile?100:canvas.clientHeight||360;
  const crop=Array.isArray(zoom)?zoom:null;
  const scale=model.a.scale.y;
  const focus=zoom&&!crop;
  const target=crop?crop[0]:focus?scale*1.37:(bounds.max.y+bounds.min.y)/2;
  const width=Math.max(Math.abs(bounds.max.x),Math.abs(bounds.min.x),Math.abs(bounds.min.z),Math.abs(bounds.max.z));
  const half=(bounds.max.y-bounds.min.y)/2;
  const petView=model.a.name==='pet';
  const span=crop?petView&&!tile&&crop[1]>=1?Math.max(.76,crop[1]*.72):crop[1]:focus?Math.max(.85*scale,bounds.max.y-target+.06):Math.max(half*1.13,1.02);
  const margin=canvas.closest?.('.fitView')?Math.min(w*.22,54):0;
  const need=others.size?(lineup.length-1)*.72+.88:crop?(petView?crop[1]:tile?span:.39):focus?Math.max(.77,scale*.73):width*1.11;
  const a=Math.max(span,need*h/(w-2*margin),tilt&&!crop?Math.hypot(half,width)*1.08:0);
  cam.left=-a*w/h;cam.right=-cam.left;cam.top=a;cam.bottom=-a;
  cam.position.set(0,(lobby?bounds.min.y+a*.92:target)+4*Math.sin(tilt),4*Math.cos(tilt));cam.rotation.x=-tilt;
  cam.updateProjectionMatrix();model.a.rotation.y=angle+poseAngle(displayPose)+(idle?Math.sin(stamp*.00085)*.14:0);
  if(lobby){
   for(const [i,p] of lineup.entries()){
    const rig=p.id===self?model:others.get(p.id);
    const offset=i-(lineup.length-1)/2;
    rig.a.position.x=offset*1.44;
    rig.a.position.z=-Math.abs(offset)*.25;
    rig.a.rotation.y=poseAngle(p.look?.[38])-offset*.15+(idle?Math.sin(stamp*.00085+i)*.09:0);
    if(p.id!==self&&idle&&!lowPower()){
     rig.top.position.y=1.306+.008*Math.sin(stamp*.00245+i)
    }
   }
   if(!others.size)model.a.position.x=model.a.position.z=0
  }
  if(lastSize!==w+','+h){
   lastSize=w+','+h;
   renderer.setPixelRatio(Math.min(lowPower()?1:renderer.cpu||lobby?1.5:2,window.devicePixelRatio||1));renderer.setSize(w,h,false)
  }
  for(const o of others.values())o.animate?.(stamp/1000);
  if(idle&&model.top){
   // Soft idle pose, independent of accessory animations or manual rotation.
   const breath=Math.sin(stamp*.00245);
   model.top.position.y=1.306+.008*breath;
   model.top.rotation.y=(displayPose===17?.88:0)+.065*Math.sin(stamp*.00121);
   model.a.position.y=.005*(1+breath)
  }
  renderer.render(scene,cam)
 }
 function animate(now){
  if(!canvas.isConnected)return;
  frame=requestAnimationFrame(animate);
  if(document.hidden||now-stamp<interval||!canvas.clientWidth||lobby&&document.querySelector('dialog[open]'))return;
  if(transition){
   tweenPose(now);
   if(!transition&&!model.animated&&!model.a.animated&&!idle)cancelAnimationFrame(frame)
  }
  stamp=now;(model.animate||model.a.animate)?.(now/1000);render()
 }
 function dress(i,l,face=false,armed=false){
  const pose=i+'|'+l+'|'+armed;
  if(model&&lastPose===pose&&!thumb){zoom=face;render();return}
  const from=!thumb&&!reduced&&model?.limbs&&canvas.closest('.posesView')?
   joints(model).map(part=>part.quaternion.clone()):null;
  transition=null;
  lastPose=pose;cancelAnimationFrame(frame);
  if(model){S.clear(model.a);model.a.removeFromParent()}
  model=i===-1?{a:S.petModel(scene,l[32],l[51])}:S.chef(scene,i,l,'',true,armed);
  displayPose=i===-1?0:l[38];
  if(displayPose===15)model.animated=true;
  bounds=new T.Box3().setFromObject(model.a);zoom=face;
  if(from&&model.limbs){
   const start=performance.now();
   transition={from,to:joints(model).map(part=>part.quaternion.clone()),start};
   tweenPose(start)
  }
  render();
  if(!thumb&&(transition||model.animated||model.a.animated||idle)&&(!reduced||i===-1))frame=requestAnimationFrame(animate)
 }
 return {dress,group,resize:render,interact:k=>petAction(model.a,k),view(yaw,pitch,close){angle=yaw;tilt=pitch;zoom=close;if(!tile)render()},turn(dx){angle+=dx;render()},front(back=false){angle=back?Math.PI-.15:-.15},dispose(){cancelAnimationFrame(frame);S.dispose(scene);renderer.dispose();renderer.forceContextLoss()}}
}
export function portrait3d(el,i,look,armed=false,tile=false){
 const tmp=document.createElement('canvas'),v=stage(tmp,true,tile);v.dress(i,look,false,armed);
 el.getContext('2d').drawImage(tmp,0,0,el.width,el.height);v.dispose()
}

export function dressing({section='closet',target,quests,user,refresh,panel,close,toast,tone}){
 const modal=document.querySelector('#modal'),$=q=>modal.querySelector(q);
 const owner=user;
 let hero=user.hero,viewOnly=false,previousFit;
 const store=section==='store',pets=section==='pets',poses=section==='poses',ward=!pets&&!poses&&!store;
 let ideas,ideaIndex=0;
 let catalog=false,history=[],favorites=Array.isArray(user.favorites)?user.favorites.slice(0,4):[];
 let setView=store&&target?.item===undefined,setIndex=target?.index??setCount-1;
 let previewStage=evolution(user);
 let saved=lookFor(hero,target?.base||user.look),slot=pets?32:poses?38:target?.slot??21,focus=false;
 let sample=target?.item===undefined?saved:choose(saved,slot,items(slot)[target.item]);
 const title=store?'Cửa hàng':pets?'Pet của bạn':poses?'Tạo dáng':'Thời trang';
 const saveLabel=pets?'Lưu Pet':poses?'Lưu dáng':'Mặc ngay';
 panel(title,'<section class="closet"><div class="mirror"><canvas aria-label="Xoay nhân vật 3D"></canvas><button data-room="zoom">Cận mặt</button><button data-room="photo" aria-label="Chụp ảnh" title="Chụp ảnh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 6h5l2-3h6l2 3h5v14H2Z"/><circle cx="12" cy="13" r="4"/></svg></button><small>↔ Xoay</small><b></b><i class="glints"></i></div><div class="drawers"><div id="categories10"></div><div id="types10"></div><div id="swatch10"></div><div class="wardBuy"></div></div></section>','doll',true);
 modal.classList.add('custom10',hero===1?'oceanWard':'peachWard',section+'View');
 if(ward||store){
  $('.mirror').insertAdjacentHTML('beforeend','<button data-room="previewHero">Xem mẫu '+(hero?'nữ':'nam')+'</button>');
  $('.exit').insertAdjacentHTML('beforebegin','<button class="chooseHands">Tay bếp</button>');
  $('.chooseHands').onclick=async()=>{
   const {handRoom}=await import('./hand-room.js?v=1ec2045ae943');
   if(!modal.open||!canvas.isConnected)return;
   dispose();
   handRoom({user,quests,panel,close,save:refresh,toast,tone,store,back:()=>dressing({section,quests,user,refresh,panel,close,toast,tone})})
  }
 }
 const canvas=$('.mirror canvas'),v=stage(canvas);
 const mini=document.createElement('canvas'),thumb=stage(mini,true,true);
 let x,disposed=false,job=0,visibility,dragFrame=0,turn=0;
 const filter=document.createElement('select');
 filter.className='itemFilter';filter.setAttribute('aria-label','Lọc vật phẩm');
 filter.innerHTML='<option value="">Tất cả</option><option value="owned">Đã có</option><option value="sale">Có bán</option><option value="locked">Nhiệm vụ</option>';
 if(ward){
  filter.prepend(new Option('Chọn lọc','featured'));filter.value='featured'
 }
 if(ward||store)$('.chooseHands').before(filter);
 const simple={21:[4,5],23:[5],19:[5],20:[3],25:[2],27:[3],22:[12,13,15],47:[12,13,15]};
 function filterItems(){
  filter.hidden=viewOnly||!!ideas||catalog&&!setView;
  const host=$('#swatch10');
  host.querySelector('.emptyFilter')?.remove();
  let count=0;
  for(const b of host.querySelectorAll('button[data-opt]')){
   // Keep the full catalogue available for old purchases and saved outfits.
   const featured=filter.value==='featured'&&!filter.hidden;
   b.hidden=featured?!setView&&!!simple[slot]?.includes(+b.dataset.opt)&&!b.classList.contains('set'):
    !!filter.value&&!filter.hidden&&filter.value!==b.dataset.state;
   if(!b.hidden)count++
  }
  const empty=!count&&filter.value&&!filter.hidden;
  $('.wardBuy').hidden=!!empty;
  $('.mirror').classList.toggle('noMatch',!!empty);
  if(empty)host.insertAdjacentHTML('beforeend','<p class="emptyFilter">Không có món phù hợp. Chọn Tất cả để xem lại.</p>')
 }
 filter.onchange=()=>{
  filterItems();
  const host=$('#swatch10');
  host.scrollTop=0;
  if(!host.querySelector('button.set:not([hidden])'))host.querySelector('button[data-opt]:not([hidden])')?.click()
 };
 function syncAction(){
  const buy=$('.wardBuy');
  if(viewOnly){
   buy.innerHTML='<strong>Chỉ xem mẫu '+(hero?'nam':'nữ')+'</strong>'+btn('previewHero',0,'Về nhân vật của tôi');
   return
  }
  const active=$('#swatch10 button.set:not([hidden])');
  if(filter.value&&!filter.hidden&&!active){
   const first=$('#swatch10 button[data-opt]:not([hidden])');
   if(first)first.click();
   return
  }
  const offer=buy.querySelector('[data-room=buy],[data-room=wearSet],button:disabled:not([data-room])');
  if(!offer||!quests)return;
  if(offer.disabled||offer.textContent.includes('Thiếu')){
   offer.disabled=false;offer.dataset.room='earn';
   offer.textContent=offer.textContent.trim()+' · Nhiệm vụ ›'
  }
 }
 function offerState(el,a){
  el.dataset.state=a.owned?'owned':a.price?'sale':'locked'
 }
 function buyLabel(price){
  return price>user.coins?'Thiếu '+(price-user.coins)+' vàng':'Mua · '+price+' vàng'
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX};
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  turn+=(e.clientX-x)*.018;x=e.clientX;
  if(!dragFrame)dragFrame=requestAnimationFrame(()=>{v.turn(turn);turn=dragFrame=0})
 };
 const resize=new ResizeObserver(()=>{if(!disposed)v.resize()});resize.observe(canvas);
 function dispose(){
  if(disposed)return;disposed=true;cancelAnimationFrame(dragFrame);visibility?.disconnect();cancelAnimationFrame(job);resize.disconnect();observer.disconnect();v.dispose();thumb.dispose()
 }
 const observer=new MutationObserver(()=>{if(!modal.open||!canvas.isConnected)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 if(pets){
  $('#categories10').innerHTML='<button data-room="farm">🌱 Nông trại</button><span></span>';
  $('[data-room=zoom]').dataset.room='pet';$('[data-room=pet]').textContent='Vuốt ve';
  $('[data-room=photo]').dataset.room='play';$('[data-room=play]').textContent='Chơi đùa';
  canvas.onclick=()=>{if(v.interact('pet'))toast(petLine(sample[32]))}
 }
 const btn=(k,id,txt,on=false)=>'<button data-room="'+k+'" data-opt="'+id+'" class="'+(on?'set':'')+'">'+txt+'</button>';
 const sections=[
  {name:'Quần áo',icon:'shirt',groups:[3,5]},
  {name:'Tóc & mặt',icon:'face',groups:[0,1,2]},
  {name:'Phụ kiện',icon:'extra',groups:[4,9,7]}
 ];
 const frames={7:[1.3,.77],9:[1.32,.64],10:[1.29,.44],12:[1.3,.61],13:[1.22,.4],16:[1.26,.46],17:[1.32,.45],18:[1.29,.53],19:[1.48,.83],20:[1.42,.72],21:[.61,.53],23:[.36,.45],24:[.195,.36],25:[1.2,.57],26:[.75,.37],27:[.68,.55],28:[.83,1.06],33:[1.29,.58],37:[1.28,.58],39:[1.26,.58],40:[1.21,.37],41:[1.19,.6],42:[.72,.33],43:[1.54,.83],48:[.64,.38]};
 function tiles(list){
  cancelAnimationFrame(job);job=0;visibility?.disconnect();
  const root=$('#swatch10'),canvases=root.querySelectorAll('canvas'),queue=[],base=sample;
  function draw(){
   job=0;
   if(disposed)return;
   const end=performance.now()+6;
   while(queue.length){
    const el=queue.shift();
    if(!el.isConnected)continue;
    if(el.parentElement.hidden){visibility?.observe(el);continue}
    const n=+el.parentElement.dataset.opt;
    const l=ideas?ideas[n].look.slice():setView?outfitSet(user,n,saved).look:catalog?(recover(user,base,favorites[n])):choose(base,slot,list[n]);
    if(![29,30,31].includes(slot))l[29]=l[30]=l[31]=0;
    l[50]=0;l[51]=0;
    if(!pets)l[32]=0;
    if(slot!==38)l[38]=0;
    if(!ideas&&[7,9,10,12,13,16,17].includes(slot))l[1]=l[19]=l[20]=l[18]=l[34]=l[43]=0;
    const frame=ideas||catalog||setView?false:pets?petFrame(l[32],0,true):frames[slot]||false;
    const key=[hero,pets,slot,frame,l].join('|');
    const cached=swatches.get(key);
    if(cached){
     swatches.delete(key);swatches.set(key,cached);
     el.getContext('2d').drawImage(cached,0,0);continue
    }
    thumb.view(ideas?-.16:pets?-.15:[27,28].includes(slot)?Math.PI-.12:[25,39,41].includes(slot)?.8:-.12,0,frame);
    thumb.dress(pets?-1:hero,l,frame);
    el.getContext('2d').drawImage(mini,0,0,100,100);
    const copy=document.createElement('canvas');copy.width=copy.height=100;
    copy.getContext('2d').drawImage(el,0,0);
    if(swatches.size>=72)swatches.delete(swatches.keys().next().value);
    swatches.set(key,copy);
    if(performance.now()>end)break
   }
   if(queue.length)job=requestAnimationFrame(draw)
  }
  if(!window.IntersectionObserver){queue.push(...canvases);job=requestAnimationFrame(draw);return}
  visibility=new IntersectionObserver((entries,observer)=>{
   if(disposed||observer!==visibility)return;
   for(const entry of entries)if(entry.isIntersecting){
    observer.unobserve(entry.target);queue.push(entry.target)
   }
   if(queue.length&&!job)job=requestAnimationFrame(draw)
  },{root});
  for(const el of canvases)visibility.observe(el)
 }
 function swap(next){
  if(saved.join()!==next.join()){history.push(saved);if(history.length>24)history.shift()}
  saved=sample=next;focus=false;v.front();update(true)
 }
 function shopTabs(){
  const tabs=[21,23,24,28],extra=[7,43,41,42,44];
  const names={23:'Quần váy',24:'Giày',41:'Khuyên',42:'Dây đá',43:'Vương miện',44:'Lắc tay'};
  const tab=k=>btn('slot',k,names[k]||options[k-7].name,!setView&&slot===k);
  $('#types10').innerHTML=!setView&&extra.includes(slot)?
   btn('slot',21,'‹ Áo')+extra.map(tab).join(''):
   btn('outfits',setIndex,'✦ Set',setView)+tabs.map(tab).join('')+btn('slot',7,'Phụ kiện')
 }
 function showIdeas(redraw){
  const item=ideas[ideaIndex];
  sample=item.look;
  const host=$('#swatch10');
  if(redraw){
   $('#types10').innerHTML=btn('return',0,'‹ Trở lại')+'<strong></strong>';
   host.className='illustrated looks';
   host.innerHTML=ideas.map(({name,price},i)=>btn('idea',i,'<canvas width="100" height="100"></canvas><span>'+name+'<small>'+(price?'Set · '+price+' vàng':'Có sẵn')+'</small></span>')).join('');
   host.scrollTop=0;tiles([])
  }
  for(const el of host.children){
   const i=+el.dataset.opt,on=ideaIndex===i;
   offerState(el,{owned:!ideas[i].price,price:ideas[i].price});
   el.classList.toggle('set',on);el.setAttribute('aria-pressed',String(on))
  }
  filterItems();
  const chosen=items(slot)[selected(saved,slot)].name;
  $('#types10 strong').textContent=item.index!=null?'Trọn bộ · '+item.name:[21,23,24,28,43].includes(slot)&&chosen!=='Không'?'Phối với '+chosen:'Gợi ý từ tủ đồ';
  $('.mirror b').textContent=item.name;
  $('.wardBuy').innerHTML=item.price?btn('ideaShop',item.index,'Xem Set · '+item.price+' vàng'):
   btn('style',0,'Chỉnh tiếp')+btn('style',1,'♡ Lưu bộ')+btn('style',2,ic('check')+'Mặc ngay');
  $('[data-room=zoom]').textContent=focus?'Toàn thân':'Cận mặt';
  $('.mirror').classList.toggle('faceView',focus);
  v.dress(hero,sample,focus)
 }
 function showSet(redraw){
  const pack=outfitSet(user,setIndex,saved);
  sample=pack.look;
  if(redraw){
   if(store)shopTabs();
   else if(viewOnly)$('#types10').innerHTML=btn('outfits',setIndex,'Bộ sưu tập',true);
   else $('#types10').innerHTML=btn('outfits',setIndex,'✦ Thử Set',true)+btn('category',10,'♡ Bộ đã lưu');
   const host=$('#swatch10');
   host.className='illustrated looks';
   host.innerHTML=Array.from({length:setCount},(_,rank)=>{
    const i=setCount-1-rank;
    const item=outfitSet(user,i,saved);
    const info=viewOnly?'Chỉ xem':item.price?item.price+' vàng':'Đã có';
    return btn('outfits',i,'<canvas width="100" height="100"></canvas><span>'+item.name+'<small>'+info+'</small></span>',i===setIndex)
   }).join('');
   host.scrollTop=0;tiles([])
  }
  for(const el of $('#swatch10').querySelectorAll('button[data-opt]')){
   if(redraw){
    const item=outfitSet(user,+el.dataset.opt,saved);
    offerState(el,{owned:!item.price,price:item.price});
    el.classList.toggle('worn',!viewOnly&&!item.price&&item.look.join()===user.look.join())
   }
   const on=+el.dataset.opt===setIndex;
   el.classList.toggle('set',on);el.setAttribute('aria-pressed',String(on))
  }
  filterItems();
  $('.mirror b').textContent=viewOnly?pack.name:store?user.coins+' vàng':pack.name;
  $('.mirror small').textContent=viewOnly?'↔ Xoay':(6-pack.missing.length)+'/6 món · ↔ Xoay';
  $('.wardBuy').innerHTML=ward&&pack.price?btn('goStore',setIndex,ic('coin')+'Mua Set · '+pack.price+' vàng'):btn('wearSet',setIndex,pack.price?ic('coin')+buyLabel(pack.price):'Mặc cả Set');
  $('.mirror').classList.remove('faceView');
  $('[data-room=zoom]').textContent=focus?'Toàn thân':'Cận mặt';
  v.dress(hero,sample,focus)
 }
 function update(redraw=false){
  const o=options[slot-7],list=items(slot),i=selected(sample,slot),cost=access(user,slot,list[i]);
  $('.mirror b').textContent=store?user.coins+' vàng':pets?(items(32)[sample[32]]?.name||'Pet'):'★ '+(1+(sample[50]||0));
  $('.mirror').style.setProperty('--hue',hero?'#1474a4':'#9a4e96');
  $('.glints').hidden=pets?!sample[32]||previewStage===0:!setView&&!radiant(sample);
  if(ward&&redraw){
   $('#categories10').innerHTML=btn('outfits',setIndex,symbol('shirt')+'Set',setView||catalog)+
    sections.map(({name,icon,groups})=>btn('category',groups[0],symbol(icon)+name,!catalog&&!setView&&groups.includes(o.group))).join('')
  }
  if(!setView)$('.mirror small').textContent='↔ Xoay';
  if(ideas){showIdeas(redraw);return}
  if(setView){showSet(redraw);syncAction();return}
  if(redraw){
   $('#swatch10').classList.remove('looks');
   $('#swatch10').classList.toggle('catalog',catalog);
   if(catalog){
    $('#types10').innerHTML=btn('outfits',setIndex,'✦ Thử Set')+btn('pin',0,'♡ Lưu bộ');
    $('#swatch10').classList.add('illustrated');
    $('#swatch10').innerHTML=favorites.map((a,n)=>btn('test',n,'<canvas width="100" height="100"></canvas><span>'+('♡ Bộ '+(n+1))+'</span>',false)).join('');
    if(!favorites.length)$('#swatch10').innerHTML='<p class="emptyFit">Chọn Lưu bộ để giữ lại trang phục đang mặc.</p>';tiles([])
   }else{
   if(store)shopTabs();
   else if(pets)$('#types10').innerHTML=petMilestones.map((xp,i)=>btn('evolution',i,['Bé','Ngọc','Cánh','Vương miện'][i]+' · '+xp+' XP',i===previewStage)).join('');
   else $('#types10').innerHTML=(poses?[38,37].map(i=>options[i-7]):(sections.find(s=>s.groups.includes(o.group))?.groups||[o.group]).flatMap(g=>g===3?outfitOrder.map(i=>options[i-7]):options.filter(s=>s.group===g))).map(q=>btn('slot',q.slot,(poses?symbol(q.slot===38?'pose':'face'):'')+({23:'Quần váy',46:'Màu quần',24:'Giày',48:'Họa tiết',49:'Viền',42:'Dây đá',45:'Kim loại',43:'Vương miện'}[q.slot]||q.name),q.slot===slot)).join('');
   for(const key of ['#categories10','#types10'])$(key+' .set')?.scrollIntoView({block:'nearest',inline:'center'});
   $('#swatch10').classList.toggle('illustrated',!o.colors);
   $('#swatch10').innerHTML=list.map((entry,n)=>{
    if(!fits(hero,entry.key,entry.i)||store&&!priceOf(entry.key,entry.i))return '';
    const col=entry.color,a=access(user,slot,entry);
    const art=o.colors?'<i style="background:'+(col?'#'+col.toString(16).padStart(6,'0'):'linear-gradient(135deg,#ebf6ff 46%,#cb6071 46% 54%,#fff 54%)')+'"></i>':
     entry.name==='Không'?'<span class="noItem" aria-hidden="true">×</span>':'<canvas width="100" height="100" aria-hidden="true"></canvas>';
    const detail=viewOnly?'':a.owned?(store?'Đã có':ward?'✓':''):a.price?a.price+' vàng':a.left+' nhiệm vụ';
    return btn('test',n,art+'<span>'+((slot===21&&n>=21||slot===23&&n>=20)?'✦ ':'')+entry.name+(detail?'<small>'+detail+'</small>':'')+'</span>'+(viewOnly||a.owned?'':ic('lock')),n===i)
   }).join('');
   if(ward&&[21,23,28,43].includes(slot)){
    const host=$('#swatch10'),first={21:33,23:32,28:15,43:17}[slot];
    for(const el of [...host.children].reverse())if(+el.dataset.opt>=first)host.prepend(el)
   }
   if(store&&(slot===21||slot===23)){
    const host=$('#swatch10');
    for(const el of [...host.children])if(+el.dataset.opt<(slot===21?21:20))host.append(el)
   }
   $('#swatch10').scrollTop=0;
   tiles(list)
   }
  }
  for(const b of $('#swatch10').querySelectorAll('button[data-opt]')){
   const n=+b.dataset.opt,on=catalog?(recover(user,sample,favorites[n])).join()===sample.join():n===i;b.classList.toggle('set',on);b.setAttribute('aria-pressed',String(on));
   if(!catalog){const a=access(user,slot,list[n]);offerState(b,a);b.classList.toggle('lockedItem',!viewOnly&&!a.owned);b.classList.toggle('worn',!viewOnly&&a.owned&&selected(user.look,slot)===n)}
  }
  filterItems();
  $('.wardBuy').innerHTML=cost.owned?btn('apply',i,ic('check')+saveLabel):cost.price?btn(ward?'goStore':'buy',i,ic('coin')+(ward?'Mua · '+cost.price+' vàng':buyLabel(cost.price))):'<button type="button" disabled>'+ic('lock')+' Còn '+cost.left+' nhiệm vụ để mở</button>';
  const related=matchingSet(hero,slot,i);
  if(store&&related>=0){
   $('.wardBuy').insertAdjacentHTML('afterbegin',btn('setPreview',related,'Thử cả bộ'))
  }
  if(ward){
   $('.wardBuy').insertAdjacentHTML('afterbegin',btn('undo',0,'↶ Hoàn tác')+btn('mix',0,'✧ Gợi ý'));
   $('[data-room=undo]').disabled=!history.length&&saved===sample
  }
  if(!pets)$('[data-room=zoom]').textContent=focus?'Toàn thân':'Cận mặt';
  $('.mirror').classList.toggle('faceView',focus);
  if(pets){
   const id=sample[32];
   if(!cost.owned&&harvestGoals[id]){
    const left=harvestGoals[id]-(user.farm?.harvests||0);
    $('.wardBuy').innerHTML=btn('farm',0,'Thu hoạch thêm '+left+' ô hoặc làm '+cost.left+' nhiệm vụ')
   }
   $('#categories10 span').textContent=id?'Cấp '+petLevel(user,id)+(previewStage>evolution(user,id)||!cost.owned?' · Xem thử':''):'Trồng cây để mở pet';
   for(const el of $('.mirror').querySelectorAll('button'))el.hidden=!id;
   for(const el of $('#types10').querySelectorAll('button'))el.classList.toggle('set',+el.dataset.opt===previewStage)
  }
  if(pets&&sample[32]){const demo=sample.slice();demo[51]=previewStage;v.dress(-1,demo,petFrame(demo[32],previewStage))}else v.dress(hero,sample,focus);
  syncAction()
 }
 $('.closet').onclick=async e=>{
  const b=e.target.closest('[data-room]');if(!b)return;
  const k=b.dataset.room,n=+b.dataset.opt;tone();
  if(k==='previewHero'){
   if(!viewOnly){
    previousFit={saved,sample,slot,setView,setIndex,catalog,ideas,ideaIndex,focus,filter:filter.value};
    hero=1-owner.hero;saved=sample=initialLook(hero);
    user={hero,look:saved,coins:0};slot=21;setView=true;catalog=false;ideas=null;focus=false;filter.value=''
   }else{
    user=owner;hero=user.hero;
    ({saved,sample,slot,setView,setIndex,catalog,ideas,ideaIndex,focus}=previousFit);
    filter.value=previousFit.filter
   }
   viewOnly=!viewOnly;
   $('.chooseHands').hidden=viewOnly;
   $('[data-room=photo]').hidden=viewOnly;
   $('.mirror [data-room=previewHero]').textContent=viewOnly?'‹ Trở về':'Xem mẫu '+(hero?'nữ':'nam');
   v.front();update(true);$('#swatch10 button.set')?.scrollIntoView({block:'nearest'});return
  }
  if(viewOnly&&(!['outfits','category','slot','test','zoom'].includes(k)||k==='category'&&n===10))return;
  if(k==='earn'){dispose();quests();return}
  if(k==='goStore'&&ward){
   const target=setView?{base:saved,index:setIndex}:{base:saved,slot,item:n};
   dispose();dressing({section:'store',target,quests,user,refresh,panel,close,toast,tone});return
  }
  if(k==='outfits'||k==='setPreview'){
   ideas=null;
   if(setView&&!b.closest('#swatch10'))return;
   catalog=false;
   const redraw=!setView;setView=true;setIndex=n;slot=21;focus=false;v.front();update(redraw);
   if(redraw)$('#swatch10 button.set')?.scrollIntoView({block:'nearest'});
   return
  }
  if(k==='wearSet'&&setView&&setIndex===n){
   const offer=outfitSet(user,n,saved);
   if(offer.price&&!store)return;
   if(offer.price&&user.coins>=offer.price&&!(await confirmPurchase(offer.name,offer.price,user.coins)))return;
   if(disposed||viewOnly)return;
   const pack=buySet(user,n,saved);
   if(!pack){toast('Còn thiếu '+(outfitSet(user,n,saved).price-user.coins)+' vàng');return}
   dispose();close();refresh();toast('Đã mặc Set '+pack.name);return
  }
  if(k==='farm'&&pets){
   const {openFarm}=await import('./pet-farm.js?v=1ec2045ae943');
   if(disposed)return;
   dispose();
   openFarm({user,selected:sample[32],refresh,tone,panel,toast,exit:()=>dressing({section,quests,user,refresh,panel,close,toast,tone})});
   return
  }
  if(k==='evolution'){
   previewStage=n;
   if(!sample[32])sample=choose(saved,32,items(32)[1]);
   update(true);if(n>evolution(user,sample[32]))toast('Xem thử · Còn '+(petMilestones[n]-user.xp)+' XP');return}
  if(k==='pet'||k==='play'){if(!v.interact(k))toast('Chọn một Pet để chơi cùng nhé!');else toast(petLine(sample[32]));return}
  if(k==='buy'){
   const product=items(slot)[n],cost=access(user,slot,product);
   if(!cost.price||cost.owned||selected(sample,slot)!==n)return;
   if(user.coins<cost.price){toast('Còn thiếu '+(cost.price-user.coins)+' vàng. Mở quán, chơi súng hoặc vượt mê cung để kiếm thêm.');return}
   if(!(await confirmPurchase(product.name,cost.price,user.coins))||disposed||viewOnly||user.coins<cost.price)return;
   user.coins-=cost.price;user.purchases=[...(user.purchases||[]),slot+':'+product.i];
   swap(sample);refresh();toast('Đã mua '+product.name+'. Chọn Mặc ngay để lưu.');return
  }
  if(k==='pin'){
   pin(saved);update(true);return
  }
  function pin(saved){
   if(!favorites.some(f=>f.join()===saved.join()))favorites=[saved.slice(),...favorites].slice(0,4);
   user.favorites=favorites;refresh();toast('Đã lưu vào 4 bộ gần nhất');return
  }
  if(k==='undo'){if(saved===sample&&history.length)saved=history.pop();sample=saved;update(true);return}
  if(k==='mix'){
   ideas=suggestions(user,saved,slot,sample);
   ideaIndex=0;focus=false;catalog=false;v.front();update(true);return
  }
  if(k==='idea'){ideaIndex=n;focus=false;update();return}
  if(k==='return'){ideas=null;sample=saved;focus=false;update(true);return}
  if(k==='ideaShop'&&ideas?.[ideaIndex].price){
   dispose();dressing({section:'store',target:{base:saved,index:n},quests,user,refresh,panel,close,toast,tone});return
  }
  if(k==='style'&&ideas&&!ideas[ideaIndex].price){
   if(n===1){pin(sample);return}
   if(n===2){apply();return}
   ideas=null;filter.value='featured';swap(sample);return
  }
  if(k==='photo'){
   if(sample!==saved&&!(ideas&&!ideas[ideaIndex].price)&&!(setView&&!outfitSet(user,setIndex).price)){toast('Mở khóa món đang thử để chụp ảnh nhé!');return}
   import('./photo.js?v=1ec2045ae943').then(m=>{if(!disposed&&modal.open)m.photo({panel,user,hero,look:sample})}).catch(()=>toast('Không mở được ảnh. Hãy thử lại.'));return
  }
  if(k==='zoom'){focus=!focus;update();return}
  if(k==='category'||k==='slot'){
   ideas=null;
   setView=false;
   catalog=k==='category'&&n===10;
   if(catalog){slot=21;sample=saved;focus=false;v.front();update(true);return}
   sample=saved;slot=k==='category'?options.find(s=>s.group===n).slot:n;
   if(store){
    const entry=items(slot).find(a=>fits(hero,slot,a.i)&&priceOf(slot,a.i)&&a.i>=(slot===21?21:slot===23?20:0));
    if(entry)sample=choose(saved,slot,entry)
   }
   v.front([27,28].includes(slot));
   focus=[0,1,2].includes(options[slot-7].group)||[18,19,25,37,41,43].includes(slot);update(true);return
  }
  if(k==='test'){
   if(catalog){swap(recover(user,saved,favorites[n]));return}
   const item=items(slot)[n];
   sample=choose(saved,slot,item);if(viewOnly||access(user,slot,item).owned){if(!viewOnly&&sample.join()!==saved.join()){history.push(saved);if(history.length>24)history.shift()}saved=sample;}
   if(slot===36)v.front(n>1);
   if(pets)previewStage=evolution(user,sample[32]);
   update();return
  }
  if(k==='apply'){
   if(sample!==saved&&(!store||!access(user,slot,items(slot)[n]).owned))return;
   apply()
  }
  function apply(){
   user.look=sample.slice();user.looks={[hero]:user.look};dispose();close();refresh();
   toast(pets?(sample[32]?items(32)[sample[32]].name+' sẽ đi cùng bạn!':'Đã cho Pet nghỉ ngơi.'):poses?'Đã lưu dáng và biểu cảm.':'Đã lưu trang phục cho '+(user.followName?names[hero]:user.name))
  }
 };
 update(true);
 if(target)$('#swatch10 button.set')?.scrollIntoView({block:'nearest'})
}
