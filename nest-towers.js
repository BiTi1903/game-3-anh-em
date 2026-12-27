import {shade} from './nest-kit.js?v=4f4f6e6e7b1d';
import {storey,wallHigh,cell} from './nest-rules.js?v=4f4f6e6e7b1d';
// What stands on the roofs of the grand homes in nest-manors.js, and the towers
// at their corners. A tower runs down to the ground, or to the first floor that
// is in its way, so it never comes through a room. Heights count from the top of
// the walls that carry the roof.
const tau=Math.PI*2,gold=[0xf2bd48,'metal'];
// The outer corners of a roof, the longest sides first, and none too close to another.
export function cornersOf(cells,most=8){
 const has=new Set(cells.map(([x,z])=>cell(x,z))),run=(x,z,dx,dz,ox,oz)=>{let n=0;while(has.has(cell(x+dx*n,z+dz*n))&&!has.has(cell(x+dx*n+ox,z+dz*n+oz)))n++;return n},out=[];
 for(const [x,z] of cells)for(const dx of [-1,1])for(const dz of [-1,1]){
  if(has.has(cell(x+dx,z))||has.has(cell(x,z+dz)))continue;
  const side=Math.min(run(x,z,-dx,0,0,dz),run(x,z,0,-dz,dx,0));if(side>=2)out.push({x:x+(dx>0),z:z+(dz>0),dx,dz,side})
 }
 return out.sort((a,b)=>b.side-a.side).filter((q,i,all)=>!all.slice(0,i).some(o=>Math.hypot(o.x-q.x,o.z-q.z)<1.9)).slice(0,most)
}
// How far down a round tower at x, z may reach.
export function footOf(home,f,x,z,r){
 const top=f*storey+wallHigh;
 for(let g=f-1;g>=0;g--)for(const [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(home.floors[g].tiles.has(cell(Math.floor(x+a),Math.floor(z+b))))return (g+1)*storey-.12-top;
 return -.06-top
}
// Rings of [radius, height] joined by flat faces, each with a light of its own.
const lights=[.3,-.04,.16,-.18,.46,.06,-.1,.24];
function cut(k,x,y,z,outline,inks,look='gem',n=6,turn=0){
 const rows=outline.map(([r,h],j)=>r?Array.from({length:n},(_,i)=>{const a=(i+turn+(j%2?.5:0)*(n>6?1:0))/n*tau;return [x+Math.sin(a)*r,y+h,z+Math.cos(a)*r]}):[[x,y+h,z]]);
 for(let j=0;j<rows.length-1;j++){const p=rows[j],q=rows[j+1];for(let i=0;i<n;i++){
  const tint=m=>[shade(inks[(i+j+m)%inks.length],lights[(i*3+j*5+m)%8]),look],a=p[i%p.length],b=p[(i+1)%p.length],c=q[(i+1)%q.length],d=q[i%q.length];
  if(p.length>1)k.face([a,b,c],tint(0));if(q.length>1)k.face([a,c,d],tint(p.length>1?2:0))
 }}
}
const shard=(k,x,y,z,r,h,inks,o={})=>k.at(x,y,z,o,()=>cut(k,0,0,0,[[r*.72,0],[r,h*.2],[r*.86,h*.72],[0,h]],inks,o.look));
const finial=(k,x,y,z,s=1,c=gold)=>k.lathe(x,y,z,[[.09,0],[.05,.09],[.12,.2],[.12,.28],[.04,.4],[.065,.48],[.02,.58],[0,.95]].map(([r,h])=>[r*s,h*s]),c,12);
const pennant=(k,x,y,z,s,c,a=.6)=>{k.rod(x,y,z,x,y+1.15*s,z,.022*s,gold,{s:6});k.at(x,y+.72*s,z,{ry:a},()=>k.weave((u,v)=>[u*.72*s+.02,(v-.5)*.4*s*(1-u*.85)+Math.sin(u*5)*.04*s,Math.sin(u*6)*.07*s],8,3,c));k.at(x,y+.72*s,z,{ry:a},()=>k.weave((u,v)=>[u*.72*s+.02,(v-.5)*.4*s*(1-u*.85)+Math.sin(u*5)*.04*s,Math.sin(u*6)*.07*s-.004],8,3,c,true));k.ball(x,y+1.17*s,z,.05*s,.05*s,.05*s,gold,8)};
// A round roof whose tiles lie in rings.
function cone(k,x,y,z,r,h,tint,s=22,sway=.16){
 const n=Math.max(5,Math.round(h/.28)),line=t=>r*((1-t)*(1-sway)+(1-t)**2.4*sway),c=[tint,'satin'],dark=[shade(tint,-.2),'satin'];
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;k.lathe(x,y,z,[[line(a)+.025,a*h-.03],[line(a)+.03,a*h+.02],[Math.max(.012,line(b)-.004),b*h+.01]],i%2?c:dark,s)}
}
// A window that is lit from within, on the side that looks along `a`.
function lancet(k,x,y,z,r,a,h,rim,light=[0xffdf9a,'glow']){
 k.at(x,y,z,{ry:a},()=>{k.at(0,0,r-.012,()=>{k.slab(0,h/2,0,[[-.115,-h/2-.03],[.115,-h/2-.03],[.115,h/2-.1],[.06,h/2-.01],[0,h/2+.04],[-.06,h/2-.01],[-.115,h/2-.1]],1,1,.05,rim,.008);k.slab(0,h/2,.03,[[-.075,-h/2+.01],[.075,-h/2+.01],[.075,h/2-.11],[.04,h/2-.045],[0,h/2-.01],[-.04,h/2-.045],[-.075,h/2-.11]],1,1,.03,light,.004);k.box(0,.01,.05,.012,h-.04,.02,rim,.003);k.box(0,h*.5,.05,.15,.014,.02,rim,.003);k.box(0,-.07,.02,.3,.05,.12,rim,.012)})})
}
const away=q=>Math.atan2(q.dx,q.dz);
const middle=(r,H,X,Z,Q)=>{const x=r.x+r.w/2,z=r.z+r.d/2;return [x,H(Math.round((x-X)*Q),Math.round((z-Z)*Q)),z]};

const looks={
 // Biệt thự trong suốt: a thin floating slab, a line of light under its edge and
 // panes between slim beams.
 sky({k,outside,cells,low}){
  const dark=[0x323a45,'metal'],light=[0xffe7b5,'glow'],pane=[0xcfe9f4,'glass'];
  for(const [x,z,dx,dz] of outside){
   const cx=x+.5+dx*.62,cz=z+.5+dz*.62;
   k.box(cx,-.01,cz,dx?.5:1.02,.13,dz?.5:1.02,dark,.012);k.box(x+.5+dx*.89,-.035,z+.5+dz*.89,dx?.045:1.02,.19,dz?.045:1.02,[0xf4f6f8,'satin'],.012);k.box(x+.5+dx*.72,-.03,z+.5+dz*.72,dx?.05:1,.02,dz?.05:1,light,.004)
  }
  for(const {x,z,dx,dz} of cornersOf(cells,40)){k.box(x+dx*.18,-.01,z+dz*.18,.46,.13,.46,dark,.012);k.box(x+dx*.2,-.035,z+dz*.39,.42,.19,.045,[0xf4f6f8,'satin'],.012);k.box(x+dx*.39,-.035,z+dz*.2,.045,.19,.42,[0xf4f6f8,'satin'],.012)}
  for(const [x,z] of cells){k.box(x+.5,.045,z+.5,1,.03,1,pane,.003);k.box(x+.5,.03,z,1,.07,.05,dark,.006);if(!low||(x+z)%2)k.box(x,.03,z+.5,.05,.07,1,dark,.006)}
 },
 // Lâu đài cổ tích: round towers with pointed hats, windows that are lit, flags.
 fairy({k,home,f,corners,rects,H,X,Z,Q,tint,low}){
  const stone=[0xfbeee6,'satin'],band=[0xf2bfc6,'satin'],s=low?14:24,inks=[[tint,'cloth'],[0xffd76a,'cloth'],[0xf08bb0,'cloth']];
  const tower=(x,z,r,up,hat,foot,a,i)=>{
   k.cyl(x,foot,z,r*1.12,.3,band,{s});k.cyl(x,foot+.25,z,r,up-foot-.25,stone,{s,top:r*.94});
   for(let y=foot+1.9;y<up-.6;y+=storey/2)k.cyl(x,y,z,r*1.02,.07,band,{s});
   // The gallery under the hat stands on little brackets.
   k.lathe(x,up-.34,z,[[r*.94,0],[r*1.2,.2],[r*1.26,.24],[r*1.26,.5],[r*1.14,.52]],stone,s);k.cyl(x,up-.14,z,r*1.29,.06,gold,{s});
   for(let n=0;n<12;n++){const t=n/12*tau;k.box(x+Math.sin(t)*r*1.12,up-.4,z+Math.cos(t)*r*1.12,.09,.24,.09,band,.02)}
   cone(k,x,up+.12,z,r*1.52,hat,tint,s);k.cyl(x,up+.07,z,r*1.55,.06,gold,{s});
   pennant(k,x,up+hat+.02,z,.7+r*.35,inks[i%3],a+.8);
   for(let y=foot+1.05,n=0;y<up-1.1;y+=storey*.62,n++)lancet(k,x,y,z,r*.97,a+(n%2?.42:-.32),.52,gold);lancet(k,x,up-1.02,z,r*.95,a,.46,gold)
  };
  corners.forEach((q,i)=>{const r=.66,x=q.x+q.dx*.4,z=q.z+q.dz*.4;tower(x,z,r,i%2?1.1:1.75,2.3,footOf(home,f,x,z,r),away(q),i)});
  rects.slice(0,2).forEach((q,i)=>{const [x,y,z]=middle(q,H,X,Z,Q),r=Math.min(q.w,q.d)>5?1.15:.8;tower(x,z,r*(i?.75:1),y+(i?1:1.7),i?2.1:3.1,Math.max(0,y-1.5),0,i+1);if(!i&&Math.min(q.w,q.d)>5)for(const [a,b] of [[-1,1],[1,1],[-1,-1],[1,-1]]){const u=x+a*1.45,v=z+b*1.45;tower(u,v,.4,y+.5,1.5,Math.max(0,y-2.6),Math.atan2(a,b),i)}})
 },
 // Cung điện hoàng gia: a balustrade with urns, round dormers in gold, a pavilion
 // at every corner and one great ribbed dome.
 royal({k,home,f,corners,rects,rim,H,X,Z,Q,tint,low}){
  const stone=[0xfbf3e4,'satin'],warm=[0xeadbc2,'satin'],slate=[tint,'satin'],s=low?16:28;
  const bell=[[1,0],[1.02,.1],[.98,.3],[.88,.54],[.72,.78],[.52,.98],[.34,1.14],[.24,1.28],[.21,1.36]];
  const dome=(x,y,z,r,rib=12)=>{
   k.lathe(x,y,z,bell.map(([a,h])=>[a*r,h*r]),slate,s);
   for(let i=0;i<rib;i++){const a=i/rib*tau;k.tube(bell.map(([q,h])=>[x+Math.sin(a)*q*r*1.01,y+h*r,z+Math.cos(a)*q*r*1.01]),.03+r*.012,gold,{steps:low?7:12,s:5})}
   k.cyl(x,y-.05,z,r*1.07,.1,gold,{s});
   // A lantern of light on top, under a small crown.
   const t=y+r*1.34,l=r*.24;k.cyl(x,t,z,l*1.3,.07,gold,{s:16});k.cyl(x,t+.07,z,l*.8,l*1.7,[0xffe6a8,'glow'],{s:12});for(let i=0;i<8;i++){const a=i/8*tau;k.rod(x+Math.sin(a)*l,t+.06,z+Math.cos(a)*l,x+Math.sin(a)*l,t+.08+l*1.7,z+Math.cos(a)*l,.025+r*.008,stone,{s:6})}
   k.cyl(x,t+.06+l*1.7,z,l*1.35,.07,gold,{s:16});k.lathe(x,t+.12+l*1.7,z,[[l*1.2,0],[l*1.05,l*.5],[l*.5,l*.95],[.03,l*1.2]],gold,16);finial(k,x,t+.1+l*2.9,z,.55+r*.3)
  };
  // Columns in a ring, with windows of light between them.
  const drum=(x,y,z,r,h,n)=>{k.cyl(x,y,z,r*1.14,.16,stone,{s});k.cyl(x,y+.12,z,r*.86,h-.2,[0xf6ead2,'satin'],{s});for(let i=0;i<n;i++){const a=i/n*tau,b=(i+.5)/n*tau;k.cyl(x+Math.sin(a)*r,y+.14,z+Math.cos(a)*r,.045+r*.045,h-.3,stone,{s:9});k.cyl(x+Math.sin(a)*r,y+h-.22,z+Math.cos(a)*r,.06+r*.055,.07,gold,{s:9});if(!low||i%2)lancet(k,x,y+.24,z,r*.87,b,h*.56,gold,[0xffe19c,'glow'])}k.cyl(x,y+h-.16,z,r*1.13,.18,stone,{s});k.cyl(x,y+h-.05,z,r*1.17,.06,gold,{s})};
  rim.forEach(([x,y,z,dx,dz],i)=>{
   k.box(x-dx*.05,y-.12,z-dz*.05,dx?.2:.26,.16,dz?.2:.26,stone,.012);k.box(x+dx*.06,y+.02,z+dz*.06,dx?.06:.26,.05,dz?.06:.26,gold,.008);
   k.lathe(x-dx*.03,y+.05,z-dz*.03,[[.04,0],[.06,.09],[.03,.25]],stone,low?4:5);k.box(x-dx*.03,y+.29,z-dz*.03,dx?.13:.26,.06,dz?.13:.26,warm,.012);
   if(i%8===4){k.box(x-dx*.03,y+.04,z-dz*.03,.2,.34,.2,stone,.02);k.lathe(x-dx*.03,y+.38,z-dz*.03,[[.07,0],[.04,.05],[.13,.16],[.15,.28],[.1,.34],[.12,.38],[0,.4]],gold,12)}
   // Bull's-eye windows look out of the steep part of the roof.
   if(i%8===0)k.at(x-dx*.3,y+.74,z-dz*.3,{ry:Math.atan2(dx,dz)},()=>{k.box(0,-.42,-.2,.62,.62,.66,stone,.03);k.cyl(0,.18,-.2,.34,.02,stone,{s:8});k.hoop(0,0,.16,.25,.055,gold,{s:20});k.dot(0,0,.15,.23,[0xffe3a0,'soft'],20);k.box(0,-.23,.165,.02,.46,.02,gold,.004);k.box(0,-.01,.165,.46,.02,.02,gold,.004);k.hoop(0,.02,.1,.4,.06,stone,{arc:Math.PI,from:-Math.PI/2,s:14});for(const e of [-1,1])k.ball(e*.36,-.34,.14,.07,.07,.05,gold,8)})
  });
  corners.forEach((q,i)=>{const r=.72,x=q.x+q.dx*.36,z=q.z+q.dz*.36,foot=footOf(home,f,x,z,r),a=away(q);
   k.cyl(x,foot,z,r*1.12,.4,warm,{s});k.cyl(x,foot+.36,z,r,-foot-.2,stone,{s});
   for(let y=foot+storey-.16;y<-.4;y+=storey){k.cyl(x,y,z,r*1.09,.12,stone,{s});k.cyl(x,y+.1,z,r*1.11,.04,gold,{s})}
   for(let y=foot+.9;y<-.9;y+=storey)for(const e of [-.6,0,.6])lancet(k,x,y,z,r*.98,a+e,1.05,gold);
   k.cyl(x,-.06,z,r*1.16,.16,stone,{s});drum(x,.08,z,r*.84,1.1,8);dome(x,1.2,z,r*.98,8)});
  rects.slice(0,3).forEach((q,i)=>{const [x,y,z]=middle(q,H,X,Z,Q),r=Math.min(1.9,Math.min(q.w,q.d)*.27)*(i?.72:1);if(i&&Math.min(q.w,q.d)<3)return;k.cyl(x,y-.8,z,r*1.24,1,warm,{s});drum(x,y+.1,z,r,r*1.05,i?10:14);dome(x,y+.14+r*1.05,z,r*1.03,i?10:14)})
 },
 // Lâu đài pha lê: towers grown from one crystal each, smaller ones around their feet.
 crystal({k,home,f,corners,rects,rim,H,X,Z,Q,tint,low}){
  const ice=[0x5fb4f0,0x9adcf8,0x8a93f2,0xb58cf0,0x4fc6e6,shade(tint,.2)],rose=[0xee86d6,0xa57cf0,0xf6b2e4,0x7f98f6],silver=[0xe8eef8,'metal'];
  const spire=(x,z,r,up,tip,foot,i)=>{
   const h=up-foot;cut(k,x,foot,z,[[r*1.12,0],[r*1.06,.5],[r*.9,h*.94],[r*1.12,h]],ice,'gem',8,i%2/2);
   for(let y=foot+storey-.1;y<up-.6;y+=storey){k.cyl(x,y,z,r*1.06,.08,silver,{s:16});for(let n=0;n<8;n++){const a=n/8*tau;cut(k,x+Math.sin(a)*r*1.07,y+.04,z+Math.cos(a)*r*1.07,[[0,-.13],[.06,0],[0,.13]],rose)}}
   k.cyl(x,up-.05,z,r*1.2,.09,silver,{s:18});
   cut(k,x,up,z,[[r*1.15,0],[r*.86,tip*.3],[r*.4,tip*.66],[0,tip]],i%3?ice:rose,'gem',8);
   // A light burns inside the crown of points.
   for(let n=0;n<8;n++){const a=(n+.5)/8*tau;shard(k,x+Math.sin(a)*r*1.02,up-.02,z+Math.cos(a)*r*1.02,.1,.62+.2*(n%2),n%2?rose:ice,{ry:a,rx:.3})}
   cut(k,x,up+tip+.28,z,[[0,-.26],[.16,0],[0,.34]],[0xffffff,0xffeefd,0xdff4ff],'glow',6)
  };
  const nest=(x,y,z,r,n,seed)=>{for(let i=0;i<n;i++){const a=i/n*tau+seed,l=.55+.5*Math.abs(Math.sin(i*2.7+seed));shard(k,x+Math.sin(a)*r,y,z+Math.cos(a)*r,.13+.06*l,l,i%3?ice:rose,{ry:a,rx:.34})}};
  corners.forEach((q,i)=>{const r=.6,x=q.x+q.dx*.42,z=q.z+q.dz*.42,foot=footOf(home,f,x,z,r);spire(x,z,r,i%2?1:1.7,2.5,foot,i);nest(x,foot,z,r*1.15,low?5:9,i)});
  rects.slice(0,2).forEach((q,i)=>{const [x,y,z]=middle(q,H,X,Z,Q),big=Math.min(q.w,q.d)>5&&!i,r=big?1.05:.7;spire(x,z,r,y+(big?1.5:.7),big?4:2.6,Math.max(0,y-1.7),i);if(big)for(let n=0;n<6;n++){const a=(n+.5)/6*tau,l=2.1+.7*(n%2);shard(k,x+Math.sin(a)*1.35,Math.max(0,y-1.9),z+Math.cos(a)*1.35,.42,l+1.1,n%2?rose:ice,{ry:a,rx:.13})}else nest(x,Math.max(0,y-.7),z,r*1.1,7,i)});
  rim.forEach(([x,y,z,dx,dz],i)=>{k.box(x,y-.1,z,dx?.07:.26,.08,dz?.07:.26,silver,.01);if(i%2)cut(k,x+dx*.03,y-.12,z+dz*.03,[[0,-.2-.14*Math.abs(Math.sin(i))],[.055,-.05],[0,.03]],i%4===1?rose:ice);if(i%6===0)shard(k,x,y-.02,z,.09,.42,i%12?ice:rose)})
 },
 // Cung điện ngân hà: dark towers with worlds turning above them, and golden rings
 // around a star over the great dome.
 astral({k,home,f,corners,rects,rim,H,X,Z,Q,tint,low}){
  const night=[0x1c1b48,'gloss'],deep=[0x2b2a6b,'satin'],star=[0xfff0b8,'glow'],s=low?14:26,worlds=[[0xe08a5b,0xffd9a0],[0x5fb7e8,0xd9f4ff],[0xb98cf0,0xf4dcff],[0x67d3b0,0xe4fff2]];
  const world=(x,y,z,r,i)=>{const [a,b]=worlds[i%4];k.ball(x,y,z,r,r,r,[a,'soft'],low?12:20);for(const [h,w] of [[-.3,.12],[.12,.16],[.52,.09]])k.cyl(x,y+r*(h-w/2),z,r*Math.sqrt(1-h*h)*1.012,r*w,[b,'soft'],{s:low?14:24});
   if(i%2===0)k.at(x,y,z,{rx:.42,rz:.24*(i%4?1:-1)},()=>{k.hoop(0,0,0,r*1.62,r*.075,gold,{lie:true,s:34});k.hoop(0,0,0,r*1.9,r*.04,[b,'soft'],{lie:true,s:34})});else{k.at(x,y,z,{rx:-.5},()=>{k.hoop(0,0,0,r*1.5,.018,gold,{lie:true,s:30});k.ball(r*1.5,0,0,r*.22,r*.22,r*.22,[0xf4f1e6,'soft'],10)})}};
  corners.forEach((q,i)=>{const r=.58,x=q.x+q.dx*.4,z=q.z+q.dz*.4,foot=footOf(home,f,x,z,r),up=i%2?.8:1.5,a=away(q);
   k.cyl(x,foot,z,r*1.2,.32,deep,{s});k.cyl(x,foot+.28,z,r*1.14,.06,gold,{s});k.cyl(x,foot+.3,z,r,up-foot-.3,night,{s,top:r*.84});
   for(let y=foot+1.35;y<up-.3;y+=storey/2)k.cyl(x,y,z,r*.99,.05,gold,{s});
   // Stars climb the tower in a line.
   const n=low?7:15;for(let j=0;j<n;j++){const t=j/n,y=foot+.7+t*(up-foot-1.1),b=a+t*7,e=r*(1-t*.15)+.012;k.at(x+Math.sin(b)*e,y,z+Math.cos(b)*e,{ry:b},()=>k.slab(0,0,0,'star',.2+.08*(j%3),.2+.08*(j%3),.03,star,.004))}
   k.lathe(x,up-.1,z,[[r*.84,0],[r*1.3,.26],[r*1.36,.34],[r*1.2,.38],[r*.3,.42]],gold,s);for(let j=0;j<8;j++){const b=j/8*tau;k.lathe(x+Math.sin(b)*r*1.22,up+.2,z+Math.cos(b)*r*1.22,[[.05,0],[.07,.1],[0,.42]],gold,7)}
   world(x,up+.98,z,.44,i)});
  rim.forEach(([x,y,z,dx,dz],i)=>{k.box(x,y-.12,z,dx?.1:.26,.15,dz?.1:.26,deep,.012);k.box(x+dx*.04,y+.02,z+dz*.04,dx?.09:.26,.045,dz?.09:.26,gold,.008);if(i%4===0)k.ball(x+dx*.05,y-.05,z+dz*.05,.05,.05,.05,star,8)});
  rects.slice(0,2).forEach((q,i)=>{const [x,y,z]=middle(q,H,X,Z,Q),r=Math.min(1.6,Math.min(q.w,q.d)*.24)*(i?.6:1),up=y+r*1.55;
   k.lathe(x,y-.25,z,[[r*.95,0],[r*.8,.2],[r*.3,.34],[r*.16,.5],[r*.13,up-y-r-.05]],gold,s);
   k.ball(x,up,z,r*.34,r*.34,r*.34,star,18);for(let n=0;n<8;n++){const a=n/8*tau;k.at(x,up,z,{rz:a},()=>k.lathe(0,r*.3,0,[[r*.09,0],[0,r*(n%2?.26:.4)]],star,6))}
   // Three rings of an armillary, each on its own tilt, with a world on every one.
   [[1.02,.2,.5,1],[.84,1.15,-.4,2],[.66,.6,1.2,3]].forEach(([w,rx,rz,c])=>k.at(x,up,z,{rx,rz},()=>{k.hoop(0,0,0,r*w,r*.036,gold,{lie:true,s:low?26:48});const a=c*2.1;k.ball(Math.sin(a)*r*w,0,Math.cos(a)*r*w,r*.13,r*.13,r*.13,[worlds[c][0],'soft'],14)}));
   k.hoop(x,up,z,r*1.13,r*.05,gold,{s:low?26:48})
  })
 }
};
export const hasSkyline=look=>Object.hasOwn(looks,look);
// Dress a finished roof. `rects` are the parts it is made of, the largest first.
// The towers of an upper floor need the place of those below that would touch them.
export function skyline(look,o){
 const {home,f,cells}=o,above=[...home.floors[f+1]?.tiles.values()||[]].map(t=>[t.x,t.z]),over=above.length?cornersOf(above,40):[];
 looks[look]({...o,corners:cornersOf(cells,40).filter(q=>!over.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<3.2)).slice(0,o.low?5:8)})
}

