import * as T from './three.module.min.js?v=3d7739369b37';
import {kit} from './nest-kit.js?v=3d7739369b37';
import {bodyOf,stir} from './nest-motion.js?v=3d7739369b37';
import {pier,podium,ring} from './nest-galas.js?v=3d7739369b37';
// The stages of the parties in nest-galas.js: a podium and a round dance floor that float
// in front of the jetty, a little to the right. Everything is drawn around the middle
// of the floor (ring.x). What stands still is one solid and one glass mesh. The dance
// floor, the screens and the beams of light are one draw each and follow the beat that
// everybody hears. Without a GPU plain meshes stand in for those three.
const tau=Math.PI*2,{sin,cos,PI}=Math,Y=podium.high,back=6.25;
// a, b, c: the colours of floor, screens and beams. mode: the pattern they draw.
const looks={
 lantern:{mode:0,a:0xff9a3c,b:0xe0453a,c:0xffe2a0,deck:[0xa8623a,'wood'],rock:0x7c5a48,rim:0xffb84d},
 neon:{mode:1,a:0xff3fa4,b:0x35c8ff,c:0x9a5cff,deck:[0x2a2350,'gloss'],rock:0x3a3266,rim:0xff5fb8},
 royal:{mode:2,a:0xffd36a,b:0xb0304e,c:0xfff1cf,deck:[0xf1e6d6,'pearl'],rock:0x9a8a94,rim:0xffd76e},
 galaxy:{mode:3,a:0x7f6bff,b:0x49e0ff,c:0xff9af0,deck:[0x232a63,'pearl'],rock:0x3b3f7a,rim:0x7fd8ff},
 phoenix:{mode:4,a:0xff6a2a,b:0xffc93f,c:0xff3d5e,deck:[0x7d2330,'gloss'],rock:0x6b3138,rim:0xffb03a}
};
// The host turns the lights through these.
export const tints=[null,[0xff5fa8,0xffa6d8,0xb06bff],[0x3fb4ff,0x5cf0e0,0xbfe6ff],[0xffc23d,0xff7a3c,0xfff0b8],[0x4fe08a,0xc8f25c,0x35c8ff]];

