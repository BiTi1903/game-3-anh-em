import * as T from './three.module.min.js?v=0ae8c5f801bf';
import {kit} from './nest-kit.js?v=0ae8c5f801bf';
import {bone,flesh} from './nest-flesh.js?v=0ae8c5f801bf';
import {spine} from './nest-whale.js?v=0ae8c5f801bf';
// The golden dragon of the day. It is modelled stretched out straight, nose to +z: z from
// 0 to -22 is the body, everything in front of z=0 is the head and stays stiff. Head, jaw
// and legs are bodies without a seam, mane, crest, beard and plume are locks of hair that
// taper and flow. nest-beasts.js moves it.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,u)=>a+(b-a)*u,soft=u=>u*u*(3-2*u);
export const long=22,reach=[3.4,long+3.4],hinge=[0,-.07,.68];
const big=1.42,girth=v=>(v<.1?mix(.6,.92,soft(v/.1)):v<.42?.92+.1*Math.sin((v-.1)/.32*Math.PI):.92*(1-soft((v-.42)/.58))**.8+.07);
// What a point is made of: the shader gives each its own shine.
const SCALE=0,SKIN=1,HAIR=2,HORN=3,GLOW=4,WET=5;
const dye=hex=>{const c=new T.Color(hex);return [c.r,c.g,c.b]},blend=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
// Several colours one after the other, u from 0 to 1.
const ramp=(...hex)=>{const list=hex.map(dye);return u=>{const x=clamp(u)*(list.length-1),i=Math.min(list.length-2,x|0);return blend(list[i],list[i+1],x-i)}};
const gold=dye(0xffa81e),amber=dye(0xe5701a),pale=dye(0xffdf94),cream=dye(0xffecc0),shadow=dye(0x7a2408),gum=dye(0x9c2030);
const flame=ramp(0x9c0f1c,0xdd2418,0xff6a1a,0xffc648),blaze=ramp(0xb8141c,0xf0401a,0xffa52c,0xffe08a),jade=ramp(0x0d6f6c,0x22b59a,0xa5f3cf),bone1=ramp(0xb86a24,0xf6cd86,0xfff0c8,0xfffaf0),claw=ramp(0xf3dcae,0xfffbf0),gild=ramp(0xe07a14,0xffb22c,0xffe59a),silk=ramp(0xffb62e,0xffe9a6);

function shell(){
 const pos=[],nor=[],rgb=[],coat=[],idx=[];
 const o={
  // coat: across, along, what it is, how far it flows in the wind.
  put(p,n,c,kind,u=0,v=0,sway=0){pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);rgb.push(c[0],c[1],c[2]);coat.push(u,v,kind,sway);return pos.length/3-1},
  // A body of bones. paint(x,y,z,nx,ny,nz): its colour.
  body(bones,cell,paint,kind,{at=[0,0,0],s=1,coat:f}={}){
   const q=flesh(bones,[cell,cell,cell]),base=pos.length/3;
   for(let i=0;i<q.ao.length;i++){const j=i*3,p=[q.pos[j],q.pos[j+1],q.pos[j+2]],n=[q.nor[j],q.nor[j+1],q.nor[j+2]],w=[p[0]*s+at[0],p[1]*s+at[1],p[2]*s+at[2]],c=paint(...p,...n).map(v=>v*(.42+.58*q.ao[i]));o.put(w,n,c,kind,...(f?f(...w):[0,0]))}
   for(const i of q.idx)idx.push(base+i)
  },
  // Balls, rods and tubes of the furniture kit.
  make(quality,kind,draw,{at=[0,0,0],s=1,sway}={}){
   const k=kit(41,quality);draw(k);const g=k.finish(false).solid,base=pos.length/3,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;
   for(let i=0;i<p.count;i++)o.put([p.getX(i)*s+at[0],p.getY(i)*s+at[1],p.getZ(i)*s+at[2]],[n.getX(i),n.getY(i),n.getZ(i)],[c.getX(i),c.getY(i),c.getZ(i)],kind,0,0,sway?sway(p.getX(i),p.getY(i),p.getZ(i)):0);
   for(const i of g.index.array)idx.push(base+i);g.dispose()
  },
  // A lock of hair: a flat strand that swells, then runs out into a tip. face: where its
  // broad side looks.
  lock(points,wide,thick,colour,face,{n=9,round=6,sway=.2,root=.6,kind=HAIR,swell=.28,sharp=1.5}={}){
   const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal'),p=new T.Vector3(),t=new T.Vector3(),f=new T.Vector3(...face),a=new T.Vector3(),b=new T.Vector3(),base=pos.length/3;
   for(let j=0;j<=n;j++){
    const u=j/n;line.getPoint(u,p);line.getTangent(u,t);a.crossVectors(t,f).normalize();b.crossVectors(a,t).normalize();
    const w=u<swell?mix(root,1,soft(u/swell)):Math.max(.012,1-((u-swell)/(1-swell))**sharp),c=colour(u);
    for(let i=0;i<=round;i++){
     const r=i/round*tau,ca=Math.cos(r),sa=Math.sin(r),W=wide*w,H=thick*Math.sqrt(w),nx=ca/wide,ny=sa/thick,l=Math.hypot(nx,ny),dark=.72+.28*Math.abs(sa);
     o.put([p.x+a.x*ca*W+b.x*sa*H,p.y+a.y*ca*W+b.y*sa*H,p.z+a.z*ca*W+b.z*sa*H],[(a.x*nx+b.x*ny)/l,(a.y*nx+b.y*ny)/l,(a.z*nx+b.z*ny)/l],c.map(v=>v*dark),kind,ca,u,sway*u*u)
    }
   }
   for(let j=0;j<n;j++)for(let i=0;i<round;i++){const k=base+j*(round+1)+i;idx.push(k,k+1,k+round+2,k,k+round+2,k+round+1)}
  },
  done(){
   const g=new T.BufferGeometry();for(const [name,list,n] of [['position',pos,3],['normal',nor,3],['color',rgb,3],['coat',coat,4]])g.setAttribute(name,new T.Float32BufferAttribute(list,n));g.setIndex(idx);return g
  }
 };
 return {...o,pos,nor,rgb,coat,idx}
}

