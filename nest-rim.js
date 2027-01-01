import {shade} from './nest-kit.js?v=479ec333a6a6';
import {grounds} from './nest-data.js?v=479ec333a6a6';
import {lotOf} from './nest-rules.js?v=479ec333a6a6';
import {frontsOf,gapOf} from './nest-fronts.js?v=479ec333a6a6';
import {themeOf} from './nest-ways.js?v=479ec333a6a6';
// What grows by itself on the edge of the island, where nothing can be built: a bed of
// flowers at first, then a fence, a gate at the jetty, trees at the back and lamps. The
// higher the home, the more of it. Its style follows the roof.
const dress={
 wood:{post:[0xfaf6ec,'wood'],rail:[0xf3ecdd,'wood'],cap:[0xe08a5a],wall:0xc9bfae,beam:[0x8a5a3c,'wood'],roof:0xd9634a,lamp:0xffdb87,trees:[0x6fb457,0x5ea04e,0xf4a9c4],bloom:[0xff936e,0xfff4c7,0xff9fc2]},
 viet:{post:[0x8a4a34,'wood'],rail:[0xa86444,'wood'],cap:[0xc4573a],wall:0xc98a63,beam:[0x7c3b2b,'wood'],roof:0xb9502f,lamp:0xffc46b,trees:[0x5a9a48,0x78b04e,0xffb0bd],bloom:[0xf26a52,0xffd05e,0xffa3bd]},
 fairy:{post:[0xf7e4ec],rail:[0xf0cfdd],cap:[0xb488d8],wall:0xe4d3dd,beam:[0xf3dbe6],roof:0xa97fd0,lamp:0xffd9f2,trees:[0x74bd78,0xf5a6cc,0xc9a2ec],bloom:[0xff8fbe,0xc7a4ff,0xffffff]},
 royal:{post:[0xf7f2e6,'satin'],rail:[0xe2b45c,'gilt'],cap:[0xe2b45c,'gilt'],wall:0xf1ead9,beam:[0xf7f2e6,'satin'],roof:0x3e5fa8,lamp:0xffdf96,trees:[0x4d9350,0x3f8447,0x5aa35c],bloom:[0xe8415a,0xffffff,0xffcf57]},
 crystal:{post:[0xeaf6ff,'satin'],rail:[0xb9dcf4,'pearl'],cap:[0x8fe0ff,'ice'],wall:0xdceaf5,beam:[0xeaf6ff,'satin'],roof:0x9fd0f0,lamp:0xd2f4ff,trees:[0x6fb9a4,0x8fc9d8,0x5fae98],bloom:[0x9fe3ff,0xffffff,0xc9b8ff]},
 modern:{post:[0x59616c,'satin'],rail:[0xe8ecef,'satin'],cap:[0xe8ecef,'satin'],wall:0xdfe3e6,beam:[0x59616c,'satin'],roof:0x59616c,lamp:0xfff1cf,trees:[0x4b8f4f,0x5fa45c,0x3f8450],bloom:[0xffffff,0xf7d7e0,0xfff0b8]},
 astral:{post:[0x4a4f92],rail:[0xe2b45c,'gilt'],cap:[0xbfa4ff,'soft'],wall:0x6e72a8,beam:[0x3c3f78],roof:0x2f3370,lamp:0xd8c8ff,trees:[0x3f8f8c,0x6d62b8,0x4b7fb0],bloom:[0xb9a2ff,0x9fe8ff,0xffe39c]},
 sea:{post:[0xe8f7f3,'pearl'],rail:[0x5cc4c2,'pearl'],cap:[0xffd9e4,'pearl'],wall:0xbfe4de,beam:[0xe8f7f3,'pearl'],roof:0x2f9aa2,lamp:0xc9fff2,trees:[0x4faf98,0x69c3a4,0xff9f97],bloom:[0xff8f86,0xffd9e4,0xffffff]},
 phoenix:{post:[0xb23c2c],rail:[0xe2b45c,'gilt'],cap:[0xe2b45c,'gilt'],wall:0xe8c9a4,beam:[0xb23c2c],roof:0xc8462e,lamp:0xffcf7a,trees:[0x5f9f4c,0xf08a4a,0xf7b0b8],bloom:[0xff6a3c,0xffcf57,0xffffff]}
};
// What the waterfalls, the bridges, the jetty and the corners of the seasons need free.
export function taken(X,Z,lot){
 const spots=[...frontsOf(lot).map(t=>[t.x,Z-.27,gapOf(t)+.05]),[X*.52,Z,1.25],[-X*.62,Z,1.5],[X,-Z*.62,1.15],[-X,-Z*.08,1.2],[-X*.4,-Z,1.25],[X*.5,-Z,1.5],[X,-Z*.12,.95],[-X,-Z*.68,1]],zb=lot.d/2-2.2;
 for(const sx of [-1,1])for(const sz of [-1,1])spots.push([sx*(lot.w/2-.15),sz*(lot.d/2-.15),1.12]);
 return (x,z,gap=0)=>spots.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+gap)||Math.abs(x)>X-1.6&&Math.abs(z-zb)<1.55+gap||z>0&&Math.abs(x)<1.2+gap&&z>Z-1.7
}
// Walk along the edge, `inset` from it: x, z and the direction of the edge.
const R=2.6;
function walk(X,Z){return (inset,gap,put)=>{
  const a=X-R,b=Z-R,r=R-inset,arc=Math.PI/2*r,parts=[[2*a,s=>[-a+s,Z-inset,0]],[arc,s=>{const t=s/r;return [a+Math.sin(t)*r,b+Math.cos(t)*r,t]}],[2*b,s=>[X-inset,b-s,Math.PI/2]],[arc,s=>{const t=Math.PI/2+s/r;return [a+Math.sin(t)*r,-b+Math.cos(t)*r,t]}],[2*a,s=>[a-s,-Z+inset,Math.PI]],[arc,s=>{const t=Math.PI+s/r;return [-a+Math.sin(t)*r,-b+Math.cos(t)*r,t]}],[2*b,s=>[-X+inset,-b+s,Math.PI*1.5]],[arc,s=>{const t=Math.PI*1.5+s/r;return [-a+Math.sin(t)*r,b+Math.cos(t)*r,t]}]],whole=parts.reduce((q,p)=>q+p[0],0),n=Math.round(whole/gap);
  for(let i=0;i<n;i++){let s=i*whole/n;for(const [l,at] of parts){if(s<l){put(...at(s),i);break}s-=l}}
}}
// Where the lamps of the edge and of the gate stand.
function posts(X,Z,lot,level){
 const free=taken(X,Z,lot),out=[];if(level>10)walk(X,Z)(.72,level>13?5.2:6.6,(x,z)=>{if(!free(x,z,.1))out.push([x,z])});return out
}
export function rimLights(home,level){
 if(home.bare)return [];const lot=lotOf(level),X=lot.w/2+1.5,Z=lot.d/2+1.5;
 return [...(level>2?[[-1.42,Z-.75],[1.42,Z-.75]]:[]),...posts(X,Z,lot,level)].map(([x,z],i)=>({n:-1200-i,id:'gardenlamp',f:0,x,z,y:.6,r:0,s:55}))
}
// k: leaves and flowers, h: everything hard.
export function growRim(k,h,home,level,X,Z,low,seed=77){
 const seats=[],sea=themeOf(home)==='sea';
 const lot=lotOf(level),free=taken(X,Z,lot),d=dress[themeOf(home)],soil=grounds[home.ground],ice=home.ground===2,bare=ice||home.ground===3,green=ice?0xe6eef6:home.ground===1?0xd8a848:home.ground>4?soil?.edge??0x6fb457:0x6fb457;
 let roll=seed;const rnd=()=>(roll=roll*16807%2147483647)/2147483647,along=walk(X,Z);
 // ---- Flowers and grass ----
 const thick=Math.min(1,.25+level*.07)*(low?.6:1);
 if(!bare)along(.62,.52,(x,z,a,i)=>{
  if(free(x,z)||rnd()>thick)return;const px=x+(rnd()-.5)*.5,pz=z+(rnd()-.5)*.5,color=d.bloom[Math.floor(i/5)%3],s=.7+rnd()*.5;
  for(let j=0;j<2;j++){const u=j*2.1+rnd(),qx=px+Math.sin(u)*.13,qz=pz+Math.cos(u)*.13,y=.12+.09*rnd()+j*.03;k.leaf(qx,-.05,qz,.26*s,.07,u,1.1,green,.7);k.at(qx,y*s+.02,qz,{rx:.35,ry:u},()=>{k.lathe(0,0,0,[[0,-.012],[.085*s,.014],[.03*s,.016]],color,6);k.lathe(0,.014,0,[[.03*s,0],[0,.02]],0xffd45e,5)})}
 });
 // ---- A fence ----
 if(level>1){
  const kind=level<6?'picket':level<9?'hedge':level<12?'rail':'grand',gap=kind==='grand'?1.5:kind==='rail'?1.35:1.1,high={picket:.42,hedge:.4,rail:.5,grand:.52}[kind];let last=null,first=null;const tops=[];
  const post=(x,z)=>{
   if(kind==='picket'){h.box(x,-.06,z,.085,high+.1,.085,d.post,.012);h.cyl(x,high+.03,z,.062,.03,d.cap,{s:6,top:.03})}
   else if(kind==='hedge'){h.box(x,-.06,z,.2,high+.08,.2,[shade(d.wall,-.06)],.03);h.box(x,high+.02,z,.25,.05,.25,[d.wall],.015)}
   else{h.box(x,-.06,z,.17,high+.08,.17,d.post,.02);h.box(x,high+.02,z,.22,.045,.22,d.post,.012);h.ball(x,high+.125,z,.07,.07,.07,d.cap,6)}
  };
  const link=(p,q)=>{
   const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l>gap*1.5)return;const ry=Math.atan2(-dz,dx),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;
   h.at(x,0,z,{ry},()=>{
    if(kind==='picket'){for(const y of [.1,.27])h.box(0,y,0,l,.05,.032,d.rail,.008);if(!low)for(let i=1;i<4;i++)h.box(-l/2+l*i/4,.0,.02,.075,.36,.022,d.rail,.01)}
    else if(kind==='hedge'){h.box(0,-.06,0,l,.17,.17,[d.wall],.02);k.at(x,0,z,{ry},()=>{for(let i=0;i<3;i++)k.ball(-l/2+l*(i+.5)/3,.25,0,l/5.2,.17,.14,shade(ice?0xe6eef6:0x5da353,(rnd()-.5)*.16),low?6:7)})}
    else{h.box(0,-.06,0,l,.14,.13,[d.wall],.02);h.box(0,.42,0,l,.045,.075,d.rail,.01);const n=low?2:3;for(let i=1;i<=n;i++){const px=-l/2+l*i/(n+1);if(kind==='grand')h.lathe(px,.08,0,[[.035,0],[.05,.08],[.022,.18],[.036,.34]],d.post,5);else h.rod(px,.08,0,px,.42,0,.014,d.rail,{s:5})}}
   })
  };
  along(.27,gap,(x,z)=>{if(free(x,z)){last=null;return}post(x,z);tops.push([x,high+(kind==='picket'?.06:kind==='hedge'?.07:.19),z]);if(last)link(last,[x,z]);last=[x,z];first??=[x,z]});if(last&&first&&last!==first)link(last,first);seats.push(...tops)
 }
 // ---- Trees at the back, lower ones along the sides ----
 const tree=(x,z,i,s)=>{
  const hue=ice?[0xeaf1f8,0xd3e2ee,0xeaf1f8][i%3]:home.ground===1||home.ground===7?[0xe0903c,0xd9713a,0xe8b44a][i%3]:d.trees[i%3],trunk=[0x7d5638,'wood'];
  // By the sea grow corals.
  if(sea&&i%3!==1){const c=[i%2?0xff8f86:0xf7a8cf,'satin'];for(let j=0;j<5;j++){const a=j*1.26+i,l=.34*s;h.tube([[x,-.06,z],[x+Math.sin(a)*l*.5,.4*s,z+Math.cos(a)*l*.5],[x+Math.sin(a+.5)*l,(.75+.14*(j%3))*s,z+Math.cos(a+.5)*l]],.06*s,c,{steps:6,s:6,end:.03*s});h.ball(x+Math.sin(a+.5)*l,(.77+.14*(j%3))*s,z+Math.cos(a+.5)*l,.05*s,.05*s,.05*s,c,7)}return}
  if(i%3===1){k.cyl(x,-.06,z,.06*s,.34*s,trunk,{s:6,top:.045*s});for(let j=0;j<3;j++)k.lathe(x,(.22+j*.42)*s,z,[[0,0],[(.5-.11*j)*s,.03],[(.3-.08*j)*s,.26*s],[0,.62*s]],shade(hue,(j-1)*.07),low?6:8)}
  else{k.rod(x,-.06,z,x+.06*s,.85*s,z,.075*s,trunk,{top:.05*s,s:6});k.crown(x,1.12*s,z,[[0,.1,0,.46*s,.03],[.3*s,-.06,.08,.33*s,-.05],[-.28*s,-.02,-.1,.35*s,-.02],[.03,.34*s,-.03,.33*s,.09],[-.05,-.03,.26*s,.3*s,.02]],hue,low?6:8)}
 };
 const many=home.ground===6||home.ground===3?0:Math.min(1,.18+level*.075);let n=0;
 along(.82,1.55,(x,z,a,i)=>{
  const back=z<-Z+1.4,side=z<Z*.1;if(!side||free(x,z,.12)||rnd()>many*(back?1:.62)||!back&&level<4)return;
  tree(x+(rnd()-.5)*.2,z+(rnd()-.5)*.2,n++,(back?1:.8)*(.82+.4*rnd())*Math.min(1.12,.86+level*.02))
 });
 // Round bushes in front of the fence keep the front low.
 if(level>3&&home.ground!==6)along(.8,1.25,(x,z,a,i)=>{if(z<Z*.1||free(x,z,.05)||rnd()>.5+level*.02)return;const s=.18+.1*rnd();k.crown(x,s*.5-.05,z,[[0,0,0,s],[s*.8,-.03,.05,s*.7,-.06],[-s*.7,-.04,-.04,s*.75,.06]],i%4===0&&!bare?d.trees[2]:shade(green,(rnd()-.5)*.2),low?6:7)});
 // ---- Lamps and proud things ----
 for(const [x,z] of posts(X,Z,lot,level)){
  h.cyl(x,-.06,z,.13,.09,d.post,{s:8});h.rod(x,0,z,x,1.18,z,.036,d.post,{s:7});h.lathe(x,1.18,z,[[.06,0],[.13,.05],[.11,.23],[.05,.27]],[d.lamp,'glow'],8);h.lathe(x,1.44,z,[[.17,0],[.09,.08],[0,.17]],d.cap,8)
 }
 if(level>11)for(const [x,z] of [[X*.24,Z-.8],[-X*.3,Z-.8],[X*.05,-Z+.8],[-X*.75,-Z+.85]])if(!free(x,z,.1)){
  h.box(x,-.06,z,.46,.3,.46,d.post,.03);h.box(x,.24,z,.54,.06,.54,d.post,.02);h.lathe(x,.3,z,[[.1,0],[.05,.08],[.21,.26],[.19,.34],[.23,.38]],d.cap,10);if(!ice)k.crown(x,.72,z,[[0,0,0,.2],[.13,-.03,.05,.14,.08],[-.12,-.02,-.03,.15,-.06]],d.trees[0],8);for(let i=0;i<5&&!bare;i++)k.bloom(x+Math.sin(i*1.26)*.17,.82,z+Math.cos(i*1.26)*.17,.075,d.bloom[i%3],0xffd45e,5,{rx:Math.cos(i*1.26)*.5,rz:-Math.sin(i*1.26)*.5})
 }
 // ---- The gate ----
 if(level>2){
  const w=1.16,z=Z-.62,tall=level<6?1.75:level<9?1.95:2.15;
  for(const s of [-1,1]){
   const x=s*w;
   if(level<9){h.box(x,-.06,z,.15,tall+.06,.15,d.beam,.025);h.box(x,-.06,z,.27,.2,.27,[d.wall],.03)}
   else{h.box(x,-.06,z,.42,.24,.42,[d.wall],.03);h.box(x,.16,z,.3,tall-.16,.3,d.post,.03);h.box(x,tall-.06,z,.4,.08,.4,d.cap,.02);h.box(x,.95,z,.33,.05,.33,d.cap,.012)}
   // A lamp hangs on each side.
   h.rod(x,tall*.8,z,x+s*.26,tall*.8,z,.018,d.cap,{s:5});h.lathe(x+s*.26,tall*.8-.26,z,[[.045,0],[.085,.05],[.07,.17],[.02,.21]],[d.lamp,'glow'],8);h.lathe(x+s*.26,tall*.8-.06,z,[[.1,0],[.05,.05],[0,.08]],d.cap,8)
  }
  if(level<6){h.box(0,tall-.04,z,w*2+.55,.13,.17,d.beam,.03);h.box(0,tall-.27,z,w*2,.07,.1,d.beam,.02);h.box(0,tall+.09,z,w*2+.8,.05,.34,[d.roof],.02)}
  else{const arch=Array.from({length:13},(_,i)=>{const t=Math.PI*i/12;return [-Math.cos(t)*w,tall-.05+Math.sin(t)*.62,z]});h.tube(arch,level<9?.055:.085,level<9?d.beam:d.post,{steps:26,s:8});if(level>8)h.tube(arch.map(([x,y,q])=>[x*1.09,y+.09,q]),.028,d.cap,{steps:26,s:6})}
  // Leaves and flowers climb over it.
  if(level>5&&!bare)for(let i=0;i<(low?13:26);i++){const u=(i+.5)/(low?13:26),t=Math.PI*u,x=-Math.cos(t)*w*1.03,y=tall-.02+Math.sin(t)*.66,o=(rnd()-.5)*.2;k.ball(x,y+(rnd()-.5)*.1,z+o,.12+.05*rnd(),.09,.11,shade(green,(rnd()-.5)*.2),7);if(i%2)k.bloom(x*1.04,y+.07,z+.11+o*.4,.085,d.bloom[i%3],0xffd45e,5,{rx:1.1})}
  if(level>12){h.slab(0,tall+.76,z-.03,'star',.42,.42,.07,[d.lamp,'soft']);h.ball(0,tall+.6,z,.09,.06,.09,d.cap,8)}
 }
 // Where a bird may sit.
 return seats
}
