import {shade} from './nest-kit.js?v=c8cc55aee686';
import {storey} from './nest-rules.js?v=c8cc55aee686';
import {tau,gold,cornersOf,footOf,cut,shard,finial,pennant,cone,lancet,away,middle} from './nest-tower-parts.js?v=c8cc55aee686';
import {palaces,palaceTiles,palaceShine,scales} from './nest-palaces.js?v=c8cc55aee686';
export {cornersOf,footOf};
// What stands on the roofs of the grand homes in nest-manors.js, and the towers
// at their corners. A tower runs down to the ground, or to the first floor that
// is in its way, so it never comes through a room. Heights count from the top of
// the walls that carry the roof.
const looks={
 ...palaces,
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
 fairy({k,home,f,corners,rects,rim,H,X,Z,Q,tint,low}){
  // A pale moulding under a line of gold draws the edge of the blue roof against the night.
  rim.forEach(([x,y,z,dx,dz])=>{k.box(x,y-.12,z,dx?.1:.26,.13,dz?.1:.26,[0xfff3e4,'satin'],.012);k.box(x+dx*.04,y+.005,z+dz*.04,dx?.1:.26,.07,dz?.1:.26,gold,.008)});
  const stone=[0xf5e0d4,'satin'],band=[0xe9a8b2,'satin'],s=low?14:24,inks=[[tint,'cloth'],[0xffd76a,'cloth'],[0xf08bb0,'cloth']];
  const tower=(x,z,r,up,hat,foot,a,i)=>{
   k.cyl(x,foot,z,r*1.12,.3,band,{s});k.cyl(x,foot+.25,z,r,up-foot-.25,stone,{s,top:r*.94});
   for(let y=foot+1.9;y<up-.6;y+=storey/2)k.cyl(x,y,z,r*1.02,.07,band,{s});
   // Roses climb the foot of every tower that stands on the ground, once around it.
   if(foot<.6&&!low){
    const high=Math.min(3.1,(up-foot)*.62),on=t=>[x+Math.sin(a+t*5.2+i)*r*1.03,foot+.1+t*high,z+Math.cos(a+t*5.2+i)*r*1.03];
    k.tube(Array.from({length:12},(_,n)=>on(n/11)),.035,0x5d8a52,{steps:26,s:5,end:.014});
    for(let n=0;n<34;n++){const t=(n+.5)/34,[u,v,w]=on(t),o=(n%3-1)*.13,c=[0x6fae62,0x528f52,0x8cc476][n%3];k.ball(u+Math.sin(n*2.4)*.05,v+o,w+Math.cos(n*2.4)*.05,.1-.04*t,.085-.03*t,.1-.04*t,[c,'cloth'],6);if(n%4===1)k.ball(u*1+(u-x)*.09,v+o*.6,w+(w-z)*.09,.075,.065,.075,[n%8===1?0xf08bab:0xffc2d2,'cloth'],7)}
   }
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
   for(let i=0;i<rib;i++){const a=i/rib*tau;k.tube(bell.map(([q,h])=>[x+Math.sin(a)*q*r*1.01,y+h*r,z+Math.cos(a)*q*r*1.01]),.03+r*.012,gold,{steps:low?7:12,s:5});if(!low)for(const [q,h] of [[.99,.22],[.86,.56],[.62,.88]]){const b=a+Math.PI/rib;k.ball(x+Math.sin(b)*q*r,y+h*r,z+Math.cos(b)*q*r,.03+r*.022,.045+r*.03,.03+r*.022,gold,5)}}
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
  rim.forEach(([x,y,z,dx,dz],i)=>{k.box(x,y-.1,z,dx?.1:.26,.12,dz?.1:.26,silver,.01);if(i%2)cut(k,x+dx*.03,y-.12,z+dz*.03,[[0,-.2-.14*Math.abs(Math.sin(i))],[.055,-.05],[0,.03]],i%4===1?rose:ice);if(i%6===0)shard(k,x,y-.02,z,.09,.42,i%12?ice:rose)})
 },
 // Cung điện ngân hà: dark towers with worlds turning above them, and golden rings
 // around a star over the great dome.
 astral({k,home,f,corners,rects,rim,H,X,Z,Q,tint,low}){
  const night=[0x272668,'gloss'],deep=[0x3c3a8e,'satin'],star=[0xfff0b8,'glow'],s=low?14:26,worlds=[[0xe08a5b,0xffd9a0],[0x5fb7e8,0xd9f4ff],[0xb98cf0,0xf4dcff],[0x67d3b0,0xe4fff2]];
  const world=(x,y,z,r,i)=>{const [a,b]=worlds[i%4];k.ball(x,y,z,r,r,r,[a,'soft'],low?12:20);for(const [h,w] of [[-.3,.12],[.12,.16],[.52,.09]])k.cyl(x,y+r*(h-w/2),z,r*Math.sqrt(1-h*h)*1.012,r*w,[b,'soft'],{s:low?14:24});
   if(i%2===0)k.at(x,y,z,{rx:.42,rz:.24*(i%4?1:-1)},()=>{k.hoop(0,0,0,r*1.62,r*.075,gold,{lie:true,s:34});k.hoop(0,0,0,r*1.9,r*.04,[b,'soft'],{lie:true,s:34})});else{k.at(x,y,z,{rx:-.5},()=>{k.hoop(0,0,0,r*1.5,.018,gold,{lie:true,s:30});k.ball(r*1.5,0,0,r*.22,r*.22,r*.22,[0xf4f1e6,'soft'],10)})}};
  corners.forEach((q,i)=>{const r=.58,x=q.x+q.dx*.4,z=q.z+q.dz*.4,foot=footOf(home,f,x,z,r),up=i%2?.8:1.5,a=away(q);
   k.cyl(x,foot,z,r*1.2,.32,deep,{s});k.cyl(x,foot+.28,z,r*1.14,.06,gold,{s});k.cyl(x,foot+.3,z,r,up-foot-.3,night,{s,top:r*.84});
   for(let y=foot+1.35;y<up-.3;y+=storey/2)k.cyl(x,y,z,r*.99,.05,gold,{s});
   // Stars climb the tower in a line.
   const n=low?7:15;for(let j=0;j<n;j++){const t=j/n,y=foot+.7+t*(up-foot-1.1),b=a+t*7,e=r*(1-t*.15)+.012;k.at(x+Math.sin(b)*e,y,z+Math.cos(b)*e,{ry:b},()=>k.slab(0,0,0,'star',.2+.08*(j%3),.2+.08*(j%3),.03,star,.004))}
   k.lathe(x,up-.1,z,[[r*.84,0],[r*1.3,.26],[r*1.36,.34],[r*1.2,.38],[r*.3,.42]],gold,s);for(let j=0;j<8;j++){const b=j/8*tau;k.lathe(x+Math.sin(b)*r*1.22,up+.2,z+Math.cos(b)*r*1.22,[[.05,0],[.07,.1],[0,.42]],gold,7)}
   world(x,up+.98,z,.44,i)});
  rim.forEach(([x,y,z,dx,dz],i)=>{k.box(x,y-.12,z,dx?.1:.26,.14,dz?.1:.26,deep,.012);k.box(x+dx*.04,y+.005,z+dz*.04,dx?.12:.26,.09,dz?.12:.26,[0xffd978,'soft'],.008);if(i%4===0)k.ball(x+dx*.05,y-.05,z+dz*.05,.055,.055,.055,star,8)});
  rects.slice(0,2).forEach((q,i)=>{const [x,y,z]=middle(q,H,X,Z,Q),r=Math.min(1.6,Math.min(q.w,q.d)*.24)*(i?.6:1),up=y+r*1.55;
   k.lathe(x,y-.25,z,[[r*.95,0],[r*.8,.2],[r*.3,.34],[r*.16,.5],[r*.13,up-y-r-.05]],gold,s);
   k.ball(x,up,z,r*.34,r*.34,r*.34,star,18);for(let n=0;n<8;n++){const a=n/8*tau;k.at(x,up,z,{rz:a},()=>k.lathe(0,r*.3,0,[[r*.09,0],[0,r*(n%2?.26:.4)]],star,6))}
   // Three rings of an armillary, each on its own tilt, with a world on every one.
   [[1.02,.2,.5,1],[.84,1.15,-.4,2],[.66,.6,1.2,3]].forEach(([w,rx,rz,c])=>k.at(x,up,z,{rx,rz},()=>{k.hoop(0,0,0,r*w,r*.036,gold,{lie:true,s:low?26:48});const a=c*2.1;k.ball(Math.sin(a)*r*w,0,Math.cos(a)*r*w,r*.13,r*.13,r*.13,[worlds[c][0],'soft'],14)}));
   k.hoop(x,up,z,r*1.13,r*.05,gold,{s:low?26:48})
  })
 }
};
export const hasSkyline=look=>Object.hasOwn(looks,look),isPalace=look=>Object.hasOwn(palaces,look);
// Dress a finished roof. `rects` are the parts it is made of, the largest first.
// The towers of an upper floor need the place of those below that would touch them.
const apart={sea:2.2};
export function skyline(look,o){
 const {home,f,cells}=o,above=[...home.floors[f+1]?.tiles.values()||[]].map(t=>[t.x,t.z]),over=above.length?cornersOf(above,40):[];
 looks[look]({...o,corners:cornersOf(cells,40).filter(q=>!over.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<(apart[look]||3.2))).slice(0,o.low?5:8)})
}

