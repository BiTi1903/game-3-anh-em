import {basins} from './nest-basins.js?v=8acb9f0976c7';
// The grand pieces for a roof terrace of Tổ Ấm: three pools without an edge and
// what stands around them. nest-pools.js hands over its brushes for water.
export function terrace({pi,tau,sides,shade,around,glow,glass,gloss,cloth,wood,metal,G,S,K,W,leaf1,leaf2,
 gem,pearl,soft,ice,satin,star,jewel,lily,smallRose,skin,light,glints,slats,steps,arc,foam}){
 const marble=[0xfffaf2,'satin'],ink=[0x1c1b38,'gloss'],line=(k,pts,r,c,n=pts.length*2)=>k.tube(pts,r,c,{steps:n,s:6});
 const loop=(k,q,y,s,r,c,n=48)=>line(k,Array.from({length:n+1},(_,i)=>{const a=i/n*tau;return [q.at[0]+Math.sin(a)*q.x*s,y,q.at[1]+Math.cos(a)*q.z*s]}),r,c,n);
 // One pane of a pool and the water that runs down its outside. +z looks out.
 const pane=(k,w,y,{tint=0xaeeaff,lip=ice(0xeafcff),foot=glow(0x9ff0ff)}={})=>{
  k.box(0,.08,0,w,y-.08,.045,glass(tint),.006);k.box(0,y,0,w,.016,.07,lip,.005);k.box(0,.08,.03,w,.035,.03,foot,.004);
  k.weave((u,v)=>[(u-.5)*w,y+.014-v*(y-.12),.04+.012*Math.sin(u*w*13+v*9)],36,5,glass(0xffffff),true);
  const n=Math.round(w*2.4);for(let i=0;i<n;i++)k.move(((i+.5)/n-.5)*w,y,.062,{rise:-(y-.14),rate:.5+.09*(i%4),phase:i*.31},()=>k.ball(0,0,0,.012,.085,.009,glow(0xf2fdff),5))
 };
 // Bands of colour from the deck to the horizon.
 const floor=(k,q,list)=>list.forEach((c,i)=>{const w=q.z*2/list.length;k.box(q.at[0],.08,q.at[1]-q.z+w*(i+.5),q.x*2,.05,w+.004,[c,'wet'],.001)});
 const cushion=(k,x,y,z,w,c,ry=0,rx=-.3)=>k.at(x,y,z,{ry,rx},()=>k.pad(0,0,0,w,w*.78,.16,cloth(c),.42,14));
 return {
 wmoon:[0xffe9a8,0,(k,p)=>{
  const q=basins.wmoon,[X,Z]=q.at,h=.72,out=a=>1+.42*Math.max(0,-Math.cos(a))**.6,at=(a,r,y)=>[X+Math.sin(a)*r*q.x,y,Z+Math.cos(a)*r*q.z],half=(u)=>pi/2+u*pi;
  // The bowl: a night sky that grows deep towards the middle.
  [0x6fdcf0,0x46b4ea,0x3a86dc,0x3a5cc4,0x34409e].forEach((c,i)=>k.weave((u,v)=>at(u*tau,1-(i+v)*.2,.15-.012*i),48,1,[c,'wet']));k.weave((u,v)=>at(u*tau,.99,.08+v*.14),48,1,soft(0x6fdcf0),true);
  for(let i=0;i<34;i++){const a=i*2.4,r=.92*Math.sqrt((i+.5)/34),[x,,z]=at(a,r,0);k.ball(x,.17,z,.014+.012*(i%3),.008,.014+.012*(i%3),glow([0xffffff,0xfff0b8,0xc8e4ff][i%3]),6)}
  for(const list of [[[-1.2,.3],[-.8,-.1],[-.3,.1],[.1,-.3],[.6,-.2]],[[.3,1.1],[.8,.8],[1.3,1],[1.2,.4]]]){line(k,list.map(([x,z])=>[x,.172,Z+z]),.006,glow(0xbfe0ff),30);for(const [x,z] of list)k.at(x,.165,Z+z,{rx:-pi/2},()=>k.slab(0,0,0,'star',.15,.15,.01,glow(0xffe9a0),.002))}
  // Glass all the way round, with water over it in front.
  k.weave((u,v)=>at(u*tau,1.01,.08+v*(q.y-.08)),56,2,glass(0xb4e2ff));k.weave((u,v)=>at(-pi/2+u*pi,1.03+.006*Math.sin(u*70+v*9),q.y+.012-v*(q.y-.1)),60,5,glass(0xffffff),true);
  loop(k,q,q.y+.006,1.012,.016,ice(0xeafcff));loop(k,q,.1,1.035,.02,glow(0x9fdcff));loop(k,q,.05,1.05,.05,pearl(0xf0ecff));
  for(let i=0;i<22;i++){const a=-pi/2+(i+.5)/22*pi,[x,,z]=at(a,1.045,0);k.move(x,q.y,z,{rise:-(q.y-.12),rate:.5+.09*(i%4),phase:i*.31},()=>k.ball(0,0,0,.012,.085,.012,glow(0xf2fdff),5))}
  // A deck in the shape of a crescent behind the water.
  k.weave((u,v)=>{const a=half(u);return at(a,1.02+(out(a)-1.02)*v,h)},44,4,marble,true);k.weave((u,v)=>at(half(u),out(half(u)),h*(1-v)),44,2,satin(0xe9e4f6),true);
  for(const [r,w,c] of [[1,.03,G],[.55,.014,G],[1,.02,glow(p.a)]])line(k,Array.from({length:33},(_,i)=>{const a=half(.03+i/32*.94);return at(a,1.02+(out(a)-1.02)*r,w===.02?.12:h+.005)}),w,c,60);
  for(let i=0;i<9;i++){const a=half(.14+i*.09),[x,,z]=at(a,1.02+(out(a)-1.02)*.78,0);k.ball(x,h+.004,z,.035,.012,.035,glow(0xffe9b0),8)}
  steps(k,-1.98,-1.5,.8,h,marble,3,-pi/2);
  // The moon itself, with a star that swings from its tip.
  k.at(1.22,h,-1.68,{ry:-.22},()=>{
   const r=1,cx=.36,r2=.8,a0=.62,b0=Math.asin(Math.min(1,Math.sin(a0)*r/r2)),pts=[];for(let i=0;i<=30;i++){const a=a0+i/30*(tau-2*a0);pts.push([Math.cos(a)*r,Math.sin(a)*r])}
   for(let i=1;i<24;i++){const a=tau-b0-i/24*(tau-2*b0);pts.push([cx+Math.cos(a)*r2,Math.sin(a)*r2])}
   k.at(0,1.06,0,{rz:.32},()=>{k.slab(0,0,-.09,pts,1,1,.18,glow(shade(p.a,.3)),.05);for(let i=0;i<9;i++){const a=pi*.62+i*.1*pi;k.ball(Math.cos(a)*.82+.03,Math.sin(a)*.82,.1,.03+.03*(i%3),.03+.03*(i%3),.012,soft(shade(p.a,-.12)),9)}});
   k.lathe(0,0,0,[[0,0],[.42,0],[.4,.06],[.24,.1],[.16,.18],[0,.18]],G,24);for(let i=0;i<5;i++)k.ball((i-2)*.2,.05,.16+.05*(i%2),.17,.12,.13,foam,10);
   k.move(.62,1.72,0,{axis:'z',sway:.12,rate:.9},()=>{k.rod(0,-.42,0,0,0,0,.005,G,{s:4});star(k,0,-.52,0,.13,0xffd34d,{look:'glow'})});k.halo(-.2,1.1,.1,1.25,p.a);k.stars(10,2,2.2,.8,0xffffff,.1)
  });
  // Small moons drift over the water.
  [[-1.1,.9,.13],[.9,1.2,.1],[1.45,-.1,.12]].forEach(([x,z,r],i)=>k.move(x,q.y+r*.55,z+.1,{ride:[.12,0,.08],spin:.05,bob:.015,phase:i*2},()=>{k.ball(0,0,0,r,r,r,glow([p.a,0xffffff,0xd6e4ff][i]),14);k.halo(0,.05,0,.6,p.a)}));
  k.at(-.95,h,-1.75,{ry:.35},()=>{k.pad(0,.02,0,.74,.2,.74,cloth(0x5a62b8),.5,18);cushion(k,0,.34,-.2,.42,p.a)});
  light(k,q,.18,4,0xcfe4ff);skin(k,q,q.y,0x8fc8ff);glints(k,q,8);k.halo(X,.7,Z,1.2,0x9fc8ff)
 }],
 wroyal:[0x2fc4d0,0,(k,p)=>{
  const q=basins.wroyal,[X,Z]=q.at,b=X+q.x,c=Z-q.z,d=Z+q.z,h=.8,jade=satin(0x1f8f86);
  k.box(0,0,0,6.6,.08,4.6,G,.02);k.box(0,.08,(c-2.27)/2,6.52,h-.08,c+2.27,marble,.02);for(const s of sides)k.box(s*(b+3.26)/2,.08,Z-.05,3.26-b,h-.08,q.z*2-.1,marble,.02);
  // Mosaic: turquoise bands, a golden sun and a border of coins.
  floor(k,q,[.5,.38,.24,.12,0,-.1,-.2,-.3].map(v=>shade(p.a,v)));k.at(X,.13,Z,{rx:-pi/2},()=>{k.slab(0,0,0,'star',1.5,1.5,.014,[0xf0a93a,'wet'],.003);k.at(0,0,0,{rz:pi/5},()=>k.slab(0,0,-.004,'star',1.7,1.7,.012,[0xffc94f,'wet'],.003))});
  k.hoop(X,.14,Z,1,.022,G,{lie:true,s:44});for(const s of sides)for(let i=0;i<13;i++)k.ball(X+(i-6)*.4,.135,Z+s*(q.z-.16),.06,.01,.06,i%2?G:jade,10);
  k.box(X,.1,c+.02,q.x*2,h-.24,.03,jade,.002);for(let i=0;i<11;i++)k.at(X+(i-5)*.47,.42,c+.045,()=>k.slab(0,0,0,'heart',.16,.16,.012,G,.003));for(const s of sides)k.box(X+s*(q.x-.02),.1,Z,.03,h-.24,q.z*2,jade,.002);
  k.at(X,0,d+.03,()=>pane(k,q.x*2+.1,q.y,{tint:0xb8f0ea,lip:G,foot:glow(0xffd98a)}));k.box(X,.05,d+.14,q.x*2+.1,.06,.13,G,.012);
  // Gold runs along every edge of the marble.
  for(const y of [h-.05,.14])k.box(0,y,-2.285,6.54,.04,.03,G,.008);k.box(X,h-.01,c-.03,q.x*2,.035,.07,G,.012);for(const s of sides){k.box(s*(b+.03),h-.01,Z,.07,.035,q.z*2,G,.012);k.box(s*3.27,h-.05,Z-.05,.03,.04,q.z*2,G,.008);k.box(s*(b+3.26)/2,.3,d-.085,.42,.3,.02,jade,.006);k.hoop(s*(b+3.26)/2,.45,d-.07,.1,.014,G,{s:20})}
  steps(k,0,-1.5,1.5,h,marble,3,pi);
  // Dragons on plinths. Water springs from their mouths.
  for(const s of sides)k.at(s*2.88,h,-.98,()=>{
   k.lathe(0,0,0,[[0,0],[.4,0],[.4,.05],[.32,.1],[.29,.3],[.36,.36],[.36,.42],[0,.42]],marble,26);k.hoop(0,.1,0,.325,.016,G,{lie:true,s:28});k.hoop(0,.39,0,.365,.018,G,{lie:true,s:28});
   k.at(0,.42,0,{ry:-s*.95,s:.95},()=>k.sculpt('loong',[metal(0xffc23c),[0xfff0c4,'pearl'],[0xe8503c,'satin'],[0xfff6e4,'pearl']]));k.halo(0,1,0,1,0xffd48a)
  });
  for(const s of sides)arc(k,[s*2.5,h+1,-.68],[s*1.35,q.y,.15],.16,{r:.03,n:6,drops:5});
  // Four lanterns and lotus flowers on the water.
  for(const s of sides)for(const [x,z] of [[1.25,-1.95],[2.92,1.42]])k.at(s*x,h,z,()=>{k.lathe(0,0,0,[[0,0],[.15,0],[.15,.04],[.05,.08],[.04,.42],[.13,.48],[.13,.52],[0,.52]],G,16);k.lathe(0,.52,0,[[.09,0],[.13,.09],[.13,.2],[.09,.29]],glow(0xffb45e),12);for(let i=0;i<6;i++){const t=i/6*tau;k.rod(Math.sin(t)*.135,.52,Math.cos(t)*.135,Math.sin(t)*.135,.82,Math.cos(t)*.135,.009,G,{s:5})}k.lathe(0,.8,0,[[.2,0],[.12,.07],[.05,.14],[0,.24]],metal(0xe8503c),8);k.ball(0,1.06,0,.03,.03,.03,G,8);k.halo(0,.66,0,.9,0xffb866)});
  [[-1.5,1.05],[1.7,.75],[-.3,1.3]].forEach(([x,z],i)=>k.move(x,q.y+.02,z,{ride:[.06,0,.05],spin:.05,bob:.01,phase:i*2.1},()=>lily(k,0,0,0,.24,[0xffb0cc,0xffffff,0xffd98a][i],{})));
  light(k,q,.16,4,0xfff0c0);skin(k,q,q.y,0x8cecea);glints(k,q,7);k.halo(X,.7,Z,1.1,0x9ff0e4)
 }],
 wneon:[0xff4fc8,0,(k,p)=>{
  const q=basins.wneon,[X,Z]=q.at,a=X-q.x,b=X+q.x,c=Z-q.z,d=Z+q.z,h=.74,cyan=0x3ff0ff,hot=glow(p.a),cold=glow(cyan),violet=glow(0x9a6bff);
  k.box(0,0,0,6,.08,4,ink,.02);k.box(0,.08,(c-1.98)/2,5.96,h-.08,c+1.98,ink,.02);
  // A grid of light under the water runs towards a setting sun.
  floor(k,q,[0xb04be0,0x9148e2,0x7348e2,0x5a50e4,0x4664e8,0x3a80ee,0x329cf2,0x2ebaf4]);
  for(let i=0;i<=8;i++)k.box(X,.13,c+.02+(q.z*2-.04)*(i/8)**1.3,q.x*2,.012,.018,i%2?cold:hot,.002);for(let i=-6;i<7;i++)line(k,[[X+i*.22,.137,c+.03],[X+i*.44,.137,d-.03]],.009,i%2?cold:hot,2);
  for(const [x,z,w,ry] of [[X,d+.03,q.x*2+.1,0],[a-.03,Z,q.z*2,-pi/2],[b+.03,Z,q.z*2,pi/2]])k.at(x,0,z,{ry},()=>{pane(k,w,q.y,{tint:0xb8a8ff,lip:cold,foot:hot});k.box(0,.03,.1,w+.04,.07,.13,ink,.01);k.box(0,.045,.168,w+.04,.02,.01,violet,.002)});
  for(const [y,m] of [[h-.02,hot],[.2,cold],[.44,violet]])k.box(0,y,-1.985,5.96,.022,.02,m,.004);k.box(X,h-.004,c-.04,q.x*2,.02,.035,cold,.004);for(let i=0;i<5;i++)k.box(0,h-.005,-1.9+i*.17,5.7,.01,.014,i%2?violet:hot,.002);
  steps(k,-2.45,-1.36,.8,h,ink,3,pi);for(let i=0;i<3;i++)k.box(-2.45,h*(1-(i+1)/4)+.004,-1.58-i*.2,.78,.012,.02,cold,.002);
  // The sun: a round sign cut into bars, and hills of light.
  k.at(.55,h,-1.78,()=>{
   const R=.92;for(let i=0;i<9;i++){const y0=-.32+i*.137,y1=y0+.06+i*.0095,w=y=>Math.sqrt(Math.max(.002,R*R-y*y));k.weave((u,v)=>{const y=y0+(y1-y0)*v;return [(u*2-1)*w(y),.5+y,.02]},12,1,glow([0xff3fa8,0xff4fa0,0xff6496,0xff7a86,0xff9276,0xffa866,0xffbc5a,0xffce54,0xffdc5a][i]))}
   line(k,Array.from({length:41},(_,i)=>{const t=-.36+i/40*(pi+.72);return [Math.cos(t)*(R+.06),.5+Math.sin(t)*(R+.06),0]}),.02,hot,60);line(k,[[-1.6,.06,.05],[-1.2,.42,.05],[-.9,.2,.05],[-.5,.5,.05],[-.1,.14,.05],[.3,.38,.05],[.7,.12,.05],[1.1,.46,.05],[1.6,.06,.05]],.016,cold,16);k.halo(0,.7,.1,1.1,0xff7ac0)
  });
  // Palms bent from tubes.
  for(const s of sides)k.at(s*2.66,h,-1.62,()=>{const top=[-s*.28,1.72,0];line(k,[[0,0,0],[-s*.05,.6,0],[-s*.14,1.2,0],top],.032,s>0?hot:cold,16);for(let i=0;i<7;i++){const t=(i-3)*.62,l=.62;line(k,[top,[top[0]+Math.sin(t)*l*.55,top[1]+.16+.16*Math.cos(t),.1*Math.cos(i*2)],[top[0]+Math.sin(t)*l,top[1]-.12+.24*Math.cos(t),.2*Math.cos(i*2)]],.018,glow(i%2?0x5dffb0:0x3fe8a0),10)}k.halo(top[0],top[1],.05,.9,s>0?p.a:cyan)});
  [[-1.2,.9,p.a],[1.4,.5,cyan],[.3,1.3,0xffd84f]].forEach(([x,z,m],i)=>k.move(x,q.y+.05,z,{ride:[.1,0,.07],spin:.05,bob:.012,phase:i*2},()=>{k.hoop(0,0,0,.2,.05,glow(m),{lie:true,s:24});k.halo(0,.04,0,.5,m)}));
  light(k,q,.16,3,0xffc4f4);skin(k,q,q.y,0xa9b4ff);glints(k,q,7);k.halo(X,.7,Z,1.1,0xb48cff)
 }],
 yloft:[0xf6d9e4,0xb98a5e,(k,p)=>{
  k.box(0,0,0,3.2,.08,2.6,satin(0xf4eee6),.02);slats(k,-1.54,1.54,-1.24,1.24,.075,p.w,8);k.box(0,.03,1.305,3.1,.02,.012,glow(0xffe2a0),.003);
  const frame=metal(0x3b3550);for(const s of sides)for(const z of [-1.16,1.16]){k.box(s*1.48,.08,z,.09,2.28,.09,frame,.012);k.box(s*1.48,.08,z,.15,.08,.15,G,.012);k.box(s*1.48,2.24,z,.13,.05,.13,G,.01)}
  for(const z of [-1.16,1.16])k.box(0,2.32,z,3.14,.1,.09,frame,.012);for(const s of sides)k.box(s*1.48,2.32,0,.09,.1,2.4,frame,.012);for(let i=-3;i<4;i++)k.box(i*.42,2.36,0,.04,.06,2.36,frame,.006);k.box(0,2.43,0,3.1,.025,2.5,glass(0xcfe6ff),.004);
  // Curtains tied to the posts at the back, and strings of lamps.
  for(const s of sides)for(const back of [false,true])k.weave((u,v)=>{const w=.52*(1-.62*Math.sin(pi*Math.min(1,v*1.25)));return [s*(1.42-u*w),2.3-v*2.2,-1.1+.05*Math.sin(u*22)*(1-.3*v)]},26,12,cloth(0xfffaf4),back);for(const s of sides)k.hoop(s*1.33,.94,-1.1,.1,.02,G,{lie:true,s:16});
  for(const z of [-.7,0,.7]){const y=t=>2.3-.34*Math.sin(pi*t);line(k,Array.from({length:13},(_,i)=>[-1.44+i*.24,y(i/12),z]),.006,frame,24);for(let i=1;i<12;i++){k.ball(-1.44+i*.24,y(i/12)-.045,z,.032,.04,.032,glow([0xffe6a4,0xfff4d6][i%2]),8);if(i%3===0)k.halo(-1.44+i*.24,y(i/12)-.04,z,.42,0xffd890)}}
  k.move(0,2.3,.0,{axis:'z',sway:.05,rate:.8},()=>{k.rod(0,-.34,0,0,0,0,.008,G,{s:5});star(k,0,-.5,0,.19,0xffdf80,{look:'glow'})});
  // A deep sofa with cushions, a table with drinks and two pots of roses.
  k.at(0,.1,-.62,()=>{k.box(0,0,0,2.1,.14,.86,wood(p.wd),.03);for(const s of sides){k.pad(s*.5,.12,.04,1,.26,.82,cloth(p.a),.22,18);k.pad(s*.5,.32,-.34,.98,.52,.24,cloth(p.a),.3,18);k.pad(s*1.06,.1,0,.2,.46,.86,cloth(shade(p.a,-.08)),.35,16)}[[-.82,0xffffff,.4],[-.02,0xffd98a,0],[.82,0xb9a4ff,-.4]].forEach(([x,c,r])=>cushion(k,x,.56,-.2,.38,c,r))});
  k.at(0,.1,.62,()=>{k.lathe(0,0,0,[[0,0],[.28,0],[.26,.03],[.05,.06],[.05,.3],[0,.3]],G,20);k.cyl(0,.3,0,.42,.035,glass(0xdaf2ff),{s:32});k.hoop(0,.318,0,.42,.014,G,{lie:true,s:34});for(const [x,z,c] of [[-.17,.06,0xff8fb0],[.17,.08,0xffc85a]]){k.lathe(x,.335,z,[[0,0],[.045,0],[.01,.02],[.01,.08],[.05,.12],[.055,.2]],glass(0xffffff),14);k.lathe(x,.45,z,[[0,0],[.038,.01],[.044,.06],[0,.062]],gloss(c),12)}k.lathe(0,.335,-.14,[[0,0],[.07,0],[.09,.08],[.05,.14]],pearl(0xffffff),16);for(let i=0;i<7;i++){const t=i*2.4;smallRose(k,Math.sin(t)*.07,.46+.03*(i%2),-.14+Math.cos(t)*.07,.055,[p.a,0xffffff,0xff9fc0][i%3],{})}});
  for(const s of sides)k.at(s*1.16,.1,.86,()=>{k.lathe(0,0,0,[[0,0],[.16,0],[.21,.3],[.18,.3],[0,.26]],pearl(0xffffff),18);for(let i=0;i<11;i++){const t=i*2.4,r=.05+.045*Math.sqrt(i);smallRose(k,Math.sin(t)*r,.42-.02*i*.5,Math.cos(t)*r,.08,[0xffffff,0xff9fc0,p.a][i%3],{});if(i%2)k.leaf(0,.3,0,.26,.08,t,.5,leaf1,.6)}});k.halo(0,1.7,0,1,0xffdca0)
 }],
 ycine:[0xff6f91,0,(k,p)=>{
  k.box(0,0,0,3.4,.07,3,satin(0x40385e),.02);k.box(0,.065,.62,3,.02,1.6,cloth(shade(p.a,-.1)),.008);for(const s of sides)k.box(s*1.66,.05,0,.02,.035,2.9,glow(0xffd98a),.004);
  // The screen: a night with a moon, a castle and a boat that sails by.
  k.at(0,.07,-1.32,()=>{
   for(const s of sides){k.lathe(s*1.52,0,0,[[0,0],[.16,0],[.13,.06],[.05,.1],[.045,2.32],[0,2.32]],G,14);k.ball(s*1.52,2.4,0,.08,.08,.08,glow(0xffe6a4),12);k.halo(s*1.52,2.4,0,.6,0xffd890)}
   k.box(0,.42,0,2.96,1.84,.07,ink,.02);k.box(0,.48,.034,2.82,1.72,.012,glow(0x3c4bb8),.003);
   [0x4f60d0,0x7a78e0,0xb48ce6,0xf0a4d0,0xffc4a8].forEach((c,i)=>k.box(0,.98-i*.09,.041+i*.001,2.82,.1,.002,glow(c),.0005));k.box(0,.48,.047,2.82,.15,.004,glow(0x4a8ee0),.001);
   k.at(.8,1.72,.045,{rx:pi/2},()=>k.cyl(0,0,0,.24,.006,glow(0xfff2c0),{s:32}));for(let i=0;i<16;i++)k.slab(-1.3+((i*37)%53)/53*2.5,1.2+((i*23)%31)/31*.9,.043,'star',.05+.03*(i%3),.05+.03*(i%3),.004,glow(0xffffff),.001);
   const w=glow(0x2c2a72),t=(x,W,H)=>{k.box(x,.6,.052,W,H,.004,w,.001);k.poly([[x-W*.7,.6+H],[x+W*.7,.6+H],[x,.6+H+W*1.5]],.055,glow(0xff7fb0));k.box(x,.6+H*.6,.057,W*.25,.07,.002,glow(0xffe28a),.001)};t(-.95,.2,.5);t(-.62,.24,.74);t(-.3,.18,.44);k.box(-.62,.6,.05,.8,.26,.004,w,.001);
   k.move(.55,-4.36,.062,{axis:'z',sway:.075,rate:.35},()=>k.at(0,5,0,()=>{k.poly([[-.17,.03],[-.1,-.05],[.1,-.05],[.17,.03]],0,glow(0xffffff));k.poly([[.01,.06],[.15,.06],[.01,.32]],0,glow(0xffd36a));k.poly([[-.02,.06],[-.02,.26],[-.12,.06]],0,glow(p.a))}));
   for(let i=0;i<13;i++)k.ball((i-6)*.235,2.3,.03,.028,.028,.028,glow(i%2?0xffe08a:p.a),8);k.halo(0,1.3,.2,1,0xa9a4ff)
  });
  for(const s of sides)k.at(s*1.36,.07,-.86,{ry:-s*.35},()=>{k.box(0,0,0,.28,.8,.26,ink,.03);for(const [y,r] of [[.24,.1],[.56,.075]])k.at(0,y,.13,{rx:pi/2},()=>{k.hoop(0,.006,0,r,.014,G,{lie:true,s:20});k.lathe(0,0,0,[[r,0],[r*.4,-.02],[0,.01]],S,16)})});
  // Two deep chairs that look at it, popcorn between them, a projector behind.
  for(const s of sides)k.at(s*.68,.08,.62,{ry:pi},()=>{k.pad(0,0,0,.94,.4,.92,cloth(p.a),.42,20);k.pad(0,.24,-.36,.9,.58,.3,cloth(p.a),.4,18);for(const q of sides)k.pad(q*.42,.2,.0,.2,.3,.8,cloth(shade(p.a,-.1)),.42,14);k.pad(0,.02,.66,.62,.26,.42,cloth(shade(p.a,.14)),.42,16);cushion(k,0,.54,-.18,.34,0xffe3a0)});
  k.at(0,.08,.62,()=>{k.cyl(0,0,0,.05,.34,G,{s:12});k.cyl(0,.34,0,.2,.03,wood(0x9a6b45),{s:24});k.lathe(-.05,.37,.02,[[0,0],[.07,0],[.1,.18],[.09,.18]],gloss(0xe8463c),14);for(let i=0;i<7;i++)k.box(-.05+Math.sin(i/7*tau)*.086,.38,.02+Math.cos(i/7*tau)*.086,.022,.16,.022,W,.004);for(let i=0;i<14;i++){const t=i*2.4,r=.022*Math.sqrt(i);k.ball(-.05+Math.sin(t)*r,.58-.004*i,.02+Math.cos(t)*r,.027,.024,.027,[0xfff3c8,0xffe08a][i%2],6)}k.lathe(.11,.37,-.03,[[0,0],[.035,0],[.045,.13],[0,.13]],gloss(0x4fb8e8),12)});
  k.at(0,.07,1.24,()=>{for(let i=0;i<3;i++){const t=i/3*tau;k.rod(Math.sin(t)*.2,0,Math.cos(t)*.16,0,.92,0,.016,G,{s:6})}k.box(0,.92,0,.34,.22,.36,gloss(0xfff4e6),.04);k.at(0,1.03,-.18,{rx:-pi/2},()=>{k.cyl(0,0,0,.075,.07,S,{s:18});k.cyl(0,.07,0,.055,.008,glow(0xffffff),{s:18})});for(const s of sides)k.move(s*.09,1.3,0,{axis:'x',spin:1.2},()=>{k.hoop(0,0,0,.13,.018,ink,{s:20});for(let i=0;i<3;i++){const t=i/3*tau;k.rod(0,0,0,Math.cos(t)*.13,Math.sin(t)*.13,0,.012,S,{s:5})}});k.halo(0,1.03,-.3,.5,0xffffff)})
 }],
 yscope:[0x9a8cff,0,(k,p)=>{
  // A dais with the signs of the sky, and crystals around it.
  for(let i=0;i<3;i++){k.cyl(0,i*.11,0,1.06-i*.17,.11,i%2?satin(0xe6e2f8):marble,{s:48});k.hoop(0,.1+i*.11,0,1.055-i*.17,.012,i===1?glow(p.a):G,{lie:true,s:52})}
  k.cyl(0,.325,0,.66,.012,satin(0x262a66),{s:40});around(12,.55,(x,z,a,i)=>k.ball(x,.337,z,.026,.01,.026,glow(i%3?0xffffff:0xffd76a),7));around(24,.4,(x,z,a,i)=>i%2&&k.ball(x,.337,z,.013,.008,.013,glow(0xbcd0ff),6));
  around(7,.92,(x,z,a,i)=>{if(Math.cos(a)>.7)return;const n=3;for(let j=0;j<n;j++){const h=[.52,.34,.26][j]*(1+.24*(i%3)),r=.075-.014*j;k.at(x+Math.sin(j*2.1+i)*.07*(j?1:0),.1,z+Math.cos(j*2.1+i)*.07*(j?1:0),{rx:.2*Math.cos(a+j),rz:-.2*Math.sin(a+j)},()=>k.lathe(0,0,0,[[r*.7,0],[r,h*.3],[r*.85,h*.75],[0,h]],gem([shade(p.a,.25),0x8fe4ff,0xffb4ea][(i+j)%3]),6))}k.halo(x,.4,z,.45,p.a)},pi/7);
  // The telescope stands on a column of gold.
  k.lathe(0,.33,0,[[0,0],[.26,0],[.25,.05],[.1,.1],[.075,.3],[.12,.46],[.08,.56],[.14,.66],[.14,.72],[0,.72]],G,24);for(const s of sides)k.box(s*.17,.98,0,.05,.36,.16,G,.02);
  k.at(0,1.3,0,{rx:.82},()=>{k.lathe(0,-.72,0,[[0,0],[.075,0],[.08,.1],[.055,.12],[.055,.3],[.11,.34],[.12,.72],[.145,.76],[.15,1.4],[.19,1.44],[.2,1.62],[.17,1.62],[.16,1.5]],pearl(0xf6f0ff),28);for(const [y,r] of [[-.6,.08],[-.38,.115],[.05,.15],[.36,.155],[.7,.19],[.88,.2]])k.hoop(0,y,0,r,.02,G,{lie:true,s:28});k.cyl(0,.82,0,.165,.014,ice(0x9fd8ff),{s:26});k.cyl(0,-.735,0,.05,.02,glow(0x9fe8ff),{s:16});for(let i=0;i<9;i++){const a=i*2.4;k.ball(Math.sin(a)*.148,.1+i*.05,Math.cos(a)*.148,.014,.014,.014,glow(0xffe08a),6)}k.rod(.17,-.3,0,.17,.3,0,.026,G,{s:10})});
  k.halo(0,1.9,.6,.7,0xb8dcff);
  // Planets go round it, each on a ring of its own.
  [[.86,1.55,.3,.35,[[0xff9a6a,.085],[0x7fd8ff,.05]]],[.98,1.75,-.35,-.24,[[0xffd76a,.11],[0xc79bff,.06]]]].forEach(([r,y,tilt,spin,list],i)=>k.at(0,y,0,{rx:tilt,rz:tilt*.6},()=>k.move(0,0,0,{spin},()=>{k.hoop(0,0,0,r,.009,G,{lie:true,s:64});list.forEach(([c,s],j)=>{const a=j*2.6+i;k.ball(Math.sin(a)*r,0,Math.cos(a)*r,s,s,s,pearl(c),16);if(!j)k.at(Math.sin(a)*r,0,Math.cos(a)*r,{rx:.4},()=>k.hoop(0,0,0,s*1.6,.01,glow(shade(c,.4)),{lie:true,s:24}))})})));
  k.stars(18,2,2,2,0xffffff,.1)
 }],
 yspark:[0xffc66e,0,(k,p)=>{
  // A round table in white cloth, five floors of glasses on it.
  k.weave((u,v)=>{const a=u*tau,r=.46+.03*v+.022*Math.sin(a*14)*v;return [Math.sin(a)*r,.72*(1-v)+.004,Math.cos(a)*r]},84,5,cloth(0xfffaf2),true);k.cyl(0,.71,0,.5,.03,cloth(0xffffff),{s:40});k.hoop(0,.725,0,.5,.014,G,{lie:true,s:42});k.weave((u,v)=>{const a=u*tau;return [Math.sin(a)*(.475+.006*v),.7-v*(.1+.05*Math.abs(Math.sin(a*4))),Math.cos(a)*(.475+.006*v)]},64,2,satin(p.a),true);
  k.cyl(0,.74,0,.36,.03,G,{s:36});const colours=[p.a,0xff8fb0,0xff6f9c,0xc79bff,0x7fd8ff];
  const cup=(x,y,z,c)=>{k.lathe(x,y,z,[[0,0],[.042,0],[.036,.006],[.007,.014],[.007,.09],[.03,.11],[.072,.145],[.078,.185]],glass(0xf4fbff),12);k.lathe(x,y+.112,z,[[0,0],[.026,.002],[.066,.036],[.071,.058],[0,.06]],glow(c),12)};
  [[12,.29],[9,.215],[6,.145],[3,.08],[1,0]].forEach(([n,r],f)=>{const y=.77+f*.187;for(let i=0;i<n;i++){const a=(i+f*.5)/n*tau;cup(Math.sin(a)*r,y,Math.cos(a)*r,colours[f])}if(n>6){const m=n-6;for(let i=0;i<m;i++){const a=i/m*tau;cup(Math.sin(a)*r*.42,y,Math.cos(a)*r*.42,colours[f])}}});
  // The fountain on top fills the glasses below.
  k.ball(0,1.72,0,.03,.03,.03,G,8);star(k,0,1.84,0,.1,0xffe08a,{look:'glow'});for(let i=0;i<6;i++){const a=i/6*tau;k.move(Math.sin(a)*.09,1.68,Math.cos(a)*.09,{rise:-.72,rate:.55,phase:i*.6},()=>k.ball(0,0,0,.009,.03,.009,glow(0xfff0c0),5))}
  // Roses and pearls lie around the foot, two sparklers burn.
  around(9,.43,(x,z,a,i)=>{smallRose(k,x,.745,z,.05,[0xffffff,0xffa9c4,p.a][i%3],{});if(i%2)k.leaf(x,.745,z,.09,.04,a,.3,leaf2,.5)});for(const s of sides){k.rod(s*.4,.74,.16,s*.44,1.24,.18,.008,S,{s:5});k.move(s*.44,1.26,.18,{pulse:.3,rate:5,phase:s},()=>{for(let i=0;i<9;i++){const a=i*2.4,q=.09+.03*(i%3);k.rod(0,0,0,Math.sin(a)*q,(i/8-.4)*.2,Math.cos(a)*q,.004,glow(i%2?0xffe9a0:0xffffff),{s:4})}});k.halo(s*.44,1.26,.18,.26,0xffe0a0)}
  k.halo(0,1.5,0,.32,p.a);k.stars(16,.9,1.2,.9,0xffffff,.07)
 }],
 yskyl:[0x8fd0ff,0,(k,p)=>{
  k.cyl(0,0,0,.78,.1,ink,{s:44});k.hoop(0,.1,0,.77,.02,G,{lie:true,s:48});k.hoop(0,.05,0,.785,.012,glow(p.a),{lie:true,s:48});k.cyl(0,.1,0,.6,.05,satin(0x34326a),{s:36});around(16,.68,(x,z,a,i)=>k.ball(x,.108,z,.022,.012,.022,glow(i%2?0xffe08a:0xffffff),6));
  // Three lamps on forks. Their beams sweep across the sky.
  [[0,-.24,p.a,.16],[-.32,.2,0xff9fdc,-.26],[.32,.2,0xffe08a,.3]].forEach(([x,z,c,lean],i)=>{
   k.lathe(x,.14,z,[[0,0],[.14,0],[.12,.05],[.05,.08],[.045,.16],[0,.16]],G,16);for(const s of sides)k.box(x+s*.17,.3,z,.03,.24,.07,G,.012);k.box(x,.29,z,.36,.035,.08,G,.012);
   k.move(x,.52,z,{axis:i?'z':'x',sway:.2,rate:.45,phase:i*2.1},()=>k.at(0,0,0,{rz:-lean*.6},()=>{
    k.lathe(0,-.16,0,[[0,0],[.08,.01],[.13,.08],[.15,.3],[.135,.3],[.12,.12],[0,.1]],metal(0xe6eaf4),22);k.hoop(0,.14,0,.148,.016,G,{lie:true,s:24});k.cyl(0,.11,0,.13,.014,glow(shade(c,.5)),{s:22});
    for(const [r,a] of [[.42,0],[.24,.45]])k.weave((u,v)=>{const t=u*tau,q=.115+(r-.115)*v;return [Math.sin(t)*q,.14+v*2.5,Math.cos(t)*q]},22,4,glass(shade(c,.2+a)));
    k.halo(0,.2,0,.42,c)
   }))
  });
  star(k,0,.2,.02,.1,0xffd76a,{look:'glow'});k.stars(14,1.6,2.6,1.6,0xffffff,.09)
 }]
 }
}
