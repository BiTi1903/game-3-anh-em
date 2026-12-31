import * as T from './three.module.min.js?v=76dbd94e63f7';

// The fish of the highest rank. Nothing here comes from the shared torsos:
// each species has a body, fins and a kind of light of its own, so that the
// outline alone tells them apart. A fish is one coloured shape for the spine
// and two for the side fins. x runs from the tail to the nose, y up, z out.
const {PI,sin,cos,abs,max,min,pow,sqrt,round,floor}=Math,sides=[-1,1],TAU=PI*2;
const gold=0xffc64f,cream=0xfff6de,ink=0x15203a;

// Where the side fins turn, and how large the fish swims next to the others.
export const prismBuild={
 13:{fin:[.24,-.03,.11],tall:.17,wide:.14,size:1.95},
 14:{fin:[.16,-.01,.16],tall:.24,wide:.19,size:1.9},
 19:{fin:[.2,.02,.09],tall:.16,wide:.13,size:2},
 26:{fin:[.1,-.08,.3],tall:.42,wide:.35,size:1.7},
 30:{fin:[.2,-.03,.15],tall:.21,wide:.17,size:1.55},
 31:{fin:[.02,.0,.1],tall:.12,wide:.2,size:1.8,ray:true},
 32:{fin:[.12,.05,.1],tall:.2,wide:.15,size:1.9},
 33:{fin:[.12,-.14,.29],tall:.37,wide:.36,size:2.2,whale:true},
 34:{fin:[.22,-.13,.16],tall:.26,wide:.22,size:2}
};

const tone=c=>c.isColor?c:new T.Color(c);
const mix=(a,b,k)=>tone(a).clone().lerp(tone(b),min(1,max(0,k)));
const shine=(c,k=1.5)=>tone(c).clone().multiplyScalar(k);
// A smooth walk through numbers, points or colours.
function flow(list,t){
 const n=list.length-1,k=min(n-1e-6,max(0,t*n)),i=floor(k),u=k-i;
 const b=list[i],c=list[i+1];
 if(b.isColor||typeof b==='number'&&b>9)return mix(b,c,u);
 const a=list[i-1],d=list[i+2];
 const one=(p,q,r,s)=>q+.5*u*(r-p+u*(2*p-5*q+4*r-s+u*(3*(q-r)+s-p)));
 if(typeof b==='number')return one(a??2*b-c,b,c,d??2*c-b);
 return b.map((q,j)=>one(a?a[j]:2*q-c[j],q,c[j],d?d[j]:2*c[j]-q))
}
const ramp=(...colors)=>{const list=colors.map(tone);return k=>flow(list,k)};

// Every piece lands in one set of arrays: no scene, no materials to merge.
// `small`: 0 close up, 1 on a phone, 2 for a swimmer of a crowded school.
export function clay(small){
 const tiny=small>1;
 const P=[],N=[],C=[],I=[],K=[];
 function surface(nu,nv,at,color,{round:closed=false,both=false,flip=false,part=both?1:2}={}){
  const base=P.length/3,cols=closed?nv:nv+1,normals=new Float32Array((nu+1)*cols*3);
  for(let i=0;i<=nu;i++)for(let j=0;j<cols;j++){
   P.push(...at(i/nu,j/nv));const c=color(i/nu,j/nv);C.push(c.r,c.g,c.b)
  }
  const faces=[];
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
   const a=i*cols+j,b=i*cols+(j+1)%cols,c=a+cols,d=b+cols;
   if(flip)faces.push(a,c,b,b,c,d);else faces.push(a,b,c,b,d,c)
  }
  for(let i=0;i<faces.length;i+=3){
   const [a,b,c]=[faces[i],faces[i+1],faces[i+2]].map(k=>(base+k)*3);
   const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];
   const n=[y*w-z*v,z*u-x*w,x*v-y*u];
   for(let k=0;k<3;k++)for(let q=0;q<3;q++)normals[faces[i+k]*3+q]+=n[q]
  }
  for(let i=0;i<normals.length;i+=3){
   const l=1/(Math.hypot(normals[i],normals[i+1],normals[i+2])||1);
   N.push(normals[i]*l,normals[i+1]*l,normals[i+2]*l)
  }
  for(const f of faces)I.push(base+f);
  while(K.length<P.length/3)K.push(part);
  if(!both)return;
  // The reverse of a thin fin, for renderers that cull it.
  const back=P.length/3,count=back-base;
  for(let i=0;i<count*3;i++){P.push(P[base*3+i]);N.push(-N[base*3+i]);C.push(C[base*3+i])}
  for(let i=0;i<faces.length;i+=3)I.push(back+faces[i],back+faces[i+2],back+faces[i+1]);
  while(K.length<P.length/3)K.push(part)
 }
 function orb(x,y,z,a,b=a,c=a,color=gold,seg=10,turn=0){
  if(small)seg=min(seg,tiny?(max(a,b,c)>.05?6:4):max(a,b,c)>.05?7:5);
  const k=tone(color),q=cos(turn),s=sin(turn);
  surface(max(tiny?2:3,round(seg*.6)),seg,(u,v)=>{
   const r=sin(PI*u),p=a*r*cos(TAU*v),h=b*cos(PI*u);
   return [x+p*q-h*s,y+p*s+h*q,z+c*r*sin(TAU*v)]
  },()=>k,{round:true,flip:true})
 }
 function tube(points,radii,colors,{seg=8,steps=12,flat=1}={}){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  if(small){steps=min(steps,points.length+(tiny?0:1));seg=min(seg,tiny?4:5)}
  const {normals,binormals}=curve.computeFrenetFrames(steps),p=new T.Vector3();
  const list=Array.isArray(colors)?colors.map(tone):null,only=list?null:tone(colors);
  surface(steps,seg,(u,v)=>{
   const i=round(u*steps),r=max(.0008,flow(radii,u)),a=TAU*v,c=cos(a)*r,s=sin(a)*r;
   curve.getPoint(u,p);
   const n=normals[i],b=binormals[i];
   return [p.x+n.x*c+b.x*s,p.y+n.y*c+b.y*s,p.z+(n.z*c+b.z*s)*flat]
  },u=>list?flow(list,u):only,{round:true})
 }
 // A membrane between a root line and a tip line, folded along its rays.
 // `color(across,out,ray)`: ray is 1 on a rib and 0 between two ribs.
 function silk(root,tip,{rays=8,color,fold=.03,notch=.12,sag=[0,0,0],out=6}){
  const fine=small?2:4,nu=tiny?3:small?max(3,out>>1):out,nv=rays*fine;
  surface(nv,nu,(a,r)=>{
   const p=flow(root,a),q=flow(tip,a),rib=.5+.5*cos(TAU*a*rays),k=r*(1-notch*(1-rib)*r),s=sin(PI*r*.9);
   const lift=fold*r*(rib-.5)*2;
   return [p[0]+(q[0]-p[0])*k+sag[0]*s,p[1]+(q[1]-p[1])*k+sag[1]*s,p[2]+(q[2]-p[2])*k+sag[2]*s+lift]
  },(a,r)=>color(a,r,pow(.5+.5*cos(TAU*a*rays),3)),{both:true})
 }
 // The trunk: height above and below the middle line, and half the width.
 function trunk({from=.6,to=-.64,top,low,wide,mid=[0,0],color,rings=34,around=26,blunt=.13}){
  const nu=tiny?12:small?16:rings,nv=tiny?9:small?12:around;
  // The nose is a dome, not a cone.
  const girth=(list,u)=>max(.004,u<blunt?flow(list,blunt)*sqrt(max(.01,1-(1-u/blunt)**2)):flow(list,u));
  const shape=x=>{const u=(from-x)/(from-to);return {u,m:flow(mid,u),t:girth(top,u),b:girth(low,u),w:girth(wide,u)}};
  surface(nu,nv,(u,v)=>{
   const x=from+(to-from)*u,{m,t,b,w}=shape(x),a=TAU*v,y=cos(a),z=sin(a);
   return [x,m+(y>0?t:b)*y,w*z]
  },(u,v)=>{const a=TAU*v;return color(u,cos(a),sin(a),a)},{round:true,flip:true,part:0});
  // Half the width of the skin at a height, to seat eyes and scales on it.
  return {shape,skin(x,y){const {m,t,b,w}=shape(x),k=(y-m)/(y>m?t:b);return w*sqrt(max(.02,1-k*k))},
   back(x){const s=shape(x);return s.m+s.t},belly(x){const s=shape(x);return s.m-s.b}}
 }
 return {surface,orb,tube,silk,trunk,build(){
  const g=new T.BufferGeometry();
  for(const [name,list] of [['position',P],['normal',N],['color',C]])g.setAttribute(name,new T.Float32BufferAttribute(list,3));
  g.setAttribute('part',new T.Float32BufferAttribute(K,1));g.setIndex(I);return g
 }}
}

