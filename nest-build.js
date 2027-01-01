import {finish} from './steps.js?v=479ec333a6a6';
import * as T from './three.module.min.js?v=479ec333a6a6';
import {kit,shade} from './nest-kit.js?v=479ec333a6a6';
import {grade} from './nest-fine.js?v=479ec333a6a6';
import {mould,blaze,scallop} from './nest-tower-parts.js?v=479ec333a6a6';
import {isStair,walls,roofs,roofColors,openings,grounds,items} from './nest-data.js?v=479ec333a6a6';
import {storey,wallHigh,thick,cell,edge,between,roomsOf,holesOf,lotOf,isDoor,groundAt,kindAt,roofCells,lidded,covers,stairStep} from './nest-rules.js?v=479ec333a6a6';
import {skinMaterial,seeThrough,tallPaper,texture} from './nest-skins.js?v=479ec333a6a6';
import {seamless} from './nest-basins.js?v=479ec333a6a6';
import {hasSkyline,isPalace,manorEmber,manorShine,manorTiles,skyline} from './nest-towers.js?v=479ec333a6a6';
import {bodyOf} from './nest-motion.js?v=479ec333a6a6';
import {dress} from './nest-paint.js?v=479ec333a6a6';
import {growRim,taken} from './nest-rim.js?v=479ec333a6a6';
import {growTerraces} from './nest-terraces.js?v=479ec333a6a6';
import {frontsOf,gapOf} from './nest-fronts.js?v=479ec333a6a6';
import {themeOf} from './nest-ways.js?v=479ec333a6a6';
import {dressRoof,dressWalls} from './nest-eaves.js?v=479ec333a6a6';
// Turns a plan into walls, floors, a roof and the island below it.
// The top of a wall that is cut low is darker than snow and white tiles behind it.
const cutTop=0xd3bfa3,half=thick/2,trim=0xfbf8f1,tau=Math.PI*2,lowHigh=.3;
// Flat pieces that carry a picture: corners go around the way the front is seen.
class Sheet{
 pos=[];nor=[];uv=[];idx=[];
 quad(a,b,c,d,n,uv){const k=this.pos.length/3;this.pos.push(...a,...b,...c,...d);for(let i=0;i<4;i++)this.nor.push(...n);this.uv.push(...uv);this.idx.push(k,k+1,k+2,k,k+2,k+3)}
 mesh(material){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setIndex(this.idx);
  const m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=true;return m
 }
}
const sheets=()=>{const map=new Map();return {of:key=>{if(!map.has(key))map.set(key,new Sheet());return map.get(key)},each:fn=>map.forEach((s,key)=>s.idx.length&&fn(key,s))}};
export function freeGroup(g){g.traverse(o=>{if(o.isMesh&&!o.userData.shared)o.geometry.dispose()});g.removeFromParent()}

// ---- Doors and windows -----------------------------------------------------
const arc=(cx,cy,r,from,to,n=12)=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r]});
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const doorway=[[.93,0],[.93,2.15],[.07,2.15],[.07,0]],vault=[[.93,0],...arc(.5,1.72,.43,0,Math.PI),[.07,0]];
const outlines={door:doorway,glassdoor:doorway,arch:vault,archdoor:vault,redgate:doorway,moongate:[[.8,0],[.8,.99],...arc(.5,1.42,.44,-.72,Math.PI+.72,20),[.2,.99],[.2,0]],window:rect(.12,.92,.88,2.12),shutter:rect(.24,.92,.76,2.12),wide:rect(.03,.62,.97,2.22),round:arc(.5,1.55,.38,0,tau*23/24,23),archwin:[[.16,.72],[.84,.72],...arc(.5,1.76,.34,0,Math.PI)],
 stained:[[.12,.5],[.88,.5],...arc(.5,1.82,.38,0,Math.PI,16)],porthole:arc(.5,1.5,.36,0,tau*23/24,23),
 heartwin:Array.from({length:30},(_,i)=>{const t=-i/30*tau;return [.5+.42*Math.sin(t)**3,1.5+(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.0255]})};
const opened=form=>['arch','door','archdoor','glassdoor','moongate','redgate'].includes(form),bare=form=>form==='arch'||form==='moongate';
const cuts=new Map();
// The face of a wall that is one metre long, with its opening cut out.
function face(form,from,to,high){
 const key=[form,from,to,high].join();if(cuts.has(key))return cuts.get(key);
 const hole=form?outlines[form]:null;let ring=rect(from,0,to,high).map(p=>new T.Vector2(...p)),holes=[];
 if(hole&&high>1){
  if(opened(form))ring=[[from,0],...[...hole].reverse(),[to,0],[to,high],[from,high]].map(p=>new T.Vector2(...p));
  else holes=[hole.map(p=>new T.Vector2(...p)).reverse()]
 }else if(opened(form)){
  const out={points:[...rect(from,0,.07,high),...rect(.93,0,to,high)],idx:[0,1,2,0,2,3,4,5,6,4,6,7]};cuts.set(key,out);return out
 }
 const idx=T.ShapeUtils.triangulateShape(ring,holes).flat(),points=[...ring,...holes.flat()].map(p=>[p.x,p.y]);
 // Every triangle faces the same way, whatever the cutter returned.
 for(let i=0;i<idx.length;i+=3){const [a,b,c]=[points[idx[i]],points[idx[i+1]],points[idx[i+2]]];if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}}
 const out={points,idx};cuts.set(key,out);return out
}
const pane=[0xcdeaf5,'glass'],brass=[0xf0b94a,'metal'];
// A flat piece that is seen from both sides of the wall.
const both=(k,points,c,z=.012)=>{k.poly(points,z,c);k.at(1,0,0,{ry:Math.PI},()=>k.poly(points.map(([x,y])=>[1-x,y]).reverse(),z,c))};
// Coloured glass: a rose of petals in the arch, a lattice of lozenges below.
function stained(k){
 const inks=[0xe2536b,0xf2a93b,0x3f8fd0,0x3fae86,0x8a63c9],glass=i=>[inks[(i%5+5)%5],'soft'],lead=[0x3b3440,'metal'],cx=.5,cy=1.82,bar=(x1,y1,x2,y2)=>{for(const z of [-.018,.018])k.rod(x1,y1,z,x2,y2,z,.009,lead,{s:5})};
 for(let i=0;i<7;i++){const a=i/7*Math.PI,b=(i+1)/7*Math.PI,at=(t,r)=>[cx+Math.cos(t)*r,cy+Math.sin(t)*r];both(k,[at(a,.13),at(a,.37),at((a+b)/2,.375),at(b,.37),at(b,.13)],glass(i));bar(...at(a,.12),...at(a,.37))}
 both(k,[[cx+.13,cy],...arc(cx,cy,.13,.3,Math.PI,8)],[0xffe08a,'soft']);k.ribbon(arc(cx,cy,.13,0,Math.PI,10),.01,.01,.05,lead);
 const X=.13,Y=.52,w=.74/3,h=(1.8-Y)/4;
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=X+i*w,y=Y+j*h,m=[[x+w/2,y],[x+w,y+h/2],[x+w/2,y+h],[x,y+h/2]];both(k,m,glass(i*2+j));for(const [p,q,r] of [[[x,y],m[0],m[3]],[[x+w,y],m[1],m[0]],[[x+w,y+h],m[2],m[1]],[[x,y+h],m[3],m[2]]])both(k,[p,q,r],glass(i+j*3+1));for(let t=0;t<4;t++)bar(...m[t],...m[(t+1)%4])}
 bar(.12,cy,.88,cy)
}
// What a grand door carries over its arch, and the columns at its sides.
function crests(k,crest,rim){
 const stone={sun:[0xfbf3e4,'satin'],gem:[0xc9e6ff,'gem'],moon:[0x2b2a6b,'gloss'],shell:[0xf4ecff,'pearl'],flame:[0xc23224,'gloss']}[crest];
 for(const z of [-1,1])k.at(.5,0,z*(half+.07),{ry:z<0?Math.PI:0},()=>{
  for(const s of [-1,1]){k.box(s*.47,0,0,.17,.16,.17,stone,.02);k.cyl(s*.47,.15,0,.058,1.72,stone,{s:crest==='gem'?6:12});for(const y of [.15,1.8])k.cyl(s*.47,y,0,.078,.06,rim,{s:12});k.box(s*.47,1.88,0,.18,.08,.17,rim,.012)}
  k.box(0,2.24,0,1.12,.09,.15,rim,.014);
  if(crest==='sun'){k.slab(0,2.33,-.04,[[-.54,0],[.54,0],[0,.26]],1,1,.08,stone,.01);k.dot(0,2.42,.052,.07,rim,14);for(let i=0;i<8;i++)k.at(0,2.42,.05,{rz:i/8*tau},()=>k.poly([[-.02,.075],[.02,.075],[0,.13]],0,rim))}
  if(crest==='gem')for(const [x,h,r] of [[0,.4,.075],[-.17,.27,.06],[.17,.27,.06],[-.33,.17,.05],[.33,.17,.05]])k.lathe(x,2.31,0,[[r*.8,0],[r,h*.25],[r*.8,h*.7],[0,h]],[x?0xf3d2ff:0xd8efff,'gem'],6);
  if(crest==='shell'){scallop(k,0,2.31,-.03,.36,{rx:-.12},[[0xffd9ea,'pearl'],stone],{n:7,rows:3,hollow:.2});k.ball(0,2.39,.07,.07,.07,.07,[0xfff0fa,'glow'],12);for(const s of [-1,1])scallop(k,s*.4,2.31,-.02,.19,{rz:-s*.25},[[0xc9f7f2,'pearl'],stone],{n:5,rows:2,hollow:.2})}
  if(crest==='flame'){k.slab(0,2.33,-.05,[[-.62,.1],[-.5,.02],[.5,.02],[.62,.1],[.4,.13],[.22,.24],[-.22,.24],[-.4,.13]],1,1,.12,stone,.01);k.at(0,2.5,.03,{s:.3},()=>{for(const [x,r,h] of [[0,0,1],[-.42,.55,.75],[.42,-.55,.75],[-.8,.95,.5],[.8,-.95,.5]])blaze(k,x,0,0,h,{rz:r})});k.ball(0,2.47,.06,.075,.075,.075,[0xffd27a,'glow'],12)}
  if(crest==='moon'){k.at(0,2.44,-.02,{rz:-.7},()=>k.slab(0,0,0,'moon',.28,.28,.05,[0xfff0b8,'glow'],.006));for(const s of [-1,1]){k.slab(s*.26,2.4,-.01,'star',.15,.15,.04,rim,.005);k.slab(s*.43,2.37,-.01,'star',.09,.09,.03,[0xfff0b8,'glow'],.004)}}
 })
}
function frame(k,o,high){
 const {form,color,look='wood',crest,lit,bright}=openings[o],line=outlines[form],wood=[color,look],d=thick+.07;
 if(high<1){if(opened(form))for(const u of [.07,.93])k.box(u,0,0,.07,high,d,wood,.012);return}
 k.ribbon(line,.05,.035,d,wood,!opened(form)&&form!=='arch');
 if(form==='window'||form==='shutter'||form==='wide'||form==='archwin'){
  const [a,b]=line[0],c=line[1][0],top=Math.max(...line.map(p=>p[1]));
  k.box((a+c)/2,b,0,c-a,.05,d+.05,wood,.012);k.box(.5,b,0,.035,top-b,.05,wood,.008);k.box((a+c)/2,b+(top-b)*.56,0,c-a,.035,.05,wood,.008);
  k.box((a+c)/2,b-.05,0,c-a+.14,.05,d+.14,wood,.014)
 }
 if(form==='stained'){stained(k);k.box(.5,.46,0,.9,.06,d+.12,wood,.014)}
 if(form==='porthole'){
  k.ribbon(line,.025,.075,d+.05,brass,true);k.ribbon(arc(.5,1.5,.27,0,tau*23/24,23),.02,.012,.05,brass,true);
  for(let i=0;i<8;i++){const a=(i+.5)/8*tau;for(const z of [-1,1])k.ball(.5+Math.cos(a)*.4,1.5+Math.sin(a)*.4,z*(d/2+.026),.026,.026,.018,[0xb5782c,'metal'],8)}
  both(k,line,[0x8fdcf2,'glass'],.006)
 }
 if(form==='heartwin'){k.ribbon(line,.03,.05,d+.03,[color,'gloss'],true);both(k,line,[0xffc2d6,'glass'],.006);k.box(.5,1.12,0,.03,.76,.045,[color,'gloss'],.008);k.box(.5,1.6,0,.76,.03,.045,[color,'gloss'],.008)}
 if(form==='moongate'){
  k.ribbon(line,.012,.022,d+.05,brass);for(const s of [-1,1])k.box(.5+s*.375,0,0,.2,.2,d+.12,0xcfc8ba,.016);
  for(const z of [-1,1]){for(let i=0;i<12;i++){const a=-.6+i/11*(Math.PI+1.2);k.ball(.5+Math.cos(a)*.475,1.42+Math.sin(a)*.475,z*(d/2+.004),.022,.022,.016,brass,7)}k.box(.5,1.93,z*(half+.03),.34,.16,.03,[0x5c1f1a,'gloss'],.01);k.box(.5,1.955,z*(half+.048),.27,.11,.012,brass,.004)}
 }
 if(form==='redgate')for(const z of [-1,1]){
  k.box(.5,2.18,z*(half+.05),1.02,.2,.1,[color,'gloss'],.012);k.box(.5,2.4,z*(half+.09),1.1,.07,.22,[0x2f6f5c,'gloss'],.012);k.box(.5,2.21,z*(half+.104),.42,.15,.014,brass,.004);k.box(.5,2.225,z*(half+.112),.38,.12,.014,[0x26406e,'gloss'],.004);
  for(const s of [-1,1]){k.cyl(.5+s*.47,0,z*(half+.05),.05,2.2,[color,'gloss'],{s:10});k.cyl(.5+s*.47,0,z*(half+.05),.07,.09,0xb9b4a8,{s:10});k.box(.5+s*.32,2.24,z*(half+.106),.12,.09,.012,brass,.004)}
 }
 if(form==='round'){k.box(.5,1.17,0,.035,.76,.05,wood,.008);k.box(.5,1.533,0,.76,.035,.05,wood,.008)}
 if(!opened(form)&&!['stained','porthole','heartwin'].includes(form))k.at(0,0,0,()=>k.poly(line,0,lit?[lit,bright?'glow':'soft']:pane));
 if(crest)crests(k,crest,wood);
 if(form==='shutter')for(const s of [-1,1])for(const z of [-1,1])k.at(.5+s*.39,.92,z*(half+.025),()=>{k.box(0,0,0,.2,1.2,.035,wood,.01);for(let i=0;i<8;i++)k.box(0,.08+i*.135,z*.018,.15,.09,.014,[shade(color,-.14),'wood'],.004)})
}
// Leaves hang on their left side, so that they can swing open for a visitor.
const leaves=new Map();
function doorLeaf(o){
 if(leaves.has(o))return leaves.get(o);
 const {form,color,look='wood',leaf}=openings[o],k=kit(5);
 if(bare(form))return null;
 const [tone,feel]=leaf||[color,look],c=[tone,feel],dark=[shade(tone,-.16),feel],light=[shade(tone,.14),feel];
 if(form==='glassdoor'){
  for(const x of [.035,.725])k.box(x,.02,0,.07,2.05,.045,c,.01);for(const [y,h] of [[.02,.2],[1.98,.09],[.95,.06]])k.box(.38,y,0,.72,h,.045,c,.01);k.box(.38,.2,0,.68,1.8,.012,pane,.002)
 }else if(form==='redgate'){
  const red=[color,'gloss'],edge=[shade(color,-.3),'gloss'];k.box(.38,.02,0,.76,2.1,.05,red,.01);k.box(.38,.02,0,.012,2.1,.056,edge,.001);
  for(const z of [-1,1]){for(let i=0;i<6;i++)for(let j=0;j<7;j++)if(j!==3||i!==2&&i!==3)k.ball(.07+i*.124,.2+j*.28,z*.027,.026,.026,.02,brass,7);for(const s of [-1,1]){k.ball(.38+s*.07,1.06,z*.03,.045,.045,.022,brass,10);k.hoop(.38+s*.07,1.0,z*.05,.042,.008,brass,{s:14})}}
 }else if(form==='archdoor'){
  k.at(.38,0,-.022,()=>k.slab(0,0,0,[[-.375,.02],[.375,.02],...arc(0,1.7,.375,0,Math.PI)],1,1,.044,c,.008));
  for(const z of [-1,1]){for(let i=-1;i<2;i++)k.box(.38+i*.2,.15,z*.022,.012,1.5,.006,dark,.001);k.at(.38,1.5,z*.026,()=>k.dot(0,0,0,.14,z>0?pane:pane,20))}
 }else{
  k.box(.38,.02,0,.76,2.06,.045,c,.01);
  for(const z of [-1,1])for(const [y,h] of [[.18,.7],[1.02,.36],[1.5,.44]])for(const x of [.21,.55]){k.box(x,y,z*.02,.26,h,.016,dark,.006);k.box(x,y+.03,z*.024,.2,h-.06,.014,light,.008)}
 }
 for(const z of [-1,1]){k.ball(.68,1.02,z*.055,.028,.028,.028,brass,9);k.rod(.68,1.02,z*.02,.68,1.02,z*.05,.01,brass)}
 const made=k.finish(false);leaves.set(o,made);return made
}

