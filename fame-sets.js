import {kit,shade} from './nest-kit.js?v=5042a92572b5';
import {cuts} from './nest-cuts.js?v=5042a92572b5';
// What stands behind the winners in each hall of Sảnh Danh Vọng, and what they
// stand on. Built with the brushes of Tổ Ấm: metres, y up, the front is +z.
const pi=Math.PI,tau=pi*2,sides=[-1,1],G=[0xf2bd4c,'metal'],GL=[0xffd980,'metal'],W=[0xfdf8ef,'pearl'],K=0x3b3146,leafy=[0x5fae62,0x3f8a55,0x8bc96b];
const glow=c=>[c,'glow'],satin=c=>[c,'satin'],cloth=c=>[c,'cloth'],gem=c=>[c,'gem'],wood=c=>[c,'wood'],pearl=c=>[c,'pearl'],gloss=c=>[c,'gloss'];
const {jewel,rock}=cuts({pi,tau,sides,shade,G,K});
const ring=(n,fn,from=0)=>{for(let i=0;i<n;i++){const a=from+i/n*tau;fn(Math.sin(a),Math.cos(a),a,i)}};

// ---- Shared pieces --------------------------------------------------------------
function column(k,x,z,h,c=W,trim=G,r=.24){
 k.cyl(x,0,z,r*1.7,.14,c,{s:20});k.lathe(x,.14,z,[[r*1.55,0],[r*1.55,.05],[r*1.15,.12],[r*1.25,.17],[r,.22]],trim,20);
 k.weave((u,v)=>{const a=u*tau,q=r*(1-.12*v)*(1-.075*Math.abs(Math.sin(a*6)));return [x+Math.sin(a)*q,.36+v*(h-.86),z+Math.cos(a)*q]},48,3,c);
 k.lathe(x,h-.5,z,[[r*.88,0],[r*1.1,.03],[r*.92,.07],[r*1.2,.24],[r*1.55,.36]],trim,20);ring(8,(a,b,t)=>k.leaf(x+a*r*.9,h-.46,z+b*r*.9,.26,.13,t,1.35,GL,1.5));k.box(x,h-.14,z,r*3.3,.14,r*3.3,c,.03)
}
// A wing of layered feathers. side: -1 opens to the left.
function wing(k,x,y,z,side,s,colors){
 [[9,2.7,.2],[8,1.9,.18],[7,1.15,.15]].forEach(([n,len,w],j)=>{for(let i=0;i<n;i++){
  const u=i/(n-1),a=.12+u*1.75,l=len*(1-.52*u**1.4)*s,px=x+side*(.1+.5*(1-u))*s,py=y+(.62*(1-u)-.1*u)*s;
  k.at(px,py,z+j*.075+u*.012,{rz:-side*a,ry:side*.12},()=>k.ball(0,l*.5,0,w*s,l*.52,.045,colors[j],11))
 }});
 k.tube([[x,y-.35*s,z+.2],[x+side*.25*s,y+.25*s,z+.24],[x+side*.72*s,y+.72*s,z+.2]],.1*s,colors[3]||colors[2],{steps:9,s:9,end:.05*s})
}
const along=(points,n,fn)=>{let total=0;const len=points.slice(1).map((p,i)=>total+=Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));for(let i=0;i<n;i++){const d=(i+.5)/n*total;let j=len.findIndex(l=>l>=d);const [a,b]=[points[j],points[j+1]],from=j?len[j-1]:0,u=(d-from)/(len[j]-from);fn(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,i,Math.atan2(b[1]-a[1],b[0]-a[0]))}};
const arc=(r,from,to,n=40,cy=0)=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [Math.sin(a)*r,cy+Math.cos(a)*r]});
const archLine=(w,h,n=24)=>[[-w,0],...arc(w,-pi/2,pi/2,n,h-w),[w,0]];
const sheet=(k,line,z,r,c,s=8)=>k.tube(line.map(([x,y])=>[x,y,z]),r,c,{steps:line.length*2,s});
// Velvet in folds, gathered to one side. x0 to x1 at the top, narrower below.
function drape(k,x0,x1,top,bottom,z,c,pull=.45){
 const f=(u,v)=>{const waist=Math.sin(pi*Math.min(1,v*1.25))*.6,shift=(x0-x1)*pull*waist*u;return [x0+(x1-x0)*u+shift,top+(bottom-top)*v,z+Math.sin(u*pi*9)*.075*(1-.3*waist)+.05*Math.sin(v*5)]};
 k.weave(f,44,9,cloth(c));k.weave(f,44,9,cloth(shade(c,-.3)),true)
}
function banner(k,x,top,z,w,h,c,mark){
 k.rod(x-w*.62,top,z,x+w*.62,top,z,.035,G);for(const s of sides)k.ball(x+s*w*.66,top,z,.06,.06,.06,G,9);
 const f=(u,v)=>[x-w/2+w*u,top-.02-h*v*(1-.16*Math.abs(u*2-1)*(v>.98?1:0)),z+.05*Math.sin(v*7+u*2)];k.weave(f,8,12,cloth(c));k.weave(f,8,12,cloth(shade(c,-.25)),true);
 k.slab(x,top-h*.42,z+.07,mark,w*.5,w*.5,.03,G,.006);k.tube([[x-w/2,top-h,z],[x,top-h+.02,z+.05],[x+w/2,top-h,z]],.02,G,{steps:8,s:6});for(let i=0;i<7;i++)k.rod(x-w/2+w*i/6,top-h,z,x-w/2+w*i/6,top-h-.12,z,.014,G)
}
const metals=[[0xffd257,'metal'],[0xe2ecf8,'metal'],[0xf0a56e,'metal']];

