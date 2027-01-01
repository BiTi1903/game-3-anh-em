import * as T from './three.module.min.js';
import {clay,quads,mix,dice,rough} from './garden-clay.js';

// The five floating islands of Đảo Mây in 3D, each with a place of its own on it, the
// streams that fall from them, the clouds around them and the small islands far away.
// The pots stand at x=-1.5, 0 and 1.5 on the line z=0, where the ground lies at y=-.5.
const {PI,sin,cos,min,max,abs,pow}=Math,TAU=PI*2;
export const potAt=[-1.5,0,1.5];
const smooth=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// grass from shade to light, lip, earth, rock, moss.
const lands=[
 {grass:[0x3f9e2e,0xa6e64e],lip:0xc8f56a,earth:0xa8623a,rock:[0x5c4a78,0xb08a9a],flowers:[0xffffff,0xff7fb4,0xffd23f]},
 {grass:[0xe0628e,0xffc4d8],lip:0xffe2ec,earth:0x9c4a6c,rock:[0x6a3f86,0xc98ab8],flowers:[0xffffff,0xff5a94,0xfff0a8]},
 {grass:[0xc8661a,0xffc24a],lip:0xffdf70,earth:0x7c3a26,rock:[0x5a2f4a,0xb8705a],flowers:[0xff5a2a,0xfff0c0,0xffa21f]},
 {grass:[0x9cc8ec,0xffffff],lip:0xffffff,earth:0x4f86c4,rock:[0x2f57a8,0x9fdcf8],flowers:[0xa8f0ff,0xffffff,0xc4b8ff]},
 {grass:[0x5a32b8,0xb884ff],lip:0xe0b8ff,earth:0x3f2090,rock:[0x26145e,0x7c4fd0],flowers:[0xffe27a,0x8ff4ff,0xffa8f4]}
];
const middle=-.55,wide=2.82,deep=1.6;
const edge=a=>{const c=abs(cos(a)),s=abs(sin(a)),k=1/pow(pow(c,2.5)+pow(s,2.5),1/2.5);return k*(1+.035*sin(a*5+1)+.025*sin(a*11+2)+.015*sin(a*23))};
export const ground=(x,z,n=0)=>{const a=Math.atan2((z-middle)/deep,x/wide),r=Math.hypot(x/wide,(z-middle)/deep)/edge(a);return -.5+.3*smooth(-.75,-1.75,z)+.05*rough(x*1.3+n*7,1,z*1.3)*smooth(.45,.8,abs(z))-.16*smooth(.84,1.03,r)};
const still=[0,0,0,0],wood=[0,0,0,2],gold=[0,0,.06,4];