// Hand the finished shapes and the tiled skins of one part over to the scene.
const solidOnly=key=>key==='solid';
// What lies flat under everything else is painted last. Most of it is covered by then,
// and what is covered costs nothing: floors after the furniture, the lawn after both.
const under=(out,order)=>{for(const m of out.children)if(m.isMesh&&!m.material.transparent)m.renderOrder=order;return out};
function addShapes(out,k,paint,casts=()=>true){
 const made=k.finish(false);
 for(const key of ['solid','glass'])if(made[key]){const m=new T.Mesh(made[key],paint[key]);m.castShadow=casts(key);m.receiveShadow=true;out.add(m)}
 return made
}
function addMeshes(out,all,k,{low,paint,casts}){
 all.each((key,s)=>{const m=s.mesh(skinMaterial(key,low));if(key[0]==='w'&&seeThrough(key))m.castShadow=false;out.add(m)});
 return addShapes(out,k,paint,casts)
}

// ---- Walls -----------------------------------------------------------------
// On which side of every wall the camera stands: 1, -1, or 0 when it looks along
// the wall. Each line of walls answers for itself, because a camera in front of a
// house has one room on its left and the next on its right. A line keeps its
// answer a little longer, so that no wall flickers while the view moves.
export function wallSides(walls){
 const lines=new Map(),name=w=>w.d*1000+(w.d?w.x:w.z);
 for(const w of walls.values())lines.set(name(w),{d:w.d,at:w.d?w.x:w.z,s:0});
 // cam: {x,z,far: how far it is from what it looks at}
 return cam=>{
  for(const q of lines.values()){const by=((q.d?cam.x:cam.z)-q.at)/Math.max(6,cam.far);q.s=Math.abs(by)<(q.s?.03:.07)?0:Math.sign(by)}
  const now=new Map([...lines].map(([k,q])=>[k,q.s]));
  return {key:[...now.values()].join(''),side:w=>now.get(name(w))||0}
 }
}
// Which walls stand at full height. `side(w)` tells where the camera is, see above.
// Walls between it and a room are cut, and so are those of the room `here`.
export function tallRule(area,walls,side,here=null){
 if(walls!=='cut')return ()=>walls==='full';
 return w=>{
  const s=side(w);if(!s)return true;
  const b=area.where.get(cell(w.x,w.z)),a=area.where.get(w.d?cell(w.x-1,w.z):cell(w.x,w.z-1)),near=s>0?b:a,far=s>0?a:b;
  return !far?.inside||here?.inside&&near===here&&far!==here
 }
}
// `tall(w)` says the same for one view.
// A different roof may change the porch without changing a single door.
// Keep the decorative meshes separate so a preview leaves hinges and wall skins alone.
const facades=new WeakMap();
export function refreshFacade(out,home,f,rooms,{tall,paint,low,level}){
 const style=themeOf(home)+'/'+roofs[home.roof[0]].look,old=facades.get(out);
 if(old?.style===style)return;
 const group=new T.Group(),k=kit(f+3),inside=(x,z)=>!!rooms.where.get(cell(x,z))?.inside;
 dressWalls({k,home,f,level,inside,tall,low});
 addShapes(group,k,paint,solidOnly);
 if(old)freeGroup(old.group);
 out.add(group);facades.set(out,{style,group})
}
export function buildWalls(home,f,rooms,{tall,paint,low,level=1}){
 const out=new T.Group(),at=home.floors[f].walls,tiles=home.floors[f].tiles,all=sheets(),k=kit(f+3),doors=[];
 const inside=(x,z)=>!!rooms.where.get(cell(x,z))?.inside,y0=f*storey;
 const joined=(x,z)=>[at.get(edge(x,z,0)),at.get(edge(x-1,z,0)),at.get(edge(x,z,1)),at.get(edge(x,z-1,1))];
 out.position.y=y0;
 for(const w of at.values()){
  const {x,z,d,o}=w,form=openings[o]?.form,up=tall(w),high=up?wallHigh:lowHigh;
  const ends=[joined(x,z),joined(d?x:x+1,d?z+1:z)],along=ends.map((q,i)=>q[d*2+(i?0:1)]),cross=ends.map(q=>[q[d?0:2],q[d?1:3]].filter(Boolean));
  const from=!along[0]&&cross[0].length?-half:0,to=1+(!along[1]&&cross[1].length?half:0);
  // Place one metre of wall: u along it, y up, s towards side b.
  const spot=(u,y,s)=>d?[x+s,y,z+u]:[x+u,y,z+s];
  for(const s of [-1,1]){
   const key='w'+(s<0?w.a:w.b),q=face(form,from,to,high),sheet=all.of(key),base=sheet.pos.length/3,n=d?[s,0,0]:[0,0,s],tallOne=tallPaper(key),run=d?z:x;
   for(const [u,y] of q.points){sheet.pos.push(...spot(u,y,s*half));sheet.nor.push(...n);sheet.uv.push((run+u)*(d?-s:s)/2,tallOne?y/wallHigh:y/2)}
   const flip=(s>0)===!!d;
   for(let i=0;i<q.idx.length;i+=3)sheet.idx.push(base+q.idx[i],base+q.idx[i+(flip?2:1)],base+q.idx[i+(flip?1:2)])
  }
  // An open end, or a tall wall beside a cut one, shows its section.
  for(const i of [0,1]){
   const near=[along[i],...cross[i]].filter(Boolean);
   if(near.some(q=>q===along[i]?tall(q)||!up:up&&tall(q)||!up))continue;
   const u=i?to:from,s=i?1:-1,a=spot(u,0,s*half*(d?1:-1)),b=spot(u,0,-s*half*(d?1:-1)),n=d?[0,0,s]:[s,0,0];
   all.of('w1').quad(a,b,[b[0],high,b[2]],[a[0],high,a[2]],n,[0,0,.06,0,.06,high/2,0,high/2])
  }
  const mid=(from+to)/2,len=to-from,ry=d?-Math.PI/2:0,cap=walls[w.b].cap||walls[w.a].cap,clear=seeThrough('w'+w.a);
  k.at(x,0,z,{ry},()=>{
   if(!(form&&opened(form)&&!up))k.box(mid,high-.012,0,len,.035,thick+.012,cap||(up?trim:cutTop),.008);
   else for(const [a,b] of [[from,.07],[.93,to]])k.box((a+b)/2,high-.012,0,b-a,.035,thick+.012,cap||cutTop,.008);
   for(const s of [-1,1]){
    const cx=d?(s<0?x:x-1):x,cz=d?z:(s<0?z-1:z),indoor=inside(cx,cz),own=walls[s<0?w.a:w.b].cap,band=!indoor&&!own&&!clear,h=clear?.06:indoor?.1:band?.2:.16,deep=indoor?.022:band&&f?.06:band?.045:.035,c=own||(indoor||f?trim:0xb9a78f),side=d?-s:s;
    for(const [a,b] of form&&opened(form)?[[from,.05],[.95,to]]:[[from,to]])if(b-a>.01)k.box((a+b)/2,0,(d?-side:side)*(half+deep/2),b-a,h,deep,c,.008);
    if(up&&indoor)k.box(mid,wallHigh-.07,(d?-side:side)*(half+.014),len,clear?.03:.055,.028,own||trim,.01)
   }
   // A sill under the leaf, or the lawn shows through below it.
   if(form&&isDoor(w)&&!bare(form))k.box(.5,0,0,.9,.021,thick+.02,[shade(openings[o].color??0x9a6a42,-.22),'wood'],.004);
   if(form)frame(k,o,high)
  });
  if(isDoor(w)&&up&&!bare(openings[o].form)){
   const hinge=new T.Group(),parts=doorLeaf(o);hinge.position.set(...spot(.12,0,0));hinge.rotation.y=ry;
   for(const key in parts){const m=new T.Mesh(parts[key],paint[key]);m.userData.shared=true;m.castShadow=key==='solid';m.receiveShadow=true;hinge.add(m)}
   hinge.userData={wall:w,rest:ry,swing:0};out.add(hinge);doors.push(hinge)
  }
 }
 refreshFacade(out,home,f,rooms,{tall,paint,low,level});
 addMeshes(out,all,k,{low,paint,casts:solidOnly});
 out.userData.doors=doors;out.userData.tiles=tiles;return out
}