// ---- Podiums: (kit, radius, height, place) ------------------------------------------
const drum=(k,r,h,c,trim,steps=2)=>{for(let i=0;i<steps;i++)k.cyl(0,i*.1,0,r+.3-i*.14,.1,i%2?trim:c,{s:40,b:.02});k.cyl(0,steps*.1,0,r,h-steps*.1-.12,c,{s:40,b:.01});k.lathe(0,h-.16,0,[[r,0],[r+.07,.05],[r+.07,.11],[r+.02,.16],[0,.16]],trim,40)};
export const podiums={
 fame(k,r,h,i){drum(k,r,h,W,G,3);k.cyl(0,h,0,r*.86,.015,satin(0x9c1f3f),{s:36,b:.004});ring(12,(x,z,a)=>k.at(x*(r+.01),h*.5+.06,z*(r+.01),{ry:a},()=>k.box(0,-h*.24,0,.045,h*.42,.03,GL,.01)));ring(20,(x,z)=>k.ball(x*(r+.3),.3,z*(r+.3),.035,.035,.035,glow(0xffe3a0),7))},
 nest(k,r,h,i){const c=[0x3fb5a4,0xe9a14a,0xd98098][i];k.cyl(0,0,0,r+.16,.09,wood(0x8a5a3a),{s:36});k.cyl(0,.09,0,r-.02,h-.26,wood(0xc98f5c),{s:36,b:.01});ring(18,(x,z,a)=>k.at(x*(r-.02),.1,z*(r-.02),{ry:a},()=>k.box(0,0,0,.05,h-.28,.03,wood(0xe2b27c),.01)));k.pad(0,h-.19,0,r*2.06,.22,r*2.06,cloth(c),.5,30);k.hoop(0,h-.09,0,r+.005,.022,cloth(shade(c,.5)),{lie:true,s:40});ring(22,(x,z)=>k.ball(x*(r+.02),h-.19,z*(r+.02),.034,.05,.034,cloth(0xfff2d8),6))},
 farm(k,r,h,i){k.at(0,0,0,()=>{k.lathe(0,0,0,[[r+.02,0],[r+.08,.05],[r+.06,h*.5],[r+.08,h-.05],[r,h],[0,h]],cloth(0xe8bd5a),32);ring(46,(x,z,a,j)=>k.at(x*(r+.06),(j*37%20)/20*(h-.16),z*(r+.06),{ry:a,rz:(j%5-2)*.3},()=>k.box(0,0,0,.022,.2,.02,cloth([0xf6d782,0xc99a3a,0xffe9a8][j%3]),.004)));for(const q of [.24,.74])k.hoop(0,h*q,0,r+.075,.03,wood(0x9a5b34),{lie:true,s:32});ring(7,(x,z,a,j)=>{k.lathe(x*(r+.3),0,z*(r+.3),[[0,0],[.13,.02],[.15,.1],[.1,.19],[0,.2]],gloss(j%2?0xff8a2e:0xff7043),9);k.rod(x*(r+.3),.19,z*(r+.3),x*(r+.3),.26,z*(r+.3),.018,leafy[1])},.3)})},
 pets(k,r,h,i){const c=[0xfff3fa,0xe6f3ff,0xfff6dc][i];ring(11,(x,z,a,j)=>k.ball(x*r*.86,h*.34+.05*(j%2),z*r*.86,.34+.05*(j%3),h*.42,.34,cloth(c),13));k.pad(0,h*.45,0,r*2.05,h*.55,r*2.05,cloth(0xffffff),.5,30);k.cyl(0,h-.03,0,r*.86,.04,cloth([0xffa9cf,0x8fc6ff,0xffd277][i]),{s:34,b:.015});for(const [x,z,q] of [[0,.24,.17],[-.24,-.02,.08],[-.09,-.16,.08],[.09,-.16,.08],[.24,-.02,.08]])k.ball(x*r,h+.01,z*r,q*r*1.1,.012,q*r*1.1,cloth(0xffffff),10)},
 fish(k,r,h,i){const c=[0xffc6d8,0xbfeee6,0xffe0b0][i],f=(u,v)=>{const a=u*tau,q=(.42+.62*v**.7)*r*(1+.05*Math.cos(a*14)*v);return [Math.sin(a)*q,v*(h-.1)+.03*Math.cos(a*14)*v,Math.cos(a)*q]};k.cyl(0,0,0,r*.72,.09,pearl(0xf3e3c4),{s:28});k.weave(f,70,8,pearl(c));k.cyl(0,h-.13,0,r*1.0,.13,pearl(0xfff8ee),{s:40,b:.05});ring(16,(x,z,a,j)=>k.ball(x*(r+.0),h-.02,z*(r+.0),.07,.07,.07,j%2?pearl(0xffffff):pearl(0xffdfe8),10));ring(5,(x,z,a,j)=>k.at(x*(r+.1),.02,z*(r+.1),{ry:a,rx:-.2},()=>k.slab(0,.1,0,'star',.28,.28,.06,cloth([0xff9a6a,0xffd36a][j%2]),.02)),.4)}
};

