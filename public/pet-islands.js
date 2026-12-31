import * as T from './three.module.min.js';
import {group} from './models.js';
import {clay,clayLook,grade,place,tilt} from './clay.js';
import {catcher,soilLook} from './clay-looks.js';
import {assemble,decode} from './model-pack.js';
import {flourish} from './island-ranks.js';
import {grand} from './island-grand.js';
import {realm,groundAt} from './island-realm.js';
import {seaLook,skyLook,wobble} from './island-air.js';
export {wobble};
import {meadow} from './island-meadow.js';

const tau=Math.PI*2,sides=[-1,1];
const gold=0xffbf47,cream=0xfff1c9,bark=0x8f4c2c,barkLight=0xc27a45;
// Grass, its bright edge, cliff, deep cliff, and tufts for each habitat.
const lands=[
 {turf:0x84c94c,edge:[0x3f9a37,0xb7e65a],cliff:[0x8a5442,0xc98b5c],tuft:[0x3f9c3c,0xa5dd52],sand:[0xe9bf74,0xffeab0],path:[0xcfae72,0xf7e3ab]},
 {turf:0x4bcbd5,edge:[0xd9a765,0xfff2cb],cliff:[0xb08262,0xf0cb8c],tuft:[0x1f9d72,0x86e0a0],sand:[0xedc583,0xfff0c4],path:[0xe6c384,0xfff0c8]},
 {turf:0xeda63f,edge:[0xc06a22,0xffce5c],cliff:[0x7d3f30,0xc0703f],tuft:[0xd8601f,0xffb63e],sand:[0xe9bb72,0xffe6a4],path:[0xdba75a,0xffe2a0]},
 {turf:0x8b7bdc,edge:[0x5a48ae,0xc0b0ff],cliff:[0x3c3278,0x6d5cb6],tuft:[0x5b4ab4,0xb79cff],sand:[0xaaa0d8,0xe6dcff],path:[0x9d95de,0xe2dcff]}
];
const leaves=[
 [[0x2f8a34,0xa4dc3f],[0x3f9a33,0xc6e94e],[0x237f44,0x7fd159]],null,
 [[0xb93618,0xff8a2b],[0xd6661a,0xffc83e],[0xa82a1e,0xf9652c]],
 [[0x4a3a9c,0xb59aff],[0x5a3f9e,0xd6a4ff],[0x3b3a96,0x8fa4ff]]
];
const needles=[[0x125c40,0x5dbb4c],null,null,[0x342c74,0xa088f2]];