// ---- Floors ----------------------------------------------------------------
// `area` holds the rooms of this floor: a terrace gets its railing where no room is.
export function buildFloor(home,f,{low,paint,area,level=1}){
 const out=new T.Group(),at=home.floors[f].tiles,holes=holesOf(home,f),all=sheets(),k=kit(f+9),up=f>0,deep=up?.1:.12;
 const has=(x,z)=>at.has(cell(x,z))&&!holes.has(cell(x,z));
 out.position.y=f*storey;
 for(const {x,z,id} of at.values()){
  if(!has(x,z))continue;
  all.of('f'+id).quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],[0,1,0],[x/2,-(z+1)/2,(x+1)/2,-(z+1)/2,(x+1)/2,-z/2,x/2,-z/2]);
  if(up)all.of('ceiling').quad([x,-deep,z],[x+1,-deep,z],[x+1,-deep,z+1],[x,-deep,z+1],[0,-1,0],[0,0,1,0,1,1,0,1]);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!has(x+dx,z+dz)){
   const w=dx?.05:1,d=dz?.05:1;k.box(x+.5+dx*.485,-deep,z+.5+dz*.485,w,deep+.004,d,up?trim:0xb9a78f,.012)
  }
 }
 if(up&&home.rail)for(const e of railEdges(home,f,area)){
  railing(k,home.rail,e);
  // Low lamps along the edge of a terrace, one for every third metre.
  const [x,z,dx,dz]=e;if(level>3&&home.rail<6&&(x+z+99)%3===0){const u=x+.5+dx*.44,v=z+.5+dz*.44;k.cyl(u,.9,v,.05,.05,[0xe2b45c,'gilt'],{s:8});k.lathe(u,.95,v,[[.05,0],[.085,.04],[.08,.13],[.04,.17]],[0xffcf8a,'glow'],8);k.lathe(u,1.11,v,[[.11,0],[.05,.05],[0,.08]],[0xe2b45c,'gilt'],8)}
 }
 addMeshes(out,all,k,{low,paint});
 return under(out,1)
}
// Where a terrace ends: [x, z, dx, dz] for the square and the side of it. The open
// edge of a pool without a rim stays free, and so does the head of the stairs.
export function railEdges(home,f,area){
 const at=home.floors[f],holes=holesOf(home,f),out=[],pools=home.items.filter(it=>it.f===f&&seamless(it.id));
 const inside=(x,z)=>!!area?.where.get(cell(x,z))?.inside,has=(x,z)=>at.tiles.has(cell(x,z))&&!holes.has(cell(x,z));
 for(const {x,z} of at.tiles.values()){
  if(!has(x,z)||inside(x,z))continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=x+dx,b=z+dz;if(has(a,b)||between(at.walls,x,z,dx,dz)||pools.some(it=>covers(it,x+.5+dx*.5,z+.5+dz*.5,.45)))continue;
   if(holes.has(cell(a,b))){
    const it=home.items.find(o=>isStair(o.id)&&o.f===f-1&&covers(o,a+.5,b+.5,.1)),step=it&&stairStep(it);
    if(step&&dx===-step[0]&&dz===-step[1])continue
   }
   out.push([x,z,dx,dz])
  }
 }
 return out
}
// One metre of railing. u runs along the edge, from -.5 to .5.
function railing(k,kind,[x,z,dx,dz]){
 k.at(x+.5+dx*.44,0,z+.5+dz*.44,{ry:dx?Math.PI/2:0},()=>{
  if(kind===1){
   k.box(0,0,0,1,.09,.09,trim,.015);k.box(0,.09,0,.98,.8,.024,[0xbfeaf6,'glass'],.004);k.box(0,.88,0,1,.045,.06,[0xd8dfe6,'metal'],.012);k.box(0,.088,.03,.96,.012,.014,[0xfff0c4,'glow'],.003)
  }else if(kind===2){
   const iron=[0x2e2f3a,'metal'];for(const y of [.1,.88])k.box(0,y,0,1.02,.035,.05,iron,.01);k.box(-.5,0,0,.06,1,.06,iron,.012);k.ball(-.5,1.03,0,.045,.045,.045,[0xf0b94a,'metal'],8);
   for(let i=1;i<6;i++)k.box(-.5+i/6,.1,0,.022,.8,.022,iron,.004);for(const u of [-.25,.25])k.hoop(u,.5,0,.11,.011,[0xf0b94a,'metal'],{s:14})
  }else if(kind===3){
   k.box(0,.1,0,1.02,.05,.06,trim,.012);k.box(0,.86,0,1.04,.06,.12,trim,.02);k.box(-.5,0,0,.11,1,.11,trim,.02);k.box(-.5,1,0,.15,.04,.15,trim,.012);
   for(let i=1;i<5;i++)k.lathe(-.5+i/5,.14,0,[[.03,0],[.05,.1],[.052,.24],[.026,.42],[.022,.58],[.04,.72]],trim,8)
  }else if(kind===5){
   // Royal gold: marble below, scrolls and a rose of gold between two bars.
   const gold=[0xf0b94a,'metal'],stone=[0xfffaf2,'satin'];k.box(0,0,0,1.02,.1,.16,stone,.02);for(const y of [.14,.82])k.box(0,y,0,1,.028,.04,gold,.008);k.box(0,.86,0,1.03,.055,.11,stone,.02);
   k.box(-.5,0,0,.13,.98,.13,stone,.02);k.lathe(-.5,.98,0,[[.08,0],[.05,.03],[.075,.09],[.05,.15],[0,.2]],gold,12);
   for(const s of [-1,1]){k.hoop(s*.27,.36,0,.12,.013,gold,{s:16});k.hoop(s*.27,.62,0,.12,.013,gold,{s:16});k.hoop(s*.27,.36,0,.055,.012,gold,{s:10});k.hoop(s*.27,.62,0,.055,.012,gold,{s:10})}
   k.hoop(0,.49,0,.13,.014,gold,{s:18});k.ball(0,.49,0,.06,.06,.035,[0xe8506a,'gem'],8);for(const y of [.24,.74])k.ball(0,y,0,.03,.09,.02,gold,6)
  }else if(kind===6){
   // Neon: dark glass between two tubes of light, with a wave that runs through.
   const hot=[0xff4fc8,'glow'],cold=[0x3ff0ff,'glow'],dark=[0x1c1b38,'gloss'];k.box(0,0,0,1.02,.09,.1,dark,.015);k.box(0,.09,0,.98,.78,.02,[0xb8a8ff,'glass'],.004);k.box(-.5,0,0,.05,.95,.06,dark,.01);
   k.tube([[-.5,.92,0],[.5,.92,0]],.024,hot,{steps:1,s:7});k.box(0,.1,.03,1,.022,.02,cold,.004);k.tube(Array.from({length:9},(_,i)=>[-.5+i/8,.5+.16*Math.sin(i/8*Math.PI*2),.025]),.013,[0x9a6bff,'glow'],{steps:16,s:5});k.box(-.5,.2,.034,.018,.6,.01,cold,.003)
  }else if(kind===7){
   // Crystal: cut columns under a rail of pearl.
   const tone=[0xbfe8ff,0xe2c8ff,0xffd0ec,0xc8fff0];k.box(0,0,0,1.02,.09,.14,[0xf4f0ff,'pearl'],.02);k.box(0,.84,0,1.03,.055,.12,[0xf4f0ff,'pearl'],.02);k.box(0,.088,.04,1,.012,.014,[0xbfe8ff,'glow'],.003);
   for(let i=0;i<4;i++)k.lathe(-.375+i*.25,.09,0,[[.03,0],[.075,.16],[.045,.36],[.08,.56],[.03,.75]],[tone[(i+x+z+400)%4],'gem'],6);
   k.lathe(-.5,.89,0,[[.05,0],[.09,.09],[.05,.2],[0,.27]],[tone[(x+z+400)%4],'gem'],6)
  }else if(kind===8){
   // Star lights: white posts, ropes that hang and small stars on them.
   k.box(0,0,0,1.02,.07,.1,trim,.015);k.box(-.5,0,0,.09,.98,.09,trim,.018);k.ball(-.5,1.04,0,.075,.075,.075,[0xffe6a4,'glow'],10);
   for(const [y,d] of [[.9,.14],[.6,.12],[.34,.1]]){const at=t=>[t-.5,y-d*Math.sin(Math.PI*t),0];k.tube([0,.25,.5,.75,1].map(at),.012,[0xe8d2b0,'cloth'],{steps:8,s:5});for(let i=1;i<4;i++){const [u,v]=at(i/4);if((i+Math.round(y*10))%2)k.slab(u,v-.055,-.01,'star',.11,.11,.02,[0xffdf80,'glow'],.004);else k.ball(u,v-.03,0,.024,.03,.024,[0xfff4d6,'glow'],6)}}
  }else{
   k.box(0,0,0,1.02,.46,.26,[0xe9dfd0,'satin'],.03);k.box(0,.43,0,1.04,.05,.3,trim,.015);
   const petals=[0xff8fb4,0xffd45e,0xffffff,0xb79bff];
   for(let i=0;i<5;i++){const u=-.4+i*.2,h=.09+.05*((i*7+x*3+z*5+300)%3);k.ball(u,.52+h*.5,.03*(i%2?1:-1),.13,.12+h*.4,.13,[i%2?0x5fae58:0x7cc268,'satin'],8);for(const s of [-1,1])k.ball(u+s*.05,.6+h,.05*s,.036,.03,.036,petals[(i+x+z+80+(s>0?1:0))%4],6)}
  }
 })
}