const B=(a,b,r,s,o)=>bone(0,a,b,r,s,{k:.14,...o});
// The head in a space of its own, 1.42 times smaller than on the body.
const skull=[
 B([0,.10,-.42],[0,.20,.42],.54,.60,{k:.3}),B([0,.20,.5],[0,.10,1.1],.52,.38,{k:.35}),B([0,.10,1.1],[0,.05,1.86],.36,.27,{k:.25,f:1.12}),
 // Bridge, nose and flaring nostrils.
 B([0,.42,.95],[0,.29,1.62],.10,.09,{k:.16}),B([.13,.16,1.96],[.17,.21,2.06],.17,.145,{k:.12}),B([.19,.31,1.93],[.27,.33,1.78],.075,.05,{k:.09}),
 // Lips that curl up at the back, cheeks, a brow above each eye.
 B([.10,-.09,2.12],[.31,-.08,1.62],.10,.105,{k:.08}),B([.31,-.08,1.62],[.41,-.10,1.0],.105,.12,{k:.09}),B([.41,-.10,1.0],[.52,.02,.62],.12,.10,{k:.1}),
 B([.36,-.02,.30],[.42,.02,.62],.33,.25,{k:.2}),B([.52,-.10,.1],[.70,-.16,-.28],.17,.07,{k:.12}),
 B([.20,.50,1.18],[.46,.63,.92],.075,.12,{k:.1}),B([.46,.63,.92],[.72,.70,.40],.12,.05,{k:.1}),
 B([.40,.485,1.06],[.66,.61,.72],.075,.085,{k:.05}),B([.27,.60,.36],[.33,.76,.22],.17,.14,{k:.12}),
 B([.50,.38,.86],[.55,.385,.89],.17,.17,{k:.06,cut:true}),B([.235,.20,2.17],[.30,.24,2.10],.052,.05,{k:.04,cut:true}),B([0,-.34,1.0],[0,-.36,2.0],.20,.15,{k:.08,cut:true})
];
const chops=[
 B([.24,-.06,.02],[.20,-.10,1.05],.14,.095,{k:.12}),B([.20,-.10,1.05],[.07,-.09,1.36],.095,.10,{k:.1}),B([0,-.15,.1],[0,-.16,1.25],.15,.11,{k:.16}),B([0,-.15,1.3],[0,-.22,1.36],.11,.07,{k:.1}),
 B([.30,-.05,.0],[.36,-.10,-.22],.13,.05,{k:.1})
];
// Shoulder, elbow, wrist and toes; the hind legs trail behind.
const paw=(x,y,z,way)=>[B([x,y,z],[x,y-.02,z+.16*way],.17,.17,{k:.14}),...[-1.25,-.42,.42,1.25].flatMap(q=>{const X=x+q*.15,Z=z+(.30-.05*q*q)*way;return [B([x+q*.08,y,z+.12*way],[X,y+.05,Z],.09,.085,{k:.06}),B([X,y+.05,Z],[X+q*.07,y-.10,Z+.24*way],.085,.062,{k:.05})]}),B([x,y,z-.02*way],[x-.10,y-.13,z-.20*way],.08,.05,{k:.07})];
const legs=[
 {z:-4.9,s:1,wrist:[1.18,-1.30,.42],way:1,bones:[B([.60,-.10,.05],[.78,-.42,-.10],.50,.42,{k:.3}),B([.78,-.42,-.10],[1.08,-.92,-.72],.36,.21,{k:.24}),B([1.08,-.92,-.72],[1.16,-1.18,-.20],.20,.19,{k:.12}),B([1.16,-1.18,-.20],[1.18,-1.28,.30],.19,.13,{k:.12})]},
 {z:-12.4,s:.94,wrist:[1.12,-1.36,-1.02],way:-1,bones:[B([.52,-.05,.10],[.72,-.38,.22],.50,.42,{k:.3}),B([.72,-.38,.22],[1.0,-.86,.62],.36,.22,{k:.24}),B([1.0,-.86,.62],[1.08,-1.14,-.10],.20,.18,{k:.12}),B([1.08,-1.14,-.10],[1.12,-1.34,-.92],.17,.12,{k:.12})]}
];