// ---- Models ------------------------------------------------------------------------
const plume=[[0,0],[.34,.22],[.5,.55],[.3,.86],[0,1],[-.3,.86],[-.5,.55],[-.34,.22]];
const feather=(k,x,y,z,len,w,rz,c,eye)=>k.at(x,y,z,{rz},()=>{k.slab(0,0,0,plume,w,len,.05,c,.01);if(eye)k.slab(0,len*.52,.045,plume,w*.5,len*.36,.03,eye,.008)});
const lantern=(k,x,y,z,r,c)=>{k.ball(x,y,z,r,r*.86,r,[c,'glow'],12);for(const s of [-1,1])k.cyl(x,y+s*r*.78-.03,z,r*.46,.06,[0xe8b04a,'metal'],{s:10});k.rod(x,y-r*.8,z,x,y-r*1.75,z,.016,0xe0453a,{s:5});k.halo(x,y,z,r*3.1,c)};
const speaker=(k,x,z,c,trim,tall=1.7)=>{k.box(x,Y,z,.95,tall,.72,c,.05);for(const [y,r] of [[tall*.3,.33],[tall*.72,.22]])k.at(x,Y+y,z+.37,{rx:PI/2},()=>{k.cyl(0,-.03,0,r,.05,[0x15131f,'matte'],{s:18});k.hoop(0,.03,0,r,.028,trim,{lie:true});k.ball(0,.03,0,r*.36,.05,r*.36,[0x8b88a6,'metal'],10)})};
function desk(k,x,c,trim){
 k.box(x,Y,7.58,1.35,.72,.52,c,.05);k.box(x,Y+.72,7.58,1.45,.06,.6,trim,.02);
 for(const s of [-1,1]){k.cyl(x+s*.4,Y+.78,7.58,.21,.035,[0x17152a,'gloss'],{s:18});k.cyl(x+s*.4,Y+.8,7.58,.06,.03,trim,{s:10})}
 k.box(x,Y+.78,7.58,.2,.05,.36,[0x4a4670,'metal'],.01);for(let i=0;i<4;i++)k.box(x-.06+i%2*.12,Y+.83,7.46+(i>>1)*.2,.05,.02,.05,[[0xff5f7d,0x6fe39a,0x5ccbff,0xffd34d][i],'glow'],.004)
}
// The land, the way over, the podium, the round floor, its rail of light and the screens.
function ground(k,q){
 const {deck,rim,rock}=q,lit=[rim,'glow'];
 k.lathe(0,0,ring.z,[[0,-3.3],[1.2,-2.7],[2.6,-1.75],[3.9,-.9],[4.4,-.32]],rock,30);
 k.lathe(0,0,ring.z,[[4.36,-.34],[4.62,-.26],[4.62,-.04],[4.5,0],[0,0]],deck,52);
 k.at(0,0,7.15,{s:[1,1,.32]},()=>k.lathe(0,0,0,[[0,-2.3],[1.8,-1.7],[3.8,-.95],[4.7,-.28]],rock,26));
 k.box(0,-.3,(podium.z1+podium.z2)/2-.1,podium.half*2,.3+Y,podium.z2-podium.z1+.2,deck,.05);
 k.box(0,Y-.09,podium.z2+.015,podium.half*2-.1,.05,.05,lit,.01);
 for(const [z,h] of [[8.52,.2],[8.72,.1]])k.box(0,0,z,4.6,h,.26,deck,.02);
 k.hoop(0,.03,ring.z,4.5,.05,lit,{lie:true,s:60});
 // The pier on from the jetty, with lights where nothing else begins.
 const mid=-ring.x,wide=pier.half*2,far=ring.x-ring.r+.5;
 k.box(mid,-.12,(pier.z+2.45)/2,wide,.12,pier.z-2.45,deck,.02);k.box(mid+pier.half+(far-pier.half)/2,-.12,(pier.turn+pier.z)/2,far-pier.half,.12,pier.z-pier.turn,deck,.02);
 for(const [s,zs] of [[-1,[2.75,4.25,5.75,7.25,8.75,10.25,11.7]],[1,[2.75,4.25,5.4]]])for(const [i,z] of zs.entries()){const x=mid+s*(pier.half-.05),n=zs[i+1];k.rod(x,0,z,x,.42,z,.03,[0xe8c27a,'metal'],{s:6});k.ball(x,.48,z,.075,.075,.075,lit,8);if(i%2)k.halo(x,.5,z,.5,rim);if(n)k.tube([[x,.42,z],[x,.27,(z+n)/2],[x,.42,n]],.014,0xffe6b8,{steps:6,s:5})}
 // Lamps in the edge of the round floor, seen from everywhere.
 for(let i=0;i<14;i++){const a=(i+.5)/14*tau*.78-tau*.39;k.ball(sin(a)*4.5,.07,ring.z+cos(a)*4.5,.1,.08,.1,lit,8);if(i%2)k.halo(sin(a)*4.5,.12,ring.z+cos(a)*4.5,.5,rim)}
}
const frames=(k,c,trim)=>{for(const s of [-1,1]){k.box(s*2.75,Y+.1,back,3,2.3,.18,c,.05);for(const y of [Y+.1,Y+2.3])k.box(s*2.75,y,back+.1,3.04,.09,.06,trim,.015);for(const x of [1.25,4.25])k.box(s*x,Y+.1,back+.1,.09,2.29,.06,trim,.015)}};
// Lights that hang in arcs over the dance floor, from the podium to two posts in front.
const strings=(k,top,fn)=>{for(const s of [-1,0,1]){const a=[s*3.9,top,back+.3],b=[s*3.2,3.2,ring.z+3.1-Math.abs(s)*.4+.4],n=7;k.tube([a,[(a[0]+b[0])/2,Math.min(a[1],b[1])-.55,(a[2]+b[2])/2],b],.018,0x5b4636,{steps:9,s:5});for(let i=1;i<n;i++){const u=i/n,y=(1-u)*a[1]+u*b[1]-(Math.min(a[1],b[1])-.55-(a[1]+b[1])/2)*-4*u*(1-u)*.98;fn(a[0]+(b[0]-a[0])*u,y,a[2]+(b[2]-a[2])*u,i+s+3)}}};
const makers={
 lantern(k){
  const red=[0xb8322f,'gloss'],roof=[0x2f4a5c,'satin'],gold=[0xe9b44c,'metal'],wood=[0x7a4630,'wood'];
  frames(k,wood,gold);
  for(const s of [-1,1]){
   k.cyl(s*1.12,Y,back,.17,3.35,red,{s:14});k.cyl(s*1.12,Y,back,.25,.2,gold,{s:14});k.cyl(s*4.4,Y,back,.15,2.75,red,{s:12});
   k.at(s*2.75,Y+2.62,back,()=>{for(const q of [-1,1])k.at(0,0,q*.26,{rx:q*.5},()=>k.box(0,0,0,3.7,.08,.72,roof,.02));k.box(0,.12,0,3.8,.12,.14,gold,.03)});
   lantern(k,s*1.62,Y+2.2,back+.55,.27,0xff8a3a);lantern(k,s*4,Y+2.2,back+.55,.27,0xffb43e);
   // Bamboo at the sides of the podium, drums in front of it.
   for(const [x,z,h,t] of [[4.15,7.75,3.3,.05],[4.35,8,2.7,-.06],[3.95,8.1,2.2,.09]]){k.rod(s*x,Y,z,s*(x+t*3),Y+h,z,.06,[0x7fae52,'satin'],{s:8,top:.04});for(let i=0;i<5;i++)k.leaf(s*(x+t*2),Y+h*(.5+i*.11),z,.6,.13,i*2.3,.5,0x8fc45f,1)}
   k.at(s*2.5,Y,7.55,{rx:-.28},()=>{k.turned(0,.1,0,[[.34,0],[.48,.35],[.34,.7]],red,18);k.cyl(0,.78,0,.33,.04,0xf6e7c8,{s:18});k.hoop(0,.8,0,.35,.03,gold,{lie:true})});for(const q of [-1,1])k.rod(s*2.5+q*.3,Y,7.75,s*2.5+q*.14,Y+.5,7.5,.035,wood,{s:6});
   k.rod(s*3.2,0,ring.z+3.1,s*3.2,3.35,ring.z+3.1,.07,red,{s:10});k.cyl(s*3.2,3.3,ring.z+3.1,.13,.14,gold,{s:10})
  }
  k.at(0,Y+3.35,back,()=>{for(const q of [-1,1])k.at(0,0,q*.34,{rx:q*.48},()=>k.box(0,0,0,3.5,.1,.92,roof,.02));k.box(0,.18,0,3.7,.15,.17,gold,.03);for(const s of [-1,1])k.tube([[s*1.75,.1,0],[s*2.05,.2,0],[s*2.2,.52,0]],.07,gold,{steps:6,end:.02})});
  k.slab(0,Y+2.75,back+.1,'moon',.8,.8,.06,[0xffd98a,'glow']);
  strings(k,3.25,(x,y,z,i)=>lantern(k,x,y-.24,z,.17,[0xff6a45,0xffb03a,0xff8f5a,0xffd36a][i%4]));
  // Lotus lamps drift along the edge.
  for(let i=0;i<9;i++){const a=(i+.5)/9*tau*.72-tau*.36,x=sin(a)*5.15,z=ring.z+cos(a)*5.15;k.move(x,-.32,z,{bob:.06,rate:.9,phase:i*1.7},()=>{k.bloom(0,0,0,.26,[0xffa9c4,'satin'],0xffd45e,7);k.bloom(0,.07,0,.17,[0xffd0de,'satin'],0xffd45e,5);k.ball(0,.15,0,.06,.1,.06,[0xffc24a,'glow'],7);k.halo(0,.16,0,.55,0xffb14d)})}
 },
 neon(k){
  const dark=[0x1d1936,'gloss'],steel=[0x8d8ab8,'metal'],glow=c=>[c,'glow'];
  frames(k,dark,glow(0x35c8ff));
  for(const [r,c] of [[1.32,0xff3fa4],[1.55,0x9a5cff],[1.78,0x35c8ff]]){k.hoop(0,Y+1.72,back+.02,r,.05,glow(c),{s:26,arc:PI,from:-PI/2});for(const s of [-1,1])k.rod(s*r,Y,back+.02,s*r,Y+1.72,back+.02,.05,glow(c),{s:7})}
  // A bridge of rods carries the moving lamps.
  const post=(x,z)=>{for(const [a,b] of [[-.13,-.13],[.13,-.13],[-.13,.13],[.13,.13]])k.rod(x+a,Y,z+b,x+a,4.6,z+b,.028,steel,{s:5});for(let i=0;i<9;i++)k.rod(x-.13,Y+i*.46,z+.13,x+.13,Y+.46+i*.46,z+.13,.016,steel,{s:4})};
  for(const s of [-1,1]){post(s*4.55,back);speaker(k,s*4.05,7.8,dark,glow(0xff3fa4),2);k.box(s*4.05,Y+2,7.8,.8,.75,.6,dark,.04);k.hoop(s*4.05,Y+2.38,8.12,.23,.03,glow(0x35c8ff));desk(k,s*2.55,[0x2b2258,'gloss'],glow(0x9a5cff))}
  for(const y of [4.4,4.65])for(const z of [-.13,.13])k.rod(-4.7,y,back+z,4.7,y,back+z,.028,steel,{s:5});for(let i=0;i<20;i++)k.rod(-4.6+i*.46,i%2?4.4:4.65,back+.13,-4.14+i*.46,i%2?4.65:4.4,back+.13,.016,steel,{s:4});
  for(let i=0;i<8;i++){const x=-3.9+i*1.114,c=[0xff3fa4,0x35c8ff,0x9a5cff,0xffd34d][i%4];k.at(x,4.24,back+.2,{rx:.7},()=>{k.cyl(0,-.3,0,.13,.3,dark,{top:.1,s:10});k.cyl(0,-.32,0,.11,.03,glow(c),{s:10})});k.halo(x,3.98,back+.42,.6,c)}
  // The mirror ball hangs from an arm over the edge of the floor.
  k.tube([[0,4.65,back],[0,5,back+1.6],[0,4.75,back+3.1]],.05,steel,{steps:8});k.rod(0,4.72,back+3.1,0,4.3,back+3.1,.015,steel,{s:5});
  k.move(0,3.86,back+3.1,{spin:.12},()=>{for(let j=1;j<9;j++){const t=j/9*PI,r=sin(t)*.44,n=Math.max(4,Math.round(r*30));for(let i=0;i<n;i++){const a=i/n*tau;k.at(sin(a)*r,-cos(t)*.44-.05,cos(a)*r,{ry:a,rx:t-PI/2},()=>k.box(0,0,0,.1,.1,.03,[(i+j)%5?0xe8ecff:0xff9ad8,(i+j)%3?'metal':'glow'],.006))}}});k.halo(0,3.86,back+3.1,1.5,0xdfe6ff);
  for(let i=0;i<8;i++){const a=i/8*tau;k.halo(sin(a)*.5,3.86+.3*cos(a*3),back+3.1+cos(a)*.5,.22,0xffffff,true)}
 },
 royal(k){
  const marble=[0xf5efe6,'pearl'],gold=[0xf0bf55,'gilt'],velvet=[0x9c1f3d,'cloth'],drape=(x,w,y,h,n,flip=1)=>k.weave((u,v)=>[x+(u-.5)*w*(1-.32*sin(v*PI)*(flip>0?u:1-u)),y+h*(1-v),back+.24+.07*sin(u*n)],26,6,velvet);
  frames(k,marble,gold);
  for(const s of [-1,1]){
   for(const x of [1.12,4.42]){k.cyl(s*x,Y,back+.1,.3,.22,gold,{s:18});k.cyl(s*x,Y+.22,back+.1,.19,2.75,marble,{s:18,top:.16});k.lathe(s*x,Y+2.95,back+.1,[[.16,0],[.3,.16],[.3,.24],[0,.24]],gold,18);k.ball(s*x,Y+3.36,back+.1,.17,.17,.17,[0xffe9b0,'glow'],12);k.halo(s*x,Y+3.36,back+.1,.9,0xffd98a)}
   drape(s*1.62,.75,Y+.2,2.5,22,-s);drape(s*3.95,.75,Y+.2,2.5,22,s);
   k.weave((u,v)=>[s*2.77+(u-.5)*3.1,Y+2.72-(.24+.3*sin(u*PI*3)**2)*v,back+.3+.05*sin(u*40)],30,3,velvet);k.box(s*2.77,Y+2.68,back+.3,3.2,.09,.12,gold,.02);
   // Chandeliers on golden arms.
   k.tube([[s*4.42,Y+3.4,back+.1],[s*4,Y+4.15,back+1.2],[s*2.9,Y+3.9,back+2.3]],.05,gold,{steps:10,end:.03});
   k.move(s*2.9,Y+3.1,back+2.3,{sway:.03,axis:'z',rate:.8,phase:s},()=>{k.rod(0,.1,0,0,.8,0,.018,gold,{s:5});k.lathe(0,-.06,0,[[0,0],[.1,.05],[.14,.16],[.05,.3]],gold,12);for(let i=0;i<8;i++){const a=i/8*tau,x=sin(a)*.46,z=cos(a)*.46;k.tube([[0,.08,0],[x*.6,-.06,z*.6],[x,.12,z]],.018,gold,{steps:5,s:5});k.cyl(x,.12,z,.03,.12,0xfff6e2,{s:6});k.ball(x,.29,z,.035,.06,.035,[0xffd27a,'glow'],6);k.lathe(x*.8,-.24,z*.8,[[0,0],[.035,.07],[0,.15]],[0xe8f6ff,'gem'],5);k.halo(x,.29,z,.26,0xffd27a)}});
   // A railing around the back of the round floor, candles at its ends.
   for(let i=0;i<6;i++){const a=(1.98+i*.13)*s,x=sin(a)*4.4,z=ring.z+cos(a)*4.4;if(z<8.7)continue;k.turned(x,0,z,[[.07,0],[.11,.16],[.05,.34],[.08,.5]],marble,9)}
   k.at(s*2.5,Y,7.58,()=>{k.box(0,0,0,1.2,.62,.5,marble,.05);k.box(0,.62,0,1.3,.07,.58,gold,.02);for(let i=0;i<5;i++)k.lathe(-.44+i*.22,.69,0,[[.05,0],[.015,.03],[.015,.12],[.06,.24]],[0xdff0ff,'gem'],8);k.slab(0,.14,.26,'heart',.32,.32,.05,gold)});
   for(const [x,z] of [[4.1,7.6],[3.75,8.1]]){k.lathe(s*x,Y,z,[[.22,0],[.05,.08],[.04,1.1],[.13,1.2]],gold,10);k.bloom(s*x,Y+1.28,z,.24,0xf6a8bd,0xffe3a0,7);k.bloom(s*x,Y+1.4,z,.15,0xffd3de,0xffe3a0,5)}
  }
  // The crown over the gate.
  k.hoop(0,Y+1.9,back+.05,1.12,.09,gold,{s:24,arc:PI,from:-PI/2});k.at(0,Y+3.05,back+.1,()=>{k.cyl(0,0,0,.62,.2,gold,{s:20,top:.66});for(let i=0;i<8;i++){const a=i/8*tau,x=sin(a)*.62,z=cos(a)*.62;k.lathe(x,.18,z,[[.12,0],[.09,.18],[0,.5]],gold,6);k.ball(x,.72,z,.07,.07,.07,[i%2?0xff5f7d:0x7fd4ff,'gem'],8)}k.ball(0,.12,.66,.12,.12,.06,[0xff4f7a,'gem'],10);k.ball(0,.3,0,.5,.32,.5,velvet,14)});k.halo(0,Y+3.4,back+.4,1.7,0xffd98a);
  k.stars(9,5,2.2,.4,0xfff1c4,.16)
 },
 galaxy(k){
  const night=[0x262c66,'pearl'],spire=[0x6a5fe0,'gem'],silver=[0xc9d6ff,'metal'],glow=c=>[c,'glow'],gem=c=>[c,'gem'];
  frames(k,night,glow(0x7fd8ff));
  for(const s of [-1,1]){
   for(const [x,z,h,c] of [[4.3,7.35,2.7,0x8f7bff],[3.75,7.65,1.7,0x5fe3ff],[4.55,7.85,1.5,0xff9af0],[4.2,8.15,.9,0xa8b6ff]]){k.at(s*x,Y-.05,z,{rz:-s*.1},()=>{k.lathe(0,0,0,[[h*.1,0],[h*.13,h*.6],[0,h]],gem(c),6);k.lathe(0,.02,0,[[h*.05,0],[h*.06,h*.55],[0,h*.8]],glow(c),6)});k.halo(s*x,Y+h*.5,z,h*.5,c)}
   k.at(s*1.55,Y,back,{rz:-s*.08},()=>k.lathe(0,0,0,[[.24,0],[.2,1.8],[0,3.7]],spire,6));k.at(s*4.5,Y,back,{rz:-s*.1},()=>k.lathe(0,0,0,[[.2,0],[.16,1.6],[0,3.3]],spire,6));
   desk(k,s*2.55,night,glow(0x49e0ff));
   k.move(s*3.3,Y+3.4,back+.5,{bob:.12,rate:.8,phase:s},()=>{k.slab(0,-.35,0,'moon',.8,.8,.12,glow(s>0?0xffe7a8:0xbcd4ff));k.halo(0,0,0,.9,s>0?0xffe7a8:0xbcd4ff)})
  }
  // A ringed planet turns over the gate.
  k.hoop(0,Y+1.75,back,1.3,.07,glow(0x49e0ff),{s:28,arc:PI,from:-PI/2});for(const s of [-1,1])k.rod(s*1.3,Y,back,s*1.3,Y+1.75,back,.07,glow(0x49e0ff),{s:8});
  k.at(0,Y+4.2,back+.2,{rz:.32},()=>k.move(0,0,0,{spin:.05},()=>{for(const [y,h,c] of [[-.72,.3,0x5b46c8],[-.42,.3,0x8a6cf0],[-.12,.24,0xf09ae0],[.12,.3,0xffc9a8],[.42,.3,0x9f7cf5]])k.lathe(0,0,0,[0,.25,.5,.75,1].map(u=>{const q=y+h*u;return [Math.sqrt(Math.max(0,.54-q*q)),q]}),[c,'lumen'],26);k.hoop(0,0,0,1.15,.09,glow(0xffe0b0),{lie:true,s:44});k.hoop(0,0,0,1.42,.05,glow(0x8fe6ff),{lie:true,s:44});for(let i=0;i<7;i++){const a=i/7*tau;k.ball(sin(a)*1.42,0,cos(a)*1.42,.08,.08,.08,glow(0xffffff),6)}}));k.halo(0,Y+4.2,back+.2,2.6,0xa98cff);
  // Stars circle over the dance floor.
  k.move(0,3.7,ring.z,{spin:-.035},()=>{k.hoop(0,0,0,3.7,.03,silver,{lie:true,s:60});for(let i=0;i<12;i++){const a=i/12*tau,c=[0x8fe6ff,0xffe7a8,0xffa9f0][i%3],y=-.35-.28*(i%2);k.rod(sin(a)*3.7,0,cos(a)*3.7,sin(a)*3.7,y,cos(a)*3.7,.01,silver,{s:4});k.at(sin(a)*3.7,y-.16,cos(a)*3.7,{ry:a},()=>k.slab(0,0,-.03,'star',.36,.36,.07,glow(c)));k.halo(sin(a)*3.7,y-.16,cos(a)*3.7,.55,c)}});
  k.stars(18,9,4.5,1,0xffffff,.2)
 },
 phoenix(k){
  const gold=[0xf4b942,'gilt'],red=[0xd8332f,'satin'],ember=[0xff7a2c,'soft'],fire=c=>[c,'glow'],dark=[0x5b1a26,'gloss'];
  frames(k,dark,gold);
  // Wings that reach around the podium and beat slowly, three rows of feathers each.
  for(const s of [-1,1]){
   k.move(s*.55,Y+3.05,back-.15,{sway:.09,axis:'z',rate:1.1,phase:s>0?0:PI},()=>{
    for(const [n,len,w,c,eye,z,from,to] of [[9,2.9,.62,red,[0xffb638,'glow'],0,.55,1.75],[8,2.05,.5,ember,[0xffe08a,'glow'],.09,.5,1.7],[7,1.25,.42,gold,null,.18,.45,1.6]])for(let i=0;i<n;i++){const u=i/(n-1),x=s*(.25+u*1.75*(len/2.9)),y=.5*sin(u*PI*.8);feather(k,x,y,z,len*(.72+.28*sin((u*.75+.2)*PI)),w,-s*(from+(to-from)*(1-u)*.95+u*.28),c,eye)}
    k.tube([[0,0,.2],[s*1,.55,.22],[s*2.05,.42,.2]],.16,gold,{steps:10,end:.07})
   });
   // Bowls of fire, and tail feathers down the sides of the gate.
   k.lathe(s*4.05,Y,7.85,[[.42,0],[.2,.12],[.14,.62],[.5,.95],[.56,1.1],[.4,1.06]],gold,16);
   k.move(s*4.05,Y+1.08,7.85,{pulse:.09,rate:7,phase:s},()=>{for(const [x,z,h,c] of [[0,0,1.15,0xff7a2c],[.17,.06,.8,0xffb03a],[-.16,-.04,.86,0xff5a2c],[.02,.12,.62,0xffe08a]])k.lathe(x,0,z,[[.05,0],[.2,h*.25],[.12,h*.6],[0,h]],fire(c),8)});k.halo(s*4.05,Y+1.6,7.85,1.7,0xff8a3a);
   for(let i=0;i<3;i++)feather(k,s*(1.15+i*.17),Y+2.75-i*.05,back+.14+i*.03,2.2-i*.3,.34,PI+s*(.02+i*.04),[red,ember,gold][i],[0xffd36a,'glow']);
   k.at(s*2.5,Y,7.58,()=>{k.box(0,0,0,1.25,.66,.5,dark,.05);k.box(0,.66,0,1.36,.07,.58,gold,.02);k.slab(0,.12,.26,'flower',.42,.42,.05,gold);for(let i=0;i<4;i++)k.lathe(-.42+i*.28,.73,0,[[.07,0],[.09,.12],[0,.3]],fire(i%2?0xffb03a:0xff6a2c),7)});
   k.rod(s*3.2,0,ring.z+3.1,s*3.2,3.1,ring.z+3.1,.07,gold,{s:10});k.lathe(s*3.2,3.1,ring.z+3.1,[[.1,0],[.22,.2],[.13,.5],[0,.85]],fire(0xff8a3a),9);k.halo(s*3.2,3.5,ring.z+3.1,1.1,0xff9a4a)
  }
  // Body, neck and head over the gate, with a crest.
  k.ball(0,Y+3.05,back,.52,.72,.42,red,16);k.ball(0,Y+2.85,back+.16,.4,.52,.34,ember,14);k.tube([[0,Y+3.5,back],[.05,Y+4.05,back+.18],[-.04,Y+4.5,back+.2]],.27,red,{steps:9,end:.17});k.ball(-.02,Y+4.62,back+.26,.26,.24,.28,red,14);
  k.at(-.02,Y+4.58,back+.5,{rx:PI/2+.35},()=>k.lathe(0,0,0,[[.09,0],[.06,.16],[0,.34]],gold,8));for(const s of [-1,1]){k.ball(-.02+s*.15,Y+4.68,back+.43,.05,.055,.04,[0x1d1020,'gloss'],8);k.ball(-.02+s*.16,Y+4.7,back+.465,.018,.018,.014,fire(0xffffff),5)}
  for(let i=-2;i<=2;i++)feather(k,-.02,Y+4.78,back+.12,.85-.12*Math.abs(i),.17,i*.3,gold,fire(0xff8a3a));
  k.halo(0,Y+3.2,back+.5,2.7,0xff9a4a);
  k.move(0,3.6,ring.z,{spin:.04},()=>{for(let i=0;i<14;i++){const a=i/14*tau,y=.35*sin(i*2.1);k.at(sin(a)*3.75,y,cos(a)*3.75,{ry:a+PI/2,rx:.5},()=>k.slab(0,-.22,0,plume,.2,.5,.04,fire([0xffb03a,0xff6a2c,0xffe08a][i%3])));k.halo(sin(a)*3.75,y,cos(a)*3.75,.42,0xff9a3c)}});
  k.stars(14,9,4.6,1,0xffe6a8,.2)
 }
};
const shapes=new Map();
export function forgetStages(){for(const g of shapes.values())for(const q of [g,...g.parts||[]]){q.solid?.dispose();q.glass?.dispose()}shapes.clear()}
function shape(kind,low){
 const key=kind+low;let g=shapes.get(key);if(!g){const k=kit(23,low?.7:1);ground(k,looks[kind]);makers[kind](k);shapes.set(key,g=k.finish(false))}
 return g
}

