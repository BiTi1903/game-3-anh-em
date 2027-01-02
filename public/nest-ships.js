import {workshop} from './nest-supers.js';
// The ships of Tổ Ấm for the space around the islands. They fly further out than any
// car and keep the whales company. Forward is +z. The seats line up with rides in
// nest-play.js and passengers in nest-seats.js. Light behind an engine grows with
// `water`, wings beat with `stride` as slowly as their `pace` says.
export function ships(brushes){
 const {pi,tau,sides,shade,metal,glow,glass,cloth,gloss}=brushes,{carbon,ink,chrome,steel,gold,white,pearl,mix,hold,line,dome,inside,fire,badge}=workshop(brushes);
 const blend=(a,b,t)=>[16,8,0].reduce((n,i)=>n|Math.round(mix(a>>i&255,b>>i&255,t))<<i,0);
 const silk=c=>[c,'soft'],lit=c=>[c,'lumen'],range=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i/n)};
 // A skin around outlines along the length: how wide, how high, how deep. a = 0 is
 // the top, half a turn the keel.
 const hull=({w,t,b,waist=.45,round=.86,up=.9})=>(z,a,out=0)=>{
  const s=Math.sin(a),c=Math.cos(a),m=mix(b(z),t(z),waist);
  return [(w(z)+out)*Math.sign(s)*Math.abs(s)**round,c>0?m+(t(z)-m+out)*c**up:m-(m-b(z)+out)*Math.abs(c)**up,z]
 };
 const wrap=(k,R,[z0,z1],middle,span,nu,nv,c,ease=1,out=0)=>k.weave((u,v)=>R(mix(z0,z1,1-(1-v)**ease),middle+(u-.5)*span,out),nu,nv,c,true);
 const along=(k,R,[z0,z1],a,r,c,n=12,out=.005)=>k.tube(Array.from({length:n},(_,i)=>R(mix(z0,z1,i/(n-1)),typeof a==='function'?a(i/(n-1)):a,out)),r,c,{steps:n*3,s:6});
 // A tail of light as long as a comet's. It is there only while the ship flies.
 const comet=(k,x,y,z,r,len,[heart,veil])=>k.move(x,y,z,{water:1},()=>{
  k.at(0,0,0,{rx:-pi/2},()=>{k.lathe(0,0,0,[[0,0],[r*.8,.03],[r,len*.1],[r*.62,len*.38],[r*.24,len*.72],[0,len]],glass(veil),18);k.lathe(0,0,0,[[0,0],[r*.5,.03],[r*.56,len*.07],[r*.22,len*.3],[0,len*.58]],glow(heart),14)});
  range(5,i=>k.halo(0,0,-len*(.04+i*.16),r*(2.5-i*.34),veil));range(7,i=>k.halo(Math.sin(i*2.4)*r*1.1,Math.cos(i*3.1)*r*.9,-len*(.2+i*.11),.09,heart,true))
 });
 // An engine seen from behind: a lip, a fan and the fire inside. It looks along -z.
 const engine=(k,x,y,z,r,[shell,rim,light],turn=3)=>{
  k.at(x,y,z,{rx:-pi/2},()=>{k.lathe(0,0,0,[[r*.72,-r*1.5],[r*.98,-r*.9],[r*1.06,-r*.2],[r,0],[r*.86,.01],[r*.8,-r*.3],[0,-r*.34]],shell,28);k.hoop(0,0,0,r*.94,r*.055,rim,{lie:true,s:28});k.lathe(0,-r*.3,0,[[r*.6,0],[r*.42,r*.14],[0,r*.2]],glow(light),20)});
  k.move(x,y,z-r*.02,{axis:'z',engine:turn},()=>range(9,i=>k.at(0,0,0,{rz:i*tau/9},()=>k.face([[-.02*r,r*.2,-r*.1],[r*.1,r*.2,-r*.02],[r*.2,r*.8,-r*.02],[0,r*.82,-r*.12]],steel,true))))
 };
 const chair=(k,x,y,z,seat,trim,ry=0)=>k.at(x,y,z,{ry},()=>{
  k.pad(0,.01,0,.48,.17,.46,cloth(seat),.32,16);k.at(0,.12,-.22,{rx:-.18},()=>{k.pad(0,0,0,.48,.46,.13,cloth(seat),.4,16);k.pad(0,.4,0,.28,.16,.12,cloth(seat),.5,12);for(const e of sides)k.box(e*.16,.08,.066,.028,.3,.014,trim,.006);k.hoop(0,.3,-.01,.24,.016,trim,{arc:pi*.9,from:-pi*.45,s:16})});
  for(const e of sides)k.pad(e*.26,.13,.02,.07,.1,.36,trim,.5,10)
 });

 // A crescent that stands on its back, `open` upwards.
 const crescent=(k,x,y,z,r,d,c)=>{const n=18,out=Array.from({length:n+1},(_,i)=>{const a=-2.35+4.7*i/n;return [Math.sin(a)*r,-Math.cos(a)*r]}),cut=Array.from({length:n-1},(_,i)=>{const a=2.16-4.32*(i+1)/n;return [Math.sin(a)*r*.86,r*.3-Math.cos(a)*r*.86]});k.slab(x,y,z-d/2,[...out,...cut],1,1,d,c,d*.3)};

 // ---- Đĩa Bay Ánh Trăng: a moon flower under a bubble -----------------------------
 function saucer(k,p){
  const paint=pearl(p.a),pale=pearl(shade(p.a,.55)),trim=metal(p.w),belly=pearl(0xdfe5ff),aqua=glow(0x8df3ff),moon=glow(0xffeeb0),deep=[0x241a52,'cloth'];
  const roof=line([[.84,.93],[.98,.865],[1.2,.79],[1.38,.735],[1.47,.69]]),top=(r,a,out=0)=>[Math.sin(a)*r,roof(r)+out,Math.cos(a)*r];
  k.lathe(0,0,0,[[0,.27],[.34,.28],[.52,.3],[.6,.35],[.96,.4],[1.3,.51],[1.46,.595]],belly,64);
  k.lathe(0,0,0,[[1.45,.59],[1.53,.625],[1.55,.655],[1.53,.685],[1.46,.7]],trim,64);
  k.lathe(0,0,0,[[1.47,.69],[1.38,.735],[1.2,.79],[.98,.865],[.84,.93]],paint,64);
  // Twelve petals lie on the disc, a bead of light between each two.
  range(12,(i,u)=>{
   const a=(u+1/24)*tau,c=i%2?pale:pearl(shade(p.a,.28));
   k.weave((q,v)=>{const r=mix(.9,1.41,v),half=.215*Math.sin(Math.min(1,v*.86+.3)*pi)**.7*(1-v*.25);return top(r,a+(q-.5)*2*half,.012+.03*Math.sin(q*pi)*Math.sin(Math.min(1,v+.12)*pi))},8,9,c,true);
   k.tube([top(.92,a,.046),top(1.14,a,.05),top(1.37,a,.03)],.007,trim,{steps:10,s:5});
   const b=u*tau,[x,y,z]=top(1.33,b,.014);k.ball(x,y,z,.032,.022,.032,i%2?aqua:moon,10);k.ball(...top(1.2,b,.01),.016,.012,.016,white,7)
  });
  k.hoop(0,.94,0,.85,.034,trim,{lie:true,s:56});k.hoop(0,.9,0,.905,.016,aqua,{lie:true,s:56});
  // The ring of lamps turns all the time, faster with the engine.
  k.move(0,.505,0,{axis:'y',spin:.07,engine:.5},()=>range(16,(i,u)=>k.at(0,0,0,{ry:u*tau},()=>{
   k.at(0,0,1.27,{rx:-.42},()=>{k.ball(0,-.01,0,.07,.028,.05,i%2?aqua:moon,10);k.hoop(0,-.006,0,.066,.01,trim,{lie:true,s:12})});if(i%2)k.halo(0,-.05,1.3,.2,i%4===1?0x8df3ff:0xffdf8a)
  })));
  // Below: a lens of moonlight and three feet.
  k.lathe(0,0,0,[[0,.17],[.2,.185],[.34,.235],[.4,.3]],glow(0xbff6ff),30);k.hoop(0,.295,0,.42,.03,trim,{lie:true,s:36});k.hoop(0,.375,0,.8,.016,aqua,{lie:true,s:44});k.halo(0,.16,0,.75,0x8df3ff);
  range(3,(i,u)=>k.at(0,0,0,{ry:u*tau+pi/3},()=>{k.tube([[0,.38,.74],[0,.26,.95],[0,.06,1.06]],.045,trim,{steps:9,s:8,end:.03});k.lathe(0,0,1.07,[[0,0],[.15,0],[.17,.03],[.12,.06],[0,.075]],belly,20);k.hoop(0,.032,1.07,.165,.012,trim,{lie:true,s:20})}));
  // A beam of light comes down while it flies.
  k.move(0,.2,0,{water:1},()=>{k.lathe(0,0,0,[[1.05,-1.9],[.86,-1.3],[.36,-.02],[.3,0]],glass(0x9fefff),32);range(9,i=>k.halo(Math.sin(i*2.4)*.34*(1+i*.14),-.2-i*.19,Math.cos(i*2.4)*.34*(1+i*.14),.11,0xd8fbff,true));k.halo(0,-.5,0,.9,0x7fe6ff)});
  // The tub, the seats and the bubble.
  k.lathe(0,0,0,[[0,.44],[.74,.44],[.8,.56],[.83,.93]].reverse(),deep,48);
  inside(k,{seat:0x8d6bff,trim,dash:0x35266f,lit:0x9ff3ff});
  k.at(0,.97,0,()=>{
   k.lathe(0,0,0,[[.83,0],[.835,.12],[.77,.29],[.61,.44],[.4,.53],[.19,.57],[0,.58]],glass(0x7da7ff),48);
   range(6,(i,u)=>{const a=(u+1/12)*tau,X=([r,y])=>[Math.sin(a)*r,y,Math.cos(a)*r];k.tube([[.84,0],[.84,.12],[.775,.29],[.615,.445],[.4,.535],[.17,.58]].map(X),.014,trim,{steps:18,s:6})});
   k.hoop(0,.575,0,.17,.02,trim,{lie:true,s:24});k.ball(0,.575,0,.09,.05,.09,trim,14);
   k.move(0,.78,0,{axis:'y',spin:.1},()=>{crescent(k,0,0,0,.17,.06,moon);k.halo(0,0,0,.34,0xffe9a8);k.halo(.05,.02,.04,.14,0xffffff,true)})
  });
  // Eyes in front, two crescent fins behind.
  for(const s of sides){
   k.tube(Array.from({length:7},(_,i)=>{const a=s*(.2+i*.07);return [Math.sin(a)*1.54,.655+.018*Math.sin(i/6*pi),Math.cos(a)*1.54]}),.042,white,{steps:14,s:9});for(const a of [.2,.62])k.ball(s*Math.sin(a)*1.54,.655,Math.cos(a)*1.54,.042,.042,.042,white,10);k.halo(s*.62,.655,1.5,.3,0xe8fbff);
   // Each fin is a blade that bends outwards like the horn of a moon.
   k.at(s*.8,.76,-.86,{ry:s*.5},()=>{const f=(u,v,e)=>{const c=.3*(1-v)**.75+.015,bend=.34*v*v;return [s*(.1*v+bend)+e*.04*(1-v)*Math.sin(u*pi),.66*v,.16-.62*v**1.5+(.5-u)*2*c]};for(const e of [1,-1])k.weave((u,v)=>f(u,v,e),8,10,e>0?paint:pale,e*s>0?s>0:s<0);for(const u of [0,1])k.tube(Array.from({length:8},(_,i)=>f(u,i/7,0)),.018,trim,{steps:18,s:6,end:.01});k.ball(...f(.5,1,0),.038,.038,.038,aqua,10);k.halo(...f(.5,1,0),.2,0x8df3ff)})
  }
  k.at(0,.755,1.36,{rx:-1.2},()=>badge(k,.8))
 }

 // ---- Xe Du Hành Sao Băng: a shuttle with a comet on each wing -------------------
 function shuttle(k,p){
  const paint=pearl(p.a),shell=pearl(0xf3f6ff),dark=pearl(0x243058),trim=metal(p.w),neon=glow(0x9ff6ff),ember=glow(0xffb347);
  const R=hull({w:line([[-2.0,.5],[-1.3,.7],[-.3,.78],[.7,.72],[1.5,.5],[2.05,.24],[2.28,.05]]),t:line([[-2.0,.9],[-1.3,.94],[-.3,.82],[.7,.74],[1.5,.62],[2.05,.5],[2.28,.43]]),b:line([[-2.0,.4],[-1.3,.26],[-.3,.19],[.7,.2],[1.5,.27],[2.05,.34],[2.28,.41]])}),L=[-2.0,2.28];
  wrap(k,R,L,0,tau*.5,28,36,shell,1.3);wrap(k,R,L,pi,tau*.5,26,32,dark,1.3);
  // A long flame of colour runs from the nose over both shoulders.
  for(const s of sides){
   k.weave((u,v)=>{const z=mix(-1.96,2.2,v),a=mix(.1+.34*(1-v)**1.4,.17+.95*(1-v)**.8,u);return R(z,s*a*1.05,.008)},8,34,paint,s>0);
   along(k,R,[-1.98,2.2],u=>s*(pi/2+.02-.1*u),.018,neon,14);along(k,R,[-1.9,2.1],u=>s*(.18+1.02*(1-u)**.8),.012,trim,14,.012);
   // Nose lamps and a row of portholes.
   k.tube([R(1.9,s*.95,.012),R(1.72,s*1.22,.012),R(1.42,s*1.36,.012)],.03,white,{steps:12,s:8});{const [x,y,z]=R(1.8,s*1.2,.05);k.halo(x,y,z,.3,0xe4fbff)}
   range(4,i=>{const [x,y,z]=R(-.62-i*.3,s*1.28,.01);k.at(x,y,z,{ry:s*(pi/2-.05)},()=>{k.dot(0,0,.012,.068,glow(0xffe2a0),16);k.hoop(0,0,.01,.075,.014,trim,{s:18})})})
  }
  // The canopy sweeps from the nose far back over the cabin.
  const foot=line([[-1.15,.9],[-.3,.8],[.7,.72],[1.34,.64]]),D=dome({foot,top:line([[-1.15,.91],[-.7,1.16],[-.2,1.25],[.25,1.19],[.8,.93],[1.34,.64]]),half:line([[-1.15,.3],[-.5,.58],[0,.63],[.7,.54],[1.34,.22]]),front:1.3,back:-1.12,bow:.05});
  k.weave((u,v)=>D(u*2-1,mix(-1.12,1.3,v)),26,20,glass(0x2c62b8),true);
  for(const s of sides)k.tube(Array.from({length:12},(_,i)=>D(s,mix(-1.12,1.3,i/11),.006)),.024,trim,{steps:30,s:7});
  for(const z of [-.5,.52])k.tube(Array.from({length:11},(_,i)=>D(i/5-1,z,.004)),.02,shell,{steps:22,s:7});
  k.weave((u,v)=>{const z=mix(-1.0,1.2,v),[x]=D(1,z);return [(u*2-1)*(x-.03),foot(z)-.02,z]},10,14,cloth(0x1c2547),true);
  inside(k,{seat:0xff7a3d,trim,dash:0x26315f,lit:0x7df3ff});
  // Wings: thick at the root, swept back, a comet engine at each tip.
  const wing=(s,u,v,face)=>{const a=mix(.5,-.72,v**.85),b=mix(-1.5,-1.42,v),z=mix(a,b,u),x=mix(.62,1.42,v),h=.085*(1-.45*v)*Math.sin(pi*u**.62)**.8;return [s*x,.44+.05*v+face*h,z]};
  for(const s of sides){
   k.weave((u,v)=>wing(s,u,v,1),14,10,shell,s>0);k.weave((u,v)=>wing(s,u,v,-1),14,10,dark,s<0);
   k.weave((u,v)=>{const q=wing(s,mix(.03,.34,u),v,1);q[1]+=.006;return q},6,10,paint,s>0);
   k.tube(Array.from({length:8},(_,i)=>wing(s,0,i/7,0)),.02,trim,{steps:20,s:7});
   // The pod.
   k.at(s*1.5,.5,-1.0,()=>{
    k.at(0,0,0,{rx:pi/2},()=>{k.lathe(0,0,0,[[.2,-.72],[.235,-.5],[.25,-.1],[.235,.32],[.17,.62],[.07,.8],[0,.84]],paint,32);k.lathe(0,0,0,[[.252,-.14],[.262,-.1],[.262,.02],[.25,.06]],trim,32);k.lathe(0,0,0,[[.1,.755],[.075,.83],[0,.875]],trim,20)});
    range(3,i=>k.at(0,0,.18+i*.15,{rx:pi/2},()=>k.hoop(0,0,0,.243-i*.018,.008,neon,{lie:true,s:28})));
    engine(k,0,0,-.72,.2,[dark,trim,0xfff0c0],s*4);comet(k,0,0,-.78,.17,2.1,[0xffffff,0x5fd8ff]);k.halo(0,0,-.8,.34,0x7fe6ff)
   });
   // Tail fins lean outwards.
   k.at(s*.4,.84,-1.5,{rz:-s*.42},()=>{
    const f=(u,v,e)=>{const z=mix(mix(.46,-.2,v),mix(-.36,-.52,v),u);return [e*.045*(1-.6*v)*Math.sin(u*pi)**.7,v*.66,z]};
    k.weave((u,v)=>f(u,v,1),8,6,paint,true);k.weave((u,v)=>f(u,v,-1),8,6,paint,false);k.tube([[0,0,.46],[0,.34,.14],[0,.66,-.2],[0,.67,-.52]],.018,trim,{steps:16,s:6});k.ball(0,.68,-.5,.035,.035,.035,ember,9);k.halo(0,.69,-.52,.16,0xffc163)});
   // Skids.
   k.tube([[s*.48,.06,.95],[s*.5,.035,.5],[s*.5,.035,-1.0],[s*.48,.07,-1.35]],.035,trim,{steps:18,s:8});for(const [z,y] of [[.95,.06],[-1.35,.07]])k.ball(s*.48,y,z,.04,.04,.04,trim,9);for(const z of [.45,-.85])k.rod(s*.5,.04,z,s*.42,.24,z-.06,.026,steel)
  }
  engine(k,0,.64,-2.0,.25,[shell,trim,0xffd890],5);for(const s of sides)engine(k,s*.3,.56,-1.97,.11,[dark,trim,0xbff6ff],-6);comet(k,0,.64,-2.06,.2,1.5,[0xfff6d8,0xffa04a]);
  for(const s of sides)k.box(s*.34,.13,-.2,.03,.02,1.5,neon,.008);range(3,i=>k.halo(0,.12,-.95+i*.9,.55,0x5fd8ff));
  k.at(0,.545,1.98,{rx:-1.0},()=>badge(k,.75))
 }

 // ---- Phi Thuyền Cá Đuối: glass over the back of a ray, wings that beat ------------
 function manta(k,p){
  const paint=pearl(p.a),light=pearl(shade(p.a,.34)),belly=pearl(0xeef4ff),trim=metal(p.w),neon=glow(0x7dfff0),violet=glow(0xb98bff);
  const R=hull({w:line([[-1.55,.05],[-1.1,.36],[-.4,.74],[.4,.84],[1.05,.72],[1.45,.52],[1.6,.34]]),t:line([[-1.55,.5],[-1.0,.72],[-.2,.84],[.6,.76],[1.15,.62],[1.6,.47]]),b:line([[-1.55,.42],[-1.0,.27],[-.2,.19],[.6,.2],[1.15,.28],[1.6,.38]])}),L=[-1.55,1.6];
  wrap(k,R,L,0,tau*.54,30,34,paint);wrap(k,R,L,pi,tau*.46,26,30,belly);
  for(const s of sides){along(k,R,[-1.5,1.55],s*tau*.27,.016,neon,13);along(k,R,[-1.35,1.4],s*tau*.13,.012,trim,12)}
  // The mouth: a wide smile of light between two curled lobes.
  k.weave((u,v)=>{const a=(u-.5)*pi*.92;return [.34*Math.sin(a),mix(.385,.465,v),1.58+.05*Math.cos(a)]},14,4,ink);k.tube(Array.from({length:9},(_,i)=>{const a=(i/8-.5)*pi*.9;return [.34*Math.sin(a),.425+.03*Math.abs(Math.sin(a)),1.625+.03*Math.cos(a)]}),.016,neon,{steps:18,s:6});
  for(const s of sides){
   const lobe=(u,v)=>{const a=v*1.5,x=.44+.2*Math.sin(v*2.3),z=1.38+.66*Math.sin(Math.min(1.45,a)),w=.15*(1-v*.5);return [s*(x+Math.cos(u*tau)*w*.5-.16*v*v),.45+Math.sin(u*tau)*w-.05*v,z]};
   k.weave(lobe,14,14,paint,s<0);{const [x,y,z]=[s*(.44+.2*Math.sin(2.3)-.16),.4,2.04];k.ball(x,y,z,.034,.075,.03,light,10)}
   k.tube([[s*.52,.57,1.42],[s*.62,.55,1.72],[s*.6,.47,1.98]],.012,neon,{steps:12,s:5});
   // Eyes that look ahead.
   k.ball(s*.69,.53,1.02,.066,.066,.1,ink,18);k.tube(Array.from({length:9},(_,i)=>{const a=i/8*tau;return [s*(.715+.012*Math.cos(a)),.53+.062*Math.cos(a),1.02+.095*Math.sin(a)]}),.009,trim,{steps:20,s:5});k.ball(s*.735,.545,1.05,.026,.032,.052,glow(0xbafff6),12);k.halo(s*.82,.55,1.1,.2,0x7dfff0);
   // Gills of light under the breast.
   range(5,i=>k.tube([[s*.2,.2+.004*i,.72-i*.16],[s*.36,.205,.76-i*.16],[s*.5,.25,.74-i*.16]],.014,i%2?violet:neon,{steps:8,s:5}));
   // The wings. A beat takes as long as it does for the living ones.
   const X=.6,Y=.47,front=line([[0,1.12],[.3,.86],[.62,.28],[.86,-.34],[1,-.82]]),back=line([[0,-1.02],[.3,-.92],[.62,-.9],[.86,-.94],[1,-.9]]),lift=v=>.06*v+.2*v*v;
   const wing=(u,v,e)=>{const th=.14*(1-v)**1.15*Math.sin(pi*u**.7)**.8+.004;return [s*1.5*v,lift(v)+e*th-.05*Math.sin(u*pi)*v,mix(front(v),back(v),u)]};
   k.move(s*X,Y,0,{axis:'z',stride:s*.62,pace:.34,sway:s*.05,rate:1.1},()=>{
    k.weave((u,v)=>wing(u,v,1),20,20,paint,s>0);k.weave((u,v)=>wing(u,v,-1),20,20,belly,s<0);
    k.weave((u,v)=>{const q=wing(mix(.05,.3+.1*Math.sin(v*pi),u),mix(.04,.97,v),1);q[1]+=.006;return q},7,18,light,s>0);
    k.tube(Array.from({length:12},(_,i)=>wing(0,i/11,0)),.02,neon,{steps:34,s:7,end:.008});k.tube(Array.from({length:10},(_,i)=>wing(1,i/9,0)),.01,trim,{steps:26,s:5});
    // Veins and the spots that only show in the dark.
    for(const u of [.42,.6,.78])k.tube(Array.from({length:8},(_,i)=>{const q=wing(u+.05*Math.sin(i),.03+i*.125*(1.1-u*.35),1);q[1]+=.008;return q}),.009,u===.6?violet:neon,{steps:20,s:5,end:.003});
    range(26,i=>{const v=.08+.86*((i*.618)%1),u=.1+.8*((i*.381+.2)%1),[x,y,z]=wing(u,v,1),r=.011+.014*((i*.7)%1)*(1-v*.5);k.ball(x,y+.008,z,r,r*.5,r,i%3?neon:violet,7)});
    {const [x,y,z]=wing(.5,1,0);k.ball(x,y,z,.03,.03,.05,white,9);k.halo(x,y,z,.24,0x7dfff0)}
   });
   engine(k,s*.3,.44,-1.2,.14,[light,trim,0xbafff6],s*5);comet(k,s*.3,.44,-1.24,.12,1.5,[0xf0fffc,0x54e8dc])
  }
  // The tail swings, with beads of light and a star at its end.
  k.move(0,.46,-1.48,{axis:'y',sway:.17,rate:1.3},()=>{const q=i=>[0,.02+.1*(i/8)**2,-.13*i];k.tube(Array.from({length:9},(_,i)=>q(i)),.06,paint,{steps:26,s:9,end:.014});range(7,i=>{const [x,y,z]=q(i+1);k.ball(x,y,z,.06-.006*i,.06-.006*i,.018,i%2?violet:neon,10)});k.slab(0,.125,-1.07,'star',.2,.2,.04,trim,.012);k.halo(0,.125,-1.06,.3,0xbafff6);k.halo(0,.125,-1.06,.15,0xffffff,true)});
  // The bubble over the seats.
  const foot=line([[-1.0,.77],[-.2,.79],[.6,.7],[1.0,.62]]),D=dome({foot,top:line([[-1.0,.78],[-.6,1.06],[-.15,1.2],[.2,1.17],[.65,.94],[1.0,.62]]),half:line([[-1.0,.26],[-.45,.54],[0,.62],[.55,.54],[1.0,.24]]),front:.98,back:-.98,bow:.05});
  k.weave((u,v)=>D(u*2-1,mix(-.98,.98,v)),26,18,glass(0x22a0a8),true);
  for(const s of sides)k.tube(Array.from({length:12},(_,i)=>D(s,mix(-.98,.98,i/11),.006)),.024,trim,{steps:28,s:7});k.tube(Array.from({length:9},(_,i)=>D(0,mix(-.98,.98,i/8),.004)),.02,trim,{steps:20,s:7});
  k.weave((u,v)=>{const z=mix(-.9,.9,v),[x]=D(1,z);return [(u*2-1)*(x-.03),foot(z)-.02,z]},10,12,cloth(0x10324a),true);inside(k,{seat:0x25c0b8,trim,dash:0x123f58,lit:0x9ffff2});
  // Three rounded feet and a cushion of light.
  for(const [x,z] of [[0,.95],[-.42,-.62],[.42,-.62]]){k.rod(x,.06,z,x,.28,z,.035,steel);k.lathe(x,0,z,[[0,0],[.12,0],[.14,.03],[.09,.06],[0,.07]],trim,18)}
  k.halo(0,.1,.3,.8,0x54e8dc);k.halo(0,.1,-.6,.6,0x54e8dc);k.at(0,.66,1.2,{rx:-1.15},()=>badge(k,.75))
 }

 // ---- Thuyền Buồm Ngân Hà: a wooden ship whose sails are a piece of night ------------
 function galleon(k,p){
  const wood=pearl(p.a),low=pearl(shade(p.a,-.28)),board=[0xb9824f,'wood'],plank=[0x94603a,'wood'],trim=metal(p.w),star=glow(0xfff2c0),blue=glow(0x9fe8ff),seat=0x8a4bd6;
  const half=line([[-2.25,.52],[-1.6,.74],[-.5,.86],[.6,.8],[1.4,.54],[2.0,.2],[2.3,.03]]),rail=line([[-2.25,1.42],[-1.5,1.24],[-.8,1.0],[.2,.9],[1.2,1.0],[2.0,1.3],[2.3,1.5]]),keel=line([[-2.25,.66],[-1.6,.4],[-.5,.24],[.6,.24],[1.5,.44],[2.3,1.12]]);
  const side=(z,v,s,out=0)=>{const q=Math.sin(Math.min(1,v)*pi/2)**.62,lean=.06*Math.max(0,v-.7)/.3;return [s*((half(z)+out)*q+lean*hold(half(z)*3)),mix(keel(z),rail(z),v**1.15),z]},N=[-2.25,2.3];
  for(const s of sides){
   k.weave((u,v)=>side(mix(...N,u),v*.5,s),36,9,low,s>0);k.weave((u,v)=>side(mix(...N,u),.5+v*.5,s),36,9,wood,s>0);
   k.weave((u,v)=>{const q=side(mix(...N,u),.42+v*.58,s);q[0]-=s*Math.min(.05,Math.abs(q[0]));return q},30,6,plank,s<0);
   for(const [v,r,c] of [[.5,.026,trim],[.66,.01,plank],[.8,.018,trim],[1,.042,trim]])k.tube(Array.from({length:15},(_,i)=>side(mix(...N,i/14),v,s,.004)),r,c,{steps:44,s:7});
   // Stars set into the side, and round windows that are lit.
   range(7,i=>{const z=-1.35+i*.4,[x,y]=side(z,.9,s,.012);k.at(x,y,z,{ry:s*pi/2},()=>k.slab(0,0,-.01,'star',.1,.1,.03,star,.008))});
   range(4,i=>{const z=-1.0+i*.55,[x,y]=side(z,.73,s,.01);k.at(x,y,z,{ry:s*pi/2},()=>{k.dot(0,0,.012,.062,glow(0xffd98a),16);k.hoop(0,0,.01,.07,.014,trim,{s:18})});if(i%2)k.halo(x+s*.05,y,z,.2,0xffc96b)});
   // Wings in place of oars: three feathers of light that row through the sky.
   k.move(s*.84,.72,-.2,{axis:'z',stride:s*.7,pace:.42,sway:s*.07,rate:1},()=>range(3,i=>{
    const len=1.0-.2*i,a=-.1-.42*i,tip=[Math.cos(a)*len,.3-.16*i,Math.sin(a)*len-.1*i],f=(u,v,e)=>{const c=Math.sin(Math.min(1,v*.9+.1)*pi)**.6*(.24-.03*i);return [s*(tip[0]*v),tip[1]*v+.1*Math.sin(v*pi)+e*.012*Math.sin(u*pi),tip[2]*v+(.5-u)*2*c]};
    k.weave((u,v)=>f(u,v,1),6,10,silk(i%2?0xc9a6ff:0x9fd8ff),s>0);k.weave((u,v)=>f(u,v,-1),6,10,silk(i%2?0xc9a6ff:0x9fd8ff),s<0);k.tube(Array.from({length:7},(_,j)=>f(.5,j/6,1.6)),.017,trim,{steps:14,s:6,end:.006});k.ball(...f(.5,1,0),.026,.026,.026,star,8)
   }));
   // Crystal engines under the stern.
   k.at(s*.3,.72,-2.2,()=>{engine(k,0,0,-.06,.13,[trim,trim,0xd8c0ff],s*4);comet(k,0,0,-.1,.12,1.5,[0xffffff,0xb98bff])})
  }
  // The stem closes the bow.
  k.tube([[0,1.06,2.27],[0,1.26,2.34],[0,1.52,2.34]],.06,trim,{steps:10,s:9});k.ball(0,1.53,2.34,.06,.06,.06,trim,10);
  // Keel, deck, the step up to the helm and the stern with its lit windows.
  k.tube(Array.from({length:13},(_,i)=>[0,keel(mix(...N,i/12))-.01,mix(...N,i/12)]),.05,trim,{steps:40,s:8});
  const floor=(a,b,y,c)=>k.weave((u,v)=>{const z=mix(a,b,v);return [(u*2-1)*Math.max(.02,half(z)-.05),y,z]},8,16,c,true);floor(-.78,1.75,.66,board);floor(-2.2,-.78,.86,board);k.box(0,.64,-.78,1.5,.24,.04,plank,.01);
  range(8,i=>{const z=-.6+i*.3,w=half(z)-.07;k.box(0,.655,z,w*2,.012,.014,plank,.002)});
  k.weave((u,v)=>{const x=(u*2-1),q=Math.sin(Math.min(1,v)*pi/2)**.62;return [x*(half(-2.25)*q+.05*v),mix(keel(-2.25),rail(-2.25)+.12*(1-x*x),v),-2.25-.05*Math.sin(v*pi)*(1-x*x)]},14,10,wood,true);
  for(const x of [-.27,0,.27])k.at(x,1.0,-2.31,{ry:pi},()=>{k.slab(0,.06,0,'arch',.19,.3,.02,glow(0xffd98a),.004);k.hoop(0,.06,.02,.1,.012,trim,{arc:pi,from:-pi/2,s:14});k.box(0,-.1,.01,.22,.02,.03,trim,.006)});k.halo(0,1.05,-2.4,.42,0xffc96b);
  k.tube([[-.56,1.43,-2.24],[-.28,1.55,-2.27],[0,1.6,-2.28],[.28,1.55,-2.27],[.56,1.43,-2.24]],.045,trim,{steps:18,s:8});
  const lantern=(x,y,z,r)=>{k.lathe(x,y,z,[[0,0],[r*.7,.02],[r*.8,.05],[r*.5,.06]],trim,12);k.ball(x,y+.05+r*1.1,z,r,r*1.1,r,glow(0xffe2a0),14);k.lathe(x,y+.05+r*2,z,[[r*.95,0],[r*.5,r*.5],[0,r]],trim,12);k.halo(x,y+.05+r*1.1,z,r*3.6,0xffd27a)};
  k.rod(0,1.56,-2.26,0,1.78,-2.3,.022,trim);lantern(0,1.76,-2.31,.1);
  // Helm: a throne, a wheel with eight spokes. Benches for two in front of the mast.
  chair(k,0,.9,-1.42,seat,trim);k.rod(0,.86,-.94,0,1.16,-.94,.045,plank);k.at(0,1.24,-.98,{rx:-.2},()=>{k.hoop(0,0,0,.17,.018,trim,{s:26});range(8,(i,u)=>k.at(0,0,0,{rz:u*tau},()=>{k.rod(0,.03,0,0,.24,0,.012,board,{s:6});k.ball(0,.245,0,.018,.022,.018,trim,7)}));k.ball(0,0,0,.04,.04,.03,trim,12)});
  for(const s of sides)chair(k,s*.34,.69,.02,0x5a6fe0,trim);
  // The bow: a crescent that holds a star.
  k.tube([[0,1.42,2.2],[0,1.62,2.5],[0,1.78,2.82]],.05,trim,{steps:12,s:8,end:.022});
  k.at(0,1.5,2.42,{ry:pi/2},()=>{k.slab(0,-.02,-.035,'moon',.5,.5,.07,trim,.02)});k.move(0,1.52,2.42,{axis:'y',spin:.12},()=>{k.slab(0,0,-.02,'star',.19,.19,.04,star,.012);k.halo(0,0,0,.4,0xfff0b8);k.halo(0,0,0,.16,0xffffff,true)});
  // Masts, yards and sails.
  k.rod(0,.66,.62,0,3.62,.56,.055,board,{top:.03,s:12});for(const y of [1.0,2.0,3.0])k.hoop(0,y,.6,.055,.014,trim,{lie:true,s:14});
  for(const [y,w] of [[1.52,1.06],[2.62,.84],[3.34,.52]]){k.rod(-w,y,.63,w,y,.63,.026,trim,{s:9});for(const s of sides)k.ball(s*w,y,.63,.04,.04,.04,trim,9)}
  // u runs across, v upwards: a gradient from dusk to night, with a constellation on it.
  const cloths=[0xffc4a8,0xff9fd6,0xc487ff,0x8a70f4,0x4d56cf],sail=(f,n,cut=[0,1])=>range(n,i=>{const q=i/(n-1)*3.999,c=lit(blend(cloths[Math.floor(q)],cloths[Math.floor(q)+1],q%1));for(const b of [false,true])k.weave((u,v)=>f(u,mix(mix(...cut,i/n),mix(...cut,(i+1)/n),v)),14,2,c,b)});
  const sky=(f,dots,links,r=.022)=>{const P=dots.map(([u,v])=>{const q=f(u,v);q[2]+=.012;return q});for(const q of P){k.ball(...q,r,r,r*.5,star,8);k.halo(q[0],q[1],q[2]+.03,r*4.5,0xfff0c0,true)}for(const [a,b] of links)k.tube([P[a],P[a].map((n,i)=>(n+P[b][i])/2+(i===2?.006:0)),P[b]],.006,blue,{steps:6,s:4})};
  const big=(u,v)=>{const w=mix(1.0,.78,v),x=u*2-1;return [x*w*(1-.05*Math.sin(v*pi)),1.55+1.04*v+(v<.02?.05*Math.cos(x*pi/2):0),.67+.44*Math.sin(v*pi*.92+.12)*(1-x*x*.72)]},small=(u,v)=>{const w=mix(.78,.48,v),x=u*2-1;return [x*w,2.66+.65*v,.66+.28*Math.sin(v*pi*.92+.12)*(1-x*x*.72)]};
  sail(big,14);sail(small,9);sky(big,[[.2,.3],[.34,.52],[.5,.44],[.62,.66],[.8,.58],[.72,.3],[.46,.78]],[[0,1],[1,2],[2,3],[3,4],[2,5],[1,6]]);sky(small,[[.3,.3],[.5,.68],[.7,.36]],[[0,1],[1,2],[2,0]],.018);
  for(const f of [big,small])for(const e of [0,1])k.tube(Array.from({length:7},(_,i)=>f(e,i/6)),.012,trim,{steps:14,s:5});
  // A jib to the bow and a small sail over the helm.
  const jib=(u,v)=>{const a=[0,1.72,2.66],b=[0,3.25,.66],c=[0,1.3,1.0],q=[0,1,2].map(i=>mix(mix(a[i],b[i],v),mix(c[i],b[i],v),u));q[0]=.2*Math.sin(u*pi)*Math.sin(Math.min(1,v+.15)*pi);return q};sail(jib,12,[0,.97]);k.tube([[0,1.78,2.8],[0,2.5,1.72],[0,3.3,.58]],.01,trim,{steps:10,s:5});
  k.rod(0,.86,-1.86,0,2.5,-1.92,.036,board,{top:.02,s:10});const aft=(u,v)=>{const a=[0,1.72,-1.9],b=[0,2.44,-1.92],c=[0,1.62,-2.72],q=[0,1,2].map(i=>mix(mix(a[i],b[i],v),mix(c[i],mix(c[i],b[i],.9),v),u));q[0]=.12*Math.sin(u*pi);return q};sail(aft,7);k.rod(0,1.7,-1.9,0,1.62,-2.76,.018,trim);
  for(const [y,z,l] of [[3.62,.56,.62],[2.5,-1.92,.4]])k.move(0,y,z,{axis:'y',sway:.32,rate:2.1,phase:y},()=>{for(const b of [false,true])k.weave((u,v)=>[.05*Math.sin(u*7)*u,(v-.5)*.17*(1-u*.72)+.03*Math.sin(u*5),-.02-l*u],10,3,silk(0xff7ac0),b);k.ball(0,.06,0,.035,.035,.035,star,9)});
  for(const s of sides)for(const [a,b] of [[[s*.84,.94,.3],[s*.04,3.3,.58]],[[s*.8,.96,-.2],[s*.04,2.6,.58]],[[s*.7,1.24,-1.5],[s*.03,2.4,-1.9]]])k.rod(...a,...b,.007,board,{s:5});
  // It rests on a bank of star dust.
  range(40,i=>{const a=i*2.4,r=Math.sqrt((i+1)/40),x=Math.sin(a)*r*.7,z=Math.cos(a)*r*1.72-.05,q=.25-.08*r+.05*((i*.618)%1);k.ball(x,.17+.05*((i*.38)%1)-.05*r,z,q*1.1,q*.62,q*1.1,[[0xf3e9ff,0xdcd0ff,0xffdff0,0xd4ecff][i%4],'soft'],12)});k.halo(0,.2,0,1.1,0xb9a0ff);range(9,i=>k.halo(Math.sin(i*2.1)*.9,.15+.12*(i%3),Math.cos(i*1.7)*1.6,.12,0xffffff,true))
 }

 // ---- Du Thuyền Thiên Hà: a white yacht that carries a galaxy of its own -------------
 function yacht(k,p){
  const shell=pearl(0xfbfaff),paint=pearl(p.a),trim=metal(p.w),dark=[0x1b2c66,'gem'],neon=glow(0x86ecff),violet=glow(0xc79bff),teak=[0xc48d58,'wood'],warm=glow(0xffe0a4),sofa=0xf3e9ff;
  const half=line([[-2.9,1.0],[-2.0,1.1],[-.6,1.14],[.9,1.0],[2.1,.58],[2.85,.18],[3.15,.02]]),rail=line([[-2.9,.86],[-1.2,.9],[.8,1.02],[2.3,1.2],[3.15,1.34]]),keel=line([[-2.9,.36],[-1.6,.2],[.5,.18],[1.9,.44],[3.15,1.1]]),N=[-2.9,3.15];
  const side=(z,v,s,out=0)=>{const q=Math.sin(Math.min(1,v)*pi/2)**.5;return [s*(half(z)+out)*q*(1-.1*Math.max(0,v-.72)/.28),mix(keel(z),rail(z),v**1.1),z]};
  for(const s of sides){
   k.weave((u,v)=>side(mix(...N,u),v*.46,s),40,9,paint,s>0);k.weave((u,v)=>side(mix(...N,u),.46+v*.54,s),40,10,shell,s>0);
   k.tube(Array.from({length:16},(_,i)=>side(mix(...N,i/15),.46,s,.006)),.03,trim,{steps:48,s:7});k.tube(Array.from({length:16},(_,i)=>side(mix(...N,i/15),.38,s,.008)),.014,neon,{steps:48,s:6});
   // A band of dark glass with lit rooms behind it.
   k.weave((u,v)=>side(mix(-1.9,1.9,u),.62+.22*v*Math.sin(Math.min(1,u*1.06)*pi)**.5,s,.01),30,4,[0x131c3c,'gloss'],s>0);range(7,i=>{const z=-1.5+i*.45,[x,y]=side(z,.72,s,.024);k.at(x,y,z,{ry:s*pi/2},()=>k.slab(0,0,0,[[-.5,-.5],[.36,-.5],[.5,.5],[-.36,.5]],.24,.07,.012,warm,.003))});
   k.tube(Array.from({length:16},(_,i)=>side(mix(...N,i/15),1,s)),.036,shell,{steps:48,s:8});
   // The rail of the deck.
   const line2=Array.from({length:12},(_,i)=>{const z=mix(-2.6,2.7,i/11),[x,y]=side(z,1,s);return [x-s*.05,y+.2,z]});k.tube(line2,.014,trim,{steps:36,s:6});for(const [x,y,z] of line2)k.rod(x,y-.2,z,x,y,z,.009,trim,{s:5});
   // Great ring engines at the stern, and smaller ones that hold the bow.
   k.at(s*1.22,.56,-2.35,()=>{
    k.at(0,0,0,{rx:-pi/2},()=>{k.lathe(0,0,0,[[.36,-.42],[.45,-.3],[.49,0],[.45,.3],[.4,.36],[.35,.24],[.31,0],[.33,-.3],[.36,-.42]],shell,40);k.hoop(0,.34,0,.405,.024,trim,{lie:true,s:40});k.hoop(0,-.39,0,.38,.024,trim,{lie:true,s:40});k.hoop(0,0,0,.492,.014,neon,{lie:true,s:40})});
    k.move(0,0,0,{axis:'z',spin:s*.1,engine:s*3},()=>{range(10,(i,u)=>k.at(0,0,0,{rz:u*tau},()=>k.face([[-.03,.07,.05],[.05,.07,-.05],[.1,.31,-.03],[0,.31,.06]],trim,true)));k.ball(0,0,0,.085,.085,.14,violet,14)});
    k.halo(0,0,-.3,.6,0xa98bff);comet(k,0,0,-.3,.28,2.0,[0xffffff,0x9a7bff]);k.rod(-s*.5,0,.05,-s*.2,0,.05,.09,shell,{s:12})
   });
   k.at(s*.86,.34,1.35,()=>{k.lathe(0,0,0,[[.19,.02],[.23,0],[.25,.07],[.22,.14],[.18,.15],[.16,.08],[.19,.02]],shell,26);k.hoop(0,.145,0,.2,.012,trim,{lie:true,s:26});k.hoop(0,0,0,.21,.016,neon,{lie:true,s:26});k.ball(0,.06,0,.15,.03,.15,neon,14);k.halo(0,-.06,0,.42,0x86ecff);k.rod(-s*.04,.1,0,-s*.36,.2,.02,.06,shell,{s:12})})
  }
  // Keel, teak deck, the stern with its steps.
  k.tube(Array.from({length:14},(_,i)=>[0,keel(mix(...N,i/13)),mix(...N,i/13)]),.04,trim,{steps:42,s:8});
  const deck=z=>mix(.74,rail(z)-.07,hold((z-.9)/1.2));k.weave((u,v)=>{const z=mix(-2.88,3.0,v);return [(u*2-1)*Math.max(.01,half(z)*.9-.02),deck(z),z]},8,26,teak,true);
  k.weave((u,v)=>{const x=u*2-1;return [x*half(-2.9)*Math.sin(Math.min(1,v)*pi/2)**.5*(1-.1*Math.max(0,v-.72)/.28),mix(.36,.86,v**1.1),-2.9]},12,6,shell,true);k.box(0,.4,-3.02,1.76,.06,.34,teak,.02);k.box(0,.385,-3.02,1.82,.04,.38,trim,.015);k.at(0,.66,-2.925,{ry:pi},()=>badge(k,1.6));
  // The saloon: a wedge of dark glass between two white wings.
  const foot=()=>.74,sal=dome({foot,top:line([[-.95,1.34],[.1,1.42],[.9,1.34],[1.5,1.05],[1.95,.8]]),half:line([[-.95,.76],[0,.8],[.9,.7],[1.5,.5],[1.95,.24]]),front:1.9,back:-.95,bow:.06});
  k.weave((u,v)=>sal(u*2-1,mix(-.95,1.93,v)),30,24,dark,true);for(const s of sides)k.tube(Array.from({length:10},(_,i)=>sal(s*.97,mix(-.8,1.7,i/9),.012)),.016,warm,{steps:26,s:6});
  for(const s of sides)for(const c of [1,.66])k.tube(Array.from({length:12},(_,i)=>sal(s*c,mix(-.95,1.9,i/11),.008)),c===1?.03:.02,c===1?trim:shell,{steps:30,s:7});
  k.weave((u,v)=>{const a=(u-.5)*2;return [a*.77,.74+(1.34-.74)*v,-.96+.02*a*a]},8,6,dark,true);for(const s of sides){k.slab(s*.24,1.0,-.985,[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],.4,.46,.012,warm,.004);for(const e of [-.2,.2])k.rod(s*.24+e,.76,-.985,s*.24+e,1.24,-.985,.014,trim,{s:6});k.rod(s*.04,1.24,-.985,s*.44,1.24,-.985,.014,trim,{s:6})};
  // The bridge above it, open to the sky.
  const pad=(a,b,w,y,h,c,e=.36)=>k.pad(0,y,(a+b)/2,w,h,b-a,c,e,34);pad(-1.3,1.02,1.66,1.38,.13,shell,.3);pad(-1.24,.94,1.5,1.475,.03,teak,.28);
  for(const s of sides){k.weave((u,v)=>{const z=mix(-1.2,.86,u),h=.24*Math.sin(Math.min(1,.18+u*.95)*pi)**.5;return [s*(.78-.05*v-.1*hold((z-.4)/.5)),1.45+h*v,z]},18,4,shell,s>0);k.weave((u,v)=>{const z=mix(-1.2,.86,u),h=.24*Math.sin(Math.min(1,.18+u*.95)*pi)**.5;return [s*(.75-.05*v-.1*hold((z-.4)/.5)),1.45+h*v,z]},18,4,shell,s<0);k.tube(Array.from({length:9},(_,i)=>{const u=i/8,z=mix(-1.2,.86,u);return [s*(.715-.1*hold((z-.4)/.5)),1.45+.24*Math.sin(Math.min(1,.18+u*.95)*pi)**.5,z]}),.02,trim,{steps:24,s:6});chair(k,s*.3,1.5,-.15,0x7a4be0,trim)}
  k.pad(0,1.5,.44,1.16,.24,.26,shell,.4,20);k.at(0,1.72,.33,{rx:-.6},()=>{k.box(0,0,0,.9,.14,.02,ink,.01);k.box(.1,.02,.012,.34,.1,.01,neon,.006);k.box(-.3,.02,.012,.2,.1,.01,violet,.006)});k.at(-.3,1.8,.24,{rx:-.5},()=>{k.hoop(0,0,0,.12,.016,trim,{s:20});k.rod(-.11,0,0,.11,0,0,.011,trim,{s:6})});
  k.weave((u,v)=>{const a=(u-.5)*pi*.86;return [(.7-.06*v)*Math.sin(a),1.6+.3*v,.42+(.42-.26*v)*Math.cos(a)]},18,5,glass(0x7fb6ff),true);k.tube(Array.from({length:11},(_,i)=>{const a=(i/10-.5)*pi*.86;return [.64*Math.sin(a),1.9,.42+.16*Math.cos(a)]}),.018,trim,{steps:22,s:6});for(const s of sides){const a=s*pi*.43;k.rod(.7*Math.sin(a),1.58,.42+.42*Math.cos(a),.64*Math.sin(a),1.9,.42+.16*Math.cos(a),.018,trim,{s:7});k.ball(.64*Math.sin(a),1.9,.42+.16*Math.cos(a),.026,.026,.026,trim,8)}
  // The galaxy: a disc of stars that turns between two golden hoops over the stern.
  k.at(0,2.02,-1.02,()=>{
   for(const s of sides)k.tube([[s*.72,-.5,-.06],[s*.74,-.16,-.1],[s*.66,.02,-.1]],.05,shell,{steps:12,s:9,end:.032});
   k.move(0,.16,-.1,{axis:'y',spin:-.05},()=>k.at(0,0,0,{rx:.36},()=>k.hoop(0,0,0,.72,.022,trim,{lie:true,s:52})));k.move(0,.16,-.1,{axis:'y',spin:.07},()=>k.at(0,0,0,{rz:.5},()=>{k.hoop(0,0,0,.62,.016,trim,{lie:true,s:48});for(const [a,c,r] of [[0,0xff9a5c,.06],[2.1,0x6fd6ff,.05],[4.2,0xff8ad0,.045]])k.ball(.62*Math.sin(a),0,.62*Math.cos(a),r,r,r,pearl(c),14)}));
   k.move(0,.16,-.1,{axis:'y',spin:.16,bob:.02,rate:1.2},()=>{
    k.ball(0,0,0,.1,.07,.1,glow(0xfff3c8),16);k.halo(0,0,0,.42,0xffd890);k.halo(0,0,0,.9,0x9a7bff);
    for(const arm of [0,1,2])range(26,(i,u)=>{const a=arm*tau/3+u*3.6,r=.1+.44*u,w=.027*(1-u*.5)+.007;k.ball(Math.sin(a)*r+.03*Math.sin(i*2.7),.018*Math.sin(i*1.9),Math.cos(a)*r+.03*Math.cos(i*3.3),w,w*.6,w,i%4===0?white:i%3?violet:neon,6)});
    range(8,i=>k.halo(Math.sin(i*2.4)*(.15+i*.045),.02,Math.cos(i*2.4)*(.15+i*.045),.09,i%2?0xffffff:0xbfe8ff,true))
   })
  });
  // The lounge in the stern: a round sofa, a table that glows and a small pool.
  k.pad(0,.76,-2.42,1.5,.16,.42,cloth(sofa),.34,26);k.at(0,.9,-2.62,{rx:-.14},()=>k.pad(0,0,0,1.56,.34,.14,cloth(sofa),.34,26));
  for(const s of sides){k.pad(s*.64,.76,-1.78,.42,.16,.9,cloth(sofa),.34,20);k.at(s*.86,.9,-1.82,{rz:s*-.14},()=>k.pad(0,0,0,.13,.32,.98,cloth(sofa),.34,20));k.at(s*.68,.95,-2.47,{ry:s*-.5,rx:-.3},()=>k.pad(0,0,0,.24,.22,.09,cloth(0xff9ccf),.5,12))}
  k.lathe(0,.74,-1.74,[[.16,0],[.05,.06],[.05,.18],[.2,.22]],trim,20);k.lathe(0,.95,-1.74,[[0,0],[.26,0],[.28,.02],[.26,.04],[0,.045]],gloss(0xffffff),30);k.hoop(0,.97,-1.74,.28,.012,neon,{lie:true,s:30});k.ball(.08,1.02,-1.7,.035,.05,.035,glass(0xffc0e0),9);k.ball(-.07,1.02,-1.8,.035,.05,.035,glass(0xbfe8ff),9);k.halo(0,1.0,-1.74,.3,0x86ecff);
  // Sun beds at the bow, a searchlight, and a cushion of light below.
  for(const s of sides){const z=2.08;k.at(s*.22,deck(z)+.01,z,{rx:-.06},()=>{k.pad(0,0,0,.36,.09,.82,cloth(sofa),.34,16);k.pad(0,.08,-.3,.28,.08,.16,cloth(0x8f7bff),.5,10)})}
  k.ball(0,rail(3.05)+.05,3.02,.07,.07,.07,trim,12);k.ball(0,rail(3.05)+.05,3.07,.05,.05,.04,white,12);k.halo(0,rail(3.05)+.05,3.14,.4,0xe8fbff);
  for(const z of [-1.7,-.1]){k.lathe(0,0,z,[[0,0],[.34,0],[.38,.05],[.3,.13],[.24,.24]],shell,28,1.3);k.hoop(0,.04,z,.35,.016,neon,{lie:true,s:28})}for(const z of [-1.7,0,1.5])k.halo(0,.1,z,.9,z?0x86ecff:0xa98bff)
 }
 return {
  moonufo:[0x8b62f5,0xf3c766,saucer],
  starshuttle:[0xff7f3a,0xf3c766,shuttle],
  mantaship:[0x0f58b8,0xe2ecff,manta],
  starsail:[0x6a35b5,0xf6be55,galleon],
  galaxyacht:[0x3b2aa6,0xf6be55,yacht]
 }
}