function land(g,n,snow){
 const {grass,lip,earth,rock}=lands[n],spots=[];
 const ring=(a,u)=>{const k=edge(a)*u;return [cos(a)*wide*k,middle+sin(a)*deep*k]};
 // Shade under the pots, thrown to the right and to the back.
 const dark=(x,z)=>{let k=1;for(const p of potAt){k*=1-.62*max(0,1-Math.hypot((x-p-.2)/.86,(z+.16)/.62));k*=1-.4*max(0,1-Math.hypot((x-p)/.66,z/.62))}for(const [a,b,r] of spots)k*=1-.5*max(0,1-Math.hypot((x-a-.12)/r,(z-b)/(r*.75)));return k};
 function top(){
  const round=g.few(120,58);
  g.sheet(g.few(18,11),round,(u,v)=>{const [x,z]=ring(TAU*v,u);return [x,ground(x,z,n),z]},(u,v,p)=>{
   const q=.5+.5*rough(p[0]*1.6+n*5,2,p[2]*2.2),f=.5+.5*rough(p[0]*6,n,p[2]*6),path=max(0,1-abs(p[2]-.46-.09*sin(p[0]*2.2))*4.2)*smooth(2.7,1.9,abs(p[0]));
   return mix(mix(mix(grass[0],grass[1],.12+.55*q+.28*f),lip,smooth(.8,1,u)*.5),snow?0xc8e4fa:mix(earth,0xffe2b0,.55),path*.5).multiplyScalar(dark(p[0],p[2]))
  },{wrap:true,flip:false,life:[0,0,0,snow?0:1]});
  // The lip hangs over the edge in soft drops.
  const drop=a=>.17+.13*abs(sin(a*9+n))+.12*max(0,sin(a*4+n*2))+.07*abs(sin(a*21));
  // As many steps around as the lip: where the two differ, dark rock shows between them.
  g.sheet(5,round,(u,v)=>{const a=TAU*v,[x,z]=ring(a,1+.045*sin(u*PI)-.03*u),y=ground(...ring(a,1),n);return [x,y-drop(a)*u,z]},(u,v)=>mix(mix(lip,grass[1],u*1.5),grass[0],u*.75-.12),{wrap:true,flip:false,life:[0,0,0,snow?0:1]})
 }
 function under(){
  const line=[.965,.96,.92,.8,.66,.45,.24,.02];
  g.sheet(g.few(22,13),g.few(76,40),(u,v)=>{
   const a=TAU*v,i=min(6.999,u*7),j=i|0,k=line[j]+(line[j+1]-line[j])*(i-j),hang=max(0,rough(cos(a)*2.4+n*3,5,sin(a)*2.4)),step=.045*Math.sign(sin(u*21+a*2))*sin(PI*u),b=min(.97,k*(1+.12*rough(cos(a)*3+n,u*5,sin(a)*3)+step)),[x,z]=ring(a,.985*b);
   return [x,(ground(...ring(a,1),n)+.5)*(1-u)-.6-1.6*pow(u,.95)-.55*hang*u*u,z]
  },(u,v,p)=>{const layer=.5+.5*sin(u*26+rough(p[0]*2,p[1]*2,p[2]*2)*2.4),k=mix(earth,mix(rock[0],rock[1],layer*.75+.25*(1-u)),smooth(.08,.26,u));return mix(k,grass[0],max(0,.42*rough(p[0]*2.4,p[1]*2.2,p[2]*2.4)-.05)).multiplyScalar(.62+.38*smooth(0,.12,u))},{wrap:true,flip:true,life:wood});
  // Stones and crystals grow out of the rock.
  const r=dice(n*91+13);
  for(let i=0;i<g.few(12,7);i++){const a=.15+PI*(i+.5)/12,k=.86-.3*r(),[x,z]=ring(a,k),y=-.85-.75*r();g.ball(x,y,z,.16+.2*r(),.12+.14*r(),.15,mix(rock[0],rock[1],.4+.6*r()),{seg:9,bump:(X,Y,Z)=>.22*rough(X*2+i,Y*2,Z*2),life:wood})}
  for(const [a,h,k] of [[1.05,.42,.66],[1.9,.5,.62],[2.3,.34,.7]]){const [x,z]=ring(a,k);for(const q of [-.35,.2,.6])g.place(x,-1.15,z,1,[PI-.5,0,q+cos(a)*.5],()=>g.crystal(h*(1-abs(q)*.4),.06,[0x9fff8a,0xffa8e8,0xffc24a,0x9ff4ff,0xe0a0ff][n],{glow:.5}))}
  // Roots and vines that sway below.
  if(!snow)for(let i=0;i<g.few(14,8);i++){const a=.12+PI*.95*i/14,[x,z]=ring(a,.97),l=.35+.5*r();g.tube([[x,-.68,z],[x+.05,-.72-l*.5,z+.05],[x-.02,-.72-l,z+.02]],[.017,.012,.006],[grass[0],lip],{sides:4,steps:5,life:u=>[.1*u*u*l,i,0,1]});for(let k=0;k<5;k++)g.place(x,-.74-l*k/5,z+.03,1,[1.2,k*2.4,0],()=>g.leaf(.1,.035,[grass[0],lip],{nu:3,life:[.1*(k/5)**2*l,i,0,1]}))}
 }
 return {spots,top,under,ring}
}
// ---- Things that grow -------------------------------------------------------------------
const blade=(g,x,y,z,h,ink,a,at)=>g.place(x,y,z,1,[0,a,0],()=>g.sheet(3,1,(u,v)=>[(v-.5)*.05*(1-u*.9),h*u,.3*h*u*u],u=>mix(ink[0],ink[1],u),{life:u=>[.16*h*u*u,at,0,1]}));
function meadow(g,n,snow){
 const {grass,lip,flowers}=lands[n],r=dice(n*57+5),free=(x,z)=>abs(z)>.52||abs(((x+.75)%1.5+1.5)%1.5-.75)>.6;
 for(let i=0;i<g.few(150,56);i++){const a=r()*TAU,k=.3+.67*Math.sqrt(r()),q=edge(a)*k,x=cos(a)*wide*q,z=middle+sin(a)*deep*q,at=x*1.7;if(!free(x,z))continue;for(let j=0;j<3;j++)blade(g,x+.05*(r()-.5),ground(x,z,n)-.015,z,(snow?.09:.13)+.1*r(),snow?[0x8fc4e8,0xffffff]:[grass[0],mix(lip,grass[1],r())],r()*TAU,at)}
 for(let i=0;i<g.few(54,26);i++){
  const front=i%5<3,a=front?.25+(PI-.5)*r():r()*TAU,q=edge(a)*(front?.86+.1*r():.55+.35*r()),x=cos(a)*wide*q,z=middle+sin(a)*deep*q,h=.07+.13*r(),ink=flowers[i%3];if(!free(x,z))continue;
  const y=ground(x,z,n),s=.034+.018*r();g.tube([[x,y-.02,z],[x,y+h,z]],.008,grass[0],{sides:3,steps:1,life:u=>[.1*h*u,x*1.7,0,1]});
  g.place(x,y+h,z,1,[.75,r()*6,0],()=>{for(let k=0;k<5;k++)g.ball(cos(k*TAU/5)*s,sin(k*TAU/5)*s,0,s*.74,s*.74,s*.4,ink,{seg:6,life:[.1*h,x*1.7,n===4?.45:.08,0]});g.ball(0,0,s*.35,s*.55,s*.55,s*.4,ink===flowers[2]?0xff7a2a:0xffc93c,{seg:5,life:[.1*h,x*1.7,.15,0]})})
 }
}
const crown=(g,x,y,z,r,ink,at,n=16,glow=0)=>{
 // Many round heads, light on top, with single leaves that break the outline.
 for(let i=0;i<g.few(n,9);i++){const q=i/n,a=i*2.4+at,e=1-2*q*.86,k=Math.sqrt(1-e*e),X=x+cos(a)*k*r*.72,Y=y+e*r*.58,Z=z+sin(a)*k*r*.6,s=r*(.42+.1*sin(i*5));g.ball(X,Y,Z,s,s*.86,s,(u,v,p)=>mix(ink[0],ink[1],.05+.95*smooth(y-r*.75,y+r*.95,p[1])+.18*(1-u)-.1),{seg:13,bump:(a,b,c)=>.1*rough(a*4+i,b*4,c*4),life:[.035,at+i*.2,glow,1]})}
 const r1=dice(at*31+7);for(let i=0;i<g.few(n*5,n*2);i++){const a=r1()*TAU,e=r1()*1.7-.75,k=Math.sqrt(max(0,1-e*e));g.place(x+cos(a)*k*r*1.08,y+e*r*.94,z+sin(a)*k*r*.95,1,[r1()*2-.6,a,r1()*2-1],()=>g.leaf(r*.17,r*.07,mix(ink[0],ink[1],.45+.35*e+.25*r1()),{nu:3,life:[.05,at+i*.3,glow,1]}))}
};
const trunk=(g,points,radii,ink=[0x5c3422,0xa8703e])=>g.tube(points,radii,ink,{sides:9,steps:points.length*4,close:false,life:wood});
function bush(g,x,z,r,ink,n,dots){const y=ground(x,z,n);for(let i=0;i<6;i++){const a=i*2.4;g.ball(x+cos(a)*r*.55*(i?1:0),y+r*(i?.4:.68),z+sin(a)*r*.35,r*.6,r*.55,r*.55,u=>mix(ink[1],ink[0],u*1.2),{seg:10,bump:(X,Y,Z)=>.12*rough(X*4+i,Y*4,Z*4),life:[.012,x,0,1]})}if(dots)for(let i=0;i<9;i++){const a=i*.7-.2,e=.2+.7*((i*.618)%1);g.ball(x+cos(a)*r*.95*Math.sqrt(1-e*e*.6),y+r*(.25+e*.8),z+sin(a)*r*.75,r*.11,r*.11,r*.09,dots,{seg:6,life:[.012,x,.12,0]})}}
const stone=(g,x,z,s,ink,n)=>g.ball(x,ground(x,z,n)+s*.25,z,s,s*.65,s*.8,[mix(ink,0xffffff,.25),ink],{seg:10,bump:(X,Y,Z)=>.2*rough(X*2+x*9,Y*2,Z*2),life:wood});
function toadstool(g,x,z,s,ink,n){const y=ground(x,z,n);g.place(x,y,z,s,[0,0,.1],()=>{g.vase([[.055,0],[.04,.1],[.045,.2]],0xfff0dc,{sides:8,life:still});g.vase([[.03,.17],[.15,.18],[.13,.26],[.07,.32],[.005,.34]],ink,{sides:14,life:[0,0,.1,0]});for(let i=0;i<6;i++){const a=i*2.4,k=i?.1:.02;g.ball(cos(a)*k,.31-k*.55,sin(a)*k,.022,.014,.022,0xffffff,{seg:6})}})}
function pane(g,x,y,z,w,h,frame=0x7a4a2c,ink=0xffd98a){g.block(x,y,z,w*1.3,h*1.24,.05,frame,{seg:10,wear:.14});g.block(x,y,z+.018,w,h,.05,ink,{seg:8,wear:.12,life:[0,0,.55,0]});g.block(x,y,z+.036,w*.1,h,.03,frame,{seg:6});g.block(x,y,z+.036,w,h*.08,.03,frame,{seg:6})}
function lamp(g,x,y,z,ink=0xffd27a,s=1){g.place(x,y,z,s,[0,0,0],()=>{g.vase([[.02,-.09],[.055,-.06],[.06,.02],[.02,.06]],ink,{sides:8,life:[.02,x,1,0]});g.vase([[.07,.05],[.02,.1],[.004,.13]],0x8a4f2a,{sides:8,life:[.02,x,0,4]})})}
function pine(g,x,z,h,ink,n,snow){const y=ground(x,z,n);trunk(g,[[x,y-.05,z],[x,y+h*.4,z]],[h*.05,h*.035]);g.place(x,0,z,1,[0,0,0],()=>{for(let j=0;j<5;j++){const q=j/5,r=h*(.31-.05*j);g.vase([[r*.35,y+h*(.16+q*.76)],[r,y+h*(.14+q*.76)],[r*.55,y+h*(.25+q*.76)],[.004,y+h*(.42+q*.72)]],u=>mix(ink[0],snow?0xffffff:ink[1],smooth(.3,.8,u)*(snow?.95:.8)),{sides:16,steps:7,ridge:(a,u)=>1+.13*cos(a*7+j)*(1-u),life:(u,v,p)=>[.03*(p[1]-y)/h,x,0,1]})}})}
const shift=(g,x,y,z,run,s=1,turn=0)=>g.place(x,y,z,s,[0,turn,0],run);
// A roof of round tiles over a round or square house.
const tiled=(g,line,dark,light,sides=26)=>g.vase(line,(u,v)=>mix(dark,light,.25+.55*u+.3*abs(sin(u*22))*abs(cos(v*PI*13))),{sides,steps:16,ridge:(a,u)=>1+.025*sin(u*44),life:still});

