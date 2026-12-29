import {mazeReward} from './battle-rewards.js?v=2259bd1afa50';
import {present} from './frame-meter.js?v=2259bd1afa50';
import {nightScore} from './score.js?v=2259bd1afa50';
import {spread,prepareGpu} from './steps.js?v=2259bd1afa50';
import {frameBudget} from './frame-budget.js?v=2259bd1afa50';
import {gameSurface,followPose,constrained,highRefreshCap} from './render.js?v=2259bd1afa50';
import * as T from './three.module.min.js?v=2259bd1afa50';
import {mazeLevels,sharedGardens} from './arena-config.js?v=2259bd1afa50';
import {garden,timeCode,vanishMs,raceGarden,mazeRecord} from './garden.js?v=2259bd1afa50';
import {mazeActions} from './maze-actions.js?v=2259bd1afa50';
import {studio,group,pi,ivory,wood,brass} from './models.js?v=2259bd1afa50';
import {hands} from './hands.js?v=2259bd1afa50';
import {ic,wayOut} from './art.js?v=2259bd1afa50';
import {clay,grade,place} from './clay.js?v=2259bd1afa50';
import {skyDome,hedgeTexture,pathTexture,lampTexture,panels} from './maze-scenery.js?v=2259bd1afa50';
import {seconds} from './format.js?v=2259bd1afa50';
import {paperRain} from './paper-rain.js?v=2259bd1afa50';
const unit=2.43,lemon=0xffdc49;
// Keyed by level, in the order of mazeLevels.
export const gardens={
 1:['Rừng đom đóm',0x19485b,0x47b6a1,0x385484],
 2:['Trăng tím',0x412d72,0x9871cf,0x514674],
 3:['Đêm cực quang',0x143760,0x4aa8c0,0x365878],
 5:['Đồi hổ phách',0x604632,0xeeb966,0x604c54],
 9:['Ngõ hoa đào',0x793757,0xf496cf,0x623d64],
 10:['Đảo lửa',0x6e303c,0xff8352,0x55384f]
};
const clock=()=>performance.now();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

