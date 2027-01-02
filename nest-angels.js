import * as T from './three.module.min.js?v=8acb9f0976c7';
import {chance,courseOf} from './nest-weather.js?v=8acb9f0976c7';
import {aside,flyway} from './nest-flyway.js?v=8acb9f0976c7';
// The angel birds of the sky around Tổ Ấm: pearl white, with wings of many layered feathers whose tips
// turn to rose gold by day and to a starry violet by night, a halo over the head and long plumes of light.
// The one in front is larger and has four wings. They belong to no camera: where they are follows from the clock.
// One mesh holds the birds and one what shines around them, and the chip beats the wings.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u),mix=(a,b,k)=>a+(b-a)*k;
// How far a pass goes, how fast, and how seldom it is worth an invitation: see nest-gaze.js.
export const lap=270,pace=5.2,every=9,end=125;
// How large the wings are made. The second pair of the leader is smaller, in the same proportions.
const big=1.24,less=.84,shoulder=.13;

// ---- The bird ----------------------------------------------------------------------
// It lies flat with its wings spread, beak to +z. root: where a feather is held, along the wing (its sign is the
// side), up and forward, and which part moves it: 0 body, 1 wing, 2 wing of the second pair, 3 tail, 4 head.
// quill: across the feather -1 to 1, along it 0 to 1, what it is made of (look) and a number of its own.
const look={down:0,flight:1,covert:2,gold:3,eye:4,light:5};
function sheet(){
 const pos=[],nor=[],root=[],quill=[],idx=[],a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3();
 return {
  // f(u,v) is a point, for the given steps of u and v. own: its numbers in quill and root.
  lay(f,us,vs,own){
   const base=pos.length/3,e=.004;
   for(const v of vs)for(const u of us){
    p.set(...f(u,v));const U=u+e>us.at(-1)?-e:e,V=v+e>1?-e:e;
    // At a tip everything meets in one point: the way out is taken just before it.
    const v2=Math.min(.985,Math.max(.015,v));q.set(...f(u,v2));a.set(...f(u+U,v2)).sub(q).multiplyScalar(Math.sign(U));b.set(...f(u,v2+V)).sub(q).multiplyScalar(Math.sign(V));
    b.cross(a).normalize();if(!Number.isFinite(b.x)||b.lengthSq()<.5)b.set(0,1,0);
    const [hold,ink]=own(u,v);pos.push(p.x,p.y,p.z);nor.push(b.x,b.y,b.z);root.push(...hold);quill.push(...ink)
   }
   const n=us.length;for(let j=0;j<vs.length-1;j++)for(let i=0;i<n-1;i++){const k=base+j*n+i;idx.push(k,k+1,k+n+1,k,k+n+1,k+n)}
  },
  done(){
   const g=new T.BufferGeometry();for(const [name,list,n] of [['position',pos,3],['normal',nor,3],['root',root,4],['quill',quill,4]])g.setAttribute(name,new T.Float32BufferAttribute(list,n));
   g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();return g
  }
 }
}
// Along a smooth line through rows of numbers.
function along(list,u){
 const x=clamp(u)*(list.length-1),i=Math.min(list.length-2,Math.floor(x)),f=x-i,a=list[Math.max(0,i-1)],b=list[i],c=list[i+1],d=list[Math.min(list.length-1,i+2)];
 return b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f))
}
// How wide a feather is along its way: a thin foot, a full vane and a round or a pointed tip.
const vane=(v,tip)=>Math.min(1,.34+2.1*v)*(v<tip?1:Math.sqrt(Math.max(0,1-((v-tip)/(1-tip))**2.1)));
// The leading edge of the wing: how far forward the arm lies at s, from the shoulder 0 to the fingers 2.05.
const reach=2.05,arm=s=>along([[.02],[.1],[.24],[.36],[.38],[.28],[.06]],s/reach)[0],thick=s=>mix(.085,.018,(s/reach)**.8);
const body=[[-1.08,.1,.01,.01],[-.92,.09,.07,.05],[-.6,.045,.165,.125],[-.2,0,.245,.215],[.18,-.005,.265,.25],[.48,.04,.225,.235],[.7,.13,.145,.16],[.88,.26,.098,.108],[1.05,.4,.08,.086],[1.22,.515,.076,.082],[1.36,.58,.088,.094],[1.5,.6,.1,.104],[1.63,.585,.082,.083],[1.73,.565,.047,.046],[1.78,.56,.004,.004]];