// Paint the atlas onto the horizontal surfaces. Keep the paint and shore
// geometry in world space when the camera rotates, even on the CPU path.
// The kit keeps the finished pictures, so an island can paint them one frame
// before it places the ground.
// `alive`: the sea or the sky comes from island-air.js, so only the ground is painted.
export function shoreArt(kit,index,atlas,afloat=false,alive=false){
 const night=index===3,lagoon=index===1,land=lands[index];
 const width=atlas?.naturalWidth??atlas?.width,height=atlas?.naturalHeight??atlas?.height;
 const ready=width>0,key=index+'-'+ready;
 const sample=(g,k,x,y,w,h)=>{
  const a=width/2,b=height/2;
  g.drawImage(atlas,k%2*a+2,Math.floor(k/2)*b+2,a-4,b-4,x,y,w,h)
 };
 const turf=kit.tex('soil'+key,640,640,g=>{
  g.fillStyle='#'+land.turf.toString(16);g.fillRect(0,0,640,640);
  if(ready){g.globalAlpha=night?.16:lagoon?.42:.25;sample(g,index,0,0,640,640);g.globalAlpha=1}
  const wash=(x,y,r,color)=>{
   const s=g.createRadialGradient(x,y,0,x,y,r);
   s.addColorStop(0,color);s.addColorStop(1,color.slice(0,7)+'00');
   g.fillStyle=s;g.fillRect(0,0,640,640)
  };
  // Sun in the clearing, cooler light under the trees at the back.
  wash(320,390,300,night?'#cdbbff70':lagoon?'#d6fff06b':'#fff6a86b');
  for(const [x,y,r] of [[320,110,190],[120,170,130],[520,170,130]])wash(x,y,r,night?'#241a6066':lagoon?'#0a6f9c4a':'#1f5a2f4d')
 });
 if(alive)return {turf};
 if(afloat)return {turf,...skyArt(kit,index)};
 const ocean=kit.tex('tide'+key,1024,1024,g=>{
  g.fillStyle=night?'#2b4a92':lagoon?'#1f9ddb':'#2fb4dc';g.fillRect(0,0,1024,1024);
  if(ready){
   g.globalAlpha=night?.08:.17;
   for(let x=0;x<4;x++)for(let y=0;y<4;y++){
    g.save();g.translate(x*256+(x%2)*256,y*256+(y%2)*256);
    g.scale(x%2?-1:1,y%2?-1:1);sample(g,1,0,0,256,256);g.restore()
   }
   g.globalAlpha=1
  }
  const deep=g.createRadialGradient(512,512,150,512,512,470);
  deep.addColorStop(0,'#085aa100');deep.addColorStop(1,night?'#160d55c9':'#0053abc4');
  g.fillStyle=deep;g.fillRect(0,0,1024,1024);
  // Shallow water in soft steps that follow the coastline.
  const steps=night?['#5f7fe03d','#7da0f252','#a9c0ff80']:['#5fe0ee3d','#7df0ea66','#c2fff0a6'];
  steps.forEach((color,i)=>{
   g.beginPath();
   for(let k=0;k<=96;k++){
    const a=k*tau/96,r=wobble(a)*(1.52-.15*i)+.022*Math.sin(7*a+i*2);
    g.lineTo(512+r*Math.sin(a)*1024/6,512+r*Math.cos(a)*1024/9.3)
   }
   g.fillStyle=color;g.fill()
  });
  // Small curved wave crests.
  g.lineCap='round';g.strokeStyle=night?'#b9caff70':'#e2ffff8c';
  let seed=9+index;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<150;i++){
   const x=rand()*1024,y=rand()*1024,w=5+rand()*8;
   if(Math.hypot((x-512)/262,(y-512)/170)<1)continue;
   g.lineWidth=1+rand();g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w/2,y-3,x,y);g.quadraticCurveTo(x+w/2,y-3,x+w,y);g.stroke()
  }
 });
 // At grazing angles the front edge of the water is inside the frustum.
 // A vertical skirt continues its deep-water gradient down to the viewport edge.
 const deepWater=kit.tex('depth'+key,16,256,g=>{
  const wash=g.createLinearGradient(0,0,0,256);
  wash.addColorStop(0,night?'#1a195e':'#0966ae');
  wash.addColorStop(.36,night?'#101c49':'#07487e');
  wash.addColorStop(1,'#062a51');g.fillStyle=wash;g.fillRect(0,0,16,256)
 });
 return {turf,ocean,deepWater}
}
// Rank 5 floats above the clouds. Each island has its own hour of the day.
const skies=[
 {air:['#2f86dc','#6cc0f4','#c9efff'],mist:'#ffffff',deep:['#8fd4f8','#d8f3ff']},
 {air:['#4a7be0','#a08cf0','#ffc4e4'],mist:'#fff0fa',deep:['#e6b2ec','#ffe0f0']},
 {air:['#d9567a','#ff9a62','#ffdf94'],mist:'#fff0cf',deep:['#ffbe78','#ffe6ae']},
 {air:['#140c4a','#3a2a94','#8a58c8'],mist:'#cdb4ff',deep:['#55389e','#7a50b4']}
];
function skyArt(kit,index){
 const {air,mist,deep}=skies[index];
 const ocean=kit.tex('sky'+index,1024,1024,g=>{
  const wash=g.createLinearGradient(0,250,0,790);
  air.forEach((c,i)=>wash.addColorStop(i/2,c));g.fillStyle=wash;g.fillRect(0,0,1024,1024);
  let seed=17+index;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const puff=(x,y,r,a)=>{const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,mist+a);s.addColorStop(.55,mist+a);s.addColorStop(1,mist+'00');g.fillStyle=s;g.fillRect(x-r,y-r,2*r,2*r)};
  if(index===3){
   for(let i=0;i<420;i++){g.globalAlpha=.25+.75*rand();g.fillStyle=['#fff','#ffe9b0','#bfe4ff'][i%3];const r=.5+1.1*rand()**3;g.beginPath();g.arc(rand()*1024,200+rand()*600,r,0,tau);g.fill()}
   g.globalAlpha=1;for(let i=0;i<14;i++){const x=rand()*1024,y=300+rand()*300,r=60+80*rand(),s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,i%2?'#ff7fd83a':'#59b8ff3a');s.addColorStop(1,'#0000');g.fillStyle=s;g.fillRect(x-r,y-r,2*r,2*r)}
  }
  // Rows of cloud, small and pale far away, wide and dense below.
  for(let i=0;i<64;i++){
   const t=i/63,x=rand()*1100-38,y=330+430*t+rand()*24,r=9+24*t;
   for(let k=0;k<7;k++)puff(x+(k-3)*r*.75,y-r*.5*Math.sin((k+.5)*.45)*(1+rand()*.5),r*(.7+.5*rand()),index===3?'2e':t<.4?'4a':'66')
  }
 });
 const deepWater=kit.tex('skydeep'+index,16,256,g=>{const w=g.createLinearGradient(0,0,0,256);deep.forEach((c,i)=>w.addColorStop(i,c));g.fillStyle=w;g.fillRect(0,0,16,256)});
 // Seen above the far edge when the player lowers the camera.
 const high=kit.tex('skyhigh'+index,512,512,g=>{
  g.fillStyle=air[0];g.fillRect(0,0,512,512);
  if(index===3)for(let i=0;i<90;i++){const x=i*197.3%512,y=i*311.7%512;g.globalAlpha=.3+.6*(i%7)/7;g.fillStyle=i%3?'#fff':'#ffe9b0';g.beginPath();g.arc(x,y,.5+.4*(i%3),0,tau);g.fill()}
  g.globalAlpha=1
 });
 return {ocean,deepWater,high}
}
// Round land in the water besides the island: [x, z, radius], see islandModel() and grand().
const reefs=(rank,rx)=>[[rx*.72,6.9,1.2],...rank>2?[[rx*.88,-4.35,1.12]]:[[rx*.6,-6.8,.68]],...rank>3?[[-rx*.88,-4.35,1.12]]:[[-rx*.52,-6.5,.6]],...rank>2?[[rx*.6,-6.8,.68]]:[]];
function shore(parent,kit,index,rx,rz,atlas,rank,alive){
 const afloat=rank>4,{turf,ocean,deepWater,high}=shoreArt(kit,index,atlas,afloat,!!alive);
 const top=new T.CircleGeometry(1,64),uv=top.attributes.uv,spots=top.attributes.position;
 for(let i=1;i<spots.count;i++){
  const a=Math.atan2(spots.getX(i),-spots.getY(i)),r=.955*wobble(a);
  spots.setXY(i,spots.getX(i)*r,spots.getY(i)*r);
  uv.setXY(i,.5+spots.getX(i)*.48,.5+spots.getY(i)*.48)
 }
 const ground=kit.flat(parent,0,.012,0,1,1,turf,true);
 ground.material=soilLook(turf,alive&&index===1);ground.geometry=top;ground.scale.set(rx,rz,1);
 // The sky lies far below, moved back so that it stays behind the island.
 const low=afloat?-4.2:-.554,far=afloat?-4.7:0;
 const plain=map=>kit.flat(parent,0,low,far,rx*6,rz*9.3,map,true);
 if(alive?.shade){const floor=new T.Mesh(top,catcher(alive.shade));floor.name='catch';floor.rotation.x=-Math.PI/2;floor.position.y=.0145;floor.scale.copy(ground.scale);floor.receiveShadow=true;floor.renderOrder=-1;floor.userData.still=false;parent.add(floor)}
 // Drawn after the island and before the unseen block of island-travel.js, so that no dot
 // of the sea is worked out where land covers it.
 if(alive){
  const air=afloat?skyLook(index):seaLook(index,rx,rz,reefs(rank,rx)),wall=new T.PlaneGeometry(1,1);
  const put=(x,y,z,w,h,flat)=>{const m=new T.Mesh(wall,air);m.name='air';m.userData.still=false;m.position.set(x,y,z);m.scale.set(w,h,1);if(flat)m.rotation.x=-Math.PI/2;m.renderOrder=.5;parent.add(m)};
  put(0,low,far,rx*12,rz*9.3,true);put(0,low-10,far+rz*4.64,rx*12,20);if(afloat)put(0,low+10,far-rz*4.64,rx*12,20);return
 }
 plain(ocean);
 const skirt=kit.flat(parent,0,low-10,far+rz*4.64,rx*12,20,deepWater);
 skirt.rotation.x=0;
 if(high)kit.flat(parent,0,low+10,far-rz*4.64,rx*12,20,high).rotation.x=0;
}
// Two lines of foam that swell around the coast.
function breakers(parent,index,rx,rz,quality){
 const night=index===3,surf=group(parent,0,-.54,0),foam=clay(quality);
 surf.name='surf';
 for(const [r,width,color] of [[1.142,.036,night?0xdfe4ff:0xffffff],[1.225,.017,night?0x9db4ff:0xb9fff4]])
  foam.surface(96,1,(u,v,p)=>{
   const a=u*tau,k=wobble(a)*r+(v-.5)*width*Math.max(0,.55+.6*Math.sin(9*a+r*40))+.008*Math.sin(13*a);
   p.set(rx*k*Math.sin(a),0,rz*k*Math.cos(a))
  },color,null,true,true);
 foam.mesh(surf,true)
}

