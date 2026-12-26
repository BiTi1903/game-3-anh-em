import {kit,shade} from './nest-kit.js?v=b9971bc26b04';
import {cuts} from './nest-cuts.js?v=b9971bc26b04';
// What stands behind the winners in each hall of Sảnh Danh Vọng, and what they
// stand on. Built with the brushes of Tổ Ấm: metres, y up, the front is +z.
const pi=Math.PI,tau=pi*2,sides=[-1,1],G=[0xf2bd4c,'metal'],GL=[0xffd980,'metal'],W=[0xfdf8ef,'pearl'],K=0x3b3146,leafy=[0x5fae62,0x3f8a55,0x8bc96b];
const glow=c=>[c,'glow'],satin=c=>[c,'satin'],cloth=c=>[c,'cloth'],gem=c=>[c,'gem'],wood=c=>[c,'wood'],pearl=c=>[c,'pearl'],gloss=c=>[c,'gloss'];
const {star,bloomRose,spike,jewel,bow,rock}=cuts({pi,tau,sides,shade,G,K});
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
function sword(k,len,c=[0xe8eef5,'metal'],hilt=G,stone=0xff3d5e){
 k.slab(0,.52,-.03,[[-.085,0],[.085,0],[.07,len*.86],[0,len],[-.07,len*.86]],1,1,.06,c,.012);k.slab(0,.56,.032,[[-.02,0],[.02,0],[.012,len*.72],[-.012,len*.72]],1,1,.01,[0xaebccd,'metal'],0);
 k.box(0,.44,0,.52,.09,.13,hilt,.03);for(const s of sides)k.ball(s*.28,.485,0,.07,.07,.07,hilt,10);k.cyl(0,.08,0,.045,.38,cloth(0x7b2a35),{s:12});for(let i=0;i<4;i++)k.hoop(0,.13+i*.09,0,.048,.01,hilt,{lie:true,s:12});k.ball(0,.04,0,.08,.08,.08,hilt,12);jewel(k,0,.485,.07,.06,stone,{rx:pi/2})
}
function shield(k,r,c,rim=G){
 const f=[[0,-1.18],[.55,-.78],[.86,-.2],[.9,.55],[.48,.68],[0,.86],[-.48,.68],[-.9,.55],[-.86,-.2],[-.55,-.78]];
 k.slab(0,0,0,f.map(([x,y])=>[x*r,y*r]),1,1,.16,rim,.05);k.slab(0,0,.1,f.map(([x,y])=>[x*r*.84,y*r*.84]),1,1,.12,c,.05)
}
function banner(k,x,top,z,w,h,c,mark){
 k.rod(x-w*.62,top,z,x+w*.62,top,z,.035,G);for(const s of sides)k.ball(x+s*w*.66,top,z,.06,.06,.06,G,9);
 const f=(u,v)=>[x-w/2+w*u,top-.02-h*v*(1-.16*Math.abs(u*2-1)*(v>.98?1:0)),z+.05*Math.sin(v*7+u*2)];k.weave(f,8,12,cloth(c));k.weave(f,8,12,cloth(shade(c,-.25)),true);
 k.slab(x,top-h*.42,z+.07,mark,w*.5,w*.5,.03,G,.006);k.tube([[x-w/2,top-h,z],[x,top-h+.02,z+.05],[x+w/2,top-h,z]],.02,G,{steps:8,s:6});for(let i=0;i<7;i++)k.rod(x-w/2+w*i/6,top-h,z,x-w/2+w*i/6,top-h-.12,z,.014,G)
}
const metals=[[0xffd257,'metal'],[0xe2ecf8,'metal'],[0xf0a56e,'metal']];

// A rose that is mostly seen from the front: two rings of petals round a heart.
function rosette(k,x,y,z,r,c,o={}){
 k.at(x,y,z,o,()=>{
  for(const [n,q,w,h,t,tilt] of [[6,.56,.42,0,-.06,.5],[5,.34,.32,.13,.16,.85],[3,.14,.2,.26,.34,1.15]])for(let i=0;i<n;i++)k.at(0,h*r,0,{ry:i/n*tau+h*5},()=>k.at(0,0,q*r,{rx:-tilt},()=>k.ball(0,0,0,w*r,.075*r,w*r*1.05,satin(shade(c,t)),8)));
  k.ball(0,.42*r,0,.15*r,.14*r,.15*r,satin(shade(c,-.22)),7)
 })
}

