import * as T from './three.module.min.js';
import {kit,shade} from './nest-kit.js';
import {roofs,roofColors,openings,items} from './nest-data.js';
import {storey,wallHigh,thick,cell,edge,between,roomsOf,holesOf,lotOf,isDoor,groundAt} from './nest-rules.js';
import {skinMaterial,tallPaper,texture} from './nest-skins.js';
import {dress} from './nest-paint.js';
// Turns a plan into walls, floors, a roof and the island below it.
const half=thick/2,trim=0xfbf8f1,tau=Math.PI*2,lowHigh=.3;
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
const outlines={door:doorway,glassdoor:doorway,arch:vault,archdoor:vault,window:rect(.12,.92,.88,2.12),shutter:rect(.24,.92,.76,2.12),wide:rect(.03,.62,.97,2.22),round:arc(.5,1.55,.38,0,tau*23/24,23),archwin:[[.16,.72],[.84,.72],...arc(.5,1.76,.34,0,Math.PI)]};
const opened=form=>form==='arch'||form==='door'||form==='archdoor'||form==='glassdoor';
const cuts=new Map();
// The face of a wall that is one metre long, with its opening cut out.
function face(form,from,to,high){
 const key=[form,from,to,high].join();if(cuts.has(key))return cuts.get(key);
 const hole=form?outlines[form]:null;let ring=rect(from,0,to,high).map(p=>new T.Vector2(...p)),holes=[];
 if(hole&&high>1){
  if(opened(form))ring=[[from,0],[.07,0],...hole.slice(1,-1).reverse(),[.93,0],[to,0],[to,high],[from,high]].map(p=>new T.Vector2(...p));
  else holes=[hole.map(p=>new T.Vector2(...p)).reverse()]
 }else if(opened(form)){
  const out={points:[...rect(from,0,.07,high),...rect(.93,0,to,high)],idx:[0,1,2,0,2,3,4,5,6,4,6,7]};cuts.set(key,out);return out
 }
 const idx=T.ShapeUtils.triangulateShape(ring,holes).flat(),points=[...ring,...holes.flat()].map(p=>[p.x,p.y]);
 // Every triangle faces the same way, whatever the cutter returned.
 for(let i=0;i<idx.length;i+=3){const [a,b,c]=[points[idx[i]],points[idx[i+1]],points[idx[i+2]]];if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}}
 const out={points,idx};cuts.set(key,out);return out
}
const pane=[0xcdeaf5,'glass'];
function frame(k,o,high){
 const {form,color}=openings[o],line=outlines[form],wood=[color,'wood'],d=thick+.07;
 if(high<1){if(opened(form))for(const u of [.07,.93])k.box(u,0,0,.07,high,d,wood,.012);return}
 k.ribbon(line,.05,.035,d,wood,!opened(form)&&form!=='arch');
 if(form==='window'||form==='shutter'||form==='wide'||form==='archwin'){
  const [a,b]=line[0],c=line[1][0],top=Math.max(...line.map(p=>p[1]));
  k.box((a+c)/2,b,0,c-a,.05,d+.05,wood,.012);k.box(.5,b,0,.035,top-b,.05,wood,.008);k.box((a+c)/2,b+(top-b)*.56,0,c-a,.035,.05,wood,.008);
  k.box((a+c)/2,b-.05,0,c-a+.14,.05,d+.14,wood,.014)
 }
 if(form==='round'){k.box(.5,1.17,0,.035,.76,.05,wood,.008);k.box(.5,1.533,0,.76,.035,.05,wood,.008)}
 if(!opened(form))k.at(0,0,0,()=>k.poly(line,0,pane));
 if(form==='shutter')for(const s of [-1,1])for(const z of [-1,1])k.at(.5+s*.39,.92,z*(half+.025),()=>{k.box(0,0,0,.2,1.2,.035,wood,.01);for(let i=0;i<8;i++)k.box(0,.08+i*.135,z*.018,.15,.09,.014,[shade(color,-.14),'wood'],.004)})
}
// Leaves hang on their left side, so that they can swing open for a visitor.
const leaves=new Map();
export function doorLeaf(o){
 if(leaves.has(o))return leaves.get(o);
 const {form,color}=openings[o],k=kit(5);
 if(form==='arch')return null;
 const c=[color,'wood'],dark=[shade(color,-.16),'wood'],light=[shade(color,.14),'wood'],brass=[0xf0b94a,'metal'];
 if(form==='glassdoor'){
  for(const x of [.035,.725])k.box(x,.02,0,.07,2.05,.045,c,.01);for(const [y,h] of [[.02,.2],[1.98,.09],[.95,.06]])k.box(.38,y,0,.72,h,.045,c,.01);k.box(.38,.2,0,.68,1.8,.012,pane,.002)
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

// ---- Walls -----------------------------------------------------------------
// `tall(w)` says which walls stand at full height in the current view.
export function buildWalls(home,f,rooms,{tall,paint,low}){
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
  const mid=(from+to)/2,len=to-from,ry=d?-Math.PI/2:0;
  k.at(x,0,z,{ry},()=>{
   if(!(form&&opened(form)&&!up))k.box(mid,high-.012,0,len,.035,thick+.012,up?trim:0xf2ebdf,.008);
   else for(const [a,b] of [[from,.07],[.93,to]])k.box((a+b)/2,high-.012,0,b-a,.035,thick+.012,0xf2ebdf,.008);
   for(const s of [-1,1]){
    const cx=d?(s<0?x:x-1):x,cz=d?z:(s<0?z-1:z),indoor=inside(cx,cz),h=indoor?.1:.16,deep=indoor?.022:.035,c=indoor?trim:0xd9cfbf,side=d?-s:s;
    for(const [a,b] of form&&opened(form)?[[from,.05],[.95,to]]:[[from,to]])if(b-a>.01)k.box((a+b)/2,0,(d?-side:side)*(half+deep/2),b-a,h,deep,c,.008);
    if(up&&indoor)k.box(mid,wallHigh-.07,(d?-side:side)*(half+.014),len,.055,.028,trim,.01)
   }
   if(form)frame(k,o,high)
  });
  if(isDoor(w)&&up&&openings[o].form!=='arch'){
   const hinge=new T.Group(),parts=doorLeaf(o);hinge.position.set(...spot(.12,0,0));hinge.rotation.y=ry;
   for(const key in parts){const m=new T.Mesh(parts[key],paint[key]);m.userData.shared=true;m.castShadow=key==='solid';m.receiveShadow=true;hinge.add(m)}
   hinge.userData={wall:w,rest:ry,swing:0};out.add(hinge);doors.push(hinge)
  }
 }
 all.each((key,s)=>out.add(s.mesh(skinMaterial(key,low))));
 for(const [key,g] of Object.entries(k.finish(false))){const m=new T.Mesh(g,paint[key]);m.castShadow=key==='solid';m.receiveShadow=true;out.add(m)}
 out.userData.doors=doors;out.userData.tiles=tiles;return out
}

// ---- Floors ----------------------------------------------------------------
export function buildFloor(home,f,{low,paint}){
 const out=new T.Group(),at=home.floors[f].tiles,holes=holesOf(home,f),all=sheets(),k=kit(f+9),up=f>0,deep=up?.1:.12;
 const has=(x,z)=>at.has(cell(x,z))&&!holes.has(cell(x,z));
 out.position.y=f*storey;
 for(const {x,z,id} of at.values()){
  if(!has(x,z))continue;
  all.of('f'+id).quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],[0,1,0],[x/2,-(z+1)/2,(x+1)/2,-(z+1)/2,(x+1)/2,-z/2,x/2,-z/2]);
  if(up)all.of('ceiling').quad([x,-deep,z],[x+1,-deep,z],[x+1,-deep,z+1],[x,-deep,z+1],[0,-1,0],[0,0,1,0,1,1,0,1]);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!has(x+dx,z+dz)){
   const w=dx?.05:1,d=dz?.05:1;k.box(x+.5+dx*.485,-deep,z+.5+dz*.485,w,deep+.004,d,up?trim:0xd9d0c0,.012)
  }
 }
 all.each((key,s)=>out.add(s.mesh(skinMaterial(key,low))));
 for(const [key,g] of Object.entries(k.finish(false))){const m=new T.Mesh(g,paint[key]);m.castShadow=m.receiveShadow=true;out.add(m)}
 return out
}

