import * as T from './three.module.min.js?v=390bff94b0d8';

// The dragon of a rank 5 island. One skin follows a curve around the palace:
// `along` runs from the head (0) to the tail (1), and `position` is the offset
// to the side, up and forward from that point of the curve. Head, legs, mane
// and crest are carved around a single `along`, so they ride the curve whole.
// `hide` tells the fragment shader what a point is made of and where it lies in
// the pattern: [stuff, across, down, sway]. Scales, belly plates, hair and eyes
// are drawn there, sharp at every size, for no extra triangles.
const tau=Math.PI*2,sides=[-1,1];
const SCALE=0,BELLY=1,BONE=2,HAIR=3,EYE=4,GUM=5,PEARL=6;
const plain=hex=>new T.Color().setHex(hex,T.LinearSRGBColorSpace);
const girth=s=>(.135+.105*Math.min(1,s*5)*(1-.16*Math.cos(s*9))-.02*Math.exp(-((s-.09)**2)*500))*(1-s**2.6)+.012;
const length=6.9;

export const dragonVertex=`
attribute vec3 color;attribute vec4 hide;attribute float along;
uniform float time;uniform vec3 heart,orbit;
varying vec3 vTint,vNormalW,vAhead;varying vec4 vHide;varying float vAlong;
vec3 way(float u){return heart+vec3(orbit.x*cos(u)*(1.+.07*sin(u*3.+1.)),orbit.y*sin(-u+.5)+.2*sin(u*4.),orbit.z*sin(u)*(1.+.07*sin(u*3.+1.)));}
void main(){
 float u=time*.42-along*${(length*.62).toFixed(2)};
 vec3 c=way(u),t=normalize(way(u+.03)-way(u-.03)),s=normalize(cross(vec3(0.,1.,0.),t)),v=cross(t,s);
 float free=smoothstep(0.,.14,along);
 c+=v*.075*sin(along*19.-time*3.)*free+s*.06*sin(along*14.-time*2.2)*free;
 vec3 p=position;
 float own=floor(hide.y);
 p+=hide.w*vec3(sin(time*2.3+hide.z*5.+own*9.),cos(time*1.9+hide.z*4.+own*7.),.3*sin(time*1.4+own*5.))*.09;
 vNormalW=normalize(s*normal.x+v*normal.y+t*normal.z);vAhead=t;
 vTint=color;vHide=hide;vAlong=along;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(c+s*p.x+v*p.y+t*p.z,1.);
}`;
export const dragonFragment=`
uniform vec3 gilt,sheen;uniform float time;
varying vec3 vTint,vNormalW,vAhead;varying vec4 vHide;varying float vAlong;
void main(){
 vec3 n=normalize(vNormalW),eye=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
 vec3 ahead=normalize(vAhead-n*dot(vAhead,n)),aside=cross(n,ahead),ink=vTint*vTint;
 float kind=floor(vHide.x+.5),gloss=.35,sharp=26.,shade=1.,glow=0.;
 if(kind<.5){
  // Rows of scales, each one lying over the row behind it.
  vec2 q=vHide.yz;float row=floor(q.y),down=q.y-row;
  float a=fract(q.x+.5*mod(row-1.,2.))-.5,b=fract(q.x+.5*mod(row,2.))-.5;
  float tip=.74*sqrt(max(0.,1.-4.*a*a)),over=step(down,tip);
  float x=mix(b,a,over),l=mix(down,1.+down,over)/1.74;
  float fine=1.-smoothstep(.3,.75,max(fwidth(q.y),fwidth(vHide.y)*.5));
  float under=mix(smoothstep(0.,.42,down-tip),1.,over),edge=over*smoothstep(.2,.02,tip-down);
  shade=mix(1.,(.62+.62*l)*(.42+.58*under),fine);
  ink=mix(ink,gilt*gilt,(.55*edge+.12*l)*fine);
  n=normalize(n+(ahead*(.55-l)*.75-aside*x*1.1)*fine);gloss=.42;sharp=34.;
 }else if(kind<1.5){
  float l=fract(vHide.z);shade=mix(1.,.6+.55*smoothstep(0.,.3,l)-.25*smoothstep(.8,1.,l),1.-smoothstep(.3,.8,fwidth(vHide.z)));
  n=normalize(n+ahead*(.5-l)*.7);gloss=.45;
 }else if(kind<2.5){shade=.8+.2*sin(vHide.z*60.);gloss=.7;sharp=50.;}
 else if(kind<3.5){
  float strand=sin(vHide.y*44.+sin(vHide.z*6.+vHide.y*20.)*1.5);
  shade=.84+.24*strand;ink=mix(ink,vec3(1.,.95,.8),.12*smoothstep(.5,1.,strand)*vHide.z);n=normalize(n+aside*strand*.35);gloss=.22;sharp=16.;
 }else if(kind<4.5){
  float r=length(vHide.yz),slit=length(vHide.yz*vec2(3.1,1.05));
  ink=mix(vec3(1.,.97,.86),mix(vec3(1.,.82,.2),vec3(.95,.2,.01),smoothstep(.25,.74,r)),1.-smoothstep(.72,.78,r));
  ink=mix(ink,vec3(.02,.0,.03),max(1.-smoothstep(.36,.44,slit),smoothstep(.66,.72,r)*(1.-smoothstep(.8,.86,r))));
  ink=mix(ink,vec3(1.6),1.-smoothstep(.13,.19,length(vHide.yz-vec2(-.2,.28))));gloss=1.;sharp=90.;glow=.45;
 }else if(kind<5.5){gloss=.5;}
 else{glow=1.;gloss=1.;sharp=70.;ink=mix(ink,sheen,.4+.4*sin(time*2.+vHide.z*7.+n.x*4.));}
 vec3 sun=normalize(vec3(.42,.78,.46)),half_=normalize(sun+eye);
 float facing=max(0.,dot(n,eye)),day=smoothstep(-.35,1.,dot(n,sun));
 vec3 light=vec3(1.2,1.1,.95)*day+mix(vec3(.3,.24,.3),vec3(.34,.46,.62),n.y*.5+.5);
 vec3 c=ink*shade*mix(light,vec3(1.25),glow);
 c+=gloss*vec3(1.,.95,.85)*pow(max(0.,dot(n,half_)),sharp)*day;
 c+=(ink+sheen*.5)*.75*pow(1.-facing,3.)*(.35+.65*day)*step(kind,3.5);
 // A band of light runs from the head to the tail.
 c+=ink*1.1*pow(max(0.,sin(vAlong*7.-time*1.6)),24.)*step(kind,1.5);
 gl_FragColor=vec4(sqrt(c/(1.+.16*c)),1.);
}`;