// ---- Podiums: (kit, radius, height, place) ------------------------------------------
const drum=(k,r,h,c,trim,steps=2)=>{for(let i=0;i<steps;i++)k.cyl(0,i*.1,0,r+.3-i*.14,.1,i%2?trim:c,{s:40,b:.02});k.cyl(0,steps*.1,0,r,h-steps*.1-.12,c,{s:40,b:.01});k.lathe(0,h-.16,0,[[r,0],[r+.07,.05],[r+.07,.11],[r+.02,.16],[0,.16]],trim,40)};
export const podiums={
 fame(k,r,h,i){drum(k,r,h,W,G,3);k.cyl(0,h,0,r*.86,.015,satin(0x9c1f3f),{s:36,b:.004});ring(12,(x,z,a)=>k.at(x*(r+.01),h*.5+.06,z*(r+.01),{ry:a},()=>k.box(0,-h*.24,0,.045,h*.42,.03,GL,.01)));ring(20,(x,z)=>k.ball(x*(r+.3),.3,z*(r+.3),.035,.035,.035,glow(0xffe3a0),7))},
 beauty(k,r,h,i){drum(k,r,h,pearl(0xffe9f2),[0xf7a8c4,'metal']);k.pad(0,h-.03,0,r*1.72,.12,r*1.72,cloth(0xff7fae),.5,28);ring(14,(x,z,a,n)=>rosette(k,x*(r+.2),.19,z*(r+.2),.19+.03*(n%3),[0xff6f9f,0xffb3cd,0xffffff,0xff94b8][n%4]));for(let n=0;n<5;n++){const a=(n-2)*.42;k.at(Math.sin(a)*(r+.02),h-.24,Math.cos(a)*(r+.02),{ry:a},()=>bow(k,0,0,0,.9,satin(0xffffff)))}},
 closet(k,r,h,i){k.cyl(0,0,0,r+.18,.1,gloss(0x2a1746),{s:44});k.cyl(0,.1,0,r,h-.1,gloss(0x3d1f66),{s:44,b:.02});for(const y of [.17,h-.1])ring(26,(x,z)=>k.ball(x*(r+.02),y,z*(r+.02),.045,.045,.045,glow(0xfff0c8),8));k.hoop(0,h,0,r-.03,.03,glow(0xd7a2ff),{lie:true,s:48});k.cyl(0,h-.01,0,r*.92,.02,gloss(0xf6eefe),{s:44,b:.004})},
 level(k,r,h,i){const c=[0x5c7bff,0x7f6bff,0x4aa6ff][i];k.at(0,0,0,()=>{k.cyl(0,0,0,r+.2,.1,G,{s:6});k.cyl(0,.1,0,r+.05,h-.2,[c,'gem'],{s:6,top:r*.92,b:.03});k.cyl(0,h-.1,0,r*1.02,.1,G,{s:6})});ring(6,(x,z,a,n)=>spike(k,x*(r+.34),0,z*(r+.34),.1,.34+.26*(n%3),shade(c,.4),{rz:-x*.3,rx:z*.3}));k.slab(0,h+.004,0,'star',.01,.01,.01,G,0);k.at(0,h+.006,0,{rx:-pi/2},()=>k.slab(0,0,0,'star',r*1.3,r*1.3,.012,glow(0xffe28a),0))},
 pvp(k,r,h,i){k.cyl(0,0,0,r+.24,.12,0x6d5a55,{s:12});k.cyl(0,.12,0,r,h-.24,0x9a8579,{s:12,b:.03});k.cyl(0,h-.13,0,r+.08,.13,[0xb8863b,'metal'],{s:12,b:.02});ring(12,(x,z,a)=>k.at(x*(r-.02),.12,z*(r-.02),{ry:a},()=>{k.box(0,0,0,.07,h-.24,.06,[0xb8863b,'metal'],.012);k.ball(0,h*.5,.05,.05,.05,.05,G,8)}));k.cyl(0,h,0,r*.9,.02,cloth(0xb3202c),{s:32,b:.004})},
 guard(k,r,h,i){k.lathe(0,0,0,[[r+.34,0],[r+.1,.1],[r,.3],[r-.02,h-.12],[r+.04,h-.05],[r,h]],wood(0x9a6a43),30);k.cyl(0,h-.02,0,r*.95,.025,wood(0xe4bd86),{s:30,b:.004});for(const q of [.3,.52,.74])k.hoop(0,h+.004,0,r*q,.008,wood(0xb98552),{lie:true,s:28});ring(9,(x,z,a,n)=>{k.ball(x*(r+.2),.05,z*(r+.2),.24,.13,.2,cloth(leafy[n%3]),10);if(n%2)k.bloom(x*(r+.3),.18,z*(r+.3),.09,[0xffffff,0xffd45e,0xff9ac0][n%3],0xffc93c)});ring(5,(x,z,a)=>k.tube([[x*(r+.12),0,z*(r+.12)],[x*(r+.05)+.1,h*.4,z*(r+.05)],[x*(r+.04)-.05,h*.9,z*(r+.04)]],.026,leafy[1],{steps:7,s:6}))},
 kitchen(k,r,h,i){const cake=[0xffd9e4,0xfff0cf,0xe8d4ff][i],n=22;k.cyl(0,0,0,r+.3,.07,W,{s:40});k.hoop(0,.07,0,r+.27,.025,G,{lie:true,s:40});k.cyl(0,.07,0,r,h-.13,cloth(cake),{s:40,b:.05});k.hoop(0,h*.48,0,r+.005,.03,cloth(0xffffff),{lie:true,s:40});ring(n,(x,z,a,j)=>{k.ball(x*(r+.02),.13,z*(r+.02),.105,.09,.105,cloth(0xffffff),9);const d=.12+.16*((j*7)%5)/4;k.ball(x*(r-.01),h-.1-d*.4,z*(r-.01),.1,d,.06,gloss(0x7a4228),8)});k.cyl(0,h-.1,0,r+.03,.1,gloss(0x7a4228),{s:40,b:.045});ring(10,(x,z,a,j)=>{k.ball(x*r*.86,h+.03,z*r*.86,.09,.07,.09,cloth(0xffffff),9);if(z<.4)k.ball(x*r*.86,h+.12,z*r*.86,.055,.055,.055,gloss(0xe8344a),9)})},
 nest(k,r,h,i){const c=[0x3fb5a4,0xe9a14a,0xd98098][i];k.cyl(0,0,0,r+.16,.09,wood(0x8a5a3a),{s:36});k.cyl(0,.09,0,r-.02,h-.26,wood(0xc98f5c),{s:36,b:.01});ring(18,(x,z,a)=>k.at(x*(r-.02),.1,z*(r-.02),{ry:a},()=>k.box(0,0,0,.05,h-.28,.03,wood(0xe2b27c),.01)));k.pad(0,h-.19,0,r*2.06,.22,r*2.06,cloth(c),.5,30);k.hoop(0,h-.09,0,r+.005,.022,cloth(shade(c,.5)),{lie:true,s:40});ring(22,(x,z)=>k.ball(x*(r+.02),h-.19,z*(r+.02),.034,.05,.034,cloth(0xfff2d8),6))},
 farm(k,r,h,i){k.at(0,0,0,()=>{k.lathe(0,0,0,[[r+.02,0],[r+.08,.05],[r+.06,h*.5],[r+.08,h-.05],[r,h],[0,h]],cloth(0xe8bd5a),32);ring(46,(x,z,a,j)=>k.at(x*(r+.06),(j*37%20)/20*(h-.16),z*(r+.06),{ry:a,rz:(j%5-2)*.3},()=>k.box(0,0,0,.022,.2,.02,cloth([0xf6d782,0xc99a3a,0xffe9a8][j%3]),.004)));for(const q of [.24,.74])k.hoop(0,h*q,0,r+.075,.03,wood(0x9a5b34),{lie:true,s:32});ring(7,(x,z,a,j)=>{k.lathe(x*(r+.3),0,z*(r+.3),[[0,0],[.13,.02],[.15,.1],[.1,.19],[0,.2]],gloss(j%2?0xff8a2e:0xff7043),9);k.rod(x*(r+.3),.19,z*(r+.3),x*(r+.3),.26,z*(r+.3),.018,leafy[1])},.3)})},
 pets(k,r,h,i){const c=[0xfff3fa,0xe6f3ff,0xfff6dc][i];ring(11,(x,z,a,j)=>k.ball(x*r*.86,h*.34+.05*(j%2),z*r*.86,.34+.05*(j%3),h*.42,.34,cloth(c),13));k.pad(0,h*.45,0,r*2.05,h*.55,r*2.05,cloth(0xffffff),.5,30);k.cyl(0,h-.03,0,r*.86,.04,cloth([0xffa9cf,0x8fc6ff,0xffd277][i]),{s:34,b:.015});for(const [x,z,q] of [[0,.24,.17],[-.24,-.02,.08],[-.09,-.16,.08],[.09,-.16,.08],[.24,-.02,.08]])k.ball(x*r,h+.01,z*r,q*r*1.1,.012,q*r*1.1,cloth(0xffffff),10)},
 fish(k,r,h,i){const c=[0xffc6d8,0xbfeee6,0xffe0b0][i],f=(u,v)=>{const a=u*tau,q=(.42+.62*v**.7)*r*(1+.05*Math.cos(a*14)*v);return [Math.sin(a)*q,v*(h-.1)+.03*Math.cos(a*14)*v,Math.cos(a)*q]};k.cyl(0,0,0,r*.72,.09,pearl(0xf3e3c4),{s:28});k.weave(f,70,8,pearl(c));k.cyl(0,h-.13,0,r*1.0,.13,pearl(0xfff8ee),{s:40,b:.05});ring(16,(x,z,a,j)=>k.ball(x*(r+.0),h-.02,z*(r+.0),.07,.07,.07,j%2?pearl(0xffffff):pearl(0xffdfe8),10));ring(5,(x,z,a,j)=>k.at(x*(r+.1),.02,z*(r+.1),{ry:a,rx:-.2},()=>k.slab(0,.1,0,'star',.28,.28,.06,cloth([0xff9a6a,0xffd36a][j%2]),.02)),.4)}
};