function birdShape(low){
 const s=sheet(),fine=low?[0,.3,.62,.84,.95,1]:[0,.14,.34,.54,.7,.82,.91,.97,1],plain=low?[0,.5,.85,1]:[0,.3,.6,.82,.95,1],wide=low?[-1,0,1]:[-1,-.5,0,.5,1],slim=[-1,0,1];let n=0;
 // A feather held at b. turn: from straight back (0) out to the side. side: -1 mirrors it.
 const feather=(b,turn,long,half,{part=0,kind=look.covert,side=1,tip=.6,arch=.22,droop=.03,roll=0,lean=0,bow=.08,hold=null,k=1}={})=>{
  const sn=Math.sin(turn),cs=Math.cos(turn),own=(++n*.618)%1,rows=kind===look.flight?fine:plain;
  const f=(u,v)=>{
   // The narrow side of a flight feather is the one that cuts the air.
   const w=half*vane(v,tip)*(1+lean*u),c=u*w-bow*long*v*v,y=arch*half*(1-u*u)*vane(v,tip)-droop*long*v*v+roll*u*w;
   return [side*(b[0]+sn*long*v+cs*c)*1,b[1]+y,b[2]-cs*long*v+sn*c]
  };
  s.lay(f,kind===look.flight?wide:slim,rows,(u,v)=>[hold||[side*(b[0]-shoulder),b[1],b[2],part],[u*side,v,kind,own]]);void k
 };
 const wing=(side,part,k,at)=>{
  // Everything of this wing is made in its own size and then set to the body.
  const put=(x,y,z,turn,long,half,o)=>{const X=x*k;feather([shoulder+X,at[0]+y*k,at[1]+z*k],turn,long*k,half*k,{...o,part,side})},few=(a,b)=>low?Math.ceil(a*.62):part===2?Math.ceil(a*b):a;
  const turnAt=x=>mix(.1,.34,clamp(x/1.25))+1.12*soft(clamp((x-1.12)/.95))**1.05;
  // The flight feathers: short ones by the body, the fan of the hand at the end.
  const hand=few(11,.85),inner=few(14,.8);
  for(let i=0;i<inner;i++){const u=i/(inner-1),x=mix(.06,1.2,u);put(x,0,arm(x)-.05,turnAt(x),mix(.86,1.18,soft(u)),low?.16:part===2?.125:.105,{kind:look.flight,tip:.66,roll:.16,bow:.05,droop:.05})}
  for(let i=0;i<hand;i++){const u=(i+1)/hand,x=mix(1.22,2.02,u**.9),long=1.24+.78*Math.sin(Math.PI*(.12+.66*u));put(x,.004*i,arm(x)-.04,turnAt(x)+.05*u,long,low?.15:.108,{kind:look.flight,tip:.36,roll:.15,lean:-.22,bow:.1,droop:.045})}
  // Rows of coverts, each shorter and higher than the one below it, and two rows on the underside.
  for(const [count,long,half,y,back,from,to] of [[20,.66,.098,.028,-.03,.04,1.98],[22,.43,.088,.05,-.01,.03,1.95],[23,.27,.075,.068,.02,.03,1.9],[24,.17,.062,.078,.06,.05,1.86],[16,.6,.11,-.03,-.03,.05,1.95],[18,.3,.09,-.048,.02,.05,1.9]]){
   const m=few(count,.8);for(let i=0;i<m;i++){const u=i/(m-1),x=mix(from,to,u),grow=long*mix(1,.86,u)*(1+.16*Math.sin(u*Math.PI));put(x,y*mix(1,.55,u),arm(x)+back*mix(1,.5,u),turnAt(x)*.97,grow,half*(low?1.5:1),{roll:.13*Math.sign(y),arch:.3*Math.sign(y),tip:.5,droop:y>0?.1:-.04})}
  }
  // The arm under the smallest feathers.
  s.lay((u,v)=>{const x=.0+v*reach,r=thick(x)*Math.sqrt(Math.max(.02,1-v**6)),a=u*Math.PI;return [side*(shoulder+x*k),at[0]+(Math.sin(a)*r*.8+.01)*k,at[1]+(arm(x)+.03+Math.cos(a)*r)*k]},low?[-1,-.5,0,.5,1]:[-1,-.67,-.33,0,.33,.67,1],Array.from({length:low?8:15},(_,i)=>i/(low?7:14)),(u,v)=>[[side*v*reach*k,at[0],at[1]+arm(v*reach)*k,part],[u*.4,.5+.3*Math.sin(v*40),look.down,.3]])
 };
 for(const side of [-1,1]){wing(side,1,big,[.15,.0]);wing(side,2,less,[.05,-.5])}
 // The body in one skin from the tail to the face.
 const round=low?9:15;
 s.lay((u,v)=>{
  const [z,y,w,h]=along(body,v),[z2,y2]=along(body,Math.min(1,v+.01)),[z1,y1]=along(body,Math.max(0,v-.01)),l=Math.hypot(z2-z1,y2-y1)||1,tz=(z2-z1)/l,ty=(y2-y1)/l,a=u*Math.PI,up=Math.cos(a)*h;
  return [Math.sin(a)*w,y+up*tz,z-up*ty]
 },Array.from({length:round+1},(_,i)=>i/round*2-1),Array.from({length:low?20:38},(_,i)=>i/(low?19:37)),(u,v)=>[[0,0,0,v>.55?4:0],[u,v,look.down,.5]]);
 // Feathers of the back lie over the roots of the wings, soft ones over the breast and the legs.
 for(const side of [-1,1]){
  for(let j=0;j<3;j++)for(let i=0;i<(low?4:6);i++){const u=i/(low?3:5);feather([.05+.15*u,.235-.05*u-.05*j,.34-.16*j-.1*u],.1+.16*u,.52+.1*j,.085,{side,arch:.35,droop:.14,roll:-.2,hold:[0,0,0,0]})}
  for(let i=0;i<(low?4:8);i++){const u=i/(low?3:7);feather([.2-.07*u,-.05-.12*u,.3-.1*u],.08,.56-.1*u,.1,{side,kind:look.down,arch:-.25,droop:-.12+.02*i,roll:.22,hold:[0,0,0,0]})}
 }
 // The tail, a fan that the veil of light grows out of.
 for(let i=0;i<9;i++){const u=i/4-1;feather([0,.1-.02*Math.abs(u)+.004*(i%2),-.86],u*.62,1.08-.24*Math.abs(u),.1,{kind:look.flight,tip:.6,roll:.06,bow:0,hold:[.2*u,.1,-.86,3]})}
 // A crest of fine quills, a beak, eyes, a star on the brow and the halo.
 for(let i=0;i<(low?3:5);i++){const u=low?i-1:(i-2)/2,long=.62-.16*Math.abs(u);s.lay((a,v)=>{const w=.032*vane(v,.72)*(1+1.1*soft(clamp((v-.6)/.3)));return [.05*u+.2*u*v+a*w,.68+long*(.62*v-.28*v*v),1.5-long*(.78*v+.1*v*v)]},slim,plain,(a,v)=>[[0,0,0,4],[a,v,look.flight,.2+.12*i]])}
 const ball=(x,y,z,a,b,c,kind,m=8)=>s.lay((u,v)=>{const t=v*Math.PI,p=u*Math.PI;return [x+Math.sin(p)*Math.sin(t)*a,y+Math.cos(t)*b,z+Math.cos(p)*Math.sin(t)*c]},Array.from({length:m+1},(_,i)=>i/m*2-1),Array.from({length:6},(_,i)=>i/5),(u,v)=>[[0,0,0,4],[u,v,kind,.5]]);
 s.lay((u,v)=>{const a=u*Math.PI,r=(1-v)**.75;return [Math.sin(a)*.05*r,.56+Math.cos(a)*.046*r-.075*v*v,1.69+.34*v]},[-1,-.6,-.2,.2,.6,1],[0,.25,.5,.75,.92,1],(u,v)=>[[0,0,0,4],[u,v,look.gold,.4]]);
 for(const x of [-1,1])ball(x*.081,.622,1.57,.03,.042,.056,look.eye,low?6:10);
 ball(0,.706,1.54,.018,.012,.04,look.light,6);
 const ring=(r,t,y,m,kind)=>s.lay((u,v)=>{const a=v*tau,b=u*Math.PI,k=r+Math.cos(b)*t;return [Math.sin(a)*k,1.0+y+Math.sin(b)*t-.24*Math.cos(a)*k,1.34+Math.cos(a)*k]},low?[-1,-.33,.33,1]:[-1,-.6,-.2,.2,.6,1],Array.from({length:m+1},(_,i)=>i/m),(u,v)=>[[0,0,0,4],[u,v,kind,.5]]);
 ring(.33,.024,0,low?20:40,look.light);if(!low)ring(.42,.007,-.01,40,look.light);
 return s.done()
}
// What shines: plumes of light behind the tail (1), a thread from each tip of the wings (2), the glow of the halo (3)
// and of the whole bird (4), stars (5) and feathers (6) that fall behind. Those from 3 on are cards that face the eye.
// spot: the place, or for what falls three numbers of chance. kind: what it is, across, along, a number of its own.
function lightShape(low){
 const pos=[],kind=[],idx=[];
 const strip=(what,own,rows,f)=>{const base=pos.length/3;for(let j=0;j<=rows;j++)for(const u of [-1,0,1]){const v=what===1?1-(1-j/rows)**1.5:j/rows;pos.push(...f(u,v));kind.push(what,u,v,own)}for(let j=0;j<rows;j++)for(let i=0;i<2;i++){const k=base+j*3+i;idx.push(k,k+1,k+4,k,k+4,k+3)}};
 const card=(what,own,at)=>{const base=pos.length/3;for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(...at);kind.push(what,u,v,own)}idx.push(base,base+1,base+2,base,base+2,base+3)};
 card(4,.5,[0,.1,0]);card(3,.5,[0,1,1.36]);
 const plumes=low?5:9;
 for(let i=0;i<plumes;i++){
  const u=plumes<2?0:i/(plumes-1)*2-1,long=4.3-1.5*Math.abs(u)**1.4;
  // Thin at the foot, and a wide drop of light at the end, like the eye on a peacock's train.
  strip(1,(i*.618+.13)%1,low?14:28,(a,v)=>{const w=.035+.075*Math.sin(Math.PI*v**.8)+.15*Math.exp(-(((v-.9)/.055)**2));return [.04*u+u*long*(.3*v-.06*v*v)+a*w*(v>.995?0:1),.1-.03*Math.abs(u),-.95-long*v]})
 }
 for(const side of [-1,1])strip(2,side,low?10:20,(a,v)=>[a*.05,0,-v]);
 for(let i=0;i<(low?10:22);i++)card(5,chance(i+700),[chance(i*3+41)*2-1,chance(i*5+17),chance(i*7+91)]);
 for(let i=0;i<(low?2:5);i++)card(6,chance(i+900),[chance(i*3+7)*2-1,chance(i*5+3),(i+chance(i+77))/(low?2:5)]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('kind',new T.Float32BufferAttribute(kind,4));g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();return g
}

