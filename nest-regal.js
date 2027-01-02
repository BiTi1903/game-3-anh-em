import {regalRooms} from './nest-regal-rooms.js?v=1b5bb0da84aa';
// The finest single pieces for the yard of Tổ Ấm: great lamps, a gate, a clock
// tower, a boat, a tree of prisms, a glass house and a fountain. They stand on the
// shelf "Cảnh ngoài trời" and use the brushes of nest-models.js and nest-cuts.js.
// Those for the rooms are in nest-regal-rooms.js.
export function regal(brushes){
 const {pi,tau,sides,shade,around,glow,glass,gloss,cloth,wood,G,K,W,leaf1,leaf2,leaf3,
  gem,pearl,soft,ice,satin,rose,fire,cut,jewel,drop,spike,star,smallRose,crescent,water,lily,pad}=brushes;
 const marble=[0xfffaf2,'satin'],night=[0x262b66,'satin'],foam=[0xf4fdff,'soft'],rainbow=[0xff6f8f,0xffa24d,0xffd95a,0x6fdc8a,0x4fc8f4,0x7f8cff,0xc98bff];
 const line=(k,pts,r,c,n=pts.length*2,o={})=>k.tube(pts,r,c,{steps:n,s:6,...o});
 const ring=(k,x,y,z,r,t,c,s=36)=>k.hoop(x,y,z,r,t,c,{lie:true,s});
 // A thin sheet that is seen from both sides.
 const both=(k,f,nu,nv,c,c2=c)=>{k.weave(f,nu,nv,c);k.weave((u,v)=>f(1-u,v),nu,nv,c2)};
 // A feather that grows from x,y,z. `rot` leans it out from upright.
 const plume=(k,x,y,z,len,w,rot,c,c2=c,curl=.1)=>k.at(x,y,z,{rz:-rot},()=>both(k,(u,v)=>{const s=u*2-1,q=w*Math.sin(pi*Math.min(1,.16+v*.8))**.7*(v>.9?1-(v-.9)*4:1);return [s*q*.5+curl*len*v*v,len*v-Math.abs(s)*w*.12,.022*(1-s*s)]},4,6,c,c2));
 // One raised wing in three rows of feathers; s is its side.
 const wing=(k,s,size,[a,b,c],n=10)=>{
  for(const [m,L,w,z,q] of [[n,1,.19,0,a],[n-1,.64,.17,.035,b],[n-3,.36,.15,.065,c]])for(let i=0;i<m;i++){const t=i/(m-1);plume(k,s*(.4*(1-t)+.02)*size,.42*(1-t)**.8*size,z+.004*i,(1-.48*t)*L*size,w*size,s*(.26+1.5*t),q,q,s*.12)}
  k.tube([[0,-.02*size,.07],[s*.18*size,.24*size,.08],[s*.4*size,.43*size,.07]],.045*size,c,{steps:10,s:8,end:.03*size})
 };
 // Arms of stars that wind out of a bright heart, flat on the ground plane.
 const galaxy=(k,r,cols)=>{
  cols.forEach((c,j)=>{const a0=j/cols.length*tau,f=(u,v)=>{const a=a0+u*4.1,q=r*(.1+.9*u)+(v-.5)*r*.26*Math.sin(pi*Math.min(1,.12+u*.9));return [Math.sin(a)*q,.012*Math.sin(u*9),Math.cos(a)*q]};k.weave(f,26,2,glow(c));k.weave(f,26,2,glow(c),true)});
  for(let i=0;i<30;i++){const u=i/30,a=u*4.1*3+i*2.1,q=r*(.2+.8*u);k.ball(Math.sin(a)*q,.03*Math.sin(i*3),Math.cos(a)*q,r*.028,r*.028,r*.028,glow([0xffffff,0xfff0b0,0xbfe4ff][i%3]),5)}
  k.ball(0,0,0,r*.2,r*.14,r*.2,glow(0xfff4cf),12)
 };
 // A round stone foot with gold lines, r wide. Gives back its height.
 const foot=(k,r,h,c=marble)=>{k.lathe(0,0,0,[[0,0],[r,0],[r,h*.24],[r*.86,h*.36],[r*.8,h*.8],[r*.88,h*.88],[r*.88,h],[0,h]],c,40);ring(k,0,h*.26,0,r*.985,r*.022,G,44);ring(k,0,h*.94,0,r*.88,r*.022,G,44);return h};
 // Pearls of light that climb and fade.
 const motes=(k,n,r,y,up,cols)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*(.4+.6*((i*5)%7)/7);k.move(Math.sin(a)*q,y,Math.cos(a)*q,{rise:up,rate:.13+.02*(i%3),phase:i/n},()=>k.ball(0,0,0,.022,.022,.022,glow(cols[i%cols.length]),6))}};
 // Water that leaps from a to b, with drops that ride on it.
 const jet=(k,a,b,up,r=.018,n=3)=>{const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+up*4*t*(1-t),a[2]+(b[2]-a[2])*t];line(k,Array.from({length:9},(_,i)=>at(i/8)),r,glass(0xdff6ff),14);for(let i=1;i<=n;i++){const [x,y,z]=at(i/(n+1));k.ball(x,y,z,r*1.9,r*1.9,r*1.9,foam,6)}};
 // A carp of lantern silk. It leaps in an arch from its tail near the ground up to
 // its head, in the plane of y and z.
 const carp=(k,c,c2)=>{
  const R=.8,H=1.34,th=v=>.16+v*1.5,mid=v=>[0,Math.sin(th(v))*H,Math.cos(th(v))*R],out=v=>{const y=Math.sin(th(v))/H,z=Math.cos(th(v))/R,l=Math.hypot(y,z);return [y/l,z/l]},fat=v=>.205*Math.sin(pi*(.09+.79*v))**.72;
  const skin=(t,v,g=1)=>{const [,y,z]=mid(v),[ny,nz]=out(v),r=fat(v)*g;return [Math.sin(t)*r*.8,y+Math.cos(t)*r*ny,z+Math.cos(t)*r*nz]};
  k.weave((u,v)=>skin(u*tau,v),20,20,soft(c));k.weave((u,v)=>skin(pi*.62+u*pi*.76,v,1.012),10,20,soft(c2));
  for(const v of [.1,.24,.38,.52,.66])k.tube(Array.from({length:17},(_,i)=>skin(i/16*tau,v,1.015)),.0075,G,{steps:24,s:5});
  for(let j=0;j<9;j++)for(let i=-3;i<4;i++){const v=.12+j*.063,t=(i+(j%2)*.5)*.42;if(Math.abs(t)>1.5)continue;const [x,y,z]=skin(t,v,1.02);k.ball(x,y,z,.026,.026,.026,glow(shade(c,.34+.12*(j%2))),6)}
  // The head: gold lips, eyes, whiskers and the first horns of a dragon.
  const [,hy,hz]=mid(1);k.ball(0,hy,hz,.08,.075,.07,soft(c2),12);k.ball(0,hy,hz-.06,.05,.045,.03,G,10);
  for(const s of sides){const [x,y,z]=skin(s*1.15,.86,1.04);k.ball(x,y,z,.045,.045,.045,W,10);k.ball(x+s*.02,y+.008,z-.018,.028,.028,.028,K,8);k.ball(x+s*.04,y+.024,z-.026,.009,.009,.009,glow(0xffffff),5);
   line(k,[[s*.04,hy+.02,hz-.07],[s*.2,hy+.1,hz-.16],[s*.26,hy-.04,hz-.22],[s*.36,hy+.04,hz-.2]],.011,G,14,{end:.004});const b=skin(s*.35,.74);line(k,[b,[b[0]+s*.06,b[1]+.15,b[2]+.06],[b[0]+s*.03,b[1]+.27,b[2]+.13]],.02,G,8,{end:.006});line(k,[[b[0]+s*.055,b[1]+.13,b[2]+.05],[b[0]+s*.14,b[1]+.2,b[2]+.07]],.013,G,5,{end:.004});
   // Fins at the side.
   const f=skin(s*1.7,.62);for(let i=0;i<5;i++)k.at(f[0],f[1],f[2],{ry:s*.3,rz:-s*(1.1+.26*i)},()=>both(k,(u,v)=>[(u-.5)*.08*Math.sin(pi*Math.min(1,.2+v*.75)),v*(.36-.03*i),.03*v*v],3,4,soft(shade(c,.3)),soft(c)))}
  // A sail along the back and a tail like a veil.
  both(k,(u,v)=>{const q=.26+u*.44,[x,y,z]=skin(0,q),[ny,nz]=out(q),l=v*(.2*Math.sin(pi*Math.min(1,.1+u*.95))+.02*Math.sin(u*40));return [x,y+ny*l,z+nz*l]},22,2,soft(shade(c,.25)),soft(shade(c,.25)));
  const [,ty,tz]=mid(0);for(let i=0;i<9;i++){const a=(i-4)*.27;k.at(0,ty+.06,tz-.0,{rx:.42,rz:-a*1.25},()=>both(k,(u,v)=>[(u-.5)*.2*Math.sin(pi*Math.min(1,.14+v*.8)),v*(.6-.045*Math.abs(i-4)),.2*Math.sin(v*2.4)-.12*v*v],3,6,soft(shade(c,.12+.09*(i%3))),soft(c2)))}
 };
 return {
 ...regalRooms({...brushes,line,ring,both,plume,wing,galaxy,motes,marble,night,foam,rainbow}),
 yorb:[0x8f7bff,0,(k,p)=>{
  // A post of blue enamel and two golden vines that carry a galaxy in glass.
  k.lathe(0,0,0,[[0,0],[.4,0],[.4,.06],[.32,.1],[.29,.24],[.16,.33],[.085,.46],[.06,.8],[.05,1.5],[.075,1.62],[.075,1.7],[0,1.7]],night,30);for(const [y,r,t] of [[.07,.4,.014],[.25,.29,.012],[.46,.09,.014],[1.05,.06,.012],[1.6,.08,.014]])ring(k,0,y,0,r,t,G);around(12,.345,(x,z,a,i)=>k.ball(x,.09,z,.017,.014,.017,glow(i%2?0xffe08a:p.a),6));
  for(const s of [0,pi]){const at=t=>{const a=s+t*7.4,r=.33*(1-t)**2.2+.075+.3*Math.max(0,t-.72)**1.1;return [Math.sin(a)*r,.12+t*1.9,Math.cos(a)*r]};line(k,Array.from({length:22},(_,i)=>at(i/21)),.02,G,60,{end:.013});for(let i=2;i<11;i++){const [x,y,z]=at(i/12);k.leaf(x,y,z,.15,.06,s+i/12*7.4,.7,i%2?G:[0xffe3a0,'metal'],.5)}}
  around(7,.05,(x,z,a)=>k.at(0,1.7,0,{ry:a},()=>both(k,(u,v)=>[(u-.5)*.2*Math.sin(pi*Math.min(1,.2+v*.76)),v*.3-.04*v*v,.06+.3*Math.sin(v*1.5)],4,6,G,G)));
  k.at(0,2.34,0,()=>{
   k.ball(0,0,0,.43,.43,.43,glass(0x6a5ce8),26);k.at(0,0,0,{rx:.62,rz:.16},()=>k.move(0,0,0,{spin:.07},()=>galaxy(k,.36,[p.a,0x5fd4ff,0xff8fd8])));
   k.at(0,0,0,{rx:.3,rz:-.42},()=>{ring(k,0,0,0,.54,.014,G,56);k.move(0,0,0,{ride:[.54,0,0],spin:-.09},()=>{k.ball(0,0,0,.062,.062,.062,glow(0xffe6a0),12);k.halo(0,0,0,.26,0xffe08a)});k.move(0,0,0,{ride:[-.54,0,0],spin:-.09},()=>k.ball(0,0,0,.038,.038,.038,glow(0x9fe8ff),10))});
   k.halo(0,0,0,1.25,p.a);k.halo(0,0,0,.42,0xfff0cf)
  });
  star(k,0,2.91,0,.1,0xffe08a,{look:'glow'});k.lathe(0,2.75,0,[[.09,0],[.05,.03],[.014,.07],[.012,.12]],G,14);k.stars(9,1.2,1,1.2,0xffffff,.08)
 }],
 ywings:[0xffffff,0,(k,p)=>{
  const h=foot(k,.42,.3);k.lathe(0,h,0,[[0,0],[.21,0],[.2,.05],[.13,.1],[.12,.72],[.19,.8],[.2,.86],[0,.86]],marble,28);around(10,.128,(x,z)=>k.rod(x,h+.1,z,x*.95,h+.72,z*.95,.014,pearl(0xffffff),{s:6}));for(const y of [.1,.74])ring(k,0,h+y,0,.145,.014,G,28);
  for(let i=0;i<14;i++){const a=i*.62;smallRose(k,Math.sin(a)*.155,h+.14+i*.042,Math.cos(a)*.155,.045,[0xffffff,0xffd9e6,0xfff0c4][i%3],{ry:a,rx:1.1});if(i%2)k.leaf(Math.sin(a)*.14,h+.14+i*.042,Math.cos(a)*.14,.1,.045,a+.7,.3,leaf1,.4)}
  // The heart of light between the wings.
  k.lathe(0,1.16,0,[[0,0],[.05,0],[.07,.05],[.19,.12],[.2,.15],[.1,.13],[0,.12]],G,20);k.ball(0,1.46,.02,.2,.2,.2,glow(0xfff0c2),20);k.at(0,1.42,.2,()=>k.slab(0,.03,0,'heart',.2,.2,.05,gem(0xff6fa4),.016));ring(k,0,1.385,.02,.2,.014,G,34);k.halo(0,1.46,.06,1.05,0xffdf9e);
  for(const s of sides)k.move(s*.12,1.34,-.1,{axis:'y',sway:.05*s,rate:.9},()=>wing(k,s,1,[soft(p.a),pearl(shade(p.a,.4)),soft(shade(p.a,.6))],11));
  // A halo floats above.
  k.move(0,2.12,0,{bob:.035,rate:1.1},()=>{k.at(0,0,0,{rx:.2},()=>{ring(k,0,0,0,.27,.026,glow(0xffe08a),44);ring(k,0,0,0,.33,.007,G,44)});k.halo(0,0,0,.62,0xffe08a)});
  for(const s of sides)k.halo(s*.62,1.75,.05,.6,0xfff4dc);k.stars(12,1.7,1.4,.3,0xffffff,.09);motes(k,5,.5,1,1.3,[0xfff4cf,0xffffff])
 }],
 ykois:[0xff6a3d,0,(k,p)=>{
  // A pond of enamel with rolling waves.
  k.lathe(0,0,0,[[0,0],[1.06,0],[1.08,.06],[1.03,.12],[1.05,.2],[.98,.24],[.94,.2],[0,.2]],satin(0x2b4fa8),52,.92);k.at(0,0,0,{s:[1,1,.92]},()=>{ring(k,0,.06,0,1.085,.018,G,60);ring(k,0,.225,0,1.0,.02,G,60);k.cyl(0,.195,0,.95,.02,[0x3fa8e8,'wet'],{s:48,b:.002});for(const r of [.3,.55,.8])ring(k,0,.222,0,r,.006,foam,44)});
  around(14,1,(x,z,a,i)=>{const s=.13+.05*(i%2);k.at(x*.98,.17,z*.9,{ry:a},()=>{line(k,[[-s,0,0],[-s*.7,s*.9,.02],[s*.1,s*1.35,.03],[s*.62,s*.85,.02],[s*.3,s*.42,.02],[-s*.05,s*.7,.02]],.026,soft(i%2?0x8fd8ff:0xdff6ff),16,{end:.012});k.ball(s*.75,s*1.45,.02,.022,.022,.022,foam,6)})});
  k.at(-.3,.12,.17,{ry:-pi/2},()=>carp(k,p.a,0xfff1d6));k.at(.3,.12,-.17,{ry:pi/2},()=>carp(k,0xffbf3f,0xfff6e4));
  // The pearl that both of them leap for, on a scroll of cloud.
  k.move(0,2.02,0,{bob:.05,rate:1},()=>{k.ball(0,0,0,.2,.2,.2,glow(0xfff2c8),22);k.move(0,0,0,{spin:.06},()=>{for(let i=0;i<6;i++){const a=i/6*tau;k.tube([[Math.sin(a)*.21,-.04,Math.cos(a)*.21],[Math.sin(a+.2)*.29,.1,Math.cos(a+.2)*.29],[Math.sin(a+.1)*.25,.27,Math.cos(a+.1)*.25]],.034,glow(i%2?0xffb84d:0xff8a4a),{steps:8,s:6,end:.006})}});k.halo(0,0,0,1,0xffe0a0)});
  lily(k,.55,.24,.52,.17,0xff9fc4);lily(k,-.62,.24,-.42,.15,0xffffff);for(const [x,z,r] of [[.32,.68,.13],[.76,.28,.1],[-.42,-.62,.12],[-.76,-.2,.09]])pad(k,x,.225,z,r);
  for(let i=0;i<9;i++){const a=i*2.4;k.move(Math.sin(a)*.4,.25,Math.cos(a)*.36,{rise:.7+.1*(i%3),rate:.35,phase:i/9},()=>k.ball(0,0,0,.018,.028,.018,foam,6))}
  k.halo(-.35,1.2,.1,.8,0xff9a5c);k.halo(.35,1.2,-.1,.8,0xffc46a);k.halo(0,.35,0,.9,0x7fd0ff);k.stars(10,1.8,1.8,1.4,0xfff4d0,.09)
 }],
 yphgate:[0xff8a5c,0,(k,p)=>{
  for(const s of sides)k.at(s*1.36,0,0,()=>{
   k.box(0,0,0,.66,.12,.8,marble,.03);k.box(0,.12,0,.56,.3,.62,marble,.03);k.box(0,.1,0,.6,.03,.68,G,.01);k.box(0,.41,0,.6,.04,.66,G,.012);k.at(0,.27,.316,()=>k.slab(0,0,0,'flower',.2,.2,.02,G,.005));
   k.lathe(0,.45,0,[[0,0],[.23,0],[.21,.06],[.165,.1],[.15,1.28],[.2,1.36],[.26,1.42],[.26,1.48],[0,1.48]],marble,30);around(12,.158,(x,z)=>k.rod(x,.56,z,x*.95,1.72,z*.95,.016,pearl(0xffffff),{s:6}));for(const y of [.55,1.76])ring(k,0,y,0,.19,.018,G,30);
   for(let i=0;i<15;i++){const a=i*.7;smallRose(k,Math.sin(a)*.185,.6+i*.076,Math.cos(a)*.185,.055,[p.a,0xffe0b8,0xffb0b8][i%3],{ry:a,rx:1.1});k.leaf(Math.sin(a)*.17,.58+i*.076,Math.cos(a)*.17,.13,.055,a+.8,.3,i%2?leaf1:leaf2,.4)}
   // A phoenix on each column. Its tail falls down the outside.
   k.at(s*.06,1.93,.02,{ry:-s*.95,s:.74},()=>{
    k.sculpt('bird',[gloss(p.a),soft(0xffd070),G]);for(const q of sides){k.ball(q*.06,1.255,.285,.016,.019,.012,gloss(K),8);k.ball(q*.063,1.262,.293,.006,.006,.005,glow(0xffffff),5)}for(let i=0;i<4;i++)plume(k,(i-1.5)*.025,1.3,.18-.03*i,.24,.055,(i-1.5)*.3,glow([0xffe37a,0xffb04d][i%2]));
    for(const q of sides)k.move(q*.1,.76,-.04,{axis:'z',sway:.09*q,rate:1.5},()=>k.at(0,0,0,{ry:q*-.4},()=>wing(k,q,.86,[soft(shade(p.a,-.1)),soft(shade(p.a,.22)),glow(0xffd76a)],8)))
   });
   for(let i=0;i<6;i++){const x=s*(.1+.035*i),z=(i-2.5)*.1;line(k,[[s*.02,2.38,-.06+z*.3],[x+s*.1,2.3-.02*i,z*.8],[x+s*.12,1.7-.08*i,z*1.2],[x+s*.03,1.15-.09*i,z*1.4]],.03,soft([0xffb347,p.a,0xff5f6a][i%3]),18,{end:.014});const y=1.12-.09*i;k.ball(x+s*.03,y,z*1.4,.05,.085,.02,G,9);k.ball(x+s*.036,y,z*1.4,.04,.066,.026,glow(i%2?0xffe08a:0x6fe4e8),9)}
   k.halo(0,2.7,.1,1.1,0xffa860);k.halo(0,1,.35,.7,0xffc98a)
  });
  // The arch: two golden lines with stones and lamps between them.
  const arc=(R,H,t)=>[Math.cos(t)*R,1.94+Math.sin(t)*H,0];for(const [R,H,r,z] of [[1.24,1.2,.03,0],[1.09,1.0,.022,0]])for(const q of [-.09,.09])line(k,Array.from({length:25},(_,i)=>{const [x,y]=arc(R,H,i/24*pi);return [x,y,q+z]}),r,G,48);
  for(let i=1;i<14;i++){const t=i/14*pi,[x,y]=arc(1.165,1.1,t);i%2?k.at(x,y,.0,{rz:t-pi/2},()=>{jewel(k,0,0,.1,.055,[0xff6f8f,0x6fd8ff,0xffd35c][i%3],{rx:pi/2});k.hoop(0,0,0,.075,.012,G,{s:18})}):smallRose(k,x,y,.1,.085,[p.a,0xffe0b8][i%4?0:1],{rx:pi/2});if(i%3===1){const [a,b]=arc(1.08,.99,t),l=.18+.1*(i%2);k.move(a,b,0,{axis:'z',sway:.08,rate:1.1,phase:i},()=>{k.rod(0,-l,0,0,0,0,.004,G,{s:4});drop(k,0,-l,0,.034,fire);k.halo(0,-l-.06,0,.26,0xffe6b0)})}}
  // A lotus of light at the top.
  k.at(0,3.16,0,()=>{lily(k,0,-.04,0,.24,0xffc070,{look:'soft'});k.ball(0,.13,0,.085,.085,.085,glow(0xfff0c0),14);k.halo(0,.12,.05,.9,0xffd890)});
  // Two leaves of wrought gold stand open.
  for(const s of sides)k.at(s*1.06,.1,.1,{ry:s*-1.05},()=>{const o=-s,w=.66;line(k,[[0,0,0],[0,1.5,0]],.018,G,2);line(k,[[0,1.5,0],[o*w*.5,1.42,0],[o*w,1.05,0],[o*w,0,0]],.018,G,16);k.box(o*w/2,0,0,w,.05,.03,G,.008);for(let i=1;i<5;i++){const x=o*w*i/5;k.rod(x,.04,0,x,1.42-.36*(i/5)**2.4,0,.009,G,{s:5})}for(const [x,y,r] of [[.5,.42,.13],[.3,.85,.11],[.68,.8,.09]]){k.hoop(o*w*x,y,.012,r,.012,G,{s:20});k.slab(o*w*x,y,.0,'heart',r*1.1,r*1.1,.02,gem(0xff7f9c),.005)}});
  k.stars(14,2.8,2.4,.4,0xfff0c4,.1)
 }],
 yclock:[0x4b57c8,0,(k,p)=>{
  const wall=satin(0xfff5e6),blue=satin(p.a);
  k.box(0,0,0,1.86,.12,1.86,marble,.03);k.box(0,.12,0,1.56,.14,1.56,marble,.03);k.box(0,.255,0,1.5,.03,1.5,G,.008);
  // The shaft narrows as it climbs, with a gold corner on every edge.
  for(let j=0;j<3;j++)k.box(0,.28+j*.66,0,1.08-j*.09,.66,1.08-j*.09,wall,.03);for(const y of [.92,1.58,2.24])k.box(0,y,0,1.12-(y-.9)*.13,.05,1.12-(y-.9)*.13,G,.012);
  for(const s of sides)for(const q of sides)line(k,[[s*.55,.28,q*.55],[s*.5,1.3,q*.5],[s*.45,2.26,q*.45]],.034,G,6);
  k.box(0,2.28,0,1.24,.08,1.24,marble,.02);k.box(0,2.36,0,1.12,.84,1.12,wall,.04);k.box(0,3.18,0,1.3,.08,1.3,marble,.02);k.box(0,3.255,0,1.24,.025,1.24,G,.008);
  for(let f=0;f<4;f++)k.at(0,0,0,{ry:f*pi/2},()=>{
   // A moon for a dial, with hands that go round.
   k.at(0,2.78,.565,()=>{k.at(0,0,0,{rx:pi/2},()=>k.cyl(0,0,0,.37,.03,glow(0xfff1c8),{s:36}));k.hoop(0,0,.03,.375,.034,G,{s:40});k.hoop(0,0,.036,.27,.006,rose,{s:36});for(let i=0;i<12;i++){const a=i/12*tau;i%3?k.ball(Math.sin(a)*.315,Math.cos(a)*.315,.034,.013,.013,.008,blue,6):jewel(k,Math.sin(a)*.315,Math.cos(a)*.315,.034,.026,p.a,{rx:pi/2,n:6})}for(const [x,y,r] of [[-.1,.1,.05],[.12,-.06,.035],[-.05,-.14,.028]])k.dot(x,y,.0315,r,glow(0xffe2a0),14);
    k.move(0,0,.045,{axis:'z',spin:-1/60},()=>{k.box(0,-.04,0,.022,.3,.01,K,.004);k.ball(0,.27,0,.026,.034,.008,G,8)});k.move(0,0,.055,{axis:'z',spin:-1/720,phase:-1.05},()=>{k.box(0,-.03,0,.03,.2,.01,K,.004);k.slab(0,.17,-.004,'heart',.07,.07,.012,G,.003)});k.ball(0,0,.062,.03,.03,.014,G,10);k.halo(0,0,.1,.72,0xffe3a0)});
   // Tall windows, a door in front, and vines with stars.
   if(f)k.at(0,1.22,.49,()=>{k.slab(0,0,0,'arch',.3,.62,.03,glow(0xffdc94),.006);k.hoop(0,0,.03,.15,.016,G,{s:20,arc:pi,from:-pi/2});for(const s of sides)k.box(s*.15,-.31,.03,.03,.32,.03,G,.006);k.box(0,-.34,.04,.4,.05,.09,marble,.01);k.box(0,-.31,.035,.014,.6,.012,wood(0x8a5f3e),.002)});
   else{k.at(0,.28,.545,()=>{k.slab(0,.42,0,'arch',.46,.84,.05,wood(0x7a4a38),.01);k.hoop(0,.42,.05,.23,.026,G,{s:24,arc:pi,from:-pi/2});for(const s of sides){k.box(s*.23,0,.05,.05,.42,.04,G,.008);k.at(s*.1,.34,.06,()=>k.ball(0,0,0,.022,.022,.022,G,8))}k.slab(0,.5,.05,'star',.14,.14,.014,glow(0xffe08a),.003);k.box(0,-.06,.16,.66,.06,.26,marble,.012)});k.at(0,1.42,.465,()=>{k.slab(0,0,0,'arch',.24,.4,.03,glow(0xffdc94),.006);k.hoop(0,0,.03,.12,.014,G,{s:18,arc:pi,from:-pi/2})})}
   for(const s of sides){for(let i=0;i<7;i++){const y=.36+i*.2,x=s*(.44-.05*Math.sin(i*1.4));k.leaf(x,y,.545-y*.05,.14,.06,s*(.5+i),.4,[leaf1,leaf2,leaf3][i%3],.6);if(i%2)smallRose(k,x-s*.03,y+.05,.56-y*.05,.05,[0xffb3d0,0xffffff,0xc9b4ff][i%3],{rx:1.2})}
    k.at(s*.4,2.36,.5,()=>{k.rod(0,0,0,0,.5,0,.01,G,{s:5})})}
  });
  // A tall roof of blue scales under a crescent moon.
  k.lathe(0,3.28,0,[[.88,0],[.78,.06],[.58,.22],[.36,.5],[.15,.78],[.05,.94],[0,.96]],blue,4*8);for(let j=0;j<4;j++)ring(k,0,3.36+j*.2,0,[.72,.53,.37,.24][j],.012,G,36);for(let i=0;i<22;i++){const t=.06+.8*((i*7)%22)/22,a=i*2.4,r=.76*(1-t)**1.25+.06;star(k,Math.sin(a)*r,3.34+t*.86,Math.cos(a)*r,.045,0xffe08a,{look:'glow',ry:a,rx:-.7})}
  around(4,.86,(x,z)=>{k.lathe(x*1.0,3.26,z*1.0,[[0,0],[.07,0],[.055,.05],[.03,.1],[.04,.16],[0,.3]],G,12);k.halo(x,3.42,z,.3,0xffd98a)},pi/4);
  k.at(.02,4.36,0,{rz:.4},()=>crescent(k,.13,.045,glow(0xffe9a4),{nv:22}));k.rod(0,4.16,0,0,4.26,0,.016,G);k.halo(0,4.36,0,.75,0xffe3a0);
  for(const s of sides)k.at(s*.72,.26,.72,()=>{k.lathe(0,0,0,[[0,0],[.1,0],[.13,.16],[.11,.18],[0,.15]],G,16);for(let i=0;i<9;i++)smallRose(k,Math.sin(i*2.4)*.075,.2+.035*(i%3),Math.cos(i*2.4)*.075,.06,[0xffb3d0,0xffffff,0xc9b4ff][i%3],{rx:.4*Math.cos(i*2.4),rz:-.4*Math.sin(i*2.4)})});k.stars(12,1.8,3.6,1.8,0xfff4d0,.1)
 }],
 yglow:[0x8fd8ff,0,(k,p)=>{
  // Posts stand at both ends, so that pieces of the row join.
  for(const s of sides)k.at(s*.5,0,0,()=>{k.lathe(0,0,0,[[0,0],[.075,0],[.07,.05],[.036,.09],[.03,.72],[.055,.78],[.06,.82],[0,.82]],G,14);k.at(0,.82,0,()=>{spike(k,0,0,0,.05,.32,shade(p.a,.3));for(let i=0;i<4;i++){const a=i/4*tau+.4;spike(k,Math.sin(a)*.045,0,Math.cos(a)*.045,.022,.15,i%2?0xd3b8ff:0xffc2ea,{rz:-.3*Math.sin(a),rx:.3*Math.cos(a)})}});k.halo(0,1,0,.34,p.a)});
  for(const y of [.1,.7])k.box(0,y,0,.96,.03,.045,G,.008);k.box(0,.13,0,.94,.57,.014,glass(0xd6ecff),.002);
  // Curtains of northern light inside the pane.
  for(const [z,base,tall,j] of [[-.012,.3,.34,0],[.012,.17,.3,2]])for(let i=0;i<8;i++){const c=[0x5ff0b0,0x4fe6d8,p.a,0x8fa0ff,0xb488ff,0xe58cf0,0xff93d0,0xffb3b0][(i+j)%8],f=(u,v)=>{const x=(i+u)/8,h=tall*(.55+.45*Math.sin(x*9+j)**2)*(1-.3*Math.abs(Math.sin(x*50)));return [(x-.5)*.92,base+.05*Math.sin(x*8+j*2)+v*h*.5,z+.006*Math.sin(x*25)]},g=(u,v)=>{const [x,y0,q]=f(u,1),[,y1]=f(u,0);return [x,y0+(y0-y1)*v,q]};both(k,f,6,1,glow(shade(c,-.32)));both(k,g,6,1,glow(shade(c,-.1)))}
  for(let i=0;i<5;i++)star(k,-.36+i*.18,.6-.05*Math.cos(i*1.7),.025,.028,0xffffff,{look:'glow'});line(k,[[-.5,.8,0],[-.25,.755,0],[0,.8,0],[.25,.755,0],[.5,.8,0]],.009,G,18);jewel(k,0,.83,0,.036,p.a);k.halo(-.25,.4,.04,.3,0x8ff0d0);k.halo(.25,.45,.04,.3,0xb99cff);k.halo(.1,.55,.05,.07,0xffffff,true)
 }],
 yboat:[0xf2557a,0x8a4f33,(k,p)=>{
  water(k,0,.03,0,3.4,2,0x4fb4e6,0x2a6fb8);k.at(0,.03,0,{s:[1.7,1,1]},()=>k.hoop(0,0,0,.985,.018,foam,{lie:true,s:56}));
  // The hull curls up at both ends.
  const w=q=>.56*Math.max(0,1-Math.abs(q)**2.6)**.62,top=q=>.42+.52*Math.abs(q)**3,keel=q=>.03+.62*Math.abs(q)**3.4,X=1.42,hull=g=>(u,v)=>{const q=u*2-1,a=v*pi;return [q*X,top(q)-Math.sin(a)*(top(q)-keel(q))*g,Math.cos(a)*w(q)*g]};
  k.weave(hull(1),40,10,wood(p.w));k.weave(hull(.93),40,10,wood(p.wl),true);k.weave((u,v)=>{const q=(u*2-1)*.74;return [q*X,.31,(1-v*2)*w(q)*(.86-.2*Math.abs(q))]},24,2,wood(p.wl));
  for(const s of sides){line(k,Array.from({length:27},(_,i)=>{const q=i/13-1;return [q*X,top(q)+.012,s*w(q)]}),.03,G,54);line(k,Array.from({length:21},(_,i)=>{const q=(i/10-1)*.9;return [q*X,top(q)-.13,s*(w(q)*.965+.01)]}),.012,[p.a,'satin'],40);for(let i=0;i<9;i++){const q=(i-4)*.17;k.at(q*X,top(q)-.16,s*w(q)*.955,{ry:s>0?0:pi},()=>k.slab(0,0,.0,'flower',.12,.12,.03,G,.006))}
   // A lotus and a lamp at the tip of each end.
   k.at(s*1.47,.92,0,()=>{line(k,[[-s*.06,0,0],[s*.05,.12,0],[-s*.02,.25,0],[-s*.12,.2,0]],.036,G,12,{end:.016});k.ball(-s*.12,.14,0,.018,.018,.018,G,7);k.rod(-s*.12,-.02,0,-s*.12,.14,0,.004,G,{s:4});k.ball(-s*.12,-.1,0,.085,.1,.085,glow(0xffb45e),14);for(const y of [-.19,-.01])k.cyl(-s*.12,y,0,.045,.022,G,{s:12});k.halo(-s*.12,-.1,0,.55,0xffb866)})}
  // A roof of two curved tiers on red posts.
  for(const s of sides)for(const q of sides){k.rod(s*.6,.31,q*.4,s*.6,1.74,q*.4,.032,satin(p.a),{s:10});for(const y of [.36,1.66])ring(k,s*.6,y,q*.4,.036,.012,G,14);k.at(s*.72,1.54,q*.47,()=>{k.move(0,.2,0,{axis:'z',sway:.07,rate:1.1,phase:s+q},()=>{k.rod(0,-.12,0,0,0,0,.004,G,{s:4});k.ball(0,-.2,0,.075,.085,.075,glow(0xff8a4a),12);for(const y of [-.29,-.13])k.cyl(0,y,0,.036,.02,G,{s:10});k.rod(0,-.4,0,0,-.29,0,.012,satin(0xffc94f),{s:5});k.halo(0,-.2,0,.42,0xffa05c)})})}
  const roof=(y,a,b,h)=>{k.weave((u,v)=>{const t=u*tau,m=Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t))),e=.86+.14/m,r=(1-v)**1.35*.92+.08;return [Math.sin(t)*a*e*r,y+h*v+.1*(1-v)**5*(e-.86)*7,Math.cos(t)*b*e*r]},40,7,satin(0x2f8f8a));for(const s of sides)for(const q of sides){line(k,Array.from({length:7},(_,i)=>{const v=i/6,r=(1-v)**1.35*.92+.08;return [s*a*.75*r,y+h*v+.1*(1-v)**5*1.4+.01,q*b*.75*r]}),.017,G,12);k.ball(s*a*.77,y+.17,q*b*.77,.026,.026,.026,G,8)}};
  k.box(0,1.72,0,1.36,.05,.94,G,.012);roof(1.76,.95,.72,.3);k.box(0,2.02,0,.56,.12,.36,satin(p.a),.012);roof(2.12,.46,.34,.22);k.ball(0,2.38,0,.05,.05,.05,G,10);k.ball(0,2.46,0,.04,.055,.04,glow(0xffe08a),10);k.weave((u,v)=>{const t=u*tau;return [Math.sin(t)*.92,1.71,Math.cos(t)*.68*(.2+.8*v)]},24,2,satin(0xffe6b8),true);
  // A bench with silk cushions.
  k.box(0,.31,-.08,1.06,.1,.46,wood(p.wd),.02);k.pad(0,.4,-.08,1.04,.13,.46,cloth(p.a),.32,18);k.box(0,.42,-.33,1.06,.44,.05,wood(p.wd),.015);for(const x of [-.27,.27]){k.pad(x,.52,-.26,.46,.32,.1,cloth(shade(p.a,.25)),.4,14);k.slab(x,.68,-.205,'flower',.12,.12,.014,G,.003)}
  k.at(-.98,.31,.02,()=>{for(let i=0;i<9;i++)smallRose(k,Math.sin(i*2.4)*.09,.08+.03*(i%3),Math.cos(i*2.4)*.09,.07,[0xffb3d0,0xffffff,0xffd98a][i%3],{rx:.4*Math.cos(i*2.4),rz:-.4*Math.sin(i*2.4)})});k.at(.98,.31,0,()=>{k.cyl(0,0,0,.12,.18,wood(p.w),{s:16});k.lathe(0,.18,0,[[0,0],[.05,0],[.06,.07],[.03,.1],[0,.1]],pearl(0xffffff),14)});
  // Lotus lamps drift around.
  [[-1.15,.72,0xff9fc4],[1.12,.74,0xffffff],[-1.2,-.62,0xffd98a],[1.2,-.6,0xff9fc4],[.1,.84,0xffc2dc]].forEach(([x,z,c],i)=>k.move(x,.06,z,{ride:[.05,0,.04],spin:.05,bob:.008,phase:i*1.7},()=>{lily(k,0,0,0,.14,c,{look:'soft'});k.halo(0,.08,0,.34,0xffd08a)}));for(const [x,z,r] of [[-.75,.8,.11],[.7,.84,.1],[-.8,-.8,.1],[.72,-.8,.12],[1.42,.18,.08]])pad(k,x,.045,z,r);k.halo(0,1.1,0,1.1,0xffb870);k.stars(8,2.6,1.8,1.4,0xfff0c4,.08)
 }],
 yprism:[0xc7b4ff,0,(k,p)=>{
  // Roots and a trunk of cut crystal.
  k.lathe(0,0,0,[[0,0],[1.18,0],[1.1,.06],[.72,.15],[.3,.2],[0,.21]],[0x7cc79a,'cloth'],34);for(let i=0;i<9;i++){const a=i/9*tau+.2,r=.62+.2*(i%2),c=rainbow[i%7];spike(k,Math.sin(a)*r,.08,Math.cos(a)*r,.07,.3+.12*(i%3),shade(c,.35),{rx:.3*Math.cos(a),rz:-.3*Math.sin(a)});spike(k,Math.sin(a+.16)*r*1.1,.05,Math.cos(a+.16)*r*1.1,.045,.17,shade(c,.55),{rx:.45*Math.cos(a),rz:-.45*Math.sin(a)})}
  const bark=ice(shade(p.a,.2)),knots=[[0,.1,0],[.1,.55,.04],[-.06,1.05,-.03],[.05,1.55,.03]];k.tube(knots,.22,bark,{steps:9,s:6,end:.13});k.tube(knots.map(([x,y,z])=>[x*1.0,y,z]),.09,glow(shade(p.a,.4)),{steps:8,s:5,end:.05});for(let i=0;i<7;i++){const a=i/7*tau;k.tube([[Math.sin(a)*.13,.36,Math.cos(a)*.13],[Math.sin(a)*.32,.16,Math.cos(a)*.32],[Math.sin(a+.2)*.6,.08,Math.cos(a+.2)*.6]],.085,bark,{steps:5,s:5,end:.02})}
  const leafy=(k,x,y,z,b,q,u,w,c)=>k.at(x,y,z,{ry:b,rx:0},()=>k.at(0,0,0,{rx:Math.atan2(q,u*.9+.35)},()=>cut(k,0,0,0,[[0,-w*1.7],[w,-w*.2],[w*.62,w*1.1],[0,w*2.1]],c,{n:5})));
  // Each bough holds one colour of the rainbow.
  for(let i=0;i<7;i++){
   const a=i/7*tau,c=rainbow[i],R=.86,y=2.02+.16*(i%2),x=Math.sin(a)*R,z=Math.cos(a)*R;k.tube([[.04,1.35+.05*(i%3),.02],[x*.45,1.72,z*.45],[x,y,z]],.075,bark,{steps:6,s:5,end:.03});
   for(let j=0;j<38;j++){const u=1-(j+.5)/38*1.75,q=Math.sqrt(Math.max(0,1-u*u)),b=j*2.4+i,r=.43*(.8+.2*(j%3)/2);leafy(k,x+Math.sin(b)*q*r,y+.1+u*r*.82,z+Math.cos(b)*q*r,b,q,u,.05+.012*(j%3),[c,shade(c,.22),shade(c,.5),j%5?shade(c,.35):0xffffff])}
   k.ball(x,y+.08,z,.17,.15,.17,glow(shade(c,-.02)),9);k.halo(x,y+.1,z,.78,c);
   k.move(x*1.18,y-.16,z*1.18,{axis:i%2?'x':'z',sway:.12,rate:1,phase:i},()=>{const l=.2+.08*(i%3);k.rod(0,-l,0,0,0,0,.004,G,{s:4});drop(k,0,-l,0,.05,[c,shade(c,.5),0xffffff]);k.halo(0,-l-.09,0,.1,0xffffff,true)})
  }
  // The crown.
  for(let j=0;j<96;j++){const u=1-(j+.5)/96*1.6,q=Math.sqrt(Math.max(0,1-u*u)),b=j*2.4,c=rainbow[Math.floor((((b/tau)%1)+1)%1*7)];const r=.62*(.84+.16*(j%3)/2);leafy(k,Math.sin(b)*q*r,2.72+u*r*.9,Math.cos(b)*q*r,b,q,u,.056+.014*(j%3),[c,shade(c,.25),shade(c,.55),j%5?shade(c,.35):0xffffff])}k.ball(0,2.68,0,.27,.27,.27,glow(shade(p.a,-.04)),11);star(k,0,3.44,0,.15,fire,{look:'glow'});k.halo(0,2.8,0,1.5,p.a);k.halo(0,3.44,0,.55,0xffffff);
  // Lights that circle the tree.
  rainbow.forEach((c,i)=>k.move(0,1.05+.24*i,0,{ride:[1.2-.06*i,0,0],spin:.045*(i%2?1:-1),phase:i*.9,bob:.08,beat:1.1},()=>{k.ball(0,0,0,.034,.034,.034,glow(shade(c,.4)),7);k.halo(0,0,0,.24,c)}));k.stars(18,2.5,2.6,2.5,0xffffff,.12)
 }],
 yorangery:[0xff9fc0,0,(k,p)=>{
  const w=1.6,d=1.24,h=1.55,frame=[0xffffff,'pearl'],pane=glass(0xd4f0ff);
  k.box(0,0,0,3.4,.1,2.7,marble,.025);k.box(0,.095,0,3.24,.02,2.54,G,.006);for(let i=0;i<8;i++)for(let j=0;j<6;j++)k.box(-1.36+i*.39,.105,-.97+j*.39,.375,.014,.375,satin((i+j)%2?0xfff3ea:shade(p.a,.72)),.002);
  // Low walls with a doorway in front, then posts, panes and gold rails.
  k.box(0,.1,-d,w*2,.34,.1,marble,.015);for(const s of sides){k.box(s*w,.1,0,.1,.34,d*2,marble,.015);k.box(s*1.08,.1,d,1.04,.34,.1,marble,.015)}
  const post=(x,z)=>{k.box(x,.1,z,.075,h-.1,.075,frame,.012);k.box(x,h-.06,z,.11,.05,.11,G,.01)};for(const s of sides){for(const z of [-d,-d/3,d/3,d])post(s*w,z);post(s*.56,d);post(s*.56,-d)}
  k.box(0,.44,-d,w*2,.03,.13,G,.008);for(const s of sides){k.box(s*w,.44,0,.13,.03,d*2,G,.008);k.box(s*1.08,.44,d,1.04,.03,.13,G,.008);k.box(s*w,.47,0,.012,h-.5,d*2-.08,pane,.002);k.box(s*1.08,.47,d,.98,h-.5,.012,pane,.002)}k.box(0,.47,-d,w*2-.06,h-.5,.012,pane,.002);
  for(const z of [-d,d])k.box(0,h-.02,z,w*2+.1,.07,.1,frame,.015);for(const s of sides)k.box(s*w,h-.02,0,.1,.07,d*2+.1,frame,.015);
  // The roof swells like a bell over ribs of white and gold.
  const at=(t,v)=>{const m=Math.max(Math.abs(Math.sin(t))/w,Math.abs(Math.cos(t))/d),e=Math.min(1/m,1.72),r=(Math.cos(v*pi/2)*.86+.14*(1-v));return [Math.sin(t)*e*r,h+.05+1.05*Math.sin(v*pi/2)**.9,Math.cos(t)*e*r]},N=16;
  k.weave((u,v)=>at(u*tau,v*.9),48,8,pane);for(let i=0;i<N;i++)line(k,Array.from({length:8},(_,j)=>at((i+.5)/N*tau,j/7*.9)),i%2?.014:.022,i%2?G:frame,14);for(const v of [.3,.62])k.tube(Array.from({length:49},(_,i)=>at(i/48*tau,v)),.012,G,{steps:80,s:5});
  k.at(0,2.56,0,()=>{k.cyl(0,-.04,0,.34,.06,G,{s:28});k.cyl(0,.02,0,.27,.2,glow(0xfff0cc),{s:20});around(8,.28,(x,z)=>k.rod(x,0,z,x,.23,z,.014,frame,{s:6}));k.lathe(0,.22,0,[[.35,0],[.3,.05],[.16,.14],[.05,.24],[0,.26]],satin(p.a),24);k.hoop(0,.23,0,.35,.014,G,{lie:true,s:32});star(k,0,.55,0,.09,0xffe08a,{look:'glow'});k.halo(0,.15,0,.8,0xffe3a8)});
  // Doors that stand open under a crown of roses.
  for(const s of sides)k.at(s*.52,.1,d+.03,{ry:s*-.9},()=>{const o=-s;k.box(o*.24,.0,0,.48,.06,.04,frame,.01);k.box(o*.24,1.3,0,.48,.05,.04,frame,.01);for(const x of [.02,.46])k.box(o*x,0,0,.045,1.35,.04,frame,.01);k.box(o*.24,.06,0,.42,1.24,.012,pane,.002);k.box(o*.24,.62,0,.42,.024,.03,G,.005);k.ball(o*.4,.68,.03,.026,.026,.026,G,8)});
  for(let i=0;i<19;i++){const t=i/18*pi,x=Math.cos(t)*.68,y=h-.02+Math.sin(t)*.36;smallRose(k,x,y,d+.1,.075+.02*(i%2),[p.a,0xffffff,shade(p.a,.4)][i%3],{rx:1.3});if(i%2)k.leaf(x,y,d+.08,.17,.07,t*2,.3,[leaf1,leaf2][i%4>>1],.5)}
  // Inside: a lemon tree, beds of flowers and hanging lamps.
  k.at(0,.12,-.42,()=>{k.lathe(0,0,0,[[0,0],[.24,0],[.3,.3],[.33,.34],[.27,.34],[0,.3]],pearl(0xffffff),24);ring(k,0,.32,0,.32,.014,G);k.tube([[0,.3,0],[.03,.7,.02],[-.02,1.05,0]],.045,wood(0x8a5f3e),{steps:8,s:8,end:.03});k.crown(0,1.3,0,[[0,.12,0,.36],[.26,0,.1,.26,-.08],[-.26,.02,.06,.27,-.05],[.05,-.02,.27,.25,.06],[-.04,0,-.26,.25,-.1],[0,.34,.02,.25,.12]],leaf2,12);for(let i=0;i<13;i++){const a=i*2.4,u=.5-i*.085,q=Math.sqrt(1-u*u)*.47;k.ball(Math.sin(a)*q,1.38+u*.42,Math.cos(a)*q,.055,.065,.055,gloss(i%3?0xffc53c:0xff9b3c),8)}});
  for(const s of sides)for(let j=0;j<3;j++)k.at(s*1.3,.12,-.8+j*.72,()=>{k.box(0,0,0,.36,.2,.6,wood(0x9a6b45),.02);k.box(0,.2,0,.38,.02,.62,G,.006);for(let i=0;i<10;i++){const x=(i%3-1)*.11,z=(Math.floor(i/3)-1.2)*.16,y=.34+.09*((i*5)%4)/2,c=[p.a,0xffffff,0xc9a4ff,0xffd35c,0x8fd0ff][(i+j*2)%5];k.rod(x,.2,z,x,y,z,.008,leaf2,{s:5});k.bloom(x,y,z,.07,c,0xffd45e,6,{rx:.3})}for(let i=0;i<8;i++)k.leaf(0,.2,(i-3.5)*.07,.24,.06,i*2.1,.8,[leaf1,leaf3][i%2],.7)});
  [[-.75,.35],[.75,.35],[-.55,-.6],[.55,-.6],[0,.62]].forEach(([x,z],i)=>k.move(x,2.0+.1*(i%2),z,{axis:i%2?'x':'z',sway:.06,rate:.9,phase:i},()=>{const l=.3+.12*(i%3);k.rod(0,-l,0,0,.1,0,.004,G,{s:4});k.ball(0,-l-.08,0,.08,.08,.08,glow(0xfff0c4),12);k.hoop(0,-l-.08,0,.1,.007,G,{lie:true,s:18});k.halo(0,-l-.08,0,.55,0xffe0a0)}));
  // Butterflies and a doorstep with pots.
  [[.5,1.2,.4,0x8fd8ff],[-.6,1.4,.1,0xffb3e0]].forEach(([x,y,z,c],i)=>k.move(x,y,z,{ride:[.3,0,.2],spin:.08,bob:.1,phase:i*3},()=>{for(const s of sides)k.at(0,0,0,{rz:s*.6},()=>both(k,(u,v)=>[s*v*.13,0,(u-.5)*.15*Math.sin(pi*(.2+.7*v))],4,3,soft(c)));k.ball(0,0,0,.01,.01,.045,K,6)}));
  for(const s of sides)k.at(s*.92,.1,d+.2-.04,{s:.8},()=>{k.lathe(0,0,0,[[0,0],[.1,0],[.13,.17],[.11,.19],[0,.16]],G,16);for(let i=0;i<11;i++)smallRose(k,Math.sin(i*2.4)*.085,.21+.04*(i%3),Math.cos(i*2.4)*.085,.065,[p.a,0xffffff,shade(p.a,.4)][i%3],{rx:.5*Math.cos(i*2.4),rz:-.5*Math.sin(i*2.4)})});k.halo(0,1.4,0,1.5,0xffe6b8);k.stars(10,2.8,2.2,2.2,0xffffff,.09)
 }],
 yunicorn:[0xdfe8ff,0,(k,p)=>{
  // A basin of eight lobes with light under the water.
  const lobe=(r,y)=>(u,v)=>{const a=u*tau,q=r*(1+.07*Math.cos(a*8));return [Math.sin(a)*q*v,y,Math.cos(a)*q*v]},wall=(r,y1,y2,o=0)=>(u,v)=>{const a=u*tau,q=(r+o*v)*(1+.07*Math.cos(a*8));return [Math.sin(a)*q,y1+(y2-y1)*v,Math.cos(a)*q]};
  k.weave(wall(1.24,0,.36,.06),96,3,marble);k.weave(wall(1.14,.1,.36),96,2,satin(0xc9e6ff),true);k.weave((u,v)=>{const a=u*tau,q=(1.14+.16*v)*(1+.07*Math.cos(a*8));return [Math.sin(a)*q,.36,Math.cos(a)*q]},96,1,marble,true);k.tube(Array.from({length:97},(_,i)=>{const a=i/96*tau,q=1.3*(1+.07*Math.cos(a*8));return [Math.sin(a)*q,.365,Math.cos(a)*q]}),.018,G,{steps:110,s:5});
  k.weave(lobe(1.14,.12),64,2,[0x3f8fe0,'wet'],true);k.weave(lobe(1.14,.27),64,2,glass(0xa8dcff),true);for(const r of [.5,.78,1.02])ring(k,0,.276,0,r,.006,foam,48);around(16,1.0,(x,z,a,i)=>k.ball(x,.15,z,.035,.014,.035,glow(i%2?0xffe08a:0x9fe4ff),7));
  around(8,1.31,(x,z,a,i)=>{jewel(k,x,.2,z,.045,i%2?0xffa9d8:0x8fc8ff,{ry:a,rx:pi/2});k.halo(x*1.02,.2,z*1.02,.2,i%2?0xffa9d8:0x8fc8ff)});
  // A mound of cloud and a unicorn that rears before the moon.
  k.lathe(0,.1,0,[[0,0],[.5,0],[.46,.2],[.3,.32],[.32,.42],[.42,.5],[.42,.56],[0,.56]],marble,34);ring(k,0,.64,0,.425,.018,G,40);for(const [x,z,r] of [[.24,.16,.15],[-.24,.14,.14],[.05,.28,.16],[-.12,-.24,.16],[.2,-.2,.14],[.0,0,.2]])k.ball(x,.7,z,r,r*.62,r,foam,12);
  k.at(0,1.62,-.3,()=>{crescent(k,.84,.17,glow(0xfff0c4),{nv:44,nu:12,flat:.5});for(let i=0;i<8;i++){const a=pi*(.45+.14*i);k.ball(Math.cos(a)*.85,Math.sin(a)*.85,.08,.026+.012*(i%3),.026+.012*(i%3),.012,soft(0xffe2a0),8)}k.halo(-.3,.1,0,1.5,0xffe6b0)});
  k.at(0,.84,.02,{ry:.95},()=>k.at(0,0,-.2,{rx:-.52,s:.98},()=>{
   k.sculpt('horse',[pearl(p.a),soft(0xc4a4ff),G]);for(const s of sides){k.ball(s*.092,1.54,.665,.018,.026,.022,gloss(K),9);k.ball(s*.1,1.552,.675,.007,.008,.007,glow(0xffffff),6)}
   k.lathe(0,1.63,.64,[[0,0],[.036,0],[.028,.12],[.013,.28],[0,.38]],glow(0xffe08a),10);for(let i=0;i<4;i++)ring(k,0,1.68+i*.07,.64,.029-i*.006,.006,G,10);k.halo(0,1.9,.64,.32,0xffe6a0);k.tube([[.17,1.1,.44],[0,1.06,.53],[-.17,1.1,.44]],.022,G,{steps:8});jewel(k,0,1.03,.56,.04,0xff8fd0,{rx:pi/2});
  }));
  // Water springs in eight arches from the rim, and falls in a veil.
  around(8,1.18,(x,z,a)=>jet(k,[x,.36,z],[x*.42,.5,z*.42],.5,.015));for(let i=0;i<20;i++){const a=i*2.4,r=.45;k.move(Math.sin(a)*r,.62,Math.cos(a)*r,{rise:-.34,rate:.8+.1*(i%3),phase:i*.31},()=>k.ball(0,0,0,.014,.05,.014,glow(0xf2fdff),5))}
  around(4,.86,(x,z,a,i)=>k.move(x,.285,z,{ride:[.05,0,.05],spin:.05,bob:.006,phase:i*2},()=>lily(k,0,0,0,.15,[0xffc2e4,0xffffff][i%2],{look:'soft'})),.5);motes(k,8,.8,.4,1.9,[0xfff0b8,0xffc2ec,0xbfe4ff]);k.halo(0,.4,0,1.3,0x8fd0ff);k.stars(14,2,2.6,1.6,0xffffff,.11)
 }]
 }
}
