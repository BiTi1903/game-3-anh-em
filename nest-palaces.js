import {shade} from './nest-kit.js?v=c8cc55aee686';
import {storey} from './nest-rules.js?v=c8cc55aee686';
import {tau,gilt as gold,footOf,lancet,away,middle,scallop,conch,eaves,blaze,embers} from './nest-tower-parts.js?v=c8cc55aee686';
// The two greatest homes of nest-manors.js: the palace of the sea dragon and the
// palace of the phoenix. Heights count from the top of the walls that carry the
// roof. What is made inside k.move() swims, flies or sways: nest-build.js hands it
// to the scene as one living body.
const glow=c=>[c,'glow'],soft=c=>[c,'soft'],around=(n,r,fn)=>{for(let i=0;i<n;i++){const a=i/n*tau;fn(Math.sin(a)*r,Math.cos(a)*r,a,i)}};
// Is this the last floor, whose roof carries the crown of the house?
const summit=(home,f)=>!home.floors.slice(f+1).some(q=>q.tiles.size);
const broad=q=>Math.min(q.w,q.d)>=4;
// The middle of the front edge of a roof.
function front(cells){
 const xs=cells.map(c=>c[0]),mid=(Math.min(...xs)+Math.max(...xs)+1)/2,zs=cells.filter(c=>c[0]===Math.floor(mid)).map(c=>c[1]);
 return zs.length?[mid,Math.max(...zs)+1]:null
}