// `calm` keeps the same animal with about half the triangles.
export function dragonSkin([body,belly,mane,horn],calm=false){
 const pos=[],nor=[],rgb=[],along=[],hide=[],idx=[];
 const [main,pale,gold,ivory]=[body,belly,mane,horn].map(plain),white=plain(0xffffff),red=plain(0xb8233c),rose=plain(0xff7f86);
 const mix=(a,b,t)=>a.clone().lerp(b,Math.max(0,Math.min(1,t)));
 const bone=plain(0x8a5a34),deep=main.clone().multiplyScalar(.58),bright=mix(main,pale,.3),root=mix(gold,main,.5).multiplyScalar(.86),tip=mix(gold,white,.2);
 const p=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),n=new T.Vector3();
 let size=1;
 // A smooth patch. `at` fills p, `paint` returns [colour, stuff, across, down, sway].
 function patch(nu,nv,at,paint,s=0,closed=true){
  const base=along.length,w=closed?nu:nu+1;
  for(let j=0;j<=nv;j++)for(let i=0;i<w;i++){
   const u=i/nu,v=j/nv;at(u,v,p);
   const [c,...what]=paint(u,v,p);
   pos.push(p.x*size,p.y*size,p.z*size);nor.push(0,0,0);rgb.push(c.r,c.g,c.b);along.push(s);
   hide.push(what[0],what[1]??u,what[2]??v,what[3]??0)
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
   const a=base+j*w+i,b=base+j*w+(i+1)%w;
   for(const f of [[a,b,b+w],[a,b+w,a+w]]){
    p.fromArray(pos,f[0]*3);e1.fromArray(pos,f[1]*3).sub(p);e2.fromArray(pos,f[2]*3).sub(p);n.crossVectors(e1,e2);
    if(n.lengthSq()<1e-16)continue;
    idx.push(...f);for(const k of f){nor[k*3]+=n.x;nor[k*3+1]+=n.y;nor[k*3+2]+=n.z}
   }
  }
  for(let k=base*3;k<nor.length;k+=3){const l=Math.hypot(nor[k],nor[k+1],nor[k+2])||1;for(let q=0;q<3;q++)nor[k+q]/=l}
 }
 // Rings of [forward, centre up, half width, half height above, half height below].
 const loft=(rings,seg,paint,s=0,shift=0)=>patch(seg,rings.length-1,(u,v,o)=>{
  const [z,y,a,up,low]=rings[Math.round(v*(rings.length-1))],q=u*tau,c=Math.cos(q);
  o.set(shift-a*Math.sin(q),y+(c>0?up:low)*c,z)
 },paint,s);
 // A bent rope. The radius is a number or [wide, flat] for a lock of hair.
 const line=(points,seg,steps,radius,paint,s=0)=>{
  const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),here=new T.Vector3(),dir=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3();
  let last=-1;
  patch(seg,steps,(u,v,o)=>{
   if(v!==last){last=v;curve.getPoint(v,here);curve.getTangent(v,dir);across.set(dir.z,0,-dir.x);if(across.lengthSq()<.002)across.set(1,0,0);across.normalize();up.crossVectors(across,dir).normalize()}
   const r=radius(v),[a,b]=r.length?r:[r,r];
   o.copy(here).addScaledVector(across,-a*Math.sin(u*tau)).addScaledVector(up,b*Math.cos(u*tau))
  },paint,s)
 };
 const lock=(points,wide,seed,s=0,sway=.6,from=root,to=tip)=>line(points,calm?4:5,calm?3:5,v=>{const w=wide*(Math.sin(Math.PI*Math.min(1,.2+v*.82))**.8+.02);return [w,w*.5]},(u,v)=>[mix(from,to,v*1.15),HAIR,u+seed,v,sway*v*v],s);
 const ball=(x,y,z,r,paint,s=0,seg=calm?8:11)=>patch(seg,seg>>1,(u,v,o)=>{const q=Math.sin(v*Math.PI);o.set(x+r*q*Math.sin(u*tau),y-r*Math.cos(v*Math.PI),z+r*q*Math.cos(u*tau))},paint,s);
 const claw=(points,r,s=0)=>line(points,5,calm?2:3,v=>r*(1-v*.96),(u,v)=>[mix(mix(bone,ivory,.5),white,v*1.2),BONE,u,v*.2],s);

 // The body: scales above, plates below, both spaced by the length of the curve.
 {
  const N=calm?64:108,seg=calm?10:18,base=along.length;
  for(let i=0;i<=N;i++)for(let k=0;k<=seg;k++){
   const s=i/N,q=k/seg*tau+Math.PI,c=Math.cos(q),r=girth(s),under=c<-.62;
   const tone=under?mix(ivory,pale,.6):c>.55?mix(main,deep,(c-.55)*1.9):mix(main,bright,-c*1.2+.1);
   pos.push(r*Math.sin(q),r*c*(c<0?.94:1.05),0);nor.push(Math.sin(q),c,0);rgb.push(tone.r,tone.g,tone.b);along.push(s);
   hide.push(SCALE,k/seg*14,s*length/.115,0);
   if(i<N&&k<seg){const a=base+i*(seg+1)+k,b=a+1;idx.push(a,b,a+seg+1,b,b+seg+1,a+seg+1)}
  }
  // Plates sit just outside the scales, so their edge reads as an overlap.
  const P=calm?6:8,low=along.length;
  for(let i=0;i<=N;i++)for(let k=0;k<=P;k++){
   const s=i/N,q=Math.PI+(k/P-.5)*1.95,r=girth(s)*1.035;
   pos.push(r*Math.sin(q),r*Math.cos(q)*.95,0);nor.push(Math.sin(q),Math.cos(q),0);
   const c=mix(pale,ivory,.5+.5*Math.cos((k/P-.5)*3));rgb.push(c.r,c.g,c.b);along.push(s);hide.push(BELLY,k/P,s*length/.15,0);
   if(i<N&&k<P){const a=low+i*(P+1)+k,b=a+1;idx.push(a,b,a+P+1,b,b+P+1,a+P+1)}
  }
 }

 // The head, a third larger than the neck asks for.
 size=1.32;
 const skull=(u,v,o)=>{const c=Math.cos(u*tau);return c<-.35&&v>.38?[mix(red,rose,.3),GUM]:[c>.6?mix(main,deep,.75):c<-.2?mix(bright,pale,.5):main,SCALE,u*12,v*9]};
 loft([[-.2,-.01,.125,.13,.13],[-.1,.03,.19,.18,.17],[.02,.07,.235,.2,.2],[.13,.1,.24,.185,.17],[.22,.095,.205,.16,.11],[.31,.07,.155,.125,.06],[.42,.055,.142,.12,.05],[.53,.06,.165,.135,.05],[.61,.055,.15,.115,.045],[.665,.045,.09,.07,.03],[.68,.04,.004,.004,.004]],calm?12:18,skull);
 loft([[-.02,-.07,.14,.05,.1],[.1,-.115,.16,.035,.085],[.24,-.17,.13,.03,.065],[.37,-.215,.112,.03,.055],[.47,-.245,.095,.03,.05],[.53,-.255,.045,.02,.03],[.545,-.255,.004,.004,.004]],calm?10:14,(u,v)=>{const c=Math.cos(u*tau);return c>.25?[mix(red,rose,.45),GUM]:[mix(pale,main,c+.75),SCALE,u*11,v*7]});
 line([[0,-.09,.08],[0,-.14,.26],[0,-.13,.42],[0,-.19,.6]],6,calm?4:6,v=>[.055*(1-v*.7),.018],(u,v)=>[mix(red,rose,.5+v*.5),GUM]);
 // Lips curl up at the cheek, with a frill of spikes behind them.
 for(const d of sides){
  line([[d*.13,.012,.6],[d*.155,.02,.46],[d*.15,.005,.3],[d*.2,-.05,.12],[d*.22,-.02,.0]],6,calm?5:8,v=>.026-.006*v,(u,v)=>[mix(gold,ivory,.35),BONE,u,v*.3]);
  // Nostrils on a raised bulb.
  ball(d*.085,.15,.575,.05,(u,v)=>[mix(main,bright,.5),SCALE,u*6,v*4],0,7);ball(d*.1,.155,.608,.026,()=>[plain(0x2a0d18),GUM],0,6);
  // Teeth: two fangs above, one below, small ones between.
  for(const [x,y,z,h,r] of [[.125,.02,.57,-.13,.022],[.135,.0,.43,-.075,.016],[.13,.0,.36,-.06,.014],[.14,-.01,.28,-.055,.014]])line([[d*x,y,z],[d*(x-.004),y+h*.6,z+.006],[d*(x-.018),y+h,z-.012]],5,2,v=>r*(1-v*.93),()=>[white,BONE,0,0]);
  for(const [x,z,h] of [[.075,.49,.11],[.1,.38,.06],[.112,.29,.055]]){const y=-.225+(.49-z)*.33;line([[d*x,y,z],[d*(x+.008),y+h,z+.008]],5,1,v=>.017*(1-v*.93),()=>[white,BONE,0,0])}
  // The eye looks ahead and to the side under a heavy, burning brow.
  {
   const axis=new T.Vector3(d*.8,.26,.55).normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),axis).normalize(),top=new T.Vector3().crossVectors(axis,right);
   patch(calm?10:14,calm?5:7,(u,v,o)=>{const a=v*1.45,r=.074;o.set(d*.172,.155,.205).addScaledVector(axis,r*Math.cos(a)).addScaledVector(right,-r*Math.sin(a)*Math.sin(u*tau)).addScaledVector(top,-r*Math.sin(a)*Math.cos(u*tau))},
    (u,v)=>{const a=Math.sin(v*1.45);return [white,EYE,-a*Math.sin(u*tau)*d,-a*Math.cos(u*tau)]})
  }
  line([[d*.1,.17,.34],[d*.19,.235,.27],[d*.262,.23,.15],[d*.3,.27,.02]],6,calm?4:6,v=>.036*Math.sin(Math.PI*(.18+.72*v))+.006,(u,v)=>[mix(deep,main,.3),SCALE,u*5,v*8]);
  for(let i=0;i<3;i++)lock([[d*(.19+.035*i),.235-.01*i,.24-.06*i],[d*(.25+.04*i),.31,.13-.07*i],[d*(.33+.05*i),.36+.03*i,-.05-.09*i]],.04,i*3+d,0,.4);
  // Antlers with two tines.
  const prong=(points,r)=>line(points,calm?5:7,calm?4:7,v=>r*(1-.86*v)*(1+.07*Math.sin(v*40)),(u,v)=>[mix(bone,ivory,.25+v*1.3),BONE,u,v]);
  prong([[d*.1,.24,.06],[d*.17,.4,-.06],[d*.235,.55,-.25],[d*.2,.71,-.42],[d*.235,.83,-.5]],.05);
  prong([[d*.17,.4,-.06],[d*.265,.5,-.03],[d*.3,.62,-.06]],.034);prong([[d*.232,.55,-.25],[d*.33,.62,-.28],[d*.375,.73,-.35]],.028);
  // Ears, whiskers and the beard.
  line([[d*.2,.13,-.04],[d*.33,.19,-.12],[d*.45,.17,-.28]],6,calm?3:5,v=>[.075*Math.sin(Math.PI*Math.min(1,.22+v*.8)),.022],(u,v)=>[mix(main,rose,Math.cos(u*tau)>0?.5:.0),SCALE,u*4,v*6]);
  line([[d*.13,.05,.6],[d*.3,-.04,.72],[d*.52,.05,.6],[d*.7,.02,.28],[d*.86,.14,-.05],[d*1.02,.06,-.36]],4,calm?9:16,v=>.018*(1-v)+.0035,(u,v)=>[mix(gold,ivory,v),HAIR,u*.1+d*2,v,1.5*v],0);
  for(let i=0;i<4;i++)lock([[d*(.03+.03*i),-.285+.028*i,.44-.1*i],[d*(.06+.04*i),-.42+.02*i,.4-.13*i],[d*(.05+.055*i),-.55+.05*i,.24-.16*i]],.032,i*5+d,0,.8)
 }
 // The mane streams back from the cheeks and the crown.
 const locks=calm?16:34;
 for(let i=0;i<locks;i++){
  const t=(i*.618)%1,q=(t-.5)*4.5,row=i%3,r=.17+.02*row,c=Math.cos(q),x=Math.sin(q),far=.3+.17*((i*7)%5)/4+.05*row,z=-.03-.08*row;
  lock([[x*r,.04+c*r,z],[x*(r+.12),.05+c*(r+.1),z-.12],[x*(r+.13),.05+c*(r+.13),z-far*.72],[x*(r+.24),.04+c*(r+.2)+.05,z-far*1.35]],.058,i,0,.7,i%4===0?mix(root,deep,.5):root,i%3?tip:gold)
 }
 size=1;
 // The crest, a flame for every few rows of scales.
 const flames=calm?26:48;
 for(let i=0;i<flames;i++){
  const s=.045+.9*i/flames,r=girth(s)*1.02,h=(.2-.1*s)*(1+.22*(i%2))*(1-s**6);
  line([[0,r*.9,.06],[0,r+h*.55,.0],[0,r+h*.8,-.1],[0,r+h*1.06,-.2]],4,calm?2:3,v=>[.013,(.075*(1-v)+.004)*(1-.45*s)],(u,v)=>[mix(root,tip,v),HAIR,u*.2+i,v,.18*v],s)
 }
 // Four legs, bent back like those of a swimmer, with spread claws.
 for(const [s,back] of [[.17,0],[.5,1]])for(const d of sides){
  const y=-.03,k=back?1.06:1,leg=[[d*.13,y,.02],[d*.27*k,y-.08,-.05],[d*.4*k,y-.2,-.2],[d*.44*k,y-.33,-.1],[d*.47*k,y-.42,.06]];
  line(leg,calm?7:10,calm?6:9,v=>.115*(1-v)**1.4+.043+.018*Math.exp(-((v-.55)**2)*60),(u,v)=>[mix(main,bright,Math.cos(u*tau)<0?.8:.0),SCALE,u*7,v*7],s);
  ball(d*.475*k,y-.435,.09,.058,(u,v)=>[main,SCALE,u*6,v*4],s,7);
  for(let i=0;i<4;i++){
   const a=i<3?(i-1)*.62+d*.15:Math.PI,x=Math.sin(a),z=Math.cos(a),bx=d*.475*k,by=y-.45,bz=.09;
   line([[bx,by,bz],[bx+x*.075,by+.02,bz+z*.09],[bx+x*.125,by-.05,bz+z*.15]],5,2,v=>.03-.008*v,(u,v)=>[main,SCALE,u*4,v*3],s);
   claw([[bx+x*.12,by-.045,bz+z*.145],[bx+x*.165,by-.085,bz+z*.195],[bx+x*.16,by-.16,bz+z*.215]],.024,s)
  }
  for(let i=0;i<(calm?2:4);i++)lock([[d*(.36+.02*i),y-.17-.03*i,-.2+.02*i],[d*(.42+.03*i),y-.1-.05*i,-.38],[d*(.52+.02*i),y-.06-.09*i,-.56-.03*i]],.045,i*4+d,s,.5)
 }
 // The tail ends in a brush of fire.
 const brush=calm?7:13;
 for(let i=0;i<brush;i++){const a=i*2.4,r=.05+.13*(i%4)/3,x=Math.sin(a),y=Math.cos(a);lock([[x*.02,y*.02,.05],[x*(r+.06),y*(r+.06),-.16],[x*r*1.4,y*r*1.4+.02,-.38],[x*r*.7,y*r+.05,-.62-.12*(i%3)]],.06,i,.985,.9,i%3?root:gold,tip)}
 // It chases a burning pearl.
 ball(0,-.05,1.28,.125,(u,v)=>[mix(white,gold,.35),PEARL,u,v,0],0,calm?10:14);
 for(let i=0;i<(calm?4:7);i++){const a=i*.9-.6;lock([[.1*Math.sin(a),-.05+.1*Math.cos(a),1.26],[.17*Math.sin(a),-.04+.18*Math.cos(a),1.14],[.13*Math.sin(a+.4),.02+.24*Math.cos(a),.96]],.038,i,0,.6,gold,white)}

 const g=new T.BufferGeometry();
 for(const [name,data,n] of [['position',pos,3],['normal',nor,3],['color',rgb,3],['hide',hide,4],['along',along,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 g.setIndex(idx);
 return g
}
