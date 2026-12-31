import * as T from './three.module.min.js?v=d6ecbc5ffe70';
import {items} from './nest-data.js?v=d6ecbc5ffe70';
import {kit} from './nest-kit.js?v=d6ecbc5ffe70';
import {grade} from './nest-fine.js?v=d6ecbc5ffe70';
import {bodyOf} from './nest-motion.js?v=d6ecbc5ffe70';
import {kindAt,lotOf} from './nest-rules.js?v=d6ecbc5ffe70';
import {finds} from './nest-finds.js?v=d6ecbc5ffe70';
// The corner of the four seasons in 3D, and the things that lie in the yard.
// A corner has five looks, from 0 to 4, and stands on the round tip of the
// island, where nothing can be built.
const tau=Math.PI*2,bark=0x7a5546,leaf=0x5f9d4c,gold=0xf2b84a,red=0xe2403a;
const ring=(n,r,fn,from=0)=>{for(let i=0;i<n;i++){const a=from+i/n*tau;fn(Math.sin(a)*r,Math.cos(a)*r,a,i)}};
// A red lantern with a golden foot, hung by its top.
function lantern(k,x,y,z,r,c=red){
 k.rod(x,y+r*1.1,z,x,y+r*1.8,z,r*.05,0x6b4128);k.cyl(x,y+r*.82,z,r*.5,r*.2,[gold,'metal'],{s:12});k.ball(x,y,z,r,r*.86,r,[c,'soft'],14);k.cyl(x,y-r*1.02,z,r*.46,r*.2,[gold,'metal'],{s:12});
 for(let i=-1;i<=1;i++)k.rod(x+i*r*.18,y-r*1.02,z,x+i*r*.18,y-r*1.6,z,r*.045,[gold,'cloth'])
}
// The star lantern of the Mid-Autumn festival.
function star(k,x,y,z,r,ry=0){
 k.at(x,y,z,{ry},()=>{k.hoop(0,0,0,r*1.06,r*.045,[gold,'metal'],{s:26});k.slab(0,0,-.03,'star',r*2,r*2,.07,[red,'soft']);k.slab(0,0,.035,'star',r*1.1,r*1.1,.03,[0xffe08a,'glow']);for(const s of [-1,1])k.rod(s*r*.5,-r*.95,0,s*r*.62,-r*1.6,0,r*.03,[gold,'cloth'])})
}
function pumpkin(k,x,z,s,c=0xf2933c,face=false){
 k.at(x,0,z,{s,ry:.5},()=>{ring(9,.17,(a,b)=>k.ball(a,.24,b,.17,.23,.17,c,11));k.tube([[0,.42,0],[.02,.52,0],[.09,.57,0]],.036,0x7a8a44,{steps:5,end:.022});
  if(face){for(const q of [-1,1])k.at(q*.12,.29,.31,{ry:q*.36},()=>k.slab(0,0,0,[[-.5,-.4],[.5,-.4],[0,.5]],.1,.1,.03,[0xffe08a,'glow']));k.at(0,.17,.325,()=>k.slab(0,0,0,[[-.5,.2],[-.2,-.3],[.2,-.3],[.5,.2],[.2,.02],[-.2,.02]],.22,.14,.03,[0xffe08a,'glow']))}})
}
function sunflower(k,x,z,h,turn,s=1){
 const top=[x+Math.sin(turn)*.08,h,z+Math.cos(turn)*.08];
 k.tube([[x,0,z],[x-.03,h*.5,z],top],.026*s,leaf,{steps:6,s:6});for(const [y,a] of [[.3,1],[.5,3.6],[.68,5.4]])k.leaf(x,h*y,z,.32*s,.17*s,a+turn,.5,leaf,.9);
 k.at(...top,{ry:turn,rx:1.05,s},()=>{ring(16,.17,(a,b,c)=>k.at(a,0,b,{ry:c},()=>k.ball(0,0,.05,.045,.014,.1,0xffc93a,6)));ring(16,.13,(a,b,c)=>k.at(a,.02,b,{ry:c+.2},()=>k.ball(0,0,.03,.035,.012,.075,0xffdd66,6)),.2);k.ball(0,.015,0,.125,.045,.125,0x6b4128,14);ring(8,.075,(a,b)=>k.ball(a,.05,b,.018,.012,.018,0x8a5a3b,5))})
}
const builds={
 xuan(k,n){
  const h=[.75,1.15,1.6,2,2.15][n],R=[.2,.34,.52,.72,.8][n],pink=[0xf7a8c4,0xffc4d8,0xf58fb0],t=[.045,.07,.1,.13,.14][n];
  k.lathe(0,-.05,0,[[.62,0],[.66,.12],[.6,.17],[.52,.14],[0,.16]],0xc9a27c,20);ring(9,.6,(x,z,a,i)=>k.ball(x,.07,z,.1,.085,.09,[0xb4b1a8,0xc6c2b8,0xa5a39c][i%3],8));
  k.tube([[0,0,0],[.07,h*.3,.02],[-.05,h*.62,0],[.02,h*.86,.02]],t,bark,{steps:8,end:t*.5});
  const tips=[[.5,1,.1],[-.55,.94,-.05],[.05,.98,.5],[-.02,.92,-.52],[0,1.12,0]].slice(0,n?5:2);
  for(const [x,y,z] of tips)k.tube([[0,h*.55,0],[x*R*.7,h*(.55+y*.22),z*R*.7],[x*R*1.35,h*y,z*R*1.35]],t*.5,bark,{steps:5,end:t*.2});
  if(n<2)for(const [i,[x,y,z]] of tips.entries()){k.leaf(x*R*1.3,h*y,z*R*1.3,.2,.1,i*1.3,.6,0x8cc46a,.6);k.leaf(x*R*1.1,h*y*.95,z*R*1.1,.17,.09,i*1.3+2.4,.5,0x7ab85c,.6);if(n)k.ball(x*R*1.35,h*y+.03,z*R*1.35,.05,.06,.05,[pink[2],'satin'],7)}
  else k.crown(0,h*.98,0,[[0,R*.5,0,R*.72,.3],[R*.72,0,.1,R*.56],[-R*.76,-.04,-.05,R*.56,.12],[.05,-.02,R*.74,R*.54],[0,-.05,-R*.74,R*.54,-.05],[R*.4,R*.34,-R*.4,R*.5,.2],[-R*.4,R*.36,R*.38,R*.5,.2],[R*.5,-R*.2,R*.5,R*.38,-.08],[-R*.5,-R*.2,-R*.5,R*.38,-.08]],n>2?pink[0]:0xf3b6c4,13);
  // Single blossoms make the ball of petals look like a tree.
  if(n>1)for(let i=0;i<[0,0,16,30,40][n];i++){const a=i*2.4,b=Math.acos(1-2*((i+.5)/40)),r=R*1.12;k.bloom(Math.sin(a)*Math.sin(b)*r,h*.98+R*.16+Math.cos(b)*r*.86,Math.cos(a)*Math.sin(b)*r,.085,i%3?0xfff0f5:pink[1],0xffd45e,5,{ry:a,rx:b})}
  if(n>2)ring(14,.95,(x,z,a,i)=>k.ball(x*(.7+.05*(i%5)),.012,z*(.7+.07*(i%4)),.045,.007,.03,pink[i%3],5),.3);
  if(n>3){for(const [x,z] of [[.78,.5],[-.74,.52],[.1,1.02],[.72,-.55]])lantern(k,x,h*.68,z,.13);for(const [x,z,r] of [[.5,.78,.3],[-.42,.8,-.3]])k.at(x,h*.6,z,{ry:r},()=>{k.box(0,-.1,0,.12,.2,.012,[red,'satin'],.004);k.ball(0,0,.01,.03,.03,.006,[gold,'metal'],8);k.rod(0,.1,0,0,.3,0,.005,gold)})}
 },
 ha(k,n){
  k.lathe(0,-.05,0,[[.86,0],[.9,.1],[.8,.16],[0,.17]],0x8a6a4a,22);
  const spots=[[0,-.1,1.35,.5,1.2],[-.45,.12,1.05,-.5,1],[.46,.1,1.1,1.1,1],[-.22,.5,.75,.1,.85],[.26,.52,.8,.8,.85],[-.55,-.34,1.25,-1.1,1],[.5,-.42,1.3,1.5,1.05]],many=[0,1,3,5,7][n];
  for(const [x,z,h,t,s] of spots.slice(0,many))k.at(0,.08,0,()=>sunflower(k,x,z,h*(n>3?1.15:1),t,s));
  // Seedlings wait where no flower stands yet.
  for(const [i,[x,z]] of spots.entries())if(i>=many)for(const a of [0,2.6])k.leaf(x,.1,z,.17,.09,a+i,.75,0x86c25a,.4);
  if(n>1)ring(18,.95,(x,z,a,i)=>{if(i%18<15){k.at(x,0,z,{ry:a},()=>{k.box(0,0,0,.09,.34,.03,0xfbf8f1,.01);k.slab(0,.37,-.015,[[-.5,-.5],[.5,-.5],[0,.5]],.09,.08,.03,0xfbf8f1)})}},.6);
  if(n>2)k.at(1,.02,.55,{ry:-.7},()=>{k.cyl(0,0,0,.14,.24,[0x5fb3d9,'gloss']);k.tube([[.12,.08,0],[.27,.2,0],[.34,.31,0]],.024,[0x5fb3d9,'gloss'],{steps:6});k.cyl(.36,.3,0,.055,.03,[0x4a9ac2,'gloss']);k.hoop(-.13,.14,0,.09,.016,[0x4a9ac2,'gloss'])});
  if(n>3){k.at(-.95,0,.55,{ry:.6},()=>{k.rod(0,0,0,0,.95,0,.03,[bark,'wood']);k.slab(0,.98,-.02,'star',.46,.46,.05,[0xffd45e,'glow']);k.box(0,.55,.02,.5,.18,.04,[0xc08d58,'wood'],.012)});ring(10,.82,(x,z,a,i)=>k.bloom(x,.16,z,.085,[0xffffff,0xff9ec0,0xffb45e][i%3],0xffd45e,6),.3)}
 },
 thu(k,n){
  const leaves=[0xe0662a,0xf0a030,0xc8452a,0xf2c14a];
  k.ball(0,-.03,0,.5+.04*n,.3,.48+.04*n,0xcf6a2a,16);
  for(let i=0;i<34+n*8;i++){const a=i*2.4,r=.07+.021*i*(.9+.05*n),y=Math.max(.02,.3*Math.sqrt(Math.max(0,1-(r/.52)**2)));k.leaf(Math.sin(a)*r,y,Math.cos(a)*r,.17,.13,a*1.7,.35,leaves[i%4],.6)}
  if(n>0)pumpkin(k,.62,.48,1,0xf2933c,true);
  if(n>1){k.at(-.62,0,-.18,{ry:.5},()=>{k.box(0,0,0,.72,.42,.46,0xe5bd62,.05);for(const x of [-.2,.2])k.box(x,-.005,0,.035,.432,.472,0xb8863c,.01);for(let i=0;i<14;i++)k.rod(-.34+.05*i,.42,(i%3-1)*.14,-.3+.05*i,.5,(i%3-1)*.16+.03,.008,0xf2d58a)});pumpkin(k,-.55,.5,.66,0xf7b04a);pumpkin(k,.95,.1,.55,0xe8782c)}
  if(n>2){k.rod(.1,0,-.62,.1,2.05,-.62,.045,[bark,'wood']);k.tube([[.1,2,-.62],[-.2,2.12,-.5],[-.5,1.98,-.32]],.03,[bark,'wood'],{steps:8});k.rod(-.5,1.98,-.32,-.5,1.72,-.32,.008,gold);star(k,-.5,1.34,-.32,.36,.4)}
  if(n>3){k.tube([[.1,2,-.62],[.45,2.1,-.45],[.78,1.94,-.2]],.03,[bark,'wood'],{steps:8});lantern(k,.78,1.55,-.2,.2);lantern(k,.4,1.62,-.45,.15,0xf08a3c);k.at(-.62,.42,-.16,{ry:.5},()=>{k.cyl(0,0,0,.17,.03,[0xfbf8f1,'gloss']);for(const [x,z] of [[-.07,.02],[.07,.03],[0,-.07]])k.cyl(x,.03,z,.065,.05,[0xc9812f,'satin'],{s:12,b:.016});});k.at(.28,.02,.78,{ry:-.3},()=>{k.cyl(0,0,0,.05,.12,[0xfff4d8,'soft']);k.ball(0,.16,0,.018,.035,.018,[0xffc24a,'glow'],7)})}
 },
 dong(k,n){
  const W=0xf6faff,K=0x3a3540;
  k.crown(0,-.02,0,[[0,0,0,.46],[.42,-.03,.12,.28],[-.42,-.03,.06,.3],[.06,-.03,.42,.26],[-.1,-.03,-.4,.28]],W,13);
  if(n>0)k.ball(0,.42,0,.5,.45,.48,W,22);
  if(n>1){k.ball(0,1.02,0,.36,.33,.35,W,20);for(const y of [.86,1.02,1.18])k.ball(0,y,.35*Math.sqrt(1-((y-1.02)/.33)**2)+.004,.03,.03,.018,K,8);for(const s of [-1,1])k.tube([[s*.3,1.08,0],[s*.52,1.28,.06],[s*.6,1.42,.04]],.022,bark,{steps:5,end:.01})}
  if(n>2){k.ball(0,1.47,.01,.26,.25,.25,W,18);k.at(0,1.46,.25,{rx:Math.PI/2},()=>k.lathe(0,0,0,[[.036,0],[0,.22]],0xf08a3c,10));for(const s of [-1,1]){k.ball(s*.095,1.54,.222,.028,.032,.016,K,8);k.ball(s*.15,1.43,.2,.04,.026,.016,0xf9b9c4,8)}k.tube([[-.075,1.385,.228],[0,1.355,.24],[.075,1.385,.228]],.009,K,{steps:6})}
  if(n>3){
   k.hoop(0,1.27,0,.24,.062,[red,'cloth'],{lie:true});k.at(.15,1.02,.29,{rz:-.12,rx:.1},()=>k.pad(0,-.08,0,.14,.34,.06,[red,'cloth'],.3,10));
   k.lathe(0,1.63,0,[[.27,0],[.29,.05],[.26,.1],[.22,.12]],[0xfbf8f1,'cloth'],20);k.turned(0,1.7,0,[[.24,0],[.22,.14],[.13,.3],[.03,.4],[0,.41]],[red,'cloth'],18);k.ball(0,2.13,0,.07,.07,.07,[0xfbf8f1,'cloth'],10);
   for(const [x,z,s,c,r] of [[.72,.42,.3,0x4f9fd8,.4],[-.7,.46,.26,0x5fb36a,-.3],[.5,.74,.2,0xf2b84a,.9]])k.at(x,0,z,{ry:r},()=>{k.box(0,0,0,s,s*.86,s,[c,'satin'],.02);k.box(0,-.003,0,s*.18,s*.87+.006,s+.012,[0xfff4d8,'satin'],.006);k.box(0,-.003,0,s+.012,s*.87+.006,s*.18,[0xfff4d8,'satin'],.006);for(const q of [-1,1])k.ball(q*s*.14,s*.92,0,s*.15,s*.08,s*.08,[0xfff4d8,'satin'],8)});
   ring(12,.98,(x,z,a,i)=>{k.ball(x,.05,z,.045,.055,.045,[[0xff6b6b,0xffd45e,0x6fd0ff,0x8ee07a][i%4],'glow'],8)},.2)
  }
 }
};
// One thing to find, about as large as a hand held out, with its middle at 0.
const things={
 xuan(k){for(const [x,y,z,s] of [[0,0,0,1],[.13,-.09,.05,.6]])k.at(x,y,z,{rx:1.1,s},()=>{ring(5,.115,(a,b,c)=>k.at(a,0,b,{ry:c},()=>k.ball(0,0,0,.085,.026,.1,[0xff9dbf,'soft'],9)));ring(5,.05,(a,b,c)=>k.ball(a,.03,b,.022,.02,.022,[0xffe08a,'glow'],6),.6);k.ball(0,.02,0,.04,.025,.04,[0xfff0a8,'glow'],8)})},
 ha(k){k.ball(0,0,0,.12,.13,.12,[0xffd23e,'glow'],14);ring(8,.2,(x,y,a,i)=>k.ball(x,y,0,i%2?.022:.034,i%2?.022:.034,.02,[0xffb02e,'glow'],7))},
 thu(k){const p=[[0,1],[.18,.55],[.5,.68],[.42,.3],[.9,.28],[.62,-.02],[.72,-.3],[.2,-.22],[0,-.34],[-.2,-.22],[-.72,-.3],[-.62,-.02],[-.9,.28],[-.42,.3],[-.5,.68],[-.18,.55]];k.at(0,0,0,{rz:-.25},()=>{k.slab(0,0,-.02,p,.21,.21,.04,[0xf0702a,'soft'],.008);k.rod(0,-.06,0,0,-.24,0,.011,[0xf2b84a,'soft']);for(const [x,y] of [[0,.17],[.13,.05],[-.13,.05]])k.rod(0,-.05,.022,x,y,.022,.006,[0xffd98a,'glow'])})},
 dong(k){k.ball(0,0,0,.13,.13,.13,[0xf6faff,'soft'],14);k.at(0,0,.12,()=>{for(let i=0;i<3;i++)k.at(0,0,0,{rz:i*Math.PI/3},()=>{k.box(0,-.09,0,.018,.18,.014,[0x9fd6ff,'glow'],.004);for(const s of [-1,1])k.at(0,s*.06,0,{rz:s*.8},()=>k.box(0,0,0,.012,.045,.012,[0x9fd6ff,'glow'],.003))})})}
};
const made=new Map(),build=(key,quality,fn)=>{key+=quality;if(!made.has(key)){const k=kit(11,quality<1?quality:grade(false,1.5));fn(k);made.set(key,k.finish(false))}return made.get(key)};
export const cornerShape=(season,stage,quality=1)=>build(season+stage,quality,k=>builds[season](k,stage));
export const thingShape=(season,quality=1)=>build('+'+season,quality,things[season]);
export function forgetSeasons(){for(const g of made.values())for(const q of ['solid','glass'])g[q]?.dispose();made.clear()}
// The round tip of the island with nothing built on it, or null. The one at the
// front comes first.
export function cornerSpot(home,level){
 const lot=lotOf(level),x=lot.w/2-.15,z=lot.d/2-.15,at=home.floors[0];
 const free=([a,b])=>!home.items.some(it=>{const q=items[it.id];return !it.f&&kindAt(it)!=='w'&&q.kind!=='c'&&Math.hypot(it.x-a,it.z-b)<1.05+Math.hypot(q.w,q.d)*it.s/220})&&![...at.walls.values()].some(w=>Math.hypot(w.x+(w.d?0:.5)-a,w.z+(w.d?.5:0)-b)<1.6)&&!at.tiles.has((Math.floor(a-Math.sign(a))+40)*100+Math.floor(b-Math.sign(b))+40);
 return [[x,z],[-x,z],[x,-z],[-x,-z]].find(free)||null
}
// Lanterns light the ground of a corner that has grown far enough, and the top of
// its tree, which reaches the height of the second floor.
export const cornerLamp=(home,level,season,stage)=>{const at=season&&stage>2&&cornerSpot(home,level);return at?home.floors.map((_,f)=>({n:-1-f,id:'gardenlamp',f,x:at[0],y:0,z:at[1],r:0,s:130})):[]};
export function cornerMesh(home,level,season,stage,{paint,low}){
 const at=season&&builds[season]&&cornerSpot(home,level);if(!at)return null;
 const g=cornerShape(season,stage,low?.6:1),b=bodyOf(g,key=>key==='glass'?paint.glass:paint.solid,{plain:true});
 b.position.set(at[0],-.02,at[1]);b.rotation.y=.62;b.traverse(q=>{q.userData.shared=true;q.raycast=()=>{}});return b
}
// The things of today in this yard. `gone(i)` says which were found already.
// `reach` gives the closest place that can be walked to, or null. One thing is
// laid with each picture, because looking for the way takes a moment.
export function yardThings({world,paint,low,cpu}){
 let list=[],bursts=[],plan=null;
 const halo=cpu?null:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#ffffffdd');q.addColorStop(.3,'#ffffff66');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const tint={xuan:0xff9dc4,ha:0xffd04a,thu:0xffa04a,dong:0x9fdcff};
 const rnd=s=>{let h=Math.imul(s^0x5bf03635,0x9e3779b1);h=Math.imul(h^h>>>15,0x85ebca6b);return ((h^h>>>13)>>>0)/4294967296};
 function clear(){for(const o of [...list.map(t=>t.o),...bursts.map(q=>q.o)]){o.removeFromParent();o.traverse(q=>{if(q.isSprite)q.material.dispose()})}list=[];bursts=[];plan=null}
 return {
  clear,get list(){return list},
  // Pieces that move, for the renderer that keeps the rest.
  moving:()=>[...list.map(t=>t.o),...bursts.map(q=>q.o)],
  lay(o){clear();if(things[o.season])plan=this.each(o)},
  *each({home,level,rooms,season,day,gone,reach}){
   const lot=lotOf(level),seed=[...day].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,7),shape=thingShape(season,low?.6:1),used=[];
   // Its light is as wide as a chair and would come through a wall right next to it.
   const beside=({x,z})=>[[.75,0],[-.75,0],[0,.75],[0,-.75]].some(([a,b])=>rooms?.at(x+a,z+b)?.inside);
   for(let i=0;i<finds.most;i++){
    let at=null;
    for(let n=0;n<60&&!at;n++){
     const x=(rnd(seed+i*977+n*31)-.5)*(lot.w-2.4),z=(rnd(seed+i*577+n*53+7)-.5)*(lot.d-2.4);if(rooms?.at(x,z)?.inside)continue;
     if(used.some(u=>Math.hypot(u.x-x,u.z-z)<(n<40?3:1)))continue;const p=reach(x,z);if(p&&!rooms?.at(p.x,p.z)?.inside&&(n>=40||!beside(p)))at=p;
     // Every try looks for a way through the whole yard: one a frame, or a slow phone stands still.
     else yield
    }
    if(!at)continue;used.push(at);if(gone(i))continue;
    const o=new T.Group(),body=bodyOf(shape,key=>key==='glass'?paint.glass:paint.solid,{plain:true});o.add(body);
    if(halo){const s=new T.Sprite(new T.SpriteMaterial({map:halo,color:tint[season],transparent:true,opacity:.75,depthWrite:false,fog:false,toneMapped:false,blending:T.AdditiveBlending}));s.scale.setScalar(1.35);s.raycast=()=>{};o.add(s)}
    o.traverse(q=>{q.raycast=()=>{};q.castShadow=false;q.userData.shared=true});o.position.set(at.x,.62,at.z);world.add(o);list.push({i,x:at.x,z:at.z,o,body});yield
   }
  },
  // The thing within reach of somebody, and the closest of all.
  touched(x,z,far=.8){return list.find(t=>Math.hypot(t.x-x,t.z-z)<far)},
  nearest(x,z){return [...list].sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]||null},
  take(i){const t=list.find(q=>q.i===i);if(!t)return;list=list.filter(q=>q!==t);bursts.push({o:t.o,body:t.body,u:0,y:t.o.position.y})},
  // Still is for players who asked for less motion.
  get busy(){return !!plan||bursts.length>0},
  tick(t,dt,still){
   if(plan?.next().done)plan=null;
   for(const [n,q] of list.entries()){q.o.position.y=.62+(still?0:Math.sin(t*2.2+n*1.7)*.09);q.body.rotation.y=still?.6:t*1.1+n;const s=q.o.children[1];if(s)s.material.opacity=.6+(still?0:.2*Math.sin(t*3+n))}
   for(const q of bursts){q.u+=dt/.55;const u=Math.min(1,q.u);q.o.position.y=q.y+u*1.5;q.o.scale.setScalar(Math.max(.001,1+.5*Math.sin(u*Math.PI)-u));q.body.rotation.y+=dt*14}
   for(const q of bursts.filter(q=>q.u>=1)){q.o.removeFromParent();q.o.traverse(s=>{if(s.isSprite)s.material.dispose()})}bursts=bursts.filter(q=>q.u<1)
  },
  end(){clear();halo?.dispose();forgetSeasons()}
 }
}