// ---- Long Cung Đại Dương --------------------------------------------------------
const nacre=[0xe3d6ff,'lumen'],blush=[0xff93c6,'lumen'],mint=[0x3fd0cc,'lumen'],coral=[0xff5d78,'satin'],aqua=[0x0fa3c4,'gloss'],lagoon=glow(0x9ff4ff);
const branch=(k,x,y,z,s,c)=>k.at(x,y,z,{s},()=>{for(const [a,l,b] of [[-.55,.8,.3],[0,1.15,-.2],[.6,.9,.25],[2.4,.7,.3]]){const u=Math.sin(a)*l*.6,v=Math.cos(a*.5)*.12*b;k.tube([[0,0,0],[u*.4,l*.45,v],[u,l,v*2]],.09,c,{steps:7,s:6,end:.04});k.ball(u,l,v*2,.055,.055,.055,c,6);k.tube([[u*.5,l*.5,v],[u*.5+.2,l*.78,v+.1]],.055,c,{steps:4,s:5,end:.03});k.ball(u*.5+.2,l*.78,v+.1,.04,.04,.04,c,6)}});
function jelly(k,r,c){
 k.lathe(0,0,0,[[r*.62,.02],[r,.1*r],[r*.98,r*.42],[r*.7,r*.82],[r*.3,r],[0,r*1.03]],[c,'glass'],18);k.lathe(0,r*.12,0,[[r*.5,0],[r*.66,r*.2],[r*.4,r*.56],[0,r*.66]],soft(c),12);
 around(9,r*.86,(x,z,a,i)=>k.tube([[x,.05,z],[x*.8,-r*.7,z*.8],[x*1.05,-r*1.25-r*.3*(i%2),z*1.05]],.022*r+.006,soft(shade(c,.3)),{steps:7,s:5,end:.006}));
 for(const a of [0,2,4])k.tube([[Math.sin(a)*r*.2,.1,Math.cos(a)*r*.2],[Math.sin(a)*r*.34,-r*.8,Math.cos(a)*r*.34],[Math.sin(a)*r*.12,-r*1.7,Math.cos(a)*r*.12]],.07*r,[shade(c,.55),'soft'],{steps:9,s:6,end:.012});
 k.halo(0,r*.3,0,r*3,c)
}
const fish=(k,x,y,z,a,s,c)=>k.at(x,y,z,{ry:a,s},()=>{k.ball(0,0,0,.09,.15,.27,soft(c),9);k.face([[0,0,-.2],[0,.2,-.46],[0,.03,-.36]],soft(shade(c,.4)),true);k.face([[0,0,-.2],[0,-.03,-.36],[0,-.2,-.46]],soft(shade(c,.4)),true);k.face([[0,.12,.08],[0,.27,-.1],[0,.12,-.12]],soft(shade(c,.4)),true)});
// Water that leaps from a shell and falls into a wide bowl.
function fall(k,x,z,a,r,top,foot,low){
 k.at(x,0,z,{ry:a},()=>{
  const h=top-foot,at=(v,w=0)=>[w,top-h*v**1.7,r+.12+.62*v**.62];
  scallop(k,0,top-.16,r-.02,.42,{rx:1.15},[nacre,mint],{n:7});
  k.weave((u,v)=>{const q=(u-.5)*(.3+.34*v),[,y,s]=at(v);return [q,y,s+.05*Math.cos(u*Math.PI*3)]},8,12,[0xbff6ff,'glass'],true);k.weave((u,v)=>{const q=(u-.5)*(.18+.2*v),[,y,s]=at(v);return [q,y,s-.02]},5,10,soft(0x7fe2ff),true);
  k.lathe(0,foot-.02,r+.72,[[.4,0],[.66,.05],[.84,.26],[.88,.34],[.8,.34],[.7,.24]],nacre,24);k.hoop(0,foot+.32,r+.72,.85,.025,gold,{lie:true,s:30});k.lathe(0,foot+.22,r+.72,[[.76,0],[0,.02]],soft(0x6fe3f2),24);
  around(7,.2,(u,v,b,i)=>k.ball(u*1.3,foot+.27,r+.74+v*1.3,.11,.07,.11,soft(0xf2feff),7));k.halo(0,foot+.5,r+.8,1.3,0x7fe9ff);
  if(!low)for(let i=0;i<3;i++)k.move(0,top-.1,r+.42+.1*i,{rise:-h+.4,rate:.42,phase:i/3},()=>{for(let j=0;j<4;j++)k.ball((j-1.5)*.1,-.16*j,.02*j,.026,.12,.026,glow(0xf4ffff),6)})
 })
}
function sea({k,home,f,cells,corners,rects,rim,H,X,Z,Q,low}){
 const s=low?10:22,crown=summit(home,f);
 // Strings of pearls swing along the eaves, a small shell stands where they meet.
 rim.forEach(([x,y,z,dx,dz],i)=>{
  const t=((dx?z:x)/2%1+1)%1,hang=.1+.24*Math.sin(Math.PI*t);
  k.box(x+dx*.03,y-.1,z+dz*.03,dx?.1:.26,.13,dz?.1:.26,nacre,.012);k.box(x+dx*.05,y+.01,z+dz*.05,dx?.12:.26,.085,dz?.12:.26,gold,.008);
  if(!low||i%3===0)k.ball(x+dx*.1,y-.08-hang,z+dz*.1,.055,.055,.055,t>.42&&t<.58?glow(0xfff0fa):nacre,low?5:7);
  if(t<.13&&(!low||i%2===0))scallop(k,x+dx*.06,y+.03,z+dz*.06,.36,{ry:Math.atan2(dx,dz)},[blush,nacre],{n:low?4:5,rows:2})
 });
 corners.forEach((q,i)=>{
  const r=crown?.5:.62,x=q.x+q.dx*.42,z=q.z+q.dz*.42,foot=footOf(home,f,x,z,r),up=crown?2.1:1+1.1*(i%2),a=away(q);
  k.lathe(x,foot,z,[[r*1.42,0],[r*1.36,.16],[r*1.08,.34],[r*1.02,.5]],mint,s);k.cyl(x,foot+.3,z,r,up-foot-.3,nacre,{s,top:r*.86});
  // Two ribbons wind up the shaft.
  const h=up-foot-.6,turns=Math.max(1,h/3.1);
  for(const [b,c] of [[0,gold],[Math.PI,aqua]])k.tube(Array.from({length:Math.ceil(turns*9)+1},(_,j,)=>{const t=j/Math.ceil(turns*9),g=b+a+t*turns*tau,e=r*(1-.14*t)*1.01;return [x+Math.sin(g)*e,foot+.45+t*h,z+Math.cos(g)*e]}),.05,c,{steps:Math.ceil(turns*(low?10:22)),s:low?5:6});
  for(let y=foot+1.1,n=0;y<up-1;y+=storey*.72,n++)lancet(k,x,y,z,r*.95,a+(n%2?.5:-.3),.6,gold,lagoon);
  // A crown of shells carries the turned roof.
  k.cyl(x,up-.12,z,r*1.02,.12,gold,{s});k.lathe(x,up-.02,z,[[r*.84,0],[r*1.16,.2],[r*1.1,.24]],nacre,s);
  around(low?5:8,r*1.02,(u,v,b,n)=>scallop(k,x+u,up+.02,z+v,r*.72,{ry:b,rx:.42},[n%2?blush:mint,nacre],{n:low?4:5,rows:2}));
  conch(k,x,up+.16,z,r*1.02,crown?2:2.4,i%2?mint:blush,{turns:low?3:5,s:low?10:22});
  const tip=up+.16+(crown?2:2.4);k.ball(x,tip+.08,z,.15,.15,.15,glow(0xfff2fb),low?8:12);k.halo(x,tip+.08,z,.62,0xffc9ec);k.halo(x,tip+.08,z,.42,0xffffff,true);
  if(foot<-storey*f-2){for(const e of [-1.1,1.2])branch(k,x+Math.sin(a+e)*r*1.5,foot,z+Math.cos(a+e)*r*1.5,.62+.2*(i%2),e<0?coral:[0xffb25e,'satin'])}
  // The two that stand at the front of the great hall pour water.
  if(!f&&q.z===Math.max(...corners.map(p=>p.z)))fall(k,x,z,0,r,-.5,foot,low)
 });
 // One great shell stands over the middle of every front, with a pearl in it.
 const face=front(cells);if(face){
  const [x,z]=face,r=[1.75,1.3,.95][f],w=r*.62;
  scallop(k,x,.0,z+.42,r,{rx:-.1},[blush,nacre],{n:low?7:11,rows:low?3:4,hollow:.22});for(const e of [-1,1]){scallop(k,x+e*r*1.12,-.02,z+.4,r*.62,{rz:-e*.34,rx:-.08},[mint,nacre],{n:low?5:7,rows:low?2:3,hollow:.2});scallop(k,x+e*r*1.72,-.04,z+.4,r*.4,{rz:-e*.5},[blush,nacre],{n:low?4:5,rows:2,hollow:.2})}
  k.box(x,-.14,z+.4,r*4,.16,.26,gold,.03);k.ball(x,r*.3,z+.62,w*.42,w*.42,w*.42,glow(0xfff2fb),low?12:18);k.halo(x,r*.3,z+.8,r*1.5,0xffc4ea);k.halo(x,r*.3,z+.9,r*.8,0xffffff,true)
 }
 rects.filter(broad).slice(0,3).forEach((q,i)=>{
  const [x,y,z]=middle(q,H,X,Z,Q);
  if(!crown||i){
   // A clam opens over each wing and shows its pearl.
   k.lathe(x,y-.3,z,[[1,0],[.86,.3],[.5,.42]],gold,s);
   k.at(x,y+.16,z,()=>{scallop(k,0,0,-.72,1.5,{rx:1.42},[blush,nacre],{n:low?7:11,rows:low?3:5,hollow:.3});scallop(k,0,.12,-.74,1.55,{rx:.12},[blush,nacre],{n:low?7:11,rows:low?3:5,hollow:.42})});
   k.move(x,y+.78,z+.02,{bob:.05,rate:1.1,phase:x},()=>{k.ball(0,0,0,.42,.42,.42,glow(0xfff0fa),low?12:20);k.halo(0,0,0,1.9,0xffbfe6);k.halo(0,0,.1,1,0xffffff,true)});
   for(const e of [-1,1])branch(k,x+e*1.15,y-.42,z+.35,.8,coral);return
  }
  // The great tower: a ring of shells, a hall of light and the dragon of the sea.
  k.cyl(x,y-.7,z,2.1,.8,mint,{s:low?16:28});k.hoop(x,y+.1,z,2.1,.06,gold,{lie:true,s:low?22:40});
  around(low?6:12,1.9,(u,v,b,n)=>scallop(k,x+u,y,z+v,1.05,{ry:b,rx:.62},[n%2?blush:mint,nacre],{n:low?5:7,rows:low?2:3}));
  k.cyl(x,y,z,1.36,1.5,nacre,{s:low?16:28});around(8,1.5,(u,v,b)=>{k.cyl(x+u,y+.05,z+v,.1,1.36,nacre,{s:low?7:10});k.cyl(x+u,y+1.34,z+v,.15,.08,gold,{s:low?7:10})});for(let n=0;n<8;n++)lancet(k,x,y+.42,z,1.38,(n+.5)/8*tau,.96,gold,lagoon);
  k.lathe(x,y+1.4,z,[[1.4,0],[1.76,.08],[1.8,.2],[1.6,.3],[0,.34]],gold,low?18:32);
  for(const [n,r,b,o] of [[10,1.46,.78,0],[8,1.05,.42,.4]])around(low?5:n,r,(u,v,c,m)=>scallop(k,x+Math.sin(c+o)*r,y+1.62,z+Math.cos(c+o)*r,.86,{ry:c+o,rx:b},[m%2?nacre:blush,nacre],{n:low?5:7,rows:low?2:3}));
  k.at(x+.08,y+1.62,z-.1,{s:2.15},()=>{
   k.sculpt('loong',[[0xffc42e,'gilt'],nacre,[0x18b9c4,'satin'],nacre]);
   for(const e of [-1,1]){const u=.72+(e>0?-.02:.1),w=.54+(e>0?.075:0);k.ball(u,2.495,w,.036,.036,.032,glow(0xaefbff),low?8:12)}
  });
  k.halo(x,y+4.6,z-1.4,6,0x2c7f9c);
  k.move(x+3.35,y+6.75,z+2.1,{bob:.16,rate:1.2},()=>{k.ball(0,0,0,.36,.36,.36,glow(0xffd3ee),low?12:22);for(let n=0;n<6;n++){const a=n/6*tau;k.at(Math.sin(a)*.44,Math.cos(a)*.44,-.04,{rz:-a},()=>k.cyl(0,0,0,.09,.3+.12*(n%2),[0xffd257,'glow'],{s:6,top:.01}))}k.halo(0,0,0,2.4,0xffc4ea);k.halo(0,0,0,1.5,0xffffff,true)});
  // A stream of water carries a school of fish around the dragon.
  k.move(x,y+3.9,z,{axis:'y',spin:.05,bob:.12,rate:.6},()=>{
   for(const [o,c] of [[0,0x8ff0ff],[Math.PI,0xc7b0ff]])k.tube(Array.from({length:low?15:22},(_,j)=>{const t=j/(low?14:21),a=o+t*4.4,r=3.7-.5*t;return [Math.sin(a)*r,-1.1+2.6*t+.14*Math.sin(t*14),Math.cos(a)*r]}),.13,[c,'glass'],{steps:low?20:60,s:low?5:7,end:.02});
   for(let n=0;n<(low?6:16);n++){const t=(n%(low?3:8))/(low?3:8),o=n<(low?3:8)?0:Math.PI,a=o+.3+t*4,r=3.7-.5*t;fish(k,Math.sin(a)*(r+.12*(n%3-1)),-1.02+2.5*t,Math.cos(a)*r,a+Math.PI/2,.9-.25*t,[0xffb04d,0xff7fa6,0x6fe0ff,0xffe27a][n%4]);if(n%2)k.halo(Math.sin(a)*r,-1.02+2.5*t,Math.cos(a)*r,.4,0xaef6ff,true)}
  });
  // Dolphins leap around the upper floor.
  k.move(x,-.9,z,{axis:'y',spin:-.032,bob:.42,rate:.62},()=>{for(let n=0;n<3;n++){const a=n/3*tau;k.at(Math.sin(a)*6.7,.5*Math.sin(n*2),Math.cos(a)*6.7,{ry:a-Math.PI/2,s:1.35},()=>k.sculpt('dolphin',[[0x3f9fe6,'lumen'],nacre,[0x2a7fd0,'lumen']]));k.halo(Math.sin(a)*6.7,.6,Math.cos(a)*6.7,1.1,0x8fe9ff)}});
  [[8.6,.4,1.2,0xff9fdc],[7.6,1.9,2.6,0x8fe4ff],[9.4,3.3,.2,0xc3a4ff],[7.4,4.4,3.6,0xffc48f],[9,5.5,1.9,0x8ff5d4]].slice(0,low?2:5).forEach(([r,a,u,c],n)=>k.move(x+Math.sin(a)*r,u,z+Math.cos(a)*r,{bob:.45,rate:.55+.07*n,phase:n*1.9},()=>jelly(k,.52+.1*(n%3),c)));
  if(!low)for(let n=0;n<6;n++){const a=n*2.4;k.move(x+Math.sin(a)*(2.6+n*.5),-1.5,z+Math.cos(a)*(2.6+n*.5),{rise:7.5,rate:.045+.006*n,phase:n*.17},()=>{for(let j=0;j<4;j++)k.ball(.16*Math.sin(j*2.1),j*.42,.16*Math.cos(j*2.1),.05+.03*(j%3),.05+.03*(j%3),.05+.03*(j%3),[0xe4fdff,'glass'],8);k.halo(0,.5,0,.3,0xffffff,true)})}
 })
}

