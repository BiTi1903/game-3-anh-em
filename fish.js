import {aquarium,care,level,species,wait} from './aquarium.js?v=910b745ba74e';
import {lowPower} from './render.js?v=910b745ba74e';

function swimmer(c,f,t,selected){
 const {id}=f.data,[,,scale,pattern,edge]=species[id],v=t*4+id;
 c.save();c.translate(f.x,f.y);c.scale(f.size*f.face,f.size);
 function oval(x,y,w,h,fill,angle=0){
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill()
 }
 function leaf(x,y,angle,width,height){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(width,height);
  const paint=c.createLinearGradient(0,0,1,0);
  paint.addColorStop(0,edge);paint.addColorStop(.74,scale);paint.addColorStop(1,pattern);
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.3,-.23,.45,-1,1,-.9);c.quadraticCurveTo(.8,-.34,1,.85);c.bezierCurveTo(.6,.36,.18,.4,0,0);c.fillStyle=paint;c.fill();
  for(let i=-2;i<3;i++){c.beginPath();c.moveTo(.13,0);c.quadraticCurveTo(.5,i*.08,.87,i*.27);c.lineWidth=.025;c.strokeStyle='#ffffff66';c.stroke()}
  c.restore()
 }
 const tail=26+(id>=3?10:0)+5*Math.sin(v*1.7);
 leaf(-24,1,Math.PI+.17*Math.sin(v),tail,17);
 leaf(-1,-8,-2.04,15+(id%3)*7,12);
 leaf(-4,9,2.25,14+(id%3)*6,9);
 c.scale(1,id%3===1?1.18:1);
 const sheen=c.createLinearGradient(0,-21,0,20);
 sheen.addColorStop(0,'#fff');sheen.addColorStop(.24,scale);sheen.addColorStop(.7,scale);sheen.addColorStop(1,edge);
 c.save();c.beginPath();c.moveTo(-33,0);c.bezierCurveTo(-18,-28,27,-27,33,0);c.bezierCurveTo(31,19,1,29,-33,0);c.fillStyle=sheen;c.fill();c.clip();
 for(let j=-1;j<=1;j++){
  if(id%3===0&&id>1)oval(j*15-4,j*6,9,8,pattern);
  else{
   c.beginPath();c.moveTo(j*15,-24);c.quadraticCurveTo(j*15-13,1,j*15,24);
   c.lineWidth=id===0?9:6;c.strokeStyle=edge;c.stroke();c.lineWidth-=3;c.strokeStyle=pattern;c.stroke()
  }
 }
 for(let j=0;j<5;j++)for(let k=0;k<4;k++)oval(j*6-18,k*5-8,1.9,.85,'#ffffff66',-.2);
 oval(0,-12,16,3,'#ffffff80',-.14);oval(10,16,20,5,'#fff6d699');
 c.restore();
 leaf(-1,3,2.84+.25*Math.sin(v),19,10);
 oval(18,-3,7,8,'white');oval(19,-3,5.7,6.5,'#102c4a');oval(21,-5,2.3,2.4,'white');oval(16,6,4,2.3,'#ff7996ad');
 c.beginPath();c.moveTo(25,4);c.quadraticCurveTo(29,8,32,3);c.strokeStyle='#512739';c.lineWidth=1.6;c.stroke();
 if(selected){oval(0,-32,4,4,'#fff6af');oval(0,-32,2,8,'#fff');oval(0,-32,8,1.5,'#fff')}
 c.restore()
}

