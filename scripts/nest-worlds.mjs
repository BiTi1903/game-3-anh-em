// The planets around Tổ Ấm, painted point by point on a round ball: bands and storms of
// gas, seas under cloud, craters, thin air that glows along the lit edge, and rings that
// go behind the ball and throw a shadow on it.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),step=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,w=z-k,a=u*u*(3-2*u),b=v*v*(3-2*v),c=w*w*(3-2*w),at=(p,q,r)=>hash(i+p,j+q,k+r);
 const m=(q,r)=>{const p=at(0,q,r);return p+(at(1,q,r)-p)*a},n=r=>{const p=m(0,r);return p+(m(1,r)-p)*b},p=n(0);return p+(n(1)-p)*c
}
const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y,z);x=x*2.03+7;y=y*2.03+3;z=z*2.03+11;a*=.5}return s};
const rgb=h=>[h>>16,h>>8&255,h&255],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const ramp=(list,t)=>{t=clamp(t)*(list.length-1);const i=Math.min(list.length-2,Math.floor(t));return mix(list[i],list[i+1],t-i)};
// kind: gas, sea or rock. tones: its colours from dark to light, for gas from pole to pole.
export const worlds={
 gold:{kind:'gas',tones:[0x8a5a3c,0xd9a86a,0xf6dfae,0xc98d58,0xf1cf94,0xe6b87a,0xfbeac6,0xb8794c,0xe2b076,0x7a4c38],air:0xffe2b0,ring:[[1.34,.10,.35,0xcfae82],[1.52,.24,.9,0xf4deb2],[1.76,.18,.75,0xdcbb8a],[1.97,.13,.6,0xf0d9ae],[2.13,.04,.4,0xc9a67a]],tilt:-.42,seed:3},
 rose:{kind:'gas',tones:[0x4a2a63,0x8c4a86,0xd9788f,0xf6b79c,0xc7607f,0xf2a08f,0x9a4a84,0xe58a97,0x6c3a78],air:0xffb4cf,tilt:.35,seed:9,storm:[.35,-.28,.24,0xffe0cc]},
 sea:{kind:'sea',tones:[0x0f3f86,0x1f78c2,0x4fc3d9],land:[0x3f8a58,0x9fbf6c,0xc9a878],air:0x8fdcff,tilt:.4,seed:21},
 ice:{kind:'gas',tones:[0x2e5fa8,0x58a6d8,0x8fe0e6,0x6cc2e2,0xa9eef0,0x5fb0dc,0x3f78bc],air:0xa9f2ff,ring:[[1.62,.03,.55,0xbfeaff],[1.8,.05,.4,0x9fd2ff]],tilt:1.15,seed:33},
 moon:{kind:'rock',tones:[0x57507e,0x9288bd,0xd8cff4],air:0xcabfff,tilt:0,seed:47},
 ember:{kind:'rock',tones:[0x5a2430,0xb5533f,0xf2a765],air:0xffa873,tilt:.2,seed:58}
};
export function paintWorld(size,name){
 const q=worlds[name],el=document.createElement('canvas');el.width=el.height=size;const g=el.getContext('2d'),img=g.createImageData(size,size),d=img.data;
 const c=size/2,r=size*(q.ring?.212:.36),tones=q.tones.map(rgb),land=q.land?.map(rgb),air=rgb(q.air),ca=Math.cos(q.tilt),sa=Math.sin(q.tilt),L=[-.62,.58,.53],flat=.24,s0=q.seed,storm=q.storm;
 const holes=q.kind==='rock'?Array.from({length:64},(_,i)=>{const y=hash(i,1,s0)*2-1,a=hash(i,2,s0)*tau,k=Math.sqrt(1-y*y);return [k*Math.cos(a),y,k*Math.sin(a),hash(i,3,s0)**3.2*.23+.028]}):[];
 // The rings around the ball, seen at a slant. Which colour and how thick at x, y.
 const loop=(x,y)=>{if(!q.ring)return null;const u=x*ca+y*sa,v=(-x*sa+y*ca)/flat,l=Math.hypot(u,v);for(const [at,wide,k,col] of q.ring){const t=Math.abs(l-at)/wide*2;if(t<1){const fine=.72+.28*Math.sin(l*92+Math.sin(l*37)*2);return [rgb(col),k*fine*(1-step(.7,1,t)),v]}}return null};
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=(i+.5-c)/r,y=(c-j-.5)/r,l=x*x+y*y,k=(j*size+i)*4;let out=[0,0,0],a=0;
  const lay=(col,o)=>{const n=o+a*(1-o);if(n<=0)return;out=out.map((v,m)=>(col[m]*o+v*a*(1-o))/n);a=n};
  const ring=loop(x,y);
  if(l>1){const far=Math.sqrt(l)-1,side=clamp(.5+.6*(x*L[0]+y*L[1])/Math.sqrt(l));lay(air,(Math.exp(-far*7)*.46+Math.exp(-far*30)*.5)*side)}
  // Behind the ball goes the far half.
  if(ring&&(ring[2]>0||l>1)){const u=x*ca+y*sa,shut=ring[2]>0&&u>0&&Math.abs(u-.9)<.55&&y<.9?.35:1;lay(ring[0].map(v=>v*(.55+.45*shut)),ring[1])}
  if(l<1.02){
   const z=Math.sqrt(Math.max(0,1-l)),X=x*ca+y*sa,Y=-x*sa+y*ca,lit0=x*L[0]+y*L[1]+z*L[2];let col,bump=0;
   if(q.kind==='gas'){
    const w=fbm(X*2.2+s0,Y*5,z*2.2,5)-.47,w2=fbm(X*4.4+s0+w*4.6,Y*17+w*7,z*4.4,6)-.47;let lat=.5-Y*.5+w*.085+w2*.085;
    if(storm){const u=(X-storm[0])/storm[2],v=(Y-storm[1])/(storm[2]*.5),o=Math.hypot(u,v);if(o<1.9){const e=Math.exp(-o*o*1.6);lat+=v*.03*Math.exp(-(o-1)*(o-1)*4);col=mix(ramp(tones,lat),rgb(storm[3]),e*(.75+.25*Math.sin(o*11+Math.atan2(v,u)*2)))}}
    col??=ramp(tones,lat);const s=1+w2*.8;col=col.map(v=>v*s)
   }else if(q.kind==='sea'){
    const h=fbm(X*1.9+s0,Y*1.9,z*1.9+s0,5),up=step(.5,.53,h),cloud=step(.5,.72,fbm(X*2.6+h*2+5,Y*5.2+s0,z*2.6,5));
    col=mix(ramp(tones,step(.3,.5,h)),ramp(land,clamp((h-.5)*6+(noise(X*9,Y*9,z*9)-.5)*.3)),up);col=mix(col,[238,246,255],step(.80,.9,Math.abs(Y)+h*.12));col=mix(col,[255,255,255],cloud*.88);
    if(!up&&!cloud){const spec=clamp(x*-.34+y*.32+z*.885)**60;col=mix(col,[255,255,255],spec*.55)}
   }else{
    const h=fbm(X*2.4+s0,Y*2.4,z*2.4,7),e=.012,rough=(a,b,w)=>fbm(a*6+s0,b*6,w*6,5);col=ramp(tones,step(.24,.7,h));
    // Light falls over ridges and dust plains, too.
    bump+=(rough(X,Y,z)-rough(X+L[0]*e*4,Y+L[1]*e*4,z+L[2]*e*4))*2.6;
    for(const [a0,b0,c0,e] of holes){const t=Math.hypot(X-a0,Y-b0,z-c0)/e;if(t<1.9){const slope=((X-a0)*L[0]+(Y-b0)*L[1]+(z-c0)*L[2])/e/Math.max(.2,t),wall=Math.exp(-((t-.80)**2)*52),lip=Math.exp(-((t-1.10)**2)*46);bump+=slope*(lip*.85-wall*1.15);const floor=1-step(.55,.95,t);col=col.map(v=>v*(1-.20*floor)*(1+.20*lip)+10*Math.exp(-((t-1.35)**2)*6)*(.5+hash(Math.round(Math.atan2(Y-b0,X-a0)*7),3,7)))}}
   }
   // The dark side is not black: it keeps some light from the gas around.
   const sun=step(-.16,.72,lit0+bump*.42)*(1+bump*.34),limb=.62+.38*Math.sqrt(z),night=mix([12,12,38],air,.05);
   let shade=1;if(q.ring&&Y>-.02&&Math.abs(Y-.17-.1*z)<.055)shade=.62;
   col=col.map((v,m)=>v*limb*sun*shade*1.08+night[m]*(1-sun));
   const rim=(1-z)**3.2*clamp(lit0+.35);col=col.map((v,m)=>Math.min(255,v+air[m]*rim*.95));
   lay(col,1-step(.985,1.015,Math.sqrt(l)));
   if(ring&&ring[2]<=0)lay(ring[0],ring[1])
  }
  // Nothing may be cut off at the edge of the picture.
  const e=1-step(.88,.99,Math.hypot(i+.5-c,j+.5-c)/c);d[k]=out[0];d[k+1]=out[1];d[k+2]=out[2];d[k+3]=a*255*e
 }
 g.putImageData(img,0,0);return el
}
