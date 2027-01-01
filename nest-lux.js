import {shade} from './nest-kit.js?v=1810c8986684';
// The furniture of Tổ Ấm as the Unity app builds it: the same places, sizes, colours and
// heights to put things on as in nest-models.js, but modelled afresh. Tufted backs, duvets
// that hang in folds, turned legs, framed doors, trees with boughs. A browser never asks for it.
const W=0xfbf7f0,K=0x3b3a42,cream=0xffefd6,G=[0xf0b94a,'metal'],S=[0xc9d1d8,'metal'],leaf1=0x5fae62,leaf2=0x3f8a55,leaf3=0x8bc96b,bark=0x7d5638,soil=0x5c3b2a,sun=0xffcf4d;
const {PI:pi,sin,cos,abs,min,max,exp,hypot}=Math,tau=pi*2,sides=[-1,1],cloth=c=>[c,'cloth'],wood=c=>[c,'wood'],metal=c=>[c,'metal'],gloss=c=>[c,'gloss'],glow=c=>[c,'glow'],glass=c=>[c,'glass'];
const corners=(x,z,fn)=>{for(const i of sides)for(const j of sides)fn(i*x,j*z,i,j)},around=(n,r,fn,from=0)=>{for(let i=0;i<n;i++){const a=from+i/n*tau;fn(sin(a)*r,cos(a)*r,a,i)}};
// 1 in the middle of a panel and 0 at its rim, round at the edge.
const rim=(t,n=8)=>Math.sqrt(max(0,1-abs(2*t-1)**n));
// How far the stuffing stands out between seams that lie at whole a and b. The seam itself is
// a soft fold: a sharp one would glitter.
const tuft=(a,b)=>((sin(pi*a)**2+.03)*(sin(pi*b)**2+.03))**.23;
// A stuffed panel that faces the front, its foot at y. `nx` by `ny` diamonds are drawn in by buttons.
function tufted(k,x,y,z,w,h,deep,c,nx,ny,button=c){
 const dent=(u,v)=>{const a=(u-.5)*nx,b=(v-.5)*ny;return tuft(a+b,a-b)};
 k.weave((u,v)=>[x+(u-.5)*w,y+v*h,z+deep*rim(u)*rim(v)*(.45+.55*dent(u,v))],max(12,nx*7),max(9,ny*9),c);
 for(let j=0;j<=ny*2;j++)for(let i=0;i<=nx*2;i++){
  if((i+j)%2)continue;const a=i/2-nx/2,b=j/2-ny/2,u=a/nx+.5,v=b/ny+.5;if(u<.03||u>.97||v<.06||v>.94)continue;
  // The seams cross where both of a+b and a-b are whole.
  if(abs(a+b-Math.round(a+b))>.01)continue;k.ball(x+(u-.5)*w,y+v*h,z+deep*.47,.013,.013,.008,button,7)
 }
}
// A foot that a wood turner made, h high under the frame.
const turnedFoot=(k,x,z,h,r,c)=>k.turned(x,0,z,[[0,0],[r*.55,0],[r*.62,h*.12],[r*.42,h*.3],[r*.95,h*.62],[r*.7,h*.8],[r*1.05,h]],c,12);
// A curved leg of a palace, from the frame down to its paw.
const cabriole=(k,x,y,z,i,j,r,c)=>{k.tube([[x,y,z],[x+i*r*1.5,y*.74,z+j*r*1.5],[x+i*r*.2,y*.36,z+j*r*.2],[x+i*r*1.1,y*.07,z+j*r*1.1]],r,c,{steps:12,s:9,end:r*.5});k.ball(x+i*r*1.2,r*.5,z+j*r*1.2,r*.8,r*.5,r*.8,c,9);k.ball(x+i*r*1.1,y*.8,z+j*r*1.1,r*.9,r*1.1,r*.9,c,9)};
// A cushion somebody has sat on: high at its seam, soft in the middle, with a few creases.
function seat(k,x,y,z,w,h,d,c){
 k.pad(x,y,z,w,h*.92,d,cloth(c),.2,22);
 k.weave((u,v)=>{const a=2*u-1,b=1-2*v,r=hypot(a,b*.9);return [x+a*w*.44,y+h*.84+.022*rim(u,4)*rim(v,4)+.008*sin(a*5+b*3)*exp(-r*r*2)-.007*exp(-r*r*6),z+b*d*.44]},14,12,cloth(c));
}
const pillow=(k,x,y,z,w,c,o={})=>k.at(x,y,z,o,()=>k.pad(0,-w/2,0,w,w,w*.36,cloth(c),.46,16));
const sofa=(k,p,w,n)=>{
 k.box(0,.13,.01,w-.1,.17,.76,cloth(p.ad),.045);corners(w/2-.13,.3,(x,z)=>turnedFoot(k,x,z,.14,.042,wood(p.w)));
 k.box(0,.125,.385,w-.16,.022,.018,wood(p.w),.006);
 k.pad(0,.2,-.32,w-.12,.65,.22,cloth(p.a),.2,26);
 for(const s of sides){
  // The arm rolls outwards and ends in a pleated face.
  k.pad(s*(w/2-.1),.14,.02,.17,.4,.8,cloth(p.a),.24,18);k.at(s*(w/2-.085),.535,.02,{rx:pi/2},()=>k.cyl(0,-.4,0,.085,.8,cloth(p.a),{s:18,b:.03}));
  k.at(s*(w/2-.085),.535,.421,{rx:pi/2},()=>{k.lathe(0,0,0,[[.066,0],[.058,.007],[.03,.004],[.014,.012],[0,.013]],cloth(p.ad),16)});
 }
 const inner=w-.36,a=inner/n;
 for(let i=0;i<n;i++){const x=-inner/2+a*(i+.5);seat(k,x,.27,.07,a-.008,.17,.62,p.al);k.at(x,.42,-.17,{rx:-.2},()=>{k.pad(0,0,0,a-.015,.4,.13,cloth(p.al),.22,18);tufted(k,0,.03,.05,a-.07,.34,.045,cloth(p.al),max(2,Math.round(a/.24)),2,cloth(p.ad))})}
};
// A sheet over a bed from x=-w/2 to w/2 that hangs down `drop` on both sides and at the foot.
function duvet(k,y,w,z1,z2,drop,c,inside,{squares=0,out=.035}={}){
 const l=z2-z1,wide=w+drop*2,long=l+drop,lie=(s,half)=>{const o=max(0,abs(s)-half);return [Math.sign(s)*(min(abs(s),half)+out*(1-exp(-o*22))),o]};
 k.weave((u,v)=>{
  const s=(u-.5)*wide,t=(1-v)*long,[x,ox]=lie(s,w/2),oz=max(0,t-l),z=z1+min(t,l)+out*(1-exp(-oz*22)),down=min(drop,hypot(ox,oz)),hang=down/drop;
  const fold=hang*hang*(.022*sin(t*17+s)+.013*sin(t*31+1))*(ox>oz?1:0),foldZ=hang*hang*(.022*sin(s*17)+.012*sin(s*33+2))*(oz>=ox?1:0);
  const flat=1-hang,swell=.034*rim(min(1,max(0,abs(s)/(w/2)*.5+.5)),10)*flat,crease=flat*(.007*sin(s*7+t*4)*sin(t*5-s*2)+.004*sin(s*15-t*11));
  const quilt=squares?.017*(abs(sin(s*pi/squares))*abs(sin(t*pi/squares)))**.4*flat:0;
  return [x+Math.sign(s)*fold*out/.035,y+swell+crease+quilt-down+.016*(1-exp(-down*30)),z+foldZ*out/.035]
 },squares?46:34,squares?56:36,cloth(c));
 // The top is turned over and shows its lining.
 k.weave((u,v)=>{const s=(u-.5)*2,o=max(0,abs(s)-.86)/.14;return [s*(w/2+.022),y+.055+.028*sin(v*pi)+.004*sin(s*9)-.075*o*o,z1-.02+(1-v)*.26]},16,7,cloth(inside));
 k.at(0,y+.05,z1-.02,{rz:pi/2},()=>k.cyl(0,-w/2+.03,0,.028,w-.06,cloth(inside),{s:10,b:.02}))
}
const headPillows=(k,w,y,z,c,n=w>1.3?2:1)=>{for(let i=0;i<n;i++)k.at((i-(n-1)/2)*w*.48,y,z,{rx:-.34,ry:(i-.5)*.06},()=>{k.pad(0,0,0,w/n*.84,.15,.38,cloth(c),.4,18);k.pad(0,.035,.0,w/n*.78,.13,.32,cloth(c),.55,16)})};
const bed=(k,p,w,l,y,h,o={})=>{k.pad(0,y,0,w,h,l,cloth(W),.13,22);duvet(k,y+h*.98,w+.02,-l*.22,l/2,min(.2,h+.02),o.cover??p.a,o.inside??shade(p.a,.55),o);headPillows(k,w,y+h*.9,-l*.365,o.pillow||W)};
// A door with a frame around a raised panel, and a handle on one side.
const panel=(k,x,y,z,w,h,c,edge,side=1,knob=G)=>{
 k.box(x,y,z,w,h,.022,edge,.006);const f=min(.055,w*.16);
 for(const s of sides){k.box(x+s*(w/2-f/2),y,z+.014,f,h,.014,c,.006);k.box(x,s>0?y+h-f:y,z+.014,w-f*2,f,.014,c,.006)}
 k.box(x,y+f*1.55,z+.011,w-f*3.1,h-f*3.1,.02,c,.012);
 if(side){const a=x+side*(w/2-f/2);k.tube([[a,y+h*.5,z+.02],[a,y+h*.51,z+.045],[a,y+h*.51+min(.12,h*.24),z+.045],[a,y+h*.52+min(.12,h*.24),z+.02]],.0065,knob,{steps:9,s:7})}
};
const drawer=(k,x,y,z,w,h,c,edge,knob=G)=>{k.box(x,y,z,w,h,.022,edge,.006);k.box(x,y+.014,z+.013,w-.028,h-.028,.018,c,.01);k.tube([[x-w*.16,y+h*.52,z+.02],[x-w*.14,y+h*.5,z+.045],[x+w*.14,y+h*.5,z+.045],[x+w*.16,y+h*.52,z+.02]],.0065,knob,{steps:9,s:7})};
const plinth=(k,w,d,c,y=.06)=>{k.box(0,0,0,w,y,d,c,.008);k.box(0,y,0,w-.02,.014,d-.02,c,.006)};
const cornice=(k,y,w,d,c)=>{k.box(0,y,0,w,.025,d,c,.008);k.box(0,y+.024,0,w+.035,.022,d+.03,c,.01);k.box(0,y+.045,0,w+.06,.018,d+.05,c,.007)};
const binding=[0xb8483f,0x2f5f8f,0xd59a35,0x4d8a63,0x7d5796,0xe6dcc4,0xc9713f,0x27405f,0x8c2f45,0x5fa3a6];
// A row of books: each with its own cloth, a label and ribs of gold on the spine. Some lean.
function books(k,x,y,z,w,h,d=.2){
 let at=x-w/2;
 while(at<x+w/2-.02){
  const b=.024+k.rnd()*.026,t=h*(.7+k.rnd()*.26),c=binding[Math.floor(k.rnd()*binding.length)],lean=k.rnd()>.9?-.14:0,deep=d*(.84+k.rnd()*.16);if(at+b>x+w/2)break;
  k.at(at+b/2,y,z+(d-deep)/2,{rz:lean},()=>{k.box(0,0,0,b*.94,t,deep,cloth(c),.005);k.box(0,.006,-.004,b*.7,t-.002,deep-.004,cream,.002);const front=deep/2+.001;k.box(0,t*.62,front-.004,b*.8,t*.16,.006,shade(c,.62),.001);for(const q of [.16,.9])k.box(0,t*q,front-.004,b*.96,.006,.007,G,.001)});
  at+=b+(lean?.03:0)
 }
}
const clayPot=(k,r,h,c)=>{k.turned(0,0,0,[[0,0],[r*.7,0],[r*.74,h*.06],[r*.9,h*.55],[r*.97,h*.8]],c,22);k.lathe(0,h*.78,0,[[r*.97,0],[r*1.1,h*.02],[r*1.12,h*.18],[r*1.06,h*.22],[r*.92,h*.22],[r*.9,h*.1],[0,h*.08]],c,22);k.cyl(0,h*.85,0,r*.9,.014,soil,{s:16})};
// A trunk with roots and boughs that end where the crown begins.
function boughs(k,h,r,ends,c=bark){
 k.tube([[0,-.02,0],[r*.35,h*.35,-r*.2],[-r*.3,h*.7,r*.25],[0,h,0]],r,c,{steps:14,s:11,end:r*.66});
 around(5,1,(x,z,a,i)=>k.tube([[x*r*.35,r*2.1,z*r*.35],[x*r*.95,r*.7,z*r*.95],[x*r*(2+.4*(i%2)),-.01,z*r*(2+.4*(i%2))]],r*.45,c,{steps:7,s:7,end:r*.12}),.4);
 for(const [x,y,z,t=.6] of ends)k.tube([[0,h*t,0],[x*.35,h*t+(y-h*t)*.55,z*.35],[x,y,z]],r*.46,c,{steps:9,s:7,end:r*.16})
}
// A round petal that rises from the heart and bends out at its tip.
const petal=(k,l,w,a,y,lift,c)=>k.weave((u,v)=>{const q=(u-.5)*2,b=w*sin(pi*(.12+.82*v**.8)),f=l*v,X=q*b;return [sin(a)*f+cos(a)*X,y+l*(lift*sin(v*2.4)*.8+.1*q*q),cos(a)*f-sin(a)*X]},2,3,c,true);
// Ground flowers: a cup of petals in two rings, on a stem with two leaves.
function flower(k,x,y,z,h,r,c,heart,a=0,n=6){
 k.tube([[x,y,z],[x+sin(a)*.012,y+h*.55,z+cos(a)*.012],[x+sin(a)*.02,y+h,z+cos(a)*.02]],.0065,leaf2,{steps:5,s:5});
 for(const s of [0,2.6])k.leaf(x,y+h*.12,z,.15,.045,a+s,.85,s?leaf3:leaf1,1);
 k.at(x+sin(a)*.02,y+h,z+cos(a)*.02,{ry:a,rx:.36},()=>{for(let j=0;j<(n>6?2:1);j++)for(let i=0;i<n;i++)petal(k,r*(1.05-.3*j),r*.4,(i+j*.5)/n*tau,r*.1*j,.3+.4*j,shade(c,(i%2?.05:-.03)+j*.12));k.ball(0,r*.17,0,r*.3,r*.2,r*.3,heart,8)})
}
const carpet=(k,w,d,c,edge)=>{
 // The pile is a little higher than its hem, and the fringe is made of threads.
 k.box(0,0,0,w,.014,d,cloth(edge),.005);const n=Math.round(d/.045);
 for(const s of sides)for(let i=0;i<n;i++)k.rod(s*(w/2-.004),.007,-d/2+(i+.5)*d/n,s*(w/2+.055+.012*((i*7)%3)),.004,-d/2+(i+.5+.25*sin(i*3))*d/n,.0055,cream,{s:4});return .014
};
const spindle=(k,x,y,z,h,r,c)=>k.turned(x,y,z,[[r*.9,0],[r*.9,h*.06],[r*.5,h*.1],[r*1.15,h*.24],[r*.55,h*.42],[r*.45,h*.72],[r*.8,h*.86],[r*.5,h*.9],[r*.8,h]],c,7,1,2);
function flight(k,p,royal){
 const n=12,top=royal?2.8:2.7,rise=top/n,run=3/n,rail=royal?G:wood(p.wd),slope=Math.atan2(top,3),long=hypot(top,3),y=i=>rise*(i+1),z=i=>1.5-run*(i+.5);
 for(let i=0;i<n;i++){
  const h=y(i),t=z(i);
  // A tread with a round nose over a panelled riser.
  if(royal){k.box(0,h-rise,t,.94,rise-.028,run,gloss(W),.006);k.box(0,h-.034,t+.012,.98,.034,run+.03,gloss(0xf3e8d6),.014);
   k.box(0,h-rise+.004,t+run/2-.004,.6,rise-.03,.018,cloth(p.a),.006);k.box(0,h-.03,t+.014,.6,.038,run+.036,cloth(p.a),.014);for(const s of sides)k.box(s*.272,h-.03,t+.015,.016,.041,run+.038,G,.005);
   k.rod(-.33,h-rise+.02,t+run/2+.012,.33,h-rise+.02,t+run/2+.012,.0085,G);for(const s of sides)k.ball(s*.335,h-rise+.02,t+run/2+.012,.016,.016,.016,G,7)
  }else{k.box(0,h-.045,t+.01,.98,.045,run+.035,wood(i%2?p.w:shade(p.w,.05)),.018);k.box(0,max(0,h-rise),t-run/2+.03,.92,rise-.04,.022,p.a,.004);k.box(0,max(0,h-rise)+.03,t-run/2+.04,.78,rise-.1,.014,shade(p.a,.2),.006)}
 }
 for(const s of sides){
  k.at(s*.475,top/2-.09,0,{rx:slope},()=>{k.box(0,-.15,-.13,.05,.28,long-.42,royal?gloss(W):wood(p.wd),.014);k.box(s*.022,-.1,0,.016,.17,long-.4,royal?G:wood(p.w),.006)});
  for(let i=0;i<n;i++)for(const q of royal?[0]:[-.25,.25]){const t=z(i)-q*run;spindle(k,s*.44,y(i),t,.78,royal?.034:.025,royal?gloss(W):wood(p.wl))}
  const post=(t,h)=>{k.box(s*.44,h,t,.095,.2,.095,royal?gloss(W):wood(p.wd),.014);k.turned(s*.44,h+.2,t,[[.045,0],[.03,.05],[.046,.2],[.028,.42],[.04,.62],[.05,.66]],royal?gloss(W):wood(p.wd),12);k.box(s*.44,h+.84,t,.1,.05,.1,rail,.014);k.turned(s*.44,h+.89,t,[[.03,0],[.022,.02],[.058,.075],[.04,.125],[0,.145]],royal?G:wood(p.w),14)};
  post(1.44,0);post(-1.42,top-.02);
  k.tube([[s*.44,.9,1.42],[s*.44,rise+.8,z(0)+.02],[s*.44,y(5)+.8,z(5)],[s*.44,y(n-1)+.8,z(n-1)+.02],[s*.44,top+.8,-1.4]],.036,rail,{steps:22,s:10})
 }
}
const crownOf=(k,y,list,c,s=12)=>k.crown(0,y,0,list,c,s);
const counter=(k,p,sink)=>{
 k.box(0,0,-.03,1,.09,.48,K,.004);k.box(0,.085,-.012,1,sink?.585:.745,.55,p.a,.006);
 if(sink){for(const s of sides)k.box(s*.485,.6,-.012,.03,.23,.55,p.a,.004);k.box(0,.66,.25,1,.17,.03,p.a,.004)}
 for(const s of sides)panel(k,s*.247,.105,.268,.482,sink?.69:.5,p.al,shade(p.a,-.12),-s,S);if(!sink)drawer(k,0,.622,.268,.976,.185,p.al,shade(p.a,-.12),S)
};
const stone=gloss(0xeee7dc);
// The parts that most furniture shares. nest-models.js asks for these instead of its own.
const tone=(c,k)=>Array.isArray(c)?[shade(c[0],k),...c.slice(1)]:shade(c,k);
export const parts={
 cushionSeat:seat,trunk:(k,h,r,c)=>boughs(k,h,r,[],c),books,
 drawers(k,x,y,z,w,h,rows,c,cols=1,handle=G){const a=w/cols,b=h/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)drawer(k,x-w/2+a*(i+.5),y+b*j+.008,z-.004,a-.02,b-.016,c,tone(c,-.14),handle)},
 cabinetDoors(k,x,y,z,w,h,c,n=2){for(let i=0;i<n;i++){const a=w/n;panel(k,x-w/2+a*(i+.5),y,z-.004,a-.014,h,c,tone(c,-.14),i%2?-1:1)}},
 bedding(k,p,w,l,y,h,cover=p.a,o={}){k.pad(0,y,0,w,h,l,cloth(W),.13,20);duvet(k,y+h*1.02,w+.03,-l*.22,l/2,min(.2,h*.85),cover,shade(cover,.55),{out:.014,squares:.27});headPillows(k,w,y+h*.92,-l*.365,o.pillow||W)}
};

