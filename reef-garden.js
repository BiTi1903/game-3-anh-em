import * as T from './three.module.min.js?v=32f6b3b0cc66';
import {spread} from './steps.js?v=32f6b3b0cc66';
import {weave,reefLooks} from './reef-light.js?v=32f6b3b0cc66';
import {grower,mix,dice,rough,forgetFans} from './reef-grow.js?v=32f6b3b0cc66';

// The seabed of Đảo San Hô for devices with a graphics chip: sand, rocks and corals near
// and far, a garden of its own for each of the five seas, and other animals for each hour.
// Everything that stands still is grown once into a few shapes, over several frames.
const {PI,sin,cos,min,max}=Math,TAU=PI*2;
export const floorAt=-2.28;
// How high the sand lies. The floor rolls away behind the corals, like the edge of a reef.
export const ground=(x,z)=>floorAt+.09*rough(x*.55+3,.5,z*.6)*min(1,max(0,Math.abs(z)-.6)+Math.abs(x)*.12)-.066*min(0,z+2)**2-.012*max(0,z-3)**2;

// `s` stands corals on a rock: s.top(dx,dz) is the skin of the rock. `side` is -1 on the left.
const stones=[[0x7f86b8,0x57b98a],[0x5f8a72,0x8fc25a],[0x8a6fb8,0xd58ad8],[0x3f4f96,0x3fa6c8],[0xc9a878,0x5fb394]];
const on=(g,top,x,z,cx,cz,size,turn=0,lx=0,lz=0)=>g.at(x,top(x-cx,z-cz),z,size,turn,lx,lz);
// The two walls that frame the picture, seen from the edge of the screen (x = 0) inwards.
const walls=[
 function*(g,q,side){
  const {a,b,c}=q;
  if(side<0){
   on(g,a,-.35,-4,-.2,-3.7,1,.1,.1);g.fan(3.7,3,0xd4145a,0xff9ab8);yield;
   on(g,b,.75,-3.5,.7,-3,1,-.2,.12);g.fan(1.9,5,0x7a2fe0,0xdca6ff,{buds:800});yield;
   on(g,b,.2,-2.75,.7,-3,1);g.rose(.62,2,0xe0486a,0xffb59c);
   on(g,c,1.12,-2.15,1.2,-2.2,1);g.staghorn(.72,4,0xe08a1e,0xfff0a0,{stems:7});yield;
   on(g,b,1.15,-2.9,.7,-3,1);g.sponge(.8,3,0x5a2bb8,0xc79bff);
   on(g,a,-.95,-2.9,-.2,-3.7,1);g.table(.85,2,0x1f8f9c,0x9ff2dc)
  }else{
   on(g,a,-.3,-4,-.2,-3.7,1,.4,.05);g.fan(2.7,8,0xb01fa0,0xff9ce8);yield;
   on(g,b,.55,-3.3,.7,-3,1);g.staghorn(1.05,9,0xd8433c,0xffc7a0,{stems:8});yield;
   on(g,b,1.05,-2.7,.7,-3,1);g.rose(.55,6,0xc23f9a,0xffc0ec);
   on(g,c,1.35,-2.1,1.2,-2.2,1);g.sponge(.62,8,0xd07a1e,0xffe08a,{count:5});
   on(g,a,-.8,-2.95,-.2,-3.7,1);g.soft(1.1,3,0xff6fa0,0xffd0e4)
  }
  g.at(.1,ground(.1,-1.9),-1.9,1);g.brain(.42,side+4,0x2f8f6a,0xd9f58a);
  g.at(.72,ground(.7,-1.6),-1.6,1);g.anemone(.4,side+6,0xd85a4a,0xffc79a,0xff9fe0);
  g.at(-.75,ground(-.7,-1.6),-1.6,1);g.anemone(.55,side+9,0x8f3fc0,0xf0b0ff,0xfff0a0)
 },
 function*(g,q,side){
  const {a,b,c}=q,ink=[0x3f7a2a,0xc8dc4a];
  const heights=side<0?[6.6,5.6,4.4,3.2]:[5.2,6,3.8,2.7];
  for(const [i,h] of heights.entries()){const x=[-.55,.15,.65,1.15][i],z=[-4.3,-3.9,-3.4,-2.9][i];on(g,i<2?a:b,x,z,i<2?-.2:.7,i<2?-3.7:-3,1,i);g.kelp(h,side*3+i*2.3+5,i%2?0x2c6b34:ink[0],i%2?0xe2c84a:ink[1],{leaves:Math.round(9+h*3.4),wide:.1});yield}
  on(g,c,1.2,-2.2,1.2,-2.2,1);g.grass(.95,side+3,0x1f7a4a,0xb8f07a,{count:26,spread:.4});
  on(g,b,.35,-2.6,.7,-3,1);g.sponge(.75,side+4,0xc85a1e,0xffc46a);
  on(g,a,-.8,-2.95,-.2,-3.7,1);g.rose(.6,side+5,0x5a8f2a,0xe4f59a);
  g.at(.75,ground(.7,-1.6),-1.6,1);g.urchin(.2,side+3,0x5a2a8a,0xe09aff);
  g.at(.25,ground(.2,-1.8),-1.8,1);g.anemone(.42,side+6,0x2f8f6a,0xc4ffb0,0xffe27a);
  g.at(-.8,ground(-.8,-1.6),-1.6,1);g.grass(1.2,side+8,0x2a7a3a,0xd8f07a,{count:28,spread:.45})
 },
 function*(g,q,side){
  const {a,b,c}=q;
  on(g,a,-.4,-3.7,-.2,-3.7,1);g.table(side<0?1.5:1.2,side+3,0x6a2bb0,0xe3a6ff,{tiers:4});yield;
  if(side<0){on(g,a,.2,-4.2,-.2,-3.7,1,.1,.08);g.fan(3.3,11,0x4a2ad0,0xc0b4ff)}else{on(g,a,.1,-4.2,-.2,-3.7,1,.4);g.fan(2.4,14,0xb02a9c,0xffb4f0,{buds:800})}
  on(g,b,.75,-3,.7,-3,1);g.staghorn(.95,side+7,0x8a2ac0,0xffc4f6,{stems:9,spread:.95});yield;
  for(const [x,z,h,r,k,l] of [[1.05,-2.5,1.15,.13,0xb48cff,.18],[1.25,-2.3,.75,.1,0xff9fe8,.42],[.9,-2.3,.62,.09,0x8fd8ff,-.25]]){const y=b(x-.7,z+3)-.1;g.at(0,0,0);g.crystal(x,y,z,h,r,k,{lean:l,turn:x*3,glow:.35})}
  on(g,c,1.35,-2,1.2,-2.2,1);g.mushroom(.6,side+3,0xa03fc0,0xffc8f4,{glow:.12});yield;
  g.at(.4,ground(.4,-1.7),-1.7,1);g.rose(.5,side+8,0x8a3fd0,0xffb8e8);
  g.at(-.65,ground(-.6,-1.7),-1.7,1);g.anemone(.55,side+4,0x5a2fb0,0xc4a8ff,0x9ff4ff);
  g.at(.98,ground(1,-1.35),-1.35,1);g.brain(.24,side+5,0x6a3fc0,0xffb4e4)
 },
 function*(g,q,side){
  const {a,b,c}=q;
  on(g,a,-.3,-3.8,-.2,-3.7,1);g.mushroom(side<0?2.5:1.9,side+4,0x2a3fc0,0x7ff0ff,{glow:.3,count:3});yield;
  on(g,a,.35,-4.1,-.2,-3.7,1);g.kelp(side<0?4.4:5.2,side+6,0x1f3f9c,0x4fe0e0,{leaves:20,glow:.12});yield;
  on(g,b,.6,-2.9,.7,-3,1);g.mushroom(1.1,side+7,0x7a2ad0,0xffa0f4,{glow:.3});yield;
  for(const [x,z,h,r,k,l] of [[1.1,-2.6,.95,.11,0x6fe8ff,.2],[1.3,-2.4,.6,.08,0x8f8cff,.45],[.95,-2.4,.5,.07,0xb4fff0,-.2],[-.7,-2.9,1.3,.15,0x5fb8ff,-.15]]){const y=(x<0?a(x+.2,z+3.7):b(x-.7,z+3))-.12;g.at(0,0,0);g.crystal(x,y,z,h,r,k,{lean:l,turn:x*3,glow:.6})}
  on(g,c,1.3,-2.05,1.2,-2.2,1);g.soft(.72,side+3,0x2fb8e8,0xb4fff4,{twigs:8});
  g.at(.55,ground(.5,-1.6),-1.6,1);g.anemone(.46,side+4,0x2f3fb0,0x6f9cff,0x7ffff0);
  g.at(-.6,ground(-.6,-1.6),-1.6,1);g.grass(.8,side+9,0x1f3f9c,0x6ffff0,{count:24,spread:.4,glow:.5})
 },
 function*(g,q,side){
  const {a,b,c}=q,stone=0xf0dcb4,moss=0x4fae8c;
  if(side<0){
   g.at(-.15,ground(0,-4.4)+.3,-4.5,1,.12);g.arch(2,3.9,.2,stone,moss,3);yield;
   on(g,b,.75,-3.2,.7,-3,1);g.column(1.7,.17,5,stone,moss,{broken:true})
  }else{
   on(g,a,-.35,-4,-.2,-3.7,1);g.column(3.6,.24,2,stone,moss);
   on(g,a,.5,-4,-.2,-3.7,1);g.column(2.5,.22,7,stone,moss,{broken:true});
   on(g,b,1,-2.9,.7,-3,1);g.column(1.1,.17,9,stone,moss,{broken:true})
  }
  on(g,a,-.85,-3.2,-.2,-3.7,1,.2);g.fan(1.9,side+22,0xc85a1e,0xffd98a,{buds:800});yield;
  on(g,b,.3,-2.6,.7,-3,1);g.rose(.52,side+3,0xd8662a,0xffdf9a);
  on(g,c,1.2,-2.2,1.2,-2.2,1);g.staghorn(.7,side+5,0xc88a1e,0xfff2b0,{stems:8});yield;
  g.at(.55,ground(.5,-1.6),-1.6,1);g.anemone(.44,side+7,0x1f8f9c,0x9ff2e4,0xffe27a);
  g.at(-.6,ground(-.6,-1.6),-1.6,1);g.soft(.9,side+4,0xff8f5a,0xffe0b4);
  g.at(1.05,ground(1,-1.3)+.06,-1.3,1,.4);g.ball(0,.12,0,.15,.17,.15,[0xe0a860,0xb0743a],{seg:16});g.ring(0,.28,0,.09,.022,0xffd98a)
 }
];
// One small group for the far and the open parts of the floor. `k` picks which.
const kinds=[
 (g,k,r)=>[()=>g.staghorn(.6,k+2,0xd8433c,0xffd0b0,{splits:2}),()=>g.fan(1.1,k%4+30,0x8a2fc0,0xe4b8ff,{buds:380}),()=>g.brain(.34,k,0x2f8f7a,0xe4f59a),()=>g.sponge(.55,k,0xc85a9a,0xffc0e4,{count:4}),()=>g.table(.5,k,0x2f7fc0,0xb4ecff,{tiers:2}),()=>g.soft(.7,k,0xff8f6a,0xffe0c4,{twigs:6})][k%6](),
 (g,k,r)=>[()=>g.kelp(2.4+2.6*r,k+2,0x3f7a2a,0xd8dc5a,{leaves:15,wide:.1}),()=>g.grass(.9,k,0x1f7a4a,0xb8f07a,{count:20,spread:.35}),()=>g.kelp(3+2*r,k+7,0x2c6b34,0xe2c84a,{leaves:16,wide:.1}),()=>g.sponge(.5,k,0xc85a1e,0xffc46a,{count:4}),()=>g.kelp(1.8+1.6*r,k+4,0x2f7a4a,0xa8e06a,{leaves:12,wide:.09})][k%5](),
 (g,k,r)=>[()=>g.table(.62,k,0x6a2bb0,0xe3a6ff,{tiers:2}),()=>{for(let i=0;i<4;i++)g.crystal((i-1.5)*.16,-.05,.06*sin(i*3),.9-.17*i,.09,[0xb48cff,0xff9fe8,0x8fd8ff][(i+k)%3],{lean:(i-1.5)*.24,turn:i+k,glow:.35})},()=>g.fan(1.1,k%3+34,0x5a2ad0,0xd0b4ff,{buds:380}),()=>g.staghorn(.55,k,0xa02ac0,0xffc4f6,{splits:2}),()=>g.mushroom(.6,k,0x8a3fd0,0xffc8f4,{glow:.12})][k%5](),
 (g,k,r)=>[()=>g.mushroom(.75+.4*r,k,0x2a3fc0,0x7ff0ff,{glow:.3}),()=>{for(let i=0;i<4;i++)g.crystal((i-1.5)*.15,-.05,.05*sin(i*3),.75-.14*i,.075,[0x6fe8ff,0x8f8cff,0xb4fff0][(i+k)%3],{lean:(i-1.5)*.26,turn:i+k,glow:.6})},()=>g.kelp(2.2+1.6*r,k,0x1f3f9c,0x4fe0e0,{leaves:12,glow:.12}),()=>g.grass(.6,k,0x1f3f9c,0x6ffff0,{count:18,spread:.3,glow:.5})][k%4](),
 (g,k,r)=>[()=>g.column(1.2+1.3*r,.17,k,0xf0dcb4,0x4fae8c,{broken:k%4>1}),()=>g.staghorn(.55,k,0xc88a1e,0xfff2b0,{splits:2}),()=>g.fan(1,k%3+38,0xc85a1e,0xffd98a,{buds:380}),()=>g.column(.7+r,.17,k+3,0xf0dcb4,0x4fae8c,{broken:true}),()=>g.rose(.4,k,0xd8662a,0xffdf9a,{rings:4})][k%5]()
];
// What stands alone in the distance, so that every sea has a skyline of its own.
const sights=[
 null,null,
 g=>{for(const [x,h,l] of [[-.5,2.4,-.16],[0,3.2,.05],[.55,2,.28]])g.crystal(x,-.1,0,h,.26,0xb79cff,{lean:l,turn:x,glow:.25})},
 // The ribs of a whale that lay down here long ago.
 g=>{for(let i=0;i<7;i++){const h=1.9-.2*Math.abs(i-2.5),x=(i-3)*.52;for(const s of [-1,1])g.tube([[x,-.1,s*.15],[x-.08,h*.45,s*.95],[x-.02,h*.9,s*.72],[x+.1,h*1.06,s*.12]],[.1,.085,.06,.02],[0x8fa0d8,0xe4ecff],{sides:7,steps:9,life:[0,0,.06,1.3]})}g.tube([[-1.9,1.9,0],[0,2.08,0],[1.9,1.6,0],[2.7,.8,0]],[.05,.12,.09,.04],[0x8fa0d8,0xdfe8ff],{sides:8,steps:14,life:[0,0,.06,1.3]})},
 g=>{
  // A temple on three steps, with the star it is named after.
  const stone=0xf0dcb4,moss=0x4fae8c;for(let i=0;i<3;i++)g.block(0,.1+i*.2,0,4.6-i*.5,.22,2-i*.4,mix(stone,moss,.15*i),{seg:22,wear:.1});
  for(const x of [-1.6,-.55,.55,1.6]){g.at(x,.6,.35);g.column(2.1,.17,x*3+9,stone,moss)}g.at(0,0,0);
  g.block(0,2.8,.35,4.1,.26,.8,stone,{seg:22,wear:.1});
  g.sheet(1,8,(u,v)=>[(v-.5)*4.3,2.93+(1-Math.abs(v-.5)*2)*.85*u,.62-u*.05],()=>mix(stone,moss,.2),{life:[0,0,0,1.6]});
  for(let i=0;i<5;i++){const a=PI/2+i*TAU/5;g.crystal(cos(a)*.02,3.2+sin(a)*.02,.72,.3,.07,0xffe08a,{lean:PI/2-a,glow:.8})}
 }
];

