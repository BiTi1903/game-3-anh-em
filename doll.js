import {site} from './site.js?v=00fbd7007e0b';
import {afterPaint} from './after-paint.js?v=00fbd7007e0b';
import {slotRail,railEdges} from './slot-rail.js?v=00fbd7007e0b';
import {fittingRig} from './fitting-rig.js?v=00fbd7007e0b';
import {showScenery} from './fashion-scenes.js?v=00fbd7007e0b';
import {present} from './frame-meter.js?v=00fbd7007e0b';
import {paintSheet,cropThumb} from './wardrobe-thumbs.js?v=00fbd7007e0b';
import {confirmPurchase} from './purchase.js?v=00fbd7007e0b';
import {tiers,tierOfSet,setCount,outfitSet,buySet,matchingSet} from './outfit-sets.js?v=00fbd7007e0b';
import {initialLook} from './player.js?v=00fbd7007e0b';
import {suggestions,recover} from './collection.js?v=00fbd7007e0b';
import * as T from './three.module.min.js?v=00fbd7007e0b';
import {petAction,petBounds} from './pets.js?v=00fbd7007e0b';
import {studio} from './models.js?v=00fbd7007e0b';
import {frameBudget} from './frame-budget.js?v=00fbd7007e0b';
import {rendererFor,software,constrained,softwareDriver} from './render.js?v=00fbd7007e0b';
import {options,fits,radiant,lookFor,outfitOrder,priceOf} from './closet.js?v=00fbd7007e0b';
import {symbol} from './symbols.js?v=00fbd7007e0b';
import {items,selected,choose,access} from './wardrobe.js?v=00fbd7007e0b';
import {ic,names} from './art.js?v=00fbd7007e0b';

// Cache only small, final thumbnails. Never keep live WebGL scenes here.
const swatches=new Map();
import {previewQueue} from './preview-queue.js?v=00fbd7007e0b';