// The tiles of the roofs with colours of their own, on one square of the roof.
export const manorTiles={
 crystal(g,N,tone){
  const css=(h,k)=>'rgba('+(h>>16)+','+(h>>8&255)+','+(h&255)+','+k+')',base=Number.parseInt(tone.slice(1),16),inks=[0x5fb0ee,0x5f7de6,0xa870ea,0x45b9dc,shade(base,.1)],s=N/2;g.clearRect(0,0,N,N);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=i*s,y=j*s,m=[x+s/2,y+s/2],p=[[x,y],[x+s,y],[x+s,y+s],[x,y+s]];p.forEach((a,n)=>{const b=p[(n+1)%4],q=g.createLinearGradient(...m,(a[0]+b[0])/2,(a[1]+b[1])/2);q.addColorStop(0,css(inks[(i*2+j+n)%5],.95));q.addColorStop(1,css(inks[(i+j*3+n*2)%5],.6));g.fillStyle=q;g.beginPath();g.moveTo(...m);g.lineTo(...a);g.lineTo(...b);g.fill();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2.5;g.stroke()})}
 },
 astral(g,N,tone){
  const q=g.createLinearGradient(0,0,N,N);q.addColorStop(0,'#17184a');q.addColorStop(.5,'#2a2370');q.addColorStop(1,'#17184a');g.fillStyle=q;g.fillRect(0,0,N,N);
  let roll=17;const rnd=()=>(roll=roll*16807%2147483647)/2147483647;
  for(const [x,y,c] of [[60,80,'122,84,220'],[190,170,'64,130,226'],[200,40,'206,96,190']]){const p=g.createRadialGradient(x,y,0,x,y,70);p.addColorStop(0,'rgba('+c+',.5)');p.addColorStop(1,'rgba('+c+',0)');g.fillStyle=p;g.fillRect(0,0,N,N)}
  for(let i=0;i<90;i++){g.globalAlpha=.4+rnd()*.6;g.fillStyle=['#fff','#ffe9b8','#cfe0ff'][i%3];g.beginPath();g.arc(6+rnd()*(N-12),6+rnd()*(N-12),.6+rnd()*1.7,0,7);g.fill()}g.globalAlpha=1;
  g.strokeStyle='#e8b850';g.lineWidth=4;g.strokeRect(0,0,N,N);g.lineWidth=1.4;g.beginPath();[[40,190],[84,150],[132,166],[170,112],[222,96]].forEach(p=>g.lineTo(...p));g.stroke();
  for(const [x,y] of [[40,190],[84,150],[132,166],[170,112],[222,96]]){g.fillStyle='#ffeeb0';g.beginPath();g.arc(x,y,4,0,7);g.fill()}
 }
};
export const manorShine={crystal:[.05,.05],astral:[.22,.12]};