// level 0: a graphics chip, 1: a weak phone, 2: drawn by the processor.
export function dragonParts(level=0){
 const k=shell(),jaw=shell(),q=[1,.72,.45][level],few=(a,b,c)=>[a,b,c][level],wave=(i,a=1)=>Math.sin(i*2.399+a);
 // ---- Body: one tube. u=0 is the ridge of the back, the belly is where |u|>.66.
 const around=few(36,24,14),rows=few(150,90,48),columns=22;let along=0;
 for(let j=0;j<=rows;j++){
  const w=j/rows,r=girth(w),slope=(girth(Math.min(1,w+.004))-girth(Math.max(0,w-.004)))/(.008*long);if(j)along+=long/rows/r;
  for(let i=0;i<=around;i++){
   const u=i/around*2-1,a=u*Math.PI,s=Math.sin(a),c=Math.cos(a),belly=soft(clamp((Math.abs(u)-.6)/.1)),back=soft(clamp(1-Math.abs(u)/.42)),ridge=1+.07*Math.exp(-u*u*160);
   const col=blend(blend(gold,amber,back*.85),cream,belly);
   if(level===2&&!belly)for(let e=0;e<3;e++)col[e]*=(i+j)%2?1.08:.8;if(level===2&&belly)for(let e=0;e<3;e++)col[e]*=j%2?1:.86;
   k.put([s*r*(1-.05*belly),c*r*1.05*ridge,-w*long],[s,c/1.05,slope],col,SCALE,u*columns/2,along*2.5)
  }
 }
 for(let j=0;j<rows;j++)for(let i=0;i<around;i++){const a=j*(around+1)+i;k.idx.push(a,a+around+2,a+1,a,a+around+1,a+around+2)}
 // ---- Crest: flames that lean back and overlap, the tallest over the shoulders.
 const crest=few(64,44,26);
 for(let i=0;i<crest;i++){
  const u=(i+.3)/crest,z=-u*long*.97,r=girth(u)*1.05,h=(1.12+.24*wave(i))*(1-u*.5)*(.75+.25*soft(clamp(u*9))),l=26/crest*.55+.18;
  k.lock([[0,r*.86,z+.16],[0,r+h*.36,z-.06],[0,r+h*.72,z-.46*h],[0,r+h*.92,z-1.12*h]],l*(1-u*.34),.075,i%2?flame:blaze,[1,0,0],{n:few(8,6,4),round:few(6,5,4),sway:.10,root:.95,swell:.18,sharp:1.25});
 }
 // ---- Plume at the end of the tail.
 for(let i=0,n=few(30,20,11);i<n;i++){
  const a=i*2.399,d=Math.sqrt((i+.5)/n),X=Math.sin(a)*d,Y=Math.cos(a)*d,l=4.1-1.5*d+.6*wave(i,2);
  k.lock([[X*.05,Y*.05,-long+.5],[X*.66,Y*.62,-long-.26*l],[X*1.30,Y*1.15+.1,-long-.64*l],[X*1.12,Y*.92+.42,-long-l]],.27,.07,i%3?blaze:flame,[X*.6+.01,Y+.3,.25],{n:few(10,7,5),round:few(6,5,4),sway:.42,root:.5})
 }
 // ---- Legs.
 const scaled=(x,y,z,nx,ny)=>blend(blend(gold,amber,clamp(ny*.7)),pale,clamp(-ny*.5+(-y-.95)*.7));
 for(const l of legs){
  const [x,y,z]=l.wrist,W=l.way;
  k.body([...l.bones,...paw(x,y,z,W)],few(.068,.09,.16),scaled,SCALE,{at:[0,0,l.z],s:l.s,coat:(X,Y,Z)=>[(Z-l.z)*2.9,-Y*3.4]});
  for(const m of [-1,1]){
   const put=p=>[p[0]*l.s*m,p[1]*l.s,p[2]*l.s+l.z];
   for(const e of [-1.25,-.42,.42,1.25]){const X=x+e*.22,Z=z+(.52-.05*e*e)*W;k.lock([[X,y-.07,Z-.03*W],[X+e*.03,y-.15,Z+.16*W],[X+e*.03,y-.36,Z+.24*W]].map(put),.066,.06,claw,[0,1,W],{n:few(6,4,3),round:few(7,5,4),sway:0,root:1,swell:.1,sharp:1.2,kind:HORN})}
   k.lock([[x-.09,y-.12,z-.18*W],[x-.13,y-.24,z-.28*W],[x-.14,y-.38,z-.24*W]].map(put),.05,.045,claw,[0,1,W],{n:few(5,4,3),round:few(6,5,4),sway:0,root:1,swell:.1,sharp:1.2,kind:HORN});
   // Fire streams from the elbow.
   const el=l.bones[1],ex=(el.x+el.X)*1,ey=el.y+el.Y,ez=el.z+el.Z;
   for(let i=0,n=few(7,5,3);i<n;i++){const s=i/(n-1)-.5,h=1.25+.35*wave(i);k.lock([[ex*.94,ey+.12+s*.2,ez+.05],[ex+.10+s*.12,ey+.12+s*.55,ez-.4*h],[ex+.18+s*.2,ey+.28+s*.95,ez-.8*h],[ex+.08,ey+.62+s*1.0,ez-1.2*h]].map(put),.15,.05,i%2?flame:blaze,[1,.2,0],{n:few(8,6,4),round:few(6,5,4),sway:.22})}
  }
 }
 // The pearl of wishes in the right front claw.
 {const [x,y,z]=legs[0].wrist,at=[x,y-.42,z-4.9+.36];k.make(q,GLOW,p=>p.ball(...at,.31,.31,.31,0x8ff0dc,22));
  for(let i=0;i<few(7,5,3);i++){const a=i/few(7,5,3)*tau,X=Math.sin(a)*.24,Y=Math.cos(a)*.24;k.lock([[X,Y,-.12],[X*1.6,Y*1.6+.04,-.36],[X*1.3,Y*1.3+.14,-.68],[X*.9,Y*.9+.28,-.98]].map(p=>[p[0]+at[0],p[1]+at[1],p[2]+at[2]]),.12,.04,jade,[X,Y,.05],{n:few(8,6,4),sway:.14})}}

 // ---- Head.
 const on={at:[0,.1,-.1],s:big},H=p=>[p[0]*big,p[1]*big+.1,p[2]*big-.1],strand=(o,points,...more)=>o.lock(points.map(H),...more);
 const face=(x,y,z,nx,ny)=>{const X=Math.abs(x);let c=blend(gold,amber,clamp((y-.25)*1.5)*clamp(1.3-z*.7)*.9);c=blend(c,pale,clamp(-ny*.7+.1)*clamp(.35-y*1.3));if(z>.55&&y<.05&&X<.30)c=blend(c,gum,clamp((-ny-.35)*5)*clamp((.30-X)*14)*clamp((z-.6)*6)*clamp((2.0-z)*9));else if(y<.01&&z>.55)c=blend(c,cream,.55*clamp((.02-y)*9));c=blend(c,shadow,.75*Math.exp(-((X-.24)**2+(y-.22)**2+(z-2.14)**2)*170));return blend(c,shadow,.62*Math.exp(-((X-.56)**2+(y-.38)**2+(z-.88)**2)*17))};
 k.body(skull,few(.05,.066,.125),face,SKIN,{...on,coat:(x,y,z)=>[Math.atan2(Math.abs(x),y-.12)*4.2,-z*3.6]});
 for(const x of [-1,1]){
  const at=[x*.455,.375,.835];
  k.make(q,WET,p=>{p.ball(...at,.2,.2,.2,0xffd98a,18)},on);
  k.make(q,GLOW,p=>{p.at(...at,{ry:x*.86,rx:-.05},()=>{p.ball(0,0,.115,.135,.142,.1,0x0aa36f,18);p.ball(0,0,.148,.088,.094,.075,0x7dea3c,14)})},on);
  k.make(q,WET,p=>{p.at(...at,{ry:x*.86,rx:-.05},()=>{p.ball(0,0,.178,.026,.098,.052,0x07130f,10);p.ball(x*-.05,.065,.2,.024,.024,.018,0xffffff,8)})},on);
  // The lid makes it stern, spikes of gold close the jowls.
  k.make(q,HORN,p=>p.at(x*.46,.47,.80,{ry:x*.86,rz:-x*.30},()=>p.ball(0,0,0,.235,.125,.225,0xe8861c,18)),on);
  for(let i=0;i<few(6,5,3);i++)strand(k,[[x*(.44+.05*i),.36-.12*i,.02],[x*(.70+.02*i),.40-.16*i,-.22],[x*(.82-.02*i),.44-.20*i,-.52],[x*(.80-.03*i),.54-.22*i,-.86+.05*i]],.10,.05,i%2?blaze:gild,[x,.2,.2],{n:few(8,6,4),sway:.05,swell:.2});
  // Antlers: a stem and three tines.
  const horn=(l,w,o)=>strand(k,l.map(([a,b,c])=>[x*a,b,c]),w,w*.92,bone1,[1,.3,0],{n:few(16,10,6),round:few(9,7,5),sway:0,root:1.12,swell:.12,sharp:1.6,kind:HORN,...o});
  horn([[.31,.70,.26],[.40,1.02,.02],[.66,1.34,-.34],[.80,1.78,-.62],[.70,2.16,-1.02]],.135);horn([[.47,1.10,-.08],[.74,1.26,.10],[.94,1.58,.16]],.085,{n:few(9,6,4)});horn([[.68,1.38,-.40],[1.0,1.52,-.52],[1.24,1.84,-.70]],.08,{n:few(9,6,4)});horn([[.79,1.72,-.58],[.72,1.98,-.52],[.78,2.22,-.42]],.06,{n:few(7,5,4)});
  // Ears like fins of jade, brows of fire.
  for(let i=0;i<5;i++){const s=i/4;strand(k,[[x*(.56+.03*i),.44-.1*s,.12-.05*i],[x*(.92+.02*i),.72-.32*s,-.12-.05*i],[x*(1.24-.02*i),.86-.55*s,-.46-.08*i],[x*(1.40-.12*i),.92-.72*s,-.86-.05*i]],.15,.035,jade,[x*.3,.5,.8],{n:few(8,6,4),round:few(6,5,4),sway:.07})}
  for(let i=0;i<few(5,4,3);i++){strand(k,[[x*(.38+.07*i),.64+.02*i,1.0-.13*i],[x*(.56+.07*i),.86+.05*i,.84-.16*i],[x*(.72+.07*i),1.02+.06*i,.52-.18*i],[x*(.76+.07*i),1.24+.05*i,.16-.2*i]],.085,.04,blaze,[x,.4,.3],{n:few(7,5,4),round:few(6,5,4),sway:.06})}
  // Mane: three rows of locks from the crown down to the throat.
  for(let row=0;row<few(4,3,2);row++)for(let i=0,n=few(11,8,6);i<n;i++){
   const a=.10+(i+row*.45)/n*2.45,s=row*.17,sx=Math.sin(a),cy=Math.cos(a),l=(1.35+.55*wave(i+row*5)+row*.30)*(1-.24*clamp(a-1.7)),r=.56-.02*row,lift=.30+.26*wave(i*1.7+row);
   strand(k,[[x*sx*r*.86,cy*r*.9+.12,.10-s],[x*sx*(r+.34),cy*(r+.34)+.13,-.22-s],[x*sx*(r+.50+.05*row),cy*(r+.46)+.10,-.30-s-l*.42],[x*sx*(r+.34),cy*(r+.30)+.12+lift*.4,-.30-s-l*.80],[x*sx*(r+.44),cy*(r+.38)+.12+lift,-.30-s-l*1.12]],.135+.03*wave(i*3+row),.055,(i+row)%3?flame:blaze,[x*sx,cy,.15],{n:few(12,8,5),round:few(6,5,4),sway:.30,root:.7})
  }
  // Long whiskers reach back beside the body and wave with it, a short pair above.
  strand(k,[[x*.27,.10,2.02],[x*.62,-.06,2.12],[x*1.08,-.10,1.72],[x*1.36,-.12,.8],[x*1.34,.10,-.5],[x*1.58,.02,-1.9],[x*1.46,.40,-3.3],[x*1.72,.60,-4.3]],.062,.05,silk,[0,1,0],{n:few(44,28,14),round:few(6,5,3),sway:.55,root:1.2,swell:.06,sharp:1.1});
  strand(k,[[x*.22,.30,1.98],[x*.50,.52,2.10],[x*.80,.80,1.86],[x*.98,.92,1.36]],.034,.03,silk,[0,1,0],{n:few(14,9,6),round:few(5,4,3),sway:.12,root:1.2,swell:.06,sharp:1.1});
  // Fangs and teeth.
  const tooth=(o,X,Y,Z,h,w,lean=0)=>strand(o,[[x*X,Y,Z],[x*(X+.02),Y-h*.5,Z+.02+lean],[x*(X-.01),Y-h,Z-.03+lean]],w,w,claw,[0,0,1],{n:few(5,4,3),round:few(7,5,4),sway:0,root:1.1,swell:.1,sharp:1.3,kind:HORN});
  tooth(k,.23,-.12,1.96,.34,.055);for(let i=0;i<few(7,6,4);i++)tooth(k,.30+.018*i,-.15,1.78-.15*i,.13+.03*(i%2),.034);
  tooth(k,.07,-.12,2.13,.11,.032);
 }
 // ---- The jaw turns around its hinge.
 const J=[0,hinge[1],hinge[2]];
 jaw.body(chops,few(.05,.066,.125),(x,y,z,nx,ny)=>blend(blend(gold,cream,clamp(-y*4-.1)),shadow,.35*clamp(ny)*clamp(.24-Math.abs(x),0,.1)*10),SKIN,{at:J,s:big,coat:(x,y,z)=>[Math.abs(x)*4+y*5,-z*3.6]});
 const jawed=p=>[p[0]*big,p[1]*big+J[1],p[2]*big+J[2]];
 jaw.make(q,WET,p=>p.ball(0,-.055,.64,.20,.05,.64,0x9c2030,14),{at:J,s:big});
 jaw.lock([[0,-.03,.12],[0,.05,.55],[0,.03,.95],[0,.11,1.22],[0,.22,1.38]].map(jawed),.17,.05,ramp(0xc22c3e,0xff6f6f,0xffa39a),[0,1,0],{n:few(12,8,5),round:few(9,7,5),sway:0,root:.9,sharp:2.4,kind:WET});
 for(const x of [-1,1]){
  const tooth=(X,Z,h,w)=>jaw.lock([[x*X,-.04,Z],[x*(X+.015),h*.5,Z+.02],[x*X,h,Z-.03]].map(jawed),w,w,claw,[0,0,1],{n:few(5,4,3),round:few(7,5,4),sway:0,root:1.1,swell:.1,sharp:1.3,kind:HORN});
  tooth(.15,1.30,.27,.05);for(let i=0;i<few(6,5,3);i++)tooth(.205+.012*i,1.10-.16*i,.11+.03*(i%2),.03);
  // Whiskers of the cheek.
  for(let i=0;i<few(5,4,2);i++)jaw.lock([[x*.24,-.14,.55-.14*i],[x*(.38+.02*i),-.40,.38-.16*i],[x*(.44+.03*i),-.66-.05*i,.0-.18*i],[x*(.36+.03*i),-.74-.08*i,-.5-.2*i]].map(jawed),.085,.035,blaze,[x,0,.3],{n:few(8,6,4),round:few(6,5,4),sway:.16})
 }
 for(let i=0,n=few(9,7,5);i<n;i++){const s=i/(n-1)*2-1,l=1.15-.35*s*s+.12*wave(i);jaw.lock([[s*.13,-.20,1.22-.12*Math.abs(s)],[s*.24,-.52*l,1.18],[s*.30,-.92*l,.86],[s*.20,-1.22*l,.36]].map(jawed),.10,.04,i%2?flame:blaze,[0,.3,1],{n:few(10,7,5),round:few(6,5,4),sway:.22})}
 return [k.done(),jaw.done()]
}

