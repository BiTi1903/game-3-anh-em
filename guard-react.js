import {ball,oval,shape,line,star} from './guard-scene.js?v=d5ef087946b5';
import {foes,cols} from './guard-data.js?v=d5ef087946b5';
// How the garden answers a hit or a bite in Vườn Hộ Vệ: foes flinch, stay
// stained, lose their gear and tumble, plants are tugged and lose bites of
// themselves. The rules never read any of this, so it cannot change a match.
// Lengths are in beds, speeds in beds per second, unless a comment says pixels.
const TAU=Math.PI*2,gravity=9;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),between=(a,b)=>a+Math.random()*(b-a);

// Skin and flesh of each crop, by its id.
export const flesh=[['#e8731e','#ffb469'],['#e0344a','#ffb0ba'],['#d9761a','#ffc45e'],['#eebb42','#fff3bf'],['#6a35b0','#cfaeff'],['#e0447f','#fff4f8'],['#d9a441','#f9e2a0'],['#d8343a','#fff3d0'],['#ffc02e','#8a5a2c'],['#ff9f86','#ffe6cc'],['#4766e0','#a9bcff'],['#f3d7e6','#ffffff'],['#8a35a8','#eab0ff'],['#93a6f5','#f2f4ff'],['#ff6a3a','#ffd96b']];
const treasure=['#f7b52a','#fff0a8'];
export const juice=id=>flesh[id]||treasure;

// What a shot leaves behind: the stain on the body, then the bits that fly off.
const shotLook={
 shot:{stain:'#ff9a3d',bits:['pulp0','pulp0','leaf']},frost:{stain:'#d8f6ff',bits:['ice','ice','ice']},corn:{bits:['corn']},
 bounce:{stain:'#7d43cf',bits:['drop4','drop4']},homing:{bits:['spark']},lob:{stain:'#4a63df',bits:['drop10','drop10','drop10']},roll:{bits:['pulp2','pulp2','leaf']}
};
const smackColor={frost:'#dff8ff',bounce:'#e6d0ff',homing:'#ffd1fb',lob:'#cfdcff'};

// Small things that fly, one unit is about half their size.
const pieces={
 leaf:k=>{shape(k,'#4f9a3f','M-1 .1Q-.4-.8 1-.2 .2 .8-1 .1Z');line(k,'#a6dc68',.14,'M-.8 .08Q0-.1 .7-.14')},
 corn:k=>{for(const [x,y] of [[-.4,-.2],[.4,-.25],[0,.35]])ball(k,x,y,.52,.48,'#fffdf0','#fff0b5','#f0bf4a')},
 ice:k=>{shape(k,'#7fcdf3','M-.5 .8L-.7-.3 .1-1 .7 .1 .3 .9Z');shape(k,'#e9fbff','M-.5 .8L-.7-.3 .1-1-.05 .3Z')},
 plank:k=>{k.fillStyle='#8a5227';k.beginPath();k.roundRect(-.36,-1.2,.72,2.4,.12);k.fill();k.fillStyle='#d79b5a';k.beginPath();k.roundRect(-.28,-1.12,.5,2.2,.1);k.fill();shape(k,'#c9d3da','M-.36-.8H.36v.26h-.72Z')},
 splinter:k=>shape(k,'#d79b5a','M-.18 1L-.3-.4 .05-1 .26 .2Z'),
 pot:k=>{ball(k,-1.08,.2,.2,.12,'#7b8794','#55606d','#333c47');ball(k,1.08,.2,.2,.12,'#7b8794','#55606d','#333c47');shape(k,'#8d9dac','M-.96 .5V-.1Q-.9-.66 0-.68T.96-.1V.5Q0 .76-.96 .5Z');shape(k,'#dfe8ee','M-.7 .44V-.06Q-.66-.4-.3-.52V.52Z');line(k,'#4b5763',.1,'M-1 .5Q0 .78 1 .5')},
 metal:k=>shape(k,'#a9b7c4','M-.6 .5L-.7-.3 .2-.6 .7 .1 .1 .6Z'),
 crown:k=>{shape(k,'#e39a1d','M-1 .7L-1.1-.6-.44 0 0-.9 .44 0 1.1-.6 1 .7Z');shape(k,'#ffd95a','M-.8 .54L-.86-.24-.36 .2 0-.5 .1 .54Z')},
 scrap:k=>{shape(k,'#c93244','M-.9-.2Q-.2-1 .8-.4 .5 .1 .9 .6 0 .3-.4 .8-.3 .2-.9-.2Z');line(k,'#ff9c98',.14,'M-.5-.2Q0-.6 .5-.34')},
 spine:k=>shape(k,'#a85f12','M-.22 .8L0-1 .22 .8Z'),
 ash:k=>oval(k,0,0,.8,.62,'#4a3c40'),
 spark:k=>star(k,0,0,1,'#ffe27a'),
 rock:k=>ball(k,0,0,.9,.76,'#c79a66','#8a5a34','#573419')
};
const piece=name=>pieces[name]||(k=>{
 const [skin,inner]=juice(Number(name.slice(4)));
 if(name.startsWith('drop')){shape(k,skin,'M0-1.1Q.9 .1 .6 .6T-.6 .6-0-1.1Z');oval(k,-.18,.3,.18,.26,inner);return}
 shape(k,skin,'M-.9 .3Q-.8-.8 .2-.9 1-.5 .9 .3 .3 .9-.4 .8Z');shape(k,inner,'M-.62 .36Q-.44-.42 .3-.5 .72-.1 .56 .34 .1 .64-.4 .58Z')
});
const heavy=e=>e.boss?6:foes[e.key].big?3.4:e.key==='bear'?1.7:e.key==='mini'?.6:1;
const sum=e=>e.hp+e.armor+e.shield;
const spring=(o,at,speed,pull,drag,dt)=>{o[speed]-=(o[at]*pull+o[speed]*drag)*dt;o[at]+=o[speed]*dt};
// One bite takes this long, as in the rules.
const chewTime=.4;

