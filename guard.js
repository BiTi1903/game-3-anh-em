import {match,seeds,gardens,cols,rows,play,tick,burst} from './guard-rules.js?v=b59ec134423b';

function crop(i){
 return '<i style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>'
}
function draw(ctx,g,w,h){
 ctx.clearRect(0,0,w,h);
 const dx=w/cols,dy=h/rows,size=Math.min(dx,dy);
 for(const b of g.shots){
  ctx.beginPath();ctx.arc(dx*b.x,dy*(b.row+.5),size*.095,0,Math.PI*2);
  ctx.fillStyle=b.type===3?'#64eaff':b.type===4?'#ff4a99':'#ff9823';ctx.fill();
  ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
 }
 for(const e of g.enemies){
  const r=size*(e.boss?.42:e.fast?.26:.33);
  ctx.save();ctx.translate(dx*e.x,dy*(e.row+.51));
  ctx.scale(r,r);
  ctx.fillStyle='#23413855';ctx.beginPath();ctx.ellipse(0,.79,.92,.2,0,0,Math.PI*2);ctx.fill();
  ctx.translate(0,-.16*Math.abs(Math.sin(g.time*(e.fast?9:5)+e.row)));
  ctx.fillStyle=e.boss?'#ffc151':'#443060';
  ctx.beginPath();ctx.moveTo(-.75,0);ctx.lineTo(-.94,-1.16);ctx.lineTo(0,-.47);ctx.lineTo(.8,-1.16);ctx.lineTo(.75,0);ctx.fill();
  const fill=ctx.createRadialGradient(-.32,-.55,.09,0,0,1);
  fill.addColorStop(0,e.hit?'white':e.slow?'#8ef6ff':e.boss?'#ff8372':e.fast?'#ff93c8':'#ba95ff');
  fill.addColorStop(1,e.slow?'#205d9f':'#381f60');ctx.fillStyle=fill;
  ctx.beginPath();ctx.ellipse(0,0,1,.86,0,0,Math.PI*2);ctx.fill();
  for(const sign of [-1,1]){
   ctx.fillStyle='#fff8b1';ctx.beginPath();ctx.ellipse(-.2+sign*.33,-.07,.23,.14,-sign*.46,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#331e4c';ctx.fillRect(-.32+sign*.33,-.16,.12,.2)
  }
  ctx.fillStyle='#3b2149';ctx.fillRect(-.8,-1.38,1.6,.14);
  ctx.fillStyle='#ffbd69';ctx.fillRect(-.8,-1.38,1.6*e.life/e.max,.14);
  ctx.restore()
 }
 if(g.flash){ctx.fillStyle='rgba(255,244,171,'+g.flash+')';ctx.fillRect(0,0,w,h)}
}
export function openTable({root,tone,onBack}){
 const box=document.createElement('div');
 box.className='guard';
 box.innerHTML=`<div class="gdTop"><button data-do="exit" aria-label="Tạm dừng để về chọn trò">‹ Về</button><strong></strong><span></span><b></b><button data-do="pause" aria-label="Tạm dừng"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path stroke="currentColor" stroke-width="5" d="M5 2v16M15 2v16"/></svg></button></div>
 <div class="gdField"><div class="gdGrid">${Array.from({length:rows*cols},(_,i)=>'<button data-cell="'+i+'"></button>').join('')}</div><canvas aria-hidden="true"></canvas></div>
 <div class="gdTools">${seeds.map((s,i)=>'<button data-seed="'+i+'" aria-label="'+s.name+' · '+s.cost+' nắng">'+crop(s.art)+'<span>'+s.cost+'</span></button>').join('')}
 <button data-seed="-1"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(36 16 16)" stroke="#643f29" stroke-width="2"><path stroke-width="4" d="M16 8v13"/><path fill="#ffb043" d="M11 3h10q0 7-5 7t-5-7Z"/><path fill="#b7d9e3" d="M9 17h14q0 10-7 13-7-3-7-13Z"/></g></svg>Nhổ</button><button data-do="pet" aria-label="Mochi đánh toàn vườn"><i></i><span></span></button></div>
 <div class="gdHint" role="status"></div><div class="gdCover"></div>`;
 root.replaceChildren(box);
 const find=q=>box.querySelector(q),canvas=find('canvas'),ctx=canvas.getContext('2d'),cover=find('.gdCover'),hint=find('.gdHint');
 const cells=[...box.querySelectorAll('[data-cell]')],cards=[...box.querySelectorAll('[data-seed]')];
 const energy=find('strong'),wave=find('.gdTop span'),hearts=find('b'),pet=find('[data-do=pet] span');
 let g=match(),selected=0,frame,last,until=0;
 function say(msg){hint.textContent=msg;until=g.time+2.3}
 function render(update=true){
  draw(ctx,g,canvas.width,canvas.height);
  if(!update)return;
  const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  text(energy,'☀ '+Math.floor(g.energy));text(hearts,'♥ '+g.hearts);
  text(wave,'Đợt '+(g.plan[g.next-1]?.wave||1)+'/3');
  text(pet,g.charge?Math.ceil(g.charge)+'s':'Mochi');
  if(g.time>=until)text(hint,selected===-1?'Nhổ cây để lấy lại một nửa nắng':seeds[selected].name+' · '+seeds[selected].hint);
  cards.forEach((c,i)=>{
   const active=Number(c.dataset.seed)===selected;
   if(c.ariaPressed!==String(active))c.ariaPressed=String(active);
   c.classList.toggle('gdDim',seeds[i]?.cost>g.energy)
  });
  const next=g.plan[g.next];
  cells.forEach((cell,i)=>{
   const p=g.grid[i],key=p?p.type+'/'+p.level:'empty';
   if(cell.dataset.key!==key){
    cell.dataset.key=key;
    cell.setAttribute('aria-label','Làn '+(1+Math.floor(i/cols))+', ô '+(1+i%cols)+(p?', '+seeds[p.type].name+' cấp '+p.level:', trống'));
    cell.innerHTML=p?crop(seeds[p.type].art)+(p.level===2?'<small>★</small>':'')+'<u></u>':''
   }
   if(p){
    cell.classList.toggle('gdPulse',p.pulse>0);
    const hp=Math.ceil(100*p.hp/(seeds[p.type].hp*p.level));
    if(cell.lastChild.dataset.hp!==String(hp)){
     cell.lastChild.dataset.hp=hp;cell.lastChild.style.transform='scaleX('+hp/100+')'
    }
   }
   cell.classList.toggle('gdWarn',!!next&&next.at-g.time<2&&i===next.row*cols+cols-1)
  });
 }
 function screen(){
  cancelAnimationFrame(frame);
  const ready=g.state==='ready',paused=g.state==='paused',won=g.state==='won';
  const more=won&&g.stage<gardens.length-1;
  box.dataset.stage=g.stage;
  for(const el of box.children)if(el!==cover)el.inert=true;
  cover.hidden=false;
  cover.innerHTML=`<div><i></i><h2>${ready?'Vườn Hộ Vệ':paused?'Tạm dừng':won?'Giữ vườn thành công!':'Quái đã vào vườn'}</h2>
  <b>${g.stage+1} / 3 · ${gardens[g.stage]}</b>
  <p>${ready?'Chọn cây rồi chạm ô đất. Đặt cà rốt bên trái để bắn quái từ bên phải. Giữ ít nhất 1 tim qua 3 đợt.':paused?'Trồng lại cùng cây để nâng cấp một lần. Chạm Mochi để đánh và làm chậm cả đàn.':'Hạ '+g.kills+' quái · Còn '+g.hearts+' tim'}</p>
  <button data-do="start">${ready?'Bắt đầu':paused?'Chơi tiếp':more?'Đến '+gardens[g.stage+1]:'Chơi lại'}</button>
  <button data-do="exit">Về chọn trò</button></div>`;
  render()
 }
 function loop(now){
  let dt=Math.min(.15,(now-last)/1000);last=now;
  const hp=g.hearts,k=g.kills,w=g.next,slot=Math.floor(g.time*15);
  while(dt>0){const step=Math.min(dt,1/30);tick(g,step);dt-=step}
  if(hp!==g.hearts)tone('hurt');
  else if(k!==g.kills)tone('pickup');
  if(g.next!==w&&g.plan[w].wave!==g.plan[w-1]?.wave)say(['Đặt cà rốt bên trái ô sáng cùng làn','Trồng lại cùng cây để nâng cấp','Đợt cuối · Chạm Mochi để đánh cả đàn'][g.plan[w].wave-1]);
  if(g.state!=='playing'){tone(g.state==='won'?'arenaWin':'arenaEnd');screen();return}
  render(slot!==Math.floor(g.time*15));frame=requestAnimationFrame(loop)
 }
 function pause(){if(g.state==='playing'){g.state='paused';screen()}}
 function visibility(){if(document.hidden)pause()}
 box.onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const {do:action,cell,seed}=btn.dataset;
  if(action==='exit')return g.state==='playing'?pause():onBack();
  if(action==='start'){
   if(g.state==='won')g=match((g.stage+1)%gardens.length);
   if(g.state==='lost')g=match(g.stage);
   if(g.state==='ready'){selected=0;until=0}
   box.dataset.stage=g.stage;cover.hidden=true;
   for(const el of box.children)el.inert=false;
   g.state='playing';last=performance.now();frame=requestAnimationFrame(loop);return
  }
  if(g.state!=='playing')return;
  if(action==='pause')return pause();
  if(action==='pet'){
   if(burst(g)){tone('pet:play',1,1);say('Mochi · Làm chậm cả đàn trong 3 giây')}
   else say(g.charge?'Mochi đang hồi sức':'Đợi quái xuất hiện nhé')
  }else if(seed!==undefined){selected=Number(seed);until=0}
  else if(cell!==undefined){
   const p=g.grid[cell];
   if(play(g,Number(cell),selected)){
    tone(selected===-1?'pickup':'sow');
    if(selected===-1)selected=0;
    else if(p)say(seeds[selected].name+' đã lên cấp 2')
   }else say(selected===-1?'Ô này chưa có cây':p&&p.type!==selected?'Nhổ cây cũ để đổi cây':p?.level===2?'Cây đã đạt cấp tối đa':g.energy<seeds[selected].cost?'Cần thêm '+Math.ceil(seeds[selected].cost-g.energy)+' nắng':'Quái đang đứng ở ô này')
  }
  render()
 };
 const resize=new ResizeObserver(()=>{
  const scale=Math.min(window.devicePixelRatio,2);
  canvas.width=Math.round(canvas.clientWidth*scale);canvas.height=Math.round(canvas.clientHeight*scale);render()
 });
 resize.observe(canvas);document.addEventListener('visibilitychange',visibility);screen();
 return {back(){if(g.state==='playing')pause();else onBack()},stop(){
  cancelAnimationFrame(frame);resize.disconnect();document.removeEventListener('visibilitychange',visibility);box.remove()
 }}
}
