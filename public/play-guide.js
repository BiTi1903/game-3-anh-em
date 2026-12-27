
// Progress comes from completed actions. A reload, a different pot or an egg
// that hatched offline should never send a player back to a scripted click.
export function firstCrop(plots,now){
 let ready=-1,dry=-1,growing=-1;
 for(let i=0;i<plots.length;i++){
  const p=plots[i];
  if(!p)continue;
  if(p.ready<=now){ready=i;break}
  if(!p.watered&&dry<0)dry=i;
  if(growing<0||plots[growing].ready>p.ready)growing=i
 }
 if(ready>=0)return {index:ready,phase:3,label:'Hái cà rốt'};
 if(dry>=0)return {index:dry,phase:1,label:'Chạm để tưới'};
 if(growing>=0)return {index:growing,phase:2,label:'Cây đang lớn'};
 return {index:Math.min(1,plots.length-1),phase:0,label:'Chạm để gieo'}
}

export const reefNeeds={book:1,shop:2,library:2,decor:8};
export const reefHints={
 1:'Cho cá ăn lần đầu',2:'Cho ăn 2 bữa hoặc có 5 ngọc',4:'Đón con cá thứ hai',
 8:'Cho ăn 4 bữa hoặc có 12 ngọc',16:'Nuôi 2 cá lên cấp 2'
};

export function tankStep(tank,access,waiting){
 if(tank.dirt&&!tank.wiped)return ['wipe','Vuốt vùng đục để lau'];
 if(access&4)return;
 if(access&2&&tank.pearls>=5)return ['shop','Đón thêm cá'];
 if(!waiting)return ['feed','Chạm nước để thả thức ăn']
}

export function lockTool(button,reason){
 if(reason){
  if(!button.dataset.lock){
   button.insertAdjacentHTML('afterbegin','<svg class="toolLock" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11V8a6 6 0 1 1 12 0v3" fill="none" stroke="currentColor" stroke-width="2.7"/><rect x="3" y="10" width="18" height="13" rx="4" fill="currentColor"/><path stroke="#25455b" stroke-linecap="round" stroke-width="2.6" d="M12 15v3"/></svg>');
   button.setAttribute('aria-disabled','true')
  }
  button.dataset.lock=reason;button.setAttribute('aria-description',reason)
 }else if(button.dataset.lock){
  button.querySelector('.toolLock')?.remove();delete button.dataset.lock;
  button.removeAttribute('aria-disabled');button.removeAttribute('aria-description')
 }
}

// Position a single overlay only on a change of target, scroll or resize.
// Its hand and pulse never intercept taps or create an animation loop in JS.
export function playGuide(root){
 const hint=document.createElement('div');
 hint.className='playGuide';hint.hidden=true;
 hint.innerHTML='<div class="guideTag" role="status"></div><div class="tapHere"><i></i><svg aria-hidden="true" viewBox="0 0 46 50"><path d="M17 43 6 31q-4-6 1-8 3-1 8 4V7a4 4 0 0 1 8 0v11q3-6 8-1 4-3 7 2 6 0 5 8l-3 12-4 6H20Z" fill="#fffef6" stroke="#134469" stroke-width="2.6" stroke-linejoin="round"/><path d="m22 20 .2 4m8-5v5m7-3-.4 5" stroke="#7fb1cd" fill="none" stroke-width="2.3" stroke-linecap="round"/><rect x="17" y="39" width="22" height="9" rx="4" stroke="#134469" stroke-width="2.4" fill="#ffce51"/></svg></div>';
 const tag=hint.firstChild;
 let target,frame=0;
 const schedule=()=>{if(target&&!frame)frame=requestAnimationFrame(place)};
 const watch=new ResizeObserver(schedule);
 function place(){
  frame=0;
  if(!target?.isConnected||!root.isConnected){clear();return}
  const box=target.getBoundingClientRect(),area=root.getBoundingClientRect();
  const x=box.left+box.width/2-area.left,y=box.top+box.height/2-area.top;
  const clip=target.closest('.gardenPage,.grove')?.getBoundingClientRect();
  hint.hidden=!box.width||!box.height||!!clip&&(y+area.top<clip.top||y+area.top>clip.bottom);
  if(hint.hidden)return;
  const water=target.matches('.feedSpot,.smudge'),plot=water||target.dataset.farm==='plot';
  // The line under the seeds has to stay readable, so the hand points at the picture.
  const seed=!!target.closest('.seedStrip');
  const bottom=!seed&&(!!target.closest('nav,.bar,.petDock')||y>area.height-54);
  const anchor=water?y:plot?y-box.height*.14:bottom?box.top-area.top+3:seed?box.top-area.top+box.height*.3:y+box.height*.33;
  const at=plot?x:x+Math.min(96,box.width*.39);
  // Keep labels off faces, action captions and price tags.
  hint.classList.toggle('onPlot',plot);
  if(plot){
   const w=tag.offsetWidth;
   tag.style.left=Math.max(6,Math.min(area.width-w-6,x-w/2))+'px';
   tag.style.top=Math.max(5,water?anchor+48:anchor-42-tag.offsetHeight)+'px'
  }
  hint.style.setProperty('--spot-x',at+'px');
  hint.style.setProperty('--spot-y',anchor+'px');
  hint.classList.toggle('fromRight',at>area.width-44);
  hint.classList.toggle('fromAbove',bottom);root.classList.toggle('handBelow',bottom);
  hint.style.visibility='visible'
 }
 function clear(){
  if(!target)return;
  target.removeAttribute('data-guided');target=null;
  watch.disconnect();cancelAnimationFrame(frame);frame=0;
  hint.hidden=true;hint.remove();root.classList.remove('handBelow')
 }
 function show(node,label){
  if(!node||node.hidden||node.disabled||node.dataset.lock){if(target)clear();return}
  if(target===node&&tag.textContent===label)return;
  clear();target=node;
  tag.textContent=label;hint.style.visibility='hidden';
  node.dataset.guided='';root.append(hint);
  watch.observe(root);watch.observe(node);schedule()
 }
 root.addEventListener('scroll',schedule,true);
 window.addEventListener('resize',schedule);
 return {show,clear,dispose(){
  clear();root.removeEventListener('scroll',schedule,true);
  window.removeEventListener('resize',schedule)
 }}
}