// ---- The place on each terrace -------------------------------------------------------------
const places=[
 function*(g,{spots}){ // A windmill and an apple tree.
  spots.push([-2.05,-1.3,.8],[2.15,-1.2,.75]);
  shift(g,-2.05,ground(-2.05,-1.3)-.04,-1.35,()=>{
   g.vase([[.56,0],[.5,.5],[.42,1.05],[.37,1.42]],(u,v)=>mix(0xffe9c8,0xfffaf0,u+.15*sin(v*40)),{sides:26,steps:10,life:wood});
   g.vase([[.6,0],[.61,.09],[.55,.13]],0xb0888c,{sides:20,life:wood});
   for(let i=0;i<8;i++){const a=i*TAU/8+.4;g.tube([[cos(a)*.545,.1,sin(a)*.545],[cos(a)*.43,.98,sin(a)*.43],[cos(a)*.38,1.4,sin(a)*.38]],.024,0x9c6238,{sides:5,steps:4,life:wood})}
   g.place(0,1.4,0,1,[0,0,0],()=>g.ring(.41,.045,0x8a5230,{seg:24,life:wood}));
   tiled(g,[[.52,1.38],[.45,1.52],[.27,1.78],[.1,1.98],[.01,2.08]],0x0f6f9c,0x5fe0e8);g.ball(0,2.1,0,.05,.07,.05,0xffd257,{seg:8,life:gold});
   // Door, step, windows and a window box.
   g.place(.05,.27,.55,1,[-.12,.1,0],()=>{g.block(0,0,0,.27,.5,.06,0x7a4628,{wear:.25});g.block(0,-.01,.02,.21,.43,.06,0xe07a3a,{wear:.25});g.ball(.065,0,.06,.018,.018,.014,0xffe27a,{seg:6,life:gold})});g.block(.06,.02,.68,.38,.07,.2,0xc4a8a0,{});
   g.place(0,.82,.455,1,[-.12,0,0],()=>{pane(g,0,0,0,.18,.2);g.block(0,-.17,.05,.28,.07,.09,0x9c6238);for(let i=0;i<5;i++)g.ball(-.1+.05*i,-.115,.07,.033,.033,.03,[0xff6fa8,0xffd23f,0xffffff][i%3],{seg:6})});
   lamp(g,.27,.55,.55)
  });yield;
  const y=ground(2.15,-1.2);trunk(g,[[2.15,y-.06,-1.2],[2.2,y+.4,-1.2],[2.1,y+.8,-1.22],[2.12,y+1.15,-1.2]],[.15,.1,.085,.06]);trunk(g,[[2.14,y+.55,-1.2],[2.42,y+.9,-1.15]],[.055,.035]);
  crown(g,2.12,y+1.42,-1.2,.68,[0x1f7a35,0xa8ea58],3,20);yield;
  for(let i=0;i<9;i++){const a=i*2.4,q=.25+.6*((i*.618)%1);g.ball(2.12+cos(a)*.6*q,y+1.35+.45*sin(i*1.9),-.62+.12*sin(a),.075,.075,.07,[0xff6a4a,0xc8102a],{seg:9,life:[.035,3,.06,0]})}
  // A white fence along the back and a beehive.
  for(let i=0;i<13;i++){const x=-1.25+i*.225,z=-1.72-.05*sin(i),h=ground(x,z);g.block(x,h+.17,z,.075,.4,.045,0xffffff,{seg:8,wear:.3})}
  for(const h of [.1,.24])g.tube([[-1.35,ground(-1.3,-1.7)+h,-1.7],[0,ground(0,-1.76)+h,-1.74],[1.5,ground(1.5,-1.7)+h,-1.7]],.022,0xf6f0ff,{sides:5,steps:12,life:still});
  shift(g,1.25,ground(1.25,-1.35),-1.35,()=>g.vase([[.13,0],[.18,.08],[.17,.2],[.11,.32],[.01,.38]],(u,v)=>mix(0xe8a02a,0xffe08a,abs(sin(u*16))),{sides:15,steps:16,ridge:(a,u)=>1+.05*sin(u*32),life:still}));g.ball(1.25,ground(1.25,-1.35)+.13,-1.18,.045,.05,.02,0x5a3018,{seg:8});
  bush(g,-1.1,-1.45,.24,[0x2f8a35,0xa0e65a],0,0xff8fc0);bush(g,.7,-1.6,.2,[0x2f8a35,0xb4ec62],0,0xffffff);bush(g,-2.7,-.55,.2,[0x2a8038,0x9be05a],0,0xffd23f)
 },
 function*(g,{spots}){ // A tall cherry tree, a red gate and a stone lantern.
  spots.push([1.95,-1.25,.95],[-1.75,-1.45,.7]);const y=ground(1.95,-1.25,1),bark=[0x4a2838,0x9c6070],bloom=[0xe8508c,0xffd8e6];
  trunk(g,[[2,y-.06,-1.25],[2.08,y+.35,-1.25],[1.9,y+.75,-1.25],[1.7,y+1.15,-1.2]],[.19,.13,.1,.06],bark);trunk(g,[[2.02,y+.5,-1.25],[2.3,y+.85,-1.25],[2.42,y+1.2,-1.25]],[.09,.07,.04],bark);trunk(g,[[1.92,y+.7,-1.2],[1.45,y+.95,-1.1],[1.15,y+.98,-1.05]],[.06,.045,.02],bark);
  crown(g,1.7,y+1.5,-1.25,.6,bloom,1,18);yield;crown(g,2.4,y+1.42,-1.3,.52,bloom,4,15);crown(g,1.12,y+1.12,-1.1,.34,bloom,2,10);yield;
  shift(g,-1.85,ground(-1.85,-1.4,1),-1.45,()=>{
   for(const x of [-.5,.5]){g.tube([[x*1.06,-.05,0],[x,1.2,0]],[.07,.06],0xe8323a,{sides:10,steps:3,close:false,life:still});g.block(x*1.06,.05,0,.2,.12,.2,0x4a3a5a)}
   g.block(0,.96,0,1.2,.09,.09,0xe8323a);g.tube([[-.8,1.3,0],[-.4,1.22,0],[0,1.2,0],[.4,1.22,0],[.8,1.3,0]],[.05,.07,.07,.07,.05],0xf2434a,{sides:7,steps:12,life:still});g.tube([[-.84,1.39,0],[-.4,1.3,0],[0,1.28,0],[.4,1.3,0],[.84,1.39,0]],[.04,.06,.06,.06,.04],0x3f2f5a,{sides:7,steps:12,life:still});g.block(0,1.09,.02,.16,.2,.08,0xffd257,{life:gold});
   for(const x of [-.3,.3])lamp(g,x,.82,.02,0xffb0a0,1.15)
  },.95,.18);yield;
  shift(g,-.85,ground(-.85,-1.45,1),-1.45,()=>{const k=[0x8a7a9c,0xd8cce4];g.block(0,.05,0,.3,.1,.3,k);g.vase([[.07,.08],[.055,.3],[.09,.36]],k,{sides:9,life:wood});g.block(0,.46,0,.2,.17,.2,0xffd98a,{life:[0,0,.7,0]});for(const [a,b] of [[-.09,-.09],[.09,-.09],[.09,.09],[-.09,.09]])g.block(a,.46,b,.05,.2,.05,k);g.vase([[.23,.55],[.15,.64],[.05,.72],[.01,.78]],k,{sides:4,steps:6,life:wood})});
  bush(g,-2.65,-.75,.22,[0xd8487c,0xffb8d0],1,0xffffff);bush(g,.3,-1.62,.22,[0xd8487c,0xffc8da],1,0xfff4c0);bush(g,2.72,-.45,.18,[0xd8487c,0xffb8d0],1);stone(g,.75,-1.5,.12,0x9c88b0,1);stone(g,-2.5,.2,.1,0x9c88b0,1)
 },
 function*(g,{spots}){ // A log house between maples, with its harvest in front.
  spots.push([-1.95,-1.35,.95],[2.1,-1.25,.8]);const red=[0xb02a14,0xff9a2e],amber=[0xc85a0a,0xffd84a];
  shift(g,-1.95,ground(-1.95,-1.35,2)-.03,-1.4,()=>{
   for(let i=0;i<7;i++)for(const z of [-.36,.36])g.tube([[-.55,.07+.115*i,z],[.55,.07+.115*i,z]],.062,[0x8a4a22,0xb06a34],{sides:8,steps:2,close:false,life:wood});
   for(let i=0;i<7;i++)for(const x of [-.5,.5])g.tube([[x,.07+.115*i+.03,-.44],[x,.07+.115*i+.03,.44]],.06,[0x9c5628,0xc87c40],{sides:8,steps:2,close:false,life:wood});
   for(const s of [-1,1])g.sheet(8,12,(u,v)=>[(v-.5)*1.36,1.34-.66*u+.03*sin(u*PI),s*.6*u],(u,v)=>mix(0x8a2418,0xe8603a,.3+.55*abs(sin(u*13))*abs(sin(v*40))+.2*v),{flip:s<0,life:wood});
   for(const x of [-.53,.53])g.sheet(1,1,(u,v)=>[x,.82+.46*u,(v-.5)*.8*(1-u)],0xc88448,{life:wood});
   g.tube([[-.7,1.35,0],[.7,1.35,0]],.045,0x6b2418,{sides:7,steps:2,close:false,life:wood});g.block(.32,1.38,-.14,.17,.42,.17,0xa06a6a);g.block(.32,1.6,-.14,.21,.07,.21,0x6a4450);
   g.block(-.2,.3,.42,.25,.5,.06,0x5a2e18,{wear:.25});g.block(-.2,.29,.44,.19,.43,.06,0xd87a30,{wear:.25});pane(g,.24,.44,.42,.2,.2,0x5a2e18);lamp(g,.02,.62,.5,0xffb84a);g.block(-.2,.02,.55,.36,.06,.2,0xa8703e)
  },1,.24);yield;
  let y=ground(2.12,-1.25,2);trunk(g,[[2.12,y-.06,-1.25],[2.02,y+.45,-1.25],[2.14,y+.95,-1.25]],[.16,.1,.06]);trunk(g,[[2.05,y+.5,-1.22],[1.72,y+.82,-1.18]],[.055,.03]);crown(g,2.12,y+1.42,-1.28,.66,red,2,19);yield;crown(g,1.62,y+1,-1.2,.34,amber,5,10);
  y=ground(-.9,-1.7,2);trunk(g,[[-.9,y-.05,-1.7],[-.86,y+.7,-1.7]],[.07,.04]);crown(g,-.86,y+.98,-1.7,.4,amber,3,11);yield;
  const gourd=(x,z,s)=>{const h=ground(x,z,2);g.ball(x,h+s*.62,z,s,s*.74,s*.92,(u,v)=>mix(0xd05a04,0xffb03a,.3+.6*abs(cos(TAU*v*4))),{seg:22,bump:(X,Y,Z)=>-.09*(1-abs(cos(Math.atan2(Z,X)*4)))**2});g.tube([[x,h+s*1.25,z],[x+s*.15,h+s*1.65,z]],s*.12,0x6b7a2a,{sides:5,steps:2,life:wood})};
  gourd(.35,-1.4,.2);gourd(.72,-1.52,.15);gourd(.62,-1.22,.1);gourd(-2.72,-.6,.14);
  shift(g,1.1,ground(1.1,-1.45,2),-1.45,()=>{g.ball(0,.17,0,.24,.2,.2,(u,v)=>mix(0xd89a2a,0xffe08a,abs(sin(v*60))),{seg:16,life:[0,0,0,1]});g.place(0,.17,0,1,[0,0,PI/2],()=>g.ring(.2,.014,0x8a4a22,{seg:18,sides:5}))});
  toadstool(g,-2.45,.12,.75,0xe8323a,2);toadstool(g,2.62,-.35,.8,0xff7a2a,2);bush(g,2.75,-.7,.18,red,2);stone(g,-.35,-1.55,.12,0x9c6a6a,2)
 },
 function*(g,{spots}){ // Ice towers, snowy pines, an igloo and a snowman.
  spots.push([-2,-1.35,.85],[2.1,-1.3,.8]);const ice=[0x5fd0ff,0x8ff4ff,0xb4c4ff];
  for(const [x,z,h,r,l,k] of [[-2.05,-1.5,2.1,.25,.04,0],[-2.42,-1.3,1.35,.19,.24,1],[-1.68,-1.35,1.5,.19,-.16,2],[-1.38,-1.55,.95,.14,-.3,0],[-2.68,-1.05,.7,.12,.42,2],[-1.95,-1.02,.6,.11,-.1,1]])g.place(x,ground(x,z,3)-.08,z,1,[.03,0,l],()=>g.crystal(h,r,ice[k],{glow:.22,turn:x*3}));yield;
  pine(g,2.25,-1.4,1.75,[0x1f6f8a,0x8fe0e8],3,true);yield;pine(g,1.62,-1.65,1.25,[0x237a94,0x8fe0e8],3,true);pine(g,2.72,-1.02,.85,[0x1f6f8a,0x8fe0e8],3,true);yield;
  shift(g,.55,ground(.55,-1.55,3)-.05,-1.55,()=>{g.ball(0,0,0,.44,.46,.4,(u,v)=>mix(0xa8d4f4,0xffffff,.35+.6*smooth(.08,.2,abs(sin(u*15))*abs(sin(v*30+(u*4.8|0)*1.6)))),{seg:28,cut:.55});g.place(0,.12,.34,1,[PI/2,0,0],()=>g.vase([[.19,-.1],[.2,.12],[.15,.13],[.14,.02]],0xf4fbff,{sides:18,life:still}));g.ball(0,.13,.42,.135,.14,.02,0x3a5aa8,{seg:14,life:[0,0,.25,0]})});
  shift(g,-.62,ground(-.62,-1.4,3),-1.4,()=>{g.ball(0,.17,0,.21,.19,.2,[0xffffff,0xc8e0f8],{seg:16});g.ball(0,.43,0,.145,.14,.14,[0xffffff,0xd4e8fa],{seg:14});for(const x of [-.05,.05])g.ball(x,.46,.125,.019,.023,.014,0x1c1430,{seg:7});g.place(0,.425,.13,1,[1.45,0,0],()=>g.vase([[.024,0],[.016,.06],[.002,.13]],0xff8a2a,{sides:7}));g.place(0,.32,0,1,[0,0,0],()=>g.ring(.115,.035,0xff4a6a,{seg:18,sides:7}));g.tube([[.1,.31,.09],[.14,.2,.16]],.03,0xff4a6a,{sides:6,steps:2});g.vase([[.13,.54],[.125,.56],[.09,.565],[.085,.7],[.005,.71]],0x4a3f9c,{sides:14,life:still});for(const s of [-1,1])g.tube([[s*.17,.24,0],[s*.32,.36,.04]],.013,0x6b4a3a,{sides:4,steps:1,life:wood})});
  for(const [x,z] of [[-1.05,-1.65],[1.12,-1.45],[-2.75,-.4],[2.75,-.35]])for(const l of [-.3,.1,.4])g.place(x+l*.2,ground(x,z,3)-.04,z,1,[0,0,-l],()=>g.crystal(.36-.2*abs(l),.055,ice[1],{glow:.3,turn:l}));
  for(let i=0;i<8;i++){const x=-2.7+5.4*((i*.618)%1),z=-1.7+.5*((i*.37)%1);g.ball(x,ground(x,z,3),z,.24,.1,.18,0xffffff,{seg:9})}
 },
 function*(g,{spots}){ // A pagoda of the moon, the moon itself and lanterns of flowers.
  spots.push([-1.95,-1.4,.95],[2,-1.35,.7]);
  shift(g,-1.95,ground(-1.95,-1.4,4)-.03,-1.42,()=>{
   g.block(0,.06,0,1.15,.14,.95,[0xe8d8ff,0x8a6ac8]);
   for(let k=0;k<3;k++){
    const s=1-.23*k,y=.13+.58*k-.03*k*k;
    g.block(0,y+.2,0,.66*s,.42,.56*s,[0xfff0fa,0xd8b4f0],{wear:.12});for(const x of [-.34,.34])for(const z of [-.29,.29])g.tube([[x*s,y,z*s],[x*s,y+.42,z*s]],.032*s,0xd83a7a,{sides:6,steps:1,close:false});
    pane(g,0,y+.2,.29*s,.2*s,.22*s,0xb0286a,0xffe08a);
    g.sheet(7,g.few(40,24),(u,v)=>{const a=TAU*v,e=1/max(abs(cos(a)),abs(sin(a))),q=1-u,c=pow(max(0,(e-1)/.414),2.2),l=(.12+.56*q)*s*min(e,1.36);return [cos(a)*l,y+.4+.25*s*pow(u,1.5)+.13*s*c*q*q,sin(a)*l*.86]},(u,v)=>mix(0x4a1fb0,0xa87cff,.25+.5*abs(sin(v*TAU*10))+.3*u),{wrap:true,flip:true,life:still});
    g.tube(Array.from({length:17},(_,i)=>{const a=TAU*(i+.5)/16+PI/4,e=1/max(abs(cos(a)),abs(sin(a))),c=pow(max(0,(e-1)/.414),2.2),l=.68*s*min(e,1.36);return [cos(a)*l,y+.4+.13*s*c,sin(a)*l*.86]}),.02,0xffcf5a,{sides:5,steps:40,close:false,life:gold});
    for(const x of [-1,1])lamp(g,x*.6*s,y+.34,.5*s,0xff9ac8,.8)
   }
   g.vase([[.05,1.86],[.075,1.93],[.03,2],[.055,2.06],[.02,2.14],[.003,2.3]],0xffd257,{sides:10,life:gold})
  },.94,.16);yield;
  // The crescent rests on a cloud of stone and shines.
  shift(g,2.02,ground(2,-1.4,4)+1.02,-1.45,()=>{
   const R=.62;g.sheet(g.few(40,24),g.few(14,9),(u,v)=>{const a=-2.35+4.7*u,k=pow(sin(PI*u),.72),r=.02+.24*k,b=TAU*v,l=R-.05-.2*k+cos(b)*r;return [-cos(a)*l*1.02+.05,sin(a)*l,sin(b)*r*.8]},(u,v)=>mix(0xffc24a,0xfff6c8,.4+.5*cos(TAU*v)),{wrap:true,life:[0,0,.85,0]});
   g.place(.2,.12,.02,1,[0,0,.12],()=>g.star(.2,0xffe27a,{life:[0,0,.8,4]}));g.place(-.05,-.22,.05,1,[0,0,-.2],()=>g.star(.1,0xfff0b0,{life:[0,0,.8,4]}));g.tube([[.2,.7,0],[.2,.28,0]],.006,0xffe9b0,{sides:3,steps:1})
  });
  for(let i=0;i<7;i++){const x=2+(i-3)*.17;g.ball(x,ground(2,-1.4,4)+.22+.1*cos((i-3)*.8),-1.42,.2,.18,.2,[0xf4e4ff,0xa884e8],{seg:12,life:[0,0,.12,0]})}yield;
  const y=ground(1.02,-1.68,4);trunk(g,[[1.02,y-.05,-1.68],[.96,y+.5,-1.68],[1.08,y+.95,-1.66]],[.09,.065,.04],[0x3a1f5a,0x8a5ab0]);crown(g,1.05,y+1.12,-1.66,.42,[0x7a2ad8,0xffa8f4],3,12,.12);
  for(let i=0;i<9;i++){const x=.72+.08*i,l=.3+.16*sin(i*2);for(let k=0;k<5;k++)g.ball(x,y+.92-l*k/5,-1.42,.035-.004*k,.04,.03,mix(0xffb0f4,0x8a4aff,k/5),{seg:6,life:[.02+.02*k,i,.35,0]})}yield;
  for(const [x,z,s] of [[-.75,-1.5,.2],[.35,-1.55,.22],[2.72,-.5,.16],[-2.7,-.55,.17]]){const h=ground(x,z,4);g.tube([[x,h-.02,z],[x+.03,h+s*1.1,z]],.014,0x6a3fd0,{sides:5,steps:3,life:u=>[.03*u,x,0,1]});for(let j=0;j<2;j++)for(let i=0;i<7;i++)g.place(x+.03,h+s*1.1,z,1,[0,(i+j*.5)*TAU/7,0],()=>g.place(0,0,0,1,[1-.55*j,0,0],()=>g.leaf(s,s*.25,[0x7a4aff,0xc4f4ff],{bend:-.4,nu:4,life:[.03,x,.5,0]})));g.ball(x+.03,h+s*1.3,z,s*.2,s*.2,s*.2,0xfff0a0,{seg:8,life:[.03,x,1,0]})}
  for(const [x,z,l] of [[-1.05,-1.72,.2],[1.6,-1.72,-.2],[.68,-1.62,.1]])g.place(x,ground(x,z,4)-.05,z,1,[0,0,l],()=>g.crystal(.5,.075,0xc48aff,{glow:.55,turn:x}))
 }
];
// Which way the stream of each island runs, from its spring to the edge, and its colours.
const streams=[[[2.45,-.75],[2.35,-.3],[2.5,.1],[2.28,.62]],[[-2.6,-.9],[-2.35,-.45],[-2.5,0],[-2.25,.6]],[[2.4,-.8],[2.5,-.35],[2.35,.1],[2.2,.65]],[[-2.5,-.7],[-2.38,-.25],[-2.5,.12],[-2.2,.65]],[[2.5,-.75],[2.38,-.3],[2.5,.1],[2.2,.65]]];
const waters=[[0x0f8fd8,0x7ff0ff],[0x3f8fe0,0xb8ecff],[0x0f7fb0,0x8ff0e0],[0x3f9cf0,0xd0f8ff],[0x5a3af0,0x9ff4ff]];
function stream(n){
 const path=streams[n],[dark,light]=waters[n],P=[],C=[],K=[],I=[],row=9,all=52,a=mix(dark,light,.2),end=path.at(-1);let long=0,was=null,rows=0;
 const at=t=>{const i=min(2,t*3|0),u=t*3-i,q=j=>path[max(0,min(3,j))],f=j=>{const [p,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)].map(e=>e[j]);return b+.5*u*(c-p+u*(2*p-5*b+4*c-d+u*(3*(b-c)+d-p)))};return [f(0),f(1)]};
 for(let i=0;i<=all;i++){
  const t=i/all,flow=min(1,t/.42),down=max(0,(t-.42)/.58);let [x,z]=at(flow),y=ground(x,z,n)+.035,w=.13+.06*sin(flow*5)+(flow<.12?.07:0);
  if(down>0){const s=down*2.1;x=end[0];z=end[1]+.17+.2*(1-Math.exp(-s*3));y=ground(...end,n)+.03-.09*Math.sqrt(s)-s;w=.16+.05*down}
  const here=[x,y,z];if(was)long+=Math.hypot(...here.map((q,j)=>q-was[j]));was=here;
  for(let j=0;j<row;j++){const v=j/(row-1)*2-1,c=mix(a,light,down?.5:.25+.5*abs(v)**2);P.push(x+v*w,y-(down?.03*v*v:-.0),z-(down?.06*v*v:0)+(down?0:v*.05));C.push(c.r,c.g,c.b);K.push(long*1.4,v,smooth(0,.06,down),down>.5?(down-.5)*2:0)}
  if(i)for(let j=0;j<row-1;j++){const q=rows*row+j;I.push(q-row,q,q-row+1,q-row+1,q,q+1)}rows++
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('mark',new T.Float32BufferAttribute(K,4));g.setIndex(I);return g
}
// The sails of the windmill turn by themselves.
export const hub=[-2.03,1.72,-.86];
export function sails(fine){
 const g=clay(fine);g.ball(0,0,.04,.075,.075,.07,0xffd257,{seg:10,life:gold});
 for(let i=0;i<4;i++)g.place(0,0,0,1,[0,0,i*PI/2+.4],()=>{
  g.tube([[0,0,0],[0,.92,0]],[.026,.016],0x8a5230,{sides:6,steps:2,close:false,life:wood});
  g.sheet(6,4,(u,v)=>[.03+.23*v,.2+.7*u,.05*sin(v*PI)+.03*v],(u,v)=>mix(0xffffff,i%2?0xff9cb8:0x8fe0f0,abs(((u*3)%1)-.5)>.25?.85:.05),{life:[0,0,.05,0]});
  for(let k=0;k<4;k++)g.tube([[0,.2+.233*k,.01],[.27,.2+.233*k,.02]],.01,0x9c6238,{sides:4,steps:1,life:wood});g.tube([[.265,.2,.02],[.265,.9,.02]],.011,0x9c6238,{sides:4,steps:1,life:wood})
 });return g.build()
}
// An island in parts: the shape of all that is solid, and its water. One that is still
// closed sleeps in pale colours. A generator, so that the page keeps answering.
export function* isle(n,fine=1,asleep=false){
 const g=clay(fine),snow=n===3,l=land(g,n,snow);
 yield* places[n](g,l);yield;l.top();yield;l.under();yield;meadow(g,n,snow);
 for(let i=0;i<4;i++){const x=[-2.2,-.75,.78,1.9][i],z=[.55,.72,.75,.5][i];stone(g,x+.1*n%.3,z,.07+.03*(i%2),lands[n].rock[1],n)}yield;
 if(asleep){const pale=mix(0x8f9fdc,0xffffff,.3);g.touch(0,(x,y,z,o,V)=>{const m=V[o+6]*.3+V[o+7]*.55+V[o+8]*.15;V[o+6]=V[o+6]*.4+.6*pale.r*(m+.12);V[o+7]=V[o+7]*.4+.6*pale.g*(m+.12);V[o+8]=V[o+8]*.4+.6*pale.b*(m+.14);V[o+11]*=.2})}
 return {solid:g.build(),water:asleep?null:stream(n)}
}