// How hair flows: the same sum in the shader below and in creature() of nest-beasts.js.
export const breeze=(z,t)=>[Math.sin(t*2.6+z*1.3)*.8+Math.sin(t*4.3+z*2.9)*.25,Math.cos(t*2.1+z*1.1)*.8+Math.sin(t*5.1+z*2.3)*.25];
// Bends the points along the frames of `spine`, as creature() does on the processor.
const count=49,step=(reach[0]+reach[1])/(count-1);
const bent=`attribute vec4 coat;attribute float jaw;uniform sampler2D uSpine;uniform float uScale,uOpen,uTime;varying vec4 vCoat;varying float vZ;
void bend(inout vec3 p,inout vec3 n){
 vCoat=coat;vZ=p.z;
 if(jaw>.5){float c=cos(uOpen),s=sin(uOpen);vec2 q=p.yz-vec2(${hinge[1].toFixed(3)},${hinge[2].toFixed(3)});p.yz=vec2(${hinge[1].toFixed(3)},${hinge[2].toFixed(3)})+vec2(q.x*c-q.y*s,q.x*s+q.y*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
 p.xy+=coat.w*vec2(sin(uTime*2.6+p.z*1.3)*.8+sin(uTime*4.3+p.z*2.9)*.25,cos(uTime*2.1+p.z*1.1)*.8+sin(uTime*5.1+p.z*2.3)*.25);
 float stiff=${(reach[0]/step).toFixed(6)},d=(${reach[0].toFixed(3)}-p.z)/${step.toFixed(8)},i=clamp(d,0.,${count-1}.-.001),far=(i-d)*${step.toFixed(8)};if(p.z>0.){i=stiff;far=p.z;}
 float f=fract(i);int j=int(i);
#define AT(k) mix(texelFetch(uSpine,ivec2(k,j),0).xyz,texelFetch(uSpine,ivec2(k,j+1),0).xyz,f)
 vec3 o=AT(0),x=AT(1),y=AT(2),z=AT(3);p=o+(x*p.x+y*p.y+z*far)*uScale;n=normalize(x*n.x+y*n.y+z*n.z);}`;