// The corners in front of everything, close to the glass.
const corners=[
 (g,side)=>{const l=side<0;g.at(.05,ground(0,2.4)-.02,2.4,1);l?g.anemone(.62,3,0xe0663a,0xffc79a,0xffa0e8):g.staghorn(.8,14,0xd83a6a,0xffc4d0,{stems:9,spread:.95});g.at(.62,ground(.6,3),3,1);l?g.staghorn(.5,21,0x7a3fd0,0xe4c4ff,{stems:8,spread:1}):g.brain(.3,4,0x2f8f8a,0xd9f58a);g.at(.7,ground(.7,1.7),1.7,1);l?g.soft(.55,8,0xff7f9f,0xffe0e8):g.sponge(.5,9,0x6a2bc8,0xd4a8ff,{count:5})},
 (g,side)=>{g.at(.05,ground(0,2.4)-.02,2.4,1);g.grass(1.5,side+13,0x1f6a3a,0xc4f07a,{count:34,spread:.5});g.at(.65,ground(.6,3),3,1);side<0?g.urchin(.2,4,0x6a2a8a,0xffa8e0):g.anemone(.4,7,0x2f8f5a,0xc4ffa0,0xffe27a);g.at(.6,ground(.7,1.7),1.7,1);side<0?g.sponge(.55,4,0xd0601e,0xffcf7a,{count:5}):g.rose(.42,5,0x6a9f2a,0xecf5a0)},
 (g,side)=>{g.at(.05,ground(0,2.4)-.02,2.4,1);side<0?g.rose(.62,4,0x8a2fd0,0xffb0ee):g.staghorn(.8,17,0x7a2ac8,0xf4c0ff,{stems:9,spread:.95});g.at(0,0,0);for(let i=0;i<4;i++)g.crystal(.62+i*.13,ground(.7,2.9)-.06,2.9-.1*(i%2),[.5,.72,.42,.28][i],.075,[0xff9fe8,0xb48cff,0x8fd8ff,0xffc4f0][i],{lean:-.25+.22*i,turn:i,glow:.35});g.at(.72,ground(.7,1.7),1.7,1);g.anemone(.36,side+5,0x5a2fc0,0xd4a8ff,0x9ff4ff)},
 (g,side)=>{g.at(.05,ground(0,2.4)-.02,2.4,1);side<0?g.anemone(.62,6,0x2a3fc8,0x6fb0ff,0x9ffff0):g.mushroom(.9,5,0x5a2ad0,0xa8f4ff,{glow:.3});g.at(0,0,0);for(let i=0;i<4;i++)g.crystal(.62+i*.13,ground(.7,2.9)-.06,2.9-.1*(i%2),[.42,.66,.46,.28][i],.07,[0x6fe8ff,0xb4fff0,0x8f8cff,0x6fe8ff][i],{lean:-.25+.22*i,turn:i,glow:.6});g.at(.7,ground(.7,1.7),1.7,1);g.soft(.5,side+6,0x2fb8e8,0xb4fff4)},
 (g,side)=>{g.at(.05,ground(0,2.4)-.02,2.4,1);side<0?g.rose(.62,4,0xd8602a,0xffe0a0):g.anemone(.6,7,0x1f8f9c,0xa8f4e4,0xffe27a);g.at(.68,ground(.7,3)+.05,3,1,.4);if(side<0){g.ball(0,.14,0,.2,.2,.2,[0xe8b468,0xb0743a],{seg:20});g.tube([[0,.3,0],[0,.42,0],[0,.46,0]],[.085,.07,.11],0xffd98a,{sides:12,steps:4,close:false})}else g.block(0,.12,0,.42,.3,.34,0xf0dcb4,{turn:.5,seg:18});g.at(.7,ground(.7,1.7),1.7,1);g.staghorn(.5,side+9,0xc88a1e,0xfff2b0,{stems:8})}
];
function* wall(g,region,side,rich){
 const [stone,moss]=stones[region],deep=region*7+(side<0?3:8);g.at(0,0,0);
 const a=g.boulder(-.2,ground(0,-3.7)+.1,-3.7,1.35,side<0?1.35:1.05,1,deep,stone,moss);
 const b=g.boulder(.7,ground(.7,-3)+.02,-3,.72,.72,.6,deep+1,stone,moss);
 const c=g.boulder(1.22,ground(1.2,-2.2),-2.2,.42,.32,.36,deep+2,stone,moss);
 g.boulder(-1.7,ground(-1.7,-3.2)+.2,-3.2,1.1,1.5,.9,deep+3,stone,moss);yield;
 yield* walls[region](g,{a,b,c},side);corners[region](g,side);yield;
 if(rich)for(let i=0;i<4;i++){g.at(-1.2-.55*i,ground(-1.2-.55*i,-2.3)+.75-.2*i,-2.4+.12*i,1);kinds[region](g,i*2+(side<0?1:4),.6);yield}
}
// Rocks and corals between the walls, up to `reach` steps away from the middle.
function* middle(g,region,reach,rich){
 const [stone,moss]=stones[region],r=dice(region*131+17),sight=sights[region];
 if(sight){const from=g.corners;g.at(0,0,0);sight(g);if(region===4)g.carry(from,.55,ground(.55,-7)+.55,-6.9,.62,-.3);else g.carry(from,.5,ground(.5,-6.4)+.3,-6.4,.95,.2);yield}
 for(let i=0;i<Math.round(reach*(rich?2.6:1.7));i++){
  const x=((i*.618)%1*2-1)*reach,z=-3.4-2.7*r(),w=.35+.45*r();g.at(0,0,0);
  const top=g.boulder(x,ground(x,z),z,w,w*.62,w*.7,i+region*9,stone,moss);
  g.at(x,top(0,0),z,.8+.5*r(),r()*6);kinds[region](g,i,r());yield;
  if(rich){const X=x+w*.7;g.at(X,ground(X,z+.5),z+.5,.55+.3*r(),r()*6);kinds[region](g,i+3,r());yield}
 }
 // Small finds on the open sand.
 for(let i=0;i<Math.round(reach*(rich?3.4:2));i++){
  const x=((i*.618+.31)%1*2-1)*reach,z=-1.2+5.2*((i*.755+.2)%1),n=(i*5+(i>>3)*3+region)%8,small=1.05+.6*r();g.at(x,ground(x,z)+.01,z,small,r()*6);
  if(n===0)g.star(.24,i,[0xe0552a,0xb0428a,0xd0602a,0x3f6fd8,0xe0a02a][region],[0xffb07a,0xffc0f0,0xffb8e4,0x9fe4ff,0xfff0b0][region]);
  else if(n===1){g.at(x,ground(x,z),z,small,-.3+.6*r());g.scallop(.19,0xffd9e4,0xe07f9a,{open:.9})}
  else if(n===2){g.at(x,ground(x,z)+.04,z,small,.3);g.conch(.2,0xffe9d0,0xd08a5a)}
  else if(n===3)g.grass(.42,i,[0x1f8f6a,0x2a7a3a,0x6a3fc0,0x1f4fb0,0x2a8f7a][region],[0xa8f0b0,0xd8f07a,0xe4b4ff,0x7ff4ff,0xc8f09a][region],{count:12,spread:.16,glow:region===3?.4:0});
  else if(n===4)g.urchin(.11,i,0x4a2a8a,0xd89aff);
  else for(let k=0;k<3;k++)g.ball((k-1)*.13,.01,.05*sin(k*4+i),.07-.012*k,.045,.06,mix(stone,0xffffff,.15*k),{seg:8,life:[0,0,0,1.7]});
  if(!(i%4))yield
 }
}