// ---- Light and movement ------------------------------------------------------------
// beast: the phase of its wings, how much of it is there, 1 for the leader with four wings, a number of its own.
const beatRate='2.9';
const moves=`uniform float uTime;attribute vec4 beast;
// The beat at a moment: x how high the shoulder lifts the wing, y how it bends towards the tip, z how far the hand
// folds on the way up, w how strong the beat is. Now and then it only glides.
vec4 beat(float t,float who){float g=mix(.16,1.,smoothstep(-.55,.35,sin(t*.135+who*6.283))),s=sin(t),c=cos(t);return vec4(.20+.10*(1.-g)+.60*s*g,-.13-.25*c*g,max(0.,c)*g,g);}
// The middle of the wing at s, out and up.
vec2 wing(vec4 b,float s){float h=b.y*s*.5,m=b.x+h;return s*(1.-h*h/6.)*vec2(cos(m),sin(m));}
float heave(vec4 b,float t){return -.17*sin(t-.35)*b.w;}`;
const birdV=`${moves}
attribute vec4 root,quill;varying vec3 vN,vE,vP;varying vec4 vQ;varying vec3 vB;
void main(){vec3 p=position,n=normal;float part=root.w,t=uTime*${beatRate}+beast.x;vec4 b=beat(t,beast.w);
 if(part>.5&&part<2.5){
  float k=part<1.5?${big}:${less},side=root.x<0.?-1.:1.,s=abs(root.x)/k;if(part>1.5){b=beat(t-1.1,beast.w);b.x=b.x*.62-.20;b.y*=.8;}
  vec3 d=p-vec3(root.x+side*${shoulder},root.yz);d.x*=side;n.x*=side;
  // The hand closes a little on the way up, and the air bends every feather.
  float hand=smoothstep(.8,1.95,s),a=b.z*hand*.42,ca=cos(a),sa=sin(a);d.xz=vec2(ca*d.x+sa*d.z,ca*d.z-sa*d.x);n.xz=vec2(ca*n.x+sa*n.z,ca*n.z-sa*n.x);
  float far=length(d.xz);d.y-=cos(t-(part>1.5?1.1:0.)+.4)*b.w*far*far*.085+.012*sin(t*3.1+quill.w*40.+s*3.)*quill.y*quill.y*far;
  float th=b.x+b.y*s,c=cos(th),q=sin(th);vec2 m=wing(b,s)*k;
  p=vec3(side*(${shoulder}+m.x+c*d.x-q*d.y),root.y+m.y+q*d.x+c*d.y,root.z+d.z-b.z*hand*.16*k);n=vec3(side*(c*n.x-q*n.y),q*n.x+c*n.y,n.z);
  // Only the leader has the second pair.
  if(part>1.5)p=mix(vec3(0.,0.,-.3),p,step(.5,beast.z));
 }else if(part>2.5&&part<3.5){float a=.10+.13*sin(t-1.)*b.w,l=-.86-p.z;p.y-=l*a-.05*l*l*sin(t*.5+beast.w*9.);}
 else if(part>3.5){float l=clamp((p.z-.4)/1.1,0.,1.5);p.y+=l*l*.05*sin(t-.8)*b.w;p.x+=l*l*.07*sin(uTime*.5+beast.w*20.);}
 p.y+=heave(b,t);vP=position;vQ=quill;vB=vec3(beast.y,beast.w,part);
 vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);vN=normalMatrix*mat3(instanceMatrix)*n;vE=-m.xyz;gl_Position=projectionMatrix*m;}`;