export const lux={
 stairs:(k,p)=>flight(k,p,false),stairroyal:(k,p)=>flight(k,p,true),
 sofa2:(k,p)=>{sofa(k,p,1.7,2);pillow(k,-.5,.64,.11,.36,sun,{rx:-.3,rz:.12});pillow(k,.52,.62,.11,.32,W,{rx:-.3,rz:-.14})},
 sofa3:(k,p)=>{sofa(k,p,2.3,3);pillow(k,-.82,.64,.11,.36,0xf6c667,{rx:-.3,rz:.12});pillow(k,.8,.64,.11,.36,0xf0a08a,{rx:-.3,rz:-.1});
  // A knitted throw over one seat.
  k.weave((u,v)=>{const x=.06+u*.56,t=v*.82;const o=max(0,t-.3);return [x+.01*sin(t*20),.462+.006*sin(x*22)-o*.5,.1+min(t,.3)+.045*(1-exp(-o*30))+.012*sin(x*26)*min(1,o*5)]},18,18,cloth(W),true)},
 armchair:(k,p)=>{
  k.box(0,.14,.01,.78,.16,.72,cloth(p.ad),.045);corners(.31,.28,(x,z)=>turnedFoot(k,x,z,.15,.042,wood(p.w)));
  // Wings embrace the back.
  k.pad(0,.2,-.3,.84,.76,.22,cloth(p.a),.26,22);tufted(k,0,.44,-.2,.6,.46,.06,cloth(p.a),3,2,cloth(p.ad));
  for(const s of sides){k.pad(s*.38,.16,.04,.17,.38,.76,cloth(p.a),.26,18);k.at(s*.385,.53,.03,{rx:pi/2},()=>k.cyl(0,-.38,0,.08,.77,cloth(p.a),{s:16,b:.03}));k.at(s*.385,.53,.416,{rx:pi/2},()=>k.lathe(0,0,0,[[.06,0],[.05,.007],[.026,.004],[0,.012]],cloth(p.ad),14));k.pad(s*.385,.5,-.19,.12,.42,.24,cloth(p.a),.34,14)}
  seat(k,0,.27,.09,.57,.18,.62,p.al);pillow(k,0,.6,.03,.33,W,{rx:-.25})
 },
 royalsofa:(k,p)=>{
  const g=metal(p.w);k.box(0,.21,.02,1.7,.1,.7,g,.03);k.tube([[-.84,.22,.37],[-.42,.19,.385],[0,.155,.39],[.42,.19,.385],[.84,.22,.37]],.022,g,{steps:22,s:8});
  corners(.78,.29,(x,z,i,j)=>cabriole(k,x,.25,z,i,j,.032,g));k.slab(0,.2,.385,'flower',.12,.12,.03,g);k.pad(0,.29,.04,1.6,.19,.68,cloth(p.a),.18,26);
  k.weave((u,v)=>{const a=2*u-1,b=1-2*v;return [a*.75,.462+.026*rim(u,4)*rim(v,4)-.01*exp(-(a*a*9+b*b*2)),.05+b*.29]},22,9,cloth(p.a));
  // A back in three waves, carved wood around deep buttons.
  const crest=x=>.42+.2*Math.sqrt(max(0,1-(x/.96)**2))+.1*cos(x*3.27)**2;
  k.at(0,.42,-.3,{rx:-.12},()=>{
   k.weave((u,v)=>{const x=(u-.5)*1.78;return [x,v*crest(x),-.045]},30,4,g,true);
   k.weave((u,v)=>{const x=(u-.5)*1.68,h=crest(x)-.045,a=(u-.5)*7,b=(v-.5)*3;return [x,v*h,.005+.085*rim(u,10)*rim(v,8)*(.45+.55*tuft(a+b,a-b))]},54,26,cloth(p.a));
   const line=Array.from({length:31},(_,i)=>{const x=(i/30-.5)*1.76;return [x,crest(x),-.01]});k.tube([[-.88,0,-.01],...line,[.88,0,-.01]],.032,g,{steps:64,s:9});k.tube(line.map(([x,y])=>[x,y+.026,.012]),.011,shade(p.w,.3),{steps:60,s:6});
   k.at(0,crest(0)+.045,.0,()=>{k.slab(0,.01,-.02,'flower',.17,.17,.05,g);for(const s of sides)for(let i=0;i<3;i++)k.leaf(s*.06,.0,.012,.17-.03*i,.06,s*pi/2,.5-.4*i,g,.9)})
  });
  for(const s of sides){k.at(s*.8,.62,.04,{rx:pi/2},()=>k.cyl(0,-.31,0,.085,.62,cloth(p.a),{s:18,b:.02}));k.at(s*.8,.62,.352,()=>{k.hoop(0,0,0,.072,.014,g,{s:20});k.ball(0,0,0,.036,.036,.016,G,10)});k.tube([[s*.8,.3,.34],[s*.86,.4,.38],[s*.76,.5,.36],[s*.8,.56,.34]],.024,g,{steps:12,s:8});pillow(k,s*.55,.64,.06,.3,G[0],{rx:-.3,rz:-s*.15})}
 },
 chair:(k,p)=>{
  k.box(0,.418,0,.44,.034,.44,wood(p.w),.014);k.box(0,.37,0,.38,.05,.38,wood(p.wd),.008);
  for(const s of sides){spindle(k,s*.18,0,.18,.4,.025,wood(p.w));k.tube([[s*.19,0,-.215],[s*.185,.42,-.19],[s*.19,.7,-.205],[s*.185,.9,-.248]],.021,wood(p.w),{steps:12,s:9,end:.017});k.rod(s*.18,.15,.18,s*.185,.17,-.2,.01,wood(p.wd))}
  k.rod(-.18,.13,-.01,.18,.13,-.01,.01,wood(p.wd));k.weave((u,v)=>{const x=(u-.5)*.42;return [x,.79+v*(.1+.025*cos(x*7.4)),-.225-.035*v+.03*(x/.21)**2]},12,4,wood(p.w));k.weave((u,v)=>{const x=(.5-u)*.42;return [x,.79+v*(.1+.025*cos(x*7.4)),-.247-.035*v+.03*(x/.21)**2]},12,4,wood(p.w));
  for(let i=-2;i<3;i++)k.rod(i*.062,.45,-.19,i*.066,.8,-.225,.0095,wood(p.wl))
 },
 chairpad:(k,p)=>{corners(.19,.19,(x,z,i,j)=>k.rod(x+i*.035,0,z+j*.035,x,.4,z,.012,wood(p.w),{top:.024,s:11}));k.box(0,.375,0,.44,.03,.44,wood(p.w),.012);seat(k,0,.385,.01,.49,.12,.49,p.a);
  k.at(0,.5,-.21,{rx:-.14},()=>{k.pad(0,0,-.015,.47,.45,.08,cloth(p.a),.3,18);tufted(k,0,.03,.012,.4,.38,.045,cloth(p.a),2,2,cloth(p.ad))});for(const s of sides)k.tube([[s*.18,.38,-.18],[s*.2,.5,-.27],[s*.18,.62,-.29]],.013,wood(p.w),{steps:6,s:7})},
 chairroyal:(k,p)=>{
  const g=metal(p.w);corners(.2,.2,(x,z,i,j)=>cabriole(k,x,.39,z,i,j,.026,g));k.box(0,.37,0,.5,.05,.5,g,.016);for(const s of sides)k.tube([[s*.25,.385,.25],[s*.12,.35,.262],[0,.33,.266]],.014,g,{steps:9,s:7});k.pad(0,.405,.01,.48,.11,.47,cloth(p.a),.24,18);
  k.at(0,.46,-.23,{rx:-.08},()=>{
   const h=.76,wide=t=>.2+.045*sin(t*pi*.9),edge=[];for(let i=0;i<=12;i++)edge.push([-wide(i/12*.72),i/12*h*.72]);for(let i=1;i<16;i++){const a=pi-i/16*pi;edge.push([cos(a)*wide(.72),h*.72+sin(a)*h*.28])}for(let i=12;i>=0;i--)edge.push([wide(i/12*.72),i/12*h*.72]);
   k.tube(edge.map(([x,y])=>[x,y,-.01]),.026,g,{steps:58,s:9});k.tube(edge.map(([x,y])=>[x*.92,y*.975+.008,.012]),.0075,shade(p.w,.35),{steps:52,s:5});
   const half=v=>v<.72?wide(v):wide(.72)*Math.sqrt(max(.02,1-((v-.72)/.28)**2));
   k.weave((u,v)=>{const a=(u-.5)*3,b=(v-.5)*4;return [(u-.5)*2*(half(v)-.012),v*h*.97,-.005+.055*rim(u,6)*rim(v,8)*(.5+.5*tuft(a+b,a-b))]},24,30,cloth(p.a));k.weave((u,v)=>[(.5-u)*2*half(v),v*h*.97,-.03],8,14,cloth(p.ad));
   k.slab(0,h+.035,-.02,'flower',.12,.12,.04,G);for(const s of sides)for(let i=0;i<2;i++)k.leaf(s*.03,h+.01,.0,.12,.045,s*pi/2,.55-.5*i,G,.9);k.ball(0,h+.035,.03,.02,.02,.014,gloss(p.a),9)
  })
 },
 stool:(k,p)=>{corners(.12,.12,(x,z,i,j)=>k.rod(x+i*.055,0,z+j*.055,x,.35,z,.012,wood(p.w),{top:.023,s:10}));k.hoop(0,.13,0,.2,.008,wood(p.wd),{lie:true,s:20});k.cyl(0,.33,0,.2,.03,wood(p.w),{s:24});k.pad(0,.35,0,.42,.09,.42,cloth(p.a),.8,20);k.ball(0,.437,0,.018,.009,.018,cloth(p.ad),8)},
 bed1:(k,p)=>{k.box(0,.12,0,1,.18,1.98,wood(p.w),.03);k.at(0,0,-.98,()=>{for(const s of sides){k.box(s*.49,0,0,.07,.98,.07,wood(p.w),.02);k.turned(s*.49,.98,0,[[.028,0],[.02,.02],[.045,.06],[0,.105]],wood(p.wd),12)}k.box(0,.3,0,.92,.6,.03,wood(p.wl),.008);k.box(0,.86,0,.95,.08,.055,wood(p.w),.02);for(let i=0;i<5;i++)k.box(-.36+i*.18,.36,.018,.012,.48,.01,wood(p.wd),.003)});
  k.box(0,0,.99,1.05,.42,.05,wood(p.w),.03);bed(k,p,.95,1.86,.28,.2,{squares:.24});k.at(.3,.56,.5,{ry:-.2,s:.8},()=>{const c=0xd9a56e;k.ball(0,.15,0,.12,.135,.105,cloth(c));k.ball(0,.14,.055,.08,.095,.062,cloth(cream));k.ball(0,.33,.01,.115,.105,.1,cloth(c));k.ball(0,.305,.095,.045,.036,.034,cloth(cream));k.ball(0,.322,.127,.015,.011,.01,K);for(const s of sides){k.ball(s*.042,.35,.095,.012,.014,.009,K);k.ball(s*.13,.19,.04,.045,.075,.045,cloth(c));k.ball(s*.085,.045,.1,.05,.05,.075,cloth(c));k.ball(s*.085,.415,0,.04,.04,.024,cloth(c))}})},
 bed2:(k,p)=>{k.box(0,.12,.02,1.68,.17,2.02,wood(p.w),.03);k.box(0,.27,.02,1.62,.03,1.96,wood(p.wd),.01);corners(.74,.88,(x,z)=>turnedFoot(k,x,z,.13,.045,wood(p.wd)));
  k.pad(0,.1,-1,1.78,.97,.11,cloth(p.ad),.12,26);tufted(k,0,.44,-.955,1.68,.58,.075,cloth(p.a),7,2,cloth(p.ad));bed(k,p,1.62,1.92,.28,.23,{squares:.27});pillow(k,0,.74,-.45,.36,sun,{rx:-.6});pillow(k,-.36,.72,-.52,.32,p.ad,{rx:-.6,rz:.1})},
 bedroyal:(k,p)=>{
  const g=metal(p.w);k.box(0,.14,0,1.76,.2,2.08,g,.035);for(const s of sides){k.box(s*.885,.17,0,.02,.13,1.9,cloth(p.ad),.008);for(let i=0;i<6;i++)k.slab(s*.9,.235,-.8+i*.32,'flower',.07,.07,.014,G)}
  const crest=x=>.86+.34*Math.sqrt(max(0,1-(x/1.02)**2))+.08*cos(x*4.6)**2;
  k.at(0,.3,-1.03,()=>{k.weave((u,v)=>{const x=(.5-u)*1.9;return [x,v*crest(x),-.03]},28,4,g);k.weave((u,v)=>{const x=(u-.5)*1.74,h=crest(x)-.07,a=(u-.5)*7,b=(v-.5)*5;return [x,v*h,.01+.095*rim(u,10)*rim(v,8)*(.45+.55*tuft(a+b,a-b))]},56,42,cloth(p.a));
   const line=Array.from({length:33},(_,i)=>{const x=(i/32-.5)*1.86;return [x,crest(x)-.02,.012]});k.tube([[-.93,0,.012],...line,[.93,0,.012]],.038,g,{steps:70,s:9});k.slab(0,crest(0)+.05,0,'flower',.22,.22,.05,G);for(const s of sides)for(let i=0;i<3;i++)k.leaf(s*.08,crest(0),.03,.24-.04*i,.08,s*pi/2,.5-.35*i,G,.9)});
  bed(k,p,1.66,1.96,.3,.26,{inside:cream});
  corners(.86,1,(x,z,i)=>{k.ball(x,.045,z,.062,.045,.062,G,12);k.turned(x,.07,z,[[.045,0],[.05,.2],[.03,.3],[.05,.5],[.03,.7],[.026,1.4],[.045,1.6],[.03,1.75],[.042,1.98]],g,12);k.turned(x,2.12,z,[[.035,0],[.024,.02],[.055,.08],[0,.17]],G,12);
   // Curtains gathered by a ring of gold.
   k.weave((u,v)=>{const a=u*tau,y=.24+v*1.84,nip=1-.62*exp(-(((y-1.05)/.22)**2)),r=(.085+.03*(1-v))*nip;return [x-i*.055+sin(a)*r*(1+.24*sin(a*5+v)),y,z-Math.sign(z)*.05+cos(a)*r*(1+.24*sin(a*5+v))]},38,16,cloth(p.al));k.hoop(x-i*.055,1.05,z-Math.sign(z)*.05,.046,.011,G,{lie:true,s:16})});
  for(const s of sides){k.rod(s*.86,2.1,-1,s*.86,2.1,1,.022,g);k.rod(-.86,2.1,s,.86,2.1,s,.022,g)}
  // The canopy sags a little, and its hem falls in scallops.
  for(const back of [false,true])k.weave((u,v)=>[(back?1:-1)*(.5-u)*-1.72,2.1-.05*rim(u,2)*rim(v,2),(v-.5)*-2],16,16,cloth(p.al),false);
  const hem=(f,l,n)=>k.weave((u,v)=>f((u-.5)*l,2.12-v*(.13+.07*abs(sin(u*pi*n))),.018*sin(u*pi*n*4)*v),n*8,4,cloth(p.a),true);
  hem((a,y,o)=>[a,y,1.02+o],1.78,7);for(const s of sides)for(const e of [1,-1])k.weave((u,v)=>[s*(.885)+e*.003,2.12-v*(.13+.07*abs(sin(u*pi*8))),(u-.5)*2.04*s*e],60,4,cloth(p.a),true);
  pillow(k,0,.78,-.45,.34,G[0],{rx:-.6})
 },
 bench:(k,p)=>{k.box(0,.28,0,1.26,.05,.42,wood(p.w),.018);corners(.54,.14,(x,z,i,j)=>cabriole(k,x,.29,z,i,j,.022,wood(p.w)));k.pad(0,.32,0,1.28,.12,.44,cloth(p.a),.16,22);k.at(0,.43,.0,{rx:-pi/2},()=>tufted(k,0,-.2,0,1.2,.4,.05,cloth(p.a),6,2,cloth(p.ad)))},
 night:(k,p)=>{k.box(0,.12,0,.47,.36,.39,wood(p.w),.014);cornice(k,.466,.45,.38,wood(p.wd));for(let i=0;i<2;i++)drawer(k,0,.135+i*.172,.197,.43,.16,wood(p.wl),wood(p.wd));corners(.19,.15,(x,z)=>turnedFoot(k,x,z,.13,.028,wood(p.wd)));k.box(0,.505,0,.5,.006,.42,wood(p.wd),.002)},
 coffee:(k,p)=>{k.box(0,.365,0,1.1,.05,.65,wood(p.w),.022);k.box(0,.32,0,.98,.05,.53,wood(p.wd),.008);corners(.47,.25,(x,z)=>spindle(k,x,0,z,.34,.036,wood(p.wd)));k.box(0,.14,0,.96,.026,.52,wood(p.wl),.01);for(let i=0;i<3;i++){k.box(.2-.01*i,.166+i*.034,.01*i,.3-.02*i,.032,.22-.01*i,cloth([0x2f5f8f,0xb8483f,0xe6dcc4][i]),.006);k.box(.206-.01*i,.17+i*.034,.01*i+.002,.294-.02*i,.024,.214-.01*i,cream,.002)}},
 table4:(k,p)=>{k.box(0,.708,0,1.5,.042,.85,wood(p.w),.018);k.box(0,.692,0,1.44,.018,.79,wood(p.wd),.006);k.box(0,.61,0,1.3,.085,.66,wood(p.w),.008);corners(.65,.33,(x,z)=>{k.box(x,.56,z,.085,.14,.085,wood(p.wd),.01);spindle(k,x,0,z,.57,.042,wood(p.w))});
  k.weave((u,v)=>{const s=(.5-v)*1.16,o=max(0,abs(s)-.425);return [(u-.5)*.34,.755-o*.98+.004,Math.sign(s)*(min(abs(s),.425)+.008*(1-exp(-o*60)))]},4,22,cloth(cream));for(const e of [-.13,.13])k.box(e,.7535,0,.012,.004,.84,cloth(0xc9713f),.001)},
 counter:(k,p)=>{counter(k,p);k.box(0,.835,0,1,.045,.6,stone,.012);k.box(0,.88,-.285,1,.05,.022,stone,.006)},
 bookcase:(k,p)=>{
  plinth(k,1.1,.35,wood(p.wd),.05);for(const s of sides){k.box(s*.53,.05,0,.04,1.87,.34,wood(p.w),.008);k.box(s*.53,.05,.168,.05,1.87,.016,wood(p.wl),.005)}k.box(0,.05,-.16,1.04,1.87,.02,wood(p.wd),.004);cornice(k,1.91,1.08,.34,wood(p.w));
  for(let i=0;i<5;i++)k.box(0,.05+i*.385,0,1.03,.03,.33,wood(p.w),.006);
  for(let i=0;i<5;i++){const y=.081+i*.385;
   if(i===2){books(k,-.27,y,.01,.44,.32);k.at(.26,y,.02,()=>{k.box(0,0,0,.15,.035,.15,wood(p.wd),.01);k.hoop(0,.15,0,.085,.007,G,{s:22});k.ball(0,.15,0,.074,.074,.074,gloss(0x5b9bd0),16);for(const [a,b] of [[.4,.3],[-.7,.1],[1.6,-.2],[2.6,.35]])k.ball(sin(a)*.052,.15+b*.09,cos(a)*.052,.032,.024,.032,0x7ab86a,8)})}
   else if(i===4){books(k,.24,y,.01,.48,.28);k.at(-.27,y,0,()=>{clayPot(k,.075,.1,W);for(let j=0;j<12;j++)k.leaf(0,.09,0,.17,.045,j*2.4,.95-.09*(j%5),j%2?leaf1:leaf3,1.3)})}
   else if(i===1){books(k,-.2,y,.01,.58,.31);for(let j=0;j<3;j++)k.box(.32,y+j*.04,.0,.25-.02*j,.037,.19,cloth(binding[j*3]),.006);k.turned(.32,y+.12,0,[[0,0],[.03,0],[.045,.05],[.02,.1],[.028,.125]],gloss(0x5fa3a6),14)}
   else books(k,0,y,.01,.96,.32)}
 },
 topiary:(k,p)=>{k.box(0,0,0,.44,.03,.44,p.w,.01);k.box(0,.03,0,.36,.3,.36,p.w,.02);for(let i=0;i<4;i++)k.at(0,.07,0,{ry:i*pi/2},()=>{k.box(0,0,.18,.27,.22,.012,shade(p.w,-.08),.005);k.slab(0,.11,.186,'flower',.1,.1,.014,G)});k.box(0,.32,0,.46,.055,.46,p.w,.018);k.box(0,.372,0,.38,.006,.38,soil,.002);k.tube([[0,.36,0],[.012,.8,0],[-.01,1.2,.01],[0,1.5,0]],.024,bark,{steps:8,s:8});
  crownOf(k,0,[[0,.64,0,.3]],p.a,18);crownOf(k,0,[[0,1.09,0,.22]],shade(p.a,.05),16);crownOf(k,0,[[0,1.44,0,.15]],shade(p.a,.1),14);k.hoop(0,.885,0,.036,.014,0xc9443c,{lie:true,s:14});for(const s of sides)k.leaf(0,.885,.03,.12,.05,s*.7,-.5,0xc9443c,.4)},
 bush:(k,p)=>k.at(0,0,0,{s:.7},()=>{const c=p.a;crownOf(k,0,[[0,.4,0,.4,.1],[.36,.27,.1,.29],[-.35,.25,.08,.3,.04],[.08,.25,.34,.29,-.04],[-.1,.28,-.33,.29],[.26,.5,-.12,.25,.12],[-.22,.52,.1,.25,.14]],c,14);for(let i=0;i<13;i++){const a=i*2.4,q=.15+i*.085,r=.66*sin(q);k.bloom(sin(a)*r,.3+.47*cos(q),cos(a)*r,.05,i%3?0xffffff:0xffc0d4,sun,5,{rx:q*.9*cos(a),rz:-q*.9*sin(a)})}}),
 hedge:(k,p)=>{k.box(0,0,0,.96,.68,.3,shade(p.a,-.3),.06);const list=[];for(let r=0;r<4;r++)for(let i=0;i<6;i++)for(const s of sides)list.push([-.42+i*.16+(r%2?.04:0),[.13,.31,.49,.63][r],s*.075,r===3?.13:.15,((i*3+r*2)%4-1.5)*.035+r*.02]);k.crown(0,0,0,list,p.a,7)},
 sofal:(k,p)=>{
  const c=cloth(p.a),d=cloth(p.ad),l=p.al;k.box(0,.1,-.45,2.36,.2,.74,d,.05);k.box(.82,.1,.3,.76,.2,1,d,.05);k.pad(0,.18,-.74,2.46,.62,.22,c,.18,26);k.pad(1.15,.18,.02,.2,.58,1.6,c,.18,24);
  k.pad(-1.14,.14,-.42,.18,.4,.8,c,.24,18);k.at(-1.155,.53,-.42,{rx:pi/2},()=>k.cyl(0,-.4,0,.085,.8,c,{s:18,b:.03}));k.at(-1.155,.53,-.019,{rx:pi/2},()=>k.lathe(0,0,0,[[.066,0],[.058,.007],[.03,.004],[0,.013]],d,16));
  for(let i=0;i<3;i++){seat(k,-.69+i*.74,.27,-.35,.735,.17,.62,l);k.at(-.69+i*.7,.42,-.58,{rx:-.2},()=>{k.pad(0,0,0,.69,.4,.13,cloth(l),.22,18);tufted(k,0,.03,.05,.61,.34,.045,cloth(l),3,2,d)})}
  seat(k,.7,.27,.42,.75,.17,.9,l);for(const [x,z] of [[-1.1,-.72],[-1.1,-.12],[1.12,-.72],[1.12,.72],[.5,.72]])turnedFoot(k,x,z,.12,.04,wood(p.w));
  pillow(k,-.85,.64,-.3,.36,0xe88d6c,{rx:-.3,rz:.12});pillow(k,.83,.64,-.28,.34,0x5f9e8f,{rx:-.3,ry:-.5});
  // A throw over the long end.
  k.weave((u,v)=>{const s=(u-.5)*.5,t=v*.8,o=max(0,t-.45);return [.7+s,.463+.006*sin(s*26)-o*.62,.44+min(t,.45)+.045*(1-exp(-o*30))+.012*sin(s*28)*min(1,o*5)]},16,16,cloth(0xe9c79a),true)
 },
 beanbag:(k,p)=>{
  // Six panels meet in a knot, and the bag is dented where someone sat.
  k.weave((u,v)=>{const a=u*tau,r=.45*min(1,v/.1)**.45*(1-max(0,(v-.1)/.9)**1.7)**.8*(1-.045*exp(-(((a*3/pi+.5)%1-.5)**2)*160)),dent=.13*exp(-((v-.62)**2)*26)*max(0,cos(a))**2;return [sin(a)*r*(1+.02*sin(v*19)),.68*max(0,v-.03)/.97-dent*.5,cos(a)*(r-dent)]},60,26,cloth(p.a));
  k.ball(0,.68,0,.05,.028,.05,cloth(p.ad),12);k.tube([[0,.68,0],[-.05,.74,-.02],[0,.77,-.03],[.05,.74,-.02],[0,.68,0]],.011,cloth(p.ad),{steps:14,s:7})
 },
 tableround:(k,p)=>{
  k.lathe(0,.7,0,[[0,0],[.5,0],[.53,.012],[.545,.028],[.53,.045],[0,.05]],wood(p.w),44);k.cyl(0,.65,0,.4,.05,wood(p.wd),{s:36});k.turned(0,.12,0,[[.09,0],[.1,.05],[.06,.12],[.095,.26],[.05,.4],[.09,.53]],wood(p.wd),18);
  around(4,1,(x,z)=>{k.tube([[x*.05,.24,z*.05],[x*.18,.2,z*.18],[x*.28,.08,z*.28],[x*.38,.025,z*.38]],.03,wood(p.wd),{steps:11,s:9,end:.024});k.ball(x*.385,.02,z*.385,.032,.02,.032,G,9)},pi/4);
  k.weave((u,v)=>{const a=u*tau,r=.02+.2*v;return [sin(a)*r*(1+.05*v*cos(a*16)),.7515+.0015*sin(a*16)*v,cos(a)*r*(1+.05*v*cos(a*16))]},64,3,cloth(cream))
 },
 sakura:(k,p)=>{const top=[[0,.6,0,.5,.3],[.58,.24,.14,.44],[-.62,.2,-.05,.44,.1],[.05,.18,.6,.42],[0,.16,-.6,.42,-.05],[.38,.48,-.3,.4,.2],[-.34,.5,.3,.4,.2],[-.4,.0,.5,.3,-.06],[.52,-.02,-.44,.3,-.06]];boughs(k,1.35,.11,[[.55,1.85,.12],[-.58,1.8,-.05],[.05,1.82,.56],[0,1.8,-.56],[.36,2.1,-.28],[-.32,2.12,.28]],0x6f4c40);crownOf(k,1.75,top,p.a,13);
  for(let i=0;i<34;i++){const a=i*2.4,r=.3+.02*i;k.leaf(sin(a)*r,.012,cos(a)*r,.07,.05,i,.05,i%3?p.al:p.a,.1)}},
 pine:(k,p)=>{boughs(k,.7,.09,[]);k.rod(0,.5,0,0,2.5,0,.06,bark,{top:.012});
  // Tiers of twigs that droop at their tips.
  for(let t=0;t<9;t++){const r=.7-t*.071,y=.42+t*.245,n=15-t;k.lathe(0,y,0,[[r*.45,.05],[r*.74,-.015],[r*.7,.05],[r*.2,.3],[.03,.4]],shade(p.a,-.24+t*.02),14);
   for(let i=0;i<n;i++){const a=(i+(t%2)*.5)/n*tau+.13*sin(i*7);for(let j=0;j<3;j++)k.leaf(sin(a)*r*(.22+.24*j),y+.2-.085*j,cos(a)*r*(.22+.24*j),r*.46,r*.24,a+(j%2?.12:-.12),.05,shade(p.a,(i*5+j*3)%4*.055-.06+t*.018),.62)}}
  for(let i=0;i<5;i++)k.leaf(0,2.42,0,.2,.06,i*1.257,1.1,shade(p.a,.2),.3)},
 flowerbed:(k,p)=>{for(const s of sides){for(let i=0;i<2;i++){k.box(0,i*.085,s*.335,1.5,.08,.045,wood(i?p.w:p.wd),.014);k.box(s*.73,i*.085,0,.045,.08,.7,wood(i?p.w:p.wd),.014)}for(const e of sides){k.box(s*.725,0,e*.33,.07,.2,.07,wood(p.wd),.012);k.ball(s*.725,.215,e*.33,.032,.026,.032,wood(p.w),9)}}k.box(0,0,0,1.42,.135,.62,soil,.01);
  for(let i=0;i<16;i++)k.ball(-.66+i*.088,.135,.2*sin(i*5),.045,.018,.04,shade(soil,-.12+.08*(i%3)),6);
  for(let r=0;r<3;r++)for(let i=0;i<8;i++)flower(k,-.6+i*.172+(r%2?.05:0),.13,-.2+r*.2,.17+.05*((i+r)%3),.074,[p.a,sun,W][r],r===1?0xd9702c:sun,i*1.7+r,6)},
 flowerround:(k,p)=>{around(18,.63,(x,z,a,i)=>k.at(x,0,z,{ry:a},()=>k.box(0,-.01,0,.21+.02*(i%2),.18+.03*(i%3),.15,shade(p.w,(i%4-1.5)*.05),.045)));k.cyl(0,0,0,.6,.16,soil,{s:26});[[.5,14,p.a,.18],[.33,10,W,.26],[.17,6,sun,.34]].forEach(([r,n,c,h])=>around(n,r,(x,z,a,i)=>flower(k,x*.94,.15,z*.94,h-.02*(i%2),.078,c,c===sun?0xd9702c:sun,a,7)));for(let i=0;i<5;i++)flower(k,.05*sin(i*2.4),.16,.05*cos(i*2.4),.42+.02*i,.085,0xf2596f,sun,i*2.4,8)},
 planter:(k,p)=>{for(let i=0;i<3;i++)for(const s of sides){k.box(0,.015+i*.1,s*.19,1.2,.094,.024,wood(i%2?p.w:p.wl),.008);k.box(s*.59,.015+i*.1,0,.024,.094,.38,wood(i%2?p.wl:p.w),.008)}for(const s of sides)for(const e of sides)k.box(s*.585,0,e*.185,.05,.34,.05,wood(p.wd),.012);k.box(0,.02,0,1.16,.29,.36,soil,.004);
  for(let i=0;i<13;i++)flower(k,-.5+i*.083,.36,(i%3-1)*.09,.09+.05*(i%3),.062,[0xf58fa8,sun,W,0xb48bd0][i%4],i%4===1?0xd9702c:sun,i*2.1,6);k.crown(0,.31,0,Array.from({length:9},(_,i)=>[-.5+i*.125,.03+.02*(i%2),i%2?.05:-.04,.12,.05*(i%3-1)]),leaf1,8);for(let i=0;i<9;i++)k.leaf(-.5+i*.125,.33,.13,.15,.05,.3*sin(i*3),.25,i%3?leaf1:leaf3,1.5)},
 ficus:(k,p)=>{clayPot(k,.2,.34,p.a);k.tube([[0,.3,0],[.04,.7,.02],[-.02,1.1,0],[.02,1.55,0]],.026,bark,{steps:12,s:9,end:.011});for(const [h,a] of [[.75,.5],[.95,2.6],[1.15,4.4]])k.tube([[.02,h,0],[sin(a)*.12,h+.14,cos(a)*.12],[sin(a)*.2,h+.32,cos(a)*.2]],.012,bark,{steps:6,s:6,end:.005});for(let i=0;i<46;i++){const a=i*2.4,h=.78+i*.0205,r=.05+.13*abs(sin(i*1.7));k.leaf(sin(a)*r,h,cos(a)*r,.29-.0025*i,.15,a,.55+.011*i,[0x3f8f55,0x4f9f5c,0x63b06a,0x35804b][i%4],1.1)}},
 monstera:(k,p)=>{clayPot(k,.2,.3,p.a);for(let i=0;i<15;i++){const a=i*2.4,r=.1+.03*(i%4),h=.48+.05*i,x=sin(a)*r*1.4,z=cos(a)*r*1.4,c=[0x4d9e5b,0x3f8a4e,0x6cb765][i%3],l=.33-.006*i;k.tube([[0,.26,0],[x*.5,.26+(h-.26)*.6,z*.5],[x,h,z]],.0085,leaf2,{steps:7,s:6});
  // Broad, and cut into fingers from the rim.
  for(let f=-2;f<3;f++)k.leaf(x,h,z,l*(1-.13*abs(f)),l*.34,a+f*.42,.5-.05*abs(f),shade(c,.05*(f%2)),1.1)}},
 fountain:(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.88,0],[.9,.03],[.9,.07],[.84,.1],[.82,.14],[.83,.3],[.88,.34],[.92,.37],[.91,.42],[.86,.44],[.76,.43],[.74,.12],[0,.1]],p.a,40);around(16,.835,(x,z,a)=>k.at(x,.12,z,{ry:a},()=>{k.box(0,0,0,.2,.19,.02,shade(p.a,.1),.008);k.slab(0,.095,.01,'flower',.1,.1,.012,p.a)}));k.cyl(0,.32,0,.76,.012,glass(p.w),{s:36});
  k.turned(0,.1,0,[[.24,0],[.2,.06],[.11,.14],[.09,.3],[.14,.4],[.09,.5],[.12,.62]],p.a,22);const bowl=(y,r)=>k.weave((u,v)=>{const a=u*tau,q=.06+(r-.06)*v,e=1+.055*v*abs(sin(a*6));return [sin(a)*q*e,y+.13*v**2.2*(1+.12*v*abs(sin(a*6))),cos(a)*q*e]},60,7,p.a,true);bowl(.72,.46);k.weave((u,v)=>{const a=u*tau,q=(.45)*(1-v)+.03;return [sin(a)*q,.84-.07*v,cos(a)*q]},36,4,shade(p.a,.05));k.cyl(0,.855,0,.42,.008,glass(p.w),{s:26});
  k.turned(0,.8,0,[[.07,0],[.05,.1],[.075,.22],[.05,.34],[.07,.4]],p.a,18);bowl(1.18,.23);k.cyl(0,1.3,0,.2,.006,glass(p.w),{s:20});k.turned(0,1.28,0,[[.05,0],[.03,.1],[.045,.18],[.02,.24]],p.a,14);
  around(12,.43,(x,z)=>k.tube([[x*1.04,.87,z*1.04],[x*1.25,.8,z*1.25],[x*1.42,.34,z*1.42]],.013,glass(0xc6eefa),{steps:9,s:7,end:.02}));around(6,.21,(x,z)=>k.tube([[x*1.0,1.31,z*1.0],[x*1.32,1.24,z*1.32],[x*1.5,.88,z*1.5]],.01,glass(0xc6eefa),{steps:8,s:6,end:.016}));k.ball(0,1.6,0,.075,.1,.075,G,14);for(let i=0;i<6;i++)k.leaf(0,1.54,0,.15,.06,i*1.047,.75,G,.4);around(6,.02,(x,z)=>k.tube([[x,1.68,z],[x*5,1.84,z*5],[x*8,1.36,z*8]],.008,glass(0xc6eefa),{steps:9,s:6}));
  // A jade glaze has run over every rim, and light lies in the water.
  const jade=gloss(0x3f9c90);k.hoop(0,.425,0,.845,.032,jade,{lie:true,s:60});k.hoop(0,.065,0,.89,.026,jade,{lie:true,s:60});for(const [y,q] of [[.862,.47],[1.315,.236]])k.hoop(0,y,0,q,.014,jade,{lie:true,s:44});k.turned(0,.5,0,[[.1,0],[.155,.035],[.1,.075]],jade,22);around(8,.58,(x,z)=>{k.ball(x,.322,z,.03,.01,.03,glow(0xffdfa0),8)});k.halo(0,.5,0,.95,0x7fd8d0);
  around(9,.62,(x,z,a,i)=>i%2&&(k.leaf(x,.335,z,.14,.13,a,.02,leaf1,.05),k.bloom(x,.35,z,.04,0xffb3cf,sun,6)))
 },
  // A round little roadster of one pressed shell: the panels swell over the wheels, dip into
 // the cabin and close at the nose and the tail.
 convertible:(k,p)=>{
  const c=gloss(p.a),chrome=metal(0xe3e8ee),R=.285,front=.98,back=-.94,L=1.56,hump=(z,q,w)=>exp(-(((z-q)/w)**2)),arch=(z,q)=>.36*max(0,1-((z-q)/.4)**2)**.5;
  const shell=(u,v)=>{
   const z=(v*2-1)*L,e=max(0,1-abs(2*v-1)**9)**.5,a=pi*u,cs=cos(a),sn=sin(a),half=(.64+.06*hump(z,front,.5)+.075*hump(z,back,.55))*(.55+.45*e),x=-Math.sign(cs)*abs(cs)**.42*half;
   const deck=.66+.1*hump(z,front,.55)+.11*hump(z,back,.55)-.07*hump(z,1.5,.3),base=.17+max(arch(z,front),arch(z,back)),far=min(1,abs(x)/half),top=deck-.07*(1-far)**1.4*hump(z,1.1,.5);
   // The cabin is a soft hollow between two sills.
   const w=min(1,max(0,(.6-abs(z+.17))/.07)),hole=min(1,max(0,(.82-far)/.1)),y=base+(top-base)*abs(sn)**.5-.2*w*hole;
   return [x,.45+(y-.45)*(.16+.84*e),z]
  };
  k.weave(shell,58,64,c,true);k.box(0,.14,0,1.04,.14,2.5,0x2c3042,.05);k.box(0,.5,-.17,.98,.05,1.12,0x5b463f,.01);
  for(const q of sides)k.pad(0,.2,q*1.34,1.16,.24,.3,c,.34,22);
  for(const z of [front,back])k.move(0,R,z,{axis:'x',roll:1/R},()=>{for(const q of sides)k.at(q*.585,0,0,{ry:q*pi/2},()=>{
   k.at(0,0,0,{rx:pi/2},()=>k.cyl(0,-.1,0,R,.2,0x2c3042,{s:28,b:.05}));k.hoop(0,0,.095,R*.74,.022,W,{s:30});k.at(0,0,.09,{rx:pi/2},()=>k.lathe(0,0,0,[[R*.62,0],[R*.56,.03],[R*.3,.05],[0,.055]],chrome,26));
   k.at(0,0,.142,()=>k.slab(0,0,0,Array.from({length:8},(_,i)=>[sin(i*pi/4)*(i%2?.15:.5),cos(i*pi/4)*(i%2?.15:.5)]),.2,.2,.014,G,.004))})});
  // A band of chrome along the waist, bumpers that bend around the corners.
  for(const q of sides)k.tube(Array.from({length:11},(_,i)=>{const z=-.56+i*.114;return [q*(.64+.06*hump(z,front,.5)+.075*hump(z,back,.55)+.006),.47,z]}),.014,chrome,{steps:20,s:7});
  for(const q of sides){const at=(x,z)=>[x,.27,q*z];k.tube([at(-.7,1.2),at(-.66,1.46),at(-.42,1.6),at(0,1.63),at(.42,1.6),at(.66,1.46),at(.7,1.2)],.042,chrome,{steps:28,s:9});for(const x of [-.3,.3])k.ball(x,.3,q*1.63,.045,.085,.045,chrome,12)}
  // Big kind eyes, a smile of chrome between them, round lights behind.
  for(const q of sides){k.at(q*.46,.56,1.4,{rx:-.1},()=>{k.at(0,0,0,{rx:pi/2},()=>{k.lathe(0,-.12,0,[[.06,0],[.13,.05],[.15,.14],[.135,.165]],c,24);k.cyl(0,.03,0,.142,.022,chrome,{s:26})});k.ball(0,0,.052,.118,.118,.045,glow(0xfff0c4),18)});k.ball(q*.5,.55,-1.49,.07,.08,.05,glow(0xff6a5a),14);k.at(q*.5,.55,-1.5,()=>k.hoop(0,0,0,.08,.014,chrome,{s:18}))}
  for(const [y,w] of [[.47,.44],[.42,.4],[.37,.33]])k.tube([[-w*.5,y+.012,1.5],[0,y-.016,1.575],[w*.5,y+.012,1.5]],.013,chrome,{steps:12,s:7});
  k.slab(0,.745,1.28,Array.from({length:8},(_,i)=>[sin(i*pi/4)*(i%2?.15:.5),cos(i*pi/4)*(i%2?.15:.5)]),.13,.13,.02,G,.005);
  // Cream benches with piped channels, a dashboard of wood and a thin white wheel.
  const hide=cloth(p.w),edge=shade(p.a,-.12);for(const [z,w] of [[.02,1.0],[-.58,.98]]){k.pad(0,.53,z,w,.16,.42,hide,.24,24);for(let i=0;i<7;i++)k.pad(-w/2+w*(i+.5)/7,.6,z-.25,w/7+.012,.36,.11,hide,.42,12);k.tube([[-w/2,.66,z-.24],[-w/2+.05,.95,z-.26],[0,.98,z-.27],[w/2-.05,.95,z-.26],[w/2,.66,z-.24]],.018,edge,{steps:22,s:7})}
  k.pad(0,.6,.42,1.04,.17,.16,wood(0x9a5f38),.3,20);for(const x of [-.34,-.18,.3])k.at(x,.7,.338,{ry:pi},()=>{k.hoop(0,0,0,.045,.007,chrome,{s:16});k.dot(0,0,.002,.04,glow(0xffe9c0),14)});
  k.at(-.24,.86,.3,{rx:-1.05},()=>{k.hoop(0,0,0,.14,.013,W,{s:26});k.ball(0,0,0,.035,.035,.02,chrome,12);for(const a of [0,2.1,4.2])k.rod(0,0,0,sin(a)*.135,cos(a)*.135,0,.008,chrome,{s:6});k.rod(0,0,0,0,0,.2,.014,chrome,{s:7})});
  // One pane that bends, in a slim frame.
  const pane=(u,v)=>{const x=(u*2-1)*(.56-.05*v);return [x,.72+.36*v*(1-.12*(u*2-1)**2),.62-.2*v-.12*(u*2-1)**2]};k.weave(pane,18,5,glass(0xcdeaf5));k.tube([[...pane(0,0)],[...pane(0,.7)],[...pane(.06,1)],[...pane(.5,1)],[...pane(.94,1)],[...pane(1,.7)],[...pane(1,0)]],.016,chrome,{steps:34,s:7});
  for(const q of sides){k.rod(q*.56,.74,.5,q*.68,.84,.5,.01,chrome,{s:6});k.ball(q*.7,.87,.5,.055,.045,.03,chrome,12)}
  // The folded roof rests behind the seats.
  for(let i=0;i<3;i++)k.pad(0,.71+i*.035,-.92-i*.03,1.06-i*.08,.08,.3-i*.05,cloth(shade(p.w,-.05*i)),.3,18)
 },
 chandelier:(k,p)=>{
  const g=metal(p.w);k.lathe(0,.93,0,[[0,0],[.03,0],[.09,.05],[.09,.07],[0,.07]],g,18);for(let i=0;i<6;i++)k.at(0,.62+i*.055,0,{ry:i%2?pi/2:0},()=>k.hoop(0,0,0,.02,.0055,g,{s:12}));k.turned(0,.28,0,[[0,0],[.03,.02],[.085,.08],[.04,.16],[.055,.22],[.022,.3],[.03,.36]],g,18);
  around(8,.45,(x,z)=>{k.tube([[0,.44,0],[x*.25,.32,z*.25],[x*.62,.25,z*.62],[x*.96,.32,z*.96],[x,.41,z]],.012,g,{steps:14,s:8});k.tube([[x*.5,.27,z*.5],[x*.55,.38,z*.55],[x*.42,.41,z*.42],[x*.38,.35,z*.38]],.007,g,{steps:9,s:6,end:.004});k.lathe(x,.405,z,[[0,0],[.02,0],[.045,.02],[.05,.035],[.02,.028],[0,.028]],g,14);k.cyl(x,.43,z,.014,.1,cream,{s:10});k.lathe(x,.53,z,[[0,0],[.012,.014],[.01,.034],[0,.06]],glow(0xffc65c),9);
   for(let i=0;i<4;i++){const f=1-i*.19;k.lathe(x*f,.2-i*.012,z*f,[[0,0],[.014,.022],[.009,.044],[0,.056]],glass(p.a),6)}});
  // Strings of crystal from the crown down to every arm.
  around(8,.45,(x,z)=>{for(let i=1;i<9;i++){const t=i/9;k.ball(x*t,.6-.2*t-.13*sin(t*pi),z*t,.0095,.0095,.0095,glass(shade(p.a,.4)),6)}});around(14,.13,(x,z,a,i)=>k.lathe(x,.17-.035*(i%2),z,[[0,0],[.013,.02],[.009,.05],[0,.064]],glass(p.a),6));k.lathe(0,.1,0,[[0,0],[.028,.05],[.02,.11],[0,.14]],glass(p.a),8);k.hoop(0,.35,0,.3,.009,g,{lie:true,s:32});k.halo(0,.42,0,.5,0xffd9a0)
 },
 lampfloor:(k,p)=>{around(3,.2,(x,z)=>{k.tube([[x*1.05,0,z*1.05],[x*.6,.4,z*.6],[x*.12,1.0,z*.12]],.018,wood(p.w),{steps:9,s:9,end:.013});k.ball(x*1.05,.01,z*1.05,.02,.012,.02,G,8)});k.cyl(0,.98,0,.04,.05,G,{s:16});k.hoop(0,.46,0,.112,.006,G,{lie:true,s:20});shadeOf(k,1.1,.22,.15,.34,p.a)},
 lamptable:(k,p)=>{k.turned(0,0,0,[[0,0],[.07,0],[.078,.012],[.05,.03],[.085,.085],[.06,.15],[.02,.2],[.016,.27]],gloss(p.w),20);k.hoop(0,.012,0,.072,.006,G,{lie:true,s:20});k.hoop(0,.2,0,.022,.006,G,{lie:true,s:14});shadeOf(k,.25,.155,.1,.2,p.a)},
 rugrun:(k,p)=>{carpet(k,3,.8,p.ad,0xe0b45c);k.box(0,0,0,2.94,.0165,.72,cloth(p.ad),.003);k.box(0,0,0,2.88,.0185,.62,cloth(p.a),.003);k.at(0,.019,0,{rx:-pi/2},()=>{for(let i=0;i<9;i++){const x=-1.28+i*.32,gem=(r,h,z,c)=>k.poly([[x,-h],[x+r,0],[x,h],[x-r,0]],z,cloth(c));gem(.15,.23,0,0xe0b45c);gem(.13,.2,.0006,i%2?p.ad:0x2b3a62);gem(.075,.12,.0012,0xe0b45c);gem(.05,.08,.0018,p.al)}for(let i=0;i<36;i++)for(const s of sides)k.dot(-1.4+i*.08,s*.275,.0005,.014,cloth(0xe0b45c),7)})},
 rugr:(k,p)=>{[[1,p.ad],[.955,cream],[.93,p.a],[.74,cream],[.715,p.al],[.4,cream],[.375,p.ad]].forEach(([r,c],i)=>k.cyl(0,0,0,r,.012+i*.0016,cloth(c),{s:44,b:.004}));k.at(0,.0232,0,{rx:-pi/2},()=>{const ring=(n,r,s,c)=>around(n,r,(x,y,a)=>{const q=sin(a),w=cos(a);k.poly([[x-q*s,y-w*s],[x+w*s*.45,y-q*s*.45],[x+q*s,y+w*s],[x-w*s*.45,y+q*s*.45]],0,cloth(c))});ring(8,.19,.13,cream);ring(8,.19,.08,p.a)});around(28,.835,(x,z,a)=>k.at(x,.0168,z,{ry:a},()=>k.at(0,0,0,{rx:-pi/2},()=>k.poly([[0,-.06],[.03,0],[0,.06],[-.03,0]],0,cloth(cream)))));around(60,1.0,(x,z)=>k.rod(x*.995,.006,z*.995,x*1.045,.004,z*1.045,.005,cream,{s:4}))}
};
// A pleated shade that glows, with a bound hem above and below.
function shadeOf(k,y,r1,r2,h,c){
 for(const back of [false,true])k.weave((u,v)=>{const a=u*tau,r=(r1+(r2-r1)*v)*(1+.02*cos(a*28)-(back?.012:0));return [sin(a)*r,y+v*h,cos(a)*r]},84,3,glow(c),back);
 for(const [r,q] of [[r1,0],[r2,h]])k.hoop(0,y+q,0,r*1.006,.007,shade(c,-.28),{lie:true,s:34});k.ball(0,y+h*.32,0,r2*.32,r2*.4,r2*.32,glow(0xfff6d8),12);k.halo(0,y+h*.4,0,r1*1.8,0xffd9a0)
}