// `space` holds the size of a bed in pixels and turns beds into pixels. `draw`
// lends the pictures of guard-art.js.
export function reactions(space,draw){
 const actors=new Map(),beds=new WeakMap(),flying=[],stains=[],falls=[],meals=[];
 let still=false,blast=null,lastShot=0,crowded=1;
 const s=()=>Math.min(space.cw,space.ch);
 const actor=e=>{
  let a=actors.get(e.id);
  if(!a)actors.set(e.id,a={e,total:sum(e),tilt:0,vt:0,flat:0,vf:0,back:0,vb:0,lift:0,vl:0,ouch:0,burn:0,frozen:false,full:0,bites:0,bite:0,splats:[],puff:0});
  return a
 };
 const bed=p=>{let b=beds.get(p);if(!b)beds.set(p,b={tilt:0,vt:0,flat:0,vf:0,marks:0,ouch:0});return b};
 // A thing that is thrown: it falls, bounces twice at most and lies still.
 function toss(name,x,y,floor,more={}){
  if(flying.length>=70)return;
  flying.push({name,x,y,floor,vx:between(-1,1),vy:between(-2.6,-1),turn:between(0,TAU),spin:between(-12,12),size:.11,age:0,life:between(.8,1.3),...more})
 }
 function stain(x,y,color,size=.3,life=1.6,burnt=false){if(stains.length>=22)stains.shift();stains.push({x,y,color,size,life,age:0,burnt,kind:Math.floor(Math.random()*3)})}
 const some=n=>Math.max(1,Math.round(n*crowded*(still?.4:1)));

 // A shot has landed. `e` is the foe, `hard` is the gear that took the hit.
 function strike(e,x,row,shot){
  const look=shotLook[shot]||shotLook.shot,a=e&&actor(e),wood=e?.shield>0,metal=!wood&&e?.armor>0,y=row-.08+between(-.08,.08);
  draw.add('smack',space.X(x),space.Y(y),{life:.13,size:shot==='corn'?.6:1,color:metal?'#fffbe0':smackColor[shot]||'#fff0c4',turn:Math.random()*TAU});
  // Bits bounce back to where the shot came from.
  for(let i=0;i<some(look.bits.length);i++)toss(look.bits[i%look.bits.length],x-.06,y,row+between(.28,.42),{vx:between(-1.7,-.2),vy:between(-2.8,-.8)});
  if(wood)for(let i=0;i<some(2);i++)toss('splinter',x,y,row+.38,{vx:between(-1.6,-.3),size:.08});
  if(metal)for(let i=0;i<some(3);i++)draw.add('streak',space.X(x),space.Y(y),{life:.2,turn:between(-2.6,-.5)-Math.PI/2,size:between(.7,1.2)});
  if(a&&look.stain&&!e.boss)a.splats.push({x:wood?-.88+between(-.16,.16):metal?between(-.5,0):between(-.62,-.1),y:wood?between(-.5,.5):metal?between(-1.25,-.9):between(-.05,.5),r:between(.17,.25),color:look.stain,age:0,on:wood?'shield':metal?'pot':''});
  if(a&&a.splats.length>4)a.splats.shift()
 }
 function flinch(a,lost){
  const {e}=a,k=clamp(.3+lost/80,.3,1.25)/heavy(e),how=e.how;
  a.ouch=.26;
  if(how==='fire'&&!foes[e.key]?.hot)a.burn=.75;
  if(how==='cold')a.frozen=true;
  if(how==='thorn'){a.vl=1.7/Math.sqrt(heavy(e));a.vf-=2*k;return}
  a.vt+=(how==='wind'?1.5:3.4)*k;a.vb+=1.7*k;a.vf+=2.6*k
 }
 // Moves every spring one step. Called once for each picture.
 function step(g,dt,calm){
  still=calm;crowded=g.foes.length>16?.5:1;
  for(const e of g.foes){
   const a=actor(e),now=sum(e),lost=a.total-now;
   if(lost>.5)flinch(a,lost);
   a.total=now;a.e=e;
   if(!(e.slow>0)&&a.frozen){a.frozen=false;for(let i=0;i<some(3);i++)toss('ice',e.x+between(-.25,.25),e.row+.2,e.row+.4,{vy:between(-1.8,-.6),size:.08})}
   if(e.bite<a.bite)a.bites++;
   a.bite=e.bite||0;
   for(const key of ['ouch','burn'])a[key]=Math.max(0,a[key]-dt);
   if(a.full>0&&(a.full-=dt)<=0){a.full=0;draw.add('puff',space.X(e.x-.3),space.Y(e.row-.1),{life:.4,size:.45,vx:-space.cw*.5});a.vf+=1.6}
   for(let left=dt;left>1e-6;left-=1/40){
    const q=Math.min(left,1/40);
    spring(a,'tilt','vt',230,15,q);spring(a,'flat','vf',300,14,q);spring(a,'back','vb',190,17,q);
    if(a.vl||a.lift){a.vl-=gravity*q;a.lift+=a.vl*q;if(a.lift<=0){a.lift=a.vl=0;a.vf+=1.2}}
   }
   a.splats=a.splats.filter(p=>(p.age+=dt)<2.4&&!(p.on==='shield'&&!(e.shield>0)||p.on==='pot'&&!(e.armor>0)));
   if(e.push>.05&&!still&&(a.puff-=dt)<=0){a.puff=.07;draw.add('puff',space.X(e.x-.25),space.Y(e.row+.36),{life:.3,size:.3})}
   // Smoke after the fire, steam from an angry boss.
   if((a.burn>0&&a.burn<.4||e.boss&&e.hp<e.max*draw.rage())&&!still&&(a.smoke=(a.smoke||0)-dt)<=0){a.smoke=e.boss?.22:.12;draw.add('smoke',space.X(e.x+between(-.2,.2)*(e.boss?3:1)),space.Y(e.row-(e.boss?1.1:.35)),{life:.6,size:e.boss?1.5:.8,vy:-space.ch*.8,color:e.boss?'#ffffffa8':'#5a4a4fa0'})}
  }
  if(actors.size>g.foes.length)for(const id of actors.keys())if(!g.foes.includes(actors.get(id).e))actors.delete(id);
  for(const b of g.shots)if(b.id>lastShot&&b.kind!=='mud'&&b.x-b.from<.45&&!still)draw.add('smack',space.X(b.from+.32),space.Y(b.row-.08),{life:.1,size:.55,color:'#ffffffc0',turn:b.id});
  for(const b of g.shots)lastShot=Math.max(lastShot,b.id);
  for(const l of [stains,meals])for(let i=l.length-1;i>=0;i--)if((l[i].age+=dt)>=l[i].life)l.splice(i,1);
  for(let i=flying.length-1;i>=0;i--){
   const b=flying[i];
   if((b.age+=dt)>=b.life){flying.splice(i,1);continue}
   if(b.rest)continue;
   b.vy+=gravity*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.turn+=b.spin*dt;
   if(b.y>b.floor&&b.vy>0){b.y=b.floor;b.vx*=.5;b.spin*=-.35;if(b.vy<1.1)b.rest=true;else b.vy*=-.42}
  }
 }

 // How a foe stands right now. Angles in radians, lengths in beds.
 function pose(e){
  const a=actor(e),k=still?0:1,out={tilt:a.tilt*k,flat:a.flat*k,back:a.back*k,lift:a.lift*k,face:'',a};
  if(e.push>0)out.tilt+=.2*k;
  if(e.eat&&foes[e.key]?.big){
   // The club goes up slowly, then the whole body comes down with it.
   out.tilt+=clamp(1-e.wait/.65)*.34*k
  }else if(e.eat){
   const p=(e.bite||0)/chewTime,n=a.bites+(p>.5),deep=n%2?.5:1,reach=Math.max(0,Math.cos(p*TAU))*deep*k;
   out.tilt-=reach*.26;out.back-=reach*.13;out.flat+=reach*.06-(p>.2&&p<.6?.05*Math.sin(p*60)*k:0);
   out.face=p>.56&&deep===1?'bite':'chew'
  }
  if(a.full>0){out.flat-=Math.sin(a.full*13)*.05*k;out.face='chew'}
  if(a.frozen&&e.slow>0&&k)out.back+=Math.sin(e.slow*70)*.012;
  if(a.ouch>0&&!(e.armor>0||e.shield>0))out.face='hurt';
  else if(e.sleep>0)out.face='shut';
  return out
 }
 // What sits on the body: stains that run down, frost at the feet, flames.
 // Called with the foe's own axes, `size` is half its width in pixels.
 function dress(c,e,a,size,t){
  for(const p of a.splats){
   const fresh=clamp(p.age*14),r=p.r*size*(.6+.4*fresh),run=Math.min(.42,p.age*.24)*size;
   c.globalAlpha=clamp((2.4-p.age)*2)*.92;c.fillStyle=p.color;c.beginPath();c.ellipse(p.x*size,p.y*size,r*1.1,r*.92,.3,0,TAU);
   for(const [dx,dy,q] of [[-1.15,-.5,.34],[.95,-.85,.28],[1.05,.6,.3]]){c.moveTo(p.x*size+dx*r+q*r,p.y*size+dy*r);c.arc(p.x*size+dx*r,p.y*size+dy*r,q*r,0,TAU)}
   c.fill();c.beginPath();c.roundRect(p.x*size-r*.34,p.y*size,r*.5,r*.7+run,r*.25);c.fill();
   oval(c,p.x*size-r*.35,p.y*size-r*.35,r*.28,r*.18,'#ffffff90')
  }
  c.globalAlpha=1;
  if(a.frozen&&e.slow>0){
   for(const [x,h,q] of [[-.74,.5,-.3],[-.4,.72,-.1],[.3,.6,.12],[.68,.44,.34]]){c.save();c.translate(x*size,.98*size);c.rotate(q);shape(c,'#8fd4f6d8',`M${-.17*size} 0L0 ${-h*size} ${.17*size} 0Z`);shape(c,'#f2fcffe0',`M${-.12*size} 0L0 ${-h*size} ${.01*size} 0Z`);c.restore()}
  }
  if(a.burn>0&&!still){
   const k=clamp(a.burn*3);
   for(const [x,y,z,n] of [[-.78,.5,.62,0],[.8,.42,.7,1.9],[-.3,.96,.8,3.7],[.36,.98,.9,5.2],[.1,-.86,.55,2.6]]){
    // Each tongue of fire bends and stretches on its own.
    const f=Math.sin(t*19+n),q=z*size*k*.44,h=q*(2.5+f*.6),X=x*size,Y=y*size,bend=Math.sin(t*11+n*2)*q*.5;
    shape(c,'#ff6326d0',`M${X-q*.8} ${Y}Q${X-q*1.1} ${Y-h*.5} ${X+bend} ${Y-h}Q${X+q*1.1} ${Y-h*.45} ${X+q*.8} ${Y}Q${X} ${Y+q*.5} ${X-q*.8} ${Y}Z`);
    shape(c,'#ffd54a',`M${X-q*.42} ${Y}Q${X-q*.55} ${Y-h*.3} ${X+bend*.5} ${Y-h*.6}Q${X+q*.55} ${Y-h*.26} ${X+q*.42} ${Y}Q${X} ${Y+q*.3} ${X-q*.42} ${Y}Z`)
   }
  }
 }

 // The gear comes off and falls next to its owner.
 function shed(e){
  const a=actor(e),up=e.row-.45;
  a.vt+=2.4;a.vf-=2.4;a.splats=a.splats.filter(p=>!p.on);
  if(e.key==='pot')toss('pot',e.x+.05,up,e.row+.3,{vx:between(1,1.7),vy:-3.8,spin:between(7,11),turn:0,size:.33,life:1.7});
  else if(e.shieldMax>0){for(let i=0;i<3;i++)toss('plank',e.x-.35+i*.06,e.row-.1,e.row+.36,{vx:-1.3+i*.7,vy:between(-3.2,-2),size:.23,life:1.6,spin:between(-9,9),turn:i*.3});for(let i=0;i<some(5);i++)toss('splinter',e.x-.35,e.row,e.row+.38,{size:.09,vx:between(-2,1)})}
  else for(let i=0;i<some(6);i++)toss(e.key==='crab'?'ice':'metal',e.x,up,e.row+.36,{vx:between(-1.8,1.8),vy:between(-3.4,-1.4),size:.12})
 }
 // A foe is down. How it goes depends on what hit it last.
 function drop(e,more={}){
  const a=actor(e),key=e.boss?e.level:e.key,how=e.how,fly=e.fly?.34:0;
  if(e.elite)toss('crown',e.x,e.row-.7,e.row+.34,{vx:between(.4,1.2),vy:-3.4,size:.19,life:1.7,turn:0,spin:6});
  if(falls.length>=16)return false;
  const f={e,a,key,row:e.row,x:e.x+(still?0:a.back),h:fly+a.lift,vx:between(.8,1.3),vy:between(1.7,2.2),turn:a.tilt,spin:0,age:0,life:1.05,style:'',splats:a.splats};
  if(still)Object.assign(f,{style:'fade',life:.45});
  else if(e.boss)Object.assign(f,{style:'boss',life:2.3,away:-1});
  else if(e.key==='ghost')Object.assign(f,{style:'rise',life:.8});
  else if(e.key==='slime'){Object.assign(f,{style:'melt',life:.42});stain(e.x,e.row+.34,'#e384cd',.62,2)}
  else if(e.key==='puffer')Object.assign(f,{style:'swell',life:.13});
  else if(how==='cold'||a.frozen&&how!=='pure'&&how!=='fire')Object.assign(f,{style:'ice',life:.42});
  else if(how==='fire'&&!foes[e.key].hot)Object.assign(f,{style:'ash',life:.95});
  else if(how==='pure'||how==='roll'){
   // Thrown away from the blast, or along with the pet or pumpkin that ran it over.
   const away=blast&&blast.age<.2&&Math.abs(blast.x-e.x)<2.2?Math.sign(e.x-blast.x||1):1;
   Object.assign(f,{style:'far',life:1.35,vx:(away<0?-between(.5,1):between(1.5,2.6))/Math.sqrt(heavy(e)),vy:between(4,5.2)/Math.sqrt(heavy(e)),away})
  }
  falls.push(Object.assign(f,more));return true
 }
 function fall(c,f,dt,t){
  const {e,row}=f,size=space.u*draw.scale(e),was=f.age;
  f.age+=dt;
  if(f.age>=f.life){
   if(f.style==='ice'){draw.add('ring',space.X(f.x),space.Y(row+.1),{life:.3,size:.9,color:'#dff8ff'});for(let i=0;i<some(9);i++)toss('ice',f.x+between(-.25,.25),row+between(-.4,.2),row+between(.3,.42),{vx:between(-2.2,2.2),vy:between(-3.4,-.6),size:between(.09,.17)})}
   if(f.style==='swell')for(let i=0;i<some(9);i++)toss('spine',f.x,row-.05,row+.38,{vx:Math.cos(i*.7)*2.6,vy:Math.sin(i*.7)*2.6-1,size:.13});
   return false
  }
  const past=n=>was<n&&f.age>=n,left=clamp((f.life-f.age)/(e.boss?.1:.28)),lying=1.46*(f.away||1);
  let sx=1,sy=1,tint='',face='out',alpha=left,shiver=0,done=0;
  if(f.style==='fade')alpha=f.life-f.age<f.life?1-f.age/f.life:1;
  else if(f.style==='rise'){f.h+=dt*.9;sx=1+Math.sin(f.age*16)*.08;alpha=(1-f.age/f.life)*.8}
  else if(f.style==='melt'){const k=f.age/f.life;sx=1+k*.7;sy=1-k*.86;alpha=1-k*.5}
  else if(f.style==='swell'){sx=sy=1+f.age/f.life*.4;alpha=1}
  else if(f.style==='ice'){tint='ice';face='hurt';alpha=1;shiver=f.age>.2?Math.sin(f.age*90)*.03:0}
  else if(f.style==='ash'){tint='soot';alpha=1;const k=clamp((f.age-.5)/.4);sy=1-k*.94;sx=1+k*.25;if(past(.5)||past(.66)){for(let i=0;i<some(4);i++)toss('ash',f.x+between(-.25,.25),row,row+.4,{vx:between(-.7,.7),vy:between(-1.4,-.2),size:.07});draw.add('smoke',space.X(f.x),space.Y(row),{life:.7,size:1.3,vy:-space.ch*.7,color:'#5a4a4fa0'})}}
  else if(f.style==='boss'){
   if(f.age<1){shiver=Math.sin(f.age*70)*.06;face='hurt';for(const n of [.05,.28,.5,.72])if(past(n)){draw.add('smack',space.X(f.x+between(-.7,.7)),space.Y(row+between(-.9,.4)),{life:.2,size:1.7,color:'#fff0c4',turn:n*9});draw.add('ring',space.X(f.x+between(-.6,.6)),space.Y(row+between(-.7,.4)),{life:.35,size:1,color:'#ffd1a8'})}}
   else{
    if(past(f.life-.2)){for(let i=0;i<7;i++)draw.add('puff',space.X(f.x-.9+i*.3),space.Y(row+(i%2?.3:-.35)),{life:between(.6,.9),size:between(1.6,2.3)});for(let i=0;i<16;i++)toss('spark',f.x+between(-.5,.5),row-.2,row+between(.4,.7),{vx:between(-3,3),vy:between(-5,-2),size:.13})}
    // It goes down on its face, towards the garden, so all of it stays in view.
    const k=clamp((f.age-1)/.45);f.turn=lying*k*k;f.x-=dt*k*(1-k)*3;done=k;if(past(1.45)){draw.shake(.35);for(let i=0;i<14;i++)toss('rock',f.x+between(-.9,.9),row+.5,row+.62,{vx:between(-2,2),vy:between(-4,-1.6)});for(let i=-1;i<2;i++)draw.add('puff',space.X(f.x+i*.6),space.Y(row+.45),{life:.6,size:1.7})}}
  }else{
   // Flung back: over it goes, one small bounce, then it lies there dizzy.
   f.vy-=gravity*dt;f.h+=f.vy*dt;f.x+=f.vx*dt;
   if(f.style==='far'){if(!f.landed)f.turn+=dt*11*f.away}
   else f.turn+=(lying-f.turn)*Math.min(1,dt*8);
   if(f.h<=0&&f.vy<0){f.h=0;f.vx*=.4;if(!f.landed){f.landed=f.age;f.vy*=-.32;draw.add('puff',space.X(f.x),space.Y(row+.34),{life:.35,size:.6})}else{f.vy=0;f.vx=0}}
   if(f.landed){done=1;if(f.style==='far')f.turn=lying;const k=clamp((f.age-f.landed)/.14);sy=1-Math.sin(k*Math.PI)*.16;sx=2-sy}
   if(past(f.life-.24))draw.add('puff',space.X(f.x),space.Y(row+.05),{life:.42,size:e.key==='mini'?.6:1})
  }
  const x=space.X(f.x+shiver),y=space.Y(row)+space.ch*(e.boss?.62:.4)-f.h*space.ch;
  c.globalAlpha=alpha*.8;oval(c,x,space.Y(row)+space.ch*(e.boss?.62:.4)+size*.05,size*.92*sx,size*.2,'#14203a40');
  c.globalAlpha=alpha;c.save();
  // Flat things shrink onto the ground, round ones roll over their middle.
  c.translate(x,y);if(sy<1&&!done)c.scale(sx,sy);c.translate(0,-size*.94);c.rotate(f.turn);if(done||sy>=1)c.scale(sx,sy);
  draw.foe(c,f.key,size,f.style==='boss'||e.armor>0||e.shield>0||e.key==='snail'||e.key==='bear',tint,face,e.boss?'boss':e.key,Math.sin(f.age*26)*(done?.04:.14));
  if(f.style!=='ice'&&f.style!=='ash')dress(c,{slow:0},{splats:f.splats,burn:0},size,t);
  if(f.style==='ice'){c.fillStyle='#bfeaff88';c.beginPath();c.roundRect(-size*1.12,-size*1.28,size*2.24,size*2.34,size*.26);c.fill();line(c,'#ffffffd0',size*.09,`M${-size*.86} ${-size*.7}v${size*.8}M${-size*.62} ${-size*.98}h${size*.5}`);if(f.age>.2)line(c,'#ffffff',size*.05,`M${size*.1} ${-size*1.2}l${-size*.3} ${size*.7} ${size*.4} ${size*.4} ${-size*.3} ${size*.9}`)}
  c.restore();
  if(done&&f.style!=='ash')for(let i=0;i<3;i++){const a=t*7+i*TAU/3;star(c,x+(f.away||1)*size*1+Math.cos(a)*size*.6,y-size*1.55+Math.sin(a)*size*.2,size*.19,'#ffe27a')}
  c.globalAlpha=1;return true
 }

 // Pulls at a plant on every bite and tears a little of it off.
 function bitten(g,row,x){
  const col=Math.floor(x),p=g.grid[row*cols+col];
  const id=p?.type??-1;
  for(let i=0;i<some(2);i++)toss(i%2&&id>=0?'leaf':'pulp'+id,x,row+between(-.15,.1),row+between(.3,.42),{vx:between(-.9,1.2),vy:between(-2.6,-1.2),size:between(.07,.11)});
  if(!p)return;
  const b=bed(p);b.vt+=2.6;b.vf-=1.6;b.ouch=.55;b.marks=Math.max(b.marks,wounds(p))
 }
 const wounds=p=>p.hp<p.max*.3?3:p.hp<p.max*.58?2:p.hp<p.max*.86?1:0;
 // The shape of a plant for this picture. Bites heal together with the plant.
 function sway(p,dt){
  const b=bed(p);
  for(let left=dt;left>1e-6;left-=1/40){const q=Math.min(left,1/40);spring(b,'tilt','vt',240,13,q);spring(b,'flat','vf',280,13,q)}
  b.ouch=Math.max(0,b.ouch-dt);b.marks=Math.min(b.marks,wounds(p));
  return b
 }
 const press=(g,row,x)=>{const p=g.grid[row*cols+Math.floor(x)];if(p){const b=bed(p);b.vf+=5;b.ouch=.5}};
 // A plant is lost: swallowed whole, flattened by a club or knocked over.
 function lose(g,ev){
  const {row,x,plant:id,by}=ev,big=foes[by]?.big;
  if(id<0||id===undefined)return;
  const eater=by&&by!=='mud'&&!big?g.foes.filter(e=>e.key===by&&e.row===row&&e.x>x-.4).sort((a,b)=>a.x-b.x)[0]:null;
  const how=big?'flat':eater?'gulp':'over';
  if(meals.length<12)meals.push({id,row,x,how,to:eater&&actor(eater),age:0,life:how==='gulp'?still?.12:.3:how==='flat'?.9:.6});
  if(eater){const a=actor(eater);a.full=.95;a.vf-=2.2}
  for(let i=0;i<some(how==='flat'?9:6);i++)toss(i%3===2?'leaf':(how==='flat'&&i%2?'drop':'pulp')+id,x,row,row+between(.25,.42),{vx:between(-2,2),vy:between(-3.4,-1),size:between(.08,.14)});
  if(how==='flat')stain(x,row+.32,juice(id)[0],.6,2.2);
  stains.push({x,y:row+.36,row,cell:row*cols+Math.floor(x),hole:true,size:.4,life:3.2,age:0})
 }
 function meal(c,m){
  const k=clamp(m.age/m.life),size=space.plant();
  let x=space.X(m.x),y=space.Y(m.row)+space.ch*.42,sx=1,sy=1,turn=0;
  if(m.how==='gulp'){const q=k*k,to=m.to.e;x+=(space.X(to.x-.22)-x)*q;y+=(space.Y(m.row)+space.ch*.1-y)*q;sx=sy=1-q*.86;turn=q*1.1}
  else if(m.how==='flat'){sy=.14;sx=1.45;c.globalAlpha=clamp((1-k)*3)}
  else{turn=-k*1.5;c.globalAlpha=1-k*k}
  c.save();c.translate(x,y);c.scale(sx,sy);c.rotate(turn);draw.plant(c,m.id,m.how==='flat'?0:3,size);c.restore();c.globalAlpha=1
 }

 // Everything that lies on the grass, before any plant or foe is drawn.
 function ground(c,g){
  for(const p of stains){
   if(p.hole&&g.grid[p.cell])continue;
   const w=p.size*space.cw,x=space.X(p.x),y=space.Y(p.y);
   c.globalAlpha=clamp((p.life-p.age)*1.6)*(p.hole?.95:.62);
   if(p.hole){
    oval(c,x,y,w*.72,w*.26,'#7a4d2b');oval(c,x,y+w*.03,w*.54,w*.16,'#4d2e18');
    for(const [dx,q,f] of [[-.5,-.6,'#7fc24a'],[.42,.5,'#5fae3f'],[.05,-.1,'#8fcf57']]){c.save();c.translate(x+dx*w,y-w*.02);c.rotate(q);shape(c,f,`M${-w*.08} 0Q${-w*.16} ${-w*.3} ${w*.02} ${-w*.42}L${w*.05} ${-w*.26} ${w*.13} ${-w*.34}Q${w*.16} ${-w*.1} ${w*.08} 0Z`);c.restore()}
   }else if(p.burnt)for(const [k,z] of [[1,'#2a1a1640'],[.74,'#2a1a1660'],[.45,'#1c100ea0']])oval(c,x,y,w*k,w*.36*k,z);
   else{
    c.fillStyle=p.color;c.beginPath();c.ellipse(x,y,w*.6,w*.2,0,0,TAU);
    for(let i=0;i<5;i++){const a=i*1.256+p.kind,px=x+Math.cos(a)*w*.72,py=y+Math.sin(a)*w*.25;c.moveTo(px+w*.12,py);c.ellipse(px,py,w*.12,w*.06,0,0,TAU)}
    c.fill();oval(c,x-w*.2,y-w*.06,w*.16,w*.04,'#ffffff80')
   }
  }
  c.globalAlpha=1;
  for(const b of flying)if(b.rest)thing(c,b)
 }
 function thing(c,b){
  const r=b.size*s(),q=draw.get('b'+b.name+Math.round(r*4),()=>draw.stamp(r,piece(b.name)));
  c.globalAlpha=clamp((b.life-b.age)*4);c.save();c.translate(space.X(b.x),space.Y(b.y));c.rotate(b.turn);c.drawImage(q,-q.width/2,-q.height/2);c.restore();c.globalAlpha=1
 }
 function row(c,r,dt,t){
  for(const m of meals)if(m.row===r)meal(c,m);
  for(let i=falls.length-1;i>=0;i--)if(Math.round(falls[i].row)===r&&!fall(c,falls[i],dt,t))falls.splice(i,1);
  if(blast&&r===0&&(blast.age+=dt)>.3)blast=null
 }
 return {step,pose,dress,strike,shed,drop,bitten,press,lose,sway,ground,row,toss,stain,some,
  air(c){for(const b of flying)if(!b.rest)thing(c,b)},
  blast(x,row){blast={x,row,age:0}},
  swing(e){const a=actor(e);a.vt-=8;a.vb-=1.4},
  known:id=>actors.get(id)?.e,
  // Seconds until the last foe has come to rest.
  ending:()=>Math.min(2.2,Math.max(0,...falls.map(f=>f.life-f.age-.1)))}
}
