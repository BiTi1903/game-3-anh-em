import {present} from './frame-meter.js?v=923ac1146a6c';
import {arenaNames,gunStats,unit,shotY,coverHeight} from './arena-config.js?v=923ac1146a6c';
export {arenaNames,gunStats};
import {restoreRoster} from './room-sync.js?v=923ac1146a6c';
import {frameBudget} from './frame-budget.js?v=923ac1146a6c';
import {createArcade} from './arcade.js?v=923ac1146a6c';
export {preparePixel} from './arcade.js?v=923ac1146a6c';
import {nightScore} from './score.js?v=923ac1146a6c';
import {colors,defaults as names} from './art.js?v=923ac1146a6c';
const palettes=[
 ['#f1d59d','#65ceef','#ff9862','#24bdde'],['#bed6e3','#60bcf1','#e8ae47','#2796be'],
 ['#8bd39c','#70cdab','#ff9572','#5abfa3'],['#ffd3dc','#e681ad','#9a85d9','#f28aa2'],
 ['#ceeffb','#6e9bf9','#8de4e2','#53a4dd'],['#e6d1ff','#f77bab','#82d4e5','#a175cf'],
 ['#6073a9','#6ebce3','#bd84f4','#304977'],['#ffe096','#81ba66','#ef995d','#22bca5']
];
export const maxHealth=10,bulletSpeed=736,chargeLimit=2000;
export function miniMap(i){
 const [floor,c1,c2]=palettes[i];
 return '<svg aria-hidden="true" viewBox="0 0 1320 760"><rect width="1320" height="760" rx="65" fill="'+floor+'"/>'+maps[i].map(([x,y,w,h],k)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(k%2?c2:c1)+'" rx="6" stroke="#183654" stroke-width="12"/><path d="M'+(x+7)+' '+(y+10)+'h'+(w-14)+'" stroke="#fff9" stroke-width="8"/>').join('')+spawns.map(([x,y],k)=>'<circle cx="'+x+'" cy="'+y+'" r="30" fill="'+(k?'#ef476f':'#139d5f')+'" stroke="#fff" stroke-width="10"/>').join('')+'</svg>'
}
const $=q=>document.querySelector(q),canvas=$('#arena'),ctx=canvas.getContext('2d'),W=1320,H=760,R=25;
const maps=[
 [[202,155,156,62],[962,543,156,62],[202,543,156,62],[962,155,156,62],[421,285,72,182],[827,285,72,182],[566,120,188,60],[566,580,188,60],[112,345,64,64],[1144,345,64,64],[624,343,72,72]],
 [[305,120,76,180],[939,460,76,180],[305,460,76,180],[939,120,76,180],[513,258,294,64],[513,438,294,64],[113,355,90,70],[1117,355,90,70],[614,100,92,64],[614,596,92,64]],
 [[172,209,76,162],[1072,389,76,162],[172,484,206,66],[942,210,206,66],[495,176,88,161],[737,423,88,161],[683,155,158,66],[479,539,158,66],[365,340,68,68],[887,352,68,68],[626,346,68,68]],
 [[180,130,160,64],[980,566,160,64],[180,566,160,64],[980,130,160,64],[385,208,70,147],[865,405,70,147],[565,311,190,138],[460,498,140,58],[720,204,140,58],[117,313,72,126],[1131,321,72,126]],
 [[264,110,84,84],[972,566,84,84],[264,566,84,84],[972,110,84,84],[453,110,69,220],[798,430,69,220],[610,329,100,102],[430,521,158,68],[732,171,158,68],[166,390,122,64],[1032,306,122,64]],
 [[216,188,225,63],[879,509,225,63],[216,509,225,63],[879,188,225,63],[538,92,64,160],[718,508,64,160],[515,338,290,84],[350,343,69,74],[901,343,69,74]],
 [[215,166,84,91],[1021,503,84,91],[352,351,164,62],[804,347,164,62],[552,143,216,64],[552,553,216,64],[628,314,64,132],[191,453,74,135],[1055,172,74,135],[406,119,61,102],[853,539,61,102]],
 [[184,229,190,61],[946,470,190,61],[184,470,190,61],[946,229,190,61],[477,170,78,136],[765,454,78,136],[438,481,181,64],[701,215,181,64],[628,348,64,64],[120,349,70,70],[1130,341,70,70]]
];
const spawns=[[98,114],[1222,646],[1222,114],[98,646]];
let opts,game,blocks,corners,anim,paused,prev,elapsed,fx=[],pressed={},mouse={},ctrl=[],local,latest,timer,pacing,report=[],sounds={};
let beat,renderer,angle=0,pitch=0,frameGap=85,rafActive=false,lastPaint=0,touchMode=false,touchKey='';
let charging=null,release=[0,0,0,0];
function unmount(){
 renderer?.dispose();renderer=null;
 if(canvas.dataset)delete canvas.dataset.view
}
function mountArcade(){
 const quality=document.body?.dataset?.graphics||opts.user.graphics;
 pacing=frameBudget();
 renderer=createArcade(ctx,{arena:opts.arena,W,H,blocks,local,mods:opts.user.gunMods,visible:clear,quality});
 if(canvas.dataset)canvas.dataset.view='arcade'
}
let boostId=0;
export function boost(){
 if(game&&!paused&&game.time<=90&&!local.dead&&!local.sprint&&local.boosts>0&&local.used===boostId)boostId++
}
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const norm=(x,y)=>{const d=Math.hypot(x,y)||1;return [x/d,y/d]};
function rectHit(x,y,pad=0){return blocks.some(([l,t,w,h])=>x>l-pad&&x<l+w+pad&&y>t-pad&&y<t+h+pad)}
function clear(a,b,r=4){const steps=Math.ceil(distance(a,b)/14);for(let i=1;i<steps;i++)if(rectHit(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,r))return false;return true}
function move(p,x,y,dt){
 const speed=(p.bot?148+opts.arena*5:231)*(p.sprint>0?1.65:1);
 const length=Math.hypot(x,y),amount=p.bot?1:Math.min(1,length),[u,v]=norm(x,y);
 const alpha=1-Math.exp(-dt*(length?16:22));
 p.vx=(p.vx||0)*(1-alpha)+u*amount*speed*alpha;
 p.vy=(p.vy||0)*(1-alpha)+v*amount*speed*alpha;
 const xx=clamp(p.x+p.vx*dt,43,W-43),yy=clamp(p.y+p.vy*dt,57,H-41);
 if(!rectHit(xx,p.y,R))p.x=xx;else p.vx=0;
 if(!rectHit(p.x,yy,R))p.y=yy;else p.vy=0;
}
function createPlayer(data,i){
 const [x,y]=spawns[i];
 return {...data,x,y,fired:0,used:0,aimX:x<W/2?1:-1,aimY:0,dir:x<W/2?1:-1,health:maxHealth,boosts:2,sprint:0,vx:0,vy:0,inv:0,k:0,d:0,ammo:gunStats(data.gun).mag,reload:0,dead:0,wait:0,hurt:0}
}
function spawn(p){
 const others=game.p.filter(q=>q!==p&&!q.dead);
 const s=spawns.map(([x,y])=>({x,y})).sort((a,b)=>Math.min(...others.map(q=>distance(b,q)))-Math.min(...others.map(q=>distance(a,q))));
 if(p===local){angle=s[0].x<W/2?0:Math.PI;pitch=0}
 Object.assign(p,s[0],{hitAt:null,inv:1.4,health:maxHealth,boosts:2,sprint:0,vx:0,vy:0,ammo:gunStats(p.gun).mag,dead:0,reload:0,hurt:0,wait:0})
}
function target(p,visible=true){
 return game.p.filter(q=>q.id!==p.id&&!q.dead&&(!visible||clear(p,q))).sort((a,b)=>distance(a,p)-distance(b,p))[0]
}
const decisions=new WeakMap();
function botControl(p){
 if(opts.practice)return [Math.sin(game.time+p.id),Math.cos(game.time*.7+p.id),0,0,false,false,0];
 let ai=decisions.get(p);
 if(!ai||ai.at-game.time>.12){ai={at:game.time,input:decide(p)};decisions.set(p,ai)}
 return ai.input
}
function decide(p){
 const enemy=target(p)||target(p,false);if(!enemy)return [0,0,0,0,0,0];
 const dist=distance(p,enemy),a=Math.atan2(enemy.y-p.y,enemy.x-p.x),open=clear(p,enemy);
 let dx,dy;
 if(!open){
  let dest=enemy,best=Infinity;
  for(const q of corners){
   const dist=distance(q,p);
   if(dist<=15)continue;
   const cost=dist*.7+distance(q,enemy);
   if(cost>=best||!clear(p,q,24))continue;
   const score=cost+(clear(q,enemy)?0:840);
   if(score<best){dest=q;best=score}
  }
  dx=dest.x-p.x;dy=dest.y-p.y;
 }else{
  const step=dist>400?1:dist<200?-1:0,strafe=Math.sin(game.time*1.47+p.id*2);
  dx=Math.cos(a)*step-Math.sin(a)*strafe;dy=Math.sin(a)*step+Math.cos(a)*strafe
 }
 const shot=a+(Math.random()-.5)*(.39-opts.arena*.022);
 return [dx,dy,Math.cos(shot),Math.sin(shot),+(open&&dist<675),0]
}
// yaw=0 looks along +X. Positive stick Y is backwards, right is +Z.
export function relativeMove(x,y,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return [-y*c-x*s,x*c-y*s]
}
// The view follows finger travel, independent of frame rate and hold time.
function swipe(dx,dy){
 const span=Math.max(320,Math.min(innerWidth,innerHeight));
 const sensitivity=.4+(opts.user?.sensitivity??50)*.012;
 angle+=dx*3.4*sensitivity/span;
 pitch=clamp(pitch-dy*1.45*sensitivity/span,-1,1)
}
const inHeight=h=>h>=.04&&h<=2.52;
const aimedHeight=d=>shotY+Math.tan(pitch)*d*unit;
function ready(){
 return game&&!paused&&game.time<=90&&game.time>0&&!local.dead&&!local.reload&&local.ammo>0&&!$('dialog').open
}
function begin(source){
 if(ready()&&!charging)charging={source,since:performance.now()}
}
function charge(now){
 return charging?clamp((now-charging.since)/chargeLimit,0,1):0
}
function finish(source,cancel=false){
 if(charging?.source!==source)return;
 if(!cancel&&ready()){
  // The tuple survives short taps between syncs and repeats safely on packet loss.
  // Freeze aim here, not when the next network poll happens.
  const yaw=Math.atan2(Math.sin(angle),Math.cos(angle));
  release=[release[0]+1,Math.round(charge(performance.now())*chargeLimit),yaw/Math.PI,pitch]
 }
 charging=null
}
function controls(dt=0){
 if(!local||local.dead||$('dialog').open){charging=null;return released}
 let dx=(+!!pressed.KeyD)-(+!!pressed.KeyA),dy=(+!!(pressed.KeyS||pressed.ArrowDown))-(+!!(pressed.KeyW||pressed.ArrowUp));
 if(sticks.move.active){dx=sticks.move.x;dy=sticks.move.y;if(Math.hypot(dx,dy)<.08)dx=dy=0}
 angle+=clamp(dt,0,.1)*((+!!pressed.ArrowRight)-(+!!pressed.ArrowLeft))*2.6;
 return [...relativeMove(dx,dy,angle),Math.cos(angle),Math.sin(angle),0,+!!pressed.KeyR,boostId,pitch,...release]
}
export function localInput(){return controls()}
function emit(p,c,num=10){for(let i=0;i<num;i++){const a=Math.random()*6.28,s=40+Math.random()*135;fx.push({x:p.x,y:p.y,height:p.height,dx:s*Math.cos(a),dy:s*Math.sin(a),life:.3+Math.random()*.25,color:c})}}
function shotSound(){if(performance.now()-(sounds.last||0)>70){opts.tone(340,.088,60,.06,'triangle');sounds.last=performance.now()}}
// Travel in short steps so wall collisions work at low frame rates too.
export function advanceShot(b,dt,walls,players){
 const pad=3+9*(b.power||0);
 const hit=(x,y)=>x<18||x>W-18||y<24||y>H-22||walls.some(([l,t,w,h],i)=>(b.height??shotY)<=coverHeight(i)+.17&&x>l-pad&&x<l+w+pad&&y>t-pad&&y<t+h+pad);
 b.life-=dt;
 const steps=Math.max(1,Math.ceil(Math.hypot(b.dx,b.dy)*dt/4));
 for(let j=0;j<steps&&b.life>0;j++){
  if(b.rise){
   b.height+=b.rise*dt/steps;
   if(b.height<=0){b.height=0;b.life=0;break}
  }
  const nx=b.x+b.dx*dt/steps,ny=b.y+b.dy*dt/steps;
  if(hit(nx,ny)){
   if(b.bounced){b.life=0;break}
   // Resolve each normal independently. A diagonal corner entry hits both.
   const xWall=hit(nx,b.y),yWall=hit(b.x,ny);
   if(xWall||!yWall)b.dx=-b.dx;
   if(yWall||!xWall)b.dy=-b.dy;
   b.bounced=true;
   continue
  }
  b.x=nx;b.y=ny;
  if(players&&inHeight(b.height??shotY)){
   const target=players.find(q=>q.id!==b.from&&!q.dead&&!q.inv&&distance(q,b)<R+4+pad);
   if(target){b.life=0;return target}
  }
 }
}
const released=[0,0,0,0,0,0];
function remoteInput(id){
 // The server also expires each guest separately. Stop latched input if
 // the host itself loses contact while its local simulation keeps ticking.
 const last=opts.lastSync?.();
 if(last!=null&&performance.now()-last>450)return released;
 return opts.getPlayers().find(q=>q.id===id)?.ctrl||released
}
export function chargedShot(ms){
 const power=clamp((ms-150)/(chargeLimit-150),0,1);
 return {power,speed:bulletSpeed+580*power,damage:2+Math.round(4*power),radius:power?38+100*power:0}
}
function fireShot(p,input,g){
 const [, ,ax,ay,fire,,,elevation=0,seq,ms,yaw,tilt]=input;
 const modern=seq!=null;
 if(modern?seq<=p.fired:!fire||(!ax&&!ay))return;
 if(p.wait>0)return;
 if(modern)p.fired=seq;
 // Enforce the charge time on the host too. A delayed release may arrive early.
 const duration=modern?Math.min(ms,Math.max(0,((p.lastShot??90)-game.time)*1000+160)):0;
 const {speed,power}=chargedShot(duration);
 p.lastShot=game.time;
 p.wait=p.bot?.38-opts.arena*.012:g.delay;p.ammo--;p.inv=0;
 const slope=modern?tilt:elevation,flat=Math.cos(slope),rise=Math.sin(slope)*speed*unit;
 const x=modern?Math.cos(yaw*Math.PI):p.aimX,y=modern?Math.sin(yaw*Math.PI):p.aimY;
 game.b.push({x:p.x+x*flat*21,y:p.y+y*flat*21,height:shotY+rise*21/speed,
  dx:x*flat*speed,dy:y*flat*speed,rise,power,from:p.id,life:2.6});
 if(p===local)shotSound()
}
function explode(b,direct){
 const from=game.p.find(p=>p.id===b.from);
 if(!from)return;
 const power=b.power||0,{radius,damage}=chargedShot(150+1850*power);
 const burst={x:b.x,y:b.y,height:b.height,at:game.time,power,from:b.from};
 game.bursts.push(burst);
 emit(b,power?'#ff8e31':'#ffdc70',power?12:4);
 if(power&&distance(local,b)<480)opts.tone(166,.14+power*.15,38,.06,'triangle');
 for(const q of game.p){
  if(q===from||q.dead||q.inv)continue;
  const d=Math.hypot(q.x-b.x,q.y-b.y,Math.max(0,b.height-2.52)/unit);
  if(q!==direct&&(d>=radius||!clear(b,q,0)))continue;
  const hit=q===direct?damage:Math.max(1,Math.round(damage*(1-d/radius)));
  q.health=Math.max(0,q.health-hit);q.hurt=.13;
  q.hitAt=game.time;
  q.hitAngle=q===direct?Math.atan2(-b.dy,-b.dx):Math.atan2(b.y-q.y,b.x-q.x);
  if(from===local)opts.tone(1050,.06,600,.06);
  if(q===local)opts.tone(158,.12,45,.07,'square');
  if(q.health===0){
   q.dead=2.5;q.d++;from.k++;emit(q,colors[q.hero],23);report.push({s:from.name+'  ✦  '+q.name,t:performance.now()});
   if(from===local)opts.tone(520,.2,1240);
   if(from.k>=10)game.time=0
  }
 }
}
function step(dt){
 game.time-=dt;
 if(opts.owner&&game.p.length>1){
  for(const p of game.p)if(p!==local&&!p.bot&&!opts.getPlayers().some(q=>p.id===q.id)){
   p.bot=true;p.name=names[p.hero]+' BOT';
  }
 }
 if(game.time>90)return;
 for(let p of game.p){
  const g=gunStats(p.gun);p.hurt=Math.max(0,p.hurt-dt);p.inv=Math.max(0,p.inv-dt);p.wait-=dt;
  const input=p.bot?botControl(p):p===local?ctrl:remoteInput(p.id);
  if(p.dead||p.reload||!p.ammo){
   if(input[8]>p.fired)p.fired=input[8];
   if(p===local)charging=null
  }
  if(p.dead>0){p.dead-=dt;if(p.dead<=0)spawn(p);continue}
  const [x,y,ax,ay,,load,request,elevation=0]=input;
  p.sprint=Math.max(0,p.sprint-dt);
  if(request>p.used){
   p.used=request;
   if(!p.sprint&&p.boosts>0){p.boosts--;p.sprint=2;emit(p,'#fff66b',12);if(p===local)opts.tone(440,.21,1170)}
  }
  move(p,x,y,dt);if(Math.abs(ax)>.02)p.dir=Math.sign(ax);
  if(ax||ay){[p.aimX,p.aimY]=norm(ax,ay);p.pitch=clamp(elevation,-1,1)}
  if(p.reload>0){p.reload-=dt;if(p.reload<=0){p.reload=0;p.ammo=g.mag}continue}
  if((load&&p.ammo<g.mag)||p.ammo===0){p.reload=g.reload;continue}
  fireShot(p,input,g)
 }
 for(const m of game.med){
  if(m.cd>0){m.cd-=dt;continue}
  const p=game.p.find(p=>!p.dead&&p.health<maxHealth&&distance(p,m)<39);
  if(p){p.health=Math.min(maxHealth,p.health+2);m.cd=14;emit(p,'#68ffb1');if(p===local)opts.tone(680,.22,1190)}
 }
 game.bursts=game.bursts.filter(e=>e.at-game.time<.36);
 for(const b of game.b){
  const direct=advanceShot(b,dt,blocks,game.p);
  if(b.life<=0)explode(b,direct)
 }
 game.b=game.b.filter(b=>b.life>0);
 if(game.time<=0)game.time=0
}
export function gameFrame(compact=false){
 if(!game)return null;
 const p=compact?game.p.map(player=>{
  if(player.bot)return player;
  const {name,hero,look,gun,ctrl,...motion}=player;
  return motion
 }):game.p;
 const frame={time:game.time,p,b:game.b,bursts:game.bursts,med:game.med};
 if(compact)return {...frame,compact:true};
 return JSON.parse(JSON.stringify(frame,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v))
}
export function receiveFrame(f){
 if(game&&f?.compact)f=restoreRoster(f,game.p);
 if(!opts||!game||opts.owner||!Array.isArray(f?.p)||!Array.isArray(f.b)||!Array.isArray(f.med)||!f.p.find(p=>p?.id===opts.me))return;
 if(f.b.length>96||!f.b.every(b=>b&&(b.bounced===undefined||typeof b.bounced==='boolean')&&[b.x,b.y,b.dx,b.dy,b.life,b.height??shotY,b.rise??0].every(Number.isFinite)&&(b.power==null||Number.isFinite(b.power)&&b.power>=0&&b.power<=1)&&Math.hypot(b.dx,b.dy)<bulletSpeed+581))return;
 if(!Array.isArray(f.bursts))f.bursts=[];
 if(f.bursts.length>64||!f.bursts.every(b=>b&&[b.x,b.y,b.height,b.power,b.at].every(Number.isFinite)&&b.power>=0&&b.power<=1))return;
 if(f.med.length>8||!f.med.every(m=>m&&[m.x,m.y,m.cd].every(Number.isFinite)))return;
 if(f.p.length>4||!Number.isFinite(f.time)||!f.p.every(p=>p&&Number.isInteger(p.hero)&&p.hero>=0&&p.hero<4&&Number.isInteger(p.id)&&p.id>=0&&p.id<4&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H&&typeof p.name==='string'&&p.name.length<=32&&Array.isArray(p.look)&&Array.isArray(p.gun)&&['x','y','health','ammo','k','d','dead','dir'].every(key=>Number.isFinite(p[key]))))return;
 for(const p of f.p){
  p.pitch=Number.isFinite(p.pitch)?clamp(p.pitch,-1,1):0;
  if(!Number.isFinite(p.aimX))p.aimX=p.dir||1;
  if(!Number.isFinite(p.aimY))p.aimY=0;
  const old=game.p.find(q=>p.id===q.id);
  if(p.id===opts.me&&(p.dead||p.reload))charging=null;
  if(old?.dead&&!p.dead&&p.id===opts.me){angle=p.x<W/2?0:Math.PI;pitch=0}
  if(old&&old.health>p.health)emit(p,'#ffd950');
  if(old&&p.id===opts.me&&old.ammo>p.ammo)shotSound();
  if(old&&!old.dead&&!p.dead&&distance(old,p)<90){p.tx=p.x;p.ty=p.y;p.x=old.x;p.y=old.y}
 }
 const now=performance.now();
 frameGap+=.2*(clamp(now-latest,50,360)-frameGap);
 game=f;local=game.p.find(q=>q.id===opts.me);latest=now
}
function simulateGuest(dt){
 const lag=performance.now()-latest;
 for(const p of game.p){
  if(p.tx!=null){const moving=p===local&&(ctrl[0]||ctrl[1]);const alpha=1-Math.exp(-dt*(moving?3:17));p.x+=(p.tx-p.x)*alpha;p.y+=(p.ty-p.y)*alpha}
  if(p.hurt)p.hurt=Math.max(0,p.hurt-dt)
 }
 if(lag<clamp(frameGap*1.8,220,370)&&game.time<=90){
  if(!local.dead){move(local,ctrl[0],ctrl[1],dt);if(ctrl[2])local.dir=Math.sign(ctrl[2])}
  for(const b of game.b)advanceShot(b,dt,blocks);game.b=game.b.filter(b=>b.life>0)
 }
}
function box(x,y,w,h,r,fill,stroke,l=2){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}
}
function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function label(s,x,y,size,c='#fff',outline='#0a2043'){
 ctx.font=size+'px Nunito';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle=outline;ctx.lineWidth=5;ctx.strokeText(s,x,y,174);ctx.fillStyle=c;ctx.fillText(s,x,y,174)
}
function hud(selector,value){
 const el=$(selector);if(el.textContent!==value)el.textContent=value
}
// Rotate the incoming direction with the camera, including after the hit.
export function damageDirection(hitAngle,yaw){
 return [Math.sin(hitAngle-yaw),-Math.cos(hitAngle-yaw)]
}
function damageMark(w,h){
 const age=local.hitAt-game.time;
 if(!Number.isFinite(local.hitAngle)||age<0||age>.85)return;
 const [x,y]=damageDirection(local.hitAngle,angle);
 const t=Math.min((w/2-14)/Math.abs(x),(h/2-14)/Math.abs(y));
 const ex=w/2+x*t,ey=h/2+y*t;
 const r=Math.min(w,h)*.32;
 ctx.save();ctx.globalAlpha=Math.min(1,(.85-age)*2.5);
 const glow=ctx.createRadialGradient(ex,ey,1,ex,ey,r);
 glow.addColorStop(0,'#ff0925db');glow.addColorStop(1,'#ff002900');
 ctx.fillStyle=glow;ctx.fillRect(ex-r,ey-r,r*2,r*2);
 ctx.translate(w/2+x*r*.56,h/2+y*r*.56);ctx.rotate(local.hitAngle-angle);
 ctx.lineWidth=2;ctx.strokeStyle='#820c2c';ctx.fillStyle='#ff2541';
 ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(23,6);ctx.lineTo(0,0);ctx.lineTo(-23,6);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff4d9';ctx.fillRect(-3,-8,6,4);
 ctx.beginPath();ctx.moveTo(-15,13);ctx.lineTo(0,5);ctx.lineTo(15,13);
 ctx.lineWidth=3;ctx.strokeStyle='#fff1d2';ctx.stroke();
 ctx.restore()
}
function chargeMeter(power){
 const full=power===1;
 ctx.save();
 ctx.lineCap='round';
 ctx.lineWidth=6;
 ctx.beginPath();ctx.arc(0,0,25,0,Math.PI*2);ctx.strokeStyle='#11234fb8';ctx.stroke();
 ctx.beginPath();ctx.arc(0,0,25,-Math.PI/2,Math.PI*(power*2-.5));
 ctx.strokeStyle=full?'#ffe675':power>.55?'#ffa741':'#55fbe4';ctx.lineWidth=4;ctx.stroke();
 ctx.restore();
 for(let i=0;i<10;i++)box(-40+i*8,33,6,5,1,power>=(i+1)/10?full?'#ffe675':'#6df4ef':'#143151');
 label(full?'ĐẦY · THẢ ĐỂ BẮN':Math.floor(power*100)+'% · '+(power*2).toFixed(1)+' s',0,52,13,full?'#ffeb79':'#fff')
}
function drawBattle({w,h,dt,now,dpr}){
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const power=charge(now);
 const hit=renderer.sync({w,h,dt,now,game,local,angle,pitch,fx,power,scale:pacing.scale});
 let aimed=false;
 const labels=[];
 for(const p of game.p){
  if(p===local||p.dead)continue;
  const mark=renderer.marker(p);
  if(!mark||!clear(local,p))continue;
  const {x}=mark;
  let y=mark.y;
  const d=distance(local,p),size=clamp(140-d*.18,43,95);
  if(Math.abs((p.x-local.x)*Math.sin(angle)-(p.y-local.y)*Math.cos(angle))<R+7&&inHeight(aimedHeight(d)))aimed=true;
  {
   // Keep nameplates and health bars above the reticle at long range.
   y-=12;
   for(const other of labels)if(Math.abs(other.x-x)<100&&Math.abs(other.y-y)<34)y=other.y-34;
   if(y<18||y>h+24)continue;
   labels.push({x,y})
  }
  label(p.name,x,y-11,clamp(size*.19,12,17));
  box(x-size*.5,y,size,7,4,'#19274d','#19274d',3);
  box(x-size*.5,y,size*clamp(p.health/maxHealth,0,1),7,4,p.inv?'#63faff':p.hurt?'#ffd334':'#ff5075')
 }
 if(!local.dead&&hit&&game.time<=90){
  ctx.save();ctx.translate(hit.x,hit.y);
  if(charging)chargeMeter(power);
  for(let i=0;i<4;i++){
   ctx.rotate(Math.PI/2);
   box(-1.4,7,2.8,7,1.4,aimed?'#ffca41':'#fff','#16254bcc',1.6)
  }
  dot(0,0,3,'#16254b');dot(0,0,2,aimed?'#ff6059':'#fff');ctx.restore()
 }
 if(game.time>90){
  const key=w+'x'+h;
  if(touchKey!==key){touchKey=key;touchMode=getComputedStyle(sticks.move.el).display!=='none'}
  label(opts.practice?'Luyện tập · Bia không bắn lại':arenaNames[opts.arena]+' · Pixel',w*.5,h*.325,clamp(w*.038,20,30),'#ffe678');
  if(game.time>91.5)label(touchMode?'Vuốt để ngắm · Chạm nút đỏ để bắn':'WASD · Rê chuột ngắm · Nhấp trái bắn',w*.5,h*.62,14);
  else label('Giữ 2 giây để bắn mạnh · Đạn nảy 1 lần',w*.5,h*.62,14,'#ffea86')
 }
 damageMark(w,h);
 for(const e of fx){e.life-=dt;e.x+=e.dx*dt;e.y+=e.dy*dt}fx=fx.filter(e=>e.life>0)
}
function paint(dt,now){
 hud('#health','♥  '+local.health+' / '+maxHealth);
 const w=innerWidth,h=innerHeight,mode=document.body.dataset.graphics;
 const [limit,budget]=mode==='speed'?[1,335000]:mode==='detail'?[1.6,1450000]:[1.25,720000];
 const dpr=Math.min(limit,window.devicePixelRatio||1,Math.sqrt(budget/(w*h)));
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 if(renderer)drawBattle({w,h,dt,now,dpr});
 const secs=Math.min(90,Math.ceil(game.time));
 beat?.pulse(!paused&&opts.user.sound&&game.time>0,2,Math.min(local.health,secs/3));
 const txt=game.time>90?Math.ceil(game.time-90):local.dead?'Hồi sinh sau '+Math.ceil(local.dead):'';
 hud('#count',txt);
 hud('#time',Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+' · '+local.k+'/10');
 hud('#ammo',local.reload>0?'Đang nạp…':local.ammo+' / '+gunStats(local.gun).mag);
 report=report.filter(r=>now-r.t<3000);hud('#feed',report.slice(-3).map(r=>r.s).join('\n'))
}
// Advance combat independently of screen redraws, including slow or hidden tabs.
function tick(){
 if(!game||paused)return;
 const now=performance.now(),dt=Math.max(0,(now-prev)/1000);prev=now;
 ctrl=controls(dt);
 if(opts.owner){
  // A stalled frame must not queue two seconds of physics and bot decisions.
  const catchUp=8/60;
  elapsed+=Math.min(dt,catchUp);
  if(dt>catchUp)game.time=Math.max(0,game.time-(dt-catchUp));
  while(elapsed>=1/60&&game.time>0){step(1/60);elapsed-=1/60}
 }else simulateGuest(Math.min(dt,.08));
 if(game.time<=0){const f=gameFrame();stopGame();opts.end(f)}
}
function loop(now){
 if(!game)return;
 rafActive=true;
 anim=requestAnimationFrame(loop);
 if(paused||document.hidden){pacing.reset();return}
 const dt=pacing.due(now);
 if(dt){
  lastPaint=now;
  tick();
  if(game){paint(dt,now);present(canvas,now)}
 }
}
export function resetInput(){
 if(document.pointerLockElement===canvas)document.exitPointerLock();
 charging=null;pressed={};mouse={};Object.values(sticks).forEach(s=>s.release())}