export function prismShape({id,form=0},small,stain){
 const k=clay(small),wings=sides.map(()=>clay(small)),grow=1+.05*form;
 const {orb,tube,silk}=k,rich=form>=2;
 const eye=(body,x,y,r,iris,rim=cream)=>{
  for(const s of sides){
   const z=s*body.skin(x,y)*.93;
   orb(x,y,z,r*1.16,r*1.2,r*.55,rim,16);orb(x+r*.12,y,z+s*r*.24,r*.95,r*1.02,r*.45,iris,14);
   orb(x+r*.2,y,z+s*r*.42,r*.62,r*.74,r*.36,ink,12);
   orb(x+r*.42,y+r*.34,z+s*r*.72,r*.25,r*.27,r*.14,shine(0xffffff,1.3),8);
   orb(x+r*.02,y-r*.36,z+s*r*.72,r*.13,r*.13,r*.09,shine(0xffffff,1.2),6)
  }
 };
 const mouth=(x,y,z,c)=>{orb(x,y,0,.026,.012,z,ink,8);orb(x-.008,y-.02,0,.034,.016,z*1.1,c,8)};
 // Real overlapping scales with a bright rim. A small fish keeps painted ones.
 const mail=(body,from,to,rows,step,size,color,rim)=>{
  if(small)return;
  for(let i=0;from-i*step>to;i++)for(let j=0;j<rows;j++){
   const x=from-i*step,{m,t,b,w}=body.shape(x),a=.42+(j+(i%2)*.5)*(2.2/rows),y=cos(a),r=size*min(1,(t+b)*2.6);
   for(const s of sides){
    const at=[x,m+(y>0?t:b)*y,s*w*sin(a)];
    orb(at[0],at[1],at[2],r*1.08,r*.96,r*.34,rim,7);orb(at[0]+r*.2,at[1],at[2]*1.012,r*.9,r*.8,r*.34,color(i,j,y),7)
   }
  }
 };
 const horns=(x,y,z,size,colors)=>{
  for(const s of sides){
   tube([[x,y,s*z],[x-.08*size,y+.16*size,s*(z+.05)],[x-.2*size,y+.25*size,s*(z+.08)],[x-.27*size,y+.42*size,s*(z+.07)]],[.034,.029,.02,.004],colors);
   tube([[x-.11*size,y+.18*size,s*(z+.055)],[x-.07*size,y+.3*size,s*(z+.12)],[x-.1*size,y+.39*size,s*(z+.13)]],[.02,.014,.003],colors,{seg:7,steps:8});
   tube([[x-.19*size,y+.24*size,s*(z+.08)],[x-.32*size,y+.26*size,s*(z+.12)]],[.016,.003],colors,{seg:6,steps:5})
  }
 };
 const strand=(points,r,c)=>tube(points,[r,r*.9,r*.6,r*.2],c,{seg:6});

 if(id===13){
  // Dragon of the rainbow: a long ribbon of a body with a mane and one fin
  // that runs unbroken from the neck to the end of the tail.
  const hue=ramp(0xff4f6f,0xff9a3d,0xffd84a,0x3fd59b,0x37b6ff,0x7a6bff,0xd46bff);
  const body=k.trunk({to:-1.34,rings:56,around:22,top:[.02,.1,.16,.15,.15,.14,.13,.11,.09,.06,.012],low:[.05,.1,.13,.14,.14,.13,.12,.1,.08,.05,.012],wide:[.03,.1,.13,.12,.12,.11,.1,.085,.065,.04,.008],
   mid:[-.04,.02,.05,-.01,-.09,-.08,.02,.1,.1,.04,.02],color:(u,y,z,a)=>{
    const c=hue(u*.96),scale=cos(78*u+round(4*y)*PI)*cos(5*a);
    if(y<-.3)c.lerp(tone(0xfff0c4),.75);else if(scale>.35)c.lerp(tone(0xffffff),.42);
    if(y>.86)c.lerp(tone(0xffffff),.3);
    return stain(c,u,y)
   }});
  const crest=(a,r,ray)=>mix(hue(.06+a*.9),0xffffff,.5*r*r+.4*ray*r);
  silk([.3,.1,-.1,-.3,-.5,-.7,-.9,-1.1,-1.3].map(x=>[x,body.back(x)-.02,0]),[.3,.1,-.1,-.3,-.5,-.7,-.9,-1.1,-1.3].map((x,j)=>[x-.13-.02*j,body.back(x)+(.24-.006*j)*grow,.02*sin(j*2)]),{rays:16,color:crest,notch:.3,fold:.024});
  silk([-.3,-.5,-.7,-.9,-1.1,-1.3].map(x=>[x,body.belly(x)+.02,0]),[-.3,-.5,-.7,-.9,-1.1,-1.3].map((x,j)=>[x-.16-.03*j,body.belly(x)-.17*grow,.02*sin(j*2)]),{rays:11,color:(a,r,ray)=>crest(.35+.65*a,r,ray),notch:.3,fold:.024});
  // The mane blows back from the crown in long locks.
  for(let j=0;j<7;j++){
   const s=j%2?1:-1,q=j/6,x=.36-.05*j;
   tube([[x,.17,s*.04],[x-.12,.3+.01*j,s*(.09+.01*j)],[x-.27,.36+.01*j,s*(.13+.01*j)],[x-.42-.02*j,.33+.04*sin(j*2),s*.15]],[.026,.034,.022,.002],[0xffd257,hue(q*.9),0xfff7e0],{flat:.6})
  }
  horns(.3,.12,.05,.62,[0xd98a1c,gold,cream]);
  for(const s of sides){
   strand([[.56,-.02,s*.05],[.72,.06,s*.16],[.7,.22,s*.26],[.5,.3,s*.33]],.014,[gold,cream]);
   strand([[.54,-.05,s*.05],[.62,-.2,s*.12],[.46,-.34,s*.18],[.24,-.36,s*.2]],.012,[gold,cream]);
   orb(.58,.025,s*.035,.018,.014,.012,0xc93a55,7)
  }
  eye(body,.4,.055,.062,0xff9d2e);mouth(.585,-.055,.052,0xffb48f);
  wings.forEach((w,i)=>w.silk([[.04,.03,0],[-.05,-.03,0]],[[-.18,.2*grow,sides[i]*.36],[-.42,.0,sides[i]*.44],[-.42,-.24,sides[i]*.3]],{rays:7,color:(a,r,ray)=>mix(hue(.62+.3*a),0xfff2ff,r*.65+.3*ray),notch:.28}))
 }

 if(id===14){
  // Galaxy phoenix: a night sky with wings. The light is in its stars.
  const night=tone(0x1c1650),nebula=ramp(0x2a1f7a,0x7a2fb8,0xff4fa8,0x4fd2ff,0x2a1f7a);
  const body=k.trunk({top:[.02,.15,.22,.24,.2,.15,.1,.06],low:[.05,.13,.19,.2,.17,.12,.08,.05],wide:[.03,.13,.18,.18,.14,.1,.06,.03],color:(u,y,z,a)=>{
   const cloud=.5+.5*sin(9*u+3*y+1.6*sin(5*u-2*a)),c=mix(night,nebula(u),pow(cloud,2)*.9);
   if(y<-.45)c.lerp(tone(0x8d6bff),.45);
   return stain(c,u,y)
  }});
  const stars=(place,n,list=[0xffffff,0xaee9ff,0xffd0f2,0xffe9a8])=>{for(let j=0;j<n;j++){const p=place((j*.618)%1,(j*.382+.13)%1);if(p)place.to.orb(...p,.009+.012*((j*.27)%1),undefined,undefined,shine(list[j%4],1.5),6)}};
  const flank=(a,b)=>{const x=.4-.86*a,y=-.1+.28*b,{t}=body.shape(x);return y>t*.9?null:[x,y,(a*7%1>.5?1:-1)*body.skin(x,y)*1.01]};
  flank.to=k;stars(flank,small?14:46);
  // Three trains with a glowing heart, longer ones with age.
  for(let j=-1;j<=1;j++){
   const l=(1.18-.16*abs(j))*grow,up=.36*j;
   const line=[[-.58,.02*j,0],[-.58-l*.35,up*.5,.03*j],[-.58-l*.72,up*1.25,.02],[-.58-l,up*1.5+.05,0]];
   tube(line,[.05,.1,.12,.02],[0x2a1f7a,0x7a2fb8,0xff6bc1,0xffd9f4],{flat:.28,steps:16});
   const [x,y,z]=flow(line,.8);
   orb(x,y,z,.12,.115,.062,gold,16);orb(x,y,z,.095,.09,.08,0x231a63,14);orb(x-.01,y,z,.055,.055,.095,shine(0x6ff0ff,1.35),12);orb(x+.012,y+.018,z,.02,.02,.1,shine(0xffffff,1.4),8);
   for(let q=0;q<4;q++)for(const s of sides)tube([[...flow(line,.3+.13*q)],[flow(line,.3+.13*q)[0]-.12,flow(line,.3+.13*q)[1]+s*.13,0]],[.02,.002],[0xb06bff,0xffc9ef],{seg:5,steps:4,flat:.5})
  }
  silk([[.22,.2,0],[-.05,.22,0],[-.35,.13,0]],[[.08,.56*grow,0],[-.34,.62*grow,0],[-.72,.3,0]],{rays:7,color:(a,r,ray)=>mix(mix(0x2a1f7a,0xd04fd6,r),0x8ff0ff,.8*ray*r+.4*pow(r,4)),notch:.34});
  for(let j=-1;j<=1;j++){tube([[.3+.03*j,.16,0],[.27+.07*j,.32,.03*j],[.2+.13*j,.44*grow,.05*j]],[.011,.008,.005],0xffd98a,{seg:6});orb(.2+.13*j,.47*grow,.05*j,.03,.045,.026,shine([0xff7fd0,0x7fe9ff,0xffe07a][j+1],1.25),9)}
  eye(body,.36,.05,.074,0x6be6ff,0xd9c9ff);mouth(.58,-.04,.05,0xb788ff);
  wings.forEach((w,i)=>{
   const s=sides[i],tip=[[-.02,.72*grow,s*.52],[-.42,.62*grow,s*.86],[-.72,.2,s*.86],[-.66,-.2,s*.56],[-.4,-.3,s*.3]];
   w.silk([[.08,.05,0],[-.02,.02,0],[-.1,-.04,0]],tip,{rays:9,out:8,fold:.05,notch:.13,color:(a,r,ray)=>{
    const c=mix(0x241a66,0x6b2fd0,r*1.6);c.lerp(tone(0xff5fb4),max(0,r-.4)*1.5);c.lerp(tone(0x9af3ff),max(0,r-.82)*4);return c.lerp(tone(0xf0d0ff),.4*ray)
   }});
   const sky=(a,b)=>{const p=flow([[.08,.05,0],[-.1,-.04,0]],a),q=flow(tip,a),r=.35+.55*b;return [0,1,2].map(n=>p[n]+(q[n]-p[n])*r)};
   sky.to=w;stars(sky,small?6:22)
  })
 }

 if(id===19){
  // Sea dragon of the stars: a tubular snout, a ringed body, golden leaves
  // and a tail that rolls up like a fern.
  const coat=ramp(0xffe08a,0xffc24a,0xff9f43,0xe96a5a);
  const body=k.trunk({from:.86,to:-.62,rings:44,around:16,blunt:0,top:[.018,.03,.032,.12,.15,.13,.16,.15,.12,.09,.07],low:[.02,.03,.034,.09,.1,.11,.15,.15,.12,.09,.07],wide:[.02,.027,.03,.1,.09,.1,.13,.12,.1,.075,.055],mid:[-.09,-.08,-.06,.03,.04,.0,-.04,-.04,-.02,.0,.02],color:(u,y)=>{
   const c=coat(u),ring=pow(.5+.5*cos(TAU*11*u),4);
   if(u>.42)c.lerp(tone(0xfff6cf),.75*ring);if(y<-.4)c.lerp(tone(cream),.55);
   if(u<.24)c.lerp(tone(0x2aa6a0),.5);return stain(c,u,y)
  }});
  // The rolled tail.
  const roll=[];for(let j=0;j<=13;j++){const a=-PI/2-j*.62,r=.3*pow(.86,j);roll.push([-.6-.05-(j<1?0:.02)+r*cos(a)-0,.32+r*sin(a),0])}
  tube([[-.5,0,0],...roll],[.075,.07,.062,.055,.05,.044,.036,.03,.022,.012],[0xe96a5a,0xffb04a,0xffe9a0],{steps:44,seg:9});
  const leaf=(x,y,a,l,z=0)=>{
   const q=[cos(a),sin(a)],n=[-q[1],q[0]],at=(d,w)=>[x+q[0]*d+n[0]*w,y+q[1]*d+n[1]*w,z*(1+d*2)];
   tube([[x,y,z*.6],at(l*.3,.01)],[.016,.01],0xd98a1c,{seg:5,steps:4});
   silk([at(l*.26,0),at(l*.6,0),at(l*.98,0)],[at(l*.36,l*.24),at(l*.75,l*.26),at(l*1.22,l*.05)],{rays:3,fold:.014,notch:.24,out:4,color:(p,r,ray)=>mix(0x18a79a,0xc6fff0,r*.8+.3*ray)});
   silk([at(l*.26,0),at(l*.6,0),at(l*.98,0)],[at(l*.36,-l*.24),at(l*.75,-l*.26),at(l*1.22,-l*.05)],{rays:3,fold:.014,notch:.24,out:4,color:(p,r,ray)=>mix(0x138a86,0x8ff0dc,r*.8+.3*ray)})
  };
  const n=5+min(2,form);
  for(let j=0;j<n;j++){const x=.3-j*.15,s=j%2?1:-1;leaf(x,body.back(x)-.02,1.95+.1*j,(.42-.02*j)*grow,s*.05);if(j>1)leaf(x+.05,body.belly(x)+.02,-1.95-.08*j,.32*grow,-s*.05)}
  leaf(.42,body.back(.42)-.01,1.5,.34*grow);
  // Star plates on the flank, each with five points.
  for(const s of sides)for(let j=0;j<6;j++){
   const x=.24-j*.135,y=-.03,z=s*body.skin(x,y)*1.03,r=.052-.003*j;
   for(let q=0;q<5;q++){const a=q*TAU/5+PI/2;orb(x+cos(a)*r*.55,y+sin(a)*r*.55,z,r*.62,r*.24,r*.3,shine(0xfff3b0,1.2),6,a)}
   orb(x,y,z+s*.012,r*.34,r*.34,r*.3,0x18a79a,7)
  }
  eye(body,.42,.07,.058,0x1fb7a8);orb(.868,-.09,0,.02,.028,.028,0x2a8f8c,8);
  for(const s of sides)tube([[.36,.13,s*.05],[.33,.24,s*.08],[.24,.33,s*.1]],[.02,.014,.003],[gold,cream],{seg:6,steps:7});
  wings.forEach((w,i)=>w.silk([[.03,.04,0],[-.03,-.04,0]],[[-.1,.24*grow,sides[i]*.24],[-.32,.06,sides[i]*.32],[-.24,-.2,sides[i]*.2]],{rays:6,color:(a,r,ray)=>mix(0x26c2ae,0xf4fff4,r*.8+.3*ray),notch:.2}))
 }

 if(id===26){
  // The round one: a pearl-scaled goldfish painted in five wide waves.
  const bands=[0xff6f8e,0xffb43f,0x46cf8f,0x4fa9ff,0xa67bff].map(tone);
  const body=k.trunk({from:.56,top:[.02,.27,.4,.44,.4,.27,.13,.07],low:[.04,.27,.4,.44,.4,.27,.12,.06],wide:[.03,.24,.34,.37,.33,.22,.1,.05],color:(u,y,z,a)=>{
   const q=u*5.1+.35*sin(3.2*y+1),i=min(4,floor(q)),edge=abs(q-round(q));
   const c=bands[max(0,i)].clone();if(edge<.13&&q>.4&&q<4.7)c.copy(tone(0xfffaf0));
   if(y<-.5)c.lerp(tone(cream),.6);return stain(c,u,y)
  }});
  // Rows of round pearls stand out of the skin.
  if(!small)for(let i=0;i<7;i++)for(let j=0;j<8;j++)for(const s of sides){
   const x=.17-i*.095,a=.5+(j+(i%2)*.5)*.3,{m,t,b,w}=body.shape(x),y=cos(a);
   orb(x,m+(y>0?t:b)*y,s*w*sin(a),.02,.02,.012,0xfffdf2,6)
  }
  silk([[.2,.4,0],[-.08,.43,0],[-.36,.26,0]],[[.06,.78*grow,0],[-.36,.78*grow,0],[-.66,.42,0]],{rays:7,color:(a,r,ray)=>mix(bands[min(4,floor(a*5))],0xffffff,.62*r+.25*ray),notch:.2});
  for(const s of sides){
   silk([[-.55,.06,0],[-.58,0,s*.02],[-.55,-.06,0]],[[-.86,.58*grow,s*.12],[-1.16,.16,s*.36],[-.98,-.42*grow,s*.26]],{rays:8,out:7,color:(a,r,ray)=>mix(bands[min(4,floor(a*5))],0xffffff,.66*r+.25*ray),notch:.2,fold:.04});
   silk([[-.12,-.42,s*.08],[-.3,-.34,s*.06]],[[-.22,-.68,s*.16],[-.56,-.6,s*.14]],{rays:4,color:(a,r,ray)=>mix(0xff9f5f,0xfff6e6,r*.8+.2*ray),out:4});
   orb(.36,-.05,s*body.skin(.36,-.05)*.96,.05,.034,.02,0xff9aa6,9)
  }
  eye(body,.33,.1,.1,0x7a55e0);mouth(.55,-.05,.06,0xffb9a8);
  wings.forEach((w,i)=>w.silk([[.04,.05,0],[-.03,-.05,0]],[[-.14,.16,sides[i]*.22],[-.32,-.04,sides[i]*.27],[-.2,-.24,sides[i]*.18]],{rays:6,color:(a,r,ray)=>mix(0xffc84f,0xffffff,r*.7+.3*ray)}));
  if(form)for(let j=-1;j<=1;j++)orb(.16+.09*j,.44-.03*abs(j),0,.036,.036,.036,bands[(j+5)%5],9)
 }

 if(id===30){
  // King betta: a slim body lost in one huge cape of ruby silk.
  const cape=(a,r,ray)=>{const c=mix(0x4a1a8c,0xd0123f,r*2.1);c.lerp(tone(0xff4f86),max(0,r-.45)*1.5);c.lerp(tone(0xffd98a),max(0,r-.86)*7);return c.lerp(tone(0x2b0418),.62*ray*(1-r*.75))};
  const body=k.trunk({top:[.02,.12,.18,.2,.19,.17,.14,.1],low:[.04,.12,.17,.19,.18,.16,.13,.1],wide:[.03,.12,.16,.16,.14,.11,.08,.04],color:(u,y,z,a)=>{
   const c=mix(0x3a0a3f,0xb3123f,u*1.3),scale=cos(52*u+round(3.6*y)*PI)*cos(5*a);
   if(u>.24&&scale>.2)c.lerp(tone(0x55c8ff),.72);if(u<.24)c.lerp(tone(0x7a1240),.6);
   return stain(c,u,y)
  }});
  const fan=[];for(let j=0;j<=8;j++){const a=1.42-j*.355,l=(1.06-.03*abs(j-4))*grow;fan.push([-.56-cos(a)*l,sin(a)*l,.05*sin(j*2.1)])}
  silk([[-.5,.1,0],[-.6,.05,0],[-.62,0,0],[-.6,-.05,0],[-.5,-.1,0]],fan,{rays:17,out:9,color:cape,fold:.06,notch:.07});
  silk([[.2,.17,0],[-.1,.18,0],[-.4,.13,-.01],[-.52,.08,-.03]],[[.2,.66*grow,0],[-.2,.95*grow,0],[-.56,1.03*grow,-.03],[-.8,1.0*grow,-.07]],{rays:9,color:cape,fold:.045,notch:.09,out:7});
  silk([[.16,-.16,0],[-.12,-.17,0],[-.4,-.12,-.01],[-.52,-.07,-.03]],[[.04,-.7*grow,0],[-.28,-.98*grow,0],[-.58,-1.03*grow,-.03],[-.82,-.98*grow,-.07]],{rays:10,color:cape,fold:.05,notch:.09,out:7});
  for(const s of sides)silk([[.3,-.13,s*.05],[.22,-.15,s*.05]],[[.2,-.74*grow,s*.14],[.02,-.7*grow,s*.12]],{rays:2,color:cape,out:5});
  // Crown of seven treasures.
  const jewels=[0xffffff,0x33c9ff,0xff4d6d,0x46e09a,0xffd24a,0xa977ff,0xff9f45];
  for(let j=0;j<7;j++){
   const a=(j-3)*.42,x=.3+.02*cos(a),z=.105*sin(a),h=(.15-.018*abs(j-3))*grow;
   tube([[x,.13,z],[x+.01,.13+h*.5,z*1.12],[x+.015,.13+h,z*1.26]],[.024,.018,.004],[0xd9891c,gold,cream],{seg:6,steps:6});
   orb(x+.015,.145+h,z*1.26,.021,.024,.021,shine(jewels[j],1.15),8);orb(x+.035,.15,z*1.06,.018,.018,.018,jewels[(j+3)%7],7)
  }
  const beads=small?7:14;
  for(const s of sides)for(let j=0;j<beads;j++){const q=j/(beads-1),x=.2-.62*q,y=.05*sin(q*7);orb(x,y,s*body.skin(x,y)*1.01,.019-.006*q,undefined,.014,j%2?gold:jewels[(j/2|0)%7],7)}
  eye(body,.38,.04,.064,0xffc93f,0xffe9b8);mouth(.58,-.03,.045,0xc22950);
  wings.forEach((w,i)=>w.silk([[.03,.04,0],[-.03,-.04,0]],[[-.2,.22,sides[i]*.3],[-.44,.0,sides[i]*.36],[-.3,-.26,sides[i]*.26]],{rays:7,color:(a,r,ray)=>mix(0xff5b86,0xffe3b0,r*.9+.2*ray),notch:.2}))
 }

 if(id===31){
  // Peacock ray: seen from above, two glass wings full of eyes and a train.
  const glass=ramp(0x0b4f6b,0x0f8f8b,0x1fc98f,0x6be3a0);
  const spot=(c,x,y,z,r)=>{c.orb(x,y,z,r*1.5,r*.22,r*1.15,0xe0b23c,14);c.orb(x-.12*r,y+.006,z,r*1.12,r*.24,r*.9,0x16b7c4,13);c.orb(x-.24*r,y+.012,z,r*.72,r*.24,r*.6,0x1d2f9c,11);c.orb(x-.05*r,y+.022,z,r*.26,r*.2,r*.22,shine(0x9ff7ff,1.4),7)};
  k.trunk({from:.56,top:[.02,.08,.12,.14,.13,.1,.07,.04],low:[.02,.06,.08,.09,.08,.07,.05,.03],wide:[.06,.17,.21,.21,.19,.15,.1,.04],color:(u,y,z)=>{
   const c=mix(0x0a4a72,0x18b39a,u*1.1);if(abs(z)<.3&&y>0)c.lerp(tone(0xffd86a),.65*(.5+.5*cos(60*u)));if(y<-.2)c.lerp(tone(0xe8fff4),.8);return stain(c,u,y)
  }});
  const n=3+min(2,form>>1);
  for(let j=-n;j<=n;j++){
   const a=j*.2,l=(1.3-.07*abs(j))*grow,at=q=>[-.5-cos(a)*l*q,.03+.12*sin(PI*q),sin(a)*l*q*1.1+.0];
   tube([at(0),at(.35),at(.7),at(1)],[.022,.034,.05,.012],[0x0b4f6b,0x17a58d,0x8df0b8],{flat:1,seg:6,steps:10});
   const [x,y,z]=at(.93);spot(k,x,y+.03,z,.088);
   if(!small)for(let q=0;q<5;q++)for(const s of sides){const p=at(.35+q*.11);tube([p,[p[0]-.1,p[1],p[2]+s*.075]],[.014,.002],[0x1fc98f,0xd8ffe0],{seg:4,steps:3})}
  }
  for(let j=-2;j<=2;j++){const z=.05*j;tube([[.3,.12,z],[.26,.26,z*1.7],[.18,.36*grow,z*2.6]],[.008,.006,.004],gold,{seg:5,steps:6});orb(.18,.38*grow,z*2.6,.026,.03,.026,shine(j%2?0x4fd8ff:0x5ff0b0,1.2),8)}
  for(const s of sides){
   orb(.4,.09,s*.15,.062,.056,.05,0x0f8f8b,12);orb(.425,.1,s*.175,.046,.046,.036,cream,12);orb(.44,.105,s*.19,.03,.034,.028,ink,10);orb(.455,.125,s*.205,.011,.011,.01,shine(0xffffff,1.3),6);
   tube([[.52,-.0,s*.1],[.66,-.01,s*.14],[.72,-.04,s*.09]],[.036,.03,.008],[0x18b39a,0xbdfbe0],{seg:7,steps:7})
  }
  tube([[.555,.0,-.05],[.572,-.012,0],[.555,0,.05]],[.006,.009,.006],ink,{seg:5,steps:6});
  wings.forEach((w,i)=>{
   const s=sides[i],root=[[.4,.02,0],[.1,.04,0],[-.2,.03,0],[-.48,.01,0]],tip=[[.34,.0,s*.5],[.04,.02,s*1.06*grow],[-.4,.03,s*.98*grow],[-.66,.02,s*.34]];
   // The fold goes up here, because this fin lies flat.
   w.surface(small?16:36,small?5:9,(a,r)=>{
    const p=flow(root,a),q=flow(tip,a),rib=.5+.5*cos(TAU*a*12),e=r*(1-.13*(1-rib)*r);
    return [p[0]+(q[0]-p[0])*e,p[1]+(q[1]-p[1])*e+.05*sin(PI*r)+.016*r*rib,p[2]+(q[2]-p[2])*e]
   },(a,r)=>{const c=glass(r);c.lerp(tone(0x0a3d63),.5*pow(.5-.5*cos(TAU*a*12),2)*r);if(r>.9)c.lerp(tone(0xffe08a),.8);return c},{both:true});
   for(const [a,r,z] of [[.36,.74,.09],[.62,.76,.095],[.5,.42,.07],[.2,.62,.06],[.8,.56,.062]]){
    const p=flow(root,a),q=flow(tip,a);spot(w,p[0]+(q[0]-p[0])*r,p[1]+(q[1]-p[1])*r+.075,p[2]+(q[2]-p[2])*r,z)
   }
  })
 }

 if(id===32){
  // Butterfly fairy: the wings are the fins and beat like a butterfly.
  const body=k.trunk({top:[.02,.12,.17,.17,.14,.1,.07,.045],low:[.04,.11,.15,.16,.14,.1,.07,.045],wide:[.03,.11,.14,.14,.11,.08,.055,.03],color:(u,y)=>{
   const c=mix(0xfff0f7,0xff9ccf,u*1.2);if(sin(26*u)>.35&&u>.3)c.lerp(tone(0xb57bff),.55);if(y<-.35)c.lerp(tone(0xffffff),.7);return stain(c,u,y)
  }});
  const wing=(a,r,ray)=>{const c=mix(0xfff6cf,0xffa9d2,r*1.5);c.lerp(tone(0xc07bff),max(0,r-.45)*1.7);if(r>.82)c.lerp(tone(0x55309f),.85);return c.lerp(tone(0x5a2f9f),.42*ray*(r>.12?1:0))};
  for(const s of sides)silk([[-.56,.03*s,0],[-.6,0,0]],[[-.96,s*.62*grow,0],[-1.42*grow,s*.52,0],[-.9,s*.08,0]],{rays:6,color:wing,out:7,notch:.12,sag:[0,s*.05,0]});
  silk([[.14,.15,0],[-.3,.12,0]],[[.0,.3,0],[-.5,.26,0]],{rays:6,color:(a,r,ray)=>mix(0xff9ccf,0xffffff,r*.8),out:4,notch:.3});
  for(const s of sides){
   tube([[.4,.12,s*.04],[.54,.3,s*.1],[.56,.46,s*.16],[.46,.52,s*.19],[.43,.45,s*.18]],[.011,.009,.008,.008,.006],[0x7a44c9,0xff9ccf],{seg:6});orb(.43,.45,s*.18,.024,.024,.024,shine(0xffe58f,1.2),8);
   orb(.32,-.045,s*body.skin(.32,-.045)*.97,.036,.022,.014,0xff7fae,8)
  }
  eye(body,.36,.045,.075,0x9a5cf0);mouth(.575,-.03,.04,0xffa6c8);
  wings.forEach((w,i)=>{
   const s=sides[i];
   const pair=[[[[.12,.05,0],[-.02,.05,0]],[[.3,.72,s*.3],[.06,1.02*grow,s*.56],[-.42,.94*grow,s*.66],[-.56,.4,s*.5]],9],[[[-.0,.02,0],[-.16,.0,0]],[[-.52,.34,s*.5],[-.72,-.04,s*.62],[-.6,-.46*grow,s*.52],[-.28,-.42,s*.3]],7]];
   for(const [root,tip,rays] of pair){
    w.silk(root,tip,{rays,color:wing,out:9,notch:.1,fold:.02});
    // White pearls follow the dark border.
    const n=small?rays:rays*2;
    for(let j=0;j<n;j++){const a=(j+.5)/n,p=flow(root,a),q=flow(tip,a),r=.86;w.orb(...[0,1,2].map(c=>p[c]+(q[c]-p[c])*r),j%2?.019:.028,undefined,j%2?.019:.028,shine(j%2?0xffd6f1:0xffffff,1.2),7)}
   }
  })
 }

 if(id===33){
  // Whale with a garden and a little palace on its back.
  const dawn=ramp(0xffa8c9,0xffd59a,0xa9f0cf,0x9fd4ff,0xc9b2ff);
  const body=k.trunk({from:.66,rings:38,around:30,top:[.05,.24,.33,.36,.33,.25,.15,.08,.05],low:[.09,.27,.36,.37,.31,.21,.12,.07,.045],wide:[.08,.27,.35,.37,.33,.24,.14,.07,.03],color:(u,y,z,a)=>{
   const c=mix(0x1d57c4,0x3f8df0,.5+.5*y),line=-.16+.1*sin(7*u);
   if(y<line){c.copy(dawn((u*1.5+.1*y)%1));c.lerp(tone(0xffffff),.45);if(u<.56&&cos(a*26)>.45)c.lerp(tone(0x5d86d8),.6)}
   else if(cos(41*u)*sin(9*a)>.7)c.lerp(tone(0xc9ecff),.8);
   return stain(c,u,y)
  }});
  const blue=(a,r,ray)=>mix(0x1d57c4,0x8fd0ff,r*.9+.2*ray);
  for(const s of sides)k.surface(small?6:12,small?4:7,(a,r)=>{
   const p=flow([[-.5,.02,0],[-.66,.02,0]],a),q=flow([[-.76,.1,s*.56],[-1.02,.12,s*.6*grow],[-.86,.05,s*.12]],a);
   return [p[0]+(q[0]-p[0])*r,p[1]+(q[1]-p[1])*r+.03*sin(PI*r)*(1-a),p[2]+(q[2]-p[2])*r]
  },(a,r)=>blue(a,r,0),{both:true});
  // The garden: grass, corals, a pearl in its shell and a two-storey tower.
  const ground=(x,z)=>{const {m,t,w}=body.shape(x);return m+t*sqrt(max(.05,1-(z/w)**2))};
  for(let j=0;j<(small?5:11);j++){const x=.2-.055*j,z=.13*sin(j*2.4);orb(x,ground(x,z)-.01,z,.09,.035,.08,j%2?0x4fd08a:0x8be39a,9)}
  const px=-.02,py=ground(px,0)-.0;
  orb(px,py+.02,0,.16,.03,.15,0xffe7b8,12);
  const storey=(y,w,h)=>{
   for(const [x,z] of [[-1,-1],[-1,1],[1,-1],[1,1]])tube([[px+x*w*.72,y,z*w*.72],[px+x*w*.72,y+h,z*w*.72]],[.013,.012],0xd23b4e,{seg:6,steps:2});
   orb(px,y+h*.5,0,w*.62,h*.6,w*.62,shine(0xffefae,1.15),8);
   k.surface(small?3:5,4,(u,v)=>{const r=w*(1.42*pow(1-u,1.7)+.1),a=TAU*v+PI/4,lift=.05*pow(1-u,6);return [px+r*1.25*cos(a),y+h+u*h*.7+lift,r*1.25*sin(a)]},u=>mix(0x15a392,0x7ff0d2,u*.9),{round:true,flip:true})
  };
  storey(py+.03,.11,.12);storey(py+.2,.075,.095);
  tube([[px,py+.35,0],[px,py+.46*1,0]],[.014,.003],[gold,cream],{seg:6,steps:3});orb(px,py+.38,0,.022,undefined,undefined,shine(0xffd95e,1.2),8);
  for(const [x,z,h,c] of [[.24,.1,.2,0xff7d8f],[.22,-.1,.17,0xffa45e],[-.3,.08,.2,0xd77bff],[-.34,-.08,.16,0xff7d8f]])for(let j=-1;j<=1;j++){const y=ground(x,z)-.02,l=h*grow*(1-.2*abs(j));tube([[x,y,z],[x+j*.035,y+l*.6,z],[x+j*.075,y+l,z+.02*j]],[.022,.017,.008],[c,mix(c,0xffffff,.7)],{seg:6,steps:6});orb(x+j*.075,y+l,z+.02*j,.016,undefined,undefined,0xfff3e2,6)}
  if(form)for(const s of sides)for(let j=0;j<4+form;j++){const x=.34-j*.1,y=.02+.03*sin(j*2);orb(x,y,s*body.skin(x,y)*1.0,.019,.019,.012,shine(dawn(j/8),1.3),8)}
  // A small, calm fountain.
  for(const s of sides)tube([[.4,ground(.4,0)-.02,0],[.41,ground(.4,0)+.17,s*.03],[.46,ground(.4,0)+.24*grow,s*.1],[.5,ground(.4,0)+.14,s*.15]],[.014,.02,.022,.004],[0x9fe4ff,0xffffff],{seg:6,steps:10});
  for(const s of sides){
   const z=s*body.skin(.42,.0)*.985;
   orb(.42,.0,z,.056,.06,.026,0x173b8c,14);orb(.43,.0,z+s*.012,.044,.05,.026,ink,12);orb(.445,.02,z+s*.034,.016,.017,.01,shine(0xffffff,1.3),7);orb(.418,-.018,z+s*.034,.008,.008,.006,0xffffff,6);
   orb(.33,-.075,s*body.skin(.33,-.075)*.99,.046,.024,.014,0xff9fb4,9);
   tube([[.66,-.1,0],[.58,-.1,s*.18],[.46,-.075,s*body.skin(.46,-.075)*1.0]],[.007,.008,.005],0x173b8c,{seg:5,steps:9})
  }
  wings.forEach((w,i)=>{const s=sides[i];w.tube([[.05,.02,-s*.03],[-.04,-.04,s*.16],[-.2,-.12,s*.34],[-.4,-.17,s*.46*grow]],[.07,.1,.085,.012],[0x1d57c4,0x4f9df5,0xc6ecff],{flat:.55,seg:9})})
 }

 if(id===34){
  // The carp that leapt the gate: scarlet and white mail, a fin of flames,
  // antlers of gold and the pearl it won.
  const flame=(a,r,ray)=>{const c=mix(0xc3161f,0xff5a2a,r*1.6);c.lerp(tone(0xffc13d),max(0,r-.4)*1.7);c.lerp(tone(0xfff4c4),max(0,r-.86)*5);return c.lerp(tone(0x8a0f1c),.45*ray*(1-r))};
  const patch=(x,y)=>sin(7.5*x+1.2)+.55*cos(8*y+5*x)>.12;
  const body=k.trunk({top:[.02,.15,.22,.26,.25,.2,.14,.09],low:[.05,.15,.21,.23,.21,.16,.11,.08],wide:[.05,.15,.2,.21,.19,.14,.09,.04],color:(u,y)=>{
   const x=.6-1.24*u,c=tone(y>-.35&&patch(x,.22*y)?0xe8352a:0xfff6ec).clone();if(y<-.6)c.lerp(tone(0xffe0b0),.6);return stain(c,u,y)
  }});
  mail(body,.17,-.5,7,.075,.046,(i,j,y)=>patch(.17-i*.075,.22*y)?0xf0402c:0xfffaf2,0xffc64f);
  silk([[.26,.21,0],[0,.24,0],[-.3,.19,0],[-.56,.1,0]],[[.12,.6*grow,0],[-.26,.66*grow,0],[-.66,.52*grow,0],[-.88,.24,0]],{rays:9,color:flame,notch:.48,fold:.03,out:8});
  for(const s of sides)silk([[-.54,s*.08,0],[-.62,0,0]],[[-.92,s*.82*grow,0],[-1.44*grow,s*.66,.05*s],[-1.22,s*.2,0]],{rays:7,color:flame,notch:.42,fold:.045,out:9,sag:[-.04,s*.1,0]});
  silk([[-.16,-.2,0],[-.42,-.13,0]],[[-.36,-.5,0],[-.74,-.38,0]],{rays:4,color:flame,notch:.4,out:6});
  horns(.32,.16,.06,1,[0xc97a14,gold,0xfff0bd]);
  for(const s of sides){
   strand([[.57,-.04,s*.06],[.78,.02,s*.2],[.74,.24,s*.32],[.52,.36,s*.4]],.016,[gold,cream]);
   strand([[.54,-.08,s*.06],[.62,-.26,s*.14],[.44,-.42,s*.2],[.2,-.42,s*.24]],.014,[gold,cream]);
   for(let j=0;j<4;j++)tube([[.2,.17-.09*j,s*.18],[.11,.21-.1*j,s*.25],[.01,.21-.12*j,s*.28],[-.06,.27-.13*j,s*.29]],[.022,.03,.02,.002],[0xe8352a,0xffa22e,0xfff0bd],{seg:6,steps:8,flat:.6});
   tube([[.46,.14,s*.1],[.38,.185,s*.14],[.28,.17,s*.17]],[.012,.022,.004],gold,{seg:6,steps:6})
  }
  eye(body,.38,.06,.07,0xffb01f);mouth(.585,-.06,.06,0xffd2b0);
  orb(.9,.0,0,.1,.1,.1,0xfff2f7,small?9:20);orb(.93,.045,.07,.028,.024,.014,shine(0xffffff,1.4),8);
  for(let j=0;j<5;j++){const a=j*TAU/5;tube([[.9+.09*cos(a),.09*sin(a),0],[.9+.13*cos(a+.4),.13*sin(a+.4),0],[.9+.17*cos(a+.7),.17*sin(a+.7),0]],[.018,.016,.002],[0xff7a2a,0xffd35a],{seg:5,steps:6,flat:.6})}
  wings.forEach((w,i)=>w.silk([[.05,.05,0],[-.05,-.05,0]],[[-.3,-.04*grow,sides[i]*.42],[-.46,-.24,sides[i]*.44],[-.26,-.42,sides[i]*.3]],{rays:5,color:flame,notch:.42,out:7}))
 }

 // Older forms carry a collar of small stones behind the gills.
 if(rich&&id!==31){
  const {tall,wide}=prismBuild[id],x=id===19?.28:.2;
  for(const s of sides)for(let j=0;j<4+form;j++){const a=.7+j*.32;orb(x-.02*sin(a),tall*.92*cos(a),s*wide*1.0*sin(a),.019,.019,.017,shine([0xffe27a,0xff8fb8,0x8fe6ff][j%3],1.2),7)}
 }
 return {body:k.build(),fins:wings.map(w=>w.build())}
}

// Silk ripples far from the trunk, and the skin turns pale towards its edge.
// The light stays steady: only companions on land have the running sparkle.
export const reefTime={value:0};
export function prismLook(material,bones){
 material.onBeforeCompile=shader=>{
  bones(shader);shader.uniforms.reefTime=reefTime;
  shader.vertexShader='uniform float reefTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float veil=smoothstep(.55,1.6,-position.x)+.5*smoothstep(.42,1.1,abs(position.y));
   transformed.z+=veil*.11*sin(reefTime*1.3+position.x*3.4+position.y*2.4);
   transformed.y+=veil*.04*sin(reefTime+position.x*4.2);`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float rim=1.-saturate(dot(normal,geometryViewDir));
   outgoingLight+=diffuseColor.rgb*.16+rim*rim*(diffuseColor.rgb*.3+.13);
   #include <opaque_fragment>`)
 };
 material.customProgramCacheKey=()=>'silk';
 return material
}