// The tiles of the roofs with colours of their own, on one square of the roof.
export const manorTiles={
 ...palaceTiles,
 // Slates in the colour of the domes under a net of gold, with a gilt lily where it crosses.
 royal(g,N,tone){
  const base=Number.parseInt(tone.slice(1),16),row=k=>[shade(base,.12+k),shade(base,-.14+k),shade(base,-.5+k)],inks=[row(0),row(-.1),row(.08)];scales(g,N,(i,j)=>inks[(i*2+j*3)%3],shade(base,-.5),8,8);
  g.lineCap='round';for(const [c,w] of [['rgba(20,14,40,.45)',7],['#e0a232',5.4],['#ffe08a',1.6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const [a,b,d,e] of [[0,N/2,N/2,0],[N/2,0,N,N/2],[N,N/2,N/2,N],[N/2,N,0,N/2]]){g.moveTo(a,b);g.lineTo(d,e)}g.stroke()}
  for(const [x,y] of [[N/2,N/2],[0,0],[N,0],[0,N],[N,N]]){g.save();g.translate(x,y);for(const [c,q] of [['rgba(20,14,40,.5)',1.16],['#e9b54f',1],['#fff3c8',.5]]){g.fillStyle=c;for(const a of [-.62,0,.62]){g.save();g.rotate(a);g.scale(q,q);g.beginPath();g.moveTo(0,14);g.quadraticCurveTo(-11,-6,0,-27+Math.abs(a)*9);g.quadraticCurveTo(11,-6,0,14);g.fill();g.restore()}g.fillRect(-11*q,7,22*q,4.5*q)}g.restore()}
  for(const [x,y] of [[N/2,0],[N/2,N],[0,N/2],[N,N/2]]){g.fillStyle='#e2ab45';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle='#fff3c8';g.beginPath();g.arc(x-1.5,y-1.5,4,0,7);g.fill()}
 },
 crystal(g,N,tone){
  const css=(h,k)=>'rgba('+(h>>16)+','+(h>>8&255)+','+(h&255)+','+k+')',base=Number.parseInt(tone.slice(1),16),inks=[0x3f86dc,0x4a62d2,0x7a52cf,0x3d9ad6,shade(base,-.12)],s=N/2;g.clearRect(0,0,N,N);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=i*s,y=j*s,m=[x+s/2,y+s/2],p=[[x,y],[x+s,y],[x+s,y+s],[x,y+s]];p.forEach((a,n)=>{const b=p[(n+1)%4],q=g.createLinearGradient(...m,(a[0]+b[0])/2,(a[1]+b[1])/2);q.addColorStop(0,css(inks[(i*2+j+n)%5],.95));q.addColorStop(1,css(inks[(i+j*3+n*2)%5],.8));g.fillStyle=q;g.beginPath();g.moveTo(...m);g.lineTo(...a);g.lineTo(...b);g.fill();g.strokeStyle='rgba(214,232,255,.7)';g.lineWidth=2.2;g.stroke()})}
 },
 astral(g,N,tone){
  const q=g.createLinearGradient(0,0,N,N);q.addColorStop(0,'#272570');q.addColorStop(.5,'#45399e');q.addColorStop(1,'#272570');g.fillStyle=q;g.fillRect(0,0,N,N);
  let roll=17;const rnd=()=>(roll=roll*16807%2147483647)/2147483647;
  for(const [x,y,c] of [[60,80,'142,104,240'],[190,170,'84,154,246'],[200,40,'226,118,210']]){const p=g.createRadialGradient(x,y,0,x,y,78);p.addColorStop(0,'rgba('+c+',.58)');p.addColorStop(1,'rgba('+c+',0)');g.fillStyle=p;g.fillRect(0,0,N,N)}
  for(let i=0;i<90;i++){g.globalAlpha=.45+rnd()*.55;g.fillStyle=['#fff','#ffe9b8','#cfe0ff'][i%3];g.beginPath();g.arc(6+rnd()*(N-12),6+rnd()*(N-12),.7+rnd()*1.8,0,7);g.fill()}g.globalAlpha=1;
  g.strokeStyle='#ffd978';g.lineWidth=5.5;g.strokeRect(0,0,N,N);g.lineWidth=2;g.beginPath();[[40,190],[84,150],[132,166],[170,112],[222,96]].forEach(p=>g.lineTo(...p));g.stroke();
  for(const [x,y] of [[40,190],[84,150],[132,166],[170,112],[222,96]]){g.fillStyle='#fff3c4';g.beginPath();g.arc(x,y,4.5,0,7);g.fill()}
 }
};
export const manorShine={royal:[.38,.16,.8],crystal:[.55,.02,.35],astral:[.24,.14],...palaceShine};
// Roofs that shine a little by themselves, so that the night does not swallow them.
export const manorEmber={royal:.12,astral:.48,sea:.2,phoenix:.18};