// ---- Clouds and what is far away ------------------------------------------------------------
function heap(g,x,y,z,w,seed,flat=.62){
 const r=dice(seed*47+3),n=g.few(9,6);
 for(let i=0;i<n;i++){const q=(i+.5)/n*2-1,s=w*(.3+.16*r())*(1-.55*q*q);g.ball(x+q*w*.82,y+s*flat*.55+w*.13*(1-q*q)*r(),z+(r()-.5)*w*.36,s,s*flat*1.25,s*.85,0xffffff,{seg:15,bump:(X,Y,Z)=>.1*rough(X*2.2+i+seed,Y*2.2,Z*2.2)+.05*rough(X*5,Y*5+i,Z*5),life:[0,0,0,5]})}
 for(let i=0;i<n*.6;i++){const q=(r()*2-1)*.55,s=w*(.17+.11*r());g.ball(x+q*w,y+w*(.32+.18*r())*(1-q*q),z+w*.12*(r()-.3),s,s*.9,s*.85,0xffffff,{seg:11,bump:(X,Y,Z)=>.12*rough(X*2.6+i,Y*2.6+seed,Z*2.6),life:[0,0,0,5]})}
}
// `list` holds [x,y,z,size,speed]. Every corner knows the middle of its cloud.
export function cloudShape(list,fine){
 const g=clay(fine),home=[];
 for(const [i,[x,y,z,w,speed=0]] of list.entries()){const from=g.corners;heap(g,0,0,0,w,i*3+Math.round(w*7)+1);for(let k=from;k<g.corners;k++)home.push(x,y,z,speed)}
 const shape=g.build();shape.setAttribute('home',new T.Float32BufferAttribute(home,4));return shape
}
// The pillow of cloud on which an island rests.
export const pillow=(n,fine,asleep)=>cloudShape(asleep?
 [[-2.4,-.95,.6,1.15],[-1.1,-1.1,1.1,1.2],[.5,-1.05,1.15,1.35],[2,-1,.75,1.2],[-2.7,-.2,-.8,.8],[2.75,-.1,-.8,.8],[-.2,-1.8,.4,1.3]]:
 [[-2.55,-1.35,.1,.82],[-1.55,-1.72,.45,.95],[-.15,-1.95,.55,1.1],[1.25,-1.78,.45,.95],[2.5,-1.4,-.05,.82],[-3,-1.0,-.9,.6],[3,-1.05,-.9,.62]],fine);
