import {basins,flumeAt} from './nest-basins.js?v=bbbba097ffe5';
import {terrace} from './nest-terrace.js?v=bbbba097ffe5';
// The shelf "Hồ bơi" of Tổ Ấm: pools that somebody can swim in, and what floats in
// them or stands beside them. They use the brushes of nest-models.js and
// nest-cuts.js. Where the water lies is written in nest-basins.js.
export function pools(brushes){
 const {pi,tau,sides,shade,around,glow,glass,gloss,cloth,wood,G,S,K,W,sun,leaf1,leaf2,leaf3,bark,
 pearl,soft,ice,satin,spike,star,rock,lily,tuft,smallRose}=brushes;
 const teal=0x3cc6e2,deep=0x1f93c8,foam=[0xf4fdff,'soft'],coping=[0xfffaf0,'satin'];
 // The skin of the water: soft waves that mirror the sky.
 const skin=(k,q,y=q.y,c=0x8fe6fa)=>q.shape?
  k.weave((u,v)=>{const a=u*tau,r=v*shoreAt(q,a);return [q.at[0]+Math.sin(a)*r*q.x,y+.014*Math.sin(r*9+a*3),q.at[1]+Math.cos(a)*r*q.z]},40,7,glass(c),true):
  k.weave((u,v)=>[q.at[0]+(u*2-1)*q.x,y+.016*Math.sin(u*q.x*7+v*5)*Math.cos(v*q.z*6-u*3),q.at[1]+(v*2-1)*q.z],26,18,glass(c),true);
 // An angle in the plan of a pond and the bank there. Sine is x and cosine z.
 const shoreAt=(q,a)=>q.shape(Math.atan2(Math.sin(a),Math.cos(a)));
 // Nets of light that drift over the floor of a pool.
 function light(k,q,y,n=4,c=0x9beefa){
  for(let i=0;i<n;i++)k.move(q.at[0],y+.004*i,q.at[1],{ride:[.13,0,.05],spin:.05+.012*i,phase:i*1.7},()=>{
   const z=(i-(n-1)/2)/n*2*(q.z-.3),X=q.x-(q.shape?.95:.32);
   for(const s of [0,1])k.tube(Array.from({length:12},(_,j)=>{const x=(j/11*2-1)*X*(q.shape?1-Math.abs(z)/q.z*.42:1);return [x,0,z+(s?-1:1)*.12*Math.sin(j*1.35+i)+.05*Math.sin(j*2.9)]}),.007,soft(c),{steps:26,s:3})
  })
 }
 // Glints that wander over the water.
 const glints=(k,q,n=6)=>{for(let i=0;i<n;i++){const a=i*2.4,r=.35+.45*((i*5)%7)/7;k.move(q.at[0]+Math.sin(a)*r*q.x,q.y+.024,q.at[1]+Math.cos(a)*r*q.z,{pulse:.35,rate:1.3,phase:i},()=>k.hoop(0,0,0,.07+.03*(i%3),.0045,ice(0xe8fbff),{lie:true,s:12}))}};
 // Deck boards on both sides of a square basin, its walls and its tiled floor.
 function basin(k,q,[x0,x1,z0,z1],{deck,h=q.y+.07,floor=teal,tile=deep,band=0xffffff,lamp=0xfff4c4}={}){
  const a=q.at[0]-q.x,b=q.at[0]+q.x,c=q.at[1]-q.z,d=q.at[1]+q.z;
  for(const [l,r,f,n] of [[x0,a,z0,z1],[b,x1,z0,z1],[a,b,z0,c],[a,b,d,z1]])if(r-l>.03&&n-f>.03)k.box((l+r)/2,0,(f+n)/2,r-l,h,n-f,deck,.02);
  k.box(q.at[0],.02,q.at[1],q.x*2,.05,q.z*2,soft(floor),.002);
  // Walls of small tiles with a pale line at the edge of the water.
  for(const [x,z,w,t] of [[a+.02,q.at[1],.04,q.z*2],[b-.02,q.at[1],.04,q.z*2],[q.at[0],c+.02,q.x*2,.04],[q.at[0],d-.02,q.x*2,.04]]){k.box(x,.05,z,w,h-.16,t,soft(tile),.002);k.box(x,h-.13,z,w+.004,.07,t+.004,gloss(band),.002)}
  // A rounded edge all the way round.
  for(const s of [c-.05,d+.05])k.box(q.at[0],h-.02,s,q.x*2+.26,.06,.17,coping,.028);for(const s of [a-.05,b+.05])k.box(s,h-.02,q.at[1],.17,.06,q.z*2+.26,coping,.028);
  if(lamp)for(const s of sides)for(let i=0;i<3;i++){const x=q.at[0]+(i-1)*q.x*.62;k.at(x,.27,q.at[1]+s*(q.z-.045),{ry:s>0?pi:0},()=>{k.at(0,0,0,{rx:pi/2},()=>{k.cyl(0,-.01,0,.075,.02,S,{s:14});k.cyl(0,.008,0,.055,.012,glow(lamp),{s:14})})});k.halo(x,.36,q.at[1]+s*(q.z-.2),.7,0xa8f4ff)}
 }
 const slats=(k,x0,x1,z0,z1,y,c,n)=>{const w=(z1-z0)/n;for(let i=0;i<n;i++)k.box((x0+x1)/2,y,z0+w*(i+.5),x1-x0-.02,.024,w-.014,wood(shade(c,i%3===1?.07:i%3===2?-.05:0)),.006)};
 const steps=(k,x,z,w,h,c,n=3,ry=0)=>k.at(x,0,z,{ry},()=>{for(let i=0;i<n;i++)k.box(0,0,.12+i*.2,w,h*(1-(i+1)/(n+1)),.22,c,.02)});
 // Handrails that go down into the water.
 const rail=(k,x,z,y,ry=0)=>k.at(x,y,z,{ry},()=>{for(const s of sides)k.tube([[s*.21,-.42,-.16],[s*.21,.05,-.16],[s*.21,.44,-.1],[s*.21,.52,.08],[s*.21,.36,.24],[s*.21,.0,.27]],.02,S,{steps:18,s:7});for(let i=0;i<2;i++)k.box(0,-.17-i*.19,-.16,.42,.03,.09,S,.008)});
 // A palm: a ringed trunk that leans, folded leaves and coconuts.
 function palm(k,x,z,h,{lean=.35,ry=0,r=.1,leaf=.95,n=9,lights=0,y=0}={}){
  k.at(x,y,z,{ry},()=>{
   const at=t=>[lean*t*t,h*t,0];k.tube(Array.from({length:7},(_,i)=>at(i/6)),r,bark,{steps:14,s:9,end:r*.62});
   const m=Math.round(h*5);for(let i=1;i<m;i++){const [a,b]=at(i/m);k.hoop(a,b,0,r*(1.04-.36*i/m),.012,shade(bark,i%2?.16:-.12),{lie:true,s:11})}
   const [a,b]=at(1);k.ball(a,b,0,r*.9,r*.8,r*.9,leaf2,9);
   for(let i=0;i<n;i++){const t=i/n*tau,up=i%2?.55:.95,c=[leaf1,leaf2,leaf3][i%3];k.at(a,b,0,{ry:t},()=>{
    const p=j=>{const u=j/9;return [0,leaf*(Math.sin(up)*u-.95*u*u),leaf*(Math.cos(up*.6)*u)]};k.tube([0,3,6,9].map(p),.013,shade(c,-.18),{steps:8,s:4,end:.004});
    for(let j=1;j<13;j++){const [,yy,zz]=p(j*.75),l=leaf*.4*Math.sin(pi*(.14+.8*j/13));for(const s of sides)k.face([[0,yy+.012,zz],[s*l*.5,yy-l*.1,zz+l*.42],[s*l,yy-l*.55,zz+l*.72],[s*l*.42,yy-l*.16,zz+l*.2]],[shade(c,j%2?.06:-.05),'satin'],true)}
   })}
   for(let i=0;i<4;i++){const t=i*1.6;k.ball(a+Math.sin(t)*r*1.15,b-r*.9,Math.cos(t)*r*1.15,r*.72,r*.8,r*.72,i%2?0x7a4a2c:0x8f5b34,9)}
   if(lights)for(let i=0;i<lights;i++){const t=i/lights,g=t*tau*5,[c,d]=at(.04+t*.9),q=r*(1.12-.36*t);k.ball(c+Math.sin(g)*q,d,Math.cos(g)*q,.021,.025,.021,glow([0xffe08a,0xffa9cf,0x9fe8ff][i%3]),6)}
  })
 }
 // Water that falls over an edge: threads and drops that run down.
 const veil=(k,x,z,w,y1,y2,out=.28,n=9)=>{
  const f=q=>(u,v)=>[x+(u-.5)*w*(1+.1*v),y1+(y2-y1)*(v<.14?v*.22:.03+(v-.14)/.86*.97),z+out*Math.min(1,v*2.4)**.6+q+.016*Math.sin(u*21)];
  k.weave(f(0),12,9,[0x9fe6f8,'gem'],true);k.weave(f(.03),12,9,glass(0xffffff),true);
  for(let i=0;i<n;i++)k.move(x+(i/(n-1)-.5)*w*.94,y1-.04,z+out+.05,{rise:y2-y1+.04,rate:.8+.08*(i%3),phase:i*.37},()=>k.ball(0,0,0,.02,.12,.013,glow(0xf2fdff),5));
  for(let i=0;i<5;i++)k.ball(x+(i-2)/2*w*.5,y2+.015,z+out+.06,.1,.045,.08,foam,8)
 };
 // A jet: beads of water that follow the bow from one spot to another.
 const arc=(k,[x0,y0,z0],[x1,y1,z1],h,{r=.02,c=0xdff8ff,n=5,drops=3}={})=>{
  const at=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t+4*h*t*(1-t),z0+(z1-z0)*t];k.tube(Array.from({length:n+2},(_,i)=>at(i/(n+1))),r,ice(c),{steps:14,s:6,end:r*.62});
  for(let i=0;i<drops;i++){const p=at((i+.7)/(drops+.4));k.ball(p[0]+.02*(i%2?1:-1),p[1]+.03,p[2],r*.75,r*.95,r*.75,foam,6)}
  for(let i=0;i<4;i++){const a=i*1.6;k.ball(x1+Math.sin(a)*.05,y1+.02,z1+Math.cos(a)*.05,.035,.03,.035,foam,6)}
 };
 // A sun chair: slats on a frame, a thick mat and a small roll for the neck.
 function sunbed(k,x,y,z,c,w,{ry=0,l=1.75}={}){
  k.at(x,y,z,{ry},()=>{
   for(const s of sides){k.box(s*.31,.17,.12,.045,.06,l*.74,wood(w),.012);for(const q of [-.42,.7])k.box(s*.31,0,q,.05,.19,.05,wood(shade(w,-.12)),.01)}
   k.pad(0,.2,.28,.62,.17,l*.67,cloth(c),.18,18);for(let i=0;i<4;i++)k.box(0,.362,-.13+i*.28,.6,.012,.026,cloth(shade(c,.4)),.004);
   k.at(0,.24,-.28,{rx:.62},()=>k.pad(0,0,-.32,.62,.15,.68,cloth(c),.18,18));k.at(0,.7,-.72,{rx:.62},()=>k.pad(0,-.05,0,.5,.12,.17,cloth(W),.45,14))
  })
 }
 // A parasol with scallops and a pale rib in every second field.
 function parasol(k,x,y,z,h,r,c,c2=W,{tilt=0}={}){
  k.at(x,y,z,()=>{k.cyl(0,0,0,.2,.06,wood(0xe9dcc4),{s:16});k.rod(0,.04,0,0,h,0,.026,wood(0xc08a55),{s:8});k.at(0,h-.02,0,{rx:tilt},()=>{
   const n=10;for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,m=(a+b)/2,q=i%2?c2:c,p=(t,s)=>[Math.sin(t)*s,.1+(1-s/r)*r*.36,Math.cos(t)*s];
    for(const [f,g] of [[0,.55],[.55,1]]){k.face([p(a,f*r||.001),p(a,g*r),p(b,g*r),p(b,f*r||.001)],cloth(shade(q,f?0:.08)),true)}
    k.at(Math.sin(m)*r*.955,.1,Math.cos(m)*r*.955,{ry:m},()=>k.ball(0,-.02,0,Math.sin(pi/n)*r*.98,.085,.014,cloth(q),9))
   }
   k.ball(0,.1+r*.36,0,.045,.06,.045,G,9)})})
 }
 // A float for the arms of a swimmer.
 const tubeRing=(k,y,R,r,c,c2,n=8)=>{for(let i=0;i<n;i++)k.hoop(0,y,0,R,r,gloss(i%2?c2:c),{lie:true,s:6,arc:tau/n,from:i/n*tau});for(const s of sides)k.ball(s*(R*.72),y+r*.92,R*.7*s,.02,.016,.02,W,6)};
 return {
 ...terrace({...brushes,skin,light,glints,slats,steps,arc,foam}),
 // ---- Pools ----------------------------------------------------------------------
 wpool:[0xff8fb0,0xd9a469,(k,p)=>{
  const q=basins.wpool;basin(k,q,[-3,3,-2.1,2.1],{deck:[0xf6efe2,'satin']});slats(k,-2.98,-2.24,-2.08,2.08,.57,p.w,16);
  // Lanes on the floor, and a flower of mosaic.
  for(const z of [-.55,.55])k.box(q.at[0],.066,z,q.x*2-.5,.012,.1,soft(shade(deep,-.12)),.002);
  k.at(q.at[0]+.1,.078,0,()=>{for(let i=0;i<8;i++){const a=i/8*tau;k.at(Math.sin(a)*.3,0,Math.cos(a)*.3,{ry:a},()=>k.ball(0,0,0,.1,.008,.2,soft(i%2?p.a:0xffd35c),9))}k.cyl(0,0,0,.13,.014,soft(0xffffff),{s:16})});
  light(k,q,.1);skin(k,q);glints(k,q);
  steps(k,1.7,2.1,1,.57,[0xfffaf0,'satin'],2);rail(k,1.7,q.z+.02,.57);rail(k,-.9,-q.z-.02,.57,pi);
  // The board: a striped plank that hangs over the water.
  k.box(-2.72,.57,0,.46,.3,.5,gloss(W),.05);k.box(-2.72,.86,0,.5,.04,.54,G,.012);k.box(-2.25,.93,0,1.42,.05,.44,gloss(p.a),.02);for(let i=0;i<5;i++)k.box(-2.7+i*.26,.978,0,.1,.008,.42,cloth(W),.002);
  for(const s of sides){k.tube([[-2.92,.9,s*.25],[-2.92,1.4,s*.25],[-2.82,1.5,s*.25],[-2.4,1.5,s*.25],[-2.3,1.4,s*.25],[-2.3,.95,s*.25]],.02,S,{steps:20,s:7})}
  // Towels, a flower pot and a life ring make it a family's pool.
  for(let i=0;i<3;i++)k.pad(-2.62,.6+i*.07,1.62,.42,.09,.3,cloth([p.a,W,0x8fd8f0][i]),.3,14);
  k.at(-2.62,.6,-1.62,()=>{k.lathe(0,0,0,[[0,0],[.15,0],[.2,.2],[.22,.3],[.17,.3],[0,.24]],gloss(W),18);k.crown(0,.3,0,[[0,.1,0,.2],[.14,.06,.05,.13],[-.13,.05,.03,.14]],leaf1,9);for(let i=0;i<7;i++){const a=i*2.4;k.bloom(Math.sin(a)*.17,.45-.02*(i%3),Math.cos(a)*.17,.075,i%2?p.a:0xffffff,sun,5,{rx:.6*Math.cos(a),rz:-.6*Math.sin(a)})}});
  k.at(2.985,.33,-.9,{ry:pi/2},()=>{for(let i=0;i<8;i++)k.hoop(0,0,0,.2,.05,gloss(i%2?W:0xff5f6d),{s:5,arc:tau/8,from:i/8*tau})});
  for(let i=0;i<5;i++)k.at(-1.9+i*.72,.3,2.106,()=>{k.slab(0,0,0,i%2?'star':'heart',.2,.2,.02,gloss(i%2?0xffd35c:p.a))});k.halo(q.at[0],.7,0,1.9,0x9ff2ff)
 }],
 wslide:[0xffb81f,0,(k,p)=>{
  const q=basins.wslide;basin(k,q,[-1.22,3.2,-2.2,2.2],{deck:[0xeaf6fb,'satin'],tile:0x2a7fd0});
  k.box(-2.2,0,0,2,.06,5,[0xf6e6c4,'matte'],.02);for(let i=0;i<9;i++)k.ball(-3+((i*7)%9)*.19,.06,1.3+((i*5)%7)*.16,.05,.02,.05,i%2?0xffc9d6:W,6);
  for(let i=0;i<6;i++){const a=i/6*tau;k.at(q.at[0]+Math.sin(a)*.8,.078,Math.cos(a)*.8,{rx:-pi/2,rz:-a},()=>k.slab(0,0,0,'star',.5,.5,.01,soft([0xff7fa8,0xffd35c,0xffffff][i%3]),0))}
  light(k,q,.1);skin(k,q);glints(k,q);
  // The tower: a post, a stair, a platform with a striped roof.
  const x=-1.9,z=-.1;k.cyl(x,.04,z,.13,2.34,gloss(W),{s:16});for(let i=0;i<7;i++)k.at(x,.2+i*.3,z,{rz:.35},()=>k.hoop(0,0,0,.137,.03,gloss([0xff5f8f,0x35b6f0,p.a][i%3]),{lie:true,s:16}));star(k,x,2.58,z,.2,0xffd34d,{look:'gloss'});
  const n=9;for(let i=0;i<n;i++)k.box(-2.85,.1+i*2/n,-2.38+i*1.02/n,.66,.05,.24,gloss(i%2?0x35b6f0:p.a),.014);
  for(const s of sides){k.rod(-2.85+s*.35,.02,-2.46,-2.85+s*.35,2.1,-1.36,.035,gloss(W));k.tube([[-2.85+s*.35,.02,-2.46],[-2.85+s*.35,.75,-2.46],[-2.85+s*.35,2.78,-1.4],[-2.85+s*.35,2.78,-.5],[-2.85+s*.35,2.2,-.42]],.03,gloss(0xff5f8f),{steps:26,s:8})}
  k.box(-2.85,2.06,-.87,.82,.06,.96,gloss(W),.02);for(const a of sides)for(const b of [-1.28,-.46])k.rod(-2.85+a*.37,.02,b,-2.85+a*.37,3.5,b,.036,gloss(a*b>0?0x35b6f0:W));
  k.at(-2.85,3.44,-.87,{s:1.24},()=>{for(let i=0;i<8;i++){const a=(i-.5)/8*tau+pi/8,b=a+tau/8,f=t=>[Math.sin(t)*.52,0,Math.cos(t)*.52];k.face([f(a),f(b),[0,.2,0]],cloth(i%2?0xff5f8f:W),true)}k.ball(0,.21,0,.05,.05,.05,G,8)});
  // The flume, an open trough with thick lips.
  const N=46,across=(t,u)=>{const o=flumeAt(t),a=(u*2-1)*1.75,s=Math.sin(a)*.34,h=.3-Math.cos(a)*.3;return [o.x+Math.cos(o.yaw)*s,o.y+h-.02,o.z-Math.sin(o.yaw)*s]};
  k.weave((u,v)=>across(v,u),12,N,gloss(p.a),true);k.weave((u,v)=>{const a=across(v,u);return [a[0],a[1]-.035,a[2]]},12,N,gloss(p.ad));
  for(const u of [0,1])k.tube(Array.from({length:30},(_,i)=>across(i/29,u)),.04,gloss(W),{steps:58,s:7});
  k.weave((u,v)=>{const a=across(v,.3+u*.4);return [a[0],a[1]+.02+.008*Math.sin(v*70),a[2]]},4,N,ice(0xa8ecff),true);
  for(let i=1;i<5;i++){const o=flumeAt(i/5.6);k.rod(x,o.y-.12,z,o.x,o.y-.04,o.z,.03,gloss(W))}
  k.rod(-1.35,.04,.85,-1.35,.72,.85,.05,gloss(W));for(let i=0;i<5;i++){const a=i*1.3;k.ball(-.55+Math.sin(a)*.18,q.y+.03,.85+Math.cos(a)*.16,.08,.045,.08,foam,8)}
  steps(k,1.9,2.2,1,.59,[0xfffaf0,'satin'],2);rail(k,1.9,q.z+.05,.59);
  // A mushroom that rains into the shallow end.
  k.at(2.15,.05,-1.15,()=>{k.cyl(0,0,0,.09,1.55,gloss(W),{s:12});k.lathe(0,1.42,0,[[.1,0],[.66,.02],[.7,.1],[.6,.28],[.34,.42],[0,.47]],gloss(0xff5f8f),26);for(const [a,r] of [[.2,.42],[1.5,.45],[2.8,.4],[4.1,.46],[5.3,.4],[0,0]])k.ball(Math.sin(a)*r,1.42+.44-r*r*.95,Math.cos(a)*r,.09,.035,.09,W,9);for(let i=0;i<12;i++){const a=i/12*tau;k.rod(Math.sin(a)*.64,.48,Math.cos(a)*.64,Math.sin(a)*.64,1.44,Math.cos(a)*.64,.009,ice(0xdff8ff),{s:4})}for(let i=0;i<5;i++)k.move(0,1.4,0,{rise:-.92,rate:.9,phase:i*.2},()=>around(6,.64,(a,b)=>k.ball(a,0,b,.018,.07,.018,glow(0xf2fdff),5),i))});k.halo(q.at[0],.7,0,1.9,0x9ff2ff)
 }],
 wlagoon:[0xff7fa8,0,(k,p)=>{
  const q=basins.wlagoon,edge=(a,r=1)=>[q.at[0]+Math.sin(a)*q.x*r*shoreAt(q,a),q.at[1]+Math.cos(a)*q.z*r*shoreAt(q,a)],sand=0xf6dfae;
  // Banks of sand and moss around the pond, open in the middle.
  const bank=(r1,y1,r2,y2,c)=>k.weave((u,v)=>{const a=u*tau,r=r1+(r2-r1)*v,[x,z]=edge(a,r);return [Math.max(-3.18,Math.min(3.18,x)),y1+(y2-y1)*v,Math.max(-2.48,Math.min(2.48,z))]},52,3,c);
  bank(1.24,0,1.2,.36,[0x7fb85e,'cloth']);bank(1.2,.36,1.12,.52,[0x93c96c,'cloth']);bank(1.12,.52,1.0,.55,sand);bank(1.0,.55,.96,.06,soft(0x35a9c4));
  k.weave((u,v)=>{const a=u*tau,[x,z]=edge(a,v*.99);return [x,.06+.012*Math.sin(v*9+a*2),z]},44,5,soft(0x49cfe0),true);
  for(let i=0;i<20;i++){const a=i*2.4,[x,z]=edge(a,.25+.62*((i*7)%11)/11);k.ball(x,.075,z,.05+.02*(i%3),.02,.045+.02*(i%2),soft([0xfff0c8,0xffc2d2,0x9fe8f0,0xffffff][i%4]),7)}
  light(k,q,.1,4);skin(k,q,q.y,0x8ff0ee);glints(k,q,5);
  // The cliff with its fall, stepped so that somebody can climb it.
  const stone=[0xb3a698,0xc4b8a8,0xa39788,0xcdc2b2];
  for(const [x,z,r,h,i] of [[.1,-1.95,.62,1.95,0],[-.62,-1.95,.5,1.5,1],[1.1,-1.85,.5,1.62,2],[1.72,-1.72,.46,1.12,3],[2.2,-1.5,.38,.86,0],[-1.2,-1.85,.42,1.02,3],[.1,-1.62,.46,1.3,1]])rock(k,x,0,z,r,h,stone[i],{moss:i%2?0x7fbb58:0x6fae4e,n:9,ry:x});
  for(const [x,z,r,h,i] of [[-1.72,-.7,.5,.86,2],[-1.42,-1.1,.3,.7,1],[1.75,.5,.32,.68,3]])rock(k,x,.02,z,r,h,stone[i],{moss:0x7fbb58,ry:x*2});
  veil(k,.12,-1.42,.72,1.86,q.y,.3);veil(k,-.62,-1.55,.3,1.4,q.y,.26,5);
  for(let i=0;i<17;i++){const a=i/17*tau+.1;if(Math.cos(a)<-.62)continue;const [x,z]=edge(a,1.07);rock(k,x,.46,z,.1+.04*(i%3),.15,stone[i%4],{n:6,ry:i})}
  palm(k,-2.45,-1.15,2.05,{lean:.42,ry:-.5,leaf:.76});palm(k,-2.62,-.2,1.45,{lean:.3,ry:-.3,leaf:.6,r:.085,n:8});palm(k,2.7,-.75,1.85,{lean:.34,ry:2.6,leaf:.72});
  for(const [x,z,s,c] of [[-2.55,.7,1,p.a],[-2.2,1.55,.85,0xffb81f],[2.65,.35,.9,0xffffff],[2.3,1.6,1,p.a],[-.9,-2.15,.7,0xffb81f],[2.7,-1.6,.8,p.a]])k.at(x,.42,z,{s},()=>{for(let i=0;i<8;i++)k.leaf(0,0,0,.42,.13,i*2.4,1.1-.08*i,[leaf1,leaf2,leaf3][i%3],.8);for(let i=0;i<4;i++){const a=i*1.7+.4;smallRose(k,Math.sin(a)*.17,.22+.04*(i%2),Math.cos(a)*.17,.1,c,{rx:.7*Math.cos(a),rz:-.7*Math.sin(a)})}});
  for(const [x,z] of [[-2.8,1.1],[2.8,1],[1.2,2.15],[-1.4,2.15]])tuft(k,x,z,.3,6,[leaf1,leaf3,0x9ccc62],{y:.3});
  for(const [x,z,r] of [[-1.5,.95,.13],[-1.2,1.2,.1]]){k.cyl(x,q.y+.015,z,r*1.5,.012,satin(leaf2),{s:14,b:.002});smallRose(k,x,q.y+.03,z,r,shade(p.a,.3),{})}
  // Shells and a starfish on the beach, lights along the way in.
  k.at(1.45,.56,1.98,{rx:-pi/2,rz:.4},()=>k.slab(0,0,0,'star',.24,.24,.04,cloth(0xff8a5c)));for(const [x,z] of [[-.5,2.1],[.4,2.22],[.9,2.1]])k.ball(x,.56,z,.05,.03,.045,pearl(0xffe3d6),8);
  for(const [z,h,r] of [[2.12,.5,.26],[2.3,.3,.24]])k.cyl(.1,.02,z,r,h,[0xeadfc8,'matte'],{s:18,b:.03});for(const s of sides){k.cyl(.1+s*.72,.4,2.24,.03,.32,wood(0x9a6a42),{s:8});k.ball(.1+s*.72,.8,2.24,.09,.1,.09,glow(0xffdf8f),12);k.halo(.1+s*.72,.8,2.24,.5,0xffd98a)}k.halo(q.at[0],.7,.2,1.9,0x9ff2ff)
 }],
 winfin:[0x7c5cff,0x8a5a3a,(k,p)=>{
  const q=basins.winfin,a=q.at[0]-q.x,b=q.at[0]+q.x,d=q.at[1]+q.z,h=.86,dark=[0x3a3f58,'satin'],stone=[0xf3eef8,'satin'];
  k.box(0,0,0,6.6,.1,4,dark,.02);k.box((b+3.3)/2,.1,-.1,3.3-b,h-.14,3.8,stone,.02);k.box((a+b)/2,.1,-1.61,b-a,h-.14,.66,stone,.02);k.box(a-.05,.1,.0,.1,h-.14,3.6,stone,.02);slats(k,b+.02,3.29,-1.98,1.8,h-.05,p.w,15);k.box((a+b)/2-.05,h-.05,-1.63,b-a+.1,.05,.7,wood(p.w),.01);
  // The floor shades from dusk to dawn, with a handful of stars in it.
  for(let i=0;i<9;i++){const w=q.x*2/9,c=[0x3b2fb0,0x4a43c8,0x4f62de,0x4a86ea,0x45a5ee,0x45bfee,0x4fd2ea,0x63e0e6,0x86ebe2][i];k.box(a+w*(i+.5),.1,q.at[1],w+.004,.05,q.z*2,[c,'wet'],.001)}
  for(let i=0;i<30;i++)k.ball(a+.2+((i*37)%47)/47*(q.x*2-.4),.156,q.at[1]-q.z+.2+((i*23)%31)/31*(q.z*2-.4),.018+.012*(i%3),.008,.018+.012*(i%3),glow([0xffffff,0xffe6a0,0xffc6f0][i%3]),6);
  k.box((a+b)/2,.12,q.at[1]-q.z+.02,b-a,h-.22,.03,soft(0x4a6fe0),.002);k.box(b-.02,.12,q.at[1],.03,h-.22,q.z*2,soft(0x6fdce6),.002);k.box(a+.02,.12,q.at[1],.03,h-.22,q.z*2,soft(0x3b2fb0),.002);
  // The glass front. The water stands level with its edge and runs over it.
  k.box((a+b)/2,.1,d+.03,b-a+.04,q.y-.08,.05,glass(0xa8e6ff),.006);k.box((a+b)/2,.1,d+.0,b-a,.04,.06,glow(0x9fe8ff),.004);k.box((a+b)/2,q.y+.0,d+.03,b-a+.04,.02,.07,ice(0xe6fbff),.006);
  k.weave((u,v)=>[a+u*(b-a),q.y+.02-v*(q.y-.12),d+.065+.012*Math.sin(u*70+v*9)],40,5,glass(0xffffff),true);for(let i=0;i<13;i++)k.move(a+.2+i*.385,q.y,d+.09,{rise:-(q.y-.14),rate:.5+.09*(i%4),phase:i*.31},()=>k.ball(0,0,0,.013,.09,.01,glow(0xf2fdff),5));
  k.box((a+b)/2,.06,d+.16,b-a+.1,.06,.2,soft(0x4fd2ea),.01);
  light(k,q,.17,3,0xa9c6ff);skin(k,q,q.y,0xb8dcff);glints(k,q,6);
  // A line of light under every edge.
  for(const [x,z,w,t] of [[0,1.985,6.4,.02],[3.285,0,.02,3.8],[-3.285,0,.02,3.6]])k.box(x,.07,z,w,.03,t,glow(shade(p.a,.3)),.004);k.box(b+.06,h-.02,q.at[1],.1,.05,q.z*2+.1,coping,.02);k.box((a+b)/2,h-.02,q.at[1]-q.z-.05,b-a+.2,.05,.1,coping,.02);
  steps(k,2.75,1.8,.86,.82,stone,1);
  // A place to lie in the sun, a lantern and a slim tree.
  k.at(2.72,h-.03,-1.2,{ry:0},()=>{k.pad(0,0,0,1,.2,1.05,cloth(W),.2,18);k.at(0,.18,-.42,{rx:-.3},()=>k.pad(0,0,0,.96,.42,.18,cloth(p.a),.25,16));for(const s of sides)k.pad(s*.26,.18,-.22,.36,.16,.16,cloth(shade(p.a,s>0?.5:.2)),.4,12)});
  for(const [x,z] of [[-3,-1.7],[2.98,.9]]){k.box(x,h-.02,z,.2,.4,.2,glass(0xfff2cf),.02);k.box(x,h+.36,z,.23,.03,.23,G,.01);k.cyl(x,h-.0,z,.05,.2,[0xfff6e0,'soft'],{s:10});k.lathe(x,h+.2,z,[[0,0],[.03,.03],[.024,.07],[0,.13]],glow(0xffc65c),8);k.halo(x,h+.25,z,.6,0xffd08a)}
  k.at(-2.3,h-.02,-1.72,()=>{k.lathe(0,0,0,[[0,0],[.12,0],[.16,.16],[.15,.24],[.11,.24],[0,.2]],dark,16);k.tube([[0,.2,0],[.03,.32,0],[0,.42,0]],.022,bark,{steps:5});k.ball(0,.5,0,.17,.15,.17,leaf2,11);k.ball(.06,.55,.05,.11,.09,.11,leaf1,9)});k.halo((a+b)/2,.9,.3,2,shade(p.a,.4))
 }],
 // Water on three sides runs over a glass front, so that from the deck behind it
 // the pool goes on into the sky. Low enough for a terrace.
 wsky:[0x36c8e8,0xc89a6a,(k,p)=>{
  const q=basins.wsky,a=q.at[0]-q.x,b=q.at[0]+q.x,c=q.at[1]-q.z,d=q.at[1]+q.z,h=.72,stone=[0xf7f4ee,'satin'],dark=[0x34506a,'satin'];
  k.box(0,0,0,5.8,.08,4,dark,.02);
  // The deck behind, with its steps.
  k.box(.43,.08,(c-1.98)/2,4.84,h-.13,c+1.98,stone,.02);slats(k,-1.99,2.86,-1.98,c,h-.04,p.w,7);steps(k,-2.42,c,.84,h,stone,4,pi);
  // The floor goes from pale to deep towards the horizon.
  for(let i=0;i<8;i++){const w=q.z*2/8,t=[0xb4f3ee,0x8de9ea,0x67dbe8,0x48cbe6,0x33b7e0,0x27a2d8,0x208dcd,0x1c79bf][i];k.box(q.at[0],.08,c+w*(i+.5),q.x*2,.05,w+.004,[t,'wet'],.001)}
  k.box(q.at[0],.1,c+.02,q.x*2,h-.2,.03,soft(0xbdf4f0),.002);
  for(let i=0;i<26;i++)k.ball(a+.2+((i*37)%47)/47*(q.x*2-.4),.136,c+.2+((i*23)%31)/31*(q.z*2-.4),.016+.01*(i%3),.007,.016+.01*(i%3),glow([0xffffff,0xc8fbff,0xfff0b8][i%3]),6);
  // Glass on three sides, a bright line along its foot and water running down it.
  for(const [x,z,w,ry] of [[q.at[0],d+.03,q.x*2+.1,0],[a-.03,q.at[1],q.z*2,-pi/2],[b+.03,q.at[1],q.z*2,pi/2]])k.at(x,0,z,{ry},()=>{
   k.box(0,.08,0,w,q.y-.08,.045,glass(0xaeeaff),.006);k.box(0,q.y,0,w,.016,.07,ice(0xeafcff),.005);k.box(0,.08,.03,w,.035,.03,glow(0x9ff0ff),.004);
   k.weave((u,v)=>[(u-.5)*w,q.y+.014-v*(q.y-.12),.04+.012*Math.sin(u*w*13+v*9)],36,5,glass(0xffffff),true);
   const n=Math.round(w*2.4);for(let i=0;i<n;i++)k.move(((i+.5)/n-.5)*w,q.y,.062,{rise:-(q.y-.14),rate:.5+.09*(i%4),phase:i*.31},()=>k.ball(0,0,0,.012,.085,.009,glow(0xf2fdff),5));
   k.box(0,.03,.1,w+.04,.07,.13,soft(0x4fd2ea),.01)
  });
  light(k,q,.15,4,0xd6fbff);skin(k,q,q.y,0x9be9fb);glints(k,q,7);
  // Fire bowls at both ends of the deck.
  for(const x of [-1.84,2.6]){k.lathe(x,h-.02,-1.62,[[0,0],[.13,0],[.1,.06],[.24,.2],[.25,.24],[.2,.24],[0,.2]],dark,18);for(let i=0;i<5;i++){const t=i*1.26;k.move(x+Math.sin(t)*.07*(i?1:0),h+.24,-1.62+Math.cos(t)*.07*(i?1:0),{pulse:.18,rate:4+i*.7,phase:i},()=>k.lathe(0,0,0,[[0,0],[.055,.05],[.045,.13],[0,.27-.03*i]],glow([0xffc14d,0xff8a3c,0xffdf7e][i%3]),7))}k.halo(x,h+.36,-1.62,.8,0xffa24d)}
  // Two loungers with a rolled towel.
  for(const s of sides)k.at(s>0?1.55:-.95,h-.02,-1.5,{ry:s*pi/2},()=>{k.pad(0,.06,0,.56,.12,1.02,cloth(W),.25,16);k.at(0,.14,-.4,{rx:-.5},()=>k.pad(0,0,0,.54,.36,.1,cloth(W),.3,14));k.at(-.2,.21,.34,{rz:pi/2},()=>k.cyl(0,-.18,0,.055,.36,cloth(p.a),{s:12}))});
  k.halo(q.at[0],.7,q.at[1],2.1,shade(p.a,.45))
 }],
 wspa:[0xb59bff,0,(k,p)=>{
  const y=.62;for(let i=0;i<2;i++)k.lathe(0,i*.12,0,[[0,0],[1.23-i*.14,0],[1.24-i*.14,.02],[1.24-i*.14,.12],[1.2-i*.14,.14],[0,.14]],pearl(i?0xfff6ff:0xefe6ff),44);
  k.lathe(0,.24,0,[[1.02,0],[1.09,.2],[1.08,.42],[1.04,.5],[.95,.53],[.88,.49],[.86,.3],[.8,.1],[0,.06]],pearl(shade(p.a,.55)),44);
  // Crystals grow out of the rim.
  for(let i=0;i<20;i++){const a=i/20*tau+.08;if(Math.cos(a)>.86)continue;const h=.2+.16*((i*7)%5)/4;spike(k,Math.sin(a)*1.05,.42,Math.cos(a)*1.05,.055+.012*(i%3),h,[p.a,shade(p.a,.4),0xffc6ec,0xbfe6ff],{rx:.42*Math.cos(a),rz:-.42*Math.sin(a)})}
  k.hoop(0,.27,0,1.05,.022,G,{lie:true,s:44});k.cyl(0,.32,0,.86,.02,[shade(p.a,.1),'wet'],{s:36,b:.002});
  for(let i=0;i<8;i++){const a=(i+.5)/8*tau;k.ball(Math.sin(a)*.72,.36,Math.cos(a)*.72,.06,.03,.06,glow([0xffc6ec,0x9fe8ff,0xfff0b0,0xc9a6ff][i%4]),9)}
  k.weave((u,v)=>[Math.sin(u*tau)*v*.9,y+.012*Math.sin(v*14+u*tau*4),Math.cos(u*tau)*v*.9],36,6,glass(0xd6c8ff),true);
  for(let i=0;i<9;i++)k.move(Math.sin(i*2.4)*(.2+.06*i),y-.02,Math.cos(i*2.4)*(.2+.06*i),{rise:.12,rate:.8,phase:i*.23},()=>{for(let j=0;j<4;j++)k.ball(Math.sin(j*2.4)*.07,.01,Math.cos(j*2.4)*.07,.03+.012*(j%3),.026,.03+.012*(j%3),[0xffffff,'pearl'],7)});
  for(let i=0;i<4;i++)k.move(Math.sin(i*1.7)*.4,y+.05,Math.cos(i*1.7)*.4,{rise:.5,rate:.16,phase:i*.25},()=>k.ball(0,0,0,.11,.07,.11,glass(0xffffff),8));
  for(let i=0;i<9;i++){const a=i*2.4;k.at(Math.sin(a)*.6,y+.02,Math.cos(a)*.5,{ry:a},()=>k.ball(0,0,0,.035,.006,.055,satin(0xff9cc4),7))}
  k.at(0,.24,1.06,()=>{k.box(0,0,.0,.62,.2,.24,pearl(0xfff6ff),.03)});k.halo(0,.8,0,1.2,shade(p.a,.4));k.stars(8,1.9,.7,1.9,0xffffff,.08)
 }],
 wdolphin:[0x4f9fe0,0xfff1dc,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.84,0],[.85,.05],[.78,.1],[.79,.24],[.85,.3],[.82,.34],[.72,.34],[.7,.16],[0,.14]],pearl(p.w),40);k.hoop(0,.3,0,.845,.018,G,{lie:true,s:40});
  around(14,.8,(x,z,a,i)=>{k.at(x,.17,z,{ry:a},()=>k.slab(0,0,-.01,i%2?'star':'heart',.12,.12,.03,gloss(i%2?0xffd35c:0xff8fb6)))});
  k.cyl(0,.14,0,.71,.02,soft(teal),{s:34});k.weave((u,v)=>[Math.sin(u*tau)*v*.72,.29+.01*Math.sin(v*12+u*tau*3),Math.cos(u*tau)*v*.72],30,4,glass(0x9fe8ff),true);
  // A wave holds the dolphin up while it leaps.
  k.lathe(0,.2,-.05,[[.42,0],[.3,.08],[.2,.26],[.17,.44],[.1,.56],[0,.6]],[0x6fd6f0,'gem'],20);around(8,.3,(x,z,a)=>k.ball(x,.3,z-.05,.09,.07,.09,foam,8));around(6,.17,(x,z)=>k.ball(x,.62,z-.05,.06,.05,.06,foam,7));
  k.move(0,.95,0,{axis:'x',sway:.07,rate:1.3,bob:.03,beat:1.3},()=>k.at(0,0,0,{rx:-.92,s:1.28},()=>{k.sculpt('dolphin',[gloss(p.a),0xf6fbff]);for(const s of sides)k.ball(s*.108,.115,.46,.017,.017,.013,gloss(K),8)}));
  k.move(0,1.86,.42,{axis:'y',spin:.35,bob:.03,rate:1.3},()=>{const c=[0xff5f8f,0xffd35c,0x35b6f0,W,0xff9a3c,W];for(let i=0;i<6;i++)k.weave((u,v)=>{const a=(i+u)/6*tau,b=v*pi;return [Math.sin(a)*Math.sin(b)*.17,-Math.cos(b)*.17,Math.cos(a)*Math.sin(b)*.17]},4,9,gloss(c[i]))});
  for(let i=0;i<5;i++){const a=(i-2)*.62;arc(k,[0,.9,-.28],[Math.sin(a)*.62,.32,Math.cos(a)*.1-.42-.1*Math.cos(a)],.42+.05*(i%2),{r:.014})}for(let i=0;i<6;i++)k.move(Math.sin(i*1.05)*.45,.3,Math.cos(i*1.05)*.45,{rise:.26,rate:1.1,phase:i*.17},()=>k.ball(0,0,0,.02,.028,.02,foam,6))
 }],
 // ---- On the water ----------------------------------------------------------------
 wflam:[0xff8fbf,0,(k,p)=>{
  k.move(0,0,0,{bob:.012,rate:1.4},()=>{tubeRing(k,.18,.4,.165,p.a,shade(p.a,.12));
  k.tube([[0,.26,.42],[0,.5,.58],[0,.78,.5],[0,.98,.42],[0,1.0,.56]],.085,gloss(p.a),{steps:22,s:12,end:.07});k.ball(0,.97,.55,.105,.1,.125,gloss(p.a),14);k.ball(0,.93,.67,.06,.05,.07,gloss(W),10);k.at(0,.89,.71,{rx:.5},()=>k.ball(0,-.02,.02,.042,.07,.045,gloss(K),9));
  for(const s of sides){k.ball(s*.088,.995,.6,.02,.024,.014,gloss(K),8);k.ball(s*.096,1.004,.608,.007,.007,.005,W,5);k.at(s*.4,.32,-.06,{rz:-s*.5,ry:s*.2},()=>{k.ball(0,.05,0,.07,.15,.3,gloss(shade(p.a,.16)),12);k.ball(s*.02,.1,-.16,.05,.12,.2,gloss(shade(p.a,.3)),10)})}
  for(let i=-1;i<2;i++)k.at(i*.1,.34,-.44,{rx:-.7,rz:-i*.3},()=>k.ball(0,.08,0,.05,.16,.05,gloss(shade(p.a,.14)),9))})
 }],
 wball:[0xff5f8f,0,(k,p)=>{k.at(0,.22,0,{rz:.3},()=>{const c=[p.a,W,0x35b6f0,W,0xffc93c,W];for(let i=0;i<6;i++)k.weave((u,v)=>{const a=(i+u)/6*tau,b=v*pi;return [Math.sin(a)*Math.sin(b)*.215,-Math.cos(b)*.215,Math.cos(a)*Math.sin(b)*.215]},5,12,gloss(c[i]));for(const s of sides)k.ball(0,s*.21,0,.04,.012,.04,W,10)})}],
 wring:[0xffa7c9,0,(k,p)=>{k.move(0,0,0,{bob:.01,rate:1.3},()=>{k.hoop(0,.19,0,.32,.175,gloss(0xf2c188),{lie:true,s:32});
  // Icing that runs down the side, and sprinkles.
  k.weave((u,v)=>{const a=u*tau,b=-.5+v*(pi+1-.18*Math.sin(a*7)-.12*Math.sin(a*11)),R=.32+.186*Math.cos(b);return [Math.sin(a)*R,.19+.186*Math.sin(b),Math.cos(a)*R]},44,10,gloss(p.a));
  for(let i=0;i<34;i++){const a=i*2.4,b=.35+((i*7)%11)/11*2.3,R=.32+.196*Math.cos(b);k.at(Math.sin(a)*R,.19+.196*Math.sin(b),Math.cos(a)*R,{ry:a,rx:pi/2-b},()=>k.at(0,0,0,{ry:i},()=>k.ball(0,0,0,.009,.008,.026,gloss([0xffd35c,0x35b6f0,W,0x9a62f0,0x3fcf7a][i%5]),5)))}})}],
 wlotus:[0xff9cc8,0,(k,p)=>{k.move(0,0,0,{bob:.01,rate:1.2},()=>{for(let i=0;i<8;i++){const a=i/8*tau;k.at(0,.02,0,{ry:a},()=>k.ball(0,0,.17,.075,.014,.11,satin(i%2?leaf1:leaf2),8))}lily(k,0,.03,0,.23,p.a,{look:'soft'});k.lathe(0,.08,0,[[0,0],[.05,0],[.06,.06],[.045,.12],[0,.14]],glow(0xffe3a0),12);k.halo(0,.2,0,.45,0xffc8a8)})}],
 wduck:[0xffd23c,0,(k,p)=>{
  k.move(0,0,0,{bob:.012,rate:1.3},()=>{tubeRing(k,.18,.37,.17,p.a,shade(p.a,.1));k.ball(0,.44,.44,.2,.2,.19,gloss(p.a),18);k.ball(0,.66,.46,.18,.17,.17,gloss(p.a),18);k.ball(0,.63,.63,.1,.032,.1,gloss(0xff8a2c),12);k.ball(0,.6,.61,.085,.022,.08,gloss(0xf07020),11);
  for(const s of sides){k.ball(s*.09,.72,.6,.026,.032,.018,gloss(K),9);k.ball(s*.095,.73,.614,.009,.009,.006,W,5);k.ball(s*.14,.62,.57,.03,.02,.02,gloss(0xffa58a),8);k.at(s*.37,.32,-.04,{rz:-s*.6},()=>{k.ball(0,.06,0,.06,.13,.25,gloss(shade(p.a,.14)),11);k.ball(0,.1,-.14,.045,.09,.16,gloss(shade(p.a,.26)),9)})}
  k.at(0,.34,-.44,{rx:-.7},()=>k.ball(0,.06,0,.1,.13,.05,gloss(shade(p.a,.1)),10));k.at(0,.84,.44,{rz:.3},()=>{k.lathe(0,-.02,0,[[.13,0],[.14,.03],[.1,.06],[.085,.12],[0,.13]],gloss(0x35b6f0),14);k.ball(0,.12,0,.03,.03,.03,W,7)})})
 }],
 // ---- Beside the water --------------------------------------------------------------
 wtowel:[0xff9fbf,0xe3c59a,(k,p)=>{
  sunbed(k,-.36,0,.2,p.a,p.w,{l:1.85});parasol(k,.4,0,-.42,2.05,.9,p.a,W,{tilt:.1});
  k.at(.4,0,.42,()=>{k.cyl(0,0,0,.05,.34,wood(p.w),{s:10});k.cyl(0,.33,0,.2,.035,wood(p.wl),{s:20});k.at(-.03,.365,0,()=>{k.lathe(0,0,0,[[0,0],[.045,0],[.05,.02],[.055,.15],[.05,.15],[.045,.1],[0,.1]],glass(0xffffff),12);k.cyl(0,.01,0,.043,.1,soft(0xffa23c),{s:10});k.rod(.0,.06,0,.03,.22,.01,.006,0xff5f8f,{s:5});k.at(.045,.15,0,{ry:pi/2,rz:.2},()=>k.cyl(0,0,0,.035,.01,gloss(0xffd35c),{s:12}))});for(let i=0;i<2;i++)k.box(.08,.365+i*.025,.05,.12,.022,.09,[0x35b6f0,p.a][i],.005)});
  k.at(.42,.02,.8,{ry:.4},()=>{for(const s of sides){k.ball(s*.07,.012,0,.045,.012,.1,cloth(0x35b6f0),9);k.tube([[s*.07-.035,.015,.01],[s*.07,.05,.045],[s*.07+.035,.015,.01]],.008,W,{steps:5,s:5})}})
 }],
 wsplash:[0x35b6f0,0,(k,p)=>{
  const bow=(r,z)=>Array.from({length:23},(_,i)=>{const a=-pi/2+i/22*pi;return [Math.sin(a)*r,.95+Math.cos(a)*r*1.08,z]});
  for(const [r,z,c] of [[.94,-.16,0xff5f8f],[.94,0,0xffd35c],[.94,.16,p.a]])k.tube([[-r,.05,z],...bow(r,z),[r,.05,z]],.05,gloss(c),{steps:46,s:9});
  for(const s of sides){k.box(s*.9,0,0,.22,.09,.58,[0xf6efe2,'satin'],.03);for(let i=0;i<3;i++)k.ball(s*.99,.4+i*.32,0,.02,.02,.02,W,6)}
  for(let i=0;i<9;i++){const a=-1.15+i/8*2.3,x=Math.sin(a)*.88,y=.95+Math.cos(a)*.95;k.lathe(x,y-.07,0,[[.035,0],[.02,.05],[0,.06]],G,8);k.tube([[x,y-.07,0],[x*.9,y*.6,.03],[x*.84,.06,.05]],.008,ice(0xdff8ff),{steps:6,s:4,end:.004});for(let j=0;j<2;j++)k.move(x*.9,y-.1,.02,{rise:-(y-.16),rate:.9+.1*(i%3),phase:i*.31+j*.5},()=>k.ball(0,0,0,.015,.055,.015,glow(0xf2fdff),5))}
  k.at(0,.012,0,{s:[1,1,.36]},()=>k.cyl(0,0,0,.76,.014,[0x8fe0f4,'gem'],{s:26,b:.003}));k.at(0,2.08,0,()=>star(k,0,0,0,.1,0xffffff,{look:'gloss'}))
 }],
 wpalm:[0xffd98a,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.56,0],[.6,.04],[.58,.26],[.62,.3],[.54,.32],[.5,.24],[0,.24]],[0xfff3e2,'satin'],30);k.hoop(0,.17,0,.595,.014,G,{lie:true,s:30});
  palm(k,-.28,0,2.95,{lean:.34,r:.12,leaf:.98,n:11,lights:54,y:.2});for(let i=0;i<7;i++){const a=i/7*tau;k.at(Math.sin(a)*.38,.26,Math.cos(a)*.38,{ry:a},()=>{for(let j=0;j<4;j++)k.leaf(0,0,0,.26,.07,j*1.5,1,[leaf1,leaf3][j%2],.7);k.bloom(0,.13,.03,.075,[0xff7fa8,0xffffff,0xffb81f][i%3],sun,5,{rx:.5})})}
  for(let i=0;i<5;i++){const a=i/5*tau+.3;k.move(.06+Math.sin(a)*.52,2.72,Math.cos(a)*.52,{axis:'x',sway:.12,rate:1.1,phase:i},()=>{k.rod(0,-.32,0,0,.1,0,.005,G,{s:4});k.ball(0,-.42,0,.085,.095,.085,glow([p.a,0xffb3d0,0xa8ecff][i%3]),11);k.cyl(0,-.35,0,.045,.03,G,{s:9});k.halo(0,-.42,0,.42,p.a)})}
  k.halo(.05,1.4,0,.8,p.a)
 }],
 wbar:[0xff8a5c,0xc99257,(k,p)=>{
  // A counter of bamboo under a roof of reed.
  for(let i=0;i<17;i++){const x=-.94+i*.1175;k.cyl(x,0,.32,.056,.94,wood(shade(p.w,i%2?.12:0)),{s:9});for(const y of [.3,.64])k.hoop(x,y,.32,.058,.008,wood(p.wd),{lie:true,s:9})}
  for(const s of sides)for(let i=0;i<3;i++)k.cyl(s*.94,0,.2-i*.12,.056,.94,wood(shade(p.w,i%2?.12:0)),{s:9});k.box(0,.94,.24,2.06,.07,.56,wood(p.wd),.025);k.box(0,.0,-.42,1.9,.72,.3,wood(p.wd),.02);k.box(0,.72,-.42,1.96,.05,.36,wood(p.w),.015);
  for(const a of sides)for(const b of [-.5,.42])k.rod(a*.92,0,b,a*.68,1.78,b*.7,.045,wood(p.w));
  for(let j=0;j<4;j++){const r=1.05-j*.24,y=1.72+j*.17;k.at(0,y,0,{s:[1,1,.62]},()=>k.lathe(0,0,0,[[r,0],[r*.98,.03],[r*.66,.26],[r*.6,.24],[r*.92,0]],cloth(shade(0xe2b765,j%2?-.1:.04)),24));for(let i=0;i<22;i++){const a=i/22*tau+j*.1;k.leaf(Math.sin(a)*r*.86,y+.07,Math.cos(a)*r*.86*.62,.24,.1,a,-.75,cloth(shade(0xd9a94f,i%3===0?.14:i%3===1?-.08:.02)),.3)}}
  k.at(0,2.4,0,{s:[1,1,.7]},()=>k.lathe(0,0,0,[[.25,0],[.2,.07],[.07,.19],[0,.22]],cloth(0xe2b765),18));k.ball(0,2.63,0,.05,.05,.05,wood(p.wd),8);k.slab(0,1.52,.5,[[-.62,-.14],[.62,-.14],[.68,0],[.62,.14],[-.62,.14],[-.68,0]],1,1,.04,wood(p.wl));
  for(const [x,c] of [[-.42,0xff5f8f],[-.21,0xffb81f],[0,0x3fcf7a],[.21,0x35b6f0],[.42,0xa35cf0]])k.slab(x,1.52,.545,x===0?'heart':'star',.13,.13,.02,gloss(c));
  // Fruit, glasses and a pineapple.
  k.at(-.72,1.01,.2,()=>{k.lathe(0,0,0,[[0,0],[.08,0],[.17,.09],[.16,.1],[0,.04]],wood(p.wl),16);for(const [x,z,c] of [[-.07,.02,0xff9a3c],[.06,.05,0xff5f5f],[.02,-.07,0xffd35c],[0,.02,0x9ad14b]])k.ball(x,.12+(c===0x9ad14b?.06:0),z,.065,.062,.065,gloss(c),10)});
  k.at(.78,1.01,.2,()=>{k.ball(0,.13,0,.09,.13,.09,0xf0a83c,12);for(let i=0;i<18;i++){const a=i*2.4,y=.03+i*.011;k.ball(Math.sin(a)*.088*Math.sin(.6+i*.1),y,Math.cos(a)*.088*Math.sin(.6+i*.1),.016,.016,.016,0xd98a2c,5)}for(let i=0;i<8;i++)k.leaf(0,.24,0,.17,.04,i*2.4,1.35-.08*i,leaf1,.5)});
  for(const [x,c,z] of [[-.3,0xff5f8f,.32],[.02,0xffb81f,.26],[.34,0x7fd86a,.33]])k.at(x,1.01,z,()=>{k.lathe(0,0,0,[[0,0],[.05,0],[.045,.012],[.012,.03],[.012,.07],[.055,.12],[.06,.22],[.055,.22],[.05,.13],[0,.09]],glass(0xffffff),14);k.lathe(0,.09,0,[[0,0],[.045,.03],[.052,.1],[0,.1]],soft(c),12);k.rod(.01,.15,0,.05,.3,.0,.006,W,{s:5});k.at(.055,.21,0,{rz:.3},()=>k.at(0,0,0,{rx:pi/2},()=>k.cyl(0,0,0,.035,.01,gloss(0xffa23c),{s:12})))});
  for(let i=0;i<7;i++)k.cyl(-.72+i*.24,.77,-.44,.04,.2+.03*(i%3),gloss([0xff8fb6,0xffc93c,0x7fd86a,0x7fcdf5][i%4]),{top:.022,s:10});
  for(const x of [-.5,.5])k.at(x,0,.55,()=>{k.cyl(0,.0,0,.13,.03,wood(p.wd),{s:14});k.cyl(0,.03,0,.03,.5,wood(p.w),{s:9});k.pad(0,.52,0,.3,.1,.2,cloth(p.a),.5,14)});
  for(const s of sides)k.move(s*.66,1.6,.34,{axis:'x',sway:.08,rate:1.2,phase:s},()=>{k.rod(0,-.1,0,0,.16,0,.005,G,{s:4});k.ball(0,-.18,0,.075,.085,.075,glow(0xffd98a),10)})
 }],
 wcabana:[0xffa9c6,0xf3e6d2,(k,p)=>{
  k.box(0,0,0,2.2,.16,2.1,wood(p.w),.03);slats(k,-1.08,1.08,-1.03,1.03,.155,p.wd,11);k.pad(0,.17,-.02,1.86,.3,1.76,cloth(W),.16,22);k.at(0,.42,.42,()=>k.pad(0,0,0,1.9,.05,.8,cloth(p.a),.2,20));
  for(const [x,c,z] of [[-.56,p.a,-.66],[0,W,-.72],[.56,p.a,-.66],[-.28,0xffe3a0,-.47],[.3,0xbfe9f5,-.47]])k.at(x,.43,z,{rx:-1},()=>k.pad(0,0,0,.46,.36,.16,cloth(c),.42,14));
  for(const a of sides)for(const b of sides){k.cyl(a*1.0,.16,b*.95,.045,2,wood(p.w),{s:10});k.ball(a*1.0,2.2,b*.95,.06,.06,.06,G,9)}for(const s of sides){k.rod(-1,2.12,s*.95,1,2.12,s*.95,.03,wood(p.w));k.rod(s,2.12,-.95,s,2.12,.95,.03,wood(p.w))}
  // Cloth that sags between the beams, and curtains tied at the posts.
  for(let i=0;i<4;i++)k.weave((u,v)=>[(u*2-1)*1.02,2.16-.1*Math.sin(pi*v)-.025*Math.sin(u*pi),-.96+(i+v)*.48],10,6,cloth(i%2?W:shade(p.a,.35)),true),k.weave((u,v)=>[(u*2-1)*1.02,2.155-.1*Math.sin(pi*v)-.025*Math.sin(u*pi),-.96+(i+v)*.48],10,6,cloth(i%2?W:shade(p.a,.35)));
  for(const a of sides)for(const b of sides)k.at(a*.98,0,b*.93,()=>{const f=(u,v)=>{const t=u*tau,w=.05+.085*Math.abs(v-.42)**.8*1.6,q=1+.16*Math.sin(t*6);return [-a*.07+Math.sin(t)*w*q,.18+v*1.94,-b*.05+Math.cos(t)*w*q]};k.weave(f,26,10,cloth(W));k.hoop(-a*.07,.995,-b*.05,.072,.018,G,{lie:true,s:14})});
  k.move(0,2.02,0,{axis:'y',sway:.3,rate:.6},()=>{k.rod(0,-.2,0,0,.05,0,.006,G,{s:4});for(let i=0;i<6;i++){const a=i/6*tau;k.at(Math.sin(a)*.09,-.24,Math.cos(a)*.09,{ry:a,rx:.5},()=>k.slab(0,0,0,'star',.13,.13,.02,[0xffe08a,'soft']))}k.ball(0,-.26,0,.06,.06,.06,glow(0xffe6a8),10)});
  k.at(.0,.47,.42,()=>{k.box(0,0,0,.46,.025,.3,wood(p.wd),.01);k.ball(-.12,.075,.02,.05,.05,.05,gloss(0xff9a3c),9);k.lathe(.1,.025,0,[[0,0],[.03,0],[.035,.12],[.03,.12],[0,.02]],glass(0xffffff),10);k.cyl(.1,.03,0,.028,.08,soft(0xff7fa8),{s:9})})
 }]
 }
}