// ---- Roof ------------------------------------------------------------------
const roofMats=new Map();
function shingles(form,tint){
 const c=document.createElement('canvas'),N=256;c.width=c.height=N;const g=c.getContext('2d');
 g.fillStyle='#c9c9c9';g.fillRect(0,0,N,N);
 const rows=8,h=N/rows,w=32;
 for(let j=-1;j<=rows;j++)for(let i=-1;i<9;i++){
  const x=i*w+(j%2?w/2:0),y=j*h,k=236-((i*5+j*3+24)%5)*7;
  g.fillStyle='rgb('+k+','+k+','+k+')';g.beginPath();
  if(form==='mansard'||form==='steep')g.rect(x+1,y,w-2,h+3);else{g.moveTo(x+1,y);g.lineTo(x+w-1,y);g.lineTo(x+w-1,y+h*.5);g.arc(x+w/2,y+h*.52,w/2-1,0,Math.PI);g.closePath()}
  g.fill();g.strokeStyle='rgba(60,50,60,.28)';g.lineWidth=1.6;g.stroke()
 }
 // The renderer without a GPU shows a texture as it is, so its colour is painted in.
 if(tint){g.globalCompositeOperation='multiply';g.fillStyle=tint;g.fillRect(0,0,N,N)}
 return c
}
function roofMaterial(style,color,low){
 const id=style+':'+color+low;if(roofMats.has(id))return roofMats.get(id);
 const tone=roofColors[color][1],o={map:texture(shingles(roofs[style].form,low&&tone)),color:low?0xffffff:tone,side:T.DoubleSide};
 const m=dress(low?new T.MeshLambertMaterial(o):new T.MeshStandardMaterial({...o,roughness:.72,metalness:0,envMapIntensity:.6}));roofMats.set(id,m);return m
}
export function forgetRoofs(){for(const m of roofMats.values()){m.map.dispose();m.dispose()}roofMats.clear();for(const parts of leaves.values())for(const g of Object.values(parts))g.dispose();leaves.clear()}
// Squares that need a roof: indoors, with no floor above them.
export function roofCells(home,f,rooms){
 const above=home.floors[f+1]?.tiles,out=[];
 for(const r of rooms.list)if(r.inside)for(const [x,z] of r.cells)if(home.floors[f].tiles.has(cell(x,z))&&!above?.has(cell(x,z)))out.push([x,z]);
 return out
}
const Q=4,over=.5; // quarter metres; how far the eaves reach out
const rise={hip:d=>d*.66,steep:d=>Math.min(5,d*1.45),mansard:d=>d<.85?d*1.75:1.4875+(d-.85)*.34,curve:d=>d*.4+Math.min(d,3.4)**2*.12};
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
export function buildRoof(home,f,rooms,{low,paint}){
 const cells=roofCells(home,f,rooms),out=new T.Group();if(!cells.length)return out;
 out.position.y=f*storey+wallHigh;
 const [style,color]=home.roof,form=roofs[style].form,k=kit(4),has=new Set(cells.map(([x,z])=>cell(x,z))),tint=Number.parseInt(roofColors[color][1].slice(1),16);
 const outside=[];
 for(const [x,z] of cells)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!has.has(cell(x+dx,z+dz)))outside.push([x,z,dx,dz]);
 const all=sheets();
 if(form==='flat'){
  for(const [x,z] of cells)all.of('f3').quad([x,.1,z+1],[x+1,.1,z+1],[x+1,.1,z],[x,.1,z],[0,1,0],[x/2,-(z+1)/2,(x+1)/2,-(z+1)/2,(x+1)/2,-z/2,x/2,-z/2]);
  for(const [x,z,dx,dz] of outside){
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
   if(form==='curve'){
    // The corners of a temple roof turn up.
    const tips=[];
    for(let j=0;j<=D;j++)for(let i=0;i<=W;i++)if(full(i,j)+full(i-1,j)+full(i,j-1)+full(i-1,j-1)===1)tips.push([i,j]);
    for(let j=0;j<=D;j++)for(let i=0;i<=W;i++){let up=0;for(const [a,b] of tips)up=Math.max(up,1-Math.hypot(a-i,b-j)/7);if(up>0)h[j*V+i]+=up*up*.62}
   }
  }
  const drop=(form==='gable'?(over-.12)*slope:form==='dome'?.1:rise[form](over-.12))-.04;
  for(let i=0;i<h.length;i++)h[i]-=drop;
  const H=(i,j)=>h[Math.min(D,Math.max(0,j))*V+Math.min(W,Math.max(0,i))],round=form==='dome'||form==='curve';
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
    const u=i+dx,v=j+dz;if(u>=0&&v>=0&&u<W&&v<D&&sq[v*W+u])continue;
    all.of('w1').quad([a[0],a[1]-.12,a[2]],[b[0],b[1]-.12,b[2]],b,a,[dx,0,dz],[0,0,.1,0,.1,.06,0,.06])
   }
  }
  const m=skin.mesh(roofMaterial(style,color,low));out.add(m);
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
  for(const it of home.items)if(items[it.id].tags.includes('fire')&&it.f===f&&has.has(cell(Math.floor(it.x),Math.floor(it.z)))){
   const y=H(Math.round((it.x-X)*Q),Math.round((it.z-Z)*Q));k.box(it.x,y-.5,it.z,.42,1.25,.42,0xb8634a,.02);k.box(it.x,y+.72,it.z,.52,.1,.52,trim,.02);k.cyl(it.x,y+.8,it.z,.09,.16,0x8a5a3b)
  }
  if(form==='steep'||form==='dome'||form==='curve'){let best=0;for(let i=0;i<h.length;i++)if(h[i]>h[best])best=i;const px=X+best%V/Q,pz=Z+Math.floor(best/V)/Q;k.lathe(px,h[best]-.05,pz,[[.09,0],[.05,.1],[.1,.2],[.1,.28],[.03,.42],[0,.62]],[0xf0b94a,'metal'],12)}
 }
 all.each((key,s)=>out.add(s.mesh(skinMaterial(key,low))));
 for(const [key,g] of Object.entries(k.finish(false))){const m=new T.Mesh(g,paint[key]);m.castShadow=m.receiveShadow=true;out.add(m)}
 return out
}

