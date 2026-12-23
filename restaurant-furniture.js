import * as T from './three.module.min.js?v=e59961bcd501';
import {group} from './models.js?v=e59961bcd501';
import {displayRack,shelfRows,rackSilhouette,worktop} from './pantry-art.js?v=e59961bcd501';
import {center,facing,surface,rackKeys,rackStock,ingredient,counters,furniture} from './pantry.js?v=e59961bcd501';

const cream=0xffefd7,coral=0xf67351,dark=0x4a2927,mint=0x2f998d,oak=0xd98e54,gold=0xffbb38;
const vec=(...a)=>new T.Vector3(...a);

// Repeated window panes and floor shadows have a shared texture. Merge
// their static quads once, preserving UVs and the original material.
function mergePlanes(root,planes){
 if(planes.length<2)return;
 root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert(),matrix=new T.Matrix4();
 const positions=[],uv=[],indices=[],point=vec();
 for(const plane of planes){
  const {position,uv:coords}=plane.geometry.attributes;
  const offset=positions.length/3;
  matrix.multiplyMatrices(inverse,plane.matrixWorld);
  for(let i=0;i<position.count;i++){
   point.fromBufferAttribute(position,i).applyMatrix4(matrix);
   positions.push(point.x,point.y,point.z);
   uv.push(coords.getX(i),coords.getY(i))
  }
  for(const index of plane.geometry.index.array)indices.push(offset+index);
  plane.removeFromParent()
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setIndex(indices);
 root.add(new T.Mesh(geometry,planes[0].material))
}
// Both builders are generators. Opening the kitchen runs them a few
// milliseconds per frame, a new layout runs them to the end at once.
export function* roomArt(scene,S){
 const {box,cyl,ball,flat,label,batch}=S;
 const shop=group(scene),windows=[];
 box(shop,0,-.13,0,11.4,.25,10.2,0xc78353);
 for(let row=0;row<8;row++)for(let col=0;col<9;col++){
  const {x,z}=center(row*9+col);
  box(shop,x,-.025,z,1.242,.05,1.242,(col+row)%2?0xf8d9ac:0xffebc9)
 }
 yield;
 const windowTex=S.tex('bay',768,384,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#54c5f1');sky.addColorStop(.58,'#e6faff');sky.addColorStop(1,'#55cebf');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<45;i++){
   g.fillStyle=i<24?'#ffffffb5':i%2?'#68c98a':'#57ba8f';g.beginPath();
   g.arc(i*37%w,i<24?90+Math.sin(i*.6)*28:340+Math.sin(i)*28,26+i,0,Math.PI*2);g.fill()
  }
 });
 yield;
 for(let n=0;n<4;n++){
  const wall=group(shop);wall.rotation.y=n*Math.PI/2;
  const d=n%2?5.63:5.05,w=n%2?10.2:11.4;
  yield;
  box(wall,0,2.1,-d,w,4.2,.1,cream);
  box(wall,0,.48,-d+.07,w,1,.08,mint);
  for(let i=-1;i<=1;i++){
   const x=i*w*.31;
   box(wall,x,2.3,-d+.08,w*.30,2.58,.15,oak,.064);
   windows.push(flat(wall,x,2.3,-d+.165,w*.28,2.32,windowTex));
   box(wall,x,2.3,-d+.18,.07,2.4,.065,cream);
   box(wall,x,1.09,-d+.18,w*.303,.11,.32,oak);
   for(let j=-4;j<=4;j++){
    const x1=x+j*w*.032;
    box(wall,x1,3.45,-d+.35,w*.032,.49,.16,j%2?cream:coral).rotation.x=-.7;
    ball(wall,x1,3.23,-d+.48,w*.016,.13,.08,j%2?cream:coral,6)
   }
  }
 }
 box(shop,0,4.21,0,11.6,.2,10.4,0xffdfba);
 for(const z of [-2.15,2.15])for(const x of [-3,0,3]){
  // Hung high enough to stay above the camera that follows the cook.
  cyl(shop,x,4.02,z,.024,.33,dark);cyl(shop,x,3.79,z,.13,.32,mint,.39);
  ball(shop,x,3.64,z,.175,.17,.175,S.glow(0xffec99))
 }
 box(shop,0,2.825,-4.7,3.12,.612,.2,0x145c5b,.095);
 label(shop,0,2.825,-4.59,2.86,.5,'BẾP ĐẢO BÍ ẨN','#fff9db');
 mergePlanes(shop,windows);
 yield;
 batch(shop);
 yield;
 batch(shop,true);return shop
}
export function* buildFurniture(layout,parent,S,orders,racks,shelves,perStation=false){
 shelves.length=racks.length=0;
 const {box,cyl,label,batch,plant,shade}=S,shadows=[];
 let built=0;
 for(const [i,k] of layout.entries()){
  if(k==='.')continue;
  if(built++%3===2)yield;
  const {x,z}=center(i),g=group(parent,x,0,z);
  shadows.push(shade(g,0,.01,0,1.85,1.62));
  const face=facing(layout,i);
  g.rotation.y=face.turn*Math.PI/2;
  if(k==='plant'){plant(g,0,0,0,1.55);continue}
  if(k==='table'||k==='seat'){
   const h=surface(k);
   cyl(g,0,.064,0,.34,.1,dark);cyl(g,0,h/2,0,.074,h-.09,oak);
   box(g,0,h-.08,0,1.12,.145,1.08,oak,.07);
   box(g,0,h-.025,0,1.09,.05,1.05,k==='seat'?mint:0xffcb83,.023);
   if(k==='table'){
    box(g,0,h+.002,0,.36,.005,1.05,coral);
    for(const side of [-1,1])box(g,side*.142,h+.006,0,.014,.003,1.04,cream);
    label(g,0,h-.08,.552,.42,.14,'Bàn '+(layout.slice(0,i+1).filter(k=>k==='table').length),'#fff','#54403a')
   }
   continue
  }

  // Build interaction volumes at the actual depth of each tier and sign.
  // Empty space in front of a high shelf must not steal a neighbouring tap.
  const hit=(offset,depth,bottom,top)=>{
   const u=x+face.x*offset,v=z+face.z*offset,w=face.x?depth:.6,d=face.z?depth:.6;
   racks.push({i,box:new T.Box3(vec(u-w,bottom,v-d),vec(u+w,top,v+d))})
  };
  const accent=({oven:dark,serve:coral,bakery:0xd66183,dough:0xd67f46,sweet:0xbd5b6a,cold:0x4685a5,cake:0xd66183,savory:0x59884b,dairy:0xc46336})[k]||mint;
  box(g,0,.46,0,1.22,.9,1.16,accent,.05);
  for(const side of [-1,1]){
   box(g,side*.286,.47,.588,.54,.71,.035,k==='oven'?0x27242c:new T.Color(accent).lerp(new T.Color(cream),.24),.016);
   box(g,side*.144,.72,.618,.164,.037,.044,gold,.017)
  }
  box(g,0,.91,0,1.244,.09,1.236,oak,.025);
  box(g,0,.969,0,1.246,.062,1.24,({bakery:0xffe3e8,dough:0xffe1bd,tea:0xd2f5e9})[k]||cream,.025);
  if(Object.hasOwn(counters,k)){
   worktop(group(g,0,1,0),k);
   hit(-.438,.15,1,k==='dough'?1.18:1.42);
   label(g,0,.49,.624,.83,.208,furniture[k],'#392f30','#ffedcd');
   continue
  }
  if(k==='bench'||k==='serve')continue;
  const signY=k==='oven'?1.95:2.19;
  for(const side of [-1,1])box(g,side*.5,(signY+1)/2,-.556,.046,signY-1,.062,oak);
  box(g,0,signY,-.439,1.205,.306,.086,accent,.037);
  label(g,0,signY,-.39,1.085,.207,furniture[k],'#fffcee');
  hit(-.439,.046,signY-.153,signY+.153);
  if(k==='oven'){
   hit(-.124,.445,1,1.725);
   box(g,0,1.362,-.124,1.137,.724,.875,0xbfd1d1,.057);
   box(g,0,1.344,.315,1.065,.588,.041,0x453439,.02);
   box(g,0,1.31,.34,.967,.38,.017,0x99391d);
   for(let j=0;j<2;j++){
    box(g,0,1.155+j*.146,.351,.89,.016,.024,0xe7bea1);
    box(g,0,1.269+j*.14,.351,.89,.019,.025,S.glow(j?gold:coral))
   }
   box(g,0,1.53,.39,.96,.043,.059,cream,.02);
   for(const side of [-1,1])cyl(g,.413*side,1.604,.355,.037,.044,gold).rotation.x=Math.PI/2;
   continue
  }
  const keys=rackStock(rackKeys.indexOf(k),orders);
  const near=group(g),far=group(g);
  const rows=shelfRows(k,keys,hit);
  rackSilhouette(far,k,keys);
  near.visible=false;
  shelves.push({near,far,x,z,mesh:[k,rows],load:model=>displayRack(near,k,rows,ingredient,model)})
 }
 yield;
 mergePlanes(parent,shadows);
 // On a CPU rasterizer the camera sees only a few stations at a time.
 // Keep small bounding spheres so stations behind the player cost no vertices.
 if(perStation){
  for(const station of parent.children)if(station.isGroup){batch(station);batch(station,true)}
 }else{batch(parent);yield;batch(parent,true)}
 parent.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false});
}