const birdF=`varying vec3 vN,vE,vP;varying vec4 vQ;varying vec3 vB;uniform float uTime,uNight;uniform vec3 uUp;
float hash(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.)),f.x),f.y),f.z);}
void main(){
 // It comes out of golden dust and goes back into it.
 vec3 hem=vec3(0.);if(vB.x<.995){float k=noise(vP*5.)*.62+noise(vP*14.)*.38-(1.-vB.x)*1.12+.06;if(k<0.)discard;hem=vec3(1.,.82,.45)*smoothstep(.12,0.,k)*1.4;}
 vec3 e=normalize(vE),n=normalize(vN),up=normalize(uUp);if(dot(n,e)<0.)n=-n;
 float u=vQ.x,v=vQ.y,a=abs(u),kind=floor(vQ.z+.5),face=max(0.,dot(n,e)),edge=1.-face,high=dot(n,up)*.5+.5;
 vec3 key=normalize(up*.9+e*.55+vec3(.35,0.,0.));float lit=smoothstep(-.25,.95,dot(n,key)),back=smoothstep(.1,.9,dot(-n,up));
 vec3 shadow=mix(vec3(.67,.69,.92),vec3(.58,.59,.93),uNight),light=mix(vec3(1.,.985,.955),vec3(.95,.96,1.),uNight),c=vec3(1.),glow=vec3(0.);
 if(kind<2.5){
  float flight=kind>.5&&kind<1.5?1.:0.,down=kind<.5?1.:0.,depth=1.;
  if(down<.5){
   // Darker where the next row lies over it and along the side under its neighbour, a pale quill, fine barbs.
   float thin=fwidth(v)*34.+fwidth(u)*5.,barb=sin(v*120.*mix(.5,1.,flight)-a*20.)*(1.-smoothstep(.5,2.2,thin*3.));
   depth=mix(.60,1.,smoothstep(0.,mix(.62,.5,flight),v))*mix(.80,1.,smoothstep(1.02,.25,a))+.035*barb;
   float line=1.-smoothstep(.035,.035+max(.03,fwidth(u)*1.4),a);depth=mix(depth,1.06,line*.55*flight);
   // The tips: rose and gold by day, a violet sky with stars by night.
   float tip=smoothstep(.34,1.,v+.10*sin(vQ.w*40.))*flight,hemAt=smoothstep(.72,1.,max(a*a*.98,smoothstep(.80,1.,v)))*mix(.35,1.,flight);
   vec3 day=mix(vec3(1.,.83,.86),vec3(1.,.76,.58),smoothstep(.62,1.,v)),dusk=mix(vec3(.60,.78,1.),vec3(.60,.42,1.),smoothstep(.55,1.,v));
   c=mix(c,mix(day,dusk,uNight),tip*mix(.72,.92,uNight));c=mix(c,mix(vec3(1.,.86,.50),vec3(1.,.90,.66),uNight),hemAt*.62);
   if(flight>.5&&uNight>.02){vec3 q=vP*9.;vec3 id=floor(q);float s=hash(id+.5),l=length(q-id-.5);glow+=vec3(1.,.95,.85)*step(.80,s)*smoothstep(.26,.03,l)*(.5+.5*sin(uTime*(1.+2.5*fract(s*37.))+s*90.))*tip*uNight*1.3;}
   glow+=mix(vec3(.16,.10,.04),mix(vec3(.10,.26,.42),vec3(.34,.20,.50),v),uNight)*tip*mix(.5,.85,uNight)+vec3(1.,.78,.36)*hemAt*mix(.05,.28,uNight);
   // Pearl: a breath of other colours as the wing turns.
   c*=1.-.10*edge*(.5+.5*cos(vec3(0.,2.1,4.2)+v*3.+vQ.w*6.+edge*5.));
  }else{
   // Small down in rows over the body.
   float s=vP.z*13.+.35*sin(u*31.),row=floor(s),x=fract(u*13.+.5*mod(row,2.)+.2*sin(row*7.))-.5,y=fract(s),fade=1.-smoothstep(.25,.8,fwidth(s));
   depth=1.-.10*fade*smoothstep(.1,.9,1.-y)*smoothstep(.55,.1,abs(x))-.05*fade*smoothstep(.3,.5,abs(x))+.05*(noise(vP*vec3(34.,34.,7.))-.5)-.14*(1.-smoothstep(-.25,.05,vP.y-max(0.,vP.z-.5)*.6));
  }
  vec3 shade=mix(shadow,light,clamp(lit*depth,0.,1.));c*=shade*mix(.90,1.04,high);
  // Thin feathers let the light from above through.
  c+=mix(vec3(.30,.20,.12),vec3(.26,.27,.34),uNight)*back*(1.-down)*smoothstep(0.,.5,v)*.8;
  c+=mix(vec3(.25,.20,.13),vec3(.30,.38,.72),uNight)*pow(edge,2.6)*.9;c+=vec3(.13,.13,.15)*uNight;
 }else if(kind<3.5){float s=pow(max(0.,dot(reflect(-e,n),key)),14.);c=mix(vec3(.72,.42,.16),vec3(1.,.80,.38),lit)+s*.6;}
 else if(kind<4.5){float s=pow(max(0.,dot(reflect(-e,n),key)),24.);c=mix(vec3(.07,.06,.20),vec3(.20,.34,.80),pow(edge,1.5))+s*1.2;}
 else{c=mix(vec3(1.,.80,.36),vec3(1.,.97,.82),face*.8+.2*sin(uTime*1.6+vB.y*9.));glow=vec3(.25,.18,.05);}
 c+=glow+hem;gl_FragColor=vec4(c/(1.+max(0.,max(c.r,max(c.g,c.b))-1.)*.55),1.);}`;
