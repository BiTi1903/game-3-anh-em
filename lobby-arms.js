// The gun store and the choice of an arena.
import {emblem} from './farm-art.js?v=1810c8986684';
import {guns as gunPrices} from './shop-numbers.js?v=1810c8986684';
import {symbol} from './symbols.js?v=1810c8986684';
import {ic,item,names} from './art.js?v=1810c8986684';
import {arenaMaps,arenaNames,gunStats} from './arena-config.js?v=1810c8986684';
import {decimal} from './format.js?v=1810c8986684';

export function lobbyArms(app){
 const {ui,user,modal,save,fmt,esc,act,toast,tone,owner,showMenu,drawHeader,panel}=app;
 const gunNames=['Kẹo Nổ','Sấm Xanh','Tia Tím','Rồng Con'];
 const gunModNames=[['scope','aim','Ngắm Holo'],['muzzle','muzzle','Nòng sáng'],['laser','laser','Tia laser'],['charm','charm','Móc pha lê']];
 function guns(){
  const h=user.hero,u=user.gun[h],g=gunStats(u),values=[decimal(g.reload,2)+' s', decimal(1/g.delay)+' viên/s',g.mag+' viên'];
  const mods=user.gunMods||{scope:true,muzzle:true,laser:true,charm:true};
  const skin=mods.skin||0;
  panel('Kho súng','<div class="skinTools">'+act('map','‹ Đấu súng','light')+'<div class="money">'+ic('coin')+fmt(user.coins)+'</div></div><section class="gunPanel"><div><div class="gunhead"><span>'+item(2)+'</span><div><h3>'+gunNames[h]+'</h3><p>'+esc(names[h])+' · Cấp '+(1+u.reduce((a,b)=>a+b,0))+'</p></div></div>'+act('skins','<canvas width="162" height="134"></canvas><span>Mẫu súng Pixel<small>Chọn mẫu</small></span>›','skinLink light')+'<p class="note">Bắn nhanh 2 HP · Giữ 2 giây để gây 6 HP và nổ lan.</p>'+act('toggleGun',user.armed===true?'Cất súng ở sảnh':'Cầm súng ở sảnh','blue primary')+'</div><div><div class="gunMods">'+gunModNames.map(([k,picture,label],idx)=>act('gunMod',symbol(picture)+label+(mods[k]?' ✓':''),mods[k]?'yellow':'light',idx)).join('')+'</div><div class="stack">'+['Thời gian nạp','Tốc độ bắn','Băng đạn'].map((s,i)=>'<div class="row"><div><b>'+s+' · '+values[i]+'</b><progress max="5" value="'+(1+u[i])+'"></progress></div>'+act('upgrade',u[i]===4?'Tối đa':ic('coin')+gunPrices.cost[u[i]]+' '+ic('plus'),'yellow',i,u[i]===4)+'</div>').join('')+'</div></div></section>','guns')
  const target=modal.querySelector('.skinLink');
  import('./arcade-art.js?v=1810c8986684').then(({blasterIcon,finishes})=>{
   if(!target.isConnected)return;
   target.querySelector('small').textContent=finishes[skin]?.[0]||finishes[0][0];
   target.querySelector('canvas').getContext('2d').drawImage(blasterIcon(user,mods),0,0)
  })
 }
 async function skins(){
  const {blasterIcon,finishes}=await import('./arcade-art.js?v=1810c8986684');
  if(ui.mode!=='guns'||!modal.open)return;
  panel('Mẫu súng Pixel','<div class="skinTools">'+act('guns','‹ Kho súng','light')+'<span>Chạm để trang bị</span></div><div class="skins">'+finishes.map(([name],i)=>
   act('applySkin','<canvas width="162" height="134"></canvas><span>'+name+'</span>','light',i)).join('')+'</div>','skins',true);
  for(const button of modal.querySelectorAll('.skins button')){
   const skin=+button.dataset.id;
   button.setAttribute('aria-pressed',String(skin===(user.gunMods.skin||0)));
   button.querySelector('canvas').getContext('2d').drawImage(blasterIcon(user,{...user.gunMods,skin}),0,0)
  }
 }
 function maps({miniMap,preparePixel}){
  const selected=ui.map;
  if(modal.open&&ui.mode==='map'&&modal.querySelector('.arenaGrid')){
   for(const b of modal.querySelectorAll('.arenaGrid button[data-act=arena]')){
    const i=+b.dataset.id,active=i===selected;
    b.classList.toggle('chosen',active);
    b.setAttribute('aria-pressed',String(active));
    const span=b.querySelector('span');
    if(span)span.innerHTML=arenaNames[i]+(active?ic('check'):'')
   }
   const start=modal.querySelector('button[data-act=shoot]');
   if(start)start.textContent='Bắt đầu · '+arenaNames[selected]
  }else{
   panel('Đấu súng','<div class="arenaGrid">'+arenaMaps.map(i=>act('arena',miniMap(i)+'<span>'+arenaNames[i]+(ui.map===i?ic('check'):'')+'</span>',ui.map===i?'chosen':'',i,!owner())).join('')+'</div>'+'<div class="mapActions">'+act('guns',emblem(1)+'Kho súng','light primary')+(!owner()?'<p class="note">Chủ phòng chọn bản đồ.</p>':(!ui.connection?act('practice','Luyện tập','blue primary'):'')+act('shoot','Bắt đầu · '+arenaNames[ui.map],'yellow primary'))+'</div>','map',true);
   for(const b of modal.querySelectorAll('.arenaGrid button[data-act=arena]'))b.setAttribute('aria-pressed',String(+b.dataset.id===selected))
  }
  requestAnimationFrame(()=>{
   if(modal.open&&ui.mode==='map'&&ui.map===selected)preparePixel(selected,user,user.gunMods)
  })
 }
 let spent=-1e4;
 function spend(price,callback){if(performance.now()-spent<400)return;if(user.coins<price){tone('error');toast('Chưa đủ vàng. Hãy chơi thêm hoặc đổi kim cương trong ví.');return}spent=performance.now();user.coins-=price;callback();save();tone('upgrade');drawHeader();showMenu()}
 return {gunModNames,guns,skins,maps,spend};
}