// ---- Light that follows the beat ------------------------------------------------------
const head='uniform float beat,power;uniform vec3 inkA,inkB,inkC;varying vec2 vAt;\nfloat hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nconst float PI=3.14159265;\n';
const out='\n#include <colorspace_fragment>\n}';
const flat='varying vec2 vAt;void main(){vAt=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const floors=[
 // Lantern light in rings, with petals of paper.
 `float w=.5+.5*sin(r*16.-beat*PI*.5),f=.5+.5*cos(a*8.+sin(r*9.-beat*.6));c=mix(inkB*.32,inkA*.85,w*w*.7);c=mix(c,inkC,smoothstep(.72,.98,f)*smoothstep(.1,.4,r)*.55*pulse);`,
 // Tiles that change with every beat.
 `vec2 g=(vAt-.5)*13.,i=floor(g),q=abs(fract(g)-.5);float n=floor(beat),h=hash(i+n*.37),h2=hash(i+(n+1.)*.37),k=mix(h,h2,smoothstep(.75,1.,fract(beat))),e=smoothstep(.5,.42,max(q.x,q.y));vec3 t=k<.33?inkA:k<.66?inkB:inkC;c=t*(.16+.84*step(.38,fract(k*7.3)))*e*(.55+.45*pulse)+vec3(.02,.015,.05);`,
 // A rosette of rays, like a ballroom.
 `float s=.5+.5*cos(a*16.),d=.5+.5*cos(a*8.+PI*beat*.25),l=smoothstep(.03,.0,abs(r-.34))+smoothstep(.03,.0,abs(r-.72))+smoothstep(.02,.0,abs(r-.94));c=mix(vec3(.72,.62,.52),vec3(.78,.4,.1),step(.5,s)*.8);c=mix(c,inkB,smoothstep(.55,.9,d)*smoothstep(.36,.5,r)*(1.-smoothstep(.6,.7,r))*.8);c=mix(c,vec3(1.,.82,.36),l);c*=.62+.38*pulse;`,
 // The arms of a galaxy.
 `float s=.5+.5*cos(a*3.-log(r+.05)*6.-beat*.32),core=exp(-r*r*9.);vec2 g=floor(vAt*64.);float st=step(.975,hash(g))*(.5+.5*sin(beat*2.+hash(g+3.)*40.));c=mix(vec3(.035,.04,.14),mix(inkA,inkC,smoothstep(.2,.9,r)),s*s*.85);c+=inkB*core*(.7+.5*pulse)+vec3(st);`,
 // Feathers of fire that open from the middle.
 `float u=r*6.-beat*.25,i=floor(u),f=fract(u),q=abs(fract(a/PI*.5*14.+mod(i,2.)*.5)-.5)*2.,e=smoothstep(.0,.25,f-q*q*.75);c=mix(inkC*.42,mix(inkA,inkB,f),e);c+=vec3(1.,.8,.35)*smoothstep(.16,.0,abs(f-q*q*.75-.06))*.7*pulse;c*=.55+.45*pulse;`
];
const screens=[
 `float m=smoothstep(.27,.25,length((p-vec2(.5,.56))*vec2(1.45,1.)));c=mix(inkB*.42,inkA*.8,p.y);c=mix(c,inkC,m);for(int i=0;i<9;i++){float n=float(i);vec2 q=p-vec2(fract(hash(vec2(n,1.+side))+beat*.02*(1.+hash(vec2(n,2.)))),fract(hash(vec2(n,3.))-beat*.035*(1.+hash(vec2(n,4.)))));q=mat2(cos(n+beat*.4),sin(n+beat*.4),-sin(n+beat*.4),cos(n+beat*.4))*q*vec2(1.45,1.);c=mix(c,vec3(1.,.72,.76),smoothstep(.05,.035,length(q*vec2(1.,2.1))));}`,
 `float i=floor(p.x*14.),h=.18+.72*pow(.5+.5*sin(i*1.7+floor(beat*2.)*2.4+side*3.),1.6)*(.55+.45*pulse),y=floor(p.y*16.)/16.;float on=step(y,h)*step(.14,fract(p.x*14.))*step(.2,fract(p.y*16.));c=mix(vec3(.05,.03,.12),mix(inkB,inkA,p.y*1.25),on);`,
 `vec2 q=(p-.5)*vec2(1.45,1.);float r=length(q),a=atan(q.y,q.x),f=.5+.5*cos(a*12.+beat*.3)*cos(r*34.-beat*PI*.5);c=mix(inkB*.55,inkA,f*f*smoothstep(.62,.1,r));c+=inkC*smoothstep(.02,.0,abs(r-.2-.03*pulse))*.8;`,
 `vec2 q=(p-.5)*vec2(1.45,1.);float r=length(q),a=atan(q.y,q.x),s=.5+.5*cos(a*2.-log(r+.03)*5.-beat*.5);c=vec3(.03,.03,.12)+mix(inkA,inkB,r*1.6)*s*s*smoothstep(.75,.1,r)+vec3(1.,.92,.85)*exp(-r*r*60.)*(1.+.6*pulse);vec2 g=floor(p*vec2(46.,32.));c+=step(.97,hash(g+side))*(.5+.5*sin(beat*3.+hash(g)*30.));`,
 `float n=0.,y=p.y*1.15;for(int i=1;i<5;i++){float k=float(i);n+=sin(p.x*k*7.+side*2.+beat*(.6+k*.35)+sin(p.y*k*5.-beat*1.6))/k;}float f=smoothstep(-.1,.75,1.-y+n*.2-.22*(1.-pulse));c=mix(vec3(.16,.02,.06),inkC,smoothstep(.0,.45,f));c=mix(c,inkA,smoothstep(.35,.7,f));c=mix(c,inkB,smoothstep(.62,1.,f));`
];
const beamV=`attribute vec3 foot;attribute vec3 ray;uniform float beat;uniform vec3 inkA,inkB,inkC;varying vec2 vRay;varying vec3 vInk;
void main(){float p=ray.z,s=sin(beat*.7854+p*2.1),t=sin(beat*.3927+p*3.7);vec3 d=normalize(vec3(s*.6+foot.x*.05,1.,t*.42+.12)),at=foot+d*ray.x*12.;
vec4 q=modelViewMatrix*vec4(at,1.);vec3 v=normalize(cross((modelViewMatrix*vec4(d,0.)).xyz,q.xyz));q.xyz+=v*ray.y*(.07+ray.x*1.05);vRay=ray.xy;float i=mod(p,3.);vInk=i<.5?inkA:i<1.5?inkB:inkC;gl_Position=projectionMatrix*q;}`;
const beamF=`uniform float power;varying vec2 vRay;varying vec3 vInk;void main(){float e=1.-vRay.y*vRay.y;gl_FragColor=vec4(vInk*(1.+.6*(1.-vRay.x)),e*e*pow(1.-vRay.x,1.7)*power);${out}`;
const feet=[[-4.4,2.75,back],[-3.1,2.75,back],[-1.9,2.75,back],[1.9,2.75,back],[3.1,2.75,back],[4.4,2.75,back],[-3.2,.1,ring.z+3.1],[3.2,.1,ring.z+3.1]];