const lightV=`${moves}
attribute vec4 kind;varying vec4 vK;varying float vA,vS;uniform float uPace;
void main(){float what=floor(kind.x+.5),t=uTime*${beatRate}+beast.x,size=length(instanceMatrix[0].xyz),sink=0.;vec4 b=beat(t,beast.w),m;vec3 p=position;vK=kind;vA=beast.y;vS=beast.w;
 if(what<1.5){
  // Waves run down the plumes, wider towards the end.
  float v=kind.z,s=uTime*1.7-v*5.2+kind.w*6.28+beast.w*20.;p.y+=heave(b,t-v*1.4)*(1.-.5*v)-v*(.10+.13*sin(t-1.)*b.w*(1.-v))*1.4+v*.42*sin(s)*(.35+v)-v*v*.5;p.x+=v*.34*sin(s*.8+kind.w*9.)*(.3+v);m=modelViewMatrix*instanceMatrix*vec4(p,1.);
 }else if(what<2.5){
  // Where the tip of the wing was a moment ago.
  float v=kind.z,ago=v*.95,T=t-ago*${beatRate};vec4 o=beat(T,beast.w);float th=o.x+o.y*2.05;vec2 w=wing(o,2.05)+1.55*vec2(cos(th),sin(th));w*=${big};
  m=modelViewMatrix*instanceMatrix*vec4(kind.w*(${shoulder}+w.x*(1.-.10*o.z)),.15+w.y+heave(o,T)+kind.y*.022*(1.+3.*v),-.45-.3*o.z-ago*uPace/size,1.);
 }else if(what<4.5){
  p.y+=heave(b,t);m=modelViewMatrix*instanceMatrix*vec4(p,1.);m.xy+=kind.yz*size*(what<3.5?.80:3.4);
  // Behind the bird, where it shines around it and never over it.
  sink=size*(what<3.5?.55:4.2);
 }else{
  // What falls stays behind in the air and sinks. Each is a function of the clock.
  float star=what<5.5?1.:0.,life=mix(7.5,2.6,star)*(.8+.5*kind.w),c=uTime/life+position.z+beast.w*7.,age=fract(c),turn=floor(c),r=fract(sin(turn*12.9+kind.w*78.2)*43758.5);
  vec3 q=vec3(position.x*mix(1.3,2.7,star)*(.4+.6*r),.1-mix(4.2,.9,star)*age*age-.3*position.y,mix(-1.2,.3,star)-position.y*.8-age*life*uPace/size*mix(.45,.8,star));
  q.x+=mix(.5,.1,star)*sin(age*9.+kind.w*20.);m=modelViewMatrix*instanceMatrix*vec4(q,1.);
  float s=mix(.25,.10+.16*r,star)*size*mix(min(1.,age*8.),1.,star),a=star>.5?0.:1.1*sin(age*11.+kind.w*30.)+kind.w*6.;vec2 k=kind.yz*vec2(star>.5?1.:.36,1.);
  m.xy+=s*vec2(cos(a)*k.x-sin(a)*k.y,sin(a)*k.x+cos(a)*k.y);vA*=min(1.,age*9.)*(1.-age*age)*(star>.5?.55+.45*sin(uTime*5.+kind.w*50.):1.);
 }
 gl_Position=projectionMatrix*m;if(sink>0.){vec4 far=projectionMatrix*(m+vec4(normalize(m.xyz)*sink,0.));gl_Position.z=far.z/far.w*gl_Position.w;}}`;