// ---- Thiên Cung Phượng Hoàng --------------------------------------------------------
const ivory=[0xfff0da,'lumen'],cinnabar=[0xc9301f,'lumen'],flameInks=embers;
// A feather that hangs from its root. a turns it to the side.
const feather=(k,x,y,z,l,w,a,c,t=.02,tilt=0)=>k.at(x,y,z,{rz:a,rx:tilt},()=>k.ball(0,-l*.5,0,w*.5,l*.5,t,c,8));
function wing(k,s,low){
 const n=low?8:12,arm=t=>[s*(.1+1.12*t),.1+.98*Math.sin(t*1.75)];
 for(let i=0;i<n;i++){const t=.12+.88*i/(n-1),[x,y]=arm(t);feather(k,x,y,-.05,1.35-.62*(1-t),.2,s*(.02+1.32*t),soft(flameInks[3]),.022);k.ball(x+s*Math.sin(.02+1.32*t)*(1.3-.62*(1-t)),y-Math.cos(.02+1.32*t)*(1.3-.62*(1-t)),-.045,.045,.045,.03,glow(0xffe58a),7)}
 for(let i=0;i<n;i++){const t=.08+.9*i/(n-1),[x,y]=arm(t);feather(k,x,y,0,.9-.34*(1-t),.18,s*(.02+1.2*t),soft(flameInks[2]),.024)}
 for(let i=0;i<n;i++){const t=.05+.92*i/(n-1),[x,y]=arm(t);feather(k,x,y+.02,.045,.52-.12*(1-t),.17,s*(.02+1.06*t),glow(flameInks[1]),.026)}
 for(let i=0;i<n;i++){const t=.03+.95*i/(n-1),[x,y]=arm(t);feather(k,x,y+.05,.085,.26,.15,s*(.02+.9*t),glow(flameInks[0]),.03)}
 k.tube([[0,.02,.09],[...arm(.35),.1],[...arm(.7),.1],[...arm(1),.06]],.07,gold,{steps:12,end:.025})
}
function lantern(k,s=1){
 k.rod(0,0,0,0,-.3*s,0,.012*s,gold,{s:5});k.lathe(0,-.4*s,0,[[.2*s,0],[.24*s,.03*s],[.1*s,.11*s],[0,.14*s]],gold,8);k.lathe(0,-.86*s,0,[[.13*s,0],[.25*s,.12*s],[.28*s,.24*s],[.24*s,.38*s],[.15*s,.47*s]],glow(0xff8a4a),12);
 k.lathe(0,-.9*s,0,[[0,-.02*s],[.16*s,0],[.15*s,.05*s]],gold,8);k.ball(0,-.98*s,0,.045*s,.045*s,.045*s,gold,7);for(const x of [-.03,.03])k.rod(x*s,-1.3*s,0,x*s*.5,-1*s,0,.014*s,cinnabar,{s:5});k.halo(0,-.63*s,0,.72*s,0xff9a4d)
}
const curl=(k,x,y,z,r,dir,o={})=>k.at(x,y,z,o,()=>k.tube(Array.from({length:13},(_,i)=>{const t=i/12,a=t*8.4*dir,q=r*(1-t*.84);return [Math.cos(a)*q,Math.sin(a)*q,0]}),r*.09,gold,{steps:28,s:5}));
function cloud(k,x,y,z,r,a=0){
 k.at(x,y,z,{ry:a,s:[1,.72,.8]},()=>k.crown(0,0,0,[[0,r*.5,0,r],[r*1.05,r*.24,.1*r,r*.72],[-r*1.05,r*.22,0,r*.76],[r*1.85,0,0,r*.45],[-r*1.8,0,.1*r,r*.48],[.4*r,r*.16,r*.55,r*.62],[-.5*r,r*.1,r*.55,r*.6]],[0xffe6d6,'soft'],12));
 for(const [u,v,q,d] of [[-.45,.36,.34,1],[.62,.22,.3,-1]])curl(k,x+Math.cos(a)*u*r+Math.sin(a)*r*.98,y+v*r,z-Math.sin(a)*u*r+Math.cos(a)*r*.98,q*r,d,{ry:a})
}
// A small round temple with light between its pillars.
function kiosk(k,x,y,z,r,h,low){
 k.lathe(x,y-.5,z,[[r*1.12,0],[r*1.12,.44],[r*1.2,.5],[r*1.16,.58],[0,.6]],ivory,24);k.hoop(x,y+.05,z,r*1.19,.035,gold,{lie:true,s:32});k.cyl(x,y+.08,z,r*.74,h-.1,soft(0xf2b46a),{s:20});
 around(8,r*.9,(u,v,b)=>{k.cyl(x+u,y+.06,z+v,.05+r*.035,h,cinnabar,{s:9});k.cyl(x+u,y+h-.08,z+v,.08+r*.04,.08,gold,{s:9});k.at(x+u*.86,y+.1,z+v*.86,{ry:b},()=>{for(const e of [-.09,.09])k.box(e*r,0,0,.02,h-.2,.02,gold,.004)})});
 k.lathe(x,y+h-.04,z,[[r*.9,0],[r*1.05,.08],[r*1.12,.18],[r*.4,.2]],gold,24);if(!low)around(16,r*1.03,(u,v,b)=>k.box(x+u,y+h+.02,z+v,.1,.1,.1,cinnabar,.02))
}
function phoenix({k,home,f,cells,rects,rim,tips,H,X,Z,Q,low}){
 const crown=summit(home,f),roof=[0xe02a1c,'soft'];
 rim.forEach(([x,y,z,dx,dz],i)=>{
  k.box(x+dx*.02,y-.11,z+dz*.02,dx?.09:.26,.1,dz?.09:.26,cinnabar,.01);k.box(x+dx*.05,y,z+dz*.05,dx?.1:.26,.05,dz?.1:.26,gold,.008);
  const t=Math.round((dx?z:x)*4+.5);if(t%2)k.ball(x+dx*.1,y-.05,z+dz*.1,.062,.062,.062,gold,7);if(t%4===0&&!low){k.box(x-dx*.2,y-.27,z-dz*.2,dx?.36:.12,.1,dz?.36:.12,cinnabar,.014);k.box(x-dx*.28,y-.36,z-dz*.28,dx?.22:.16,.1,dz?.22:.16,gold,.014)}
 });
 // Every corner ends in a flame of gold with a lantern under it.
 for(const [i,j] of tips){
  const y0=H(i,j),out=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a,b,H(i+a*2,j+b*2)]).sort((a,b)=>b[2]-a[2])[0],sx=-out[0]*.707,sz=-out[1]*.707,x=X+i/Q,z=Z+j/Q;
  k.tube([[x-sx*.7,y0-.12,z-sz*.7],[x,y0+.06,z],[x+sx*.34,y0+.36,z+sz*.34],[x+sx*.3,y0+.72,z+sz*.3],[x+sx*.06,y0+.84,z+sz*.06]],.085,gold,{steps:14,s:7,end:.018});
  for(const [t,u,h] of [[.16,.2,.34],[.34,.42,.3],[.36,.7,.24]])k.at(x+sx*t,y0+u,z+sz*t,{ry:Math.atan2(sx,sz),rx:.7},()=>k.lathe(0,0,0,[[.07,0],[.08,.06],[0,h]],gold,6));
  k.at(x+sx*.3,y0+.28,z+sz*.3,()=>lantern(k,f?.8:1))
 }
 // A fan of plumes around a burning sun crowns the middle of every front.
 const face=front(cells);if(face&&!crown){
  const [x,z]=face,r=f?.95:1.3;
  k.at(x,-.05,z+.42,{rx:-.12},()=>{
   for(const [n,l,w,c,d] of [[13,1.5,.3,embers[3],0],[11,1.18,.26,embers[2],.05],[9,.86,.22,embers[0],.1]])for(let i=0;i<n;i++)feather(k,0,.05,d,r*l,r*w,Math.PI+(i/(n-1)*2-1)*1.36,d<.1?soft(c):glow(c),.03);
   for(let i=0;i<13;i++){const a=(i/12*2-1)*1.36;k.ball(Math.sin(a)*r*1.36,.05+Math.cos(a)*r*1.36,.05,r*.07,r*.09,.04,gold,9)}
   k.hoop(0,.05,.14,r*.46,.05,gold,{arc:Math.PI,from:-Math.PI/2,s:24});k.ball(0,.12,.18,r*.32,r*.32,r*.3,glow(0xffc65a),18);k.halo(0,.2,.4,r*1.25,0xff9a45);k.halo(0,.2,.5,r*.55,0xfff0b8,true)
  });
  k.box(x,-.16,z+.42,r*3.3,.16,.3,gold,.03);for(const e of [-1,1])curl(k,x+e*r*1.62,.12,z+.42,r*.24,e)
 }
 rects.filter(broad).slice(0,3).forEach((q,i)=>{
  const [x,y,z]=middle(q,H,X,Z,Q);
  if(!crown||i||Math.min(q.w,q.d)<5){
   // A little temple with a burning pearl on each side hall.
   kiosk(k,x,y-.1,z,.82,.95,low);eaves(k,x,y+.95,z,1.5,.95,roof);k.lathe(x,y+1.86,z,[[.2,0],[.3,.1],[.12,.22],[.24,.34],[.05,.42]],gold,14);
   around(6,.2,(u,v,b)=>blaze(k,x+u,y+2.2,z+v,.5,{ry:b,rx:.3}));k.ball(x,y+2.56,z,.26,.26,.26,glow(0xffd27a),16);k.halo(x,y+2.56,z,1.15,0xff9a45);k.halo(x,y+2.56,z,.55,0xfff0b8,true);return
  }
  kiosk(k,x,y-.25,z,1.75,1.45,low);eaves(k,x,y+1.3,z,2.75,1.15,roof);kiosk(k,x,y+2.35,z,1.05,.95,low);eaves(k,x,y+3.38,z,1.85,.95,roof);
  k.lathe(x,y+4.2,z,[[.34,0],[.52,.12],[.26,.3],[.44,.46],[.4,.54],[0,.56]],gold,20);around(10,.36,(u,v,b)=>blaze(k,x+u,y+4.5,z+v,.7,{ry:b,rx:.55}));
  const by=y+4.5,S=2.1;
  // The sun turns behind the bird.
  k.move(x,by+2.55*1,z-1.25,{axis:'z',spin:.012},()=>{
   k.hoop(0,0,0,2.5,.07,gold,{s:low?40:72});k.hoop(0,0,0,2.22,.03,glow(0xffd98a),{s:low?40:72});
   for(let n=0;n<24;n++)k.at(0,0,0,{rz:n/24*tau},()=>{k.lathe(0,2.56,0,[[.1,0],[.07,.2],[0,n%2?.42:.82]],n%2?gold:glow(0xffc65a),6);if(n%4===0)k.halo(0,3.1,0,.38,0xffd98a,true)})
  });
  k.halo(x,by+2.4,z-1.6,4.2,0x8c3f18);
  k.at(x,by,z,{s:S},()=>{
   k.sculpt('bird',[[0xff7a2c,'gloss'],soft(0xffc24d),gold]);
   for(const e of [-1,1])k.ball(e*.06,1.255,.285,.017,.02,.013,glow(0xfff6c8),8);
   for(let n=0;n<5;n++)feather(k,0,1.3,.22-.05*n,.32-.02*n,.055,Math.PI,glow(flameInks[n%3]),.014,.4+.3*n)
  });
  for(const e of [-1,1])k.move(x+e*.16*S,by+.94*S,z-.06*S,{axis:'z',sway:.1*e,rate:1.15},()=>k.at(0,0,0,{ry:-e*.26,s:S*1.12},()=>wing(k,e,low)));
  // Long plumes stream from its tail and end in eyes of light.
  k.move(x,by+.72*S,z-.34*S,{axis:'y',sway:.07,rate:.7},()=>{
   const n=low?5:9;for(let j=0;j<n;j++){
    const t=(j/(n-1)-.5)*2,a=t*2.05,l=j%2?2.7:3.5,sn=Math.sin(a),cs=Math.cos(a),line=v=>[sn*l*v*(1+.1*v),cs*l*v*.72-.35*v*v+(.5*Math.sin(v*5)+(Math.abs(t)>.6?-.5:0)*v),-.35-.9*Math.sin(v*2.4)];
    const side=[cs,-sn*.72],c=[flameInks[j%2?2:3],'soft'];
    for(const back of [false,true])k.weave((u,v)=>{const p=line(v),w=(u-.5)*(.26+.5*Math.sin(Math.PI*v**.8));return [p[0]+side[0]*w,p[1]+side[1]*w,p[2]+.05*Math.cos(u*Math.PI*2)]},4,low?8:14,c,back);
    k.tube(Array.from({length:9},(_,m)=>{const p=line(m/8);return [p[0],p[1],p[2]+.07]}),.045,glow(flameInks[0]),{steps:18,s:5,end:.018});
    const p=line(1);k.ball(...p,.24,.3,.05,gold,12);k.ball(p[0],p[1],p[2]+.03,.16,.21,.05,glow(0xff6a4a),11);k.ball(p[0],p[1],p[2]+.07,.08,.11,.03,glow(0xfff2b8),9);k.halo(p[0],p[1],p[2]+.1,.52,0xffb35a)
   }
  });
  // Clouds drift past, lamps climb into the sky and sparks rise from the fire.
  [[7.6,1.75,-1.2,.95],[7.9,4.55,.2,1.05],[7,2.5,1.4,.8],[7.6,3.7,-1.4,1]].slice(0,low?2:4).forEach(([r,a,u,c],n)=>k.move(x+Math.sin(a)*r,u,z+Math.cos(a)*r,{bob:.22,rate:.4+.06*n,phase:n*1.6},()=>cloud(k,0,0,0,c,a)));
  if(!low){
   for(let n=0;n<7;n++){const a=n*2.4+.6,r=4.6+n*.7;k.move(x+Math.sin(a)*r,-3,z+Math.cos(a)*r,{rise:15,rate:.016+.002*(n%4),phase:n/7},()=>{k.lathe(0,0,0,[[.2,0],[.29,.2],[.31,.42],[.2,.58],[0,.62]],glow(n%2?0xffb066:0xff8f5a),10);k.hoop(0,.01,0,.2,.018,gold,{lie:true,s:12});k.halo(0,.3,0,.82,0xff9d50)})}
   for(let n=0;n<8;n++){const a=n*2.1,r=.8+.32*n;k.move(x+Math.sin(a)*r,by-1,z+Math.cos(a)*r,{rise:6.5,rate:.07+.01*(n%5),phase:n*.13},()=>{k.ball(0,0,0,.045,.06,.045,glow(0xffd27a),6);k.halo(0,0,0,.32,n%2?0xffd98a:0xff9a5a,true);k.halo(.4,.5,.2,.24,0xffe6a8,true)})}
  }
 })
}
export const palaces={sea,phoenix};