// ---- The island in the sky -------------------------------------------------
export function buildIsland(home,level,{low,paint}){
 const lot=lotOf(level),out=new T.Group(),X=lot.w/2+1.5,Z=lot.d/2+1.5,R=2.6,ring=[],k=kit(31);
 for(const [cx,cz,a] of [[X-R,Z-R,0],[X-R,R-Z,1],[R-X,R-Z,2],[R-X,Z-R,3]])for(let i=0;i<=9;i++){const t=(a+i/9)*Math.PI/2;ring.push([cx+Math.sin(t)*R,cz+Math.cos(t)*R])}
 const top=new Sheet(),flat=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]).flat();
 for(const [x,z] of ring){top.pos.push(x,-.05,z);top.nor.push(0,1,0);top.uv.push(x/2,-z/2)}
 for(let i=0;i<flat.length;i+=3){const [a,b,c]=[ring[flat[i]],ring[flat[i+1]],ring[flat[i+2]]],up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>0;top.idx.push(flat[i],flat[i+(up?1:2)],flat[i+(up?2:1)])}
 const lawn=top.mesh(skinMaterial('g'+home.ground,low));lawn.castShadow=false;out.add(lawn);
 // Layers of soil and rock that taper into nothing.
 const grass=[0x7fbf5c,0xc9a24c,0xe6eef6,0xe8cf97,0x7fbf5c][home.ground]??0x7fbf5c;
 const layers=[[1,-.05,grass],[1.007,-.075,grass],[1.012,-.32,grass],[.985,-.42,0xb98a5a],[.955,-1.15,0x9c6f49],[.9,-1.22,0x9aa0a4],[.74,-2.35,0x858c93],[.5,-3.5,0x747c85],[.2,-4.6,0x666e78],[0,-5.2,0x5c646e]];
 const pos=[],rgb=[],c=new T.Color();let roll=11;const rnd=()=>(roll=roll*16807%2147483647)/2147483647,rows=layers.map(([s,y,col],j)=>ring.map(([x,z])=>[x*s*(j>4?.94+rnd()*.12:1),y+(j>4?(rnd()-.5)*.5:0),z*s*(j>4?.94+rnd()*.12:1),col]));
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<ring.length;i++){
  const n=(i+1)%ring.length,a=rows[j][i],b=rows[j][n],d=rows[j+1][i],e=rows[j+1][n];
  for(const [p,q,r] of [[a,d,b],[b,d,e]])for(const v of [p,q,r]){pos.push(v[0],v[1],v[2]);c.setHex(rows[j+1][i][3]).multiplyScalar(.94+.1*((i*7+j)%5)/5);rgb.push(c.r,c.g,c.b)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
 const rock=new T.Mesh(g,rockMat(low));out.add(rock);
 for(let i=0;i<26;i++){
  const p=ring[Math.floor(i/26*ring.length)],s=.93+.05*rnd();if(Math.abs(p[0])<1.6&&p[1]>0)continue;
  if(i%3)k.crown(p[0]*s,-.05,p[1]*s,[[0,.12,0,.24],[.2,.08,.1,.17],[-.18,.07,.08,.16]],home.ground===2?0xeef4fa:home.ground===1?0xd8a848:0x6fb457,8);else k.ball(p[0]*s,.02,p[1]*s,.2,.15,.18,0xb4b1a8,8)
 }
 // The jetty where guests step off a cloud.
 for(let i=0;i<4;i++)k.box(0,-.09,Z-.2+i*.32,1.7,.07,.28,[0xc08d58,'wood'],.014);
 for(const s of [-1,1]){k.rod(s*.86,-.5,Z+.8,s*.86,.72,Z+.8,.05,[0x9a6b45,'wood']);k.rod(s*.86,-.2,Z-.24,s*.86,.72,Z-.24,.05,[0x9a6b45,'wood']);k.tube([[s*.86,.6,Z-.24],[s*.86,.5,Z+.28],[s*.86,.6,Z+.8]],.018,0xf0dfb8,{steps:8});k.ball(s*.86,.76,Z+.8,.075,.075,.075,[0xffdf8a,'glow'],10)}
 for(const [key,q] of Object.entries(k.finish(false))){const m=new T.Mesh(q,paint[key]);m.receiveShadow=true;m.castShadow=key==='solid';out.add(m)}
 return out
}
const rocks={};
const rockMat=low=>rocks[low?1:0]??=low?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,flatShading:true,envMapIntensity:.6});