function sandShape(rich){
 const nx=rich?84:56,nz=rich?52:36,P=[],D=[],I=[],row=t=>10-21*Math.pow(t,.86);
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*12,z=row(j/nz);P.push(x,ground(x,z),z);D.push(1)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('dim',new T.Float32BufferAttribute(D,1));g.setIndex(I);return g
}
// The dark that a rock or an ornament leaves on the sand around it.
function dimSand(shape,spots){
 const p=shape.attributes.position,d=shape.attributes.dim;
 for(let i=0;i<p.count;i++){let k=1;for(const [x,z,r] of spots){const q=Math.hypot(p.getX(i)-x,(p.getZ(i)-z)*1.15)/r;if(q<1.5)k*=1-.62*max(0,1-q/1.5)**1.2}d.setX(i,max(.3,k))}
 d.needsUpdate=true
}
function quads(list,names){
 const lists=names.map(()=>[]),I=[];let n=0;
 for(const make of list){[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y])=>make(x,y).forEach((part,i)=>lists[i].push(...part)));I.push(n,n+1,n+2,n,n+2,n+3);n+=4}
 const g=new T.BufferGeometry();names.forEach(([name,size],i)=>g.setAttribute(name,new T.Float32BufferAttribute(lists[i],size)));g.setIndex(I);return g
}
function moteShape(rich){
 const r=dice(77),list=[],vents=[-2.7,.9,3.6,-5.4,6.1];
 for(let i=0;i<(rich?90:44);i++){const x=(r()*2-1)*7,y=r()*7.6-2.6,z=r()*3-1,s=.014+.03*r()*r(),q=r();list.push((a,b)=>[[x,y,z],[a,b,s,0],[q,0]])}
 for(let i=0;i<(rich?54:28);i++){const x=vents[i%5]+(r()-.5)*.3,z=-1.6+(i%5)*.35,s=.025+.075*r()*r(),q=r(),o=r();list.push((a,b)=>[[x,floorAt-.2,z],[a,b,s,1],[q,o]])}
 return quads(list,[['position',3],['mark',4],['seed',2]])
}
function beamShape(){
 return quads([[-3.6,1.1,-1.4],[-1.2,.8,.6],[.5,1.3,-.6],[2.4,.7,1],[4.6,1.2,-1]].map(([x,w,z],i)=>(a,b)=>[[x+a*w*(b>0?.55:1.25)+(b>0?.9:-.5),b>0?5.8:-2.7,z],[a,b*.5+.5,i]]),[['position',3],['mark',3]])
}
// A shoal, three lanterns of jelly, or two mantas. See the drift look in reef-light.js.
function animals(kind){
 const g=grower(.6),homes=[],mine=home=>{while(homes.length<g.corners*4)homes.push(...home)};
 if(kind===0)for(let i=0;i<54;i++){
  const id=i*2.399,l=.1+.035*sin(i*5),k=[0xe8fbff,0xffe9a0,0xbfe4ff][i%3];
  g.sheet(4,2,(u,v)=>[l*(1-2*u),(v*2-1)*l*.42*sin(PI*min(1,u*.96+.06)),l*.1*sin(PI*u)*(v===.5?1:0)],(u,v)=>mix(k,0x3f7fc0,v>.6?.6:0),{life:[0,id,.38,0]});
  g.sheet(1,1,(u,v)=>[-l*(.85+.5*u),(v*2-1)*l*(.06+.4*u),0],()=>mix(k,0x3f7fc0,.3),{life:[0,id,.38,0]});
  mine(i<34?[.7,1.3,-4.6,1]:[-1.6,.1,-5.6,-1])
 }
 if(kind===1)[[-1.15,2,-3.1,1.15],[1.05,.75,-3.6,.85],[.25,3.1,-4.3,.65],[-3.6,1.2,-3.4,1],[3.9,1.9,-3.2,1.1]].forEach(([x,y,z,k],i)=>{
  const ink=[0xff9ff0,0x7fe8ff,0xb09cff,0xffc48f,0x8ffff0][i],soft=mix(ink,0xffffff,.45),life=(beat,glow)=>[beat,i*2.1,glow,1],s=.42*k;
  g.sheet(10,30,(u,v)=>{const a=TAU*v,t=u*1.72,l=s*sin(t)*(1+.05*cos(a*8)*u*u);return [cos(a)*l,s*.86*cos(t)+.03*s*cos(a*8)*u*u,sin(a)*l]},(u,v)=>mix(soft,ink,u+.25*cos(TAU*v*8)),{wrap:true,life:u=>life(u,u>.9?.8:.12)});
  g.sheet(6,18,(u,v)=>{const a=TAU*v,t=u*1.4,l=s*.55*sin(t);return [cos(a)*l,s*.5*cos(t)+.02,sin(a)*l]},()=>mix(ink,0xffffff,.7),{wrap:true,life:life(.6,.7)});
  for(let j=0;j<11;j++){const a=j*TAU/11,d=s*(j%2?.82:.3),l=k*(j%2?1.5:.95),w=j%2?.009:.05;g.sheet(12,2,(u,v)=>[cos(a)*d*(1-.35*u)+(v*2-1)*w*k*(1-.8*u)*(1+.5*sin(u*24)),-.12*s-l*u,sin(a)*d*(1-.35*u)+.05*k*sin(u*9+j)],u=>mix(soft,ink,u),{life:u=>life(1-u,.35)})}
  mine([x,y,z,1])
 });
 if(kind===2)[[0,1.9,-4.4,.95],[.6,.3,-5.4,-.62]].forEach(([x,y,z,k],i)=>{
  const s=Math.abs(k);
  g.sheet(12,20,(u,v)=>{const w=v*2-1,a=Math.abs(w),front=.42*(1-a**1.4)-.1*a,back=-.3*(1-a)**1.3-.16*a;return [s*(front+(back-front)*u),s*.12*sin(PI*u)*(1-a)**1.5,s*w*1.05]},(u,v)=>{const a=Math.abs(v*2-1);return mix(mix(0x2a3f7a,0x5f7fc8,a),0xffffff,a>.4&&a<.6&&u<.35?.5:0)},{life:(u,v)=>[.34*s*(v*2-1)**2,i*2.6,.34,2]});
  g.tube([[-.28*s,0,0],[-.8*s,.02,0],[-1.4*s,0,0]],[.02,.012,.003],0x3a4f8a,{sides:4,steps:6,life:[0,i*2.6,.34,2]});
  for(const w of [-1,1])g.tube([[.36*s,0,w*.1*s],[.52*s,-.02,w*.1*s],[.58*s,-.06,w*.05*s]],[.035*s,.03*s,.01*s],0x4f6fb8,{sides:5,steps:4,life:[0,i*2.6,.34,2]});
  mine([x,y,z,Math.sign(k)])
 });
 const shape=g.build();shape.setAttribute('home',new T.Float32BufferAttribute(homes,4));return shape
}

