import {numbers} from './numbers.js?v=fde546c3e713';
export const bloom=numbers('games.bloom',{area:'games',title:'Bom Hoa'},{
 time:[150000,'Thời gian một trận',{time:'ms',min:20000,max:1800000}],hp:[2,'Số tim ban đầu',{unit:'tim',min:1,max:9}],most:[3,'Số tim tối đa',{unit:'tim',min:1,max:9}],
 fuse:[2090,'Bom nổ sau',{time:'ms',min:500,max:20000}],flame:[440,'Lửa cháy trong',{time:'ms',min:100,max:5000}],safe:[1550,'Bất tử sau khi trúng bom',{time:'ms',max:20000}],
 range:[2,'Tầm nổ ban đầu',{unit:'ô',min:1,max:20}],rangeMost:[7,'Tầm nổ tối đa',{unit:'ô',min:1,max:20}],bombs:[1,'Số bom ban đầu',{unit:'quả',min:1,max:20}],bombsMost:[4,'Số bom tối đa',{unit:'quả',min:1,max:20}],
 step:[180,'Thời gian đi một ô',{time:'ms',min:65,max:2000}],bot:[230,'Máy đi một ô',{time:'ms',min:65,max:2000}],shoe:[30,'Mỗi đôi giày nhanh hơn',{time:'ms',max:60}],mud:[150,'Bùn làm chậm',{time:'ms',max:5000}],
 rush:[6000,'Tăng tốc trong',{time:'ms',min:500,max:120000}],cloak:[7000,'Tàng hình trong',{time:'ms',min:500,max:120000}],magnet:[8000,'Nam châm trong',{time:'ms',min:500,max:120000}]
});
// Keyed by map number. The number also picks the layout, so it never changes.
export const bloomMaps={
 0:['Đảo Dừa',15,13,'#167a7c','#ffdf9b','#f7ce85','#568373','#73d873','#ff9561'],
 2:['Hồ Băng',17,15,'#34609d','#d5faff','#b6ecfa','#598ccd','#65e4e3','#bba4ff'],
 6:['Rừng Trúc',17,15,'#125655','#aadc9a','#93d4a9','#377654','#368556','#ffe994'],
 7:['Suối Kẹo',19,13,'#a24b72','#ffc2d4','#ffcddf','#ae5782','#e065ba','#fff8aa'],
 9:['Núi Lửa',17,15,'#762e43','#ffa672','#eb8860','#643651','#f75241','#ffd45a'],
 17:['Vũ Trụ Tím',21,17,'#2e1b50','#9589cb','#a696db','#523687','#8d44dc','#ffc8f9']
};
export const newSeed=()=>1+Math.floor(Math.random()*2147483646);
export const CRATE=6,ICE=7,CRACK=8,MUD=9,FULL=10,SHIELD=11,RUSH=12,CLOAK=13,HEART=14,MAGNET=15,PIERCE=16;
export const bonus=k=>k>=3&&k<=5||k>=FULL&&k<=PIERCE;
const soft=k=>k===2||k>=CRATE&&k<=CRACK;
const rand=(seed,i)=>{
 let x=(seed+Math.imul(i+31,0x9e3779b1))|0;
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return (x^(x>>>16))>>>0
};
// Rows/columns of free passages connect every cluster of permanent walls.
// Random gaps, barriers and drops use the same seed for preview, host and guests.
function post(kind,x,y){
 switch(kind){
  case 0:return x%2&&y%2;
  case 2:return y%3===1&&x%3!==0;
  case 6:return x%5&&y%5&&x%5===y%5;
  case 7:return y%4===1&&x%5!==0||x%5===3&&y%4===2;
  default:return x%4&&y%4&&(x%4===1||y%4===3)
 }
}
export function bloomWorld(map,members,seed=newSeed()){
 const [,w,h]=bloomMaps[map];
 const ox=seed%5,oy=(seed>>>4)%5;
 const tiles=Array.from({length:w*h},(_,i)=>{
  const x=i%w,y=Math.floor(i/w);
  if(Math.min(x,w-1-x)+Math.min(y,h-1-y)<=3)return 0;
  const n=rand(seed,i);
  if(x&&y&&x<w-1&&y<h-1&&post(map%9,x+ox,y+oy)&&n%10!==0)return 1;
  const lane=map<6?x===Math.floor(w/2)||y===Math.floor(h/2):
   map<12?(x+2*y+ox)%8===0:(x+y*3+oy)%11===0;
  if((n>>>8)%100<(lane?22:map<6?73:map<12?75:80)){
   const r=(n>>>16)%100;
   return r<26?CRATE:r<(map===2?58:map>=12?48:37)?ICE:2
  }
  return (n>>>24)%10<(map<6?1:2)?MUD:0
 });
 const p=members.map(({id,bot})=>({id,bot:!!bot,cell:[0,w*h-1,w-1,w*(h-1)][id],hp:bloom.hp,range:bloom.range,cap:bloom.bombs,speed:0,move:0,safe:0,seq:0,full:0,shield:0,rush:0,cloak:0,magnet:0,pierce:0}));
 return {boom:map+1,seed,w,h,tiles,p,bombs:[],flames:[],time:bloom.time,winner:null}
}
function next(g,i,d){
 const j=i+d;
 return j<0||j>=g.tiles.length||Math.abs(i%g.w-j%g.w)>1?-1:j
}
const directions=g=>[1,-1,g.w,-g.w];
export function blast(g,b){
 const cells=[b.cell];
 for(const d of directions(g)){
  let i=b.cell;
  for(let step=0;step<b.range;step++){
   i=next(g,i,d);
   if(i<0||g.tiles[i]===1)break;
   cells.push(i);
   if(!b.pierce&&soft(g.tiles[i])||g.bombs.some(q=>q.cell===i))break
  }
 }
 return cells
}
const open=(g,i)=>i>=0&&g.tiles[i]!==1&&!soft(g.tiles[i])&&!g.bombs.some(b=>b.cell===i);
function robot(g,p){
 const danger=new Set(g.flames.map(q=>q.cell));
 for(const b of g.bombs)for(const i of blast(g,b))danger.add(i);
 const unsafe=danger.has(p.cell),dirs=directions(g);
 const plan=[{i:p.cell,step:0}],seen=new Set([p.cell]);
 const foes=g.p.filter(q=>q!==p&&q.hp&&!q.cloak);
 const near=i=>foes.some(q=>q.cell===i);
 // Walk to the nearest refuge, bonus or wall that opens a new route.
 for(const {i,step} of plan){
  if(!danger.has(i)){
   if(unsafe||bonus(g.tiles[i])||near(i)||dirs.some(d=>near(next(g,i,d))||soft(g.tiles[next(g,i,d)]))){
    if(step)return step;
    if(!unsafe&&!p.move&&open(g,i))p.seq++;
    return 0
   }
  }
  for(const d of dirs){
   const j=next(g,i,d);
   if(seen.has(j)||!open(g,j)||!unsafe&&danger.has(j))continue;
   seen.add(j);plan.push({i:j,step:step||d})
  }
 }
 return 0
}
function take(g,p,i){
 const item=g.tiles[i];
 if(!bonus(item))return;
 g.tiles[i]=0;
 switch(item){
  case 3:p.range=Math.min(bloom.rangeMost,p.range+1);break;
  case 4:p.cap=Math.min(bloom.bombsMost,p.cap+1);break;
  case 5:p.speed=Math.min(3,p.speed+1);break;
  case FULL:p.full=1;break;
  case SHIELD:p.shield=1;break;
  case RUSH:p.rush=bloom.rush;break;
  case CLOAK:p.cloak=bloom.cloak;break;
  case HEART:p.hp=Math.max(p.hp,Math.min(bloom.most,p.hp+1));break;
  case MAGNET:p.magnet=bloom.magnet;break;
  case PIERCE:p.pierce=1;break
 }
}
function debris(g,i){
 const k=g.tiles[i];
 if(k===ICE)return CRACK;
 if(k===MUD)return k;
 if(!soft(k))return 0;
 const roll=rand(g.seed+193,i);
 if(k===2&&roll%10<4)return 0;
 return roll%100<(k===CRATE?74:39)?FULL+(roll>>>12)%7:3+(roll>>>12)%3
}
export function bloomTick(g,inputs,ms){
 if(g.winner!==null)return;
 g.time=Math.max(0,g.time-ms);
 g.flames=g.flames.filter(f=>(f.left-=ms)>0);
 for(const p of g.p){
  if(!p.hp)continue;
  p.move=Math.max(0,p.move-ms);p.safe=Math.max(0,p.safe-ms);
  for(const key of ['rush','cloak','magnet'])p[key]=Math.max(0,p[key]-ms);
  const [x=0,y=0,,,,,seq=0]=inputs[p.id]||[];
  const before=p.seq;
  const step=p.bot?(p.move?0:robot(g,p)):Math.abs(x)>Math.abs(y)?Math.sign(x):Math.sign(y)*g.w;
  if(!p.bot&&seq>p.seq)p.seq=seq;
  if(before!==p.seq&&open(g,p.cell)&&g.bombs.filter(b=>b.id===p.id).length<p.cap){
   g.bombs.push({cell:p.cell,id:p.id,range:p.full?Math.max(g.w,g.h):p.range,pierce:p.pierce,left:bloom.fuse});
   p.full=p.pierce=0
  }
  if(!p.move&&step&&open(g,next(g,p.cell,step))){
   p.cell+=step;
   const delay=(p.bot?bloom.bot:bloom.step)-bloom.shoe*p.speed;
   p.move=Math.max(65,delay*(p.rush?.55:1))+(g.tiles[p.cell]===MUD?bloom.mud:0);
   take(g,p,p.cell)
  }
  if(p.magnet)for(const d of directions(g))take(g,p,next(g,p.cell,d))
 }
 const burning=new Set(g.flames.map(f=>f.cell));
 const queue=g.bombs.filter(b=>(b.left-=ms)<=0||burning.has(b.cell));
 const hit=new Set();
 for(const b of queue)for(const i of blast(g,b)){
  hit.add(i);
  const chain=g.bombs.find(q=>q.cell===i);
  if(chain&&!queue.includes(chain))queue.push(chain)
 }
 if(queue.length){
  g.bombs=g.bombs.filter(b=>!queue.includes(b));
  for(const i of hit){
   g.tiles[i]=debris(g,i);
   burning.add(i);g.flames.push({cell:i,left:bloom.flame})
  }
 }
 for(const p of g.p)if(p.hp&&!p.safe&&burning.has(p.cell)){if(p.shield)p.shield=0;else p.hp--;p.safe=bloom.safe}
 const alive=g.p.filter(p=>p.hp>0).sort((a,b)=>b.hp-a.hp);
 if(alive.length<=1||!g.time){
  g.winner=alive.length&&alive[0].hp!==alive[1]?.hp?alive[0].id:-1;
  g.time=0
 }
}