// ---- Lamp light and contact shadows, seen from above -----------------------
const warm=[1,.74,.42],hue={neon:[1,.36,.62],lava:[1,.45,.36],aquarium:[.42,.82,1],fishtank:[.42,.82,1],longden:[1,.46,.28],longdenday:[1,.6,.34],lampmush:[1,.55,.5],fairy:[1,.78,.6],tv:[.5,.72,1],retrotv:[.6,.78,1],deskgame:[.66,.5,1],arcade:[.8,.5,1],xmastree:[1,.78,.5],shower:[1,1,1],vending:[.75,.88,1],
 bjelly:[1,.55,.85],bcoral:[1,.6,.62],bseahorse:[.7,.92,1],barch:[.42,.82,1],bdolphin:[.5,.88,1],tbutter:[.62,.86,1],ttree:[1,.62,.9],tgate:[1,.72,.88],glan:[1,.42,.34],pbook:[.8,.62,1],pcrystal:[.76,.5,1],pcauld:[.55,1,.42],pshelf:[.86,.7,1],pmirror:[.5,.86,1],
 ilamp:[.62,.88,1],iswan:[.62,.88,1],ichand:[.72,.9,1],ithrone:[.62,.86,1],icastle:[.7,.88,1],rlan:[1,.52,.34],spod:[.5,.88,1],sbed:[.5,.88,1],sdesk:[.5,.82,1],sufo:[.6,1,.76],sgate:[.62,.52,1],hbed:[1,.74,.84],hphoenix:[1,.56,.26]};