// Use exactly the same camera framing for worker and on-page previews.
export function outfitPreviews(root){
 let thumb;
 const mini=document.createElement('canvas');
 const queue=previewQueue(root,'data-look',80,key=>{
  const [hero,look,angle,crop]=JSON.parse(key);
  thumb??=stage(mini,true,true);
  thumb.view(angle,0,crop);thumb.dress(hero,look,crop);
  const tile=document.createElement('canvas');tile.width=tile.height=100;
  tile.getContext('2d').drawImage(mini,0,0,100,100);
  return tile
 });
 return {update:queue.update,dispose(){queue.dispose();thumb?.dispose()}}
}
export function stage(canvas,thumb=false,tile=false,onFrame){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,20);
 const limited=thumb||constrained(),mirror=canvas.closest?.('.mirror');
 if(!thumb)canvas.classList.toggle('budgetCanvas',limited);
 const cache=new Map();
 const lobby=canvas.parentElement?.id==='hero',petStage=canvas.closest?.('.petStage');
 // Small previews cannot amortize GPU shader compilation on software GL.
 const raster=thumb||(lobby||petStage)&&softwareDriver();
 const renderer=raster?software(canvas,true):rendererFor(canvas,true,{antialias:!limited});
 const S=studio({compact:thumb||limited||!!renderer.cpu,
  redraw:!thumb&&!limited&&!renderer.cpu?render:undefined});
 const base=mirror&&!canvas.closest('.posesView')?fittingRig(S.clear):null;
 function release(entry){
  if(entry.outfit)base.release(entry.outfit);
  else S.clear(entry.model.a)
 }
 const light=new T.DirectionalLight(0xfff4e8,1.86);light.position.set(4.1,5.3,6.8);
 const rim=new T.DirectionalLight(0xcbe9ff,1.68);rim.position.set(-4.5,4.2,-5.5);
 const bounce=new T.DirectionalLight(0xffe1da,.46);bounce.position.set(2.5,-2.5,3.5);
 scene.add(light,rim,bounce,new T.HemisphereLight(0xf6fbff,0xffe4e2,1.58));
 let displayPose=0;
 function poseAngle(pose){
  if(pose===17)return -1.92;
  if(pose!==15)return 0;
  if(reduced||thumb)return .65;
  const t=Math.min(1,(stamp%4200)/2400);
  return Math.PI*2*t*t*(3-2*t)
 }
 let model,angle=-.15,zoom=false,tilt=0,bounds,bufferWidth,bufferHeight,bufferScale,frame=0,stamp=0;
 const fitting=!!canvas.closest?.('.fitView');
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
   other.bounds=new T.Box3().setFromObject(other.a);
   other.key=key;others.set(p.id,other)
  }
  canvas.dataset.players=members.length;
  render()
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const idle=(lobby||mirror)&&!reduced&&!renderer.cpu;
 const preview=lobby||mirror||petStage;
 const garden=petStage?.closest('.skyFarm');
 let quiet=false;
 // Don't submit a backlog of identical idle poses while the GPU is
 // compiling the first outfit, resizing, or busy with a previous frame.
 const gl=preview&&!renderer.cpu?renderer.getContext():null;
 let fence=null;
 function releaseFence(){
  if(fence){gl.deleteSync(fence);fence=null}
 }
 const pacing=frameBudget({floor:.625,software:renderer.cpu?90:0});
 let nap=0;
 function halt(){cancelAnimationFrame(frame);clearTimeout(nap)}
 let tap=-1,zone=0,swivel=0,resting=false,lastInput=0;
 function wake(){
  lastInput=performance.now();
  if(!resting)return;
  resting=false;bufferScale=0;pacing.reset();frame=requestAnimationFrame(animate)
 }
 function react(y){
  if(!model?.top||reduced||renderer.cpu)return;
  wake();zone=y;tap=performance.now();
  halt();frame=requestAnimationFrame(animate)
 }
 let lastPose='',transition;
 const joints=actor=>[actor.top,...actor.limbs,...actor.wrists];
 function tweenPose(now){
  const {from,to,start}=transition;
  const t=Math.max(0,Math.min(1,(now-start)/380));
  const ease=t*t*(3-2*t);
  joints(model).forEach((part,i)=>part.quaternion.slerpQuaternions(from[i],to[i],ease));
  if(t===1)transition=null
 }
 function render(){
  if(!model)return;
  // A tile is a square preview. Its size is 100 unless the caller asks for more.
  const edge=tile===true?100:tile;
  const w=edge||canvas.clientWidth||350,h=edge||canvas.clientHeight||360;
  const crop=Array.isArray(zoom)?zoom:null;
  const scale=model.a.scale.y;
  const focus=zoom&&!crop;
  const petView=model.a.name==='pet';
  const portrait=petView&&tile&&!crop;
  // Fill the companion's own stage, with just enough headroom for a jump.
  const parlour=petView&&!tile&&!!crop;
  const target=crop&&!parlour?crop[0]:focus?scale*1.37:(bounds.max.y+bounds.min.y)/2;
  const width=Math.max(Math.abs(bounds.max.x),Math.abs(bounds.min.x),Math.abs(bounds.min.z),Math.abs(bounds.max.z));
  const spacing=lineup.length>2?1.34:1.48;
  let groupMinX=Infinity,groupMaxX=-Infinity,groupMinY=bounds.min.y,groupMaxY=bounds.max.y;
  if(others.size){
   for(const [i,p] of lineup.entries()){
    const b=p.id===self?bounds:others.get(p.id)?.bounds;
    if(!b)continue;
    const x=(i-(lineup.length-1)/2)*spacing;
    const pad=Math.max(Math.abs(b.min.z),Math.abs(b.max.z))*.18;
    groupMinX=Math.min(groupMinX,x+b.min.x-pad);
    groupMaxX=Math.max(groupMaxX,x+b.max.x+pad);
    groupMinY=Math.min(groupMinY,b.min.y);
    groupMaxY=Math.max(groupMaxY,b.max.y)
   }
  }
  const hasGroup=others.size&&Number.isFinite(groupMinX);
  const half=((hasGroup?groupMaxY:bounds.max.y)-(hasGroup?groupMinY:bounds.min.y))/2;
  const span=portrait?half*1.05:parlour?Math.min(half*1.5,crop[1]):crop?crop[1]:focus?Math.max(.85*scale,bounds.max.y-target+.06):Math.max(half*1.13,1.02);
  const margin=fitting?Math.min(w*.22,54):0;
  const groupHalf=hasGroup?Math.max((groupMaxX-groupMinX)/2,(lineup.length-1)*.74+.92)*1.1:0;
  const need=portrait?(bounds.max.x-bounds.min.x)*.53:parlour?Math.min(width*1.16,crop[1]):hasGroup?groupHalf:crop?(petView?crop[1]:tile?span:.39):focus?Math.max(.77,scale*.73):width*1.11;
  const a=Math.max(span,need*h/(w-2*margin),tilt&&!crop?Math.hypot(half,width)*1.08:0);
  cam.left=-a*w/h;cam.right=-cam.left;cam.top=a;cam.bottom=-a;
  const camX=hasGroup?(groupMinX+groupMaxX)/2:portrait?(bounds.max.x+bounds.min.x)/2:0;
  cam.position.set(camX,(lobby?(hasGroup?groupMinY:bounds.min.y)+a*.92:target)+4*Math.sin(tilt),4*Math.cos(tilt));cam.rotation.x=-tilt;
  cam.updateProjectionMatrix();model.a.rotation.y=angle+poseAngle(displayPose)+(idle?Math.sin(stamp*.00085)*.14:0);
  if(lobby){
   for(const [i,p] of lineup.entries()){
    const rig=p.id===self?model:others.get(p.id);
    const offset=i-(lineup.length-1)/2;
    rig.a.position.x=offset*spacing;
    rig.a.position.z=-Math.abs(offset)*.25;
    rig.a.rotation.y=angle+poseAngle(p.look?.[38])-offset*.15+(idle?Math.sin(stamp*.00085+i)*.09:0);
    if(p.id!==self&&idle&&!limited){
     rig.top.position.y=rig.headY+.008*Math.sin(stamp*.00245+i)
    }
   }
   if(!others.size)model.a.position.x=model.a.position.z=0
  }
  // Preserve thin features on small previews. Once motion stops, spend
  // the available pixel budget on a single crisp still.
  const still=preview&&(reduced||resting);
  const resolution=thumb||renderer.cpu||still?1:pacing.scale;
  if(bufferWidth!==w||bufferHeight!==h||bufferScale!==resolution){
   bufferWidth=w;bufferHeight=h;bufferScale=resolution;
   if(renderer.cpu)renderer.setSize(w,h,false);
   else{
    const quality=limited?(still?1.5:1):document.body.dataset.graphics==='detail'?2.75:lobby?1.5:2;
    const pixels=still?Math.max(1.5,window.devicePixelRatio||1):window.devicePixelRatio||1;
    const ratio=Math.min(quality,pixels,Math.sqrt((limited?310000:960000)/(w*h)));
    const density=preview?Math.max(Math.min(1,ratio),resolution*ratio):resolution*ratio;
    renderer.setDrawingBufferSize(w,h,density)
   }
  }
  for(const o of others.values())o.animate?.(stamp/1000);
  if(idle&&model.top){
   // Soft idle pose, independent of accessory animations or manual rotation.
   const breath=Math.sin(stamp*.00245);
   model.top.position.y=model.headY+.008*breath;
   model.top.rotation.y=(displayPose===17?.88:0)+.065*Math.sin(stamp*.00121);
   const pulse=tap<0?0:Math.sin(Math.PI*Math.min(1,Math.max(0,stamp-tap)/720));
   model.top.rotation.y+=swivel;
   swivel*=.82;
   model.top.position.y+=pulse*(zone<.45?-.048:.018);
   model.a.position.y=.005*(1+breath)+(zone>=.45?.095:0)*pulse;
   if(!displayPose&&!transition){
    const sway=Math.sin(stamp*.00151+.8);
    model.top.rotation.x=.022*sway;
    model.top.rotation.z=.02*breath+(zone<.45?.21:0)*pulse;
    model.limbs[1].rotation.x=.035*sway;
    model.limbs[1].rotation.z=-.028*(1+breath);
    model.limbs[3].rotation.x=-.035*sway;
    model.limbs[3].rotation.z=(limited?0:.035*(1+breath))+(zone>=.45?pulse*(1.96+.28*Math.sin(stamp*.027)):0)
   }
  }
  renderer.render(scene,cam);
  if(gl?.fenceSync){
   releaseFence();fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  }
 }
 function animate(now){
  // The garden's ResizeObserver resumes this canvas when its tab returns.
  if(!canvas.isConnected||petStage&&!canvas.clientWidth){frame=0;return}
  frame=requestAnimationFrame(animate);
  if(document.hidden||document.querySelector(lobby?'dialog[open],#lobby[data-opening],#lobby[hidden]':'.farmPopup[open]')){
   // Covered by another screen. Look again a few times a second, so the
   // garden, the islands and the tank have every frame to themselves.
   pacing.reset();stamp=now;halt();frame=-1;
   nap=setTimeout(()=>{frame=requestAnimationFrame(animate)},200);return
  }
  if(fence&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return;
  if(!pacing.due(now)||!petStage&&!canvas.clientWidth)return;
  if(garden){
   const slow=pacing.scale<=.75||pacing.fps<=30;
   if(slow!==quiet&&(slow||pacing.scale===1)){
    quiet=slow;garden.classList.toggle('quietGarden',quiet)
   }
  }
  // A stalled fitting room should not keep redrawing an idle pose at half resolution.
  if(mirror&&!onFrame&&!transition&&pacing.scale<.875&&now-lastInput>1600){
   halt();resting=true;bufferScale=0;render();return
  }
  if(transition){
   tweenPose(now);
   if(!transition&&!model.animated&&!model.a.animated&&!idle)halt()
  }
  if(onFrame?.(now-stamp))return;
  stamp=now;(model.animate||model.a.animate)?.(now/1000);render();present(canvas,now)
 }
 // Few outfits have cut gems. Start on their two materials with the first
 // outfit, or the first gem set the player tries freezes the mirror.
 let warmed=false;
 function warm(){
  warmed=true;
  const sample=new T.Group();
  S.jewel(sample,0,0,0,.1,1);
  renderer.compile(sample,cam,scene);S.clear(sample)
 }
 function dress(i,l,face=false,armed=false,mastery=0,lineage=0){
  if(mirror)showScenery(mirror,l);
  const pose=i+'|'+l+'|'+armed+'|'+mastery+'|'+lineage;
  if(model&&lastPose===pose&&!thumb){zoom=face;render();return}
  const from=!thumb&&!reduced&&model?.limbs&&canvas.closest('.posesView')?
   joints(model).map(part=>part.quaternion.clone()):null;
  transition=null;lastInput=performance.now();
  if(resting){resting=false;bufferScale=0}
  const previous=lastPose;lastPose=pose;tap=-1;halt();
  const cached=cache.get(pose);
  cache.delete(pose);
  let evicted=null;
  if(model){
   model.a.removeFromParent();
   if(mirror&&!from){
    cache.set(previous,{model,bounds,outfit:base?.park()});
    if(cache.size>(limited?5:12)){
     const [key,entry]=cache.entries().next().value;
     cache.delete(key);evicted=entry
    }
   }else S.clear(model.a)
  }
  if(evicted)setTimeout(()=>release(evicted),0);
  if(cached){model=cached.model;if(cached.outfit)base.restore(cached.outfit);scene.add(model.a)}
  else model=i===-1?{a:S.petModel(scene,l[32],l[51],mastery,lineage)}:S.chef(scene,i,l,'',true,armed,null,null,mastery,base);
  displayPose=i===-1?0:l[38];
  if(displayPose===15)model.animated=true;
  bounds=cached?.bounds||(i===-1?petBounds(model.a):new T.Box3().setFromObject(model.a));zoom=face;
  if(from&&model.limbs){
   const start=performance.now();
   transition={from,to:joints(model).map(part=>part.quaternion.clone()),start};
   tweenPose(start)
  }
  render();
  if(mirror&&!warmed&&!renderer.cpu)warm();
  if(petStage)present(canvas,performance.now());
  if(!thumb&&!reduced&&(transition||model.animated||model.a.animated||idle))frame=requestAnimationFrame(animate)
 }
 return {software:!!renderer.cpu,react,dress,group,framing:()=>[cam.position.y,cam.top],
  resize(){
   if(canvas.clientWidth===bufferWidth&&canvas.clientHeight===bufferHeight&&(!petStage||frame))return;
   render();
   if(petStage&&model&&!frame&&!reduced){
    pacing.reset();frame=requestAnimationFrame(animate)
   }
  },
  interact:k=>petAction(model?.a,k),
  view(yaw,pitch,close,defer=false){angle=yaw;tilt=pitch;zoom=close;if(!tile&&!defer)render()},
  turn(dx){
   if(idle){wake();swivel=Math.max(-.16,Math.min(.16,-dx*.49))}
   angle+=dx;if(!idle)render()
  },
  front(back=false){angle=back?Math.PI-.15:-.15},
  dispose(){
   halt();releaseFence();
   for(const entry of cache.values())release(entry);
   cache.clear();S.dispose(scene);renderer.dispose();renderer.forceContextLoss()
  }
 }
}
export function portrait3d(el,i,look,armed=false,tile=false){
 const tmp=document.createElement('canvas'),v=stage(tmp,true,tile);v.dress(i,look,false,armed);
 el.getContext('2d').drawImage(tmp,0,0,el.width,el.height);v.dispose()
}

