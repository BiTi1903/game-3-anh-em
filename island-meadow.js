import * as T from './three.module.min.js?v=cbd18e078b50';
import {clayLook} from './clay.js?v=cbd18e078b50';
import {groundAt} from './island-realm.js?v=cbd18e078b50';
import {wobble} from './island-air.js?v=cbd18e078b50';

// What grows on the open ground of an island and bends in the wind: grass and daisies,
// reeds and lotus around the lagoon, golden grass between fallen leaves, and grass with
// lights in its tips. All of it is one mesh and one draw call. It is made on the phone,
// since it leaves room for whatever the player has built.
const tau=Math.PI*2;
// Foot and tip of the blades, blossoms, and the share of ground that they cover.
const kinds=[
 {blade:[[0x4c9c2e,0xb9ec5c],[0x3f9434,0x9adf52],[0x62aa2c,0xdcf57c]],bloom:[0xffffff,0xffd24a,0xff9ecb,0xc7a4ff],tall:.17,thick:34,flowers:2.1},
 {blade:[[0x1c8f6c,0x8fe8a4],[0x2a9c58,0xc4f08c]],bloom:[0xff9cc4,0xffffff,0xffd0e4],tall:.4,thick:5,flowers:.9,rim:.8},
 {blade:[[0xb8701c,0xffd865],[0xa85a18,0xffb548],[0xc98a28,0xffe99a]],bloom:[0xe8472c,0xff8a2b,0xffc83e,0xb8321f],tall:.19,thick:25,flowers:6.5,leaves:true},
 {blade:[[0x4a3aa8,0xb49cff],[0x3d3f9e,0x8fc8ff],[0x5f3fae,0xe6b0ff]],bloom:[0xfff2a8,0xa8f4ff,0xffc4f2],tall:.17,thick:27,flowers:1.9}
];
export function meadow(index,rank,rx,rz,share=1,stops=[]){
 const look=kinds[index],pos=[],rgb=[],bend=[],idx=[],low=new T.Color(),high=new T.Color(),c=new T.Color();
 let seed=211+index*13;const rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=list=>list[Math.floor(rand()*list.length)];
 const put=(x,y,z,k,s)=>{pos.push(x,y,z);rgb.push(k.r,k.g,k.b);bend.push(s);return bend.length-1};
 const blade=(x,z,tall,wide,turn,out)=>{
  const a=Math.cos(turn)*wide,b=Math.sin(turn)*wide*.6,dx=Math.sin(turn)*out,dz=-Math.cos(turn)*out;c.copy(low).lerp(high,.45);
  const p=put(x-a,.008,z-b,low,0),q=put(x+a,.008,z+b,low,0),r=put(x-a*.7+dx*.35,tall*.55,z-b*.7+dz*.35,c,tall*.35),s=put(x+a*.7+dx*.35,tall*.55,z+b*.7+dz*.35,c,tall*.35),tip=put(x+dx,tall,z+dz,high,tall);
  idx.push(p,q,r,q,s,r,r,s,tip)
 };
 // A clearing stays around the way to the door, the yard and every building.
 const free=(x,z)=>{
  const u=x/rx,v=z/rz;if(groundAt(rank,u,v))return false;
  if(rank<3&&((u*rx/1.45)**2+((v+.62)*rz/1.35)**2<1||Math.abs(x)<.42&&v<.1))return false;
  if(rank>2&&Math.abs(x)<.62&&v<.12)return false;
  return stops.every(s=>Math.hypot(x-s.x,(z-s.z)*1.1)>.62)
 };
 const area=Math.PI*rx*rz,tufts=Math.round(Math.min(1500,area*look.thick)*share),blooms=Math.round(Math.min(260,area*look.flowers)*share);
 const spot=(inner=0)=>{for(let i=0;i<12;i++){const a=rand()*tau,r=Math.sqrt(inner*inner+(1-inner*inner)*rand())*.925*wobble(a),x=rx*r*Math.sin(a),z=rz*r*Math.cos(a);if(free(x,z))return [x,z,r]}return null};
 for(let i=0;i<tufts;i++){
  const at=spot(look.rim||0);if(!at)continue;const [x,z,r]=at;
  // Short in the middle, where the pets walk, and in taller tufts towards the rim.
  const patch=.5+.5*Math.sin(x*1.9+index)*Math.cos(z*2.3+x*.7),tall=look.tall*(.34+.3*patch*rand()+(r>.72?.75*(r-.72)/.2*(.35+.65*rand()):0)+(rand()<.05?.35:0)),[a,b]=pick(look.blade);
  high.set(b).multiplyScalar(.86+.26*patch);low.set(a).lerp(high,.3);
  const n=look.rim?4:tall>look.tall*.7?4:3,start=rand()*tau;
  for(let k=0;k<n;k++){const turn=start+k*tau/n;blade(x+.03*Math.cos(turn),z+.02*Math.sin(turn),tall*(.75+.4*rand()),.0125+.012*tall/look.tall,turn+rand(),tall*(.25+.35*rand()))}
 }
 for(let i=0;i<blooms;i++){
  const at=spot(look.leaves?.1:look.rim?.72:.3);if(!at)continue;const [x,z]=at,ink=new T.Color(pick(look.bloom)),pale=ink.clone().lerp(new T.Color(0xffffff),.45);
  if(look.leaves){
   // A fallen leaf: two halves folded along the middle, one tip lifted by the wind.
   const a=rand()*tau,s=.05+.045*rand(),way=(u,v,y,k,m)=>put(x+(u*Math.cos(a)-v*Math.sin(a))*s,.012+y*s,z+(u*Math.sin(a)+v*Math.cos(a))*s,k,m),dark=ink.clone().multiplyScalar(.72);
   const tail=way(-1.25,0,.1,dark,0),left=way(-.1,.68,.42,ink,.006),mid=way(-.1,0,.12,dark,0),right=way(-.1,-.68,.42,ink,.006),tip=way(1.2,0,.5,pale,.03);
   idx.push(tail,left,mid,mid,left,tip,tail,mid,right,mid,tip,right);continue
  }
  const tall=look.rim?.035:.1+.09*rand(),s=look.rim?.12:.042+.02*rand(),petals=look.rim?8:index===3?5:6,way=look.rim?0:tall*.9;
  if(!look.rim){low.set(look.blade[0][0]);high.set(look.blade[0][1]);blade(x,z,tall,.009,rand(),0)}
  else{const g=new T.Color(0x3fae6a),d=new T.Color(0x8fe08a),mid=put(x,.02,z,d,0);let was=-1;for(let k=0;k<=9;k++){const a=.5+k/9*5.5,p=put(x+.21*Math.cos(a),.026,z+.17*Math.sin(a),g,0);if(was>=0)idx.push(mid,p,was);was=p}}
  for(let row=0;row<(look.rim?2:1);row++)for(let k=0;k<petals;k++){
   const a=(k+row*.5)*tau/petals,b=.62*tau/petals/1.2,q=s*(1-.36*row),lift=(look.rim?.05+.05*row:.008);
   const p=put(x,tall,z,ink,way),l=put(x+q*.68*Math.cos(a-b),tall+lift*.7,z+q*.68*Math.sin(a-b),ink,way),r=put(x+q*.68*Math.cos(a+b),tall+lift*.7,z+q*.68*Math.sin(a+b),ink,way),tip=put(x+q*Math.cos(a),tall+lift*(look.rim?1.5:.4),z+q*Math.sin(a),pale,way);
   idx.push(p,r,l,l,r,tip)
  }
  const heart=new T.Color(index?0xffe28a:ink.b<.4?0xf07a2a:0xffc531),o=put(x,tall+(look.rim?.05:.018),z,heart,way);let was=-1;
  for(let k=0;k<=5;k++){const a=k*tau/5,p=put(x+s*.3*Math.cos(a),tall+(look.rim?.035:.009),z+s*.3*Math.sin(a),heart,way);if(was>=0)idx.push(o,p,was);was=p}
 }
 const g=new T.BufferGeometry(),up=new Float32Array(pos.length);for(let i=1;i<up.length;i+=3)up[i]=1;
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(up,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('sway',new T.Float32BufferAttribute(bend,1));
 g.setIndex(bend.length>65535?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1));
 const m=new T.Mesh(g,clayLook('blade'));m.name='meadow';m.userData.still=false;m.renderOrder=0;return m
}