export function stopGame(){beat?.stop();beat=null;clearInterval(timer);cancelAnimationFrame(anim);rafActive=false;game=null;unmount();resetInput()}
export function pauseGame(value){paused=value;if(value)beat?.hush();prev=performance.now();resetInput()}
export function startGame(config){
 stopGame();boostId=0;opts=config;if(opts.audio)beat=nightScore(opts.audio,true);const list=[...config.members];
 if(list.length===1)for(let i=1;i<4;i++){const h=(list[0].hero+i)%4;list.push({id:i,bot:true,name:names[h]+' BOT',hero:h,look:[],gun:[0,0,0]})}
 blocks=maps[config.arena];
 corners=blocks.flatMap(([l,t,w,h])=>[{x:l-34,y:t-34},{x:l+w+34,y:t-34},{x:l-34,y:t+h+34},{x:l+w+34,y:t+h+34}]);
 game={p:list.map(createPlayer),time:93,b:[],bursts:[],med:[{x:287,y:345,cd:0},{x:1033,y:415,cd:0}]};
 local=game.p.find(q=>q.id===opts.me);angle=local.dir>0?0:Math.PI;pitch=0;
 charging=null;release=[0,0,0,0];mountArcade();
 elapsed=0;frameGap=85;rafActive=false;lastPaint=prev=latest=performance.now();
 timer=setInterval(()=>{if(!rafActive||document.hidden||performance.now()-lastPaint>120)tick()},100);
 fx=[];report=[];paused=false;anim=requestAnimationFrame(loop)
}
const sticks={};
for(let id of ['move','aim']){
 const el=$(id==='move'?'#touchMove':'#touchAim'),s=sticks[id]={el};
 s.release=()=>{
  s.active=false;s.id=null;s.x=s.y=0;
  el.firstElementChild.style.transform='';
  if(id==='move'&&el.style){el.style.left='';el.style.top='';el.style.bottom=''}
 };
 el.onpointerdown=e=>{
  if(paused||s.active)return;
  s.active=true;s.id=e.pointerId;s.x=s.y=0;
  s.origin={x:e.clientX,y:e.clientY};s.lastX=e.clientX;s.lastY=e.clientY;
  const size=el.getBoundingClientRect().width||92;
  s.radius=size*.36;
  if(id==='aim')begin('aim');
  else{
   el.style.left=e.clientX-size/2+'px';el.style.top=e.clientY-size/2+'px';el.style.bottom='auto'
  }
  el.setPointerCapture(e.pointerId)
 };
 el.onpointermove=e=>{
  if(!s.active||s.id!==e.pointerId)return;
  if(id==='aim'){
   swipe(e.clientX-s.lastX,e.clientY-s.lastY);
   s.lastX=e.clientX;s.lastY=e.clientY
  }
  const dx=e.clientX-s.origin.x,dy=e.clientY-s.origin.y,d=Math.max(s.radius,Math.hypot(dx,dy));
  s.x=dx/d;s.y=dy/d;
  el.firstElementChild.style.transform='translate('+s.x*68+'%,'+s.y*68+'%)'
 };
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{if(e.pointerId!==s.id)return;
  if(id==='aim')finish('aim',e.type!=='pointerup');
  s.release()}
}
function aimActive(){return renderer&&!paused&&!$('dialog').open&&!local.dead}
canvas.onpointermove=e=>{
 if(!aimActive())return;
 if(e.pointerType==='mouse'){
  if(document.pointerLockElement!==canvas)swipe(e.movementX,e.movementY);
  return
 }
 if(mouse.id!==e.pointerId)return;
 swipe(e.clientX-mouse.last,e.clientY-mouse.lastY);
 mouse.last=e.clientX;mouse.lastY=e.clientY
};
window.addEventListener('mousemove',e=>{
 if(document.pointerLockElement===canvas&&aimActive())swipe(e.movementX,e.movementY)
});
canvas.onpointerdown=e=>{
 if(!aimActive())return;
 if(e.pointerType==='mouse'){
  if(e.button!==0)return;
  begin('mouse');
  if(!document.pointerLockElement&&canvas.requestPointerLock){
   try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
  }
  return
 }
 if(opts.user.leftHand?e.clientX>innerWidth*2/3:e.clientX<innerWidth/3){
  sticks.move.el.onpointerdown(e);return
 }
 if(mouse.id!=null)return;
 mouse={id:e.pointerId,last:e.clientX,lastY:e.clientY};
 canvas.setPointerCapture(e.pointerId)
};
canvas.oncontextmenu=e=>e.preventDefault();
window.addEventListener('mouseup',e=>{if(e.button===0)finish('mouse')});
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(e.pointerType==='mouse'&&e.type==='pointercancel')finish('mouse',true);
 if(mouse.id===e.pointerId)mouse={}
};
document.addEventListener?.('pointerlockchange',()=>{
 if(document.pointerLockElement!==canvas||!aimActive()){
  finish('mouse',true);
  if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
});
window.addEventListener('blur',resetInput);
window.addEventListener('orientationchange',resetInput);
window.addEventListener('keydown',e=>{
 if(!game||paused||$('dialog').open||e.target?.matches?.('input,textarea,[contenteditable=true]'))return;
 if(!e.repeat&&e.code.startsWith('Shift'))boost();
 if(e.code==='Space'&&!e.repeat)begin('space');
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
 pressed[e.code]=true
});
window.addEventListener('keyup',e=>{
 if(e.code==='Space')finish('space');
 pressed[e.code]=false
});
