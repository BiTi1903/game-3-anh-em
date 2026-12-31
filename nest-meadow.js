import * as T from './three.module.min.js?v=163d41939a02';
import {kit,shade} from './nest-kit.js?v=163d41939a02';
import {grounds} from './nest-data.js?v=163d41939a02';
import {lotOf} from './nest-rules.js?v=163d41939a02';
import {isDark} from './nest-dusk.js?v=163d41939a02';
import {dress} from './nest-paint.js?v=163d41939a02';
import {skinCanvas,texture} from './nest-skins.js?v=163d41939a02';
import {rimLights} from './nest-rim.js?v=163d41939a02';
import {terraceLights} from './nest-terraces.js?v=163d41939a02';
import {frontDoors,yardMap,yardPath,yardStamp,yardWays,squareLamps,onWay,wayLamps,yardLights,themeOf} from './nest-ways.js?v=163d41939a02';
import {layPath} from './nest-lanes.js?v=163d41939a02';
// What makes the lawn of Tổ Ấm a garden: tufts of grass and flowers in drifts, a few
// stones, and the way from the jetty to the front door. All of it keeps clear of
// floors and furniture and is never in anybody's way.
const lawns=[
 {grass:[0x74b14f,0x8fcb60,0x62a04a],bloom:[0xffffff,0xffd86b,0xff9fb8],much:1},{grass:[0xc9a047,0xdcb75c,0xb98a3c],bloom:[0xe8743b,0xffd27a,0xb8503c],much:.9},{grass:[0xcfdde8,0xb9ccd9],bloom:[],much:.16},{grass:[0xcdb878,0xb7a869],bloom:[],much:.2},
 {grass:[0x86c25a,0xa1d670,0x6fb04e],bloom:[0xff8fb0,0xffffff,0xffcf57,0xb79bff],much:1.15,flowers:1.8},{grass:[0x4faa7a,0x63c08e],bloom:[0xc7a4ff,0xff9ecb,0x9ff0e0],much:.9,flowers:1.3},{grass:[],bloom:[],much:0},{grass:[0xb97a3e,0xc98c48],bloom:[0xd9502f,0xf0a03c],much:.6},
 {grass:[0x1f7a70,0x2d9184],bloom:[0x9fe8ff,0xd9b8ff,0xfff3b0],much:.9,flowers:1.4},{grass:[0x64a94a,0x78bb58],bloom:[0xffb3cf,0xffffff,0xff86ae],much:.8,flowers:1.2},{grass:[0x5f9a4a,0x76ad58],bloom:[0xa77bf0,0xc3a2ff,0x8355d0],much:.7,flowers:1.8},{grass:[],bloom:[],much:0}
];
const triangle=(pos,nor,rgb,a,b,c,n,col)=>{for(const p of [a,b,c,a,c,b]){pos.push(...p);nor.push(...n);rgb.push(...(Array.isArray(col[0])?p[1]>.02?col[1]:col[0]:col))}};
function shape(make){
 const pos=[],nor=[],rgb=[],srf=[];make((a,b,c,n,col)=>triangle(pos,nor,rgb,a,b,c,n,col));
 for(let i=0;i<pos.length/3;i++)srf.push(.9,0,0);
 const g=new T.BufferGeometry();for(const [k,v] of [['position',pos],['normal',nor],['color',rgb],['surf',srf]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));return g
}
let made=null;
const shapes=()=>made??={
 // Every blade leans outwards and is darker at its foot.
 tuft:shape(tri=>{for(let i=0;i<8;i++){const a=i*2.4,l=.1+.1*((i*37)%10)/10,h=.14+.12*((i*53)%10)/10,x=Math.sin(a)*.05,z=Math.cos(a)*.05,w=.017,u=[Math.cos(a)*w,-Math.sin(a)*w];tri([x-u[0],-.02,z-u[1]],[x+u[0],-.02,z+u[1]],[x+Math.sin(a)*l,h,z+Math.cos(a)*l],[0,1,0],[[.62,.66,.6],[1.12,1.1,1]])}}),
 bloom:shape(tri=>{for(let f=0;f<3;f++){const a=f*2.1+.4,X=Math.sin(a)*(.05+f*.045),Z=Math.cos(a)*(.05+f*.045),Y=.2+f*.035-.02*f*f,r=.068-.008*f;
  for(let i=0;i<5;i++){const b=i/5*Math.PI*2+f,c=.5;tri([X,Y,Z],[X+Math.sin(b-c)*r,Y+.012,Z+Math.cos(b-c)*r],[X+Math.sin(b+c)*r,Y+.012,Z+Math.cos(b+c)*r],[0,1,0],[1,1,1])}
  for(let i=0;i<3;i++){const b=i/3*Math.PI*2;tri([X,Y+.024,Z],[X+Math.sin(b)*.018,Y+.016,Z+Math.cos(b)*.018],[X+Math.sin(b+2.1)*.018,Y+.016,Z+Math.cos(b+2.1)*.018],[0,1,0],[1,.72,.2])}}}),
 stone:(()=>{const g=new T.IcosahedronGeometry(1,1);g.scale(.11,.055,.09);const p=g.attributes.position,n=p.count;g.deleteAttribute('uv');g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));g.setAttribute('surf',new T.Float32BufferAttribute(Array.from({length:n*3},(_,i)=>i%3?0:.85),3));return g})()
};
const grown={},grassMat=low=>grown[low?1:0]??=dress(low?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,envMapIntensity:.4}),{surf:true,air:'leaf',sway:'grass'});
// Floors that a way wears, from trodden earth to marble: picture, tint, edge.
const pave=level=>level<3?['f22',[.62,.43,.27]]:level<4?['f22',[.72,.53,.35]]:level<6?['f22',[.97,.9,.78]]:level<9?['f20',[.98,.94,.86]]:level<12?['f20',[1.08,1.03,.97]]:['f11',[.86,.82,.76]];
const edges={wood:[0xb9ad99,0xe9e1d2],viet:[0xa8674c,0xc98a63],fairy:[0xcdb9c6,0xf6dfe8],royal:[0xe6ddca,0xf7f1e3],crystal:[0xb9d3e6,0xe4f4ff],modern:[0xaab1b9,0xe8ecef],astral:[0x6d6f9c,0x9ea2d8],sea:[0x8fc4c4,0xd6f3ee],phoenix:[0xc98a63,0xf3d9b8]};
const laidMat={};
function wayMat(key,low){return laidMat[key+(low?1:0)]??=dress(low?new T.MeshLambertMaterial({map:texture(skinCanvas(key)),vertexColors:true,transparent:true,depthWrite:false}):new T.MeshStandardMaterial({map:texture(skinCanvas(key)),vertexColors:true,transparent:true,depthWrite:false,roughness:.88,metalness:0,envMapIntensity:.5}),{floor:true,air:'path'})}
// A flat band along a way whose sides fade into the grass.
function band(ways,yard,level,low,rnd,[key,tint]=pave(level),lift=0){
 const pos=[],rgb=[],uv=[],nor=[],idx=[],rough=level<6?.1:.02,soft=level<6?.2:.07,y=-.04+lift;
 for(const w of ways){
  let last=-1;const n=w.points.length;
  for(let i=0;i<n;i++){
   const [x,z]=w.points[i],a=w.points[Math.max(0,i-1)],b=w.points[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,sx=-(b[1]-a[1])/l,sz=(b[0]-a[0])/l,here=yard.at(x,z),hide=here===4&&level>2,base=pos.length/3;
   const L=w.half+(rnd()-.5)*rough,R=w.half+(rnd()-.5)*rough;
   for(const [d,k] of [[-L-soft,0],[-L,1],[L*0,1],[R,1],[R+soft,0]]){const px=x+sx*d,pz=z+sz*d;pos.push(px,y,pz);nor.push(0,1,0);uv.push(px/1.4,-pz/1.4);rgb.push(...tint,hide?0:k)}
   if(last>=0)for(let k=0;k<4;k++)idx.push(last+k,base+k,last+k+1,last+k+1,base+k,base+k+1);
   last=base
  }
  if(w.round){const [cx,cz]=w.points[n-1],base=pos.length/3,N=28,r=w.half*2.6;pos.push(cx,y,cz);nor.push(0,1,0);uv.push(cx/1.4,-cz/1.4);rgb.push(...tint,1);
   for(let q=0;q<2;q++)for(let i=0;i<N;i++){const a=i/N*Math.PI*2,R=r+q*soft,x=cx+Math.sin(a)*R,z=cz+Math.cos(a)*R;pos.push(x,y,z);nor.push(0,1,0);uv.push(x/1.4,-z/1.4);rgb.push(...tint,q?0:1)}
   for(let i=0;i<N;i++){const e=(i+1)%N,a=base+1+i,b=base+1+e;idx.push(base,a,b,a,a+N,b,b,a+N,b+N)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,4));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 // Whichever way a way runs, it looks up.
 for(let i=0;i<idx.length;i+=3){const [a,b,c]=idx.slice(i,i+3),up=(pos[b*3+2]-pos[a*3+2])*(pos[c*3]-pos[a*3])-(pos[b*3]-pos[a*3])*(pos[c*3+2]-pos[a*3+2]);if(up<0){g.index.array[i+1]=c;g.index.array[i+2]=b}}
 const m=new T.Mesh(g,wayMat(key,low));m.receiveShadow=true;m.renderOrder=-.9;return m
}
// Stepping stones, curbs and lamps, in one shape.
function trimmings(k,ways,yard,level,theme,lampsAt,rnd,cpu){
 const [dark,pale]=edges[theme],gold=level>12;
 for(const [n,w] of ways.entries()){
  if(cpu||level>2&&level<6){
   let run=0,side=1;
   for(let i=1;i<w.points.length;i++){const [ax,az]=w.points[i-1],[x,z]=w.points[i],l=Math.hypot(x-ax,z-az);run+=l;if(run<.56)continue;run=0;side=-side;if(yard.at(x,z))continue;
    const sx=-(z-az)/l,sz=(x-ax)/l,r=.2+.07*rnd();k.at(x+sx*side*.11,-.055,z+sz*side*.11,{ry:rnd()*6,s:[1,1,.78+.2*rnd()]},()=>k.cyl(0,0,0,r,.05,shade(cpu?0xc9c5bb:0xb8b2a6,(rnd()-.5)*.24),{top:r*.93,s:9,b:.012}))}
  }
  if(level<6||cpu)continue;const rest=ways.filter((_,m)=>m!==n);
  for(const s of [-1,1]){
   let line=[];const flush=()=>{if(line.length>2)k.tube(line,.052,gold?[pale,'satin']:[dark],{steps:Math.min(90,line.length*2),s:5});if(gold&&line.length>2)k.tube(line.map(([x,y,z])=>[x,y+.045,z]),.018,[0xe2b45c,'gilt'],{steps:Math.min(90,line.length*2),s:5});line=[]};
   for(let i=1;i<w.points.length;i++){
    const [ax,az]=w.points[i-1],[bx,bz]=w.points[i],l=Math.hypot(bx-ax,bz-az)||1,x=bx-(bz-az)/l*s*(w.half+.04),z=bz+(bx-ax)/l*s*(w.half+.04);
    if(yard.at(x,z)||onWay(rest,x,z,.03)||z>lotEnd(yard)){flush();continue}
    line.push([x,-.045,z])
   }
   flush()
  }
 }
 const post={royal:0xf4efe3,crystal:0xdcefff,modern:0x59616c,astral:0x3c3f78,sea:0x2f8d92,phoenix:0x9d3b2c,fairy:0xf3dbe6,viet:0x6e3b2b,wood:0x4a4f5c}[theme],cap=theme==='wood'?0x343945:0xe2b45c;
 for(const [x,z] of lampsAt){k.cyl(x,-.05,z,.075,.05,cap,{s:8});k.cyl(x,0,z,.032,.34,post,{s:7});k.lathe(x,.34,z,[[.05,0],[.078,.05],[.07,.15],[.03,.17]],[theme==='crystal'?0xc9f1ff:theme==='astral'?0xcbbcff:0xffdf96,'glow'],8);k.lathe(x,.5,z,[[.1,0],[.06,.05],[0,.09]],[cap,'satin'],8)}
}
const lotEnd=yard=>-yard.Z-.45;
const lampSpots=(home,level,path,yard)=>path.cells?squareLamps(level,path,yard):wayLamps(home,level,path.ways,yard);
// What shines in the yard without being furniture, for the map of the lamps: the lamps of
// the way, of the gate and of the edge, and the windows of lit rooms.
export function yardGlow(home,level,rooms){
 if(isDark(home))return [];
 const yard=yardMap(home,level,rooms),path=yardPath(home,level,rooms,yard),shining=yardLights(home,rooms,lampSpots(home,level,path,yard));
 return home.bare?shining:[...shining,...rimLights(home,level),...terraceLights(home,level)]
}
// What a meadow is made of. While all of it stays, the one that is there can stay too.
export const meadowOf=(home,level,{rooms,ground=home.ground})=>{
 if(home.bare&&!home.path&&!home.way)return [level,'bare'];
 return [level,home.bare,ground,themeOf(home),home.way,home.path,home.path?yardStamp(yardMap(home,level,rooms)):yardWays(home,level,rooms)]
};
// The way alone, so that it can follow a finger while the lawn stays as it is.
export function buildPath(home,level,{low,paint,rooms,cpu=false},yard=yardMap(home,level,rooms),path=yardPath(home,level,rooms,yard)){
 const out=new T.Group(),{ways,cells}=path,theme=themeOf(home);let roll=1237;const rnd=()=>(roll=roll*16807%2147483647)/2147483647;
 const k=kit(5,low?.6:1);if(cells)layPath(out,k,cells,yard,{low,cpu});trimmings(k,ways,yard,level,theme,lampSpots(home,level,path,yard),rnd,cpu);
 const {solid}=k.finish(false);if(solid?.attributes.position.count){const m=new T.Mesh(solid,paint.solid);m.receiveShadow=true;out.add(m)}
 if(!cpu&&ways.length){
  out.add(band(ways,yard,level,low,rnd));
  // A palace rolls out a red carpet.
  if(theme==='royal'&&level>8&&frontDoors(home,rooms).length){const m=band([{points:ways[0].points,half:ways[0].half*.56}],yard,9,low,rnd,['f13',[.74,.13,.17]],.008);m.renderOrder=-.8;out.add(m)}
 }
 out.traverse(o=>{o.castShadow=false;o.raycast=()=>{}});return out
}
// `ground`: which lawn is seen, snow in winter for one.
export function buildMeadow(home,level,{low,paint,rooms,cpu=false,thin=low,ground=home.ground}){
 const out=new T.Group(),lot=lotOf(level),lawn=lawns[ground]||lawns[0];let roll=1237;const rnd=()=>(roll=roll*16807%2147483647)/2147483647;
 const yard=yardMap(home,level,rooms),path=yardPath(home,level,rooms,yard);
 out.add(out.userData.path=buildPath(home,level,{low,paint,rooms,cpu},yard,path));
 if(cpu||home.bare)return out;
 // Drifts: grass gathers where a slow noise is high, at the foot of the house, along
 // the way and at the rim. The middle of a lawn stays open.
 const X=lot.w/2+1.2,Z=lot.d/2+1.2,most=thin?380:1500,rich=.45+.55*Math.min(1,level/9),wave=(x,z,s,p)=>.5+.25*Math.sin(x*s+p+Math.sin(z*s*.7+p)*1.6)+.25*Math.sin(z*s*1.13-p*2+Math.sin(x*s*.6)*1.9);
 const tufts=[],blooms=[],stones=[],tries=Math.min(9000,X*Z*4*(thin?3:9));
 for(let i=0;i<tries&&tufts.length<most;i++){
  const x=(rnd()*2-1)*X,z=(rnd()*2-1)*Z,luck=rnd();if(yard.at(x,z))continue;
  // A tuft leans a hand's breadth to every side, and no blade may come through a wall.
  if([[.26,0],[-.26,0],[0,.26],[0,-.26]].some(([a,b])=>{const q=yard.at(x+a,z+b);return q===1||q===3}))continue;
  let near=.0;for(const [a,b] of [[.45,0],[-.45,0],[0,.45],[0,-.45]]){const q=yard.at(x+a,z+b);if(q===1||q===3)near=Math.max(near,.75);else if(q===2)near=Math.max(near,.5)}
  if(path.on(x,z,.1))continue;if(path.on(x,z,.42))near=Math.max(near,.6);
  if(Math.max(Math.abs(x)-lot.w/2,Math.abs(z)-lot.d/2)>.1)near=Math.max(near,.55);
  const drift=wave(x,z,.62,1.3),want=lawn.much*rich*Math.max(near,Math.max(0,drift-.52)*2.1);
  if(luck<want*.62){
   tufts.push([x,z,.75+rnd()*.7,rnd()]);
   if(lawn.bloom.length&&rnd()<(lawn.flowers||1)*rich*.8*(wave(x,z,.95,4)>.52?1:.12))blooms.push([x+.04,z+.04,.85+rnd()*.6,Math.floor(wave(x,z,.5,7)*lawn.bloom.length*1.4+rnd()*1.2)%lawn.bloom.length])
  }else if(luck>.9925-.006*near&&ground!==6&&ground!==11)stones.push([x,z,.6+rnd()*1.1,rnd()])
 }
 const m4=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),c=new T.Color();
 const lay=(g,list,hue)=>{if(!list.length)return;const m=new T.InstancedMesh(g,grassMat(low),list.length);list.forEach(([x,z,s,p],i)=>{m.setMatrixAt(i,m4.compose(new T.Vector3(x,-.05,z),q.setFromAxisAngle(up,p*40+i),new T.Vector3(s,s,s)));m.setColorAt(i,hue(p))});m.receiveShadow=true;m.raycast=()=>{};m.userData.shared=true;m.addEventListener('removed',()=>m.dispose());out.add(m)};
 lay(shapes().tuft,tufts,p=>c.setHex(lawn.grass[Math.floor(p*lawn.grass.length*.999)]));lay(shapes().bloom,blooms,p=>c.setHex(lawn.bloom[p]));lay(shapes().stone,stones,p=>c.setHex(grounds[ground]?.pattern?0xb9b6c4:0xb7b1a5).multiplyScalar(.8+.4*p));
 out.traverse(o=>{o.castShadow=false;o.raycast=()=>{}});return out
}