// ---- Roof ------------------------------------------------------------------
const roofMats=new Map();
// Four fat tiles to a metre, each lit from above and lying over the next, in tones that
// differ a little: a few are warmer, a few are older.
function shingles(form,tint){
 const c=document.createElement('canvas'),N=256;c.width=c.height=N;const g=c.getContext('2d'),square=form==='mansard'||form==='steep',rows=4,h=N/rows,w=square?N/5:N/4,tones=[[238,234,230],[250,244,236],[226,221,222],[244,232,222],[232,232,236]];
 g.fillStyle='#8d8690';g.fillRect(0,0,N,N);
 for(let j=rows;j>=-1;j--)for(let i=-1;i<=Math.ceil(N/w);i++){
  // The picture repeats, so the last tile of a row is the first one.
  const odd=(j+4)%2,cols=Math.round(N/w),x=i*w+(odd?w/2:0),y=j*h,ink=tones[(((i+cols)%cols)*3+((j+rows)%rows)*2)%5],q=g.createLinearGradient(0,y,0,y+h*1.22),css=k=>'rgb('+ink.map(v=>Math.round(Math.min(255,v*k)))+')';
  const shape=(dx,dy,e)=>{g.beginPath();if(square)g.roundRect(x+1.5+dx-e,y-6+dy,w-3+e*2,h+14+e,5);else{g.moveTo(x+1.5+dx-e,y-6+dy);g.lineTo(x+w-1.5+dx+e,y-6+dy);g.lineTo(x+w-1.5+dx+e,y+h*.68+dy);g.ellipse(x+w/2+dx,y+h*.68+dy,w/2-1.5+e,h*.5+e,0,0,Math.PI);g.closePath()}};
  g.fillStyle='rgba(52,38,62,.38)';shape(0,5,1);g.fill();
  q.addColorStop(0,css(.66));q.addColorStop(.3,css(.84));q.addColorStop(.82,css(1));q.addColorStop(1,css(.9));g.fillStyle=q;shape(0,0,0);g.fill();
  g.strokeStyle='rgba(70,48,72,.34)';g.lineWidth=1.8;g.stroke();
  // Light runs along the lower lip.
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2.6;g.beginPath();if(square){g.moveTo(x+7,y+h+3);g.lineTo(x+w-7,y+h+3)}else g.ellipse(x+w/2,y+h*.64,w/2-7,h*.44,0,Math.PI*.18,Math.PI*.82);g.stroke()
 }
 // The renderer without a GPU shows a texture as it is, so its colour is painted in.
 if(tint){g.globalCompositeOperation='multiply';g.fillStyle=tint;g.fillRect(0,0,N,N)}
 return c
}
// The rare roofs paint their own colours: gold ribs, glass panes, round court
// tiles or icing with sprinkles.
const rareTiles={
 palace(g,N,tone){
  g.fillStyle=shadeCss(tone,-.34);g.fillRect(0,0,N,N);const w=32,h=32;
  for(let j=-1;j<=8;j++)for(let i=0;i<8;i++){const x=i*w,y=j*h,q=g.createLinearGradient(x,0,x+w,0);q.addColorStop(0,shadeCss(tone,-.3));q.addColorStop(.4,shadeCss(tone,.42));q.addColorStop(1,shadeCss(tone,-.22));g.fillStyle=q;g.beginPath();g.moveTo(x+3,y);g.lineTo(x+w-3,y);g.lineTo(x+w-3,y+h-8);g.arc(x+w/2,y+h-9,w/2-3,0,Math.PI);g.closePath();g.fill();g.strokeStyle=j%2?'rgba(255,214,120,.9)':'rgba(40,20,10,.35)';g.lineWidth=j%2?2.4:1.4;g.beginPath();g.arc(x+w/2,y+h-9,w/2-3,0,Math.PI);g.stroke()}
 },
 gold(g,N,tone){
  g.fillStyle='#a86d16';g.fillRect(0,0,N,N);const w=32,h=16;
  for(let j=16;j>=-1;j--)for(let i=-1;i<9;i++){const row=(j+16)%16,x=i*w+(j%2?w/2:0),y=j*h,own=row%8===3||row%8===4&&(i+9)%2,q=g.createRadialGradient(x+w*.38,y+6,1,x+w/2,y+6,w*.62);q.addColorStop(0,own?shadeCss(tone,.45):'#fff0b4');q.addColorStop(.45,own?tone:'#f3c14b');q.addColorStop(1,own?shadeCss(tone,-.35):'#b87a1d');g.fillStyle=q;g.beginPath();g.moveTo(x+1,y-8);g.lineTo(x+w-1,y-8);g.lineTo(x+w-1,y+8);g.arc(x+w/2,y+8,w/2-1,0,Math.PI);g.closePath();g.fill();g.strokeStyle='rgba(110,64,10,.65)';g.lineWidth=1.3;g.stroke()}
 },
 cream(g,N,tone){
  g.fillStyle=shadeCss(tone,.34);g.fillRect(0,0,N,N);const inks=['#ffffff','#ff7fa8','#ffd45e','#7fd3c4','#8fb4f0'];let roll=23;const rnd=()=>(roll=roll*16807%2147483647)/2147483647;
  for(let i=0;i<20;i++){g.save();g.translate(20+(i*97)%(N-40)+rnd()*9,20+(i*61+i*i*17)%(N-40));g.rotate(rnd()*3);g.fillStyle=inks[i%5];g.beginPath();g.roundRect(-15,-5,30,10,5);g.fill();g.restore()}
 },
 glass(g,N,tone){
  g.clearRect(0,0,N,N);const q=g.createLinearGradient(0,0,N,N);q.addColorStop(0,'rgba(214,242,250,.34)');q.addColorStop(.5,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(180,226,240,.3)');g.fillStyle=q;g.fillRect(0,0,N,N);
  g.fillStyle=shadeCss(tone,.2);for(const t of [0,N/2]){g.fillRect(t,0,13,N);g.fillRect(0,t,N,t?6:13)}
 }
};
const shadeCss=(hex,k)=>'#'+shade(Number.parseInt(hex.slice(1),16),k).toString(16).padStart(6,'0');
// Small tiles: from far away render.js shows a calmer copy where no graphics chip does it.
const fine=t=>{t.userData.fine=true;return t};
function roofMaterial(style,color,low){
 const id=style+':'+color+low;if(roofMats.has(id))return roofMats.get(id);
 const {look}=roofs[style];
 if(rareTiles[look]||manorTiles[look]){
  const c=document.createElement('canvas');c.width=c.height=low?256:512;const pen=c.getContext('2d');pen.scale(c.width/256,c.width/256);(rareTiles[look]||manorTiles[look])(pen,256,roofColors[color][1]);
  const o={map:fine(texture(c)),side:T.DoubleSide,...(look==='glass'||look==='crystal'?{transparent:true,depthWrite:false}:{})},[roughness,metalness,shiny=.9]={palace:[.38,.1],gold:[.26,.72],cream:[.24,0],glass:[.08,.1],...manorShine}[look];
  if(manorEmber[look])Object.assign(o,{emissive:0xffffff,emissiveIntensity:manorEmber[look],emissiveMap:o.map});
  const m=dress(low?new T.MeshLambertMaterial(o):new T.MeshStandardMaterial({...o,bumpMap:o.map,bumpScale:1.8,roughness,metalness,envMapIntensity:look==='gold'?1.5:shiny}),{air:look==='glass'?'':'roof'});roofMats.set(id,m);return m
 }
 const tone=roofColors[color][1],o={map:fine(texture(shingles(roofs[style].form,low&&tone))),color:low?0xffffff:tone,side:T.DoubleSide};
 const m=dress(low?new T.MeshLambertMaterial(o):new T.MeshStandardMaterial({...o,bumpMap:o.map,bumpScale:3.6,roughness:.62,metalness:0,envMapIntensity:.7}),{air:'roof'});roofMats.set(id,m);return m
}
// Give a finished roof another colour. False when more than its tiles has to change.
export function recolour(roof,style,color,low){
 const m=roof.userData.skin;if(!m)return false;
 const was=roof.userData.tint,next=tintOf(color);
 if(was!==next&&tinted[roofs[style].look])for(const o of roof.children)if(o!==m&&o.isMesh&&o.geometry.attributes.surf)redye(o.geometry.attributes.color,was,next,tinted[roofs[style].look]);
 roof.userData.tint=next;m.material=roofMaterial(style,color,low);return true
}
// The grand roofs that carry the colour of their tiles on domes and hats as well, and by
// how much each of those is shaded.
const tinted={royal:[0],fairy:[0,-.2]},tintOf=color=>Number.parseInt(roofColors[color][1].slice(1),16);
// Painted light makes a colour darker and never turns it into another one, so the vertices
// of the old colour are known by the ratio of their three numbers.
function redye(at,was,next,shades){
 const rgb=at.array,ink=(hex,k)=>new T.Color(k?shade(hex,k):hex).toArray(),pairs=shades.map(k=>[ink(was,k),ink(next,k)]);
 for(let i=0;i<rgb.length;i+=3)for(const [a,b] of pairs){
  const k=rgb[i]/a[0];if(k<.55||k>1.01||Math.abs(rgb[i+1]-a[1]*k)>.0004||Math.abs(rgb[i+2]-a[2]*k)>.0004)continue;
  for(let j=0;j<3;j++)rgb[i+j]=b[j]*k;break
 }
 at.needsUpdate=true
}
export function forgetRoofs(){for(const m of roofMats.values()){m.map.dispose();m.dispose()}roofMats.clear();for(const parts of leaves.values())for(const g of Object.values(parts))g.dispose();leaves.clear()}
const Q=4,over=.5; // quarter metres; how far the eaves reach out
const rise={hip:d=>d*.66,steep:d=>Math.min(5,d*1.45),mansard:d=>d<.85?d*1.75:1.4875+(d-.85)*.34,curve:d=>d*.4+Math.min(d,3.4)**2*.12,onion:d=>1.05*(1-Math.exp(-d*.95))};
// What makes a rare roof rare: snow and icicles, gold dragons, icing and a cherry.
function trimRoof({k,look,rim,tips,H,X,Z,W,D,sq,low,tint,out,skin,cells}){
 const n=(i,j)=>Math.sin(i*.62+j*.21)*.5+Math.sin(j*.53-i*.94)*.5,at=(i,j)=>[X+i/Q,H(i,j),Z+j/Q];
 let top=-9,peak=[0,0];const low0=Math.min(...rim.map(r=>r[1]));
 for(let j=0;j<=D;j++)for(let i=0;i<=W;i++)if((sq[j*W+i]||sq[j*W+i-1])&&H(i,j)>top+1e-4){top=H(i,j);peak=[i,j]}
 // The middle of the ridge, when several points are as high.
 const crest=[];for(let j=0;j<=D;j++)for(let i=0;i<=W;i++)if(sq[Math.min(D-1,j)*W+Math.min(W-1,i)]&&H(i,j)>top-.02)crest.push([i,j]);
 const mid=crest.length?crest[Math.floor(crest.length/2)]:peak,[mx,my,mz]=at(...mid);
 if(look==='snow'){
  const white=[0xf6faff,'cloth'],cover=(i,j)=>i>=0&&j>=0&&i<W&&j<D&&sq[j*W+i]&&(H(i,j)+H(i+1,j+1))/2>low0+(top-low0)*(.3+.13*n(i,j)),sheet=new Sheet(),up=.075;
  for(let j=0;j<D;j++)for(let i=0;i<W;i++){
   if(!cover(i,j))continue;
   const p=(a,b)=>{const [x,y,z]=at(i+a,j+b);return [x,y+up+.035*n(i*1.6+a*1.6,j*1.6+b*1.6),z]},A=p(0,0),B=p(1,0),C=p(1,1),E=p(0,1),u=[B[0]-A[0],(B[1]-A[1]+C[1]-E[1])/2,0],v=[0,(E[1]-A[1]+C[1]-B[1])/2,E[2]-A[2]],nx=-u[1]*v[2],ny=u[0]*v[2],nz=-u[0]*v[1],l=Math.hypot(nx,ny,nz);
   sheet.quad(E,C,B,A,[nx/l,ny/l,nz/l],[0,0,1,0,1,1,0,1]);
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!cover(i+dx,j+dz)&&(!low||(i+j)%2)){const x=X+(i+.5+dx*.5)/Q,z=Z+(j+.5+dz*.5)/Q,y=(H(i+(dx>0),j+(dz>0))+H(i+(dx>=0),j+(dz>=0)))/2;k.ball(x,y+.03,z,.17+.03*n(j,i),.075,.17+.03*n(i,j),white,8)}
  }
  out.add(sheet.mesh(snowMat(low)));
  rim.forEach(([x,y,z,dx,dz],i)=>{if(i%2)return;const l=.12+.16*Math.abs(n(i,3));k.cyl(x+dx*.02,y-.1-l,z+dz*.02,.003,l,[0xcfeaf8,'ice'],{top:.03,s:6});if(i%4===0)k.ball(x,y+.01,z,.17,.06,.17,white,8)})
 }
 if(look==='cream'){
  const icing=[shade(tint,.62),'gloss'];rim.forEach(([x,y,z,dx,dz],i)=>{const l=.1+.12*Math.abs(n(i*2,1));k.ball(x+dx*.02,y-.03,z+dz*.02,.15,.1,.15,icing,9);if(i%2)k.ball(x+dx*.05,y-.06-l,z+dz*.05,.062,l,.062,icing,8)});
  for(let i=0;i<8;i++){const a=i/8*tau;k.ball(mx+Math.sin(a)*.34,my+.03,mz+Math.cos(a)*.34,.17,.13,.17,icing,10)}
  k.ball(mx,my+.3,mz,.27,.25,.27,[0xd8263f,'gloss'],18);k.tube([[mx,my+.5,mz],[mx+.06,my+.72,mz],[mx+.2,my+.88,mz]],.018,[0x4c7a3a,'matte'],{steps:8})
 }
 if(look==='palace'){
  const gold=[0xf2bd48,'metal'],red=[0x9c2a24,'gloss'];
  mould(k,rim,-.1,0,.05,.05,gold,.008);rim.forEach(([x,y,z,dx,dz],i)=>{if(i%2)k.cyl(x+dx*.03,y-.21,z+dz*.03,.03,.09,red,{s:7})});
  for(const [i,j] of tips){const [x,y,z]=at(i,j),cx=X+W/Q/2,cz=Z+D/Q/2,a=Math.atan2(x-cx,z-cz),s=Math.sin(a),c=Math.cos(a);k.tube([[x-s*.35,y-.03,z-c*.35],[x,y+.08,z],[x+s*.16,y+.3,z+c*.16],[x+s*.06,y+.5,z+c*.06]],.055,gold,{steps:10,end:.012})}
  // Two dragons bow to the moon on the highest ridge.
  const xs=crest.map(c=>c[0]),zs=crest.map(c=>c[1]),alongX=Math.max(...xs)-Math.min(...xs)>=Math.max(...zs)-Math.min(...zs);
  const long=((alongX?Math.max(...xs)-Math.min(...xs):Math.max(...zs)-Math.min(...zs))/Q),size=Math.min(1.3,Math.max(.45,(long+.7)/3.3));
  k.at(mx,my,mz,{ry:alongX?0:Math.PI/2,s:size},()=>{
   k.box(0,-.45,0,3.5,.47,.2,red,.02);k.box(0,-.02,0,3.62,.07,.28,gold,.014);for(let i=-6;i<=6;i++)for(const z of [-1,1])k.ball(i*.26,-.2,z*.1,.075,.075,.03,gold,8);
   k.cyl(0,-.05,0,.16,.12,red);k.at(0,.42,-.03,()=>{k.cyl(0,-.32,.03,.03,.2,gold);k.dot(0,0,.055,.2,[0xffe08a,'glow'],24);k.ball(0,0,.03,.21,.21,.035,[0xffd76a,'glow'],18)});
   for(let i=0;i<7;i++){const a=(i-3)*.42;k.at(Math.sin(a)*.26,.42+Math.cos(a)*.26,0,{rz:-a},()=>k.cyl(0,-.02,0,.035,.15,gold,{top:.004,s:6}))}
   for(const s of [-1,1]){
    k.tube([[s*1.5,.05,0],[s*1.36,.36,0],[s*1.08,.16,0],[s*.86,.4,0],[s*.62,.16,0],[s*.46,.36,0]],.07,gold,{steps:30,s:8,end:.06});k.tube([[s*1.5,.05,0],[s*1.66,.2,0],[s*1.6,.42,0]],.05,gold,{steps:8,end:.008});
    for(let i=0;i<9;i++){const u=1.42-i*.115,y=.27+.11*Math.sin(i*1.5+1);k.at(s*u,y+.05,0,()=>k.cyl(0,0,0,.028,.09,[0xd4572e,'gloss'],{top:.003,s:5}))}
    k.ball(s*.4,.42,0,.12,.085,.08,gold,12);k.ball(s*.3,.4,0,.07,.05,.055,gold,10);for(const z of [-1,1]){k.ball(s*.37,.47,z*.055,.02,.02,.016,[0x2a1512,'gloss'],6);k.tube([[s*.44,.48,z*.03],[s*.54,.6,z*.05],[s*.62,.62,z*.06]],.014,gold,{steps:6,end:.004})}
   }
  })
 }
 if(look==='gold'){
  const gold=[0xf2bd48,'metal'],ink=[tint,'gloss'],cream=[0xfff3dc,'satin'],curve=[[.86,0],[.97,.12],[1,.28],[.96,.46],[.84,.66],[.66,.85],[.46,1.02],[.28,1.19],[.14,1.37],[.05,1.56],[.02,1.66]];
  // A round dome with the scales of the roof, on a drum of little arches.
  const dome=(x,y,z,r)=>{
   k.cyl(x,y-.5,z,r*.84,.86,cream,{s:36});k.cyl(x,y+.3,z,r*.92,.08,gold,{s:36});
   for(let i=0;i<14;i++){const a=i/14*tau;k.at(x+Math.sin(a)*r*.84,y,z+Math.cos(a)*r*.84,{ry:a},()=>{k.box(0,-.12,.012,r*.2,.26,.03,ink,.01);k.dot(0,.14,.03,r*.1,ink,12)})}
   const n=low?20:36,rows=curve.length-1;
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const p=(u,v)=>{const a=u/n*tau,[q,h]=curve[v];return [x+Math.sin(a)*q*r,y+.36+h*r,z+Math.cos(a)*q*r]},t=(u,v)=>{const a=u/n*tau,b=curve[Math.max(0,v-1)],c=curve[Math.min(rows,v+1)],dr=c[0]-b[0],dh=c[1]-b[1],l=Math.hypot(dr,dh);return [Math.sin(a)*dh/l,-dr/l,Math.cos(a)*dh/l]};
    const base=skin.pos.length/3;for(const [u,v] of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){skin.pos.push(...p(u,v));skin.nor.push(...t(u,v));skin.uv.push(u/n*Math.max(3,Math.round(r*4)),curve[v][1]*r*1.4)}skin.idx.push(base,base+1,base+2,base,base+2,base+3)
   }
   k.lathe(x,y+.3+1.6*r,z,[[.1,0],[.05,.1],[.13,.22],[.13,.3],[.04,.42],[.07,.5],[.02,.6],[0,.95]].map(([a,b])=>[a*(.5+r*.4),b*(.5+r*.4)]),gold,14)
  };
  const turret=(x,y,z,r)=>{k.cyl(x,y-.35,z,r*.8,.75,cream,{s:14});k.cyl(x,y+.36,z,r,.06,gold,{s:16});k.lathe(x,y+.4,z,curve.map(([a,b])=>[a*r,b*r]),ink,18);for(let i=0;i<8;i++){const a=i/8*tau;k.tube(curve.slice(0,9).map(([q,h])=>[x+Math.sin(a)*q*r*1.01,y+.4+h*r,z+Math.cos(a)*q*r*1.01]),.02,gold,{steps:10,s:5})}k.lathe(x,y+.38+1.6*r,z,[[.05,0],[.07,.08],[.03,.16],[0,.36]],gold,10)};
  mould(k,rim,-.1,0,.12,.09,cream,.01);mould(k,rim,.01,0,.035,.11,gold,.008);rim.forEach(([x,y,z,dx,dz],i)=>{if(i%2)k.ball(x+dx*.03,y-.13,z+dz*.03,.045,.06,.045,ink,8)});
  for(const [i,j] of tips.slice(0,10)){const [x,,z]=at(i,j),[,a]=at(i+2,j+2),[,b]=at(i-2,j-2),[,c]=at(i+2,j-2),[,d]=at(i-2,j+2),top=Math.max(a,b,c,d),[u,v]=top===a?[2,2]:top===b?[-2,-2]:top===c?[2,-2]:[-2,2];turret(x+u/Q,top-.05,z+v/Q,.36)}
  const list=bestRects(cells).filter((r,i)=>!i||Math.min(r.w,r.d)>=3).slice(0,3);
  list.forEach((r,i)=>{const x=r.x+r.w/2,z=r.z+r.d/2,y=H(Math.round((x-X)*Q),Math.round((z-Z)*Q)),R=Math.min(2.1,Math.min(r.w,r.d)*.36)*(i?.7:1);dome(x,y,z,R);const long=Math.max(r.w,r.d)/2-1.5,ax=r.w>=r.d;if(!i&&long>R+.75)for(const s of [-1,1])turret(x+(ax?s*long*.92:0),y,z+(ax?0:s*long*.92),.5)})
 }
 if(look==='glass'){const white=[shade(tint,.3),'satin'];mould(k,rim,-.08,0,.1,.07,white,.01);for(let i=0;i<crest.length;i++){const [x,y,z]=at(...crest[i]);k.box(x,y-.03,z,.28,.08,.28,white,.02)}}
}
const snows={};
const snowMat=low=>snows[low?1:0]??=dress(low?new T.MeshLambertMaterial({color:0xf4f9ff}):new T.MeshStandardMaterial({color:0xf4f9ff,roughness:.85,metalness:0,envMapIntensity:.7}));
function bestRects(cells){
 const has=new Set(cells.map(([x,z])=>cell(x,z))),left=new Set(has),out=[];
 while(left.size&&out.length<14){
  let best=null;
  for(const [x,z] of cells){
   let wide=99;
   for(let h=0;has.has(cell(x,z+h));h++){
    let w=0;while(w<wide&&has.has(cell(x+w,z+h)))w++;
    wide=w;let fresh=0;for(let a=0;a<w;a++)for(let b=0;b<=h;b++)if(left.has(cell(x+a,z+b)))fresh++;
    const score=fresh*100+w*(h+1);if(fresh&&(!best||score>best.score))best={x,z,w,d:h+1,score}
   }
  }
  if(!best)break;
  for(let a=0;a<best.w;a++)for(let b=0;b<best.d;b++)left.delete(cell(best.x+a,best.z+b));
  out.push(best)
 }
 return out
}
// `rooms` holds the rooms of every floor: a lower roof ends where the next floor begins.
export function buildRoof(home,f,rooms,{low,paint,level=1}){
 const lid=lidded(home,f,rooms),cells=roofCells(home,f,rooms),out=new T.Group();if(!cells.length)return out;
 out.position.y=f*storey+wallHigh;
 const [style,color]=home.roof,{form,look}=roofs[style],k=kit(4,low&&isPalace(look)?.75:1),rim=[],tips=[],has=new Set(cells.map(([x,z])=>cell(x,z))),tint=Number.parseInt(roofColors[color][1].slice(1),16);
 const outside=[];
 for(const [x,z] of cells)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!has.has(cell(x+dx,z+dz)))outside.push([x,z,dx,dz]);
 const all=sheets(),grand=o=>skyline(look,{k,home,f,cells,outside,rim,tint,low,Q,rects:bestRects(cells),...o});
 if(look==='sky')grand();
 else if(form==='flat'){
  for(const [x,z] of cells)all.of('f3').quad([x,.1,z+1],[x+1,.1,z+1],[x+1,.1,z],[x,.1,z],[0,1,0],[x/2,-(z+1)/2,(x+1)/2,-(z+1)/2,(x+1)/2,-z/2,x/2,-z/2]);
  for(const [x,z,dx,dz] of outside){
   if(lid(x+dx,z+dz))continue;
   const cx=x+.5+dx*.5,cz=z+.5+dz*.5,w=dx?.2:1.2,d=dz?.2:1.2;
   k.box(cx,-.02,cz,w,.16,d,trim,.02);k.box(cx,.14,cz,dx?.12:1.12,.3,dz?.12:1.12,trim,.012);k.box(cx,.44,cz,dx?.22:1.22,.08,dz?.22:1.22,tint,.02);
   for(const s of [-.25,.25])k.box(cx+(dx?0:s),.18,cz+(dz?0:s),dx?.15:.3,.2,dz?.15:.3,shade(trim,-.08),.02)
  }
 }else{
  // A height for every quarter metre, then a skin over it.
  const X=Math.min(...cells.map(c=>c[0]))-1,Z=Math.min(...cells.map(c=>c[1]))-1,W=(Math.max(...cells.map(c=>c[0]))+2-X)*Q,D=(Math.max(...cells.map(c=>c[1]))+2-Z)*Q;
  const V=W+1,sq=new Uint8Array(W*D),h=new Float32Array(V*(D+1)),ext=over*Q,slope=.72;
  const mark=(x1,z1,x2,z2)=>{for(let j=Math.max(0,z1);j<Math.min(D,z2);j++)for(let i=Math.max(0,x1);i<Math.min(W,x2);i++)sq[j*W+i]=1};
  if(form==='gable'){
   h.fill(-9);
   for(const r of bestRects(cells)){
    const alongX=r.w>=r.d,hw=(alongX?r.d:r.w)/2+over,cx=r.x+r.w/2,cz=r.z+r.d/2,x1=(r.x-X)*Q-(alongX?1:ext),x2=(r.x+r.w-X)*Q+(alongX?1:ext),z1=(r.z-Z)*Q-(alongX?ext:1),z2=(r.z+r.d-Z)*Q+(alongX?ext:1);
    mark(x1,z1,x2,z2);
    for(let j=z1;j<=z2;j++)for(let i=x1;i<=x2;i++)if(j>=0&&i>=0&&j<=D&&i<=W){const off=Math.abs(alongX?Z+j/Q-cz:X+i/Q-cx);h[j*V+i]=Math.max(h[j*V+i],(hw-off)*slope)}
   }
  }else{
   for(const [x,z] of cells)mark((x-X)*Q-ext,(z-Z)*Q-ext,(x+1-X)*Q+ext,(z+1-Z)*Q+ext);
   const far=new Float32Array(h.length).fill(99),full=(i,j)=>i>=0&&j>=0&&i<W&&j<D&&sq[j*W+i];
   for(let j=0;j<=D;j++)for(let i=0;i<=W;i++)if(!(full(i,j)&&full(i-1,j)&&full(i,j-1)&&full(i-1,j-1)))far[j*V+i]=0;
   const pass=(i,j,list)=>{for(const [a,b] of list){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<=W&&v<=D)far[j*V+i]=Math.min(far[j*V+i],far[v*V+u]+1)}};
   for(let j=0;j<=D;j++)for(let i=0;i<=W;i++)pass(i,j,[[-1,0],[0,-1],[-1,-1],[1,-1]]);
   for(let j=D;j>=0;j--)for(let i=W;i>=0;i--)pass(i,j,[[1,0],[0,1],[1,1],[-1,1]]);
   const top=Math.max(...far)/Q,bend=form==='dome'?d=>Math.min(top,3)*1.02*Math.sqrt(1-(1-Math.min(1,d/top))**2)**.92:rise[form];
   for(let i=0;i<h.length;i++)h[i]=bend(far[i]/Q);
   if(form==='curve'||form==='onion')for(let j=0;j<=D;j++)for(let i=0;i<=W;i++)if(full(i,j)+full(i-1,j)+full(i,j-1)+full(i-1,j-1)===1)tips.push([i,j]);
   if(form==='curve'){
    // The corners of a temple roof turn up.
    for(let j=0;j<=D;j++)for(let i=0;i<=W;i++){let up=0;for(const [a,b] of tips)up=Math.max(up,1-Math.hypot(a-i,b-j)/7);if(up>0)h[j*V+i]+=up*up*.62}
   }
  }
  const drop=(form==='gable'?(over-.12)*slope:form==='dome'?.1:rise[form](over-.12))-.04;
  for(let i=0;i<h.length;i++)h[i]-=drop;
  const H=(i,j)=>h[Math.min(D,Math.max(0,j))*V+Math.min(W,Math.max(0,i))],round=form==='dome'||form==='curve'||form==='onion';
  // The eaves keep out of the rooms and the stairwell of the floor above.
  const kept=(i,j)=>i>=0&&j>=0&&i<W&&j<D&&lid(Math.floor(X+(i+.5)/Q),Math.floor(Z+(j+.5)/Q));
  for(let j=0;j<D;j++)for(let i=0;i<W;i++)if(sq[j*W+i]&&kept(i,j))sq[j*W+i]=0;
  const skin=new Sheet(),face3=(p,smooth)=>{
   const [a,b,c]=p,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,base=skin.pos.length/3;
   n.forEach((q,i)=>n[i]=q/l);
   const side=Math.abs(n[0])>Math.abs(n[2]),len=1/Math.max(.25,n[1]);
   for(const q of p){
    skin.pos.push(...q);
    if(smooth){const i=Math.round((q[0]-X)*Q),j=Math.round((q[2]-Z)*Q),s=[H(i-1,j)-H(i+1,j),2/Q,H(i,j-1)-H(i,j+1)],m=Math.hypot(...s);skin.nor.push(...s.map(t=>t/m))}else skin.nor.push(...n);
    side?skin.uv.push(q[2],-Math.sign(n[0])*q[0]*len):skin.uv.push(q[0],-Math.sign(n[2]||1)*q[2]*len)
   }
   skin.idx.push(base,base+1,base+2)
  };
  for(let j=0;j<D;j++)for(let i=0;i<W;i++){
   if(!sq[j*W+i])continue;
   const p=(a,b)=>[X+(i+a)/Q,H(i+a,j+b),Z+(j+b)/Q],A=p(0,0),B=p(1,0),C=p(1,1),E=p(0,1);
   if(Math.abs(A[1]-C[1])>=Math.abs(B[1]-E[1])-1e-5){face3([A,E,C],round);face3([A,C,B],round)}else{face3([A,E,B],round);face3([B,E,C],round)}
   // A board closes the edge of the eaves.
   for(const [dx,dz,a,b] of [[1,0,C,B],[-1,0,A,E],[0,1,E,C],[0,-1,B,A]]){
    const u=i+dx,v=j+dz;if(u>=0&&v>=0&&u<W&&v<D&&sq[v*W+u]||kept(u,v))continue;
    all.of('w1').quad([a[0],a[1]-.12,a[2]],[b[0],b[1]-.12,b[2]],b,a,[dx,0,dz],[0,0,.1,0,.1,.06,0,.06]);rim.push([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,dx,dz])
   }
  }
  if(hasSkyline(look))grand({H,X,Z,tips});
  else if(look)trimRoof({k,look,rim,tips,H,X,Z,W,D,sq,low,tint,out,skin,cells});
  // `tiles`: a slope that wears the tiles of this roof, from its eaves up to its ridge.
  else dressRoof({k,home,f,level,form,cells,rects:bestRects(cells),rim,H,X,Z,Q,over,low,lid,tiles(a,b,c,d,q){
   const up=b[1]-a[1],wide=Math.abs(b[0]-a[0]),l=Math.hypot(up,wide),n=[q*up/l,wide/l,0];
   skin.quad(...(q>0?[a,d,c,b]:[d,a,b,c]),n,q>0?[a[2],0,d[2],0,c[2],l,b[2],l]:[d[2],0,a[2],0,b[2],l,c[2],l])
  }});
  const m=skin.mesh(roofMaterial(style,color,low));if(look==='glass'||look==='crystal')m.castShadow=false;out.add(m);
  // Where only the tiles take the colour, or shapes that recolour() finds, another colour
  // needs no new shapes.
  if(!look||isPalace(look)||tinted[look])Object.assign(out.userData,{skin:m,tint});
  // Close the gap between the top of the wall and the roof with the same paper.
  for(const [x,z,dx,dz] of outside){
   const w=between(home.floors[f].walls,x,z,dx,dz),key='w'+(w?dx+dz>0?w.b:w.a:1);
   for(let t=0;t<Q;t++){
    const a=dx?[x+(dx>0),z+(dx>0?(Q-t)/Q:t/Q)]:[x+(dz>0?t/Q:(Q-t)/Q),z+(dz>0)],b=dx?[x+(dx>0),z+(dx>0?(Q-t-1)/Q:(t+1)/Q)]:[x+(dz>0?(t+1)/Q:(Q-t-1)/Q),z+(dz>0)];
    const tall=([u,v])=>H(Math.round((u-X)*Q),Math.round((v-Z)*Q))-.1,ha=tall(a),hb=tall(b);if(ha<.02&&hb<.02)continue;
    const ox=dx*half,oz=dz*half,u1=dx?-a[1]*dx:a[0]*dz,u2=dx?-b[1]*dx:b[0]*dz;
    all.of(key).quad([a[0]+ox,-.02,a[1]+oz],[b[0]+ox,-.02,b[1]+oz],[b[0]+ox,hb,b[1]+oz],[a[0]+ox,ha,a[1]+oz],[dx,0,dz],[u1/2,wallHigh/2,u2/2,wallHigh/2,u2/2,(wallHigh+hb)/2,u1/2,(wallHigh+ha)/2])
   }
  }
  // A little chimney above every hearth.
  if(!hasSkyline(look))for(const it of home.items)if(items[it.id].tags.includes('fire')&&it.f===f&&has.has(cell(Math.floor(it.x),Math.floor(it.z)))){
   const y=H(Math.round((it.x-X)*Q),Math.round((it.z-Z)*Q));k.box(it.x,y-.5,it.z,.42,1.25,.42,0xb8634a,.02);k.box(it.x,y+.72,it.z,.52,.1,.52,trim,.02);k.cyl(it.x,y+.8,it.z,.09,.16,0x8a5a3b)
  }
  if((form==='steep'||form==='dome'||form==='curve')&&!look){let best=0;for(let i=0;i<h.length;i++)if(h[i]>h[best])best=i;const px=X+best%V/Q,pz=Z+Math.floor(best/V)/Q;k.lathe(px,h[best]-.05,pz,[[.09,0],[.05,.1],[.1,.2],[.1,.28],[.03,.42],[0,.62]],[0xf0b94a,'metal'],12)}
 }
 const {parts,lights,wait}=addMeshes(out,all,k,{low,paint});
 // What swims or flies around the roof is a body of its own, like a piece of
 // furniture that moves: the scene stirs it and draws its lights.
 if(parts||lights){const life=out.userData.life=bodyOf({parts,lights},key=>paint[key],{loose:true});life.userData.inner=true;life.traverse(o=>{if(o.isMesh)o.castShadow=false});out.add(life)}
 // The sculpted animals come in a file of their own.
 if(wait)out.userData.wait=true;
 return out
}

