const sea=['#ff7d44','#3ce5dc','#ffe05d','#ff649e','#9b88ff','#6eed87'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function openTable({root,tone,onBack}){
 root.innerHTML='<div class="reef"><canvas aria-label="Cá lớn nuốt cá bé"></canvas><header><button class="light">‹ Chọn trò</button><b></b><button class="light">Dừng</button></header><section><h2></h2><p></p><button class="yellow"></button></section></div>';
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),panel=root.querySelector('section'),pause=root.querySelector('header button:last-child'),status=root.querySelector('b');
 const keys=new Set(),events=new AbortController();
 const on=(target,name,f)=>target.addEventListener(name,f,{signal:events.signal});
 let zone=-1,pearl=0,pulse=0;
 const zones=[['Vịnh san hô','#51dfeb','#107cbe','#101854'],['Rừng tảo','#65f2d9','#087e94','#133858'],['Biển đêm','#9996ff','#483cae','#161647']];
 let w,h,bg,hero,school,goal,score,hearts,immune,start,state,frame,time=0;
 function oval(x,y,a,b,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()
 }
 function fin(color,...points){
  c.fillStyle=color;c.beginPath();
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();c.fill()
 }
 function resize(){
  const d=Math.min(1.5,devicePixelRatio);
  const rect=canvas.getBoundingClientRect();
  if(!rect.width)return;
  const k=520/Math.min(rect.width,rect.height);
  w=rect.width*k;h=rect.height*k;
  canvas.width=rect.width*d;canvas.height=rect.height*d;c.setTransform(d/k,0,0,d/k,0,0);
  zone=-1;
  if(hero){
   hero.x=clamp(hero.x,hero.r,w-hero.r);hero.y=clamp(hero.y,hero.r,h-hero.r);goal=null
  }
 }
 function fish(p){
  const {x,y,r,dir,id}=p,me=hero===p,big=!me&&hero.r<=r;
  c.save();c.translate(x,y);c.scale(dir*r,r);
  const hue=sea[id],wiggle=.12*Math.sin(time*8+id);
  if(me){
   oval(0,0,1.57+pulse,1.12+pulse,immune>0?'#fff19e54':'#edffff35');
   if(score>=10)fin('#ffc926',-.65,-.12,-1.77,-.8+wiggle,-1.32,-.04+wiggle,-1.77,.8+wiggle);
   if(score>=20)fin('#f3759b',-.7,-.25,-.74,-1.1,.4,-.63,.7,0)
  }else if(p.pearl){
   oval(0,0,1.36,1.09,'#ffe763aa');
   fin('#fffbd6',0,-1.65,.12,-1.29,.49,-1.2,.12,-1.11,0,-.75,-.12,-1.11,-.49,-1.2,-.12,-1.29)
  }
  fin(hue,-.67,0,-1.59,-.57+wiggle,-1.43,wiggle,-1.59,.63+wiggle);
  fin(big?'#5c426e':hue,-.56,-.25,-.42,-.99,.26,-.59,.5,-.2);
  oval(0,0,1,.69,'#073467');oval(0,-.022,.95,.63,hue);
  oval(.1,.27,.74,.30,'#fff9cfad');
  if(id%2===0)for(const u of [-.6,-.17])oval(u,-.05,.084,u<-.4?.42:.57,'#fffceddb');
  oval(-.13,.12,.34,.18,'#2638835e');oval(-.16,.065,.3,.15,hue);
  oval(.52,-.135,.246,.259,'white');oval(.59,-.117,.15,.18,'#1b1742');oval(.64,-.18,.05,.05,'white');
  if(big){
   fin('#371438',.25,-.46,.8,-.19,.84,-.31,.34,-.55);
   fin('#fff',.65,.25,.8,.52,.9,.2)
  }else oval(.49,.21,.115,.058,'#ff6375');
  if(me){
   fin('#ffca39',-.35,-.71,-.43,-1.12,-.12,-.9,.03,-1.28,.21,-.92,.42,-1.13,.3,-.71);
   oval(.01,-.87,.078,.077,'#ff5785')
  }
  c.restore()
 }
 function spawn(first=false){
  const dir=Math.random()<.5?1:-1,small=Math.random()<.68;
  const r=small?Math.max(7,hero.r*(.36+Math.random()*.49)):hero.r*(1.12+Math.random()*.64);
  const x=first?(dir===1?.16:.84)*w:dir===1?-2*r:w+2*r;
  return {pearl:small&&!first&&Math.random()<.12,id:1+Math.floor(Math.random()*5),x,y:95+Math.random()*(h-161),dir,r,v:dir*(52+Math.random()*91+score*1.25)}
 }
 function message(kind,title,body,text){
  state=kind;panel.hidden=false;
  panel.querySelector('h2').textContent=title;panel.querySelector('p').textContent=body;panel.querySelector('button').textContent=text;
  pause.disabled=state!=='play'
 }
 function reset(){
  hero={x:w/2,y:h/2,r:20,id:0,dir:1};
  pulse=0;pearl=0;hearts=3;score=0;immune=1.8;goal=null;school=Array.from({length:16},()=>spawn(true))
 }
 function begin(){
  if(state==='end')reset();
  state='play';panel.hidden=true;pause.disabled=false;start=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)
 }
 const stopTime=()=>{if(state==='play'){keys.clear();message('pause','Tạm dừng','Cá đội vương miện là bạn.','Tiếp tục')}};
 function move(dt){
  time+=dt;immune-=dt;pulse=Math.max(0,pulse-dt*1.9);
  const key=(a,b)=>+(keys.has(a)||keys.has(b));
  const dx=goal?goal.x-hero.x:key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
  const dy=goal?goal.y-hero.y:key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
  const d=Math.hypot(dx,dy)||1,step=Math.min(245*dt,goal?d:Infinity)/d;
  hero.x=clamp(hero.x+dx*step,hero.r,w-hero.r);hero.y=clamp(hero.y+dy*step,58+hero.r,h-hero.r);
  if(dx)hero.dir=Math.sign(dx);
  for(let i=0;i<school.length;i++){
   const q=school[i];q.x+=q.v*dt;q.y+=14*dt*Math.sin(time*2+i);
   if(q.x< -q.r*3||q.x>w+q.r*3||q.y>h+q.r){school[i]=spawn();continue}
   if(Math.hypot(q.x-hero.x,(q.y-hero.y)*1.37)>.9*(q.r+hero.r))continue;
   if(q.r<hero.r){
    school[i]=spawn();hero.r+=1.15;score++;pulse=.44;if(q.pearl){immune=Math.max(immune,4);pearl=time+4}tone(440+score*15,.09,1100);
    if(score>=30){message('end','Vua đại dương','Bạn đã ăn đủ 30 cá nhỏ!','Chơi lại');break}
   }else if(immune<=0){
    hearts--;immune=2.1;school[i]=spawn();tone(215,.25,60);
    if(!hearts){message('end','Hết lượt','Bạn ăn được '+score+' cá nhỏ.','Thử lại');break}
   }
  }
 }
 function draw(now){
  const dt=Math.min(.06,Math.max(0,(now-start)/1000));start=now;
  if(state==='play')move(dt);
  const area=Math.min(2,Math.floor(score/10));
  if(zone!==area){
   zone=area;const [,a,b,d]=zones[zone];
   bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,a);bg.addColorStop(.48,b);bg.addColorStop(1,d)
  }
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  for(let i=0;i<6;i++){
   const x=.2*w*i;
   fin('#d0ffff16',x,0,x+48,0,x-100,h*.74,x-220,h*.74)
  }
  for(let j=0;j<24;j++){
   const x=w*j/23,r=17+22*Math.sin(j*1.7)**2;
   for(let i=0;i<3;i++)oval(x+12*i+Math.sin(time+j)*5,h-r*.36,8,1.5*r+14*Math.sin(i*3+j),['#106993','#075384','#21a8aa'][i]);
   oval(x,h,r*1.65,r,'#1c3979')
  }
  for(let i=0;i<(w*h>450000?32:20);i++){
   const y=h-((time*40+i*117)%h),x=(i*311)%w+Math.sin(i+time)*7;
   oval(x,y,4+i%6,4+i%6,'#d8fffd42');oval(x-2,y-2,1.6,1.6,'#eaffff')
  }
  for(const q of school)fish(q);
  c.globalAlpha=immune>0?.77+.22*Math.cos(time*9):1;fish(hero);c.globalAlpha=1;
  const text='♥'.repeat(hearts)+'  ·  '+score+'/30 · '+(pearl>time?'Khiên '+Math.ceil(pearl-time)+'s':zones[zone][0]);
  if(status.textContent!==text)status.textContent=text;
  if(state==='play')frame=requestAnimationFrame(draw)
 }
 function steer(e){
  const box=canvas.getBoundingClientRect();
  goal={x:(e.clientX-box.left)*w/box.width,y:(e.clientY-box.top)*h/box.height}
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);steer(e)};
 canvas.onpointermove=steer;
 on(window,'keydown',e=>{if(e.code.startsWith('Arrow')||/^Key[AWSD]$/.test(e.code)){goal=null;keys.add(e.code);e.preventDefault()}});
 on(window,'keyup',e=>keys.delete(e.code));on(window,'blur',stopTime);
 on(window,'resize',()=>{resize();if(state!=='play')draw(performance.now())});resize();reset();
 root.querySelector('header button').onclick=onBack;pause.onclick=stopTime;
 panel.querySelector('button').onclick=begin;
 message('intro','Cá lớn nuốt cá bé','Ăn 30 cá nhỏ. Né cá có nanh. Cá vàng cho khiên 4 giây.','Bắt đầu');
 frame=requestAnimationFrame(draw);
 return {back:onBack,stop(){cancelAnimationFrame(frame);events.abort();root.replaceChildren()}}
}