// Scales lie over each other like tiles, their free ends to the tail. Returns how far from
// its root to its tip, the way to its edge, and a number of its own.
const scales=`varying vec4 vCoat;varying float vZ;uniform float uTime;
vec3 tile(vec2 q){float row=floor(q.y)-1.;vec3 r=vec3(0.);for(int i=0;i<2;i++){float o=row+float(i),c=floor(q.x+.5*mod(o,2.));vec2 d=vec2((q.x+.5*mod(o,2.)-c-.5)*1.72,(q.y-o)/1.72);float l=length(d);if(l<1.){r=vec3(d.y,1.-l,fract(sin(c*12.9+o*78.2)*437.5));break;}}return r;}
float relief(vec2 q){vec3 t=tile(q);return smoothstep(0.,.24,t.y)*(.45+.55*t.x);}
float plate(float v){float f=fract(v);return smoothstep(0.,.75,f)*(1.-smoothstep(.86,1.,f));}
vec3 nudge(vec3 n,float hx,float hy,float k){vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),a=cross(sy,n),b=cross(n,sx);float det=dot(sx,a);vec3 g=sign(det)*(clamp(hx,-.3,.3)*a+clamp(hy,-.3,.3)*b);return normalize(abs(det)*n-k*g);}`;
function scaly(material,uniforms,fine){
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);
  s.vertexShader=bent+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 atP=position,objectNormal=normal;bend(atP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=atP;');
  let f=s.fragmentShader.replace('void main() {',scales+`\nvoid main() {
  float kind=floor(vCoat.z+.5),px=max(length(fwidth(vCoat.xy)),.0001),seen=1.-smoothstep(.22,.75,px),rise=0.,tiled=0.,shine=0.,wear=.5;`);
  f=f.replace('#include <color_fragment>',`#include <color_fragment>
  if(kind<.5||kind<1.5){
   float under=kind<.5?smoothstep(6.9,7.5,abs(vCoat.x))*step(-22.1,vZ):0.;if(vCoat.w<-.5)under=0.;
   vec3 t=tile(vCoat.xy);float rim=smoothstep(.0,.05,t.y)*(1.-smoothstep(.10,.26,t.y)),body=smoothstep(.0,.16,t.y);
   vec3 c=diffuseColor.rgb*mix(vec3(.50,.24,.12),vec3(1.2,1.14,1.),smoothstep(.12,.72,t.x))*(.86+.28*t.z);c+=vec3(1.,.74,.28)*rim*.34*smoothstep(.3,.7,t.x);c*=mix(.34,1.,body);
   float ring=plate(vCoat.y*.62),much=kind<.5?seen:seen*.42*smoothstep(.06,.12,diffuseColor.g/diffuseColor.r);
   vec3 b=diffuseColor.rgb*mix(vec3(.62,.36,.20),vec3(1.06),ring);
   diffuseColor.rgb=mix(diffuseColor.rgb*mix(.86,1.,step(.5,kind)),mix(c,b,under),much);
   tiled=(1.-under)*much;rise=ring*1.3*under*much;wear=mix(.46,.6,under);
   // A gleam runs from the head down to the tail.
   shine=exp(-pow(fract((vZ+uTime*7.)/34.)*34.-8.,2.)*.35)*(.35+.65*rim)*(1.-under)*step(kind,.5);
  }else if(kind<2.5){
   float strand=sin(vCoat.x*9.+vCoat.y*3.)*.5+.5,fineHair=1.-smoothstep(.12,.5,px);diffuseColor.rgb*=mix(1.,.72+.42*strand,fineHair);rise=strand*.25*fineHair;wear=.62;
  }else if(kind<3.5){float ring=sin(vCoat.y*46.)*.5+.5;diffuseColor.rgb*=1.-.13*ring*seen*(1.-vCoat.y);wear=.3;}else wear=.12;`);
  f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=wear;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=kind<.5?.22:kind<1.5?.18:0.;');
  if(fine)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(kind<2.5){float hx=dFdx(rise),hy=dFdy(rise);
  // Read beside this point instead of from the neighbour in the block of four: edges stay clean.
  if(tiled>.01){float h=relief(vCoat.xy);hx+=(relief(vCoat.xy+dFdx(vCoat.xy))-h)*tiled;hy+=(relief(vCoat.xy+dFdy(vCoat.xy))-h)*tiled;}
  normal=nudge(normal,hx,hy,.045);}`);
  f=f.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {float edge=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
  totalEmissiveRadiance+=vec3(1.,.66,.22)*(shine*.42+edge*(kind<1.5?.30:.10));
  // Gold of its own light: also bright against the sun and under clouds.
  if(kind<1.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.20,.17,.10);
  if(kind>1.5&&kind<2.5)totalEmissiveRadiance+=diffuseColor.rgb*(.10+.30*vCoat.y*vCoat.y);
  if(kind>3.5&&kind<4.5)totalEmissiveRadiance+=diffuseColor.rgb*(.34+.10*sin(uTime*2.4));}`);
  s.fragmentShader=f
 };
 return material
}
// For devices with a graphics chip. Returns what nest-beasts.js moves, see creature() there.
export function dragon({low}){
 const parts=dragonParts(low?1:0);let n=0,m=0;for(const g of parts){n+=g.attributes.position.count;m+=g.index.count}
 const g=new T.BufferGeometry(),jaw=new Float32Array(n),idx=n>65535?new Uint32Array(m):new Uint16Array(m);let at=0,to=0;
 const all={position:3,normal:3,color:3,coat:4},data=Object.fromEntries(Object.entries(all).map(([k,w])=>[k,new Float32Array(n*w)]));
 parts.forEach((p,i)=>{for(const k in all)data[k].set(p.attributes[k].array,at*all[k]);const c=p.attributes.position.count;jaw.fill(i,at,at+c);for(const v of p.index.array)idx[to++]=v+at;at+=c;p.dispose()});
 for(const k in all)g.setAttribute(k,new T.BufferAttribute(data[k],all[k]));g.setAttribute('jaw',new T.BufferAttribute(jaw,1));g.setIndex(new T.BufferAttribute(idx,1));
 const frames=new Float32Array(count*12),pack=new Float32Array(count*16),map=new T.DataTexture(pack,4,count,T.RGBAFormat,T.FloatType),uniforms={uSpine:{value:map},uScale:{value:1},uOpen:{value:0},uTime:{value:0}};
 const look={vertexColors:true,side:T.DoubleSide,emissive:0x1c0c02},material=scaly(low?new T.MeshLambertMaterial(look):new T.MeshStandardMaterial({...look,envMapIntensity:.22}),uniforms,!low);
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.visible=false;
 return {
  mesh,frames,count,
  pose(line,scale,{open=0,roll=0,time=0}={}){
   spine(frames,count,reach,line,scale,roll);for(let j=0;j<count;j++)for(let c=0;c<4;c++)for(let a=0;a<3;a++)pack[(j*4+c)*4+a]=frames[j*12+c*3+a];
   map.needsUpdate=true;uniforms.uScale.value=scale;uniforms.uOpen.value=open;uniforms.uTime.value=time
  },
  end(){g.dispose();material.dispose();map.dispose()}
 }
}
