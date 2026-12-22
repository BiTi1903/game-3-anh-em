// Distances are measured in beds. Rows never share projectiles.
export const cols=6,rows=4;
export const seeds=[
 {name:'Cà rốt',art:0,cost:40,hp:65,hint:'Bắn thẳng về bên phải',damage:21,delay:1.05},
 {name:'Hoa nắng',art:8,cost:30,hp:45,hint:'Tạo 15 nắng mỗi 6 giây',delay:6},
 {name:'Bí vàng',art:2,cost:25,hp:340,hint:'Chặn quái, trồng phía trước'},
 {name:'Dâu băng',art:1,cost:55,hp:60,hint:'Bắn làm chậm quái',damage:15,delay:1.3},
 {name:'Thanh long',art:5,cost:85,hp:70,hint:'Bắn nổ lan trong làn',damage:35,delay:1.75}
];
export const gardens=['Đồi sớm','Suối sương','Đỉnh hoàng hôn'];
export function match(stage=0){
 const plan=[];
 for(let wave=0;wave<3;wave++){
  const count=5+wave*2+stage;
  for(let i=0;i<count;i++){
   const boss=i===count-1,fast=!boss&&(i+stage)%3===2;
   plan.push({wave:wave+1,at:wave*28+i*(3.7-.48*wave-.35*stage),
    row:(i*3+wave+stage+Math.floor(i/4)*2)%rows,boss,fast})
  }
 }
 return {stage,plan,time:0,next:0,energy:150,hearts:3,charge:0,flash:0,
  grid:Array(cols*rows).fill(null),enemies:[],shots:[],state:'ready',kills:0}
}
function hurt(e,damage){
 e.life-=damage;e.hit=.14
}
export function play(g,index,type){
 if(g.state!=='playing'||!Number.isInteger(index)||index<0||index>=g.grid.length)return false;
 const p=g.grid[index],s=seeds[type];
 if(type===-1){
  if(!p)return false;
  g.energy+=Math.floor(seeds[p.type].cost*p.level/2);g.grid[index]=null
 }else{
  if(!s||g.energy<s.cost||p&&(p.type!==type||p.level===2))return false;
  const row=Math.floor(index/cols),x=index%cols+.5;
  if(g.enemies.some(e=>e.row===row&&Math.abs(e.x-x)<.35))return false;
  g.energy-=s.cost;
  const level=p?2:1;
  g.grid[index]={row,x,type,level,hp:s.hp*level,wait:p?p.wait:type===1?6:0,pulse:0}
 }
 return true
}
export function burst(g){
 if(g.state!=='playing'||g.charge>0||!g.enemies.length)return false;
 g.charge=24;g.flash=.48;
 for(const e of g.enemies){hurt(e,95);e.slow=3}
 return true
}
function shoot(g,p,dt){
 const s=seeds[p.type];
 p.pulse=Math.max(0,p.pulse-dt);
 if(!s.delay)return;
 p.wait-=dt;
 if(p.wait>0)return;
 if(p.type===1)g.energy+=15*p.level;
 else{
  if(!g.enemies.some(e=>e.row===p.row&&e.x>=p.x&&e.life>0))return;
  g.shots.push({x:p.x,row:p.row,type:p.type,power:s.damage*p.level})
 }
 p.pulse=.23;p.wait=s.delay
}
function move(g,e,dt){
 e.hit=Math.max(0,e.hit-dt);e.slow=Math.max(0,e.slow-dt);
 const x=e.x-e.speed*dt*(e.slow>0?.45:1);
 for(let col=cols-1;col>=0;col--){
  const index=e.row*cols+col,p=g.grid[index];
  if(!p||p.x>e.x||x>p.x+.42)continue;
  if((p.hp-=dt*(e.boss?36:19))<=0)g.grid[index]=null;
  return
 }
 e.x=x;
 if(x<0){e.escaped=true;g.hearts=Math.max(0,g.hearts-1)}
}
// The caller limits simulation steps to 1/30 s to avoid tunnelling.
export function tick(g,dt){
 if(g.state!=='playing')return;
 g.time+=dt;g.energy+=dt*4;
 g.charge=Math.max(0,g.charge-dt);g.flash=Math.max(0,g.flash-dt);
 while(g.plan[g.next]?.at<=g.time){
  const step=g.plan[g.next++],life=(step.boss?290:step.fast?75:105)+(step.wave-1)*30+g.stage*(step.boss?180:46);
  g.enemies.push({...step,life,max:life,x:6.24,speed:(step.boss?.25:step.fast?.54:.31)+.04*g.stage,hit:0,slow:0})
 }
 for(const p of g.grid)if(p)shoot(g,p,dt);
 g.shots=g.shots.filter(b=>{
  b.x+=dt*5;
  const target=g.enemies.find(e=>e.life>0&&e.row===b.row&&Math.abs(e.x-b.x)<.31);
  if(!target)return b.x<6.6;
  hurt(target,b.power);
  if(b.type===3)target.slow=2.2;
  if(b.type===4)for(const e of g.enemies)if(e!==target&&e.row===b.row&&Math.abs(e.x-target.x)<1.4)hurt(e,b.power);
  return false
 });
 g.enemies=g.enemies.filter(e=>{
  if(e.life<=0){g.energy+=8;g.kills++;return false}
  move(g,e,dt);return !e.escaped
 });
 if(!g.hearts)g.state='lost';
 else if(g.next===g.plan.length&&!g.enemies.length)g.state='won'
}