// ---- What stands behind them ----------------------------------------------------------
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
 beauty(k){
  const line=Array.from({length:49},(_,i)=>{const t=-pi+i/48*tau,s=Math.sin(t);return [2.45*s**3,3.6+.135*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]}),z=-2.3,pinks=[0xff5f95,0xff94b8,0xffc2d6,0xffffff,0xf23d7b];
  sheet(k,line,z,.1,[0xffd5e4,'metal'],9);
  along(line,54,(x,y,i)=>{rosette(k,x+(k.rnd()-.5)*.26,y+(k.rnd()-.5)*.26,z+.08,.25+k.rnd()*.13,pinks[i%5],{rx:pi/2-.3+k.rnd()*.6,rz:(k.rnd()-.5)*.7});if(i%2)k.leaf(x,y,z+.08,.3,.16,i*2.4,.4,leafy[i%3],.4);if(i%4===0){k.ball(x+.12,y+.16,z+.24,.04,.04,.04,glow(0xffe9c0),7);k.halo(x+.12,y+.16,z+.26,.24,0xffb9d3)}});
  for(const s of sides){
   for(let i=0;i<9;i++){const a=i*2.4,r=.18*Math.sqrt(i);bloomRose(k,s*2.55+Math.sin(a)*r*1.5,.16+.34*(1-r/.6),-1.25+Math.cos(a)*r*1.2,.24,pinks[i%5],{rx:Math.cos(a)*.35,rz:-Math.sin(a)*.35})}
   k.ball(s*2.55,.12,-1.25,.86,.34,.66,cloth(leafy[1]),14);
   k.lathe(s*4.3,0,-1.7,[[.42,0],[.42,.08],[.14,.2],[.12,.86],[.3,1.0],[.5,1.2],[.46,1.24],[0,1.2]],W,22);k.ball(s*4.3,1.5,-1.7,.6,.46,.6,cloth(leafy[0]),14);ring(12,(x,c,a,i)=>rosette(k,s*4.3+x*.48,1.46+.22*(i%3),-1.7+c*.48,.24,pinks[i%5],{rx:c*.9,rz:-x*.9}));
  }
  jewel(k,0,4.28,z+.24,.2,[0xffffff,0xffd0ea,0xffb3dd],{rx:pi/2})
 },
 closet(k){
  const z=-2.5,line=archLine(2.35,5.2,26);
  for(const [r,c,w] of [[0,gloss(0x4a2380),.22],[.24,G,.07]])sheet(k,line.map(([x,y])=>[x*(1+r*.42),y+(y>0?r:0)]),z,w,c,9);
  along(line,42,(x,y)=>{k.ball(x,y,z+.24,.085,.085,.07,glow(0xfff1cf),9)});along(line,14,(x,y)=>k.halo(x,y,z+.3,.55,0xffd9a0));
  for(const s of sides){
   drape(k,s*4.6,s*1.0,7.6,.02,z-.45,0x7a2fc0,.42);drape(k,s*9.4,s*4.1,7.6,.02,z-.8,0x55209a,.04);k.hoop(s*2.62,2.3,z-.1,.26,.05,G,{lie:true,s:18});
   // A rail of dresses.
   const x=s*4.05,q=-1.5,dress=[0xff6fae,0xffd25e,0x59c9c0,0xb98cff,0xff8f6b,0xf4f4ff];
   for(const e of sides){k.rod(x+e*.95,0,q,x+e*.95,2.05,q,.035,G);k.rod(x+e*.95,.05,q-.3,x+e*.95,.05,q+.3,.035,G);k.ball(x+e*.95,2.07,q,.06,.06,.06,G,9)}k.rod(x-.95,2.05,q,x+.95,2.05,q,.03,G);
   dress.forEach((c,i)=>{const d=x-.74+i*.295;k.tube([[d,2.05,q],[d,1.96,q],[d,1.9,q]],.01,G,{steps:4,s:4});k.at(d,.62,q,{ry:.5,s:[1,1,.55]},()=>{k.lathe(0,0,0,[[.3,0],[.29,.04],[.12,.72],[.15,.95],[.11,1.12],[.04,1.2]],[c,i%2?'satin':'cloth'],13);k.hoop(0,.72,0,.125,.018,G,{lie:true,s:14});if(i%2===0)for(let j=0;j<4;j++)k.hoop(0,.12+j*.13,0,.285-j*.034,.012,shade(c,.5),{lie:true,s:14})})});
   for(const [a,b,c,w] of [[0,0,0xff8fc0,.62],[.04,.26,0xffe08a,.5],[-.03,.46,0x8fd8ff,.4]]){k.box(s*2.75+a,b,-1.05,w,.2,w*.8,satin(c),.02);k.box(s*2.75+a,b+.16,-1.05,w+.04,.06,w*.8+.04,satin(shade(c,.3)),.015)}bow(k,s*2.75,.74,-1.05,1.5,satin(0xff4f8b))
  }
  k.box(0,.012,3.1,2.1,.05,4.2,gloss(0x2c1750),.02);for(const s of sides)for(let i=0;i<11;i++){k.ball(s*1.09,.07,1.3+i*.38,.045,.045,.045,glow(0xffe6b0),8)}
  star(k,0,5.72,z+.2,.36,[0xffe27a,0xffc23c])
 },
 level(k){
  const z=-2.6,y=4.75;
  k.move(0,y,z,{axis:'y',sway:.42,rate:.5,bob:.1,beat:1.1},()=>{star(k,0,0,0,1.25,[0xffdf6b,0xffc02e,0xffe9a0],{deep:.3});star(k,0,0,0,.62,[0xffffff,0xfff3c4],{deep:.72})});
  k.halo(0,y,z,2.7,0xffce5a);
  k.move(0,y,z,{axis:'y',spin:.05},()=>k.at(0,0,0,{rx:.5,rz:.35},()=>{k.hoop(0,0,0,1.95,.035,GL,{lie:true,s:60});ring(6,(x,c,a,i)=>jewel(k,x*1.95,0,c*1.95,.12,[0x7fb4ff,0xc79bff,0x7ff0e0][i%3]))}));
  k.move(0,y,z,{axis:'y',spin:-.035},()=>k.at(0,0,0,{rx:-.42,rz:-.5},()=>{k.hoop(0,0,0,2.4,.022,[0xbfd4ff,'metal'],{lie:true,s:64});ring(9,(x,c)=>k.ball(x*2.4,0,c*2.4,.06,.06,.06,glow(0xdce8ff),7))}));
  for(let i=0;i<10;i++){const u=i/9,a=-1.9+u*3.8,x=Math.sin(a)*3.1,h=.35+u*3.3,q=-1.9-Math.cos(a)*1.1;k.move(x,h,q,{bob:.05,beat:.9,phase:i},()=>{k.cyl(0,0,0,.44,.1,[0x86a6ff,'gem'],{s:6,top:.5});k.cyl(0,.1,0,.46,.03,G,{s:6});spike(k,0,-.02,0,.22,.5,0x6a7cff,{rx:pi});k.halo(0,.1,0,.6,0x7fa2ff)})}
  for(const s of sides){for(const [x,q,r,h,c] of [[2.4,-1.4,.24,1.5,0x7a8bff],[2.75,-1.15,.18,.95,0xb18cff],[2.15,-1.1,.15,.7,0x7fe3ff],[4.5,-1.5,.36,2.3,0x6a7cff],[4.95,-1.1,.24,1.4,0xc79bff],[4.1,-1,.2,1,0x7fe3ff]])spike(k,s*x,0,q,r,h,c,{rz:-s*.12,ry:x})}
 },
 pvp(k){
  const stone=0xa58a7c,dark=0x4a3340;
  // The wall of an arena, bent around the back.
  for(let i=-5;i<=5;i++){const a=i*.29,x=Math.sin(a)*5.6,z=2.2-Math.cos(a)*5.6;k.at(x,0,z,{ry:-a},()=>{k.box(0,0,0,1.66,2.7,.5,shade(stone,i%2?.05:-.04),.03);k.slab(0,1.12,.22,'arch',.86,1.5,.08,dark,.01);k.ribbon([[-.46,.38],[-.46,1.5],...arc(.46,-pi/2,pi/2,8,1.5),[.46,1.5],[.46,.38]].map(p=>p),0,.1,.66,shade(stone,.25));k.box(0,2.7,0,1.74,.16,.62,shade(stone,.18),.03);for(const s of [-.55,0,.55])k.box(s,2.86,0,.34,.34,.5,shade(stone,.05),.03);if(i%2===0)banner(k,0,2.62,.36,.7,1.35,0xb01c2c,'star')})}
  // Shield and swords above.
  const y=4.85,z=-2.75;
  for(const s of sides)k.at(0,y,z-.1,{rz:s*.86},()=>k.at(0,-1.9,0,()=>sword(k,3.1)));
  k.at(0,y,z+.12,()=>{shield(k,1.05,gloss(0xc22433));k.slab(0,.02,.24,'star',.95,.95,.1,G,.03);jewel(k,0,.02,.36,.13,[0xffe27a,0xfff4c4],{rx:pi/2});for(const s of sides)wing(k,s*.72,-.05,-.2,s,.56,[G,GL,G,G])});
  k.halo(0,y,z,2.2,0xff7a4a);
  for(const s of sides)for(const [x,q,h] of [[2.45,-1.25,1.35],[4.55,-.4,1.1]]){k.lathe(s*x,0,q,[[.34,0],[.34,.1],[.13,.22],[.11,h-.34],[.2,h-.24]],[0x8a6238,'metal'],12);k.lathe(s*x,h-.26,q,[[.12,0],[.36,.14],[.44,.3],[.38,.3],[.1,.2],[0,.2]],[0xb8863b,'metal'],18);k.halo(s*x,h+.4,q,1.3,0xff8a3a)}
  for(const s of sides){k.cyl(s*3.6,0,.5,.44,.62,wood(0x8a4a2c),{s:22});for(const h of [.04,.52])k.hoop(s*3.6,h+.02,.5,.45,.03,G,{lie:true,s:22});k.cyl(s*3.6,.6,.5,.42,.05,cloth(0xf3e0c0),{s:22})}
 },
 guard(k){
  const stone=0xb9c0c4,z=-2.7;
  for(let i=-4;i<=4;i++){const x=i*1.18,q=z-.03*i*i*-1;k.box(x,0,q,1.2,2.5,.5,shade(stone,i%2?.08:-.03),.03);k.box(x-.3,2.5,q,.42,.42,.5,shade(stone,.06),.04);for(let j=0;j<5;j++)k.box(x-.36+(j*37%10)/10*.7,.3+j*.44,q+.24,.34,.2,.05,shade(stone,j%2?-.1:.16),.02);const h=k.rnd()*1.1+1;k.tube([[x-.3,0,q+.28],[x-.1,h*.5,q+.3],[x-.36,h,q+.3],[x-.05,h*1.5,q+.3]],.03,leafy[1],{steps:9,s:6});for(let j=0;j<9;j++)k.leaf(x-.32+k.rnd()*.4,.15+j*h*.16,q+.31,.22,.15,k.rnd()*1.4-.7,.5,leafy[j%3],.6);if(i%2)k.bloom(x-.1,h,q+.36,.12,[0xffffff,0xffb1d1][i&1],0xffd45e,5,{rx:pi/2})}
  const y=4.8;
  k.at(0,y,z,()=>{shield(k,1.22,gloss(0x2f9a5b));k.at(0,-.62,.24,()=>{k.leaf(0,0,0,.01,.01,0,0,leafy[0]);k.tube([[0,-.1,.02],[0,.55,.05],[0,1.15,.02]],.05,GL,{steps:8,s:7});for(const s of sides)for(let i=0;i<4;i++)k.at(0,.12+i*.27,.03,{rz:-s*(1.05-i*.12)},()=>k.ball(0,.27-.03*i,0,.11,.29-.04*i,.035,i%2?GL:G,10))})});
  k.halo(0,y,z+.3,2.2,0x7dffa0);
  for(const s of sides){
   for(let i=0;i<3;i++){const x=s*(1.95+i*.62),h=1.75-.32*i,q=-1.35+i*.28;k.tube([[x,0,q],[x+s*.05,h*.5,q+.04],[x,h,q]],.045,leafy[1],{steps:7,s:7});for(const o of sides)k.leaf(x,h*.42,q,.42,.24,o*1.3,.5,leafy[0],.5);k.at(x,h,q+.05,{rx:.12},()=>{for(let j=0;j<14;j++)k.at(0,0,0,{rz:j/14*tau},()=>k.ball(0,.3,0,.075,.17,.03,cloth(j%2?0xffc62e:0xffdc62),7));k.at(0,0,0,{rx:pi/2},()=>k.cyl(0,-.02,0,.2,.09,cloth(0x7a4a28),{s:18,b:.03}));for(const o of sides)k.ball(o*.07,.04,.09,.026,.034,.014,K,7);k.hoop(0,-.03,.085,.06,.011,K,{s:10,arc:pi,from:pi/2})})}
   for(let i=0;i<4;i++){const x=s*(2.7+i*.75);k.box(x,0,.65+i*-.22,.1,.72,.05,wood(0xf4ead6),.015);k.slab(x,.78,.63+i*-.22,[[-.05,-.07],[.05,-.07],[0,.05]],1,1,.05,wood(0xf4ead6),.004)}
  }
 },
 kitchen(k){
  const y=4.3,z=-2.6;
  k.at(0,y,z,{rx:pi/2},()=>{k.lathe(0,0,0,[[0,-.12],[1.1,-.12],[1.9,.06],[1.96,.12],[1.86,.1],[1.18,-.02],[0,-.02]],W,56);k.hoop(0,.115,0,1.9,.03,G,{lie:true,s:56});k.hoop(0,-.012,0,1.2,.018,G,{lie:true,s:48})});
  ring(16,(x,c,a,i)=>k.ball(x*1.55,y+c*1.55,z+.1,.09,.09,.03,cloth([0xff8fb0,0xffc45e,0x7fd0c4,0xc79bff][i%4]),9));
  // Fork and spoon, crossed.
  const S=[0xf3cf7a,'metal'];
  k.at(0,y,z+.22,{rz:.8},()=>{k.at(0,-2.35,0,()=>{k.tube([[0,0,0],[0,1.5,.04],[0,3.1,0]],.085,S,{steps:10,end:.07});k.ball(0,0,0,.14,.2,.06,S,12);k.box(0,3.05,0,.62,.3,.09,S,.04);for(let i=0;i<4;i++)k.box(-.255+i*.17,3.3,0,.1,.95,.08,S,.035)})});
  k.at(0,y,z+.3,{rz:-.8},()=>{k.at(0,-2.35,0,()=>{k.tube([[0,0,0],[0,1.5,.04],[0,3.2,0]],.085,S,{steps:10,end:.07});k.ball(0,0,0,.14,.2,.06,S,12);k.ball(0,3.72,0,.42,.62,.1,S,18);k.ball(0,3.72,.06,.32,.5,.07,GL,16)})});
  // A chef's hat on the plate.
  k.at(0,y-.55,z+.55,()=>{k.cyl(0,0,0,.62,.6,cloth(0xffffff),{s:32,top:.6});k.hoop(0,.1,0,.63,.03,cloth(0xff9440),{lie:true,s:32});ring(7,(x,c)=>k.ball(x*.42,.86,c*.42,.38,.36,.38,cloth(0xffffff),14));k.ball(0,1.02,0,.5,.4,.5,cloth(0xffffff),14)});
  k.halo(0,y,z,2.5,0xffb15a);
  for(const s of sides){
   // Candy canes and swirls.
   for(const [x,q,h] of [[2.3,-1.2,2.1],[4.7,-1.2,2.5]]){const pts=[[s*x,0,q],[s*x,h*.75,q],[s*(x+.02),h,q],[s*(x+.3),h+.22,q],[s*(x+.58),h,q],[s*(x+.58),h-.25,q]];k.tube(pts,.11,gloss(0xffffff),{steps:26,s:10});for(let i=0;i<9;i++)k.hoop(s*x,.12+i*h*.092,q,.106,.035,gloss(0xf0405a),{lie:true,s:12})}
   k.at(s*3.5,0,-1.1,()=>{k.cyl(0,0,0,.5,.34,cloth(0xffe1b8),{s:22,b:.06});k.cyl(0,.34,0,.52,.09,cloth(0xffffff),{s:22,b:.04});k.cyl(0,.43,0,.36,.3,cloth(0xffb9cf),{s:20,b:.05});ring(8,(x,c,a,i)=>k.ball(x*.42,.47,c*.42,.07,.07,.07,gloss(i%2?0xe8344a:0x5a6bd8),8));ring(6,(x,c)=>k.ball(x*.24,.76,c*.24,.09,.07,.09,cloth(0xffffff),8));k.ball(0,.86,0,.09,.09,.09,gloss(0xe8344a),10)})
  }
 },
 nest(k){
  const z=-2.75,wall=0xf4e3c8,panel=0x6fb7ab;
  // One room of a house, open to the front.
  k.box(0,0,z-.16,7.4,3.5,.24,panel,.02);k.box(0,0,z,7.4,1.05,.1,wood(0xf7efe0),.02);k.box(0,1.05,z+.03,7.5,.09,.16,wood(0xfffaf0),.02);for(let i=0;i<9;i++)k.box(-3.28+i*.82,.18,z+.05,.6,.7,.05,wood(0xefe3cd),.03);
  for(let i=0;i<13;i++)k.box(-3.55+i*.592,1.15,z-.035,.24,2.35,.01,shade(panel,.14),.001);
  k.slab(0,3.5,z-.28,[[-3.7,0],[3.7,0],[0,2.25]],1,1,.24,wall,.02);
  for(const s of sides){k.at(0,5.86,z+.1,{rz:-s*.546},()=>{k.box(s*2.2,-.16,0,4.5,.2,1.05,wood(0x9a5b3c),.04);for(let i=0;i<9;i++)k.ball(s*(.3+i*.5),-.0,.42,.27,.1,.2,cloth(i%2?0xd96b57:0xe88468),8)});k.box(s*3.62,0,z+.3,.2,3.6,.82,wood(0xfff4e0),.03)}
  // A round window with the moon in it.
  const y=4.0;k.at(0,y,z+.02,{rx:pi/2},()=>k.cyl(0,-.03,0,.92,.06,glow(0x3b4fa0),{s:44}));k.hoop(0,y,z+.1,.95,.1,wood(0xfffaf0),{s:44});k.box(0,y-.92,z+.07,.06,1.84,.06,wood(0xfffaf0),.01);k.box(0,y-.03,z+.07,1.84,.06,.06,wood(0xfffaf0),.01);k.ball(.36,y+.36,z+.05,.2,.2,.03,glow(0xfff3c8),16);k.halo(.36,y+.36,z+.2,.8,0xffeeb8);for(const [a,b] of [[-.4,.5],[-.55,.2],[-.25,-.35],[.5,-.3],[.2,-.6]])k.ball(a,y+b,z+.05,.025,.025,.02,glow(0xffffff),6);
  drape(k,-1.45,-.72,5.0,2.85,z+.24,0xffe1c4,.3);drape(k,1.45,.72,5.0,2.85,z+.24,0xffe1c4,.3);k.rod(-1.6,5.02,z+.24,1.6,5.02,z+.24,.035,G);
  // A heart of lights on the gable and a string of bulbs along the roof.
  for(const s of sides)for(let i=0;i<8;i++){const u=(i+.5)/8,x=s*u*3.75,h=5.62-u*2.28;k.ball(x,h,z+.72,.065,.08,.065,glow([0xffd166,0xff8fa3,0x8fe3d0,0xb9a2ff][i%4]),8);k.halo(x,h,z+.76,.34,[0xffd166,0xff8fa3,0x8fe3d0,0xb9a2ff][i%4])}
  k.slab(0,5.42,z+.72,'heart',.5,.5,.12,glow(0xff7f96),.03);
  for(const s of sides)for(const [x,h,w,t,c] of [[2.4,2.62,.74,.9,0xffd9a0],[1.72,2.2,.42,.5,0xbfe3f0],[3.1,2.0,.42,.42,0xf6c3c9]]){k.box(s*x,h-t/2,z+.0,w+.12,t+.12,.06,G,.015);k.flat(s*x,h+.06-.06,z+.066,w,t,c);k.poly([[s*x-w/2,h-t/2],[s*x+w/2,h-t/2],[s*x+w/2,h-t*.1],[s*x+w*.1,h+t*.12],[s*x-w*.2,h-t*.14],[s*x-w/2,h]],z+.07,0x7fb58a);k.dot(s*x+w*.2,h+t*.24,z+.07,t*.1,0xfff3c0)}
 },
 farm(k){
  // A hill with a small red barn, sheaves and fruit crates.
  for(const [x,z,w,h,d,c] of [[-3.6,-4.6,3.6,1.5,2,0x8bcf5e],[3.0,-4.7,4,1.75,2.2,0x79c155],[0,-5.4,4.4,1.3,2,0x9ad86b]])k.ball(x,-.35,z,w,h,d,cloth(c),24);
  k.at(2.35,1.0,-3.9,{ry:-.3,s:1.15},()=>{k.box(0,0,0,1.7,1.25,1.3,wood(0xd8483e),.02);k.slab(0,1.25,-.65,[[-.85,0],[-.62,.52],[0,.86],[.62,.52],[.85,0]],1,1,1.3,wood(0xd8483e),.01);for(const s of sides){k.at(s*.74,1.52,0,{rz:-s*1.15},()=>k.box(0,-.05,0,.68,.08,1.5,wood(0x6d4630),.02));k.at(s*.31,1.94,0,{rz:-s*.5},()=>k.box(0,-.05,0,.78,.08,1.5,wood(0x6d4630),.02))}k.box(0,0,.66,.7,.82,.04,wood(0xfff6e6),.01);k.box(0,.04,.68,.6,.74,.04,wood(0xb93a33),.01);for(const s of sides)k.at(0,.41,.71,{rz:s*.88},()=>k.box(0,-.44,0,.05,.88,.02,wood(0xfff6e6),.004));k.at(0,1.56,.66,{rx:pi/2},()=>k.cyl(0,0,0,.17,.04,wood(0xfff6e6),{s:18}))});
  const sheaf=(x,z,s=1)=>k.at(x,0,z,{s},()=>{for(let i=0;i<22;i++){const a=i*2.4,r=.2*Math.sqrt(i/22);k.rod(Math.sin(a)*r*.7,0,Math.cos(a)*r*.7,Math.sin(a)*r*2,1.05+.1*(i%3),Math.cos(a)*r*2,.012,cloth(0xe9c05a),{s:4});k.ball(Math.sin(a)*r*2.05,1.16+.1*(i%3),Math.cos(a)*r*2.05,.035,.1,.035,cloth(i%2?0xf6d36c:0xffe08a),6)}k.hoop(0,.5,0,.17,.035,cloth(0xd8483e),{lie:true,s:16})});
  const crate=(x,z,c,ry)=>k.at(x,0,z,{ry},()=>{for(let i=0;i<3;i++)for(const s of sides){k.box(0,.03+i*.13,s*.26,.72,.1,.03,wood(0xd9a566),.008);k.box(s*.35,.03+i*.13,0,.03,.1,.5,wood(0xcd9756),.008)}for(let i=0;i<14;i++)k.ball(-.26+(i%5)*.13,.4+.06*(i%3),-.17+(i%3)*.17,.085,.08,.085,gloss(c[i%c.length]),9)});
  for(const s of sides){sheaf(s*2.05,-1.4,1.25);sheaf(s*2.5,-1.05,.95);crate(s*2.35,.0,s<0?[0xe8344a,0xff6a4a]:[0xff9a2e,0xffc23c],s*.35);
   for(let i=0;i<6;i++){const x=s*(2.85+i*.42),q=.95-i*.12;k.box(x,0,q,.11,.66,.05,wood(0xfffaf0),.015);k.slab(x,.71,q-.02,[[-.055,-.06],[.055,-.06],[0,.05]],1,1,.05,wood(0xfffaf0),.004)}for(const h of [.18,.44])k.rod(s*2.75,h,.96,s*5.05,h,.34,.03,wood(0xfffaf0))}
 },
 pets(k){
  const z=-2.4,line=archLine(2.3,5.1,28);
  // A gate with the ears of a cat.
  sheet(k,line,z,.24,cloth(0xffb7d8),12);sheet(k,line.map(([x,y])=>[x*.88,y>0?y-.27:0]),z+.04,.07,glow(0xfff0c0),7);
  for(const s of sides)k.at(s*1.42,4.72,z,{rz:-s*.5},()=>{k.slab(0,0,-.16,[[-.58,0],[.58,0],[.3,.72],[0,1.05],[-.3,.72]],1,1,.32,cloth(0xffb7d8),.1);k.slab(0,.1,.14,[[-.32,0],[.32,0],[.15,.45],[0,.62],[-.15,.45]],1,1,.06,cloth(0xff7fb6),.02)});
  // A paw above, on a round sign.
  k.move(0,4.6,z+.3,{axis:'z',sway:.07,rate:1.3},()=>{k.at(0,0,0,{rx:pi/2},()=>k.cyl(0,-.1,0,.95,.16,cloth(0xffffff),{s:44,b:.05}));k.hoop(0,0,.1,.93,.06,G,{s:44});k.ball(0,-.2,.12,.38,.3,.1,cloth(0xff86b8),16);for(const [x,y,r] of [[-.5,.12,.5],[-.2,.42,.16],[.2,.42,-.16],[.5,.12,-.5]])k.at(x,y,.12,{rz:r},()=>k.ball(0,0,0,.14,.2,.08,cloth(0xff86b8),12))});
  along(line,22,(x,y,i)=>{if(y<3.9)k.ball(x*1.02,y,z+.24,.1,.1,.08,cloth([0xffffff,0xfff0a8,0xbfe6ff][i%3]),9)});
  for(const s of sides){
   for(const [x,y,q,r,c] of [[2.7,.32,-1.1,.52,0xffffff],[3.35,.25,-.95,.42,0xeaf4ff],[2.35,.2,-.75,.34,0xfff2fa],[4.6,.42,-1.4,.62,0xffffff],[5.2,.3,-1.1,.48,0xeaf4ff]])k.ball(s*x,y,q,r*1.2,r*.8,r,cloth(c),15);
   // An egg in a nest and a ball of wool.
   k.at(s*3.9,0,.35,()=>{ring(16,(x,c,a,i)=>k.at(x*.36,.09+.04*(i%2),c*.36,{ry:a+1.4,rz:.2*(i%3-1)},()=>k.rod(-.26,0,0,.26,.05,0,.035,wood(i%2?0xb98552:0xd8a86a),{s:5})));k.lathe(0,.05,0,[[0,0],[.22,.05],[.28,.25],[.2,.5],[.08,.62],[0,.64]],gloss(s<0?0xa8e0ff:0xffd98a),20);for(let i=0;i<7;i++){const a=i*2.4,h=.14+i*.06;k.ball(Math.sin(a)*.262*(1-Math.abs(h-.3)*.9),.05+h,Math.cos(a)*.262*(1-Math.abs(h-.3)*.9),.045,.045,.045,cloth(s<0?0xffffff:0xff9ac0),7)}})
  }
 },
 fish(k){
  const z=-2.2,rows=13;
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
