import * as T from './three.module.min.js?v=163d41939a02';
import {group} from './models.js?v=163d41939a02';
import {clay,grade,place,tilt} from './clay.js?v=163d41939a02';
import {gold,kit,pearl,sides,wood} from './island-kit.js?v=163d41939a02';

// The home of every island, from a cottage at rank 1 to a palace at rank 5. Each island
// builds in its own way: a windmill farm that turns into a storybook castle, a village of
// sea shells, houses in and under an old maple, and an observatory of stars.
const tau=Math.PI*2;
const styles=[
 {wall:[0xe6c08a,0xfffdf0],roof:[[0xb93a22,0xff9a62],[0xb93a22,0xff9a62],[0xc23a2a,0xffa06a],[0x2458b8,0x8fd0ff],[0xd8406c,0xffc4d2]],side:[[0x1f7f86,0x7fe0c8],[0x1f7f86,0x7fe0c8],[0x2b6fb8,0x9adcff],[0xb93a22,0xff9a62],[0x7a4ad0,0xdcb8ff]],lit:0xffe08a},
 {wall:[0xefb6b4,0xfffaf4],roof:[[0xe0607c,0xffd0c0],[0xe0607c,0xffd0c0],[0xe0607c,0xffc8c0],[0x7c55d8,0xecc4ff],[0x1a9fc0,0xb8fff2]],side:[[0x3aa8c4,0xc4fff4],[0x3aa8c4,0xc4fff4],[0x3aa8c4,0xc4fff4],[0xe0607c,0xffd0c0],[0x8d5ad8,0xf0ccff]],lit:0xfff3c8},
 {wall:[0xd49a58,0xffecc4],roof:[[0x1f6a5c,0x8fdcb0],[0x1f6a5c,0x8fdcb0],[0x1c6a64,0x84e0c0],[0x2c4a96,0x9cc8f4],[0xa81c2c,0xff7a58]],side:[[0xa83a1c,0xff8a4a],[0xa83a1c,0xff8a4a],[0xb9741a,0xffd468],[0xb9741a,0xffd468],[0xc07a14,0xffe07a]],lit:0xffd070},
 {wall:[0x7682dc,0xf0f0ff],roof:[[0x2c3a9c,0x8fa6ff],[0x2c3a9c,0x8fa6ff],[0x33409f,0x96a8ff],[0x6a35b4,0xe0a4ff],[0x32289a,0x9288ff]],side:[[0x6a3fb4,0xdcaaff],[0x6a3fb4,0xdcaaff],[0x6a3fb4,0xdcaaff],[0x2f5cc0,0x9fdcff],[0x8a3fc0,0xf0b0ff]],lit:0xffeaa0}
];
// Leaves around the houses.
const bushes=[[0x2f8a34,0xc4ec56],[0x1f8f64,0xa8ec8c],[0xb9481a,0xffc24a],[0x4a3a9c,0xc7a8ff]];
// How high the roof of each home reaches above its floor, for the unseen block of island-travel.js.
export function homes({stuff,solid,light,island,index,rank,lite,q,at,shadow}){
 const {leaf,stone,tile,gild}=stuff,look=styles[index],roof=look.roof[rank-1],side=look.side[rank-1],{wall,lit}=look,bush=bushes[index];
 const k=kit({...stuff,solid,light,lite}),home=at.m,seg=lite?16:26,palace=rank===5,castle=rank>3;
 const moving=(name,x,y,z,size)=>{const g=group(island,at.x+x*at.k,at.y+y*at.k,at.z+z*at.k);g.name=name;g.scale.setScalar(size*at.k);return g};
 // The sails and the pearl move, so they are groups of their own.
 const sails=(x,y,z,size)=>{
  const rotor=moving('rotor',x,y,z,size),cloth=clay(q),rich=palace,arm=rich?0xffc648:0x9c5a34;
  for(let i=0;i<4;i++){
   const m=tilt(0,0,0,0,0,i*Math.PI/2);
   cloth.tube([[0,0,0],[0,.7,.03],[0,1.36,0]],v=>.036-.014*v,arm,m,5,2);
   cloth.surface(4,6,(u,v,p)=>p.set(.02+u*(.3+.06*v),.3+1.0*v,.03+.07*Math.sin(u*2.2)-.02*u),(p,u,v)=>new T.Color(0xfffaf0).lerp(new T.Color([0xff9ab0,0xffffff,0x9ae0f0,0xffffff][i]),.55*Math.max(0,Math.sin(v*19)>0?1:0)),m,false,false);
   cloth.surface(4,6,(u,v,p)=>p.set(.02+(1-u)*(.3+.06*v),.3+1.0*v,.02+.07*Math.sin((1-u)*2.2)-.02*(1-u)),0xe8d4b0,m,false,false);
   for(let j=0;j<=3;j++)cloth.box(.17+.03*j/3,.3+j*.333,.055,.34+.02*j,.024,.02,arm,m)
  }
  cloth.ball(0,0,.05,.13,.13,.1,grade(...gold,-.1,.1),null,10);cloth.mesh(rotor,'land')
 };
 const gem=(x,y,z,size)=>{
  const g=moving('pearl',x,y,z,size),ball=clay(1.3),shine=clay(1);
  ball.ball(0,0,0,.36,.36,.36,grade(...pearl,-.34,.16),null,18);ball.mesh(g,'land');
  shine.ball(-.13,.16,.26,.065,.05,.03,0xffffff,tilt(0,0,0,-.35),8);shine.mesh(g,true)
 };
 const mound=(x,z,a,b,h,inks)=>solid.surface(lite?18:32,5,(u,v,p)=>{const w=[1,.9,.74,.5,.25,.001][Math.round(v*5)],y=[0,.32,.7,.92,1,1][Math.round(v*5)],t=u*tau,e=1+.04*Math.sin(t*5+x);p.set(x+a*w*e*Math.sin(t),.012+h*y,z+b*w*e*Math.cos(t))},grade(...inks,0,h*.9),home);
 const chimney=(m,x,z,y,h)=>{stone.lathe([[.15,y],[.115,y+h*.5],[.11,y+h]],grade(0xb59a7c,0xf0e2c8,y,y+h),place(x,0,z,0,1,m),lite?7:10);stone.lathe([[.15,y+h],[.15,y+h+.07],[.09,y+h+.08]],grade(0xcbb393,0xfff4dc,y+h,y+h+.07),place(x,0,z,0,1,m),lite?7:10)};
 // A house with a gable in front, round windows and timber frames.
 const cottage=(m,{w,d,h,peak,ink=roof,doorway=true,frames=true})=>{
  stone.plank(0,.07,0,w*2+.1,.16,d*2+.1,grade(0xa89a88,0xe6dcc6,0,.16),m,.03);
  solid.box(0,.1+h/2,0,w*2,h,d*2,grade(...wall,0,h),m);k.front(m,{w,z:d+.012,y0:.1,y:.1+h,h:peak,wall});k.front(m,{w,z:-d-.012,y0:.1,y:.1+h,h:peak,wall,back:true});
  k.gable(m,{w,d,y:.1+h,h:peak,roof:ink,trim:palace?gold:[0xb9794a,0xffe2ae]});
  if(frames&&!lite){
   for(const s of sides)solid.box(s*(w-.03),.1+h/2,d+.02,.06,h,.03,wood[0],m);
   solid.box(0,.1+h,d+.026,w*2,.055,.03,wood[0],m);for(const s of sides)solid.solid(new T.BoxGeometry(.045,peak*.62,.03),wood[0],tilt(s*w*.36,.1+h+peak*.24,d+.024,0,0,s*.62,m))
  }
  if(doorway)k.door(m,0,.1,d,w*.62,h*.86);
  k.eye(m,0,.1+h+peak*.36,d+.035,Math.min(w*.24,.13),lit);
  for(const s of sides)k.pane(tilt(0,0,0,0,s*Math.PI/2,0,m),0,.1+h*.34,w,.2,h*.5,lit)
 };

 if(index===0){
  const flowers=(m,x,y,z,n)=>{solid.plank(x,y,z,.36,.08,.1,wood[1],m,.01);for(let i=0;i<n;i++)solid.ball(x-.14+.28*i/(n-1),y+.07,z+.02,.05,.05,.05,[0xff7fa8,0xffd24f,0xfff6e6][i%3],m,6)};
  // The mill: a white tower with a gallery and a crooked hat.
  const mill=(m,{r,h,peak,ink=roof,bend=.16,floors=1})=>{
   stone.lathe([[r*1.3,-.02],[r*1.28,.1],[r*1.18,.24],[r*1.1,.27]],grade(0x9a8f80,0xeadfc6,0,.26),m,seg);
   solid.lathe([[r*1.12,.22],[r*1.04,h*.3],[r*.92,h*.62],[r*.84,h*.9],[r*.86,h+.02]],grade(...wall,.1,h*.9),m,seg);
   if(!lite)for(let i=0;i<8;i++){const a=(i+.5)*tau/8;if(Math.cos(a)<-.4)continue;solid.tube([[1.13,.24],[1.05,h*.3],[.93,h*.62],[.86,h*.97]].map(([e,y])=>[r*e*Math.sin(a),y,r*e*Math.cos(a)]),()=>.026,wood[0],m,4,5)}
   for(let f=1;f<=floors;f++)k.balcony(m,{r:r*1.42,y:h*(floors>1?.3+.32*(f-1):.44),posts:14,h:.17});
   k.hat(m,{r:r*.95,y:h+.03,h:peak,roof:ink,bend});
   for(const a of [-.75,.75])k.pane(tilt(0,0,0,0,a,0,m),0,h*.64,r*.9,.2,.3,lit)
  };
  if(rank<3){
   mound(0,.1,1.9,1.35,.16,[0x57a83a,0xb8e85a]);
   const m=place(-.42,.13,-.22,0,1,home);mill(m,{r:.62,h:1.62,peak:1.08});k.door(m,0,.24,.66,.3,.46);
   sails(-.42,1.62,.62,rank>1?.98:.9);
   const c=place(.68,.15,.1,-.16,1,home);cottage(c,{w:.46,d:.44,h:.52,peak:.62,ink:side});chimney(c,.36,-.12,.5,.72);
   for(const s of sides)flowers(c,s*.33,.2,.5,4);
   k.hedge(home,[[-1.2,.34,.17],[1.3,.42,.18],[-.98,.66,.12]],bush);
   if(rank>1)k.garland(home,[-1.3,.95,.4],[.3,1.12,.7],9,.22,[0xffe28a,0xff9fb0,0x9ee8ff])
  }else{
   const tall=[0,0,0,1.55,1.95,2.25][rank],r=[0,0,0,.6,.62,.64][rank];
   const m=place(0,0,-.05,0,1,home);mill(m,{r,h:tall,peak:rank===3?1.05:1.25,bend:.08,floors:castle?2:1});
   sails(0,tall*.93,r*.9+.16,rank===3?.86:.92);
   // Wings to both sides, each with its own gable to the front.
   for(const s of sides){
    const w=place(s*.92,0,.06,0,1,home);cottage(w,{w:.4,d:.5,h:castle?.86:.6,peak:.66,ink:side,doorway:false});flowers(w,0,.34,.54,4);k.pane(w,0,.4,.5,.24,.3,lit);
    const cap=ink=>(q,h)=>k.hat(q,{r:.27,y:h,h:.78,roof:ink,bend:s*.12});
    k.tower(home,{x:s*1.42,z:.3,r:.25,h:castle?1.2:.86,wall,rows:castle?2:1,cap:cap(roof),lit});
    if(castle)k.tower(home,{x:s*1.12,z:-.55,r:.27,h:palace?2.1:1.6,wall,rows:2,cap:cap(palace?roof:side),lit});
    if(palace){k.tower(home,{x:s*.52,z:.62,r:.17,h:1.05,wall,cap:(q,h)=>k.hat(q,{r:.19,y:h,h:.6,roof:side,bend:s*.1}),lit});gild.tube([[s*.95,1.5,-.4],[s*.7,1.74,-.2],[s*.45,1.62,-.05]],()=>.035,grade(...gold,1.4,1.8),home,6,5)}
    k.hedge(home,[[s*.62,.86,.15],[s*1.5,.68,.15]],bush)
   }
   // The gate stands in a porch of its own.
   const p=place(0,0,r+.18,0,1,home);solid.box(0,.42,-.1,.66,.84,.4,grade(...wall,0,.9),p);k.front(p,{w:.33,z:.12,y0:0,y:.82,h:.5,wall});k.gable(p,{w:.33,d:.12,y:.82,h:.5,roof,over:.1,trim:gold});k.door(p,0,.02,.13,.4,.68,[0x7a3a24,0xc77a44],gild,gold);k.star(0,.98,.15,.09,0xffe9a3,p)
  }
  return
 }

 if(index===1){
  const stripes=(a,b,c)=>(p,u,v)=>{const t=.5+.5*Math.sin(u*tau+.4),band=.5+.5*Math.sin(v*(lite?42:64)+u*4);return new T.Color(a).lerp(new T.Color(b),t).lerp(new T.Color(c),.85*band*band*band)};
  const sunny=stripes(0xe8785c,0xffe0b8,0xff7f5c),rose=stripes(0xc83c70,0xffc8d4,0xf0568c),lilac=stripes(0x6a48c8,0xe0c8ff,0x8f62e8),mint=stripes(0x1a8fa4,0xc0f8e8,0x2fb8c0);
  // Two halves of a scallop, with ribs that run out to a waved rim.
  const half=(m,sag,tall,ink,back)=>{for(const under of [false,true])solid.surface(lite?38:57,lite?5:7,(u,v,p)=>{const a=(u-.5)*2.86,rib=Math.cos(u*tau*9.5+Math.PI),r=v*tall*(1-.17*Math.abs(a/1.43)**3)*(1+.045*rib*v);p.set(Math.sin(a)*r*1.12,.05+Math.cos(a)*r,-sag*Math.sin(v*2.5)+.055*rib*v-(under?.07:0))},under?back:(p,u,v)=>new T.Color(0xfff0d8).lerp(new T.Color(ink),Math.min(1,Math.max(0,(v-.12)/.72))).lerp(new T.Color(0xffffff),.55*Math.max(0,Math.cos(u*tau*9.5+Math.PI))*v),m,false,under)};
  const coral=(m,x,z,h,ink)=>{for(let i=0;i<(lite?4:6);i++){const a=i*1.26+x,b=a+.5;solid.tube([[x,0,z],[x+.1*h*Math.sin(a),h*.42,z+.1*h*Math.cos(a)],[x+.34*h*Math.sin(b),h*(.78+.22*(i%2)),z+.3*h*Math.cos(b)]],v=>h*(.09-.03*v+.03*Math.max(0,v-.8)*5),grade(ink[0],ink[1],0,h),m,lite?5:7,lite?4:6)}};
  const bubble=(m,x,y,z,r,ink=0x7fe4f4)=>{light.ball(x,y,z,r,r,r,(p)=>new T.Color(ink).lerp(new T.Color(0xffffff),Math.max(0,Math.min(1,(p.y-y)/r*.6+.3))),m,lite?9:14)};
  // The mouth of a shell with a door in it.
  const mouth=(m,x,y,z,r,turn=0)=>{const g=tilt(x,y,z,0,turn,0,m);solid.surface(lite?16:26,6,(u,v,p)=>{const a=u*tau,b=v*tau,e=r*(1.05+.07*Math.cos(a*9)*Math.max(0,Math.cos(b)))+r*.24*Math.cos(b);p.set(e*.9*Math.sin(a),r*.95+e*Math.cos(a),r*.2*Math.sin(b))},grade(0xff8fa8,0xffece2,0,r*2),g,true,false);solid.ball(0,r*.95,-.02,r*.92,r*1.0,.06,0xffb8b0,g,14);k.door(g,0,.03,.03,r*.86,r*1.36,[0x2f7fa0,0x9ae4f0],gild,gold)};
  if(rank<3){
   solid.surface(lite?18:32,4,(u,v,p)=>{const w=[1,.86,.6,.3,.001][Math.round(v*4)],y=[0,.4,.8,1,1][Math.round(v*4)],a=u*tau;p.set(1.75*w*(1+.06*Math.sin(a*3+1)+.05*Math.sin(a*5))*Math.sin(a),.012+.15*y,.02+1.12*w*(1+.07*Math.sin(a*4))*Math.cos(a))},grade(0xe8bb7c,0xfff2cf,0,.16),home);
   const m=tilt(-.28,.12,-.25,-.06,-.5,.1,home);k.conch(m,{r:1.02,h:1.75,color:sunny,turns:3.7});
   mouth(home,-.12,.12,.78,.36,.08);k.pane(tilt(-.3,.5,.0,0,-.62,0,home),0,.3,.9,.22,.32,lit);
   const b=tilt(.98,.1,-.02,-.06,.7,-.12,home);k.conch(b,{r:.52,h:1.1,color:rank>1?lilac:mint,turns:3.3,ribs:7});mouth(home,1.02,.1,.52,.2,.2);
   const c=place(-1.32,.06,.52,.42,.58,home);half(tilt(0,.06,-.2,-.16,0,0,c),.4,1.3,0xff8fb0,0xf4718f);half(tilt(0,.08,.04,1.42,0,0,c),.24,1.0,0xffb0c4,0xf4718f);gem(-1.24,.46,.78,.62);
   coral(home,.52,.62,.5,[0xe8506f,0xffb0a0]);coral(home,-.86,.86,.36,[0xf08a3c,0xffdc8a]);coral(home,1.52,.42,.55,[0x9c5ad0,0xf0c0ff]);
   bubble(home,.44,1.62,.1,.13);bubble(home,.62,1.95,0,.09);bubble(home,-1.02,1.4,.1,.1);
   if(rank>1){const e=tilt(-1.5,.06,-.5,0,.4,.12,home);k.conch(e,{r:.5,h:1.3,color:rose,turns:3.5,ribs:7});k.garland(home,[-1.3,1.1,.1],[1.0,1.15,.3],11,.34,[0xffffff,0xffc3d4,0xa8f6ff])}
   return
  }
  // The sea palace: a fan of scallop behind, spires of shell, and domes of glass.
  const tall=[0,0,0,2.15,2.45,2.65][rank],fan=[0xff9ab0,0xc9a0ff,0x8fe8ec][rank-3];
  half(tilt(0,-.05,-.72,-.1,0,0,home),.4,tall,fan,roof[0]);
  if(palace)for(let i=0;i<(lite?7:11);i++){const a=(i-(lite?3:5))*(lite?.42:.27);solid.ball(Math.sin(a)*tall*1.08,.05+Math.cos(a)*tall*.98,-.4,.1,.1,.09,grade(...pearl,0,tall),home,7)}
  stone.lathe([[1.12,-.02],[1.1,.1],[1.0,.16],[.98,.7],[1.04,.82]],grade(...wall,0,.8),home,seg+4);gild.lathe([[1.0,.76],[1.1,.8],[1.1,.88],[.8,.9]],grade(...gold,.74,.9),home,seg+4);
  // A dome like a sea urchin with golden ribs.
  const dome=(m,r,y,h,ink)=>{tile.surface(lite?20:36,lite?6:9,(u,v,p)=>{const e=Math.cos(v*1.5)*(1+.3*Math.sin(v*3)*(1-v)),rib=1+.08*Math.cos(u*tau*9);p.set(r*e*rib*Math.sin(u*tau),y+h*Math.sin(v*1.57)**1.05,r*e*rib*Math.cos(u*tau))},(p,u,v)=>grade(...ink,y,y+h)(p).lerp(new T.Color(0xffffff),.35*Math.max(0,Math.cos(u*tau*9))),m);gild.hoop(0,y,0,r*1.03,.03+r*.02,grade(...gold,y-.03,y+.04),m,true,lite?14:26)};
  dome(home,.98,.88,rank===3?.95:.72,roof);
  if(castle){stone.lathe([[.6,1.5],[.56,1.62],[.55,2.0],[.62,2.08]],grade(...wall,1.4,2),home,seg);for(const a of [-.7,0,.7])k.pane(tilt(0,0,0,0,a,0,home),0,1.66,.55,.17,.27,lit);dome(home,.6,2.08,.62,side)}
  gem(0,castle?2.98:2.12,0,castle?.8:.92);
  for(const s of sides){
   const m=tilt(s*1.3,0,-.12,-.03,s*.5,-s*.05,home),color=s<0?rose:palace?mint:sunny;
   k.conch(m,{r:.5,h:castle?2.05:1.45,color,turns:3.8,ribs:7});mouth(home,s*1.28,0,.4,.2,s*.2);
   if(castle)k.conch(tilt(s*.86,.1,-.62,0,s*1.2,-s*.04,home),{r:.42,h:palace?2.75:2.3,color:lilac,turns:4.2,ribs:7});
   if(palace)k.tower(home,{x:s*.74,z:.66,r:.15,h:.92,wall,windows:!lite,cap:(q,h)=>dome(q,.17,h,.26,side),lit});
   coral(home,s*.7,1.02,.42,s<0?[0xe8506f,0xffb0a0]:[0xf08a3c,0xffdc8a]);coral(home,s*1.66,.4,.55,[0x9c5ad0,0xf0c0ff]);
   bubble(home,s*1.72,1.5,.1,.12);bubble(home,s*1.6,1.85,-.1,.08)
  }
  for(const a of castle?[-.95,-.55,.55,.95]:[-.8,.8])k.pane(tilt(0,0,0,0,a,0,home),0,.26,.97,.2,.36,lit);
  mouth(home,0,0,1.04,.4);
  return
 }

 if(index===2){
  // The old maple. Its trunk leans and turns, and roots run out to all sides.
  const trunk=(m,h,s)=>{
   solid.tube([[0,-.05,0],[.16*s,h*.25,.05],[-.14*s,h*.6,-.04],[.04,h,0]],v=>s*(.34-.13*v+.34*Math.exp(-v*9))*(1+.05*Math.sin(v*21)),grade(0x5e2c1a,0xb9754a,0,h),m,lite?8:13,lite?7:12);
   for(let i=0;i<(lite?4:7);i++){const a=-1.9+i*(lite?1.25:.63);solid.tube([[.2*s*Math.sin(a),.26*s,.2*s*Math.cos(a)],[.58*s*Math.sin(a),.1*s,.58*s*Math.cos(a)],[1.0*s*Math.sin(a+.2),-.04,1.0*s*Math.cos(a+.2)]],v=>.15*s*(1-v*.78),grade(0x9a5630,0xd09056,-.02,.26),m,6,4)}
  };
  const fire=[0xb9301a,0xff9a36],sun=[0xc8641a,0xffc83c],rust=[0xa8241c,0xff7442],inks=palace?[sun,[0xd0841a,0xffe05a],sun]:rank===4?[fire,rust,[0xc8501a,0xffb03c]]:[fire,sun,rust];
  const grow=(m,h,s,list)=>{trunk(m,h,s);list.forEach((c,i)=>{const [x,y,z,r]=c;solid.tube([[0,h*.6,0],[x*.5,y-r*.8,z*.5],[x*.92,y-r*.35,z*.92]],v=>(.12-.055*v)*s,grade(0x5e2c1a,0xb9754a,0,h),m,lite?5:7,4);leaf.crown([[x,y,z,r],[x+r*.74,y-r*.2,z+r*.12,r*.62],[x-r*.76,y-r*.18,z+r*.14,r*.64],[x+r*.2,y+r*.36,z-r*.1,r*.7],[x-r*.3,y+.02,z+r*.5,r*.56]],...inks[i%3],m,lite?8:12)})};
  const hut=(m,{w,d,h,peak,ink})=>{
   solid.lathe([[w*1.0,-.16],[w*1.62,-.06],[w*1.66,0],[w*.8,.01]],grade(wood[0],wood[1],-.16,.02),m,lite?14:22);k.balcony(m,{r:w*1.66,y:0,posts:14,h:.19});
   solid.box(0,h/2,0,w*2,h,d*2,grade(...wall,0,h),m);k.front(m,{w,z:d+.012,y0:0,y:h,h:peak,wall});k.gable(m,{w,d,y:h,h:peak,roof:ink,over:.2,trim:[0x7a3420,0xf0b060],sag:.12});
   k.door(m,0,.01,d,w*.58,h*.86,[0x7a3420,0xc86a3a],solid,wood);k.eye(m,0,h+peak*.34,d+.035,w*.22,lit);for(const s of sides)k.pane(m,s*w*.68,h*.3,d,w*.26,h*.44,lit)
  };
  if(rank<3){
   mound(0,-.05,1.7,1.05,.1,[0xc47a24,0xf6bc4c]);
   const t=place(.12,.06,-.34,0,1.08,home);
   grow(t,1.95,1.2,[[-1.0,2.2,-.05,.5],[1.05,2.25,-.15,.52],[.02,2.7,-.25,.58],[-.55,2.98,-.35,.42],[.62,3.0,-.4,.42],[-1.55,1.85,.05,.32],[1.55,1.85,0,.32]]);
   const h=place(.2,.92,.34,-.1,1,home);hut(h,{w:.42,d:.36,h:.5,peak:.56,ink:roof});
   const b=place(-1.02,1.3,.08,.35,.74,home);hut(b,{w:.32,d:.3,h:.44,peak:.6,ink:side});
   // A rope bridge between the huts, a door in the roots and winding steps.
   for(let i=0;i<=(lite?5:8);i++){const v=i/(lite?5:8);solid.box(-.7+.42*v,1.0-.14*v-.12*Math.sin(v*Math.PI),.24,.06,.025,.2,wood[1],home)}
   k.door(home,-.2,.1,.3,.34,.52,[0x7a3420,0xd07a44],solid,wood);
   for(let i=0;i<7;i++)solid.plank(.24+.05*i,.12+.115*i,1.72-.14*i,.44,.07,.17,grade(wood[0],wood[1],-.1,.9),home,.012);
   for(const side of sides)solid.tube([[.24+side*.24,.12,1.74],[.54+side*.22,.9,.86]],()=>.026,wood[1],home,5,2);
   for(const [x,y,z] of [[-1.3,1.02,.3],[-.35,1.45,.55],[.85,1.42,.5],[1.42,1.05,.3]])k.lantern(home,x,y,z,.085,[0xffb84a,0xff8a4a][x>0?1:0],.2);
   if(rank>1)k.garland(home,[-.6,1.5,.75],[1.35,.85,.8],9,.2,[0xffd15c,0xff9a4a,0xffeaa8])
   k.hedge(home,[[-1.15,.6,.16],[-.72,.86,.12]],bush);
   return
  }
  // From rank 3 on the old tree shades a pagoda.
  const floors=rank-1,base=rank===3?.78:.82;let y=0;
  const list=[[-1.1,2.35,-.75,.56],[1.12,2.4,-.8,.58],[-1.72,1.85,-.6,.42],[1.74,1.9,-.62,.42],[-.6,2.95,-.95,.54],[.66,2.98,-1.0,.54],[0,3.3,-1.05,.5]];
  const up=[0,0,0,-.12,.28,.62][rank];grow(place(0,0,-.95,0,1,home),2.2+up,1.25,list.map(([x,h,z,r])=>[x,h+up,z+.9,r*(palace?1.08:1)]));
  stone.lathe([[1.24,-.02],[1.22,.12],[1.14,.15],[.9,.16]],grade(0xa88a70,0xf6e4c4,0,.15),place(0,0,0,Math.PI/8,1,home),8);
  for(let f=0;f<floors;f++){
   const w=base-f*(palace?.15:.17),h=.52-.03*f,m=place(0,.14+y,0,0,1,home);
   solid.plank(0,h/2,0,w*1.5,h,w*1.5,grade(...wall,0,h),m,.02);
   // Red posts and lit paper walls.
   for(const s of sides){solid.lathe([[.045,0],[.045,h]],[0xb9301f,0x0f6f66][+palace],place(s*w*.76,0,w*.76,0,1,m),6);if(!lite)solid.lathe([[.032,0],[.032,h]],[0xb9301f,0x0f6f66][+palace],place(s*w*.3,0,w*.77,0,1,m),5)}
   if(f)for(const x of [-.5,0,.5])k.pane(m,x*w,.08,w*.75,w*.3,h*.62,lit);else for(const s of sides)k.pane(m,s*w*.53,.12,w*.75,w*.28,h*.56,lit);
   if(!lite)for(const s of sides)k.pane(tilt(0,0,0,0,s*Math.PI/2,0,m),0,.1,w*.75,w*.4,h*.58,lit);
   k.eaves(m,{r:w*1.12,y:h,h:f===floors-1?.62:.34,roof:f%2&&palace?side:roof,top:f===floors-1?.05:.52,lift:.3,lamps:f?0:.075});
   y+=h+(f===floors-1?.6:.3)
  }
  gild.lathe([[.09,-.06],[.12,0],[.05,.08],[.1,.16],[.04,.24],[.07,.32],[.001,.5]],grade(...gold,y,y+.4),place(0,.14+y,0,0,1,home),8);
  k.door(home,0,.14,base*.77,.42,.5,[0x7a2418,0xd8603a],gild,gold);
  for(const s of sides){
   const m=place(s*1.34,0,.16,0,1,home),n=castle?2:1;let b=.06;
   for(let f=0;f<n;f++){const w=.38-.08*f,h=.46;solid.plank(0,b+h/2,0,w*1.4,h,w*1.4,grade(...wall,b,b+h),m,.02);k.pane(m,0,b+.1,w*.7,w*.6,h*.6,lit);k.eaves(m,{r:w*1.16,y:b+h,h:f===n-1?.46:.26,roof:side,top:f===n-1?.05:.5,lift:.3,lamps:f?0:.06});b+=h+.24}
   gild.ball(0,b+.26,0,.05,.07,.05,gold[1],m,7);
   for(let i=0;i<3;i++)k.lantern(home,s*(.62+.42*i),2.2+up-.3-.16*(i%2),.1+.05*i,.09,i%2?0xffd15c:0xff8a4a,.3);
   k.hedge(home,[[s*.78,.98,.15],[s*1.72,.6,.15]],bush)
  }
  return
 }

 // The observatory: a dome of glass with a nebula in it, a crescent that holds it, and rings.
 const nebula=(m,y,r,ink=[0x2438d8,0xa03cf4,0x4fdcff])=>{
  light.surface(lite?18:32,lite?8:14,(u,v,p)=>{const a=u*tau,b=v*1.6;p.set(r*Math.cos(b)*Math.sin(a),y+r*1.04*Math.sin(b),r*Math.cos(b)*Math.cos(a))},(p,u,v)=>{const a=u*tau,s=.5+.5*Math.sin(a*2+v*6+Math.sin(a*3)*1.3),t=.5+.5*Math.sin(a*3-v*9+1);return new T.Color(ink[0]).lerp(new T.Color(ink[1]),s).lerp(new T.Color(ink[2]),.55*t*t).lerp(new T.Color(0xffffff),.35*Math.max(0,v-.6))},m);
  const n=lite?5:8;for(let i=0;i<n;i++){const a=(i+.5)*tau/n;if(Math.cos(a)<-.5)continue;gild.tube([0,.4,.8,1.2,1.56].map(b=>[r*1.015*Math.cos(b)*Math.sin(a),y+r*1.055*Math.sin(b),r*1.015*Math.cos(b)*Math.cos(a)]),()=>.018+r*.012,grade(...gold,y,y+r),m,5,lite?5:9)}
  gild.hoop(0,y,0,r*1.03,.035+r*.02,grade(...gold,y-.05,y+.05),m,true,lite?16:28);gild.hoop(0,y+r*.6,0,r*.83,.018,grade(...gold,y+r*.55,y+r*.65),m,true,lite?14:24);
  if(!lite)for(let i=0;i<9;i++){const a=i*2.4-1.2,b=.2+.11*i;k.star(r*1.0*Math.cos(b)*Math.sin(a),y+r*1.03*Math.sin(b),r*1.0*Math.cos(b)*Math.cos(a),.04+.02*(i%2),0xfffbe0,m)}
 };
 const crescent=(m,x,y,z,r,turn)=>{const s=new T.Shape(),n=lite?14:26;for(let i=0;i<=n;i++){const a=turn+.42+(tau-.84)*i/n;s[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}for(let i=n;i>=0;i--){const a=turn+.52+(tau-1.04)*i/n;s.lineTo(r*.3*Math.sin(turn)+r*.8*Math.sin(a),r*.3*Math.cos(turn)+r*.8*Math.cos(a))}const g=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1});g.translate(x,y,z);light.solid(g,grade(0xff9a2c,0xffe27a,y-r,y+r),m)};
 const scope=(m,x,y,z,s,ry,rz)=>{const t=tilt(x,y,z,.62,ry,rz,m);solid.lathe([[.1,-.2],[.13,-.1],[.14,.3],[.16,.32],[.165,.75],[.2,.77],[.215,1.2],[.25,1.22],[.25,1.34],[.2,1.34]].map(([a,b])=>[a*s,b*s]),p=>new T.Color(p.y>1.19*s||Math.abs(p.y-.76*s)<.03*s||Math.abs(p.y-.31*s)<.03*s||p.y<-.08*s?gold[1]:0x6a7cf0),t,lite?10:16);light.ball(0,1.32*s,0,.19*s,.05*s,.19*s,0x9df4ff,t,lite?8:12)};
 const drum=(m,r,y,h,n)=>{
  stone.lathe([[r*1.12,y-.02],[r*1.1,y+.09],[r*1.0,y+.13],[r*.98,y+h*.5],[r*.98,y+h-.1],[r*1.06,y+h]],grade(...wall,y,y+h*.9),m,seg+2);gild.lathe([[r*1.0,y+h-.06],[r*1.1,y+h-.02],[r*1.12,y+h+.05],[r*.86,y+h+.06]],grade(...gold,y+h-.08,y+h+.06),m,seg+2);
  for(let i=0;i<n;i++){const a=(i+.5)*tau/n;if(Math.cos(a)<-.3)continue;const t=tilt(0,0,0,0,a,0,m);gild.lathe([[.06,y+.1],[.035,y+.18],[.032,y+h-.2],[.062,y+h-.1]],grade(...gold,y,y+h),place(0,0,r*1.0,0,1,t),7);const b=tilt(0,0,0,0,i*tau/n,0,m);if(i&&Math.cos(i*tau/n)>-.3)k.pane(b,0,y+.2,r*.97,r*.27,h*.52,lit)}
 };
 // The rings and their planets turn, so they are a group of their own.
 const orrery=(y,size,z=0)=>{
  const g=moving('orrery',0,y,z,size),band=clay(q);
  for(const [r,a,b,c] of [[1.5,.32,.1,0xffd98a],[1.86,-.24,.2,0xc9a8ff]].slice(0,castle?2:1)){
   const t=tilt(0,0,0,a,0,b);for(const flip of [false,true])band.surface(lite?40:72,2,(u,v,p)=>{const e=r+.09*v;p.set(e*Math.sin(u*tau),flip?-.01:.01,e*Math.cos(u*tau))},(p,u,v)=>new T.Color(c).lerp(new T.Color(0xffffff),.6*Math.sin(v*Math.PI)),t,true,!flip);
   for(const [w,s,ink] of r<1.6?[[.6,.13,[0xff8a5c,0xffe0b0]],[3.4,.09,[0x4fb0f0,0xe0fbff]]]:[[2.2,.16,[0xa05ce0,0xffd0ff]],[5,.1,[0x46d0b0,0xe4fff0]]])band.ball((r+.045)*Math.sin(w),0,(r+.045)*Math.cos(w),s,s,s,grade(...ink,-s,s),t,lite?8:12)
  }
  band.mesh(g,'lamp')
 };
 if(rank<3){
  stone.lathe([[1.42,-.01],[1.4,.09],[1.26,.11],[1.24,.19],[1.0,.2]],grade(0x5a58b4,0xd0ccff,0,.18),home,seg+4);
  drum(home,.86,.18,.72,8);nebula(home,.98,.78);crescent(home,0,1.36,-.5,1.12,-.62);
  scope(home,.3,1.5,.4,.72,0,-.86);k.door(home,0,.2,.86,.36,.54,[0x4a2f9c,0x9c7cf0],gild,gold);
  const s=place(-1.22,.02,.22,0,1,home);k.tower(s,{r:.27,h:.98,wall,cap:(q,h)=>k.hat(q,{r:.3,y:h,h:.82,roof:side,bend:-.14}),lit});
  if(rank>1){const t=place(1.32,.02,.18,0,1,home);k.tower(t,{r:.27,h:.72,wall,cap:(q,h)=>nebula(q,h+.02,.29,[0x2f7fe0,0x6fd0ff,0xffc0f4]),lit});k.garland(home,[-1.1,1.0,.5],[1.2,.9,.5],9,.24,[0xfff0a8,0xc9b6ff,0x9df4ff])}
  orrery(1.42,rank>1?.86:.8);
  k.hedge(home,[[.78,.92,.14],[-.78,.92,.14]],bush);
  return
 }
 const high=castle?.62:.86;drum(home,1.02,0,high,10);if(castle)drum(home,.74,high+.04,palace?.62:.5,8);
 const y=castle?high+(palace?.72:.6):high+.06,r=castle?.7:.94;nebula(home,y,r);crescent(home,0,y+r*.62,-.72,palace?1.62:1.42,-.6);scope(home,.3,y+r*.62,.34,palace?.86:.8,0,-.86);
 for(const s of sides){
  k.tower(home,{x:s*1.36,z:.26,r:.27,h:castle?1.05:.8,wall,cap:(q,h)=>nebula(q,h+.02,.3,s<0?[0x2f7fe0,0x6fd0ff,0xffc0f4]:[0x8a3fd0,0xff8fe0,0xffe9a8]),lit});
  k.tower(home,{x:s*1.12,z:-.5,r:.24,h:[1.25,1.6,2.0][rank-3],wall,rows:2,cap:(q,h)=>k.hat(q,{r:.26,y:h,h:palace?1.05:.9,roof:side,bend:0,brim:1.2}),lit});
  if(palace)k.tower(home,{x:s*.66,z:.72,r:.15,h:.96,wall,windows:!lite,cap:(q,h)=>k.hat(q,{r:.17,y:h,h:.6,roof,bend:0,brim:1.2}),lit});
  k.hedge(home,[[s*.72,1.0,.14],[s*1.74,.5,.14]],bush)
 }
 k.door(home,0,.02,1.04,.46,.66,[0x4a2f9c,0x9c7cf0],gild,gold);
 orrery(y+r*.45,castle?1:.86)
}
