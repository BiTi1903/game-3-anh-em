import {crops,levels,petLevel,gardenState,harvestGoals,tend,eggs,capacity,stored,costOfBarn,orders,recipes,enough,floors} from './farm.js?v=1ec2045ae943';
import {art} from './farm-art.js?v=1ec2045ae943';
import {offer,options} from './closet.js?v=1ec2045ae943';
import {evolution} from './player.js?v=1ec2045ae943';
import {petFrame} from './pets.js?v=1ec2045ae943';
import {stage} from './doll.js?v=1ec2045ae943';

const names=options.find(o=>o.slot===32).list;
const tabs=['Vườn mây','Xưởng','Giao hàng','Đảo pet'];
const abilities=[[2,'Ấp trứng và thám hiểm'],[3,'Tưới cây'],[5,'Thu cả vườn'],[6,'Tiến hóa cánh'],[7,'Thêm thức ăn khi hái'],[9,'Vương miện'],[10,'Tự gieo lại']];
const time=ms=>{
 const t=Math.max(0,Math.ceil(ms/1000));
 return t<60?t+'s':Math.floor(t/60)+'p '+String(t%60).padStart(2,'0')+'s'
};
const button=(op,label,index=0,disabled=false)=>'<button data-farm="'+op+'" data-index="'+index+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
const timer=(ready,label)=>'<span data-until="'+ready+'" data-done="'+label+'">'+time(ready-Date.now())+'</span>';
export function openFarm({user,selected,refresh,panel,exit,tone,toast}){
 panel('Vườn trên mây','<section class="skyFarm"></section>','farm',true);
 const root=document.querySelector('.skyFarm'),modal=root.closest('dialog');
 modal.classList.add('farmView');
 root.innerHTML='<header>'+button('exit','‹ Về')+'<strong>Đảo Mây</strong><span class="farmMoney"></span>'+button('guide','?')+'</header>'+
  '<div class="farmLayout"><div class="petHome"><canvas aria-label="Pet chăm vườn"></canvas><div class="petInfo"></div></div>'+
  '<div class="gardenPage"></div></div><nav>'+tabs.map((label,i)=>button('tab',label,i)).join('')+'</nav>';
 const $=q=>root.querySelector(q);
 const canvas=$('canvas'),model=stage(canvas),page=$('.gardenPage');
 const owned=k=>k>0&&offer(user,32,k).owned;
 const pets=()=>names.map((_,i)=>i).filter(owned);
 let f=gardenState(user.farm),id=[selected,f.helper,user.look[32],...pets()].find(owned)||0;
 let crop=0,tab=0,clock,guide=false,closed=false,appearance='';
 const resize=new ResizeObserver(()=>model.resize());resize.observe(canvas);
 const observer=new MutationObserver(()=>{if(!modal.open||!root.isConnected)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 function dispose(){
  if(closed)return;
  closed=true;clearTimeout(clock);observer.disconnect();resize.disconnect();model.dispose()
 }
 const needs=uses=>uses.map(([i,n])=>'<span>'+art(i)+crops[i].name+' '+f.stock[i]+'/'+n+'</span>').join('');
 function companion(){
  const level=petLevel(user,id),fed=f.fed[id]||0,next=abilities.find(([n])=>n>level);
  const demo=user.look.slice();demo[32]=id||1;demo[51]=id?evolution(user,id):0;
  const key=demo[32]+'-'+demo[51];
  if(appearance!==key){model.dress(-1,demo,petFrame(demo[32],demo[51]));appearance=key}
  $('.petInfo').innerHTML='<div class="choosePet">'+(pets().length>1?button('prev','‹'):'')+'<b>'+(id?names[id]+' · Cấp '+level:'Đón Bé Mochi')+'</b>'+(pets().length>1?button('next','›'):'')+'</div>'+
   (id?'<progress value="'+fed+'" max="'+(levels[level]||levels.at(-1))+'"></progress><small>'+
    (next?fed+'/'+levels[level]+' · C'+next[0]+' '+next[1]:'Tối đa · '+f.food+' phần ăn')+'</small>':
    '<small>Hái cây đầu tiên để nhận pet</small>')+
   '<div class="farmTools">'+(level===10?button('replant','Tự gieo · '+(f.replant?'Bật':'Tắt')):button('feed','Cho ăn · '+f.food,0,!id))+button('tab','Nuôi pet',3)+'</div>'
 }
 function garden(){
  const level=petLevel(user,id);
  const row=(limit,n)=>{
   const locked=f.harvests<limit;
   const cells=Array.from({length:3},(_,j)=>{
    const i=n*3+j;
    return '<button data-farm="plot" data-index="'+i+'" '+(locked?'disabled':'')+'><i></i><b></b><span></span></button>'
   }).join('');
   return '<div class="cloudRow'+(locked?' sleeping':'')+'">'+cells+(locked?'<em>Tầng '+(n+1)+' · Hái '+f.harvests+'/'+limit+' ô</em>':'')+'</div>'
  };
  const seeds=crops.map(({name,seconds,need},i)=>button('seed',art(i)+'<span>'+name+'<small>'+(need>f.harvests?'Hái '+need+' ô':time(seconds*1000))+'</small></span>',i,need>f.harvests)).join('');
  return '<div class="grove">'+floors.map(row).reverse().join('')+'</div>'+
   '<div class="gardenDock"><div class="farmTools">'+button('water','Tưới · C3',0,level<3)+button('collect','Thu hết · C5',0,level<5)+button('tab','Kho '+stored(f)+'/'+capacity(f),1)+'</div>'+
   '<div class="farmSeeds">'+seeds+'</div></div>'
 }
 function workshop(){
  return '<h3>Kho nông sản · '+stored(f)+'/'+capacity(f)+'</h3><p>Xay ngay để cho pet ăn hoặc chế biến để được nhiều phần hơn.</p>'+
   '<div class="farmStock">'+crops.map(({name,food},i)=>button('mill',art(i)+'<span>'+name+' × '+f.stock[i]+'<small>Xay 1 · +'+food+' phần</small></span>',i,!f.stock[i])).join('')+'</div>'+
   '<h3>Lò bánh · '+f.queue.length+'/3</h3>'+
   (f.queue.length?'<div class="jobLine">'+f.queue.map(q=>'<span>'+recipes[q.index].name+' '+timer(q.ready,'Xong')+'</span>').join('')+button('take','Nhận món')+'</div>':'')+
   recipes.map(({name,uses,food,seconds},i)=>'<article><div><b>'+name+' · '+seconds+'s</b><div class="uses">'+needs(uses)+'</div></div>'+button('cook','Nấu +'+food+' phần',i,!enough(f,uses)||f.queue.length===3)+'</article>').join('')
 }
 function market(){
  return '<h3>Bến khinh khí cầu</h3><p>Đã giao '+f.delivered+' đơn. Dùng sao để nâng kho hoặc ấp trứng.</p>'+
   orders(f).map(([name,uses,stars],i)=>'<article><div><b>'+name+'</b><div class="uses">'+needs(uses)+'</div></div>'+button('deliver','Giao +'+stars+' ★',i,!enough(f,uses))+'</article>').join('')+
   '<article><div><b>Nhà kho · '+stored(f)+'/'+capacity(f)+'</b><p>Mỗi lần nâng thêm 12 chỗ.</p></div>'+button('upgrade',f.barn>=6?'Đã tối đa':'Nâng · '+costOfBarn(f)+' ★',0,f.barn>=6||f.stars<costOfBarn(f))+'</article>'
 }
 function nursery(){
  const goal=Object.keys(harvestGoals).map(Number).find(k=>!owned(k));
  return '<h3>Đảo pet · '+pets().length+'/'+(names.length-1)+'</h3><p>'+(goal?'Hái '+f.harvests+'/'+harvestGoals[goal]+' ô để đón '+names[goal]+'. ':'')+'Chọn pet chăm vườn ở đây. Vào Pet ở sảnh để cho đi cùng.</p>'+
   '<div class="farmRoster">'+pets().map(k=>button('helper',(k===id?'✓ ':'')+names[k]+' · C'+petLevel(user,k),k)).join('')+'</div>'+
   '<article><b>Thám hiểm · '+(f.trip?names[f.trip.id]:'Cấp 2')+'</b>'+(f.trip?button('return',timer(f.trip.ready,'Nhận sao')):button('travel','Đi 2 phút',0,!id||petLevel(user,id)<2))+'</article>'+
   '<h3>Vườn ấp trứng</h3><p>Hai pet đạt cấp 2 có thể tạo trứng. Bạn vẫn giữ cả hai sau khi ghép.</p>'+
   (f.nest?'<article class="nest">'+art('egg')+'<b>'+names[eggs[f.nest.index].pet]+'</b>'+button('hatch',timer(f.nest.ready,'Đón pet'))+'</article>':'')+
   eggs.map(({parents,pet,stars,seconds},i)=>'<article><div><b>'+names[pet]+' · '+time(seconds*1000)+'</b><p>'+parents.map(k=>names[k]+(owned(k)?' C'+petLevel(user,k):' (chưa có)')).join(' + ')+'</p></div>'+
    button('breed',owned(pet)?'Đã có':'Ấp · '+stars+' ★',i,!!f.nest||owned(pet)||stars>f.stars||!parents.every(k=>owned(k)&&petLevel(user,k)>=2))+'</article>').join('')
 }
 function help(){
  return '<h3>Chăm vườn từ hạt đầu tiên</h3><p>1. Chọn hạt phía dưới rồi chạm chậu trống. Cà rốt chín sau 15 giây. Chạm cây chín để hái. Mỗi tầng mới mở sau 6 rồi 18 lượt hái.</p><p>2. Vào Xưởng xay nông sản hoặc nấu món. Cho pet ăn để tăng cấp riêng. Mỗi lần ăn tối đa một cấp, phần dư giữ lại.</p><p>3. Giao hàng lấy sao. Ghép hai pet đủ cấp để ấp trứng hoặc nâng kho. Các đồng hồ vẫn chạy khi bạn rời game.</p>'+
   abilities.map(([n,skill])=>'<article><b>Cấp '+n+'</b>'+skill+'</article>').join('')+'<p>Tưới một lần giảm nửa thời gian còn lại của cây. Ở cấp 10, tắt Tự gieo trước khi hái để đổi giống. Kỹ năng tính theo pet đang chăm vườn. Chuyến thám hiểm vẫn tiếp tục nếu bạn đổi pet.</p>'+button('guide','Trở về')
 }
 function render(reset=false){
  const scroll=reset?0:page.scrollTop;
  $('.farmMoney').textContent='★ '+f.stars+' · Đã hái '+f.harvests;
  companion();
  for(const b of root.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(!guide&&+b.dataset.index===tab));
  page.classList.toggle('field',tab===0&&!guide);
  page.innerHTML=guide?help():[garden,workshop,market,nursery][tab]();
  page.scrollTop=scroll;
  selectSeed();tick()
 }
 function selectSeed(){
  for(const el of root.querySelectorAll('[data-farm=seed]'))el.setAttribute('aria-pressed',String(+el.dataset.index===crop))
 }
 function tick(){
  clearTimeout(clock);
  if(closed)return;
  const now=Date.now();
  let active=false,ripe=false,water=false;
  if(tab===0&&!guide){
   for(const el of page.querySelectorAll('[data-farm=plot]')){
    const i=+el.dataset.index,p=f.plots[i],ms=p?p.ready-now:0;
    const phase=i>=f.plots.length?'locked':!p?'empty':ms<=0?'ripe':'growing';
    if(el.dataset.phase!==phase){
     el.dataset.phase=phase;el.disabled=phase==='locked'||phase==='growing';
     el.querySelector('b').innerHTML=phase==='empty'?'＋':phase==='locked'?'':art(ms>0?'leaves':p.crop);
     el.setAttribute('aria-label','Chậu '+(i+1)+(p?' · '+crops[p.crop].name:''))
    }
    const label=phase==='locked'?'':!p?'Gieo hạt':ms<=0?'Thu hoạch':(p.watered?'✓ ':'')+time(ms);
    if(el.lastChild.textContent!==label)el.lastChild.textContent=label;
    if(ms>0){active=true;if(!p.watered)water=true}
    else if(p)ripe=true
   }
   $('[data-farm=water]').disabled=petLevel(user,id)<3||!water;
   $('[data-farm=collect]').disabled=petLevel(user,id)<5||!ripe
  }
  for(const el of root.querySelectorAll('[data-until]')){
   const ms=+el.dataset.until-now;
   el.textContent=ms>0?time(ms):el.dataset.done;
   if(el.parentElement.matches('button'))el.parentElement.disabled=ms>0;
   if(ms>0)active=true
  }
  if($('[data-farm=take]'))$('[data-farm=take]').disabled=f.queue[0].ready>now;
  if(active)clock=setTimeout(tick,1000)
 }
 root.onclick=e=>{
  if(e.target===canvas){model.interact('pet');return}
  const b=e.target.closest('[data-farm]');if(!b||b.disabled)return;
  const action=b.dataset.farm,n=+b.dataset.index;
  tone();
  if(action==='exit'){dispose();exit();return}
  if(action==='guide'){guide=!guide;render(true);return}
  if(action==='tab'){tab=n;guide=false;render(true);return}
  if(action==='seed'){crop=n;selectSeed();return}
  if(action==='feed'&&!f.food){tab=1;guide=false;render(true);toast('Xay nông sản hoặc nấu món để có thức ăn.');return}
  let helper=id;
  if(action==='helper')helper=n;
  if(action==='prev'||action==='next'){
   const a=pets();helper=a[(a.indexOf(id)+(action==='prev'?-1:1)+a.length)%a.length]
  }
  if(action==='helper'&&helper===f.helper&&helper===id)return;
  const op=helper!==id?'helper':action;
  const last=petLevel(user,id),before=pets(),previousStars=f.stars;
  if(!tend(user,helper,op,n,crop,Date.now(),owned)){
   if((op==='plot'||op==='collect')&&stored(f)>=capacity(f))toast('Kho đầy. Xay nông sản hoặc giao hàng nhé!');
   return
  }
  f=user.farm;
  const found=pets().find(k=>!before.includes(k));
  id=op==='hatch'||op==='helper'?f.helper:helper||found||0;
  if(found)toast('Đã đón '+names[found]+'!');
  else if(op==='feed'&&petLevel(user,id)>last)toast(names[id]+' lên cấp '+petLevel(user,id)+'!');
  else if(op==='cook')toast('Đã thêm vào lò bánh.');
  else if(op==='deliver')toast('Đã giao hàng! +'+(f.stars-previousStars)+' sao');
  refresh('farm');render();
  if(op==='feed')model.interact('pet');
  else if(found||op==='deliver'||op==='return')model.interact('play')
 };
 render()
}
