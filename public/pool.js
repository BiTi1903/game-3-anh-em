// The playing surface is 2:1. Physics runs at 120 Hz, independent of canvas size.
const R=13,W=900,H=450,step=1/120;
const colors=['#fff9e7','#ffce17','#2669dd','#ed3043','#763ebb','#ff822c','#139c76','#973752','#181e31'];
export function rack(pockets=8){
 const balls=[{id:0,x:204,y:225,vx:0,vy:0}];
 const order=[1,10,3,14,8,6,4,15,5,12,9,7,11,2,13];
 for(let j=0;j<5;j++)for(let i=0;i<=j;i++)balls.push({id:order.shift(),x:610+j*23.1,y:225+(i-j*.5)*26.5,vx:0,vy:0});
 const holes=[[9,9],[W/2,5],[W-9,9],[9,H-9],[W/2,H-5],[W-9,H-9]];
 if(pockets===8)holes.push([5,H/2],[W-5,H/2]);
 return {balls,holes,turn:0,group:null,down:[],winner:null,first:null,reason:'Kéo lùi từ bi trắng rồi thả để đánh'}
}
const group=id=>id<8?0:1;
const live=(g,k)=>g.balls.some(b=>!b.out&&b.id&&b.id!==8&&group(b.id)===k);
function resolve(g){
 const {first,down,turn,balls}=g,cue=balls[0];
 const ownGroup=g.group==null?null:g.group^turn;
 const targetBlack=ownGroup!=null&&!live(g,ownGroup)&&!down.some(id=>id&&id!==8&&group(id)===ownGroup);
 const bad=first==null||cue.out||(targetBlack?first!==8:first===8||ownGroup!=null&&group(first)!==ownGroup);
 if(down.includes(8)){
  g.winner=targetBlack&&!bad?turn:1-turn;
  g.reason=targetBlack&&!bad?'Bi 8 vào lỗ!':'Phạm lỗi khi đưa bi 8 vào lỗ';return
 }
 if(!bad&&g.group==null&&down.length)g.group=group(down[0])^turn;
 const keep=!bad&&down.some(id=>group(id)===(g.group^turn));
 if(!keep)g.turn=1-turn;
 g.reason=bad?(cue.out?'Bi trắng vào lỗ':first==null?'Không chạm bi':'Chạm sai nhóm bi'):keep?'Vào lỗ! Đánh tiếp':'Đổi lượt';
 if(cue.out){
  cue.out=false;
  for(let i=0;i<80;i++){
   cue.x=180+30*(i%10);cue.y=225+30*Math.ceil(Math.floor(i/10)/2)*(i%20<10?1:-1);
   if(!balls.some(b=>b!==cue&&!b.out&&Math.hypot(b.x-cue.x,b.y-cue.y)<R*2+2))break
  }
 }
}
export function strike(g,dx,dy){
 const d=Math.hypot(dx,dy);
 if(d<5||g.rolling||g.winner!=null)return false;
 const v=Math.min(1450,8.4*d)/d;
 const cue=g.balls[0];
 cue.vx=dx*v;cue.vy=dy*v;
 g.rolling=true;g.first=null;g.down=[];g.reason='';return true
}
export function physics(g){
 let moving=false;
 for(const a of g.balls){
  if(a.out)continue;
  a.x+=a.vx*step;a.y+=a.vy*step;
  if(g.holes.some(([x,y])=>Math.hypot(a.x-x,a.y-y)<21)){
   a.out=true;a.vx=a.vy=0;g.down.push(a.id);continue
  }
  for(const [key,v,max] of [['x','vx',W],['y','vy',H]]){
   if(a[key]<R||a[key]>max-R){
    a[key]=Math.max(R,Math.min(max-R,a[key]));a[v]*=-.86
   }
  }
  const speed=Math.hypot(a.vx,a.vy),drag=speed<4?0:Math.max(0,1-(90/speed+.59)*step);
  a.vx*=drag;a.vy*=drag;
  if(drag)moving=true
 }
 for(let i=0;i<g.balls.length;i++){
  const a=g.balls[i];if(a.out)continue;
  for(let j=i+1;j<g.balls.length;j++){
   const b=g.balls[j];if(b.out)continue;
   const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
   if(!d||d>=R*2)continue;
   const x=dx/d,y=dy/d,q=(2*R-d)*.5;
   a.x-=x*q;a.y-=y*q;b.x+=x*q;b.y+=y*q;
   const impulse=((a.vx-b.vx)*x+(a.vy-b.vy)*y)*.98;
   if(impulse<=0)continue;
   if(!i)g.first??=b.id;
   a.vx-=x*impulse;a.vy-=y*impulse;b.vx+=x*impulse;b.vy+=y*impulse
  }
 }
 if(!moving){g.rolling=false;resolve(g)}
}
export function openTable({root,onBack,tone}){
 root.innerHTML='<div class="pool"><header><button class="light">‹ Sảnh</button><b>Bida · 2 người</b><select aria-label="Số lỗ"><option value="8">8 lỗ</option><option value="6">6 lỗ</option></select></header><div class="poolScore"></div><canvas aria-label="Bàn bida. Kéo lùi rồi thả để đánh."></canvas><footer><span></span><button class="yellow">Ván mới</button></footer></div>';
 const board=root.querySelector('canvas'),c=board.getContext('2d'),pick=root.querySelector('select'),status=root.querySelector('footer span'),score=root.querySelector('.poolScore');
 let g=rack(),aim,portrait,raf,prev,elapsed=0;
 const arc=(x,y,r,color)=>{c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,Math.PI*2);c.fill()};
 function line(x1,y1,x2,y2,w,color){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function paint(){
  const cue=g.balls[0];
  c.setTransform(2,0,0,2,0,0);
  if(portrait){c.translate(510,0);c.rotate(Math.PI/2)}
  c.translate(30,30);
  c.fillStyle='#603425';c.fillRect(-30,-30,960,510);
  c.fillStyle='#df9859';c.fillRect(-24,-24,948,498);
  c.fillStyle='#055044';c.fillRect(-14,-14,928,478);
  const felt=c.createRadialGradient(450,225,20,450,225,515);
  felt.addColorStop(0,'#159f89');felt.addColorStop(1,'#006154');
  c.fillStyle=felt;c.fillRect(0,0,W,H);
  for(let j=1;j<8;j++)for(const y of [-19,H+19])arc(W*j/8,y,3,'#fff3af');
  for(const [x,y] of g.holes){arc(x,y,25,'#0a453a');arc(x,y,22,'#101323')}
  if(aim){
   const {dx,dy}=aim,d=Math.hypot(dx,dy)||1,x=dx/d,y=dy/d,r=22+Math.min(84,d/2);
   for(let i=22;i<1000;i+=13){
    const a=cue.x+i*x,b=cue.y+i*y;
    if(a<0||a>W||b<0||b>H||g.balls.some(q=>q.id&&!q.out&&Math.hypot(q.x-a,q.y-b)<R*2))break;
    arc(a,b,2.5,'#ffffffc9')
   }
   line(cue.x-x*r,cue.y-y*r,cue.x-x*(r+330),cue.y-y*(r+330),8,'#ffda98');
   line(cue.x-x*r,cue.y-y*r,cue.x-x*(r+10),cue.y-y*(r+10),9,'#0a2950')
  }
  for(const {id,x,y,out} of g.balls){
   if(out)continue;
   arc(x+1,y+3,R+1,'#04293c88');arc(x,y,R,id>8?'#fffef3':colors[id]);
   if(id>8){
    c.save();c.clip();c.fillStyle=colors[id-8];c.fillRect(x-R,y-8,2*R,16);c.restore()
   }
   if(id){
    arc(x,y,7,'#fff');c.save();c.translate(x,y);if(portrait)c.rotate(-Math.PI/2);
    c.fillStyle='#0a1331';c.textAlign='center';c.textBaseline='middle';c.font='bold 11px sans-serif';c.fillText(id,0,1);c.restore()
   }
   arc(x-5,y-7,3,'#ffffffc0')
  }
  const note=aim?'Lực '+Math.min(100,Math.round(Math.hypot(aim.dx,aim.dy)*.58))+'%':g.reason;
  status.textContent=note;
  if(g.rolling)return;
  score.textContent=g.winner!=null?'Người '+(g.winner+1)+' thắng!':'Lượt '+(g.turn+1)+(g.group==null?' · Chưa chia nhóm':(live(g,g.group^g.turn)?(g.group^g.turn?' · Bi sọc':' · Bi trơn'):' · Đánh bi 8'))
 }
 function resize(){
  aim=null;portrait=root.clientWidth<root.clientHeight;
  board.width=portrait?1020:1920;board.height=portrait?1920:1020;paint()
 }
 function run(t){
  elapsed+=Math.min(.08,(t-prev)/1000);prev=t;
  const before=g.down.length;
  while(elapsed>=step&&g.rolling){physics(g);elapsed-=step}
  if(g.down.length>before)tone(640,.15,1100);
  paint();if(g.rolling)raf=requestAnimationFrame(run)
 }
 function pull(e){
  const dx=(aim.x-e.clientX)*board.width/board.clientWidth/2,dy=(aim.y-e.clientY)*board.height/board.clientHeight/2;
  aim.dx=portrait?dy:dx;aim.dy=portrait?-dx:dy
 }
 board.onpointerdown=e=>{
  if(g.rolling||g.winner!=null||aim||e.button!==0)return;
  board.setPointerCapture(e.pointerId);aim={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
 };
 board.onpointermove=e=>{if(aim?.id===e.pointerId){pull(e);paint()}};
 board.onpointerup=e=>{
  if(aim?.id!==e.pointerId)return;
  pull(e);
  if(strike(g,aim.dx,aim.dy)){
   prev=performance.now();elapsed=0;tone(245,.08,65);raf=requestAnimationFrame(run)
  }
  aim=null;paint()
 };
 board.onlostpointercapture=board.onpointercancel=()=>{aim=null;paint()};
 function reset(){cancelAnimationFrame(raf);aim=null;g=rack(+pick.value);paint()}
 root.querySelector('header button').onclick=onBack;
 root.querySelector('footer button').onclick=pick.onchange=reset;
 const observer=new ResizeObserver(resize);observer.observe(root);resize();
 return {back:onBack,stop(){observer.disconnect();cancelAnimationFrame(raf);root.replaceChildren()}}
}