// The two leaves swing outward into the thickness of the perimeter hedge.
function exitGate(scene,S,world,leaf,crown){
 const {box,cyl,bar,ball,glow,flat,tex,label}=S;
 const gate=group(scene,world.gate.x*unit,0,world.gate.z*unit);
 gate.rotation.y=world.gateYaw;
 const wall=group(gate),doors=[],lights=group(gate);
 const gold=glow(0xffe197),mint=glow(0x7affcd),jade=0x13766b;
 const sky=tex('garden-sunrise',384,512,(ctx,w,h)=>{
  const dawn=ctx.createLinearGradient(0,0,0,h);
  dawn.addColorStop(0,'#12b2a4');dawn.addColorStop(.47,'#a5ffcc');dawn.addColorStop(.72,'#fff8b1');dawn.addColorStop(1,'#2fd5b9');
  ctx.fillStyle=dawn;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#ffffd8';ctx.beginPath();ctx.arc(w*.45,h*.41,68,0,pi*2);ctx.fill();
  for(let i=0;i<3;i++){
   ctx.fillStyle=['#85e7b6','#40ceaa','#1daf97'][i];
   ctx.beginPath();ctx.moveTo(0,h);
   for(let x=0;x<=w;x+=2)ctx.lineTo(x,h*(.57+.12*i)+35*Math.cos(x*.013+i*3));
   ctx.lineTo(w,h);ctx.fill()
  }
  ctx.fillStyle='#efffc6';ctx.beginPath();ctx.moveTo(w*.62,h*.77);
  ctx.bezierCurveTo(w*.2,h*.9,w*.42,h*.94,0,h);
  ctx.lineTo(w*.8,h);ctx.quadraticCurveTo(w*.38,h*.9,w*.62,h*.77);ctx.fill()
 });
 flat(gate,0,1.31,-1.2,unit,2.66,sky);
 const path=tex('garden-threshold',160,160,(ctx,w,h)=>{
  const glow=ctx.createLinearGradient(0,0,0,h);
  glow.addColorStop(0,'#36dab5');glow.addColorStop(1,'rgba(53,251,198,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 });
 flat(gate,0,.017,0,1.58,unit,path,true,true);
 box(wall,0,2.59,0,unit+.08,.72,unit,leaf,.11);
 box(wall,0,2.997,0,unit+.09,.46,unit+.09,crown,.17);
 box(wall,0,2.48,1.225,unit,.56,.26,jade,.084);
 box(wall,0,2.79,1.22,unit+.25,.12,.4,brass,.046);
 box(wall,0,2.22,1.26,unit,.071,.29,mint,.03);
 label(wall,0,2.477,1.364,1.41,.461,'CỔNG RA','#fffbcb','transparent');
 for(const u of [-1,1]){
  box(wall,u*1.02,1.15,0,.4,2.3,unit,leaf,.068);
  box(wall,u*1.03,1.095,1.22,.416,2.19,.36,jade,.06);
  box(wall,u*.827,1.1,1.34,.048,2.16,.085,mint,.02);
  for(const y of [.15,2.078])box(wall,u*1.035,y,1.24,.51,.224,.46,brass,.064);
  for(const y of [.365,1.897])box(wall,u*1.035,y,1.24,.453,.074,.402,gold,.025);
  const lamp=group(wall,u*1.04,1.356,1.49);
  for(const y of [-.215,.215])cyl(lamp,0,y,0,.165,.084,brass,.155,6);
  cyl(lamp,0,0,0,.132,.41,gold,.132,6);
  ball(lamp,0,0,.119,.058,.134,.043,glow(0xffffee),8);
  for(const y of [.54,.73,.92,2.495]){
   const scale=y>2?.16:.075;
   box(wall,u*(y>2?.922:1.03),y,1.418,scale,scale,.032,gold).rotation.z=pi/4
  }
  const door=group(gate,u*.82,0,.96);doors.push(door);
  box(door,-u*.41,1.09,0,.816,2.17,.078,0x076459,.022);
  for(let i=0;i<5;i++)box(door,-u*(.092+i*.158),1.09,.05,.142,2.12,.04,0x168c72,.014);
  for(const y of [.19,.73,1.98])box(door,-u*.41,y,.087,.806,.078,.066,brass,.016);
  for(const x of [.081,.737])box(door,-u*x,1.09,.085,.051,2.16,.06,brass,.014);
  box(door,-u*.41,1.37,.11,.384,.384,.04,mint,.025).rotation.z=pi/4;
  ball(door,-u*.643,.91,.136,.077,.077,.081,brass);
  S.batch(door)
 }
 for(const u of [-1,1])for(let i=0;i<3;i++){
  const z=1.25+i*.46;
  bar(wall,[0,.035,z],[u*.34,.035,z+.21],.031,mint)
 }
 for(let i=0;i<18;i++){
  const star=group(lights,.69*Math.sin(i*2.4),.5,i%3*.36);
  for(const v of [0,1])ball(star,0,0,0,v?.047:.009,v?.009:.071,.01,i%2?gold:glow(0xffffe8),6)
 }
 S.batch(wall);
 return (distance,t)=>{
  gate.visible=distance<10;
  if(!gate.visible)return;
  const open=clamp((3.1-distance)/1.75,0,1);
  doors[0].rotation.y=open*pi*.486;doors[1].rotation.y=-doors[0].rotation.y;
  for(const [i,star] of lights.children.entries()){
   const a=(t*.00036+i*.447)%1;
   star.position.y=.08+2.08*a;
   star.scale.setScalar(Math.sin(a*pi)*(.77+.33*Math.sin(i+t*.005)))
  }
 }
}
function* gardenScene(scene,S,world,level,players,race,light){
 const [,leaf,crown,floor]=gardens[level];
 const palette=(level-1)%3;
 const accent=level<=3?[0x5beaba,0xf490ee,0x6ce6ff][palette]:crown;
 const {box,cyl,bar,glow,label}=S;
 const {n,grid,rand}=world,lean=constrained();
 const sx=world.free(2,1)?1:0,sz=1-sx;
 let corridor=1;
 while(world.free(1+sx*corridor,1+sz*corridor))corridor++;
 const dusk=new T.Color([0x0f1d46,0x25164a,0x0b1f46][palette]),mist=dusk.clone().lerp(new T.Color(crown),.26);
 scene.background=dusk;scene.fog=new T.FogExp2(mist,.04);
 // The dome follows the player.
 const moon=skyDome(scene,S,level,dusk,mist,crown);
 moon.rotation.y=world.free(2,1)?pi/2:0;
 yield;
 const land=group(scene),tiles=Array.from({length:n},()=>Array(n));
 const sun=new T.DirectionalLight(0xc6d6ff,1.7*light);sun.position.set(-7,11,-4);
 scene.add(new T.HemisphereLight(0xd6e6ff,0xc39ade,1.75*light),sun);
 const center=(n-1)*unit/2;
 box(land,center,-.142,center,n*unit,.23,n*unit,0x1f2e50);
 // Fireflies are only a few pixels across. Eight triangles each are enough.
 const spark=new T.OctahedronGeometry(1);spark.shared=true;
 function star(parent,x,y,z,s,color){
  S.mesh(parent,spark,glow(color),x,y,z).scale.setScalar(s)
 }
 const walls=[],floors=[],glows=[],crowns=clay(.7);
 // Every third face has a lantern. The first turn of a solo maze and a few
 // others have a wooden sign with a player's name.
 function sign(x,z,t,dx,dz){
  if(race)return -1;
  const first=x===1+sx*corridor&&z===1+sz*corridor;
  return first&&dx===-sx&&dz===-sz||x+dx+z+dz>3&&(x*17+z*13+t*5)%11===1?first?0:x+z*3+t:-1
 }
 // Only keep detailed geometry for recent sight lines. A stable tile seed
 // keeps flowers, lamps and wall signs in the same place when revisiting.
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  if(!x&&z%4===3)yield;
  const u=x*unit,v=z*unit;
  const edge=x===0||z===0||x===n-1||z===n-1;
  const h=edge?2.89:2.32;
  tiles[z][x]={x,z,h,seed:Math.floor(rand()*4294967296)};
  if(!grid[z][x]){
   floors.push({x:u,y:.004,z:v,w:unit,h:unit,lay:true,tile:x%2});continue
  }
  box(land,u,h+.02,v,unit-.1,.3,unit-.1,leaf);
  for(let t=0;t<4;t++){
   const dx=Math.round(Math.sin(t*pi/2)),dz=Math.round(Math.cos(t*pi/2));
   if(!world.free(x+dx,z+dz))continue;
   const out=unit*.5;
   walls.push({x:u+dx*out,y:h/2,z:v+dz*out,w:unit,h,turn:t*pi/2,tile:(dz?x:z)%2});
   if((x+z+t)%3===0&&sign(x,z,t,dx,dz)<0){
    glows.push({x:u+dx*(out+.03),y:1.52,z:v+dz*(out+.03),w:lean?1.3:1.9,h:lean?1.3:1.9,turn:t*pi/2});
    if(!lean)glows.push({x:u+dx*(out+.66),y:.03,z:v+dz*(out+.66),w:1.8,h:1.8,lay:true})
   }
  }
  if(edge&&rand()<.47){
   const height=h+1.2+rand()*1.5;
   cyl(land,u,h+.63,v,.146,3.07,wood);
   crowns.crown([[0,height,0,1.05],[.7,height-.45,.2,.72],[-.68,height-.4,-.2,.74],[.1,height+.62,.1,.68]],leaf,crown,place(u,0,v,rand()*6),10)
  }
 }
 yield;
 crowns.mesh(land);
 yield;
 const lit=new T.Color(1,1,1).multiplyScalar(Math.min(1.25,light));
 panels(land,walls,new T.MeshBasicMaterial({map:hedgeTexture(S,level,leaf,crown,accent),color:lit}));
 yield;
 panels(land,floors,new T.MeshBasicMaterial({map:pathTexture(S,level,floor,leaf,crown),color:lit}));
 yield;
 panels(land,glows,new T.MeshBasicMaterial({map:lampTexture(S),transparent:true,depthWrite:false}),1);
 function detail({x,z,h,seed}){
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const u=x*unit,v=z*unit,walls=group(scene),soft=clay(.7),bright=clay(.7);
  const done=()=>{soft.mesh(walls);bright.mesh(walls,true);S.batch(walls);S.batch(walls,true);return walls};
  if(!grid[z][x]){
   for(let k=0;k<5;k++)soft.ball(u+(rand()-.5)*2,.012,v+(rand()-.5)*2,.06,.012,.035,[0xffd7e8,0xfff0b8,crown][k%3],null,6);
   return done()
  }
  for(let t=0;t<4;t++){
   const dx=Math.round(Math.sin(t*pi/2)),dz=Math.round(Math.cos(t*pi/2));
   if(!world.free(x+dx,z+dz))continue;
   const hgroup=group(walls,u+dx*unit*.5,0,v+dz*unit*.5),m=place(u+dx*unit*.5,0,v+dz*unit*.5,t*pi/2);
   hgroup.rotation.y=t*pi/2;
   // A leafy roll along the top hides the edge of the painted hedge.
   for(let i=0,k=lean?4:5;i<k;i++){
    const r=.27+rand()*.07;
    soft.ball((i-(k-1)/2)*2.5/k,h-.02+rand()*.08,-.02,1.7/k,r,r,grade(leaf,crown,h-.24,h+.24),m,9)
   }
   box(hgroup,0,.07,.07,unit+.1,.14,.16,new T.Color(floor).lerp(new T.Color(0xcfd8ff),.34));
   box(hgroup,0,.152,.07,unit+.1,.026,.1,glow(accent));
   const words=sign(x,z,t,dx,dz);
   if(words>=0){
    const who=players[words%players.length]||'Đảo Bí Ẩn';
    const text=[who+' ơi, cố lên!',who+' đã ghé qua','Đợi '+who+' nhé!',who+' • Đi tiếp nào'][words%4];
    const lines=text.length<=12?[text]:[who,['Cố lên nhé!','Đã ghé qua','Đợi mình nhé!','Đi tiếp nào'][words%4]];
    box(hgroup,0,1.29,.15,1.8,.62,.07,0x8a5433,.03);
    box(hgroup,0,1.29,.18,1.68,.5,.05,0x4a2b2a,.03);
    for(const u of [-1,1]){
     bar(hgroup,[u*.7,1.58,.15],[u*.7,2.1,.1],.022,brass);
     soft.ball(.86*u,1.56,.2,.075,.075,.05,crown,m,8);soft.ball(.8*u,1.03,.2,.06,.06,.05,0xffd576,m,8)
    }
    lines.forEach((line,n)=>label(hgroup,0,1.29+((lines.length-1)/2-n)*.225,.212,1.48,lines.length===1?.313:.225,line,n?'#fff8df':'#ffde81'))
   }else if((x+z+t)%3===0){
    bar(hgroup,[0,1.95,0],[0,1.95,.3],.03,wood);
    soft.lathe([[.17,1.76],[.15,1.8],[.06,1.88],[.02,1.95]],grade(0xa8692c,0xf0b95a,1.76,1.95),place(0,0,.27,0,1,m),12);
    bright.lathe([[.075,1.46],[.125,1.52],[.135,1.62],[.12,1.73],[.08,1.77]],grade(0xffb84a,0xfff6c4,1.46,1.66),place(0,0,.27,0,1,m),12);
    soft.lathe([[.03,1.41],[.09,1.43],[.09,1.47]],0xd9983f,place(0,0,.27,0,1,m),10)
   }
   // Glowing mushrooms and flowers grow at the foot of the hedge.
   for(let i=0;i<(lean?2:3);i++){
    const at=(i-(lean?.5:1))*(lean?1.2:.8)+(rand()-.5)*.4,s=.75+rand()*.55;
    if((i+x+z)%2){
     soft.lathe([[.03*s,.13],[.022*s,.13+.12*s]],ivory,place(at,0,.12,0,1,m),7);
     bright.lathe([[.085*s,.12+.11*s],[.075*s,.12+.15*s],[.001,.12+.2*s]],grade(accent,0xffffff,.12+.09*s,.12+.26*s),place(at,0,.12,0,1,m),9)
    }else{
     const color=[0xff8fae,ivory,0xcdb4ff,lemon][Math.floor(4*rand())];
     for(let b=0;b<5;b++)soft.ball(at+.055*s*Math.cos(b*1.257),.21+.055*s*Math.sin(b*1.257),.14,.045*s,.045*s,.02,color,m,6);
     soft.ball(at,.21,.16,.03*s,.03*s,.018,0xffc04a,m,6)
    }
   }
  }
  return done()
 }
 const cache=new Map();
 yield;
 S.batch(land);
 yield;
 // Sample sight lines only when moving. Include the adjacent tiles so foliage
 // at the edges of an opening doesn't pop in when turning a corner.
 const rays=Array.from({length:72},(_,i)=>[Math.sin(i*pi/36)*.125,Math.cos(i*pi/36)*.125]);
 let lastX=-1,lastZ=-1,wanted=[],shown=0;
 // The painted hedges are always there. Their flowers, lamps and signs are
 // built nearest first, a few milliseconds per frame. Returns how many wait.
 function visibility(x,z,budget=3){
  if(Math.hypot(x-lastX,z-lastZ)>=.11)look(x,z);
  for(const until=performance.now()+budget;wanted.length;){
   const cell=wanted.shift();
   cache.set(cell,detail(cell));
   if(performance.now()>=until)break
  }
  while(cache.size>Math.max(88,shown)){
   const [cell,tile]=cache.entries().next().value;
   S.clear(tile);tile.removeFromParent();cache.delete(cell)
  }
  return wanted.length
 }
 function look(x,z){
  lastX=x;lastZ=z;
  const visible=new Set();
  for(const tile of cache.values())tile.visible=false;
  for(const [dx,dz] of rays){
   let px=-1,pz=-1;
   for(let d=0;d<80;d++){
    const u=Math.round(x+dx*d),v=Math.round(z+dz*d);
    if(u===px&&v===pz)continue;
    if(!world.free(u,v))break;
    px=u;pz=v;
    for(let j=Math.max(0,v-1);j<=Math.min(v+1,n-1);j++){
     for(let k=Math.max(0,u-1);k<=Math.min(u+1,n-1);k++)visible.add(tiles[j][k])
    }
   }
  }
  wanted=[];shown=visible.size;
  for(const cell of visible){
   const tile=cache.get(cell);
   if(!tile){wanted.push(cell);continue}
   tile.visible=true;cache.delete(cell);cache.set(cell,tile)
  }
  const far=cell=>(cell.x-x)**2+(cell.z-z)**2;
  wanted.sort((a,b)=>far(a)-far(b))
 }
 const fireflies=group(scene);
 for(let i=0;i<world.cells.length;i++){
  const cell=world.cells[i];if(i%2===0)continue;
  star(fireflies,cell.x*unit+rand()-.5,rand()*1.8+.25,cell.z*unit+rand()-.5,.033,[0xffea80,0xffb2ef,0x86ffe7][palette])
 }
 S.batch(fireflies,true);spark.dispose();
 yield;
 const animateGate=exitGate(scene,S,world,leaf,crown);
 return {animateGate,moon,fireflies,visibility}
}
// Draw the actual solo layout in small batches, only while the picker is open.
const previews=new Map();
export function previewGardens(modal){
 const tiles=Array.from(modal.querySelectorAll('.gardenChoice .hedge10'));
 function draw(index){
  const tile=tiles[index];
  if(!tile?.isConnected||!modal.open)return;
  const level=Number(tile.closest('.gardenChoice').dataset.id);
  if(!previews.has(level)){
   const {grid,n}=garden('CHIBI',level);
   let path='';
   for(let row=0;row<n;row++)for(let col=0;col<n;col++){
    if(grid[row][col])path+='M'+col+' '+row+'h1v1h-1Z'
   }
   previews.set(level,'<svg aria-hidden="true" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges"><path fill="#fff9d9" d="'+path+'"/></svg>')
  }
  tile.querySelector('i').innerHTML=previews.get(level);
  if(index+1<tiles.length)requestAnimationFrame(()=>draw(index+1))
 }
 requestAnimationFrame(()=>draw(0))
}
export function startMaze({root,audio,earn,user,me,people,code,save,onLeave,tone,chime,toast,initial,live,submit}){
 const score=nightScore(audio),race=!!live(),theme=()=>race?raceGarden(code()):level,title=()=>gardens[theme()][0];
 const open=()=>room?mazeLevels.filter(n=>n<=sharedGardens):mazeLevels;
 root.innerHTML='<canvas class="mazeView"></canvas><div class="mHeader"><button data-m="exit" aria-label="Về sảnh">'+wayOut('Về sảnh')+'</button><strong id="mTime">0:00</strong><button id="mMusic" data-m="music" aria-label="Nhạc"></button><button data-act="invite" aria-label="Mời bạn">'+ic('users')+'<span>Mời</span></button></div>'+
 '<div id="mTask"></div><div id="mFriends"></div><div class="mStick"><i></i></div><div id="mGuide"></div><div id="countIn" hidden></div><section id="mWin" hidden></section>';
 const $=q=>root.querySelector(q),canvas=$('.mazeView'),{renderer,size}=gameSurface(canvas);
 const camera=new T.PerspectiveCamera(72,1,.028,115);camera.rotation.order='YXZ';
 function musicLabel(){
  const b=$('#mMusic'),on=user.sound&&user.mazeMusic!==false;
  b.innerHTML=ic(on?'sound':'mute');b.setAttribute('aria-pressed',String(on))
 }
 musicLabel();
 const pacing=frameBudget({max:renderer.cpu?60:highRefreshCap(),floor:.625,software:renderer.cpu?48:0});
 const brightness=.55+(user.mazeLight??45)*.01;
 const S=studio({compact:true,skinned:!renderer.cpu}),scene=new T.Scene(),friends=new Map(),keys=new Set(),stick=$('.mStick');
 let guide;
 let level=live()?.map||initial||people().find(a=>a.maze)?.maze?.level||1,world,art,p,start,elapsed,frame,prior=clock(),stamp=0,bob=0,behind=0,won=false,look;
 let stickId=null,joy={x:0,y:0},room=code(),arms,actions,ready=false,crossed=false,now=0;
 const listeners=new AbortController();
 const listen=(el,name,cb)=>el.addEventListener(name,cb,{signal:listeners.signal});
 function resize(){
  const w=root.clientWidth,h=root.clientHeight;
  camera.aspect=w/h;camera.fov=w<h?84:71;camera.updateProjectionMatrix();
  size(w,h)
 }
 function spawn(){
  p={...world.start,yaw:world.free(2,1)?-pi/2:pi,pitch:-.113};
  actions?.reset();start=elapsed=0;won=crossed=false;keys.clear();look=null;joy={x:0,y:0};
 }
 function* build(){
  yield true;
  S.clear(scene);friends.clear();camera.clear();actions=null;
  art=yield* gardenScene(scene,S,world,theme(),people().map(p=>p.name),race,brightness);
  guide=!race&&user.mazeGuide?exitDirections(world):null;
  scene.add(camera);arms=hands(S,camera,user);
  if(race)actions=mazeActions({world,scene,unit,root,actor:()=>p,submit,tone,toast});
  stamp=-500;bob=0;
  resize();
  yield;
  while(art.visibility(p.x,p.z,6))yield;
  if(people().length>1)S.rigProbe?.(scene);
  yield* prepareGpu(renderer,scene,camera)
 }
 let opening;
 function begin(){
  cancelAnimationFrame(frame);opening?.cancel();
  world=garden(race?room:'CHIBI',level,race);spawn();
  $('#mWin').hidden=true;$('#mGuide').hidden=false;$('#mTask').hidden=false;
  $('[data-act=invite]').hidden=!race&&level>sharedGardens;
  $('#mTask').textContent=(race?'Đua · Khó · ':mazeLevels.indexOf(level)+1+' · ')+title();
  $('#mGuide').textContent='Đang mở mê cung…';
  opening=spread(build(),()=>{
   $('#mGuide').textContent='Tìm cổng xanh';prior=performance.now();frame=requestAnimationFrame(tick)
  },e=>{console.error(e);onLeave();toast('Chưa mở được mê cung. Hãy thử lại.')})
 }
 function syncFriends(){
  const peers=people().filter(a=>a.id!==me()&&a.maze?.level===level&&Number.isFinite(a.maze.x));
  for(const [id,f] of friends)if(!peers.some(a=>a.id===id&&a.name===f.name&&JSON.stringify(a.look)===f.key)){S.clear(f.model.a);f.model.a.removeFromParent();friends.delete(id)}
  if(!crossed&&!won)actions?.receive(peers);
  const peersBox=$('#mFriends');
  const labels=peers.map(q=>q.name+(race?'':q.maze.time?' · '+timeCode(q.maze.time):''));
  const tag=JSON.stringify(labels);
  if(peersBox.dataset.tag!==tag){
   peersBox.dataset.tag=tag;
   peersBox.replaceChildren(...labels.map(text=>{const b=document.createElement('span');b.textContent=text;return b}))
  }
  for(const q of peers){
   const c=q.maze;
   if(!friends.has(q.id)){
    const model=S.chef(scene,q.hero,q.look,'',true,false,null,'maze');
    S.label(model.a,0,2.159,0,1.36,.28,q.name,'#fff','#196464');
    model.a.position.set(c.x*unit/100,0,c.z*unit/100);
    model.a.rotation.y=c.yaw*pi/180+pi;
    friends.set(q.id,{model,name:q.name,key:JSON.stringify(q.look)})
   }
   const f=friends.get(q.id);f.goal={x:c.x/100,z:c.z/100};
   f.vanish=c.vanish;f.jab=c.jab?.at;
   f.yaw=c.yaw*pi/180+pi;
  }
 }
 function finish(result){
  won=true;score.hush();keys.clear();chime();
  const win=!result||result.winner===me(),{xp,coins}=mazeReward(win,race,level);
  user.coins+=coins;user.xp+=xp;
  user.exits=(user.exits||0)+Number(win);if(win)earn({garden:1,gardens:1});
  user.gardenTimes??={};
  const scope=race?'duel'+level:'solo'+level;
  if(win){
   user.gardenTimes[scope]=Math.min(user.gardenTimes[scope]||Infinity,Math.max(1,Math.round(elapsed)));
   mazeRecord(user)
  }
  save();$('#mGuide').hidden=true;$('#mTask').hidden=true;
  const screen=$('#mWin');screen.hidden=false;if(win)paperRain();
  screen.innerHTML='<div class="gameWindow" role="dialog" aria-labelledby="mWinTitle"><div class="modal-head"><h2 id="mWinTitle">'+(win?race?'Bạn về nhất!':'Đã thoát mê cung!':'Bạn về sau')+'</h2></div><div class="body cardForm"><p></p><b class="winPay">'+ic('coin')+' +'+coins+' vàng · +'+xp+' EXP</b>'+
   (race?'':'<button data-m="next" class="yellow">'+(level===open().at(-1)?'Chơi từ đầu':'Vườn tiếp theo')+'</button>')+'<button data-m="exit" class="light">Về sảnh</button></div></div>';
  screen.querySelector('p').textContent=result?title()+'. '+(people().find(p=>p.id===result.winner)?.name||'Đối thủ')+' về đích sau '+seconds(result.ms/1000,2)+'.':
   'Bạn thoát '+title()+' sau '+seconds(elapsed/1000,0)+'. '+(user.gardenTimes[scope]<Math.round(elapsed)?'Kỷ lục là '+seconds(user.gardenTimes[scope]/1000,0)+'.':'Đây là kỷ lục mới!')
 }
 function tick(t){
  frame=requestAnimationFrame(tick);
  const dt=clamp((t-prior)/1000,0,.112);prior=t;
  if(!room&&code()){room=code();begin();toast('Đã mở vườn chung cho cả phòng.');return}
  const paused=!!document.querySelector('dialog[open]'),round=live();
  if(paused)keys.clear();
  let run=!paused&&!won&&!crossed;
  if(race&&round){
   const count=$('#countIn');now=round.now+performance.now()-round.received;
   if(round.winner!==null&&!won){elapsed=round.ms;finish(round)}
   if(!round.start){
    if(start)spawn();
    count.hidden=false;run=false;
    const total=people().length,full=total===round.seats;
    const nReady=people().filter(p=>p.id===me()?ready:p.maze?.ready).length;
    const phase=[total,nReady,ready].join('-');
    if(count.dataset.state!==phase){
     count.dataset.state=phase;
     count.innerHTML='<b>Đua '+total+'/'+round.seats+' · '+code()+'</b><span>'+nReady+'/'+round.seats+' sẵn sàng · Ai đến cổng trước sẽ thắng.</span>'+(full?ready?'<span>Đang chờ các bạn…</span>':'<button class="yellow" data-m="ready">Sẵn sàng</button>':'<button class="yellow" data-act="invite">Mời thêm '+(round.seats-total)+' bạn</button>')
    }
   }else{
    start=round.start;count.dataset.state='';
    const waiting=now<start;count.hidden=!waiting;
    if(waiting){count.textContent='Chuẩn bị xuất phát…';run=false;elapsed=0}
    else if(!won)elapsed=Math.max(0,now-start);
    const hint=crossed?'Đang xác nhận về đích…':'Ai tới cổng trước sẽ thắng!';
    if($('#mGuide').textContent!==hint)$('#mGuide').textContent=hint
   }
  }
  actions?.tick(now,!!start&&now>=start&&!won&&!crossed);
  const down=k=>+keys.has(k);
  const forward=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')-joy.y;
  const side=down('KeyD')-down('KeyA')+joy.x,dist=Math.hypot(forward,side);
  if(run){
   if(!race&&!start)start=t;
   p.yaw+=(down('ArrowLeft')-down('ArrowRight'))*dt*2.22;
   if(dist>.08){
    const speed=dt*1.916/Math.max(.55,dist);
    world.walk(p,(side*Math.cos(p.yaw)-forward*Math.sin(p.yaw))*speed,-(forward*Math.cos(p.yaw)+side*Math.sin(p.yaw))*speed);
    const paces=Math.floor(bob/pi);bob+=dt*11;
    if(Math.floor(bob/pi)!==paces)tone('fx:step')
   }
   if(!race)elapsed=start?t-start:0;
   if(world.escaped(p)){
    if(race){crossed=true;submit()}else finish()
   }
  }
  if(t-stamp>170){stamp=t;syncFriends();$('#mTime').textContent=timeCode(elapsed)}
  if(won||document.hidden||paused)return;
  if(guide&&!won){
   const hint=guide(p);if($('#mGuide').textContent!==hint)$('#mGuide').textContent=hint
  }else if(!crossed&&elapsed>4800)$('#mGuide').hidden=true;
  if(crossed)$('#mGuide').hidden=false;
  score.pulse(run&&user.sound&&user.mazeMusic!==false,Math.min(level,5),Math.hypot(p.x-world.gate.x,p.z-world.gate.z));
  // Keep the race, collisions and timer running at the input cadence.
  if(document.hidden||paused){pacing.reset();return}
  const renderDt=pacing.due(t);
  if(!renderDt)return;
  // The eye keeps a step away from a hedge or a sign. The walker does not move.
  const {back,most}=world.stepBack(p);
  behind=Math.min(most,behind+(back-behind)*(1-Math.exp(-renderDt*9)));
  camera.position.set((p.x+Math.sin(p.yaw)*behind)*unit,1.413+Math.sin(bob)*.037,(p.z+Math.cos(p.yaw)*behind)*unit);
  art.moon.position.copy(camera.position);
  art.fireflies.position.set(Math.cos(t*.001)*.17,Math.sin(t*.002)*.12,Math.sin(t*.001)*.17);
  camera.rotation.set(p.pitch,p.yaw,actions?.shake()||0,'YXZ');
  const swing=actions?.localSwing()||0;
  for(let i=0;i<2;i++){
   const u=i?1:-1,x=u*Math.min(.475,camera.aspect*.407);
   const jab=i?swing:0;
   arms.arms[i].root.visible=!actions?.active();
   arms.pose(i,x*(1-.78*jab),-.36+Math.sin(bob)*.032*u+.29*jab,-.66-.17*jab,[x*1.24,-.669,-.348],.737+.22*jab,.64+1.71*jab)
  }
  art.visibility(p.x,p.z);
  art.animateGate(Math.hypot(p.x-world.gate.x,p.z-world.gate.z),t);
  for(const f of friends.values()){
   const a=f.model.a,g=f.goal;
   followPose(a,g.x*unit,g.z*unit,f.yaw,renderDt);
   a.visible=!(f.vanish&&now<f.vanish+vanishMs)&&Math.hypot(a.position.x-camera.position.x,a.position.z-camera.position.z)>1.18;
   f.model.ride(a.position.x,a.position.z,a.rotation.y,renderDt,a.position.distanceTo(camera.position));
   const punch=actions?.swing(f.jab);
   if(punch)f.model.limbs[1].rotation.set(-punch*1.55,0,0)
  }
  size(root.clientWidth,root.clientHeight,renderDt*pacing.fps/60,pacing.scale);renderer.render(scene,camera);present(canvas,t)
 }
 listen(window,'resize',resize);
 listen(window,'keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Escape'){onLeave();return}
  const skill={KeyF:'punch',KeyQ:'hide',KeyG:'paint'}[e.code];
  if(skill&&actions){e.preventDefault();if(!e.repeat)actions.ability(skill);return}

  if(e.code.startsWith('Arrow'))e.preventDefault();keys.add(e.code)
 });
 let mouseLook=null;
 listen(window,'keyup',e=>keys.delete(e.code));listen(window,'blur',()=>{keys.clear();releaseStick();look=null;mouseLook=null;score.hush()});
 listen(canvas,'pointerdown',e=>{
  // The left third is a floating stick, as in the kitchen and both arenas.
  if(e.pointerType!=='mouse'&&!won&&stickId===null&&e.clientX-root.getBoundingClientRect().left<root.clientWidth/3){grab(e,canvas,e.clientX,e.clientY);return}
  if(won||look)return;mouseLook=null;canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:p.yaw,pitch:p.pitch}});
 listen(canvas,'pointermove',e=>{
  if(e.pointerId===look?.id){
   p.yaw=look.yaw-(e.clientX-look.x)/Math.min(296,root.clientWidth*.36);
   p.pitch=clamp(look.pitch-(e.clientY-look.y)/Math.min(395,root.clientHeight*.65),-.94,.53);
   return
  }
  if(e.pointerType!=='mouse'||look||won||document.querySelector('dialog[open]')){mouseLook=null;return}
  if(mouseLook){
   const dx=e.clientX-mouseLook.x,dy=e.clientY-mouseLook.y;
   if(Math.abs(dx)<160&&Math.abs(dy)<160){
    const sens=.65+(user.sensitivity??50)*.007;
    p.yaw-=dx*sens/Math.min(296,root.clientWidth*.36);
    p.pitch=clamp(p.pitch-dy*sens/Math.min(395,root.clientHeight*.65),-.94,.53)
   }
  }
  mouseLook={x:e.clientX,y:e.clientY}
 });
 listen(canvas,'pointerleave',()=>{mouseLook=null});
 listen(canvas,'lostpointercapture',e=>{if(look?.id===e.pointerId)look=null});
 let hub=null;
 function grab(e,el,x,y){
  const r=stick.getBoundingClientRect(),u=r.left+r.width/2,v=r.top+r.height/2;
  stickId=e.pointerId;hub={x:x??u,y:y??v,radius:r.width*.316};
  stick.style.translate=(hub.x-u)+'px '+(hub.y-v)+'px';
  el.setPointerCapture(e.pointerId);move(e)
 }
 function move(e){
  if(stickId!==e.pointerId)return;
  const x=e.clientX-hub.x,y=e.clientY-hub.y,m=Math.max(hub.radius,Math.hypot(x,y));
  joy={x:x/m,y:y/m};
  stick.firstElementChild.style.translate=joy.x*70+'% '+joy.y*70+'%'
 }
 listen(stick,'pointerdown',e=>{if(stickId===null)grab(e,stick)});
 for(const el of [stick,canvas]){
  listen(el,'pointermove',move);
  listen(el,'lostpointercapture',e=>{if(e.pointerId===stickId)releaseStick()})
 }
 function releaseStick(){stickId=null;hub=null;joy={x:0,y:0};stick.style.translate='';stick.firstElementChild.style.translate=''}
 listen(window,'orientationchange',()=>{releaseStick();look=null;mouseLook=null});
 listen(root,'click',e=>{
  const b=e.target.closest('[data-m]');if(!b)return;
  if(b.dataset.m!=='music')tone(b.dataset.m==='next'?'nextMaze':b.dataset.m);
  if(b.dataset.m==='exit')onLeave();
  if(b.dataset.m==='music'){
   if(!user.sound){user.sound=true;user.mazeMusic=true}else user.mazeMusic=user.mazeMusic===false;
   tone(user.mazeMusic?'musicOn':'musicOff');if(!user.mazeMusic)score.hush();
   musicLabel();save()
  }
  if(b.dataset.m==='ready'){ready=true;submit()}
  if(b.dataset.m==='next'&&won){const list=open();level=list[(list.indexOf(level)+1)%list.length];begin()}
 });
 begin();
 return {racing:race,send:()=>({x:Math.round(p.x*100),z:Math.round(p.z*100),level,yaw:Math.round(p.yaw*180/pi)%360,ready,time:won?Math.round(elapsed):0,...actions?.send()}),
  stop(){opening.cancel();score.stop();cancelAnimationFrame(frame);listeners.abort();S.dispose(scene);renderer.dispose();renderer.forceContextLoss();root.replaceChildren()}}
}

// Trace the route once per maze, then look up the next tile as the camera turns.
function exitDirections({gate,n,free}){
 const queue=[gate],next=new Map([[gate.z*n+gate.x,gate]]);
 for(const cell of queue){
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=cell.x+dx,z=cell.z+dz,key=z*n+x;
   if(!free(x,z)||next.has(key))continue;
   next.set(key,cell);queue.push({x,z})
  }
 }
 return p=>{
  const target=next.get(Math.round(p.z)*n+Math.round(p.x))||gate;
  const angle=Math.atan2(p.x-target.x,p.z-target.z)-p.yaw;
  return ['↑','↖','←','↙','↓','↘','→','↗'][Math.round(angle*4/Math.PI)&7]+' · Lối ra'
 }
}