// ---- What stands behind them ----------------------------------------------------------
// A second plane beyond the stage in landscape. No moving parts or lights:
// all of the distant geometry shares one material and one draw call.
const cloud=(k,x,y,z,q,c)=>{
 for(const [u,v,r] of [[-1.3,0,.78],[-.6,.22,1],[.28,.55,1.14],[1.14,0,.82],[0,-.16,1.35]])k.ball(x+u*q,y+v*q,z,r*q,.65*r*q,r*q,cloth(c),10)
};
function spire(k,x,y,z,r,h,wall,roof){
 k.cyl(x,y,z,r,h,wall,{s:12});
 k.lathe(x,y+h,z,[[r,0],[r*1.26,r*.24],[r*1.26,r*.47],[r,r*.6]],W,12);
 k.lathe(x,y+h+r*.6,z,[[r*1.44,0],[r,.5*r],[r*.28,2*r],[0,r*3]],satin(roof),12);
 k.ball(x,y+h+r*3.58,z,r*.17,r*.21,r*.17,GL,8);
 for(const a of [-.8,0,.8])k.at(x,y+h,z,{ry:a},()=>{
  k.flat(0,-r*.95,r+.02,r*.32,r*.82,glow(0xffdd97));
  k.dot(0,-r*.55,r+.02,r*.16,glow(0xffdd97),8)
 })
}
export const horizon={
 farm(k){
  for(const s of sides){
   for(const [x,y,q] of [[5,4.4,.52],[10,5.7,1.14],[15,4,.94]])cloud(k,s*x,y+.55*s,-10,q,0xfffbeb);
   // Blue foothills, a patchwork of fields and fruit on the nearer ridge.
   for(let i=0;i<6;i++){
    const x=s*(4+i*2.8),h=5+Math.sin(i*2+s)*1.45;
    k.ball(x,-2,-11,3.8,h,2,cloth(i%2?0x6fb4aa:0x8cc5ac),12);
    k.ball(x,-2,-7,3.7,3.4+.6*Math.sin(i*3+s),2,cloth(i%2?0xd7cc6b:0x87b753),12)
   }
   k.ball(s*9,-2.5,-4,5.6,3.25,2.8,cloth(0xa4cd5b),16);
   for(let j=0;j<7;j++){
    const x=s*(6.6+j*1.25),h=.71+j%3*.24,y=.24+.38*Math.sin(j*.68);
    k.cyl(x,y,-4,.09,h,wood(0x956044),{s:6});
    k.ball(x,y+h,-4,.65,.74,.6,cloth(leafy[j%3]),10);
    for(let i=0;i<5;i++)k.ball(x+.41*Math.sin(i*2),y+h+.42*Math.cos(i*2),-3.49,.103,.104,.1,gloss(j%2?0xf7ac39:0xf25a37),6)
   }
  }
 },
 pets(k){
  for(const side of sides){
   cloud(k,side*12,3.4,-10,1.43,0xc6cdff);cloud(k,side*6,.5,-6,1.64,0xffedf8);
   for(const [x,y,r,h,c] of [[5.65,1.2,.54,2.25,0xa48bf7],[7.41,1,.87,3.67,0xdf76ba],[8.78,.5,.53,2.8,0x8487e8],[11.2,-1,.85,2.5,0x678adc]]){
    spire(k,side*x,y,-7,r,h,pearl(0xf8e0f5),c)
   }
   cloud(k,side*9,-.68,-4,1.98,0xe2dcff);cloud(k,side*6.3,-.72,-2.2,1.04,0xfff4ed);
   for(let j=0;j<6;j++){
    const x=side*(4.5+j*1.23),y=3.9+1.3*Math.cos(j*1.33+side);
    k.slab(x,y,-4,'star',.4,.4,.11,glow(0xffed98),.02)
   }
  }
 },
 fish(k){
  for(const side of sides){
   // A broken aqueduct, a second reef and distant shoals.
   for(let i=0;i<5;i++){
    const x=side*(5.9+i*2.76),y=i===0||i===1?2.65:1.84;
    k.cyl(x,-2,-7,.38,y+2,0x3d96ab,{s:10});
    k.box(x,y,-7,1.1,.32,1.1,0x65b4c2,.06);
    if(i!==1&&i<4)sheet(k,arc(1.38,-pi/2,pi/2,14,y).map(([u,v])=>[x+side*(u+1.38),v]),-7,.24,0x5bafbc,6)
   }
   for(let i=0;i<8;i++){
    const x=side*(5.8+i*1.34),h=.56+.28*(i%3);
    k.ball(x,-1.38,-4,1.96,1.56,h,cloth(i%2?0x20678f:0x277c99),10);
    for(let j=-2;j<=2;j++){
     const t=j*.22,d=1.8*h-t*t*3;
     k.tube([[x,0,-3],[x+t,.6,-3],[x+t*1.52,d,-3]],.1,cloth([0xfc83a2,0xffb278,0x53d6b9,0x877bea][i%4]),{steps:5,s:5,end:.04});
     k.ball(x+t*1.52,d,-3,.074,.074,.074,glow(0xffdab3),6)
    }
   }
   for(let i=0;i<12;i++){
    const x=side*(5.6+i*.6),y=4.2+Math.sin(i*.83)*.46+(i%3)*.34,c=glow(i%3?0x6acfdc:0xffdd88);
    k.ball(x,y,-5,.21,.093,.084,c,7);
    k.at(x,y,-5,{ry:side<0?pi:0},()=>k.slab(.18,0,0,[[0,0],[.14,-.1],[.14,.1]],1,1,.03,c,.002))
   }
  }
 },
 nest(k){
  for(const side of sides){
   for(let j=0;j<7;j++){
    const x=side*(4.4+j*2.5),h=1.65+Math.sin(2*j+side)*1.32,z=-7-j%2;
    k.box(x,-2,z,2.5,h+2,2,[0x845f83,0x516790,0x527b87][j%3]);
    k.box(x+.62,h+.3,z,.36,1.16,.36,0x875668);
    k.slab(x,h,z-1,[[-1.48,0],[1.48,0],[0,1.24]],1,1,2.1,j%2?0xa54a53:0x473f79,.04);
    k.dot(x,h+.48,z+1.12,.21,glow(0xffd18b),12);
    for(let f=0;f<3;f++)for(const u of sides){
     const y=h-.52-f*.94;
     k.flat(x+u*.57,y,z+1.03,.51,.59,glow((f+j+u)%4?0xffc582:0x493976));
     k.flat(x+u*.57,y,z+1.05,.051,.6,0x604960)
    }
   }
   const cord=[];
   for(let i=0;i<=14;i++){
    const u=i/14,x=side*(3.44+u*8.32),y=4.56-1.53*Math.sin(u*pi);
    cord.push([x,y,-3.25]);
    const c=glow([0xffb366,0xffedab,0xff8393][i%3]);
    k.ball(x,y-.15,-3.25,.104,.156,.105,c,8)
   }
   k.tube(cord,.032,wood(0x86472e),{steps:16,s:5})
  }
 }
};