// Light is added, but on a bright sky it also covers what is behind it, or white on white would be nothing.
const lightF=`varying vec4 vK;varying float vA,vS;uniform float uTime,uNight;
void main(){float what=floor(vK.x+.5),u=vK.y,v=vK.z,a=0.,cover=mix(.95,.30,uNight);vec3 c=vec3(1.);
 if(what<1.5){
  float run=.5+.5*sin(uTime*2.1-v*11.+vK.w*20.),drop=exp(-pow((v-.9)/.055,2.)),x=abs(u);
  c=mix(mix(vec3(1.,.97,.90),vec3(1.,.72,.80),smoothstep(.1,.75,v)),mix(vec3(.80,.92,1.),vec3(.66,.50,1.),smoothstep(.1,.8,v)),uNight);
  c=mix(c,vec3(1.,.84,.42),max(smoothstep(.55,.95,x)*.5*(1.-drop),drop*smoothstep(.85,.35,x)));c=mix(c,vec3(1.,.99,.93),drop*smoothstep(.42,.1,x));
  a=(1.-x*x*.75)*mix(.88,.55,v)*(.78+.22*run)+drop*(1.-x)*.5;a*=smoothstep(0.,.05,v)*smoothstep(1.,.965,v);c*=mix(1.,1.15,uNight);
 }else if(what<2.5){a=(1.-u*u)*(1.-v)*(1.-v)*smoothstep(0.,.12,v)*.42*(1.-.4*cover);c=mix(vec3(1.,.90,.66),vec3(.72,.86,1.),uNight);}
 else if(what<3.5){float l=length(vec2(u,v*1.35));a=(exp(-l*l*5.5)*.55+exp(-l*l*22.)*.25)*smoothstep(1.,.55,l)*(.85+.15*sin(uTime*1.6+vS*9.));c=vec3(1.,.86,.48);cover*=.45;}
 else if(what<4.5){
  // A soft glow with slow rays around the whole bird.
  float l=length(vec2(u,v)),w=atan(v,u),ray=.62+.38*sin(w*9.+uTime*.16+vS*9.)*sin(w*5.-uTime*.11);a=pow(max(0.,1.-l),2.1)*mix(1.,ray,smoothstep(.12,.5,l))*mix(.48,.72,uNight);
  c=mix(vec3(1.,.95,.80),vec3(.56,.60,1.),uNight);cover*=.7;
 }else if(what<5.5){float l=length(vec2(u,v));a=pow(max(0.,1.-l),3.)+(exp(-abs(u)*26.)+exp(-abs(v)*26.))*pow(max(0.,1.-l),2.)*.9;c=mix(vec3(1.,.93,.66),vec3(.86,.92,1.),step(.5,vK.w)*.8);}
 else{
  // One white feather: a bent vane with its quill.
  float y=v*.5+.5,x=u-.25*(y-.5)*(y-.5),w=(.18+1.5*y)*sqrt(max(0.,1.-pow(max(0.,y-.45)/.55,2.)))*.8;a=smoothstep(w,w-.16,abs(x))*step(.02,y)+(1.-smoothstep(.03,.09,abs(x)))*step(y,.3)*.7;a=min(1.,a);
  c=mix(mix(vec3(.80,.82,.98),vec3(1.),smoothstep(w,0.,abs(x))),vec3(1.,.86,.55),smoothstep(.75,1.,y)*.5);cover=.95;
 }
 a=clamp(a*vA,0.,1.);if(a<.004)discard;gl_FragColor=vec4(c*a,a*cover);}`;