export function farShape(fine,tall){
 const g=clay(fine),spots=[[-5.6,1.5,-13,1.1],[5.4,5,-15,1.35],[-6.6,9,-17,1.4],[4.6,12.5,-13,1],[-4.8,16,-15,1.2],[6.4,19.5,-17,1.4],[-7.4,-2.6,-19,1.6],[8.6,-.5,-20,1.5]];
 for(const [i,[x,y,z,s]] of spots.entries()){
  if(y>tall+6)continue;const n=min(4,max(0,Math.round(y/4.3))),{grass,rock,lip,earth}=lands[n],r=dice(i*37+9);
  g.place(x,y,z,s,[0,i,0],()=>{
   g.vase([[.02,-2.1],[.3,-1.4],[.72,-.7],[1.12,-.18],[1.2,0]],u=>mix(mix(rock[0],rock[1],.4+.5*sin(u*16)),earth,smooth(.75,1,u)),{sides:16,steps:14,ridge:(a,u)=>1+.16*rough(cos(a)*2+i,u*5,sin(a)*2),life:wood});
   g.vase([[1.24,-.12],[1.27,0],[1.05,.1],[.5,.17],[.01,.2]],u=>mix(lip,grass[1],u),{sides:20,steps:8,ridge:a=>1+.05*sin(a*9),life:[0,0,0,1]});
   const ink=[[0x2f8a3a,0xa8ea5a],[0xe8508c,0xffd0e2],[0xc8481a,0xffb43a],[0x4f9cc8,0xffffff],[0x7a3ae0,0xf0a8ff]][n];
   for(let k=0;k<4;k++){const a=k*1.7+i,q=.35+.35*r(),h=.5+.5*r(),X=cos(a)*q,Z=sin(a)*q;g.tube([[X,.1,Z],[X,h,Z]],.05,0x7a4a2e,{sides:5,steps:1,life:wood});for(let e=0;e<4;e++)g.ball(X+.14*cos(e*2.1),h+.12+.11*e,Z+.14*sin(e*2.1),.26-.03*e,.24,.25,u=>mix(ink[1],ink[0],u*1.2),{seg:9,life:[.03,k,0,1]})}
   if(i%2){g.vase([[.2,.1],[.17,.62]],0xfff4e4,{sides:9,life:still});g.vase([[.29,.6],[.15,.8],[.01,1.02]],[0xe8505a,0xffa07a][i%4>1?1:0],{sides:9,life:still});g.block(0,.36,.19,.09,.12,.04,0xffd98a,{seg:6,life:[0,0,1,0]})}
   // A thread of falling water.
   g.sheet(8,2,(u,v)=>[.95+.05*u+(v-.5)*(.16+.1*u),.02-2.5*u,.62],u=>mix(0xffffff,0xa8e4ff,u),{life:[0,0,.35,0]})
  })
 }
 return g.build()
}
// Birds glide in the distance. Their wings beat in the wind that moves leaves.
export function birdShape(){
 const g=clay(1);for(let i=0;i<5;i++)g.place((i-2)*.75,.32*abs(i-2)*-1,abs(i-2)*-.3,.8+.06*i,[0,0,0],()=>{g.ball(0,0,0,.09,.05,.16,[0xffffff,0xd8e4ff],{seg:9});for(const s of [-1,1])g.sheet(6,2,(u,v)=>[s*.55*u,.1*sin(u*2.6),(v-.5)*.2*(1-u*.8)-.1*u],u=>mix(0xffffff,0x8fa4d8,u*u),{flip:s<0,life:u=>[0,0,0,0]})});return g.build()
}
export function moteShape(count){
 const r=dice(41);return quads(Array.from({length:count},()=>{const x=r(),y=r(),z=r(),s=.055+.055*r(),p=r(),q=r();return (a,b)=>[[x,y,z],[a,b,s,0],[p,q]]}),[['position',3],['mark',4],['seed',2]])
}