export function stageOf(kind,{paint,low,cpu}){
 const q=looks[kind],body=bodyOf(shape(kind,low),key=>key==='glass'?paint.glass:paint.solid,{plain:cpu,loose:true}),own=[],mine=new Set(),ink=[q.a,q.b,q.c].map(c=>new T.Color(c));
 body.traverse(o=>{o.raycast=()=>{};if(o.isMesh){o.castShadow=false;o.userData.shared=true}});
 const add=(g,m)=>{const o=new T.Mesh(g,m);o.raycast=()=>{};own.push(g);mine.add(m);body.add(o);return o};
 const uniforms={beat:{value:0},power:{value:.5},inkA:{value:ink[0]},inkB:{value:ink[1]},inkC:{value:ink[2]}};
 let tint=0,frame,loose=[];
 if(!cpu){
  const disc=new T.CircleGeometry(4.2,56);disc.rotateX(-PI/2);
  add(disc,new T.ShaderMaterial({uniforms,vertexShader:flat,fragmentShader:head+'void main(){vec2 at=vAt*2.-1.;float r=length(at),a=atan(at.y,at.x),pulse=pow(1.-fract(beat),1.6);vec3 c;'+floors[q.mode]+'gl_FragColor=vec4(c*(.72+.4*power),1.);'+out,toneMapped:false})).position.set(0,.014,ring.z);
  const pane=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  for(const s of [-1,1]){const n=pos.length/3;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){pos.push(s*2.75+(u-.5)*2.86,Y+.18+v*2.12,back+.105);uv.push(u+(s>0?1:0),v)}idx.push(n,n+1,n+2,n,n+2,n+3)}
  pane.setAttribute('position',new T.Float32BufferAttribute(pos,3));pane.setAttribute('uv',new T.Float32BufferAttribute(uv,2));pane.setIndex(idx);
  add(pane,new T.ShaderMaterial({uniforms,vertexShader:flat,fragmentShader:head+'void main(){float side=step(1.,vAt.x),pulse=pow(1.-fract(beat),1.6);vec2 p=vec2(fract(vAt.x*.99999),vAt.y);vec3 c;'+screens[q.mode]+'gl_FragColor=vec4(min(c,vec3(1.)),1.);'+out,toneMapped:false}));
  const g=new T.BufferGeometry(),foot=[],ray=[],at=[],ix=[];
  for(const [i,f] of feet.slice(0,low?6:8).entries())for(let j=0;j<=6;j++){const n=foot.length/3;for(const s of [-1,1]){foot.push(...f);ray.push(j/6,s,i);at.push(f[0],f[1]+j*2,f[2])}if(j<6)ix.push(n,n+1,n+3,n,n+3,n+2)}
  for(const [k,v] of [['position',at],['foot',foot],['ray',ray]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));g.setIndex(ix);
  const o=add(g,new T.ShaderMaterial({uniforms,vertexShader:beamV,fragmentShader:beamF,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false}));o.frustumCulled=false;o.renderOrder=3;
  frame=(beat,power)=>{uniforms.beat.value=beat%4096;uniforms.power.value=power}
 }else{
  // Four sets of tiles that take turns, five bars on both screens and four beams.
  const plain=(c,o={})=>new T.MeshBasicMaterial({color:c,toneMapped:false,...o}),tiles=[0,1,2,3].map(n=>{const pos=[],idx=[];for(let r=0;r<4;r++)for(let i=0;i<16;i++)if((i+r*(q.mode===1?3:2))%4===n){const a=i/16*tau,b=(i+.94)/16*tau,r0=.25+r*.99,r1=r0+.94,m=pos.length/3;for(const [t,k] of [[a,r0],[a,r1],[b,r1],[b,r0]])pos.push(sin(t)*k,.016,ring.z+cos(t)*k);idx.push(m,m+1,m+2,m,m+2,m+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return add(g,plain(q.a))});
  const bars=[0,1,2,3,4].map(n=>{const pos=[],idx=[];for(const s of [-1,1])for(const u of [n,9-n]){const x=s*2.75-1.3+u*.27,m=pos.length/3;pos.push(x,0,0,x+.2,0,0,x+.2,1,0,x,1,0);idx.push(m,m+1,m+2,m,m+2,m+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const o=add(g,plain([q.a,q.b,q.c][n%3]));o.position.set(0,Y+.24,back+.11);return o});
  const beams=feet.slice(0,6).filter((_,i)=>i%5===0||i===1||i===4).map((f,i)=>{const g=new T.ConeGeometry(.8,9,7,1,true);g.rotateX(PI);g.translate(0,4.5,0);const o=add(g,plain([q.a,q.b,q.c][i%3],{transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide}));o.position.set(...f);return o});
  loose=[...tiles,...bars,...beams];
  frame=beat=>{const n=Math.floor(beat);tiles.forEach((o,i)=>o.material.color.copy(ink[(n+i)%3]).multiplyScalar((n+i)%4?.62:1));bars.forEach((o,i)=>{o.scale.y=.3+1.6*Math.abs(sin(beat*PI*.5+i*1.9))});beams.forEach((o,i)=>o.rotation.set(sin(beat*.39+i*3.7)*.32+.1,0,sin(beat*.78+i*2.1)*.5))}
 }
 return {
  body,kind,
  get loose(){return [...body.userData.moves,...loose]},
  // `beat` counts from the clock of the server, `t` is the clock of the scene.
  frame(beat,t,power,color=0){
   if(color!==tint){tint=color;const set=tints[color]||[q.a,q.b,q.c];ink.forEach((c,i)=>c.setHex(set[i]))}
   stir(body,t);frame(beat,power)
  },
  end(){body.removeFromParent();for(const g of own)g.dispose();for(const m of mine)m.dispose()}
 }
}