// What closes a room towards its roof, for whoever stands in it and looks up. Under a
// glass roof there is none.
export function buildCeiling(home,f,rooms,{low,paint}){
 const cells=roofCells(home,f,rooms),out=new T.Group();if(!cells.length||['glass','sky'].includes(roofs[home.roof[0]].look))return out;
 out.position.y=f*storey+wallHigh;const all=sheets(),k=kit(f+21),has=new Set(cells.map(([x,z])=>cell(x,z)));
 for(const [x,z] of cells){
  all.of('ceiling').quad([x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1],[0,-1,0],[0,0,1,0,1,1,0,1]);
  // A narrow moulding runs along the walls.
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(between(home.floors[f].walls,x,z,dx,dz)||!has.has(cell(x+dx,z+dz)))k.box(x+.5+dx*.41,-.075,z+.5+dz*.41,dx?.06:1,.075,dz?.06:1,trim,.012)
 }
 addMeshes(out,all,k,{low,paint});for(const m of out.children)m.castShadow=false;return out
}

// ---- The island in the sky -------------------------------------------------
// In steps, because the edge, the terraces and the crystals together hold a slow
// phone for a fifth of a second.
export const buildIsland=(...a)=>finish(islandSteps(...a));
export function* islandSteps(home,level,{low,paint,thin=low}){
 const lot=lotOf(level),out=new T.Group(),X=lot.w/2+1.5,Z=lot.d/2+1.5,R=2.6,ring=[],k=kit(31,low?.65:grade(false,1.5));
 // The edge swells and draws back like land does, but lies still where water falls, a
 // bridge lands or a garden joins it. ring: [x, z, outward x, outward z].
 const busy=taken(X,Z,lot),wave=(x,z)=>.5+.3*Math.sin(x*.9+z*.57)+.2*Math.sin(x*2.1-z*1.7+1.3),calm=(x,z)=>{let k=0;for(const gap of [.05,.35,.65,.95])if(!busy(x,z,gap))k+=.25;return z>0&&frontsOf(lot).some(t=>Math.abs(x-t.x)<t.a+.5)&&z>Z-1?0:k};
 const put=(x,z,nx,nz)=>{const o=.62*wave(x,z)*calm(x,z);ring.push([x+nx*o,z+nz*o,nx,nz])},line=(x1,z1,x2,z2,nx,nz)=>{const n=Math.max(2,Math.round(Math.hypot(x2-x1,z2-z1)/(low?1.3:.72)));for(let i=1;i<n;i++)put(x1+(x2-x1)*i/n,z1+(z2-z1)*i/n,nx,nz)};
 for(const [cx,cz,a] of [[X-R,Z-R,0],[X-R,R-Z,1],[R-X,R-Z,2],[R-X,Z-R,3]]){
  for(let i=0;i<=9;i++){const t=(a+i/9)*Math.PI/2,sn=Math.sin(t),cs=Math.cos(t);put(cx+sn*R,cz+cs*R,sn,cs)}
  if(a===0)line(X,Z-R,X,R-Z,1,0);if(a===1)line(X-R,-Z,R-X,-Z,0,-1);if(a===2)line(-X,R-Z,-X,Z-R,-1,0);if(a===3)line(R-X,Z,X-R,Z,0,1)
 }
 const top=new Sheet(),flat=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(p[0],p[1])),[]).flat(),N=ring.length;
 for(const [x,z] of ring){top.pos.push(x,-.05,z);top.nor.push(0,1,0);top.uv.push(x/2,-z/2)}
 for(let i=0;i<flat.length;i+=3){const [a,b,c]=[ring[flat[i]],ring[flat[i+1]],ring[flat[i+2]]],up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>0;top.idx.push(flat[i],flat[i+(up?1:2)],flat[i+(up?2:1)])}
 // The lawn rolls over the edge and hangs down in tufts.
 const tuft=i=>.2+.17*Math.abs(Math.sin(i*1.9))+.1*((i*7)%3);
 [[0,()=>-.05,1],[.1,()=>-.085,.75],[.17,()=>-.18,.1],[.13,tuft,-.1]].forEach(([o,y,ny],j)=>{
  const at=top.pos.length/3,l=Math.hypot(1,ny);
  ring.forEach(([x,z,nx,nz],i)=>{const h=j===3?-.05-tuft(i):y();top.pos.push(x+nx*o,h,z+nz*o);top.nor.push(nx/l,ny/l,nz/l);top.uv.push((x+nx*o*2)/2,-(z+nz*o*2)/2+h*.5);if(j){const n=(i+1)%N;top.idx.push(at+i-N,at+i,at+n-N,at+n-N,at+i,at+n)}})
 });
 const lawn=top.mesh(skinMaterial('g'+home.ground,low));lawn.castShadow=false;lawn.renderOrder=2;out.add(lawn);
 // Layers of warm soil over violet rock that taper into nothing. A wide land goes deeper.
 const down=Math.min(1.5,1+(level-1)*.036);
 const layers=[[1,-.1,0x8d5f42],[.994,-.5,0x9a6844],[.984,-.72,0xc99461],[.972,-1.02,0xd9a86f],[.978,-1.16,0xa9737a],[.935,-1.62,0x94699a],[.9,-1.74,0xa98bc4],[.77,-2.5,0x8375b8],[.7,-2.62,0x9a8fd0],[.5,-3.5,0x6a64a8],[.2,-4.6,0x524f8c],[0,-5.2,0x46446f]];
 const pos=[],rgb=[],c=new T.Color();let roll=11;const rnd=()=>(roll=roll*16807%2147483647)/2147483647,rows=layers.map(([s,y,col],j)=>ring.map(([x,z,nx,nz],i)=>{
  const rough=j>3?1:j>1?.35:0,o=rough*(.5*wave(x*1.7+j,z*1.7-j)-.25+(rnd()-.5)*.24),t=s*(j>5?.95+rnd()*.1:1);
  return [x*t+nx*o,(y+rough*(rnd()-.5)*(j>5?.42:.16))*(j>4?down:1),z*t+nz*o,col]
 }));
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<ring.length;i++){
  const n=(i+1)%ring.length,a=rows[j][i],b=rows[j][n],d=rows[j+1][i],e=rows[j+1][n];
  for(const [p,q,r] of [[a,d,b],[b,d,e]]){const k=.88+.05*((i*7+j*3)%5);for(const v of [p,q,r]){pos.push(v[0],v[1],v[2]);c.setHex(rows[j+1][i][3]).multiplyScalar(k);rgb.push(c.r,c.g,c.b)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
 const rock=new T.Mesh(g,rockMat(low));out.add(rock);
 // Space the border along the straight edges as well as the rounded corners.
 const ice=home.ground===2,leaf=grounds[home.ground]?.edge??(ice?0xeef4fa:home.ground===1?0xd8a848:0x6fb457);
 for(const side of [-1,1])for(const front of [true,false]){
  const span=(front?X:Z)-1.35,n=Math.ceil(span*1.25);
  for(let i=0;i<=n;i++){
   const at=span*(2*i/n-1),edge=side*((front?Z:X)-.26-rnd()*.28),x=front?at:edge,z=front?edge:at;
   if(front&&side>0&&(Math.abs(x)<1.65||frontsOf(lot).some(t=>Math.abs(x-t.x)<gapOf(t)+.3))||!front&&Math.abs(z)<1.5)continue;
   if(i%4===1){
    for(const [dx,h,col] of [[0,.66,0x6ad5eb],[.18,.4,0xb7a4ff],[-.14,.3,0xa1f9eb]])
     k.lathe(x+dx,-.06,z+dx*.42,[[.09,0],[.11,h*.64],[0,h]],[col,'ice'],5)
   }else{
    k.crown(x,-.05,z,[[0,.12,0,.25],[.2,.08,.1,.17],[-.18,.07,.08,.16]],leaf,8);
    if(!ice&&i%4===2)k.bloom(x,.31,z,.125,side>0?0xff936e:0xfff4c7,0xffcb58,5,{rx:.45});
    if(i%4===0)for(let j=-1;j<=1;j++)k.leaf(x,.08,z,.89-.17*Math.abs(j),.23,Math.atan2(front?0:side,front?side:0)+j*.45,.14,leaf,1.4)
   }
  }
 }
 yield;
 // Crystals grow out of the rock below and glow, so the island is never a black shape at
 // night: a ring of clusters where it narrows, and one long drop at the tip.
 const gems=[0x5fe3ff,0xa987ff,0xff8fd2,0x7dffd6],cluster=(x,y,z,size,i)=>k.at(x,y,z,{rx:Math.PI},()=>{
  for(const [dx,dz,h,r] of [[0,0,1.5,.24],[.3,.12,.95,.17],[-.27,.16,.8,.16],[.05,-.3,.66,.14]].slice(0,low?3:4))k.lathe(dx*size,0,dz*size,[[r*.72*size,0],[r*size,h*.62*size],[0,h*size]],[gems[(i+(dx>0?1:0))%4],'soft'],6)
 });
 for(const [s,y,n,size] of [[.95,-1.5,low?8:14,.62],[.74,-2.4*down,low?6:10,.95],[.47,-3.45*down,low?4:6,1.25]])for(let i=0;i<n;i++){const [x,z]=ring[Math.floor((i+rnd()*.6)*ring.length/n)%ring.length],q=s-.03*rnd();cluster(x*q,y-.05,z*q,size*(.75+.5*rnd()),i)}
 cluster(0,-5*down,0,2.1,1);
 // The jetty, including two matching lanterns, shares the island's one batch.
 const gold=[0xefbc61,'metal'],wood=[0x88523f,'wood'],jade=[0x236574,'metal'];
 for(let i=0;i<5;i++)k.box(0,-.115,Z-.26+i*.28,1.84,.095,.265,[i%2?0xde9d68:0xd59159,'wood'],.014);
 for(const s of [-1,1]){
  const x=s*.84;
  k.box(x,-.21,Z+.29,.15,.12,1.52,wood,.02);
  for(const z of [Z-.24,Z+.82]){
   k.rod(x,-.46,z,x,.69,z,.068,wood,{s:8});
   for(const y of [.07,.6])k.cyl(x,y,z,.081,.043,gold,{s:8});
   if(z<Z)k.ball(x,.72,z,.089,.084,.089,gold,8)
  }
  k.tube([[x,.61,Z-.24],[x,.45,Z+.28],[x,.61,Z+.82]],.023,0xffdeb1,{steps:7});
  const z=Z+.82;
  k.lathe(x,.65,z,[[.07,0],[.17,.052],[.14,.09]],jade,8);
  k.lathe(x,.74,z,[[.115,0],[.145,.18],[.1,.25]],[0xffdb87,'glow'],8);
  k.lathe(x,.97,z,[[.21,0],[.205,.035],[.12,.087],[.065,.17],[0,.21]],jade,8);
  k.cyl(x,.968,z,.211,.019,gold,{s:8});k.ball(x,1.17,z,.05,.06,.05,gold,8)
 }
 yield;
 const hard=kit(47,thin?.65:grade(false,1.5)>1?1.5:.8);out.userData.seats=home.bare?[]:growRim(k,hard,home,level,X,Z,thin);yield;
 growTerraces(k,hard,home,level,Z,thin);yield;
 addShapes(out,k,{...paint,solid:paint.leaf||paint.solid},solidOnly);yield;
 addShapes(out,hard,paint,solidOnly);
 return out
}
// The rock keeps a little violet light of its own, or it would be black at night.
const rocks={},dim=0x201d3a;
const rockMat=low=>rocks[low?1:0]??=dress(low?new T.MeshLambertMaterial({vertexColors:true,emissive:dim}):new T.MeshStandardMaterial({vertexColors:true,emissive:dim,roughness:.95,metalness:0,flatShading:true,envMapIntensity:.6}),{air:'rim'});

// ---- Lamp light and contact shadows, seen from above -----------------------
const warm=[1,.74,.42],hue={neon:[1,.36,.62],lava:[1,.45,.36],aquarium:[.42,.82,1],fishtank:[.42,.82,1],longden:[1,.46,.28],longdenday:[1,.6,.34],lampmush:[1,.55,.5],fairy:[1,.78,.6],tv:[.5,.72,1],retrotv:[.6,.78,1],deskgame:[.66,.5,1],arcade:[.8,.5,1],xmastree:[1,.78,.5],shower:[1,1,1],vending:[.75,.88,1],
 bjelly:[1,.55,.85],bcoral:[1,.6,.62],bseahorse:[.7,.92,1],barch:[.42,.82,1],bdolphin:[.5,.88,1],tbutter:[.62,.86,1],ttree:[1,.62,.9],tgate:[1,.72,.88],glan:[1,.42,.34],pbook:[.8,.62,1],pcrystal:[.76,.5,1],pcauld:[.55,1,.42],pshelf:[.86,.7,1],pmirror:[.5,.86,1],
 ilamp:[.62,.88,1],iswan:[.62,.88,1],ichand:[.72,.9,1],ithrone:[.62,.86,1],icastle:[.7,.88,1],rlan:[1,.52,.34],spod:[.5,.88,1],sbed:[.5,.88,1],sdesk:[.5,.82,1],sufo:[.6,1,.76],sgate:[.62,.52,1],hbed:[1,.74,.84],hphoenix:[1,.56,.26],
 zgeode:[.78,.56,1],zrose:[1,.6,.72],zglobe:[.66,.6,1],zvanity:[1,.8,.86],zspiral:[.9,.92,1],zcase:[.9,.92,1],ymoonway:[.6,.78,1],ybells:[.74,.72,1],yshroom:[.56,.9,1],ycrystal:[.76,.58,1],ylotus:[1,.74,.66],yrain:[.86,.84,1],yfount:[.62,.88,1],yisle:[.72,.88,1],
 zfiber:[.72,.7,1],zneon:[1,.5,.78],zplume:[1,.8,.84],zbubble:[.6,.84,1],zblossom:[1,.68,.84],zwhale:[.6,.74,1],zhearth:[1,.6,.5],zreef:[.42,.84,1],yjewel:[.78,.72,1],ytorch:[1,.64,.3],yfirepit:[1,.58,.3],ytunnel:[1,.78,.88],ydandel:[.96,.94,1],yjets:[.6,.86,1],ydome:[.8,.8,1],
 zlive:[1,.76,.72],zveil:[.62,.8,1],zonyx:[1,.7,.38],zbanquet:[1,.82,.58],zlotustub:[1,.72,.82],zjelly:[.5,.62,1],zcosmos:[.74,.66,1],zswanbed:[1,.84,.8],yglow:[.6,.88,1],yorb:[.68,.62,1],ykois:[1,.74,.42],yphgate:[1,.68,.42],yboat:[1,.64,.4],yprism:[.88,.76,1],yunicorn:[.86,.84,1],
 wpool:[.42,.88,1],wslide:[.42,.88,1],wlagoon:[.44,.94,.94],winfin:[.5,.62,1],wsky:[.44,.86,1],wmoon:[.62,.76,1],wroyal:[.5,.9,.86],wneon:[.86,.5,1],yspark:[1,.78,.5],yskyl:[.62,.8,1],yscope:[.72,.66,1],wspa:[.8,.68,1],wlotus:[1,.66,.8]};
const reach={candles:2.6,lampmush:3,lava:2.8,neon:3.6,halloween:3,chandelier:6.6,postlamp:6,gardenlamp:3.6,campfire:5.5,fireplace:5.5,
 tjar:2.8,pcrystal:2.8,pbook:3,ktrain:5.5,hgate:5.5,hcarousel:6.5,hwheel:7,barch:5.6,bdolphin:5.6,tbutter:6,ttree:7,gtree:6.4,gmoon:6.8,pdragon:5.6,ichand:6.8,icastle:6.4,rlan:6.6,rdragon:6.2,splanet:6.4,sgate:6.4,hchand:7,hphoenix:6,hpalace:7,
 zstars:2.8,zgeode:2.6,zrose:2.4,zglobe:2.8,zcandle:3.2,zmoon:5.4,zspiral:7,ymoonway:2.8,yfence:2.4,ybells:3.4,yshroom:4.2,ystreet:6,ystring:6,ylantern:6,ymoon:5.6,yarch:6,ydeer:5.4,yfount:5.6,ytree:7.4,yisle:6.4,
 zfiber:3,zneon:3.8,zbubble:4.6,zblossom:6,zcourt:7.4,zwhale:6,zhearth:6,zreef:5.6,yjewel:3.2,ytorch:5.4,ymoons:4.8,yfirepit:6.4,ytunnel:6.6,ydandel:6.6,yjets:6.4,ydome:6,
 zlive:3.6,zcrane:5.6,zveil:5.4,zonyx:5,zbanquet:4.6,zlotustub:4,zjelly:5.6,ztome:5.4,zcosmos:7.6,zswanbed:5,yglow:3,yorb:7,ywings:6.4,ykois:6.4,yclock:7.6,yphgate:6.8,yboat:6,yprism:7.4,yunicorn:6.4,yorangery:7,wpool:5.6,wslide:5.6,wlagoon:5.8,winfin:6,wsky:5.8,wmoon:6,wroyal:6,wneon:6,yloft:6,ycine:5.6,yspark:4,yskyl:5.6,yscope:5.4,wspa:4.6,wlotus:2.4,wpalm:5.4};
// Where the light of a lamp falls, how far it goes and its colour.
export function lampOf(it){
 const a=it.r*Math.PI/180,ahead=kindAt(it)==='w'?.3:0;
 return {reach:(reach[it.id]||4.6)*Math.sqrt(it.s/100),color:hue[it.id]||warm,x:it.x+Math.sin(a)*ahead,z:it.z+Math.cos(a)*ahead}
}
// Without a graphics chip the lawn has no such map. One mesh of soft patches does the
// same for whatever stands in the garden. `skip` is the piece in hand or on the road.
let patchMat=null;
export function gardenShade(home,skip){
 const sets=new Map(),setOf=key=>{if(!sets.has(key))sets.set(key,{pos:[],uv:[],nor:[],idx:[]});return sets.get(key)};
 for(const it of home.items){
  const q=items[it.id];
  if(it.n===skip||it.y>.3||kindAt(it)!=='f'||q.h<.3||isStair(it.id))continue;
  // Key: the floor for a piece on tiles, -1 for one on the lawn. On tiles it lies above most rugs.
  const inside=home.floors[it.f].tiles.has(cell(Math.floor(it.x),Math.floor(it.z)));if(!inside&&it.f)continue;
  const {pos,uv,nor,idx}=setOf(inside?it.f:-1),y=inside?groundAt(home,it.f,it.x,it.z)+.035:-.03;
  const a=it.r*Math.PI/180,c=Math.cos(a),s=Math.sin(a),w0=q.w*it.s/200,d0=q.d*it.s/200,m=Math.min(.32,.06+Math.min(w0,d0)*.5),w=w0*1.1+m,d=d0*1.1+m,n=pos.length/3;
  for(const [x,z] of [[-w,d],[w,d],[w,-d],[-w,-d]]){pos.push(it.x+x*c+z*s,y,it.z-x*s+z*c);uv.push(x>0?1:0,z>0?0:1);nor.push(0,1,0)}
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 if(!sets.size)return null;
 if(!patchMat){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),p=g.createImageData(64,64);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){const r=Math.hypot(Math.max(0,Math.abs(i-31.5)-15),Math.max(0,Math.abs(j-31.5)-15))/16,t=Math.max(0,1-r);p.data.set([24,34,48,255*.34*t*t*(3-2*t)],(j*64+i)*4)}
  g.putImageData(p,0,0);patchMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
 }
 const out=new T.Group();
 for(const [f,{pos,uv,nor,idx}] of sets){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  const m=new T.Mesh(geo,patchMat);m.raycast=()=>{};m.renderOrder=1;m.userData.f=f;out.add(m)
 }
 return out
}
const dense=6;
// The light of one lamp over the ground: what the walls let through, less with every
// step. It stays the same while the lamp and the walls around it do, and most of the
// time goes into it, so the lamps of the last maps are kept.
const pools=new Map();
function poolOf(at,sign,up,lx,lz,R,box,i0,i1,j0,j1){
 const key=[sign,up?1:0,lx,lz,R,box.x,box.z,i0,i1,j0,j1].join(),was=pools.get(key);if(was){pools.delete(key);pools.set(key,was);return was}
 const wide=i1-i0,out=new Float32Array(wide*(j1-j0));
 // First what the walls let through, then a soft edge only where that changes.
 const hard=new Float32Array(wide*(j1-j0)).fill(-1),get=(i,j)=>i<i0||j<j0||i>=i1||j>=j1?-1:hard[(j-j0)*wide+i-i0];
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const x=box.x+(i+.5)/dense,z=box.z+(j+.5)/dense;if(Math.hypot(x-lx,z-lz)<R)hard[(j-j0)*wide+i-i0]=through(at,lx,lz,x,z)}
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
  let pass=get(i,j);if(pass<0)continue;
  const x=box.x+(i+.5)/dense,z=box.z+(j+.5)/dense,far=Math.hypot(x-lx,z-lz),other=v=>v>=0&&v!==pass;
  if(other(get(i-2,j))||other(get(i+2,j))||other(get(i,j-2))||other(get(i,j+2)))pass=lamped(at,lx,lz,x,z,far,pass);
  if(pass)out[(j-j0)*wide+i-i0]=(1-(far/R)**2)**2/(1+(far/1.5)**2)*(up?.8:1.15)*pass
 }
 pools.set(key,out);if(pools.size>260)pools.delete(pools.keys().next().value);return out
}
export function lampPicture(home,rows,box,skip){
 const seen=[],signs=[];
 const W=Math.round(box.w*dense),D=Math.round(box.d*dense),light=new Float32Array(W*D*rows*3),ao=new Float32Array(W*D*rows).fill(1),data=new Uint8Array(W*D*rows*4);
 for(const it of home.items){
  const q=items[it.id];if(it.f>=rows||it.n===skip)continue;
  const row=it.f*D;
  if(kindAt(it)==='f'&&!isStair(it.id)&&it.y<.5){
   // Soft dark ground below and around furniture.
   const a=it.r*Math.PI/180,c=Math.cos(a),s=Math.sin(a),w=q.w*it.s/200,d=q.d*it.s/200,r=Math.hypot(w,d)+.4,deep=Math.min(.54,.26+q.h*.36);
   for(let j=Math.max(0,Math.floor((it.z-r-box.z)*dense));j<Math.min(D,(it.z+r-box.z)*dense);j++)for(let i=Math.max(0,Math.floor((it.x-r-box.x)*dense));i<Math.min(W,(it.x+r-box.x)*dense);i++){
    const x=box.x+(i+.5)/dense-it.x,z=box.z+(j+.5)/dense-it.z,u=Math.abs(x*c-z*s)-w,v=Math.abs(x*s+z*c)-d,off=u>0||v>0?Math.hypot(Math.max(0,u),Math.max(0,v)):Math.max(u,v),t=Math.min(1,Math.max(0,(off+.16)/.46)),k=(row+j)*W+i;
    ao[k]=Math.min(ao[k],1-deep*(1-t*t*(3-2*t)))
   }
  }
  if(!q.lamp||it.off)continue;
  const {reach:R,color,x:lx,z:lz}=lampOf(it);
  // What stands taller than a storey also lights the air above it.
  const j0=Math.max(0,Math.floor((lz-R-box.z)*dense)),j1=Math.min(D,Math.ceil((lz+R-box.z)*dense)),i0=Math.max(0,Math.floor((lx-R-box.x)*dense)),i1=Math.min(W,Math.ceil((lx+R-box.x)*dense)),wide=i1-i0;if(wide<1||j1<=j0)continue;
  for(let up=0,at;up*storey<q.h*it.s/100-.05&&it.f+up<rows&&(at=seen[it.f+up]??=screens(home.floors[it.f+up].walls));up++){
   const sign=signs[it.f+up]??=[...home.floors[it.f+up].walls.values()].map(w=>w.x+' '+w.z+' '+w.d+' '+(!w.o?0:isDoor(w)?2:1)).join('/');
   const pool=poolOf(at,sign,up,lx,lz,R,box,i0,i1,j0,j1);
   for(let j=j0,n=0;j<j1;j++)for(let k=((row+up*D+j)*W+i0)*3,end=k+wide*3;k<end;k+=3,n++){const fall=pool[n];if(fall){light[k]+=color[0]*fall;light[k+1]+=color[1]*fall;light[k+2]+=color[2]*fall}}
  }
 }
 // Corners along the walls are a little darker.
 for(let f=0;f<rows;f++)for(const w of home.floors[f].walls.values())for(let n=0;n<dense;n++)for(let m=0;m<3;m++)for(const s of [-1,1]){
  const u=(w.d?w.z:w.x)*dense+n,v=(w.d?w.x:w.z)*dense+(s<0?-m-1:m),i=Math.round((w.d?v:u)-box.x*dense),j=Math.round((w.d?u:v)-box.z*dense);
  if(i>=0&&j>=0&&i<W&&j<D){const k=(f*D+j)*W+i;ao[k]=Math.min(ao[k],isDoor(w)?1:[.66,.8,.92][m])}
 }
 // Many lamps together stop short of white, and keep their colour.
 // Pale grass shines back more than a floor does, so a garden of lamps gets less.
 // A terrace under the moon is as pale as the garden.
 const open=Array.from({length:rows},(_,f)=>f>0&&!home.floors[f].walls.size&&!home.floors[f+1]?.tiles.size),inside=new Uint8Array(W*D*rows).fill(1),ground=home.floors[0].tiles;
 for(let j=0;j<D;j++)for(let i=0;i<W;i++)if(!ground.has(cell(Math.floor(box.x+(i+.5)/dense),Math.floor(box.z+(j+.5)/dense))))inside[j*W+i]=0;
 for(let k=0;k<ao.length;k++){const m=Math.max(light[k*3],light[k*3+1],light[k*3+2])*.62,[knee,more]=!inside[k]?[.15,.12]:open[Math.floor(k/(W*D))]?[.18,.14]:[.42,.3],soft=m>knee?(knee+more*(1-Math.exp((knee-m)/more)))/m*.62:.62;for(let c=0;c<3;c++)data[k*4+c]=255*Math.sqrt(light[k*3+c]*soft);data[k*4+3]=255*ao[k]}
 const t=new T.DataTexture(data,W,D*rows);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t
}
// A lamp is as wide as a hand, so what a door lets through ends in a soft edge.
function lamped(at,lx,lz,x,z,far,mid){
 if(far<.3)return mid;
 const u=-(z-lz)/far*.17,v=(x-lx)/far*.17;
 return (mid*2+through(at,lx+u,lz+v,x,z)+through(at,lx-u,lz-v,x,z))/4
}
// How much daylight reaches each spot: all of it outside, and within a room what its
// windows, glass doors and panes let in. Kept in the alpha, where the maps of the
// homes beside this one also mean open air (see joined in nest-street.js).
const wideOpen={wide:1.35,archwin:1.1,glassdoor:1.2,arch:1.1};
export function dayPicture(home,rows,box,rooms){
 const W=Math.round(box.w*dense),D=Math.round(box.d*dense),sum=new Float32Array(W*D*rows),data=new Uint8Array(W*D*rows*4).fill(255),inside=(f,x,z)=>!!rooms[f]?.at(x+.5,z+.5)?.inside;
 for(let f=0;f<rows;f++){
  const at=screens(home.floors[f].walls);
  for(const w of home.floors[f].walls.values()){
   const form=w.o?openings[w.o]:null,pane=seeThrough('w'+w.a)&&seeThrough('w'+w.b),here=inside(f,w.x,w.z),there=inside(f,w.x-(w.d?1:0),w.z-(w.d?0:1));
   if(!form&&!pane||here===there)continue;
   const s=here?1:-1,much=pane?.95:form.door&&!wideOpen[form.form]?.4:wideOpen[form.form]||.95,mx=w.x+(w.d?0:.5),mz=w.z+(w.d?.5:0),R=5;
   for(let j=Math.max(0,Math.floor((mz-R-box.z)*dense));j<Math.min(D,(mz+R-box.z)*dense);j++)for(let i=Math.max(0,Math.floor((mx-R-box.x)*dense));i<Math.min(W,(mx+R-box.x)*dense);i++){
    const x=box.x+(i+.5)/dense-mx,z=box.z+(j+.5)/dense-mz,deep=(w.d?x:z)*s,side=w.d?z:x;if(deep<=0||deep>R)continue;
    const k=much*Math.exp(-((side/(.62+deep*.5))**2))*Math.max(0,1-deep/R)/(1+(deep/2)**2);if(k<.01)continue;
    // Not around a corner, and only weakly through one more door.
    sum[(f*D+j)*W+i]+=k*(at.size>4?through(at,mx+(w.d?s*.02:0),mz+(w.d?0:s*.02),x+mx,z+mz):1)
   }
  }
  for(let j=0;j<D;j++)for(let i=0;i<W;i++)if(inside(f,Math.floor(box.x+(i+.5)/dense),Math.floor(box.z+(j+.5)/dense)))data[((f*D+j)*W+i)*4+3]=255*(1-Math.exp(-1.5*sum[(f*D+j)*W+i]))
 }
 const t=new T.DataTexture(data,W,D*rows);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t
}
// How much light gets from one spot to another past the walls between them.
// The walls of a storey as two grids (across x, across z), much quicker to ask than the plan.
function screens(walls){
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const w of walls.values()){x0=Math.min(x0,w.x);x1=Math.max(x1,w.x);z0=Math.min(z0,w.z);z1=Math.max(z1,w.z)}
 const w=Math.max(0,x1-x0+1),d=Math.max(0,z1-z0+1),pass=new Float32Array(w*d*2).fill(1);
 for(const q of walls.values())pass[((q.z-z0)*w+q.x-x0)*2+(q.d?1:0)]=!q.o?0:isDoor(q)?.55:.28;
 return {x:x0,z:z0,w,d,pass,size:walls.size}
}
const past=(at,x,z,d)=>{x-=at.x;z-=at.z;return x<0||z<0||x>=at.w||z>=at.d?1:at.pass[(z*at.w+x)*2+d]};
function through(at,x,z,X,Z){
 const dx=X-x,dz=Z-z,sx=Math.sign(dx),sz=Math.sign(dz);let cx=Math.floor(x),cz=Math.floor(z),left=1,
  tx=dx?((sx>0?cx+1:cx)-x)/dx:9,tz=dz?((sz>0?cz+1:cz)-z)/dz:9;
 while(Math.min(tx,tz)<1){
  if(tx<tz){left*=past(at,sx>0?cx+1:cx,cz,1);cx+=sx;tx+=sx/dx}else{left*=past(at,cx,sz>0?cz+1:cz,0);cz+=sz;tz+=sz/dz}
  if(left<.06)return 0
 }
 return left
}
export {roomsOf,groundAt};