// One square metre of their roofs: scales of the sea and tiles like embers.
const css=(hex,k=1)=>'rgba('+(hex>>16)+','+(hex>>8&255)+','+(hex&255)+','+k+')';
export function scales(g,N,ink,edge,across,rows){
 const w=N/across,h=N/rows;
 for(let j=rows;j>=-1;j--)for(let i=-1;i<=across;i++){
  const x=i*w+(j&1?w/2:0),y=j*h,[light,mid,dark]=ink(((i%across)+across)%across,((j%rows)+rows)%rows),q=g.createRadialGradient(x+w*.4,y+h*.3,1,x+w/2,y+h*.4,w*.75);
  q.addColorStop(0,css(light));q.addColorStop(.5,css(mid));q.addColorStop(1,css(dark));g.fillStyle=q;g.beginPath();g.moveTo(x+1,y-h*.6);g.lineTo(x+w-1,y-h*.6);g.lineTo(x+w-1,y+h*.45);g.arc(x+w/2,y+h*.45,w/2-1,0,Math.PI);g.closePath();g.fill();
  // A wet glint near the top and a pale rim inside the gilt one give every scale a belly.
  g.fillStyle='rgba(255,255,255,.20)';g.beginPath();g.ellipse(x+w*.36,y+h*.34,w*.13,h*.10,-.5,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1.6;g.beginPath();g.arc(x+w/2,y+h*.45,w/2-5.5,.35,Math.PI-.35);g.stroke();
  g.strokeStyle=css(edge);g.lineWidth=2.6;g.beginPath();g.arc(x+w/2,y+h*.45,w/2-2,.15,Math.PI-.15);g.stroke()
 }
}
export const palaceTiles={
 // One sea, a little lighter in every other row, with a single scale of green light.
 sea(g,N){const inks=[[0x7ce4ec,0x159fc0,0x07588c],[0x74c8f4,0x1781c4,0x0a4488]];scales(g,N,(i,j)=>i===1&&j===2?[0x9cf5dc,0x25b8a4,0x07687a]:inks[j%2],0xf3c65a,4,4)},
 phoenix(g,N){const inks=[[0xffc04a,0xf06a12,0xa62a08],[0xff8a3a,0xd22e10,0x7a0f0c],[0xff6a3a,0xb81a14,0x5e0812],[0xffa63c,0xe04a10,0x8c1a08]];scales(g,N,(i,j)=>inks[[1,1,3,3][(i+j*2)%4]],0xf0b858,4,4)}
};
// How rough and how metallic they are, and how much they shine after dark.
export const palaceShine={sea:[.36,.1,.35],phoenix:[.48,.05,.24]};