const reach={candles:2.6,lampmush:3,lava:2.8,neon:3.6,halloween:3,chandelier:6.6,postlamp:6,gardenlamp:3.6,campfire:5.5,fireplace:5.5,
 tjar:2.8,pcrystal:2.8,pbook:3,ktrain:5.5,hgate:5.5,hcarousel:6.5,hwheel:7,barch:5.6,bdolphin:5.6,tbutter:6,ttree:7,gtree:6.4,gmoon:6.8,pdragon:5.6,ichand:6.8,icastle:6.4,rlan:6.6,rdragon:6.2,splanet:6.4,sgate:6.4,hchand:7,hphoenix:6,hpalace:7};
const dense=6;
export function lampPicture(home,rows,box,skip){
 const W=Math.round(box.w*dense),D=Math.round(box.d*dense),light=new Float32Array(W*D*rows*3),ao=new Float32Array(W*D*rows).fill(1),data=new Uint8Array(W*D*rows*4);
 for(const it of home.items){
  const q=items[it.id];if(it.f>=rows||it.n===skip)continue;
  const row=it.f*D;
  if((q.kind==='f'&&it.id!=='stairs')){
   // Soft dark ground below and around furniture.
   const a=it.r*Math.PI/180,c=Math.cos(a),s=Math.sin(a),w=q.w*it.s/200,d=q.d*it.s/200,r=Math.hypot(w,d)+.4,deep=Math.min(.42,.2+q.h*.3);
   for(let j=Math.max(0,Math.floor((it.z-r-box.z)*dense));j<Math.min(D,(it.z+r-box.z)*dense);j++)for(let i=Math.max(0,Math.floor((it.x-r-box.x)*dense));i<Math.min(W,(it.x+r-box.x)*dense);i++){
    const x=box.x+(i+.5)/dense-it.x,z=box.z+(j+.5)/dense-it.z,u=Math.abs(x*c-z*s)-w,v=Math.abs(x*s+z*c)-d,off=u>0||v>0?Math.hypot(Math.max(0,u),Math.max(0,v)):Math.max(u,v),t=Math.min(1,Math.max(0,(off+.16)/.46)),k=(row+j)*W+i;
    ao[k]=Math.min(ao[k],1-deep*(1-t*t*(3-2*t)))
   }
  }
  if(!q.lamp||it.off)continue;
  const R=(reach[it.id]||4.6)*Math.sqrt(it.s/100),color=hue[it.id]||warm,a=it.r*Math.PI/180,ahead=q.kind==='w'?.3:0,lx=it.x+Math.sin(a)*ahead,lz=it.z+Math.cos(a)*ahead;
  // What stands taller than a storey also lights the air above it.
  for(let up=0,at;up*storey<q.h*it.s/100-.05&&it.f+up<rows&&(at=home.floors[it.f+up].walls);up++)for(let j=Math.max(0,Math.floor((lz-R-box.z)*dense));j<Math.min(D,(lz+R-box.z)*dense);j++)for(let i=Math.max(0,Math.floor((lx-R-box.x)*dense));i<Math.min(W,(lx+R-box.x)*dense);i++){
   const x=box.x+(i+.5)/dense,z=box.z+(j+.5)/dense,far=Math.hypot(x-lx,z-lz);if(far>=R)continue;
   const pass=through(at,lx,lz,x,z);if(!pass)continue;
   const fall=(1-(far/R)**2)**2/(1+(far/1.5)**2)*(up?.8:1.15)*pass,k=((row+up*D+j)*W+i)*3;
   light[k]+=color[0]*fall;light[k+1]+=color[1]*fall;light[k+2]+=color[2]*fall
  }
 }
 // Corners along the walls are a little darker.
 for(let f=0;f<rows;f++)for(const w of home.floors[f].walls.values())for(let n=0;n<dense;n++)for(let m=0;m<3;m++)for(const s of [-1,1]){
  const u=(w.d?w.z:w.x)*dense+n,v=(w.d?w.x:w.z)*dense+(s<0?-m-1:m),i=Math.round((w.d?v:u)-box.x*dense),j=Math.round((w.d?u:v)-box.z*dense);
  if(i>=0&&j>=0&&i<W&&j<D){const k=(f*D+j)*W+i;ao[k]=Math.min(ao[k],isDoor(w)?1:[.74,.86,.95][m])}
 }
 // Many lamps together stop short of white, and keep their colour.
 for(let k=0;k<ao.length;k++){const m=Math.max(light[k*3],light[k*3+1],light[k*3+2])*.62,soft=m>.42?(.42+.3*(1-Math.exp((.42-m)/.3)))/m*.62:.62;for(let c=0;c<3;c++)data[k*4+c]=255*Math.sqrt(light[k*3+c]*soft);data[k*4+3]=255*ao[k]}
 const t=new T.DataTexture(data,W,D*rows);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t
}
// How much light gets from one spot to another past the walls between them.
function through(at,x,z,X,Z){
 const dx=X-x,dz=Z-z,sx=Math.sign(dx),sz=Math.sign(dz);let cx=Math.floor(x),cz=Math.floor(z),left=1,
  tx=dx?((sx>0?cx+1:cx)-x)/dx:9,tz=dz?((sz>0?cz+1:cz)-z)/dz:9;
 while(Math.min(tx,tz)<1){
  let w;
  if(tx<tz){w=at.get(edge(sx>0?cx+1:cx,cz,1));cx+=sx;tx+=sx/dx}else{w=at.get(edge(cx,sz>0?cz+1:cz,0));cz+=sz;tz+=sz/dz}
  if(w){if(!w.o)return 0;left*=isDoor(w)?.55:.28;if(left<.06)return 0}
 }
 return left
}
export {roomsOf,groundAt};