export function openTable({root,user,save,tone,onBack}){
 const tank=user.aquarium=aquarium(user.aquarium);
 root.innerHTML='<section class="lagoon"><canvas aria-label="Chạm để gọi cá bơi tới"></canvas><header><button data-reef="exit">‹ Trò chơi</button><strong>Rạn San Hô</strong><b></b></header><span class="water"></span><footer><output aria-live="polite"></output><div class="bar"><button class="feed" data-reef="feed">Cho ăn</button><button data-reef="clean">Dọn bể</button><button data-reef="book">Đàn cá</button><button data-reef="scene">Ánh sáng</button></div></footer><dialog aria-label="Đàn cá"></dialog></section>';
 const $=q=>root.querySelector(q),view=$('.lagoon'),canvas=$('canvas'),c=canvas.getContext('2d'),book=$('dialog'),lite=lowPower(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let w,h,raf,last=0,clock=0,active,notice='',until=0,food=null,tick=0,closed=false;
 const shoal=[],bubbles=[],sparkles=[];
 function add(data){
  active={data,x:w/2,y:h*.45,face:1,size:1};shoal.push(active)
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  const dpr=Math.min(devicePixelRatio||1,lite?1:2,Math.sqrt((lite?500000:1800000)/Math.max(1,w*h)));
  canvas.width=w*dpr;canvas.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0);
  for(const f of shoal){f.x=w/2;f.y=h*.46}
  if(food){food.x=w*.5;food.y=h*.36}
 }
 function write(q,text){
  const el=$(q);
  if(el.textContent!==text)el.textContent=text
 }
 function hud(){
  const f=active.data,time=wait(f);
  if(view.dataset.scene!==String(tank.theme))view.dataset.scene=tank.theme;
  write('header b','✦ '+tank.pearls+' ngọc');
  write('.water','Nước sạch '+(100-tank.dirt*20)+'%');
  write('.feed',food?'Đang ăn…':time?'No · '+time+'s':'Cho ăn');
  if($('.feed').disabled!==!!(food||time))$('.feed').disabled=!!(food||time);
  write('output',Date.now()<until?notice:tank.dirt===5?'Dọn bể để cho cá ăn tiếp':species[f.id][0]+' · Cấp '+level(f)+(level(f)<6?' · '+(f.meals%3)+'/3 bữa':' · Trưởng thành'))
 }
 function say(text){notice=text;until=Date.now()+2900;hud()}
 function catalog(){
  book.innerHTML='<button data-reef="close">‹ Về bể</button><p>Chạm cá để chọn, chạm nước để gọi cá. Cho cá ăn để lớn và nhận ngọc. Mỗi 5 bữa cần dọn bể. Cá vẫn khỏe khi bạn đi vắng.</p>'+species.map(([name,cost,color],id)=>{
   const pet=tank.fish.find(f=>f.id===id);
   return '<article><i style="background:'+color+'"></i><b>'+name+'<small>'+(pet?'Cấp '+level(pet):'Chưa nuôi')+'</small></b><button data-reef="select" data-id="'+id+'" '+(!pet&&cost>tank.pearls?'disabled':'')+'>'+(pet?'Chọn':cost+' ngọc')+'</button></article>'
  }).join('');
  book.showModal()
 }
 function pop(x,y){
  for(let i=0;i<14;i++)sparkles.push({x,y,vx:Math.cos(i*2.4)*44,vy:Math.sin(i*2.4)*44-40,life:1})
 }
 function act(e){
  const b=e.target.closest('[data-reef]');if(!b)return;
  const action=b.dataset.reef,id=Number(b.dataset.id);
  if(action==='exit'){onBack();return}
  if(action==='close'){book.close();return}
  if(action==='book'){catalog();return}
  if(action==='scene'){tank.theme=(tank.theme+1)%3;save();say(['Nắng sớm','Hoàng hôn','Trăng ngọc'][tank.theme]);return}
  if(action==='select'){
   if(care(tank,'adopt',id)){add(tank.fish.at(-1));save();tone('reward');pop(w/2,h*.45)}
   else active=shoal.find(f=>f.data.id===id)||active;
   book.close();until=0;hud();return
  }
  if(action==='clean'){
   if(!care(tank,'clean'))return say('Bể đang sạch rồi!');
   save();pop(w*.45,h*.5);tone('reward');say('Nước trong veo!');return
  }
  if(action==='feed'&&!food){
   if(tank.dirt>=5)return say('Dọn bể trước khi cho ăn nhé.');
   active.target=null;food={f:active,x:w*.5,y:h*.39,time:0};hud()
  }
 }
 function tap(e){
  const {offsetX:x,offsetY:y}=e;
  const best=shoal.map(f=>({f,d:Math.hypot(x-f.x,y-f.y)/f.size})).sort((a,b)=>a.d-b.d)[0];
  if(best.d<45){active=best.f;until=0;pop(active.x,active.y);hud()}
  else active.target={x,y,end:clock+3.2}
 }
 function frame(now){
  raf=requestAnimationFrame(frame);
  if(document.hidden||book.open||now-last<(reduced?80:lite?33:16))return;
  const dt=Math.min(.1,(now-last)/1000);last=now;clock+=dt;
  c.clearRect(0,0,w,h);
  c.fillStyle='rgba(42,66,53,'+tank.dirt*.056+')';c.fillRect(0,0,w,h);
  if(!reduced){
   if(bubbles.length<(lite?10:32))bubbles.push({x:Math.random()*w,y:h*Math.random(),r:1+Math.random()*5});
   c.strokeStyle='#dcffff9c';c.lineWidth=1;
   for(const p of bubbles){p.y-=dt*(10+p.r*6);if(p.y<0)p.y=h;c.beginPath();c.arc(p.x+5*Math.sin(clock+p.r),p.y,p.r,0,7);c.stroke()}
  }
  for(const f of shoal){
   const id=f.data.id,t=clock*(.48+id*.03)*(reduced?.27:1)+2.4*id;
   f.size=Math.max(.68,Math.min(1.8,Math.min(w,h)/345))*(.86+.085*level(f.data));
   const dest=food?.f===f?food:f.target?.end>clock?f.target:null;
   const x=Math.min(w-48*f.size,Math.max(48*f.size,dest?.x??w*(.5+.34*Math.sin(t))));
   const y=Math.max(89,Math.min(h-112,dest?.y??h*(.46+.19*Math.cos(t*1.4+id))));
   const d=Math.min(1,dt*(dest?4:1.7));
   if(Math.abs(x-f.x)>2)f.face=x>f.x?1:-1;
   f.x+=(x-f.x)*d;f.y+=(y-f.y)*d;
   swimmer(c,f,reduced?0:clock,f===active)
  }
  if(food){
   food.time+=dt;c.fillStyle='#ffdc70';
   for(let i=-1;i<=1;i++){c.beginPath();c.arc(food.x+i*9,Math.min(food.y,food.time*530)+i*4,4,0,7);c.fill()}
   if(food.time>.98){
    const f=food.f.data,before=tank.pearls,x=food.f.x,y=food.f.y;food=null;
    if(care(tank,'feed',f.id)){save();pop(x,y);tone('reward');say(species[f.id][0]+'  +'+(tank.pearls-before)+' ngọc · Cấp '+level(f))}
   }
  }
  for(let i=sparkles.length-1;i>=0;i--){
   const p=sparkles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
   if(p.life<=0){sparkles.splice(i,1);continue}
   c.fillStyle='#fff7bf';c.fillRect(p.x-4*p.life,p.y,8*p.life,1.6);c.fillRect(p.x,p.y-4*p.life,1.6,8*p.life)
  }
  if(now>tick){tick=now+500;hud()}
 }
 function back(){if(book.open)book.close();else onBack()}
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 tank.fish.forEach(add);hud();if(!tank.fish[0].meals)say('Cho cá ăn để nhận ngọc và đón bạn mới!');
 root.onclick=act;canvas.addEventListener('pointerdown',tap);raf=requestAnimationFrame(frame);
 return {back,stop(){if(closed)return;closed=true;observer.disconnect();cancelAnimationFrame(raf);root.onclick=null;canvas.removeEventListener('pointerdown',tap);root.replaceChildren()}}
}