// Everything on an island that does not depend on the player's screen beyond
// its width `rx`. Every position is a constant plus a multiple of rx, so the
// build can store both limits and the phone only blends them. Keep it so:
// never feed rx into an angle, a radius or a random choice.
export const islandSpan=rank=>{const grow=1+.06*(rank-1);return {narrow:2.81*grow,wide:6.15*grow,depth:3.36*grow}};
// The house grows a little faster than the view widens, so each rank reads as
// a bigger home and not a smaller one.
const houseSize=rank=>[1,1.09,1.18,1.26,1.36][rank-1]||1;
export const islandFile=(index,rank,lightweight)=>['isle',index,rank,lightweight?'lite':'full'].join('-');
export function islandModel(index,rx,rz,rank=1,lightweight=false,bare=false){
 const q=lightweight?.7:1.15,land=lands[index],aqua=index===1,autumn=index===2,night=index===3;
 const island=new T.Group(),solid=clay(q),light=clay(q),shadows=[];
 // One lump for each stuff of clay-looks.js, so every kind is one draw call.
 const leaf=clay(q),stone=clay(q,true),tile=clay(q,true),gild=clay(q),rail=clay(q,true),puff=clay(q,false,true),cliff=clay(q),fall=clay(q,true),stuff={leaf,stone,tile,gild,rail,puff,cliff,fall};
 // Larger screens and the app show single leaves on every crown and fir.
 if(!lightweight){
  const {crown,skirt}=leaf;
  leaf.crown=(puffs,low,high,m,seg)=>{crown(puffs,low,high,m,seg);leaf.foliage(puffs,low,high,m)};
  leaf.skirt=(y,h,r,top,color,m,lobes=9,...more)=>{skirt(y,h,r,top,color,m,lobes,...more);leaf.needles(y,h,r,color,m,lobes)}
 }
 let seed=47+index;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const pick=list=>list[Math.floor(rand()*list.length)];
 const shadow=(x,z,w,d=w*.7)=>shadows.push([x-w*.1,z-d*.06,w,d]);
 if(!bare&&rank<5)breakers(island,index,rx,rz,q);

 // The rolled grass edge hangs over a soft cliff, down to the beach.
 const coast=(outline,color,hem=0,lump=solid)=>lump.surface(96,outline.length-1,(u,v,p)=>{
  const a=u*tau,[r,y,drop=0]=outline[Math.round(v*(outline.length-1))],k=r*wobble(a);
  p.set(rx*k*Math.sin(a),y-drop*hem*(.5+.5*Math.sin(a*26)*Math.sin(a*7+1)),rz*k*Math.cos(a))
 },color);
 if(bare)coast([[.96,.01],[.001,.01]],land.turf);
 coast([[.99,-.17,1],[1.018,-.13,1],[1.024,-.05],[1,.018],[.965,.034],[.94,.004]],grade(land.edge[0],land.edge[1],-.2,.03),.13);
 const afloat=rank>4;
 if(!afloat)coast([[.93,-.56],[.955,-.37],[.965,-.26],[.985,-.1]],(p,u,v)=>grade(land.cliff[0],land.cliff[1],-.5,-.12)(p,u,v),0,cliff);
 if(!afloat)coast([[1.13,-.58],[1.1,-.51],[1.04,-.41],[.94,-.36]],grade(land.sand[0],land.sand[1],-.54,-.4));

 const rock=(x,y,z,s,m)=>{
  const [low,high]=night?[0x4c4690,0xa79cf0]:aqua?[0xc99566,0xffe2ad]:autumn?[0x7b6a72,0xc9b9ae]:[0x6d7f86,0xc4d3cd];
  cliff.ball(x,y+s*.42,z,s*(.95+rand()*.3),s*(.62+rand()*.25),s*.9,grade(low,high,y,y+s*1.05),m,9)
 };
 let tufts=0;
 const tuft=(x,z,s=1)=>{
  const turn=2.3*tufts++;
  for(let i=0;i<3;i++){
   const a=i*2.1+turn;
   solid.lathe([[.045*s,0],[.034*s,.09*s],[.001,.2*s]],grade(land.tuft[0],land.tuft[1],0,.17*s),
    tilt(x+.05*s*Math.sin(a),0,z+.05*s*Math.cos(a),.35*Math.cos(a),0,-.35*Math.sin(a)),5)
  }
 };
 const flower=(x,z,color,s=1)=>{
  solid.lathe([[.014*s,0],[.01*s,.15*s]],0x3f9140,place(x,0,z),5);
  for(let k=0;k<5;k++)solid.ball(x+.062*s*Math.cos(k*1.256),.17*s,z+.062*s*Math.sin(k*1.256),.046*s,.024*s,.046*s,color,null,6);
  solid.ball(x,.185*s,z,.036*s,.03*s,.036*s,gold,null,6)
 };
 const tree=(x,z,s,y=0)=>{
  const m=place(x,y,z,rand()*6,s),[low,high]=pick(leaves[index]);
  if(!y)shadow(x,z,1.75*s);
  solid.tube([[0,0,0],[.03,.35,0],[-.02,.8,.02]],v=>.15-.07*v+.07*Math.exp(-v*9),grade(bark,barkLight,0,.7),m,8,5);
  for(const a of [.4,2.3,4.4])solid.tube([[0,.55,0],[.16*Math.sin(a),.8,.16*Math.cos(a)],[.34*Math.sin(a),1,.34*Math.cos(a)]],v=>.055-.03*v,grade(bark,barkLight,.4,1),m,5,3);
  leaf.crown([[0,1.2,0,.45],[.38,.96,.12,.33],[-.4,1,.06,.34],[.06,.88,.38,.33],[-.06,.98,-.36,.33],[.24,1.45,.04,.3],[-.2,1.42,.12,.3],[.02,1.66,-.02,.24],[.3,1.18,.3,.24],[-.28,1.2,.32,.25]],low,high,m,9);
  if(night)for(let i=0;i<7;i++){
   const a=i*2.4;light.ball(.6*Math.cos(a),.98+.09*i,.52*Math.sin(a),.035,.035,.035,0xfff0b0,m,5)
  }else if(!autumn)for(let i=0;i<7;i++){
   const a=i*2.4,y=.84+.1*i,r=.66-.27*(y-1)**2;
   solid.ball(r*Math.cos(a),y,r*Math.sin(a),.062,.066,.062,grade(0xd92f33,0xff8a5c,y-.06,y+.06),m,7)
  }
 };
 const pine=(x,z,s,y=0)=>{
  const m=place(x,y,z,rand()*6,s),[low,high]=needles[index];
  if(!y)shadow(x,z,1.5*s);
  solid.lathe([[.13,0],[.095,.12],[.09,.4]],grade(bark,barkLight,0,.4),m,8);
  for(let i=0;i<4;i++){
   const y=.26+i*.31,r=.56-i*.115;
   leaf.skirt(y,.5-.03*i,r*1.06,.02,grade(low,high,y-.02-.12*i,y+.62-.05*i),m,9,.2);
   if(i<3)for(let j=0;j<4;j++){
    const a=j*1.571+i*.8+.4,lump=night?light:solid;
    lump.ball(r*.93*Math.sin(a),y+.045,r*.93*Math.cos(a),.044,.044,.044,night?0xffe9a0:pick([0xffc93f,0xff7a55,0xfff0c0]),m,6)
   }
  }
  (night?light:solid).ball(0,1.72,0,.06,.06,.06,0xffd95e,m,7)
 };
 const palm=(x,z,s,lean=1,y=0)=>{
  const m=place(x,y,z,0,s),top=[-.3*lean,1.42,0];
  if(!y)shadow(x-.1*lean*s,z,1.5*s);
  solid.tube([[0,-.05,0],[.05*lean,.45,0],[-.06*lean,.95,0],top],v=>(.115-.055*v)*(1+.09*Math.sin(v*50))+.05*Math.exp(-v*14),
   grade(0x8a5a3a,0xd9a56a,0,1.3),m,8,lightweight?12:18);
  for(let i=0;i<8;i++){
   const a=i*tau/8+.25,dx=Math.sin(a),dz=Math.cos(a),r=.78+.1*(i%2);
   solid.tube([top,[top[0]+dx*r*.42,top[1]+.2,dz*r*.42],[top[0]+dx*r*.82,top[1]+.07,dz*r*.82],[top[0]+dx*r*1.05,top[1]-.27,dz*r*1.05]],
    v=>[.012+.155*Math.sin(Math.PI*Math.min(1,v*.9+.08))**.7*(1-.12*(Math.round(v*8)%2)),.022],
    i%2?grade(0x1f8a4c,0x7ccf4c,1.1,1.65):grade(0x2f9c46,0xa9e052,1.1,1.65),m,6,8)
  }
  for(let i=0;i<3;i++)solid.ball(top[0]+.09*Math.sin(i*2.1),top[1]-.08,.09*Math.cos(i*2.1),.075,.08,.075,grade(0x6d3a20,0xb97543,1.26,1.42),m,8)
 };
 const crystal=(x,y,z,h,color,lean=0)=>{
  const g=new T.CylinderGeometry(.13*h,.17*h,h*.72,6);g.translate(0,h*.36,0);
  const tip=new T.ConeGeometry(.13*h,h*.34,6);tip.translate(0,h*.89,0);
  const m=tilt(x,y,z,lean*.4,rand()*3,lean),paint=grade(color[0],color[1],0,h);
  solid.solid(g.toNonIndexed(),paint,m);solid.solid(tip.toNonIndexed(),paint,m)
 };
 const lamp=(x,z,color=0xffe28a)=>{
  shadow(x,z,.42);
  const m=place(x,0,z),post=rank>2?gild:solid,paint=rank>2?grade(0xa8671f,0xffdf8a,0,.6):grade(bark,barkLight,0,.6);
  post.lathe([[.115,0],[.11,.04],[.07,.07],[.045,.12],[.026,.18],[.024,.4],[.05,.44],[.024,.48],[.03,.58],[.09,.62],[.06,.64]],paint,m,9);
  light.ball(x,.73,z,.095,.115,.095,color,null,10);
  gild.lathe([[.06,.86],[.155,.82],[.15,.85],[.08,.93],[.03,.97],[.04,1],[.001,1.05]],grade(0xd98a26,0xffd668,.8,.98),m,10);
  for(let i=0;i<4;i++){const a=i*tau/4+.78;gild.tube([[.085*Math.sin(a),.62,.085*Math.cos(a)],[.12*Math.sin(a),.74,.12*Math.cos(a)],[.1*Math.sin(a),.85,.1*Math.cos(a)]],()=>.009,0xe0a040,m,4,3)}
 };

 // Offshore islets keep their parallax as the camera tilts. The play surface
 // stays clear.
 if(!afloat)for(const [x,z,s] of [[-rx*.52,-6.5,.5],[rx*.6,-6.8,.56],[rx*.72,6.9,1]]){
  const m=place(x,-.56,z,z,s);
  solid.lathe([[1.16,0],[.98,.09],[.62,.17],[.001,.2]],grade(land.sand[0],land.sand[1],0,.14),m,18,u=>1+.07*Math.sin(u*tau*3)+.04*Math.sin(u*tau*5));
  leaf.crown([[-.35,.24,-.1,.26],[.05,.28,-.24,.3],[.4,.22,-.02,.22]],land.tuft[0],land.tuft[1],m,9);
  rock(.52,.1,.4,.2,m);rock(-.62,.08,.3,.15,m);
  if(night){for(let j=-1;j<=1;j++){
   const c=new T.ConeGeometry(.15,j?.75:1.2,6);c.translate(j*.24,.62,-.05);
   solid.solid(c.toNonIndexed(),grade(0x6a62d8,j?0xb8b4ff:0xffd0f6,.2,1.2),m)
  }}
  else palm(x,z,.82*s,x<0?1:-1,-.42)
 }

 // A little sailboat drifts past.
 const boat=group(island,-rx*.56,-.46,6.41),hull=clay(q);
 boat.name='boat';
 hull.surface(18,5,(u,v,p)=>{
  const a=u*tau,k=[.45,.8,.97,1,.92,.86][Math.round(v*5)],y=[-.1,-.03,.08,.16,.16,.09][Math.round(v*5)];
  p.set(.56*k*Math.sin(a),y+.09*Math.abs(Math.sin(a))**3,.23*k*Math.cos(a))
 },(p,u,v)=>new T.Color(v>.45&&v<.9?cream:v>.9?0x9a5a35:0xd0573f));
 hull.surface(18,1,(u,v,p)=>p.set(.48*v*Math.sin(u*tau),.09,.2*v*Math.cos(u*tau)),0xb97746,null,true,true);
 hull.lathe([[.022,.08],[.016,1.1]],bark,null,6);
 for(const s of sides){
  const sail=new T.Shape();sail.moveTo(0,0);sail.lineTo(0,s===1?.82:.68);
  sail.quadraticCurveTo(.3*s,.36,.44*s,.03);sail.quadraticCurveTo(.2*s,-.03,0,0);
  const cloth=new T.ExtrudeGeometry(sail,{bevelEnabled:false,depth:.02});cloth.translate(s*.035,.21,0);
  hull.solid(cloth,s===1?grade(0xffdfa0,0xfffaf0,.2,.8):night?0xa4a4ff:grade(0xe2432f,0xff8a62,.2,.8))
 }
 hull.ball(0,1.12,0,.05,.05,.05,gold,null,7);hull.mesh(boat,'land');

 // Landmarks. Each one keeps the silhouette that its island is known for.
 const lz=-rz*.62,k=houseSize(rank),home=place(0,0,lz,0,k);
 const door=(y,z,m,s=1)=>{
  solid.arch(0,y,z-.02,.6*s,.78*s,.07,grade(0xe8b566,0xffe2a0,y,y+.7),m);
  solid.arch(0,y,z+.04,.47*s,.69*s,.05,grade(0x8a4526,0xbf6f3a,y,y+.6),m);
  light.ball(0,y+.48*s,z+.1,.085*s,.085*s,.02,0xffeea0,m,9);
  solid.ball(.14*s,y+.28*s,z+.115,.03,.03,.03,gold,m,6)
 };
 const pane=(x,y,z,r,m)=>{
  solid.hoop(x,y,z,r,.035,0xa75c33,m);light.ball(x,y,z,r,r,.02,0xffe08a,m,10);
  solid.plank(x,y,z+.02,r*1.9,.025,.03,0xa75c33,m,.004);solid.plank(x,y,z+.02,.025,r*1.9,.03,0xa75c33,m,.004)
 };
 // The sails and the pearl move, so they are groups of their own.
 const sailsOn=(rotor,size,golden)=>{
  rotor.scale.setScalar(size);
  const sails=clay(q);
  for(let i=0;i<4;i++){
   const m=tilt(0,0,0,0,0,i*Math.PI/2);
   sails.plank(0,.62,0,.06,1.28,.06,golden?0xffc648:0xa8623a,m,.015);
   sails.plank(.125,.8,-.005,.23,.86,.02,grade(0xffe0a6,0xfffdf2,.4,1.1),m,.008);
   for(let j=0;j<4;j++)sails.plank(.125,.46+j*.226,.018,.25,.028,.02,0xd18a4e,m,.005);
   sails.plank(.245,.8,.01,.028,.9,.03,golden?0xffd976:0xd18a4e,m,.006)
  }
  sails.ball(0,0,.05,.13,.13,.1,gold,null,10);sails.mesh(rotor,'land')
 };
 const pearlAt=(y,z,size)=>{
  const pearl=group(island,0,y,z);
  pearl.name='pearl';pearl.scale.setScalar(size);
  const gem=clay(1.3);gem.ball(0,0,0,.36,.36,.36,grade(0xe2b8e6,0xffffff,-.34,.16),null,16);gem.mesh(pearl,'land');
  const shine=clay(1);shine.ball(-.13,.16,.26,.065,.05,.03,0xffffff,tilt(0,0,0,-.35),8);shine.mesh(pearl,true);
 };
 const humble=rank<3;
 if(humble)shadow(0,lz,(autumn?3.9:2.7)*k,1.9*k);
 if(!humble){
  const own=clay(q),shine=clay(q);
  realm({...stuff,island,solid:own,light:shine,index,rx,rz,rank,lite:lightweight,shadow,pearlOf:{sails:sailsOn,pearl:pearlAt}});
  own.mesh(island,'land');shine.mesh(island,'lamp')
 }else if(index===0){
  stone.lathe([[1.02,0],[1.03,.12],[.96,.24],[.9,.26]],grade(0x8d8f8c,0xd3cfbd,0,.25),home,22);
  solid.lathe([[.9,.2],[.87,.5],[.8,.9],[.74,1.3],[.72,1.42]],grade(0xf1d6a0,0xfffbe9,.2,1.1),home,22);
  solid.hoop(0,1.4,0,.75,.055,0xc4763c,home,true);
  tile.lathe([[.76,1.4],[1.04,1.34],[1.03,1.39],[.78,1.62],[.54,1.86],[.3,2.14],[.03,2.42]],grade(0xb8321f,0xff8a55,1.3,2.3),home,26);
  solid.ball(0,2.4,0,.09,.12,.09,gold,home,8);
  door(.12,.92,home);
  for(const s of sides){
   const wall=tilt(0,0,0,0,s*.86,0,home);pane(0,.86,.84,.155,wall);
   solid.plank(0,.62,.93,.44,.1,.13,0xb06a3c,wall);
   for(let i=-1;i<=1;i++)solid.ball(i*.13,.71,.95,.075,.07,.07,pick([0xff86a8,0xffd24f,0xfff3dc]),wall,7);
   leaf.crown([[s*1.06,.13,.42,.2],[s*1.24,.1,.24,.16],[s*.92,.1,.64,.15]],...leaves[0][1],home,9)
  }
  const rotor=group(island,0,1.42*k,lz+1.1*k);
  rotor.name='rotor';sailsOn(rotor,k)
 }else if(aqua){
  // Two halves of a scallop, with ribs that run out to a waved rim.
  const half=(m,sag,tall)=>{
   for(const [back,color] of [[false,(p,u,v)=>new T.Color(0xffe6c8).lerp(new T.Color(0xff92ab),smoothRib(v)).lerp(new T.Color(0xfff4ea),.5*Math.max(0,Math.cos(u*tau*9.5+Math.PI))*v)],[true,0xf4718f]])
    solid.surface(lightweight?57:76,7,(u,v,p)=>{
     const a=(u-.5)*2.86,rib=Math.cos(u*tau*9.5+Math.PI),r=v*tall*(1-.17*Math.abs(a/1.43)**3)*(1+.035*rib*v);
     p.set(Math.sin(a)*r*1.12,.05+Math.cos(a)*r,-sag*Math.sin(v*2.5)+.05*rib*v-(back?.07:0))
    },color,m,false,back)
  };
  const smoothRib=v=>Math.min(1,Math.max(0,(v-.12)/.7));
  half(tilt(0,.1,-.28,-.12,0,0,home),.4,1.62);
  half(tilt(0,.14,.04,1.42,0,0,home),.24,1.2);
  solid.ball(0,.13,-.1,.42,.2,.24,grade(0xe86c8c,0xffb7bb,0,.3),home,12);
  pearlAt(.62*k,lz+.62*k,k);
  for(const s of sides)palm(rx*s*.59,-rz*.55,1.3,s)
 }else if(autumn){
  solid.tube([[0,-.05,0],[.09,.5,-.05],[-.04,1.2,-.1],[0,1.75,-.1]],v=>.36-.1*v+.3*Math.exp(-v*8),grade(0x6d3520,0xb06a3e,0,1.5),home,12,8);
  for(let i=0;i<5;i++){
   const a=-1.5+i*.75;solid.tube([[.2*Math.sin(a),.2,.2*Math.cos(a)],[.5*Math.sin(a),.08,.5*Math.cos(a)],[.82*Math.sin(a),-.03,.82*Math.cos(a)]],v=>.13*(1-v*.75),grade(0x6d3520,0xa8623a,0,.3),home,7,4)
  }
  leaf.crown([[0,2.3,-.5,.84],[-.84,2.04,-.42,.66],[.86,2.04,-.42,.66],[-.42,2.62,-.5,.55],[.46,2.58,-.48,.56],[-1.4,1.72,-.3,.45],[1.42,1.74,-.3,.45],[0,2.82,-.45,.46]],0xc23f18,0xffc23c,home,13);
  const hut=place(0,.52,.62,0,1,home);
  solid.plank(0,0,.02,2.02,.13,1.2,grade(0x8d4e2c,0xc98147,-.06,.06),hut);
  solid.plank(0,.45,-.08,1.24,.86,.78,grade(0xd99a58,0xffdc9c,.05,.8),hut,.07);
  for(const s of sides){
   solid.plank(s*.6,.45,.3,.1,.88,.1,0x99552f,hut);pane(s*.4,.5,.33,.135,hut);
   solid.tube([[s*.2,-.52,-.5],[s*.55,-.3,-.05],[s*.88,-.05,.3]],()=>.055,0x8d4e2c,hut,6,3);
   for(let i=0;i<4;i++)solid.plank(s*(.98-.18*i),.2,.57,.045,.3,.045,0xe7b06a,hut,.01);
   solid.plank(s*.7,.35,.57,.64,.05,.06,0xc98147,hut,.012)
  }
  tile.lathe([[.7,.94],[.95,.87],[.94,.92],[.66,1.1],[.36,1.34],[.03,1.6]],grade(0x8f2a1f,0xec6a3c,.88,1.5),place(0,.52,.52,0,1,home),22);
  door(.07,.31,hut,.92);
  for(let j=0;j<4;j++)solid.plank(0,.07+j*.13,1.6-.125*j,.72,.13,.2,grade(0x9a5830,0xdd9a59,0,.5),home,.025)
 }else{
  stone.lathe([[1.14,0],[1.13,.1],[1.02,.13],[1,.2]],grade(0x3a3a8e,0x8a88e0,0,.18),home,24);
  stone.lathe([[.95,.18],[.9,.6],[.89,1.02]],grade(0x4a58b8,0x93a4f4,.1,1),home,24);
  for(let i=0;i<10;i++){
   const a=(i+.5)*tau/10,m=tilt(0,0,0,0,a,0,home);
   gild.plank(0,.6,.92,.09,.84,.08,grade(0xd98d25,0xffdc78,.1,1),m,.02);
   if(i<9&&i>0){const w=tilt(0,0,0,0,i*tau/10,0,home);solid.arch(0,.42,.86,.28,.42,.04,0xe5a23a,w);light.arch(0,.46,.9,.19,.33,.02,0xffe79a,w)}
  }
  gild.lathe([[.98,1],[.99,1.07],[.93,1.11]],grade(0xd98d25,0xffe08a,1,1.1),home,24);
  gild.lathe([[.9,1.08],[.88,1.3],[.76,1.58],[.54,1.81],[.27,1.94],[.001,1.98]],grade(0x2c3a9c,0x7f92f6,1.05,1.9),home,24);
  for(let i=0;i<4;i++){
   const a=i*tau/4+.79;solid.tube([[.9,1.1],[.78,1.58],[.55,1.83],[0,2]].map(([r,y])=>[r*Math.sin(a),y,r*Math.cos(a)]),()=>.026,0xffc95a,home,5,8)
  }
  for(let i=0;i<9;i++){const a=i*2.4;light.ball(.86*Math.sin(a)*Math.cos(.3+i*.07),1.25+.06*i,.86*Math.cos(a)*Math.cos(.3+i*.07),.03,.03,.03,0xfff3b8,home,5)}
  const scope=tilt(.3,1.36,.36,.62,0,-.86,home);
  solid.lathe([[.13,-.1],[.14,.3],[.16,.32],[.165,.75],[.2,.77],[.215,1.28],[.24,1.3],[.24,1.4],[.19,1.4]],(p)=>new T.Color(p.y>1.28||Math.abs(p.y-.76)<.03||Math.abs(p.y-.31)<.03?0xffc95a:0x5a6fdc),scope,14);
  light.ball(0,1.38,0,.19,.05,.19,0x9df4ff,scope,12);
  door(.12,.95,home)
 }

 // Trees curve around the back. Gardens line both sides of the clearing.
 for(const s of sides){
  for(let j=0;j<3;j++){
   const [far,deep]=humble?[.34+.2*j,-.8+.18*j]:[[.56,-.76],[.74,-.56],[.85,-.36]][j],x=s*rx*far,z=rz*deep,y=humble?0:groundAt(rank,far,deep);
   if(!aqua){if(autumn||j===1)tree(x,z,(night?.86:.94)+rand()*.22,y);else pine(x,z,.98+rand()*.28,y)}
   else if(y)palm(x,z,.95,s,y);
   else{rock(x,0,z,.24+rand()*.12);rock(x+.3*s,0,z+.16,.15+rand()*.08);
    if(j!==1)for(let k=0;k<5;k++){
     const a=k*1.26+j,c=[[0xe8506f,0xffa7a0],[0xf08a3c,0xffd37a],[0xa65fd0,0xe9b4ff]][(j+(s>0))%3];
     solid.tube([[x-.3*s,0,z+.12],[x-.3*s+.08*Math.sin(a),.2,z+.12+.08*Math.cos(a)],[x-.3*s+.2*Math.sin(a),.42+.08*(k%2),z+.12+.17*Math.cos(a)]],v=>.045+.02*v,grade(c[0],c[1],0,.45),null,6,4)
    }}
   if(!aqua)for(let k=0;k<2;k++)rock(x+rand()*.7-.35,0,z+.3+rand()*.24,.1+rand()*.09)
  }
  if(!aqua&&!night&&rank<4){
   const fence=place(rx*.66*s,0,-.72,s*.78),white=grade(0xe6cfa0,0xfffdf2,0,.5);
   for(let j=-1;j<=1;j++){
    solid.plank(j*.42,.24,0,.12,.48,.07,white,fence,.03);
    solid.ball(j*.42,.5,0,.065,.05,.05,0xfffdf2,fence,7)
   }
   for(const h of [.17,.35])solid.plank(0,h,-.01,1.2,.07,.045,white,fence,.018)
  }
  if(night){
   if(humble)lamp(s*1.08,-1.42,0xfff0a8);
   for(let j=0;j<3;j++){
    const x=s*rx*(.8+.04*j),z=-.35+j*.42,c=pick([[0x5a7fe8,0xb6f0ff],[0x9a5ae0,0xf0c0ff],[0x5b5fe0,0xc4c8ff]]);
    shadow(x,z,.5);crystal(x,0,z,.5+.18*(j%2),c,s*-.16);crystal(x+.14*s,0,z+.08,.3,c,s*-.42)
   }
  }
  for(let j=0;j<6;j++){
   const x=rx*s*(.73+rand()*.13),z=-.4+j*.25;
   if(autumn){
    if(j%3===2){
     // A plump pumpkin with ribs.
     shadow(x,z,.52);
     solid.lathe([[.04,.02],[.15,.03],[.21,.12],[.19,.23],[.09,.28],[.02,.265]],grade(0xd9601c,0xffb648,0,.27),place(x,0,z),18,u=>1+.07*Math.cos(u*tau*8));
     solid.tube([[x,.25,z],[x+.01,.31,z],[x+.05,.35,z]],()=>.02,0x5f7f35,null,5,3)
    }else{
     const k=.8+rand()*.5;
     solid.lathe([[.06,0],[.045,.1],[.05,.17]].map(([r,y])=>[r*k,y*k]),grade(0xe9cfa0,0xfffaea,0,.15),place(x,0,z),8);
     solid.lathe([[.05,.14],[.165,.15],[.15,.23],[.085,.3],[.001,.325]].map(([r,y])=>[r*k,y*k]),grade(0xb8281f,0xff6a3f,.14*k,.3*k),place(x,0,z),11);
     for(let i=0;i<5;i++)solid.ball(x+.1*k*Math.cos(i*1.3),.262*k,z+.1*k*Math.sin(i*1.3),.022,.014,.022,0xfff6e0,null,5)
    }
   }else if(!night&&!aqua){flower(x,z,pick([0xff8fc0,0xfff6e2,0xffa35c,0xc79bff]),1.15);if(j%2)tuft(x+.16,z+.1,.9)}
   else if(aqua&&j%2){
    // Water lilies float at the edge of the lagoon.
    solid.surface(16,1,(u,v,p)=>p.set(x+.25*v*Math.sin(.3+u*5.7),.03,z+.19*v*Math.cos(.3+u*5.7)),(p,u,v)=>new T.Color(0x9be07a).lerp(new T.Color(0x35a970),v),null,false,true);
    for(let k=0;k<6;k++)solid.ball(x+.07*Math.cos(k*1.05),.09,z+.07*Math.sin(k*1.05),.05,.06,.05,grade(0xff7fae,0xffe3ee,.03,.14),null,6);
    solid.ball(x,.13,z,.04,.035,.04,gold,null,6)
   }
  }
 }
 // Grass, shells and stars around the rim, leaving the walking lanes clear.
 for(let j=0;j<(lightweight?26:40);j++){
  const a=j*2.4+rand()*.5,r=.86+rand()*.06,x=rx*r*Math.sin(a),z=rz*r*Math.cos(a);
  if(aqua){
   if(j%3===0)rock(x,-.02,z,.09+rand()*.08);
   else if(j%3===1)solid.lathe([[.11,0],[.1,.03],[.001,.07]],pick([0xffa58f,0xffd98a,0xfff0dc]),tilt(x,.01,z,0,a),10,u=>1-.38*Math.abs(Math.sin(u*tau*2.5)));
  }else{
   tuft(x,z,.8+rand()*.6);
   if(j%4===0)rock(x*1.02,-.02,z*1.02,.08+rand()*.07);
   if(night&&j%3===0)light.ball(x*.97,.16,z*.97,.028,.028,.028,0xa9f3ff,null,5)
  }
 }
 for(let i=0;i<(lightweight?14:24);i++){
  const a=i*2.4,r=.42+rand()*.4,x=rx*r*Math.cos(a),z=rz*r*Math.sin(a);
  if(aqua)light.surface(12,1,(u,v,p)=>p.set(x+(.17+.012*v)*Math.sin(u*tau),.02,z+(.075+.007*v)*Math.cos(u*tau)),0xc8fff6,null,true,true);
  else if(night)for(let j=0;j<2;j++)light.ball(x,.03,z,j?.03:.008,.008,j?.008:.03,0xffefb0,null,5);
  else if(autumn)solid.ball(x,.022,z,.075,.012,.045,pick([0xf2682a,0xffb03c,0xd8432a]),place(0,0,0),6);
  else tuft(x,z,.55)
 }
 // From rank 3 on, the great stair leads down instead.
 if(humble&&!aqua)for(let j=0;j<8;j++){
  const x=.2*Math.sin(j*.9)+(j%2?.09:-.09),z=lz+(autumn?1.95:1.32)*k+j*.3;
  solid.ball(x,.012,z,.2+rand()*.06,.03,.125+rand()*.03,grade(land.path[0],land.path[1],-.01,.035),null,11)
 }
 else if(humble)for(const r of [.8,1,1.22])light.surface(40,1,(u,v,p)=>p.set((r+.016*v)*k*Math.sin(u*tau),.021,lz+.45*k+(r+.016*v)*.8*k*Math.cos(u*tau)),0xbdf8ff,null,true,true);

 for(let j=0;j<rank-1;j++)for(const s of sides){
  const x=rx*(.76-j*.08)*s,z=rz*(.07+j*.21);
  if(j>=2){
   const c=[[0x5fc04a,0xd9ff9c],[0x2f9fe0,0xa8f6ff],[0xf0762a,0xffd68a],[0xa55be0,0xf2c4ff]][index];
   for(let k=0;k<3;k++)crystal(x+s*(k-1)*.13,0,z-.1,k===1?.62:.4,c,(1-k)*.3);
   if(rank===5)light.ball(x,1,z,.07,.07,.07,0xfff3b0,null,7)
  }
  lamp(x,z)
 }
 if(rank>1){
  const site={...stuff,solid,light,index,rx,rz,lz,k,rank,lite:lightweight,rand,pick,shadow};
  flourish(site);
  // A mesh of its own, since a packed one holds at most 65,535 points.
  const annex=clay(q);
  grand({...site,solid:annex});annex.mesh(island,'land')
 }
 // One mesh holds every contact shadow.
 if(!bare){
  const spots=[],uvs=[],ups=[],order=[];
  shadows.forEach(([x,z,w,d],i)=>{
   for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){spots.push(x+a*w/2,.016+i*.0006,z+b*d/2);uvs.push((a+1)/2,(1-b)/2);ups.push(0,1,0)}
   order.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
  });
  const pools=new T.BufferGeometry();pools.setIndex(order);
  pools.setAttribute('position',new T.Float32BufferAttribute(spots,3));
  pools.setAttribute('normal',new T.Float32BufferAttribute(ups,3));
  pools.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  const pool=new T.Mesh(pools,clayLook('shade'));
  island.add(pool)
 }
 solid.mesh(island,'land');light.mesh(island,'lamp');
 for(const name of ['leaf','stone','tile','rail','puff','cliff','fall'])stuff[name].mesh(island,name);
 gild.mesh(island,'gold');
 return island
}