// `rich`: the highest picture level. The middle one has fewer corals and no beams in front.
export const gardenParts={wall,middle,animals};
export function reefGarden(scene,{rich,still}){
 const looks=reefLooks(),bed=new T.Group(),shapes=new Set();
 bed.matrixAutoUpdate=false;scene.add(bed);
 const mats={},mat=name=>mats[name]??=looks[name](),keep=g=>{shapes.add(g);return g},free=m=>{if(!m)return;m.removeFromParent();shapes.delete(m.geometry);m.geometry.dispose()};
 const put=(parent,g,m,order=0)=>{const q=new T.Mesh(keep(g),m);q.frustumCulled=false;q.renderOrder=order;parent.add(q);return q};
 let job,steps,closed=false,region=-1,theme=-1,reach=0,half=0,seaMood,floor,shades,crowd,left,right,between,ready=false,since=0,crowdKind=-1,decor=[];
 function dim(){if(floor){const x=half;dimSand(floor.geometry,[[-x-.2,-3.6,2],[-x+.7,-2.8,1.1],[-x+1.2,-2.1,.7],[-x+.1,-1.8,.8],[x+.2,-3.6,2],[x-.7,-2.8,1.1],[x-1.2,-2.1,.7],[x-.1,-1.8,.8],...decor])}}
 function place(){if(left){left.position.x=-half;right.position.x=half+.12}dim()}
 function open(){
  looks.sea.net.value=blank();
  put(scene,new T.PlaneGeometry(2,2,16,32),mat('water'),60);
  floor=put(bed,sandShape(rich),mat('sand'),50);
  shades=put(bed,quads(Array.from({length:26},()=>(a,b)=>[[0,0,0],[a,b,0]]),[['position',3],['mark',3]]),mat('shadow'),1);
  for(const a of Object.values(shades.geometry.attributes))a.setUsage(T.DynamicDrawUsage);
  shades.geometry.setDrawRange(0,0);
  if(!still)put(scene,moteShape(rich),mat('motes'),3);
  if(rich)put(scene,beamShape(),mat('beams'),2)
 }
 // One even dot until the net of sunlight is woven: that takes about a tenth of a second,
 // which the first steps of build() share out over some frames.
 let plain=null;
 const blank=()=>{const t=plain=new T.DataTexture(new Uint8Array([46,128,0,128]),1,1);t.needsUpdate=true;return t};
 function* build(){
  const next=[],stand=function*(steps,parent){const g=grower(rich?reach>3.6?.68:.86:.55),made=[];yield* steps(g);yield;for(const [q,look] of [[g,'grow'],[g.lace,'lace']])if(q.corners){const m=put(parent,q.build(),mat(look),parent===bed?3:2);m.visible=false;next.push(m);made.push(m);yield}return made};
  if(plain){const net=yield* weave();if(plain){looks.sea.net.value=net;plain.dispose();plain=null}}
  let done=false;const l=new T.Group(),r=new T.Group();bed.add(l,r);r.scale.set(-1.1,1.1,1);r.position.y=.24;
  try{
   yield* stand(g=>wall(g,region,-1,rich&&reach>3),l);yield* stand(g=>wall(g,region,1,rich&&reach>3),r);const m=yield* stand(g=>middle(g,region,reach,rich),bed);
   if(left){for(const q of [...left.children,...right.children,...between])free(q);left.removeFromParent();right.removeFromParent()}
   left=l;right=r;between=m;for(const q of next)q.visible=true;place();ready=true;if(!looks.sea.grown.value)since=0
   done=true
  }finally{
   // Another corner of the sea was chosen meanwhile, or it failed: nothing half built stays.
   if(!done){for(const q of next)free(q);l.removeFromParent();r.removeFromParent()}
  }
 }
 function begin(){job?.cancel();steps?.return();steps=build();job=spread(steps,()=>{job=null},e=>{job=null;console.error(e)},7)}
 open();
 return {bed,looks,mat,ground,
  // `w`, `h`: half of what the camera shows before any zoom.
  fit(w,h){
   half=w;looks.sea.tall.value=h;
   const lean=min(.3,max(.1,.1+(h-2.9)*.125));bed.matrix.set(1,0,0,0,0,1,-lean,0,0,0,1,0,0,0,0,1);bed.matrixWorldNeedsUpdate=true;
   const need=min(9,w/.76+.6);if(region>=0&&need>reach){reach=need;begin()}else{reach=max(reach,need);place()}
  },
  // Ornaments darken the sand below them.
  stand(list){decor=list;dim()},
  sea(tank){
   if(tank.region!==region||tank.theme!==theme){
    seaMood=looks.set(tank.region,tank.theme);const moved=tank.region!==region;region=tank.region;theme=tank.theme;
    if(moved)begin();
    const kind=region===3||theme===2?1:theme===1?2:0;
    if(kind!==crowdKind){free(crowd);crowdKind=kind;crowd=put(scene,animals(kind),mat('drift'));crowd.material.depthWrite=kind!==1}
   }
   return seaMood
  },
  update(t,dt,camera,fish){
   const {sea}=looks,z=camera.zoom;sea.clock.value=t;
   sea.frame.value.set(camera.position.x,camera.position.y-20*sin(.11)+(camera.top+camera.bottom)/2,(camera.right-camera.left)/2/z,(camera.top-camera.bottom)/2/z);
   sea.lean.value=.012*sin(t*.16)+camera.position.x*.03;
   if(ready&&sea.grown.value<1){since+=dt;const k=still?1:min(1,since/1.3);sea.grown.value=1-(1-k)**3}
   const {position:p,mark:m}=shades.geometry.attributes;let n=0;
   for(const a of fish){
    if(n===26)break;
    const size=a.root.scale.x,x=a.x+.1*(a.y-floorAt),z=a.z*.8+.35,high=max(0,a.y-floorAt),wide=size*(1+.05*high),dark=.62*max(.12,1-high*.17),c=cos(a.turn),s=sin(a.turn),y=ground(x,z)+.03;
    for(let k=0;k<4;k++){const u=k===1||k===2?1:-1,v=k>1?1:-1,X=u*wide*.8,Z=v*wide*.62;p.setXYZ(n*4+k,x+X*c+Z*s,y,z-X*s+Z*c);m.setZ(n*4+k,dark)}n++
   }
   shades.geometry.setDrawRange(0,n*6);p.needsUpdate=m.needsUpdate=true
  },
  get settled(){return !job&&looks.sea.grown.value===1},
  dispose(){if(closed)return;closed=true;job?.cancel();for(const g of shapes)g.dispose();looks.dispose();looks.sea.net.value?.dispose();bed.removeFromParent();forgetFans()}}
}