// ---- The flock ---------------------------------------------------------------------
// add(object, order), within(place, radius), time and night: as in nest-marvels.js.
export function angels({low,time,night,add,within}){
 const n=low?5:7,birds=[],M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),p=new T.Vector3(),s=new T.Vector3(),w=new T.Vector3(),c=new T.Vector3(),up={value:new T.Vector3(0,1,0)},speed={value:pace};
 let way=null,key='',round=0,along=0,known=false,shown=false;
 // A loose arrow behind the leader: how far behind, to the side and above, and how large.
 const seat=i=>{const row=(i+1)>>1,side=i%2?1:-1;return {lag:row*6.2+(i%2?0:1.8),off:side*row*4.3,lift:[0,1.5,-1.3,-.6,2.6,2.2,.4][i],size:i?1.42-.09*row+.07*(i%3):2.2}};
 const turn=(a,o,to)=>{way.place(a,to,w);to.addScaledVector(w,o.off);to.y+=o.lift;return to};
 function make(shape,material,order){
  const beast=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);shape.setAttribute('beast',beast);
  const m=add(new T.InstancedMesh(shape,material,n),order);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.beast=beast;birds.push(m)
 }
 return {
  make(){
   const uniforms={uTime:time,uNight:night,uUp:up,uPace:speed},look={fog:false,toneMapped:false,side:T.DoubleSide,uniforms};
   make(birdShape(low),new T.ShaderMaterial({...look,vertexShader:birdV,fragmentShader:birdF}),0);
   make(lightShape(low),new T.ShaderMaterial({...look,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:lightV,fragmentShader:lightF}),2)
  },
  // homes, from: the land and where it is measured from. secs: the clock. show: 0 to 1. near(place): 0 right before the eye.
  update({homes,from,secs,show,camera,near}){
   known=shown=false;for(const m of birds){m.visible=false;m.count=0}
   const all=(secs*pace+20)/lap;round=Math.floor(all);along=(all-round)*lap-lap/2;if(show<.02)return;known=true;
   const name=homes.map(h=>[h.x,h.w,h.deep??h.d,h.fore||0].map(v=>v.toFixed(1))).join('|')+from.toFixed(1)+'/'+round;
   if(name!==key){key=name;way=flyway(homes,{front:homes[0].d/2,at:from,turned:round%2===0,kind:'angels',course:courseOf(round,977)})}
   up.value.set(0,1,0).transformDirection(camera.matrixWorldInverse);
   for(let i=0;i<n;i++){
    const o=seat(i),a=along-o.lag+8,alpha=show*soft(clamp((end-Math.abs(a))/20));if(alpha<.02)continue;
    turn(a,o,p);p.y+=.5*Math.sin(secs*.5%tau+i*1.7);if(!within(p,5.6*o.size))continue;const room=near(p);if(room*alpha<.02)continue;
    turn(a+1.2,o,s);turn(a-1.2,o,c);const X=s.x-c.x,Y=s.y-c.y,Z=s.z-c.z,yaw=Math.atan2(X,Z);turn(a+9,o,s);turn(a+6.6,o,c);let bend=Math.atan2(s.x-c.x,s.z-c.z)-yaw;bend=Math.atan2(Math.sin(bend),Math.cos(bend));
    // It leans into the curve, like everything that flies.
    e.set(-Math.atan2(Y,Math.hypot(X,Z))*.6-.05,yaw,clamp(-bend*1.1,-.5,.5)+.09*Math.sin(secs*.37%tau+i*2.1));q.setFromEuler(e);M.compose(p,q,s.setScalar(o.size));
    for(const m of birds){m.setMatrixAt(m.count,M);m.beast.setXYZW(m.count++,-i*.62,alpha*room,i?0:1,(i*.618+.07)%1)}shown=true
   }
   for(const m of birds){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.beast.needsUpdate=true}
  },
  // Is one of them in the picture? Then the game keeps drawing.
  get busy(){return shown},get id(){return round},
  // As in nest-river.js.
  view(to,from,tall){
   if(!known||!way||round%every||Math.abs(along)>88)return null;const mid=along+(tall?3:0);
   // From a little below, where the sky behind them is deepest and the light comes through their wings.
   aside(way,mid+(tall?11:13),from,w).addScaledVector(w,tall?33:24);way.place(mid,to);to.y+=.8;from.y=to.y-5.5;return (88-along)/pace
  },
  moved(){key=''}
 }
}