export const scenery={
 fame(k){
  const y=4.05,z=-2.6;
  k.move(0,y,z,{axis:'z',spin:.012},()=>{ring(24,(x,c,a,i)=>k.at(x*1.72,c*1.72,0,{rz:-a},()=>{const l=i%2?.62:1.15;k.slab(0,0,-.03,[[-.11,0],[.11,0],[0,l]],1,1,.06,i%2?GL:G,.015)}));k.hoop(0,0,0,1.72,.085,G,{s:60});ring(24,(x,c,a,i)=>k.ball(x*1.72,c*1.72,.09,.05,.05,.05,i%2?glow(0xfff2c0):gem([0xff4f8b,0x7a6bff,0x37c8a4][i/2%3]),8))});
  k.hoop(0,y,z+.02,1.42,.04,GL,{s:56});k.hoop(0,y,z-.05,1.56,.03,W,{s:56});
  for(const s of sides){
   wing(k,s*1.35,y-1.15,z-.25,s,1.12,[pearl(0xfff2d2),pearl(0xffffff),GL,G]);
   for(let i=0;i<13;i++){const a=pi+s*(.18+i*.15),x=Math.sin(a)*1.2,h=y+Math.cos(a)*1.2;for(const o of sides)k.at(x,h,z+.16,{rz:-a+s*-pi/2+o*.62},()=>k.ball(0,.13,0,.052,.15,.022,o>0?G:GL,8))}
   column(k,s*3.5,-2.7,4.4);k.ball(s*3.5,4.62,-2.7,.2,.2,.2,glow(0xffe6a8),14);k.halo(s*3.5,4.62,-2.7,1.1,0xffc968);column(k,s*5.2,-1.6,3.7);k.ball(s*5.2,3.9,-1.6,.18,.18,.18,glow(0xffe6a8),14);k.halo(s*5.2,3.9,-1.6,1,0xffc968);
   k.tube([[s*3.5,4.2,-2.7],[s*4.35,3.55,-2.1],[s*5.2,3.5,-1.6]],.07,cloth(0xb3224a),{steps:12});drape(k,s*3.9,s*4.9,3.6,.1,-2.3,0xa81d44,s*.1);
   for(const [x,q,h] of [[2.1,-1.5,.95],[2.5,-1.1,.7]]){k.lathe(s*x,0,q,[[.2,0],[.2,.05],[.06,.12],[.05,h-.16],[.17,h-.05],[.19,h]],G,14);k.ball(s*x,h+.08,q,.11,.13,.11,glow(0xffd98a),10);k.halo(s*x,h+.1,q,.6,0xffb74a)}
  }
  jewel(k,0,y+1.98,z+.1,.24,[0xff3d6e,0xff86a5,0xe0154c],{rx:pi/2});k.halo(0,y,z,2.8,0xffd27a);
  for(let i=0;i<6;i++){k.box(0,.015+i*0,1.6+i*.62,1.5,.02,.6,cloth(i%2?0x96183a:0x8c1433),.006)}for(const s of sides)k.box(s*.78,.014,3.15,.07,.026,3.7,G,.006)
 },
 nest(k){
  const z=-2.75,wall=0xf4e3c8,panel=0x6fb7ab;
  // One room of a house, open to the front.
  k.box(0,0,z-.16,7.4,3.5,.24,panel,.02);k.box(0,0,z,7.4,1.05,.1,wood(0xf7efe0),.02);k.box(0,1.05,z+.03,7.5,.09,.16,wood(0xfffaf0),.02);for(let i=0;i<9;i++)k.box(-3.28+i*.82,.18,z+.05,.6,.7,.05,wood(0xefe3cd),.03);
  for(let i=0;i<13;i++)k.box(-3.55+i*.592,1.15,z-.035,.24,2.35,.01,shade(panel,.14),.001);
  k.slab(0,3.5,z-.28,[[-3.7,0],[3.7,0],[0,2.25]],1,1,.24,wall,.02);
  for(const s of sides){k.at(0,5.86,z+.1,{rz:-s*.546},()=>{k.box(s*2.2,-.16,0,4.5,.2,1.05,wood(0x9a5b3c),.04);for(let i=0;i<9;i++)k.ball(s*(.3+i*.5),-.0,.42,.27,.1,.2,cloth(i%2?0xd96b57:0xe88468),8)});k.box(s*3.62,0,z+.3,.2,3.6,.82,wood(0xfff4e0),.03)}
  for(const s of sides)for(const [x,h] of [[1.84,5.57],[2.5,5.92]]){
   k.rod(s*x,h,z,s*x,h+.66,z,.024,G);
   k.ball(s*x,h,z,.16,.26,.16,glow(0xffb45f),10);
   k.cyl(s*x,h+.22,z,.1,.08,G);k.cyl(s*x,h-.3,z,.095,.08,G);
   k.halo(s*x,h,z+.2,.95,0xffbd6c)
  }
  // A round window with the moon in it.
  const y=4.43;k.at(0,y,z+.02,{rx:pi/2},()=>k.cyl(0,-.03,0,.92,.06,glow(0x3b4fa0),{s:44}));k.hoop(0,y,z+.1,.95,.1,wood(0xfffaf0),{s:44});k.box(0,y-.92,z+.07,.06,1.84,.06,wood(0xfffaf0),.01);k.box(0,y-.03,z+.07,1.84,.06,.06,wood(0xfffaf0),.01);k.ball(.36,y+.36,z+.05,.2,.2,.03,glow(0xfff3c8),16);k.halo(.36,y+.36,z+.2,.8,0xffeeb8);for(const [a,b] of [[-.4,.5],[-.55,.2],[-.25,-.35],[.5,-.3],[.2,-.6]])k.ball(a,y+b,z+.05,.025,.025,.02,glow(0xffffff),6);
  drape(k,-1.45,-.72,5.0,2.85,z+.24,0xffe1c4,.3);drape(k,1.45,.72,5.0,2.85,z+.24,0xffe1c4,.3);k.rod(-1.6,5.02,z+.24,1.6,5.02,z+.24,.035,G);
  for(const side of sides)banner(k,side*2.1,4.38,z+.47,.76,1.02,0x298478,'heart');
  // A heart of lights on the gable and a string of bulbs along the roof.
  for(const s of sides)for(let i=0;i<8;i++){const u=(i+.5)/8,x=s*u*3.75,h=5.62-u*2.28;k.ball(x,h,z+.72,.065,.08,.065,glow([0xffd166,0xff8fa3,0x8fe3d0,0xb9a2ff][i%4]),8);k.halo(x,h,z+.76,.34,[0xffd166,0xff8fa3,0x8fe3d0,0xb9a2ff][i%4])}
  k.slab(0,5.42,z+.72,'heart',.5,.5,.12,glow(0xff7f96),.03);
  for(const s of sides)for(const [x,h,w,t,c] of [[2.4,2.62,.74,.9,0xffd9a0],[1.72,2.2,.42,.5,0xbfe3f0],[3.1,2.0,.42,.42,0xf6c3c9]]){k.box(s*x,h-t/2,z+.0,w+.12,t+.12,.06,G,.015);k.flat(s*x,h+.06-.06,z+.066,w,t,c);k.poly([[s*x-w/2,h-t/2],[s*x+w/2,h-t/2],[s*x+w/2,h-t*.1],[s*x+w*.1,h+t*.12],[s*x-w*.2,h-t*.14],[s*x-w/2,h]],z+.07,0x7fb58a);k.dot(s*x+w*.2,h+t*.24,z+.07,t*.1,0xfff3c0)}
 },
 farm(k){
  // Small high clouds frame the rainbow on tall screens.
  for(const side of sides){
   cloud(k,side*2.47,5.76+side*.27,-5.8,.64,0xfffdf4);
   cloud(k,side*1.33,6.87+side*.27,-7,.24,0xfffbf4)
  }
  // A hill with a small red barn, sheaves and fruit crates.
  for(const [x,z,w,h,d,c] of [[-3.6,-4.6,3.6,1.5,2,0x8bcf5e],[3.0,-4.7,4,1.75,2.2,0x79c155],[0,-5.4,4.4,1.3,2,0x9ad86b]])k.ball(x,-.35,z,w,h,d,cloth(c),24);
  k.at(4.47,1.02,-3.9,{ry:-.3,s:1.55},()=>{k.box(0,0,0,1.7,1.25,1.3,wood(0xd8483e),.02);k.slab(0,1.25,-.65,[[-.85,0],[-.62,.52],[0,.86],[.62,.52],[.85,0]],1,1,1.3,wood(0xd8483e),.01);for(const s of sides){k.at(s*.74,1.52,0,{rz:-s*1.15},()=>k.box(0,-.05,0,.68,.08,1.5,wood(0x6d4630),.02));k.at(s*.31,1.94,0,{rz:-s*.5},()=>k.box(0,-.05,0,.78,.08,1.5,wood(0x6d4630),.02))}k.box(0,0,.66,.7,.82,.04,wood(0xfff6e6),.01);k.box(0,.04,.68,.6,.74,.04,wood(0xb93a33),.01);for(const s of sides)k.at(0,.41,.71,{rz:s*.88},()=>k.box(0,-.44,0,.05,.88,.02,wood(0xfff6e6),.004));k.at(0,1.56,.66,{rx:pi/2},()=>k.cyl(0,0,0,.17,.04,wood(0xfff6e6),{s:18}))});
  const sheaf=(x,z,s=1)=>k.at(x,0,z,{s},()=>{for(let i=0;i<22;i++){const a=i*2.4,r=.2*Math.sqrt(i/22);k.rod(Math.sin(a)*r*.7,0,Math.cos(a)*r*.7,Math.sin(a)*r*2,1.05+.1*(i%3),Math.cos(a)*r*2,.012,cloth(0xe9c05a),{s:4});k.ball(Math.sin(a)*r*2.05,1.16+.1*(i%3),Math.cos(a)*r*2.05,.035,.1,.035,cloth(i%2?0xf6d36c:0xffe08a),6)}k.hoop(0,.5,0,.17,.035,cloth(0xd8483e),{lie:true,s:16})});
  const crate=(x,z,c,ry)=>k.at(x,0,z,{ry},()=>{for(let i=0;i<3;i++)for(const s of sides){k.box(0,.03+i*.13,s*.26,.72,.1,.03,wood(0xd9a566),.008);k.box(s*.35,.03+i*.13,0,.03,.1,.5,wood(0xcd9756),.008)}for(let i=0;i<14;i++)k.ball(-.26+(i%5)*.13,.4+.06*(i%3),-.17+(i%3)*.17,.085,.08,.085,gloss(c[i%c.length]),9)});
  for(const s of sides){sheaf(s*2.05,-1.4,1.25);sheaf(s*2.5,-1.05,.95);crate(s*3.91,.0,s<0?[0xe8344a,0xff6a4a]:[0xff9a2e,0xffc23c],s*.35);
   for(let i=0;i<6;i++){const x=s*(2.85+i*.42),q=.95-i*.12;k.box(x,0,q,.11,.66,.05,wood(0xfffaf0),.015);k.slab(x,.71,q-.02,[[-.055,-.06],[.055,-.06],[0,.05]],1,1,.05,wood(0xfffaf0),.004)}for(const h of [.18,.44])k.rod(s*2.75,h,.96,s*5.05,h,.34,.03,wood(0xfffaf0))}
 },
 pets(k){
  const z=-2.75,line=archLine(2.7,5.85,28);
  // A gate with the ears of a cat.
  sheet(k,line,z,.24,cloth(0xffb7d8),12);sheet(k,line.map(([x,y])=>[x*.88,y>0?y-.27:0]),z+.04,.07,glow(0xfff0c0),7);
  for(const s of sides)k.at(s*1.72,5.41,z,{rz:-s*.5},()=>{k.slab(0,0,-.16,[[-.58,0],[.58,0],[.3,.72],[0,1.05],[-.3,.72]],1,1,.32,cloth(0xffb7d8),.1);k.slab(0,.1,.14,[[-.32,0],[.32,0],[.15,.45],[0,.62],[-.15,.45]],1,1,.06,cloth(0xff7fb6),.02)});
  for(const s of sides)for(let i=0;i<3;i++){
   const x=s*(.82+i*.89),y=6.38+.49*Math.sin(3*i+s);
   k.slab(x,y,z-.35,'star',.27,.27,.06,i===1?glow(0xffe8af):W,.01);
   k.halo(x,y,z-.24,.66,0xffe9be,true)
  }
  // The centre of the arch stays clear, including in close-ups.
  for(const side of sides)for(let j=0;j<3;j++){
   const x=side*(1.45+j*.37),y=5.26-j*.33;
   k.rod(x,y,z,x,y-.48,z,.014,GL);
   k.slab(x,y-.6,z,'star',.29,.29,.08,j===1?gem(0x7abbff):GL,.012)
  }
  along(line,22,(x,y,i)=>{if(y<3.9)k.ball(x*1.02,y,z+.24,.1,.1,.08,cloth([0xffffff,0xfff0a8,0xbfe6ff][i%3]),9)});
  for(const s of sides){
   for(const [x,y,q,r,c] of [[2.7,.32,-1.1,.52,0xffffff],[3.35,.25,-.95,.42,0xeaf4ff],[2.35,.2,-.75,.34,0xfff2fa],[4.6,.42,-1.4,.62,0xffffff],[5.2,.3,-1.1,.48,0xeaf4ff]])k.ball(s*x,y,q,r*1.2,r*.8,r,cloth(c),15);
   // An egg in a nest and a ball of wool.
   k.at(s*3.9,0,.35,()=>{ring(16,(x,c,a,i)=>k.at(x*.36,.09+.04*(i%2),c*.36,{ry:a+1.4,rz:.2*(i%3-1)},()=>k.rod(-.26,0,0,.26,.05,0,.035,wood(i%2?0xb98552:0xd8a86a),{s:5})));k.lathe(0,.05,0,[[0,0],[.22,.05],[.28,.25],[.2,.5],[.08,.62],[0,.64]],gloss(s<0?0xa8e0ff:0xffd98a),20);for(let i=0;i<7;i++){const a=i*2.4,h=.14+i*.06;k.ball(Math.sin(a)*.262*(1-Math.abs(h-.3)*.9),.05+h,Math.cos(a)*.262*(1-Math.abs(h-.3)*.9),.045,.045,.045,cloth(s<0?0xffffff:0xff9ac0),7)}})
  }
 },
 fish(k){
  const z=-2.2,rows=13;
  // Pearls trace the scallop above the first place.
  for(const s of sides)for(let i=0;i<9;i++){
   const a=.24+i*.126,x=s*3.15*Math.sin(a),h=2.53+3.17*Math.cos(a);
   k.ball(x,h,z-.46,.085,.086,.085,i%3?W:gem(0xffcd80),8);
   if(i%3===0)k.halo(x,h,z-.36,.47,0x99ffff,true)
  }
  // A shell as big as a house, open towards the front.
  for(const [side,c] of [[false,[0xffb9d0,'soft']],[true,[0xff94b4,'soft']]])k.weave((u,v)=>{const a=(u-.5)*2.5,rib=Math.cos(u*pi*rows*2),r=.35+v*(4.5-1.05*Math.abs(u-.5)*2*Math.abs(u-.5)*2)*(1+.022*rib*v),bow=Math.sin(v*pi*.62);return [Math.sin(a)*r,.35+Math.cos(a)*r,z-.9*bow*(1-.5*Math.abs(u-.5))+.085*rib*v+.75*v*v]},rows*8,14,c,side);
  for(let i=0;i<rows;i++){const u=(i+.5)/rows,a=(u-.5)*2.5,r=.35+4.5-1.05*(Math.abs(u-.5)*2)**2;k.ball(Math.sin(a)*r*1.005,.35+Math.cos(a)*r*1.005,z+.02,.11,.11,.11,pearl(0xffffff),11)}
  k.halo(0,3.4,z+.5,2.6,0x9ff4ff);
  const weed=(x,q,h,c,i)=>k.move(x,0,q,{axis:'z',sway:.1,rate:.9,phase:i},()=>{const pts=Array.from({length:6},(_,j)=>[Math.sin(j*1.3+i)*.1,j*h/5,Math.cos(j+i)*.05]);k.tube(pts,.05,cloth(c),{steps:12,s:6,end:.012});for(let j=1;j<9;j++){const t=j/9;for(const s of sides)k.at(Math.sin(t*6.5+i)*.1,h*t,0,{rz:-s*(1-.4*t)},()=>k.ball(0,.15,0,.045,.17*(1.1-t*.6),.016,cloth(shade(c,j%2?.14:0)),7))}});
  for(const s of sides){
   weed(s*2.1,-1.5,2.1,0x3fbf7f,s);weed(s*2.45,-1.2,1.5,0x7fd45a,s+2);weed(s*3.9,-1.7,2.7,0x2fa98a,s+4);weed(s*4.4,-1.2,1.9,0x7fd45a,s+5);weed(s*5.3,-1.4,2.4,0x3fbf7f,s+7);
   rock(k,s*2.9,0,-.95,.55,.7,0x7f8fb8,{n:7});rock(k,s*3.5,0,-.4,.36,.4,0x93a4cc,{n:7});rock(k,s*4.9,0,-.7,.6,.9,0x7f8fb8,{n:8});
   for(const [x,q,h,c] of [[2.75,-.5,.5,0xff8f6b],[3.2,-.75,.72,0xff7fae],[4.55,-.2,.6,0xb98cff]])for(let i=0;i<6;i++){const a=i*1.05;k.tube([[s*x,0,q],[s*x+Math.sin(a)*.1,h*.5,q+Math.cos(a)*.1],[s*x+Math.sin(a)*.26,h*(.8+.2*(i%2)),q+Math.cos(a)*.22]],.05,cloth(c),{steps:6,s:7,end:.035});k.ball(s*x+Math.sin(a)*.26,h*(.8+.2*(i%2)),q+Math.cos(a)*.22,.06,.06,.06,glow(shade(c,.35)),8)}
  }
 }
};
// A crown that floats over a winner: gold, silver or bronze.
export function crown(k,place){
 const c=metals[place],gems=[[0xff3d6e,0x4f8bff,0x3dd598],[0x8fc7ff,0xffffff],[0xffc46b,0xff8f6b]][place];
 k.lathe(0,0,0,[[.25,0],[.265,.02],[.265,.075],[.25,.095]],c,28);k.lathe(0,0,0,[[.25,.095],[.235,.075],[.235,.02],[.25,0]],c,28);
 ring(place?5:7,(x,z,a,i)=>{const h=place?.22:.27;k.at(x*.25,.07,z*.25,{ry:a,rx:.16},()=>{k.slab(0,0,-.015,[[-.09,0],[.09,0],[.03,h*.55],[0,h],[-.03,h*.55]],1,1,.03,c,.008);k.ball(0,h+.02,0,.032,.032,.032,i%2?c:glow(0xffffff),8)});jewel(k,x*.272,.05,z*.272,.032,gems[i%gems.length],{rx:pi/2,ry:0})})
}
export const draw=(paint,quality=1,seed=7)=>{const k=kit(seed,quality);paint(k);return k.finish(false)};