export function dressing({section='closet',target,quests,user,refresh,panel,close,toast,tone}){
 const modal=document.querySelector('#modal'),$=q=>modal.querySelector(q);
 const owner=user;
 let hero=user.hero,viewOnly=false,previousFit;
 const store=section==='store',poses=section==='poses',ward=!poses&&!store;
 let ideas,ideaIndex=0;
 let catalog=false,history=[],favorites=Array.isArray(user.favorites)?user.favorites.slice(0,4):[];
 let setView=store&&target?.item===undefined,setIndex=target?.index??setCount-1;
 let saved=lookFor(hero,target?.base||user.look),slot=poses?38:target?.slot??21,focus=false;
 let sample=target?.item===undefined?saved:choose(saved,slot,items(slot)[target.item]);
 const title=store?'Cửa hàng':poses?'Tạo dáng':'Thời trang';
 const saveLabel=poses?'Lưu dáng':'Mặc ngay';
 panel(title,'<section class="closet"><div class="mirror"><canvas aria-label="Xoay nhân vật 3D"></canvas><button data-room="zoom">Cận mặt</button><button data-room="photo" aria-label="Chụp ảnh" title="Chụp ảnh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 6h5l2-3h6l2 3h5v14H2Z"/><circle cx="12" cy="13" r="4"/></svg></button><small>↔ Xoay</small><b></b><i class="glints"></i></div><div class="drawers"><div id="categories10"></div><div id="types10"></div><div id="swatch10"></div><div class="wardBuy"></div></div></section>','doll',true);
 modal.classList.add('custom10',hero===1?'oceanWard':'peachWard',section+'View');
 if(ward||store){
  $('.mirror').insertAdjacentHTML('beforeend','<button data-room="previewHero">Xem mẫu '+(hero?'nữ':'nam')+'</button>');
  $('.exit').insertAdjacentHTML('beforebegin','<button class="chooseHands">Tay bếp</button>');
  $('.chooseHands').onclick=async()=>{
   const {handRoom}=await import('./hand-room.js?v=00fbd7007e0b');
   if(!modal.open||!canvas.isConnected)return;
   dispose();
   handRoom({user,quests,panel,close,save:refresh,toast,tone,store,back:()=>dressing({section,quests,user,refresh,panel,close,toast,tone})})
  }
 }
 const canvas=$('.mirror canvas'),v=stage(canvas);
 const fitting=afterPaint();
 let drawn=false;
 function tryLook(look){
  fitting.cancel();
  const initial=!drawn;drawn=true;
  // Paint the modal, selection and price before rebuilding any garments.
  fitting.run(()=>{if(!disposed&&canvas.isConnected){v.dress(hero,look,focus);if(!initial&&!focus&&!look[38])v.react(.65)}})
 }
 const mini=document.createElement('canvas');let thumb;
 let x,disposed=false,job=0,visibility,dragFrame=0,turn=0;
 const filter={value:ward?'featured':'',hidden:false};
 const likes=new Set(Array.isArray(owner.likes)?owner.likes.filter(k=>typeof k==='string').slice(-128):[]);
 const keyOf=n=>(setView?'set':slot)+':'+n;
 const selectedKey=()=>keyOf(setView?setIndex:selected(sample,slot));
 let comparing=false,mirrorMemo=null;
 function syncCompare(){
  const title=$('.mirror b'),sub=$('.mirror small'),buy=$('.wardBuy');
  const compare=$('[data-room=compare]');
  if(compare){
   compare.textContent=comparing?'Thử lại':'So sánh';
   compare.setAttribute('aria-pressed',String(comparing))
  }
  if(comparing){
   if(!mirrorMemo)mirrorMemo={title:title.textContent,sub:sub.innerHTML,buy:buy.innerHTML};
   title.textContent='Đang mặc';
   sub.textContent='So sánh · Bấm Thử lại để mua/mặc bộ thử';
   buy.innerHTML=btn('compare',0,'Quay lại bộ đang thử')
  }else if(mirrorMemo){
   title.textContent=mirrorMemo.title;
   sub.innerHTML=mirrorMemo.sub;
   buy.innerHTML=mirrorMemo.buy;
   mirrorMemo=null
  }
  tryLook(comparing?owner.look:sample)
 }
 function mirror(){
  comparing=false;mirrorMemo=null;
  const el=$('.mirror');
  el.classList.toggle('faceView',focus);
  $('[data-room=zoom]').textContent=focus?'Toàn thân':'Cận mặt';
  const like=$('[data-room=like]'),compare=$('[data-room=compare]');
  if(like){
   like.hidden=viewOnly||!!ideas||catalog;
   like.textContent=likes.has(selectedKey())?'♥':'♡';
   like.setAttribute('aria-pressed',String(likes.has(selectedKey())));
   compare.hidden=viewOnly;compare.textContent='So sánh';compare.setAttribute('aria-pressed','false')
  }
  tryLook(sample)
 }
 if(!poses)$('.mirror').insertAdjacentHTML('beforeend','<button data-room="compare" aria-label="So sánh với bộ đang mặc" title="Xem bộ đang mặc">So sánh</button><button data-room="like" aria-label="Yêu thích">♡</button>');
 // Use the same touch grid for filters and long lists of clothing groups.
 function chooseOption(title,options,current,apply){
  const menu=document.createElement('dialog');
  menu.className='wardOptions';menu.setAttribute('aria-label',title);
  menu.innerHTML='<header><b>'+title+'</b><button aria-label="Đóng">×</button></header><div></div>';
  const grid=menu.lastElementChild;
  for(const [value,name] of options){
   const option=document.createElement('button');
   option.textContent=name;option.dataset.filterChoice=value;
   option.setAttribute('aria-pressed',String(value===current));
   option.autofocus=value===current;grid.append(option)
  }
  menu.onclick=e=>{
   const button=e.target.closest('button');
   if(!button&&e.target!==menu)return;
   e.stopPropagation();menu.close();
   if(button?.hasAttribute('data-filter-choice'))apply(button.dataset.filterChoice)
  };
  menu.onclose=()=>menu.remove();
  modal.append(menu);menu.showModal()
 }
 const filters=[['','Tất cả'],['liked','Yêu thích'],['owned','Đã có'],['sale','Có bán'],['locked','Nhiệm vụ']];
 if(ward)filters.unshift(['featured','Chọn lọc']);
 const tierFilters=tiers.map((label,i)=>['tier'+i,label]);
 const filterToggle=document.createElement('button');
 filterToggle.className='filterToggle';
 filterToggle.setAttribute('aria-haspopup','dialog');
 filterToggle.onclick=()=>chooseOption('Lọc trang phục',setView?filters.concat(tierFilters):filters,filter.value,applyFilter);
 if(ward||store)$('.chooseHands').before(filterToggle);
 const simple={21:[4,5],23:[5],19:[5],20:[3],25:[2],27:[3],22:[12,13,15],47:[12,13,15]};
 function filterItems(){
  if(!setView&&filter.value.startsWith('tier'))filter.value='';
  filterToggle.hidden=filter.hidden=viewOnly||!!ideas||catalog&&!setView;
  const label=filters.concat(tierFilters).find(([value])=>value===filter.value)?.[1]||'Tất cả';
  filterToggle.textContent=label+' ▾';filterToggle.setAttribute('aria-label','Lọc · '+label);
  const host=$('#swatch10');
  host.querySelector('.emptyFilter')?.remove();
  let count=0;
  for(const b of host.querySelectorAll('button[data-opt]')){
   // Keep the full catalogue available for old purchases and saved outfits.
   const featured=filter.value==='featured'&&!filter.hidden;
   const liked=likes.has(keyOf(+b.dataset.opt));
   b.classList.toggle('likedPiece',liked&&!ideas&&!catalog);
   b.hidden=filter.value.startsWith('tier')&&!filter.hidden?filter.value!=='tier'+b.dataset.tier:filter.value==='liked'&&!filter.hidden?!liked:featured?!setView&&!!simple[slot]?.includes(+b.dataset.opt)&&!b.classList.contains('set'):
    !!filter.value&&!filter.hidden&&filter.value!==b.dataset.state;
   if(!b.hidden)count++
  }
  const empty=!count&&filter.value&&!filter.hidden;
  $('.wardBuy').hidden=!!empty;
  $('.mirror').classList.toggle('noMatch',!!empty);
  if(empty)host.insertAdjacentHTML('beforeend','<p class="emptyFilter">Không có món phù hợp. Chọn Tất cả để xem lại.</p>')
 }
 function applyFilter(value){
  filter.value=value;
  filterItems();
  const host=$('#swatch10');
  host.scrollTop=0;
  if(!host.querySelector('button.set:not([hidden])'))host.querySelector('button[data-opt]:not([hidden])')?.click()
 };
 function syncAction(){
  const buy=$('.wardBuy');
  if(viewOnly){
   buy.innerHTML='<strong>Xem mẫu '+(hero?'nam':'nữ')+'</strong>'+btn('previewHero',0,'‹ Về nhân vật');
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
 let startX,startY;
 canvas.onpointerup=e=>{
  if(Math.hypot(e.clientX-startX,e.clientY-startY)<7)v.react((e.clientY-canvas.getBoundingClientRect().top)/canvas.clientHeight)
 };
 canvas.onpointerdown=e=>{startX=e.clientX;startY=e.clientY;canvas.setPointerCapture(e.pointerId);x=e.clientX};
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  turn+=(e.clientX-x)*.018;x=e.clientX;
  if(!dragFrame)dragFrame=requestAnimationFrame(()=>{v.turn(turn);turn=dragFrame=0})
 };
 let size=canvas.clientWidth+','+canvas.clientHeight;
 const resize=new ResizeObserver(()=>{
  railEdges($('#types10 .slotRail'));
  const next=canvas.clientWidth+','+canvas.clientHeight;
  if(!disposed&&next!==size){size=next;v.resize()}
 });resize.observe(canvas);resize.observe($('#types10'));
 function dispose(){
  if(disposed)return;disposed=true;fitting.cancel();cancelAnimationFrame(dragFrame);visibility?.disconnect();cancelAnimationFrame(job);resize.disconnect();observer.disconnect();v.dispose();thumb?.dispose()
 }
 const observer=new MutationObserver(()=>{if(!modal.open||!canvas.isConnected)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 const btn=(k,id,txt,on=false)=>'<button data-room="'+k+'" data-opt="'+id+'" class="'+(on?'set':'')+'">'+txt+'</button>';
 const sections=[
  {name:'Quần áo',icon:'shirt',groups:[3]},
  {name:'Tóc',icon:'hair',groups:[0]},
  {name:'Mặt',icon:'face',groups:[1,2]},
  {name:'Phụ kiện',icon:'extra',groups:[4,9,7]}
 ];
 function tiles(list){
  cancelAnimationFrame(job);job=0;visibility?.disconnect();
  const root=$('#swatch10'),canvases=root.querySelectorAll('canvas'),queue=new Set(),base=sample;
  let sheet,waiting=false;
  function loaded(paint){
   if(disposed||!canvases[0]?.isConnected)return;
   waiting=false;sheet=paint;
   if(queue.size&&!job)job=requestAnimationFrame(draw)
  }
  waiting=!catalog&&!ideas&&paintSheet(hero,setView?0:slot,loaded,()=>loaded(null));
  function draw(){
   job=0;
   if(disposed||!root.isConnected)return;
   const end=performance.now()+5;
   const clip=root.getBoundingClientRect();
   for(const el of queue){
    queue.delete(el);
    if(!el.isConnected||el.parentElement.hidden)continue;
    // A scroll or filter may have moved this cell since the observer fired.
    const box=el.getBoundingClientRect();
    if(!box.width||!box.height||box.right<=clip.left||box.bottom<=clip.top||box.left>=clip.right||box.top>=clip.bottom)continue;
    visibility?.unobserve(el);
    if(sheet?.(el))continue;
    const n=+el.parentElement.dataset.opt;
    const l=ideas?ideas[n].look.slice():setView?outfitSet(user,n,saved).look:catalog?(recover(user,base,favorites[n])):choose(base,slot,list[n]);
    const {frame,yaw}=cropThumb(ideas||catalog||setView?0:slot,l);
    const key=[hero,slot,frame,l].join('|');
    const cached=swatches.get(key);
    if(cached){
     swatches.delete(key);swatches.set(key,cached);
     el.getContext('2d').drawImage(cached,0,0);continue
    }
    thumb??=stage(mini,true,true);
    thumb.view(ideas?-.16:yaw,0,frame);
    thumb.dress(hero,l,frame);
    el.getContext('2d').drawImage(mini,0,0,100,100);
    const copy=document.createElement('canvas');copy.width=copy.height=100;
    copy.getContext('2d').drawImage(el,0,0);
    if(swatches.size>=72)swatches.delete(swatches.keys().next().value);
    swatches.set(key,copy);
    if(performance.now()>end)break
   }
   if(queue.size)job=requestAnimationFrame(draw)
  }
  visibility=new IntersectionObserver((entries,observer)=>{
   if(disposed||observer!==visibility)return;
   for(const entry of entries){
    if(entry.isIntersecting&&entry.intersectionRect.width&&entry.intersectionRect.height)queue.add(entry.target);
    else queue.delete(entry.target)
   }
   if(!waiting&&queue.size&&!job)job=requestAnimationFrame(draw)
  },{root,threshold:[0,.001]});
  for(const el of canvases)visibility.observe(el)
 }
 function selectOnly(index){
  const host=$('#swatch10'),previous=host.querySelector('button.set');
  const next=host.querySelector('button[data-opt="'+index+'"]');
  if(next===previous)return;
  previous?.classList.remove('set');previous?.setAttribute('aria-pressed','false');
  next?.classList.add('set');next?.setAttribute('aria-pressed','true')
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
  mirror()
 }
 function showSet(redraw){
  const pack=outfitSet(user,setIndex,saved);
  sample=pack.look;
  if(redraw){
   if(store)shopTabs();
   else if(viewOnly)$('#types10').replaceChildren();
   else $('#types10').innerHTML=btn('outfits',setIndex,'✦ Thử Set',true)+btn('category',10,'♡ Bộ đã lưu');
   const host=$('#swatch10');
   host.className='illustrated looks';
   const packs=new Map();
   const orderedSets=Array.from({length:setCount},(_,i)=>i).sort((a,b)=>tierOfSet(b,hero)-tierOfSet(a,hero)||b-a);
   host.innerHTML=orderedSets.map(i=>{
    const item=outfitSet(user,i,saved);
    packs.set(i,item);
    const info=viewOnly?'':item.price?item.price+' vàng':'Đã có';
    return btn('outfits',i,'<canvas width="100" height="100"></canvas><span>'+item.name+(info?'<small>'+info+'</small>':'')+'</span>',i===setIndex)
   }).join('');
   host.scrollTop=0;tiles([]);
   const wornLook=user.look.join();
   for(const el of host.querySelectorAll('button[data-opt]')){
    const id=+el.dataset.opt,item=packs.get(id);
    el.dataset.tier=tierOfSet(id,hero);
    el.title=tiers[el.dataset.tier]+' · '+item.name;
    offerState(el,{owned:!item.price,price:item.price});
    el.classList.toggle('worn',!viewOnly&&!item.price&&item.look.join()===wornLook);
    el.setAttribute('aria-pressed',String(id===setIndex))
   }
   filterItems()
  }else selectOnly(setIndex);
  $('.mirror b').textContent=viewOnly?pack.name:store?user.coins+' vàng':pack.name;
  $('.mirror small').innerHTML=tiers[tierOfSet(setIndex,hero)]+(viewOnly?'':' · '+(6-pack.missing.length)+'/6');
  $('.wardBuy').innerHTML=ward&&pack.price?btn('goStore',setIndex,ic('coin')+'Mua Set · '+pack.price+' vàng'):btn('wearSet',setIndex,pack.price?ic('coin')+buyLabel(pack.price):'Mặc cả Set');
  mirror()
 }
 function selectSlot(next){
  sample=saved;slot=next;
  if(store){
   const entry=items(slot).find(a=>fits(hero,slot,a.i)&&priceOf(slot,a.i)&&a.i>=(slot===21?21:slot===23?20:0));
   if(entry)sample=choose(saved,slot,entry)
  }
  v.front([27,28].includes(slot));
  focus=[0,1,2].includes(options[slot-7].group)||[18,19,25,37,41,43].includes(slot);update(true);
 }
 function update(redraw=false){
  const o=options[slot-7],list=items(slot),i=selected(sample,slot),cost=access(user,slot,list[i]);
  $('.mirror b').textContent=store?user.coins+' vàng':'★ '+(1+(sample[50]||0));
  $('.mirror').style.setProperty('--hue',hero?'#1474a4':'#9a4e96');
  $('.glints').hidden=!setView&&!radiant(sample);
  if(ward&&redraw){
   $('#categories10').innerHTML=btn('outfits',setIndex,symbol('pose')+'Set',setView||catalog)+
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
   else{
    const groups=sections.find(s=>s.groups.includes(o.group))?.groups||[o.group];
    const choices=poses?[38,37].map(i=>options[i-7]):groups.flatMap(g=>g===3?outfitOrder.map(i=>options[i-7]):options.filter(s=>s.group===g));
    const types=$('#types10'),title=q=>({23:'Quần váy',24:'Giày',48:'Họa tiết',42:'Dây đá',45:'Kim loại',43:'Vương miện'}[q.slot]||q.name);
    if(choices.length>4)slotRail(types,choices,slot,title);
    else types.innerHTML=choices.map(q=>btn('slot',q.slot,(poses?symbol(q.slot===38?'pose':'face'):'')+title(q),q.slot===slot)).join('')
   }
   for(const key of ['#categories10','#types10']){
    const chosen=$(key+' .set');
    chosen?.scrollIntoView({block:'nearest',inline:chosen.closest('.slotRail')?'nearest':'center'})
   }
   $('#swatch10').classList.toggle('illustrated',!o.colors);
   const order=list.map((entry,n)=>({entry,n,cost:access(user,slot,entry)}))
    .filter(({entry})=>fits(hero,entry.key,entry.i)&&(!store||priceOf(entry.key,entry.i)));
   if(ward&&!o.colors){
    const priority=({n,cost})=>n===i?0:cost.owned?1:cost.price?3:2;
    order.sort((a,b)=>priority(a)-priority(b))
   }
   $('#swatch10').innerHTML=order.map(({entry,n,cost:a})=>{
    const col=entry.color;
    const art=o.colors?'<i style="background:'+(col?'#'+col.toString(16).padStart(6,'0'):'linear-gradient(135deg,#ebf6ff 46%,#cb6071 46% 54%,#fff 54%)')+'"></i>':
     entry.name==='Không'?'<span class="noItem" aria-hidden="true">×</span>':'<canvas width="100" height="100" aria-hidden="true"></canvas>';
    const detail=viewOnly?'':a.owned?(store?'Đã có':ward?'✓':''):a.price?a.price+' vàng':a.left+' nhiệm vụ';
    return btn('test',n,art+'<span>'+((slot===21&&n>=21||slot===23&&n>=20)?'✦ ':'')+entry.name+(detail?'<small>'+detail+'</small>':'')+'</span>'+(viewOnly||a.owned?'':ic('lock')),n===i)
   }).join('');
   if(store&&(slot===21||slot===23)){
    const host=$('#swatch10');
    for(const el of [...host.children])if(+el.dataset.opt<(slot===21?21:20))host.append(el)
   }
   $('#swatch10').scrollTop=0;
   tiles(list)
   }
  }
  if(!redraw&&!catalog)selectOnly(i);
  else{
   for(const b of $('#swatch10').querySelectorAll('button[data-opt]')){
    const n=+b.dataset.opt,on=catalog?(recover(user,sample,favorites[n])).join()===sample.join():n===i;
    b.classList.toggle('set',on);b.setAttribute('aria-pressed',String(on));
    if(!catalog){
     const a=access(user,slot,list[n]);
     offerState(b,a);b.classList.toggle('lockedItem',!viewOnly&&!a.owned);
     b.classList.toggle('worn',!viewOnly&&a.owned&&selected(user.look,slot)===n)
    }
   }
   filterItems()
  }
  $('.wardBuy').innerHTML=cost.owned?btn('apply',i,ic('check')+saveLabel):cost.price?btn(ward?'goStore':'buy',i,ic('coin')+(ward?'Mua · '+cost.price+' vàng':buyLabel(cost.price))):'<button type="button" disabled>'+ic('lock')+' Còn '+cost.left+' nhiệm vụ để mở</button>';
  const related=matchingSet(hero,slot,i);
  if(store&&related>=0){
   $('.wardBuy').insertAdjacentHTML('afterbegin',btn('setPreview',related,'Thử cả bộ'))
  }
  if(ward){
   $('.wardBuy').insertAdjacentHTML('afterbegin',btn('undo',0,'↶ Hoàn tác')+btn('mix',0,'✧ Gợi ý'));
   $('[data-room=undo]').disabled=!history.length&&saved===sample
  }
  mirror();
  syncAction()
 }
 $('.closet').onclick=async e=>{
  const b=e.target.closest('[data-room]');if(!b)return;
  const k=b.dataset.room,n=+b.dataset.opt;
  if(comparing&&k!=='compare')mirror()
  if(k==='test'){
   const group=options[slot-7]?.group;
   tone(slot===24?'tryShoe':group===0?'tryHair':group===9?'tryJewel':group===3||catalog?'tryClothes':'tryFace')
  }else if(!['wearSet','buy','apply','style'].includes(k))tone(k==='photo'?'shutter':k,n);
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
   $('.mirror [data-room=previewHero]').hidden=viewOnly;
   v.front();update(true);$('#swatch10 button.set')?.scrollIntoView({block:'nearest'});return
  }
  if(viewOnly&&(!['outfits','category','slot','test','zoom'].includes(k)||k==='category'&&n===10))return;
  if(k==='compare'){
   comparing=!comparing;
   syncCompare();return
  }
  if(k==='like'){
   const key=selectedKey();
   if(likes.has(key))likes.delete(key);
   else{if(likes.size>=128)likes.delete(likes.values().next().value);likes.add(key)}
   owner.likes=Array.from(likes);refresh();filterItems();mirror();syncAction();return
  }
  if(k==='earn'){dispose();quests();return}
  if((k==='goStore'||k==='ideaShop')&&site.closed.includes('store')){toast('Cửa hàng đang tạm đóng.');return}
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
   if(!pack){tone('error');toast('Còn thiếu '+(outfitSet(user,n,saved).price-user.coins)+' vàng');return}
   tone(offer.price?'buy':'apply');dispose();close();refresh();toast('Đã mặc Set '+pack.name);return
  }
  if(k==='buy'){
   const product=items(slot)[n],cost=access(user,slot,product);
   if(!cost.price||cost.owned||selected(sample,slot)!==n)return;
   if(user.coins<cost.price){tone('error');toast('Còn thiếu '+(cost.price-user.coins)+' vàng. Mở quán, chơi súng hoặc vượt mê cung để kiếm thêm.');return}
   if(!(await confirmPurchase(product.name,cost.price,user.coins))||disposed||viewOnly||user.coins<cost.price)return;
   user.coins-=cost.price;user.purchases=[...(user.purchases||[]),slot+':'+product.i];
   tone('buy');swap(sample);refresh();toast('Đã mua '+product.name+'. Chọn Mặc ngay để lưu.');return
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
   import('./photo.js?v=00fbd7007e0b').then(m=>{if(!disposed&&modal.open)m.photo({panel,user,hero,look:sample})}).catch(()=>toast('Không mở được ảnh. Hãy thử lại.'));return
  }
  if(k==='zoom'){focus=!focus;update();return}
  if(k==='category'||k==='slot'){
   ideas=null;
   setView=false;
   catalog=k==='category'&&n===10;
   if(catalog){slot=21;sample=saved;focus=false;v.front();update(true);return}
   selectSlot(k==='category'?options.find(s=>s.group===n).slot:n);return
  }
  if(k==='test'){
   if(catalog){swap(recover(user,saved,favorites[n]));return}
   const item=items(slot)[n];
   sample=choose(saved,slot,item);if(viewOnly||access(user,slot,item).owned){if(!viewOnly&&sample.join()!==saved.join()){history.push(saved);if(history.length>24)history.shift()}saved=sample;}
   if(slot===36)v.front(n>1);
   update();return
  }
  if(k==='apply'){
   if(sample!==saved&&(!store||!access(user,slot,items(slot)[n]).owned))return;
   apply()
  }
  function apply(){
   tone('apply');user.look=sample.slice();user.looks={[hero]:user.look};dispose();close();refresh();
   toast(poses?'Đã lưu dáng và biểu cảm.':'Đã lưu trang phục cho '+(user.followName?names[hero]:user.name))
  }
 };
 update(true);
 if(target)$('#swatch10 button.set')?.scrollIntoView({block:'nearest'})
}
