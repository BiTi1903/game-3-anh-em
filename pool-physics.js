// The playing surface is 2:1. Physics runs at 120 Hz, independent of canvas size.
export const R=13;
export const W=900;
export const H=450;
export const step=1/120;

export function rack(pockets=8){
 const balls=[{id:0,x:204,y:225,vx:0,vy:0}];
 const order=[1,10,3,14,8,6,4,15,5,12,9,7,11,2,13];
 for(let j=0;j<5;j++)for(let i=0;i<=j;i++)balls.push({id:order.shift(),x:610+j*23.1,y:225+(i-j*.5)*26.5,vx:0,vy:0});
 const holes=[[9,9],[W/2,5],[W-9,9],[9,H-9],[W/2,H-5],[W-9,H-9]];
 if(pockets===8)holes.push([5,H/2],[W-5,H/2]);
 return {balls,holes,turn:0,group:null,down:[],winner:null,first:null,reason:'Kéo lùi từ bi trắng rồi thả để đánh'}
}
const group=id=>id<8?0:1;
export const live=(g,k)=>g.balls.some(b=>!b.out&&b.id&&b.id!==8&&group(b.id)===k);
export function placeCue(g,x,y){
 if(!g.inHand||g.rolling||g.winner!=null||!Number.isFinite(x)||!Number.isFinite(y)||
  x<R||x>W-R||y<R||y>H-R||g.holes.some(([a,b])=>Math.hypot(a-x,b-y)<24)||
  g.balls.some(b=>b.id&&!b.out&&Math.hypot(b.x-x,b.y-y)<2*R))return false;
 Object.assign(g.balls[0],{x,y});return true
}
export function expireShot(g){
 if(g.rolling||g.winner!=null)return false;
 g.turn=1-g.turn;g.inHand=true;g.reason='Hết giờ';g.down=[];return true
}
// Intersect the ray of the cue centre with expanded object balls, stopping
// at the first cushion. The contact normal is the object ball's exit line.
export function aimContact(g,x,y){
 const cue=g.balls[0];
 let distance=Math.min(x?(x>0?W-R-cue.x:R-cue.x)/x:Infinity,y?(y>0?H-R-cue.y:R-cue.y)/y:Infinity);
 let target;
 for(const b of g.balls){
  if(!b.id||b.out)continue;
  const dx=b.x-cue.x,dy=b.y-cue.y,along=dx*x+dy*y,side=dx*y-dy*x;
  if(along<=0||Math.abs(side)>=2*R)continue;
  const hit=Math.max(0,along-Math.sqrt(4*R*R-side*side));
  if(hit<distance){target=b;distance=hit}
 }
 const own=g.group^g.turn;
 const legal=target&&(g.group==null?target.id!==8:live(g,own)?target.id!==8&&group(target.id)===own:target.id===8);
 return {x:cue.x+distance*x,y:cue.y+distance*y,target,legal}
}

function resolve(g){
 const {first,down,turn,balls}=g,cue=balls[0];
 const ownGroup=g.group==null?null:g.group^turn;
 const targetBlack=ownGroup!=null&&!live(g,ownGroup)&&!down.some(id=>id&&id!==8&&group(id)===ownGroup);
 const noRail=!down.length&&!g.rail;
 const bad=noRail||first==null||cue.out||(targetBlack?first!==8:first===8||ownGroup!=null&&group(first)!==ownGroup);
 if(down.includes(8)){
  g.winner=targetBlack&&!bad?turn:1-turn;
  g.reason=targetBlack&&!bad?'Bi 8 vào lỗ!':'Phạm lỗi khi đưa bi 8 vào lỗ';return
 }
 if(!bad&&g.group==null&&down.length)g.group=group(down[0])^turn;
 const keep=!bad&&down.some(id=>group(id)===(g.group^turn));
 if(!keep)g.turn=1-turn;
 g.inHand=bad;
 g.reason=bad?(cue.out?'Bi trắng vào lỗ':first==null?'Không chạm bi':noRail?'Thiếu chạm băng':'Chạm sai nhóm bi'):keep?'Vào lỗ! Đánh tiếp':'Đổi lượt';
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
 if(!Number.isFinite(d)||d<5||g.rolling||g.winner!=null)return false;
 const v=Math.min(1450,8.4*d)/d;
 const cue=g.balls[0];
 cue.vx=dx*v;cue.vy=dy*v;
 g.rail=false;g.inHand=false;g.rolling=true;g.first=null;g.down=[];g.reason='';return true
}
export function physics(g,impacts){
 let moving=false;
 const balls=g.balls;
 for(let i=0;i<balls.length;i++){
  const a=balls[i];
  if(a.out)continue;
  a.x+=a.vx*step;a.y+=a.vy*step;
  let sunk=false;
  // Only a ball next to a rail can fall into a pocket.
  if(a.x<30||a.x>W-30||a.y<30||a.y>H-30)for(const hole of g.holes){
   const x=a.x-hole[0],y=a.y-hole[1];
   if(x*x+y*y<441){sunk=true;break}
  }
  if(sunk){a.out=true;a.vx=a.vy=0;g.down.push(a.id);continue}
  if(g.first!=null&&(a.x<R||a.x>W-R||a.y<R||a.y>H-R))g.rail=true;
  if(a.x<R||a.x>W-R){if(impacts)impacts.rail=Math.max(impacts.rail,Math.abs(a.vx));a.x=Math.max(R,Math.min(W-R,a.x));a.vx*=-.86}
  if(a.y<R||a.y>H-R){if(impacts)impacts.rail=Math.max(impacts.rail,Math.abs(a.vy));a.y=Math.max(R,Math.min(H-R,a.y));a.vy*=-.86}
  if(!a.vx&&!a.vy)continue;
  const speed=Math.sqrt(a.vx*a.vx+a.vy*a.vy),drag=speed<4?0:Math.max(0,1-(90/speed+.59)*step);
  a.vx*=drag;a.vy*=drag;
  if(drag)moving=true
 }
 for(let i=0;i<balls.length;i++){
  const a=balls[i];if(a.out)continue;
  for(let j=i+1;j<balls.length;j++){
   const b=balls[j],dx=b.x-a.x;
   if(dx>=R*2||dx<=-R*2||b.out)continue;
   const dy=b.y-a.y,squared=dx*dx+dy*dy;
   if(!squared||squared>=4*R*R)continue;
   const d=Math.sqrt(squared);
   const x=dx/d,y=dy/d,q=(2*R-d)*.5;
   a.x-=x*q;a.y-=y*q;b.x+=x*q;b.y+=y*q;
   const impulse=((a.vx-b.vx)*x+(a.vy-b.vy)*y)*.98;
   if(impulse<=0)continue;
   if(impacts)impacts.ball=Math.max(impacts.ball,impulse);
   if(!i)g.first??=b.id;
   a.vx-=x*impulse;a.vy-=y*impulse;b.vx+=x*impulse;b.vy+=y*impulse
  }
 }
 if(!moving){g.rolling=false;resolve(g)}
}