// `file` is a model prepared by the build. Without it the island is built here.
// `alive`: {share, stops} for the moving sea, sky and meadow. Without it all of that is painted.
export function buildIsland(parent,kit,index,rx=4,rz=3.3,rank=1,atlas,lightweight=false,file,alive){
 let island;
 if(file&&atlas){
  const {narrow,wide}=islandSpan(rank);
  island=assemble(decode(file,(rx-narrow)/(wide-narrow)),clayLook)
 }else island=islandModel(index,rx,rz,rank,lightweight,!atlas);
 parent.add(island);
 if(atlas){
  // The contact shadows share the kit's soft blot.
  const blot=kit.shade(new T.Group(),0,0,0,1).material;
  for(const m of island.children)if(m.material?.name==='shade'){m.material.dispose();m.material=blot;m.userData.blot=true}
  shore(island,kit,index,rx,rz,atlas,rank,alive);
  if(alive&&alive.share)island.add(meadow(index,rank,rx,rz,alive.share,alive.stops))
 }
 const [surf,boat,rotor,pearl]=['surf','boat','rotor','pearl'].map(name=>island.getObjectByName(name)),high=pearl?.position.y;
 // Moving parts leave no shadow, see castLight().
 for(const part of [surf,boat,rotor,pearl])part?.traverse(m=>{m.userData.still=false});
 // The living sea has foam of its own, and no boat sails on clouds.
 if(alive&&surf)surf.visible=false;
 if(alive&&rank>4)boat.visible=false;
 return {island,animate(t){
  if(surf){
   const wave=1+.012*Math.sin(t*1.54);
   surf.scale.set(wave,1,wave)
  }
  boat.rotation.z=.071*Math.sin(t*2.2);boat.rotation.y=.42+.154*Math.cos(t*.83);
  boat.position.y=-.46+.04*Math.cos(t*1.58);boat.position.x=rx*(-.56+.225*Math.sin(t*.306));
  if(rotor)rotor.rotation.z=t*.5+.48;
  if(pearl)pearl.position.y=high+.06*Math.sin(t*2.1)*pearl.scale.y;
 }}
}
