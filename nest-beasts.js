import * as T from './three.module.min.js?v=9f0b7edc3b5d';
import {kit,shade} from './nest-kit.js?v=9f0b7edc3b5d';
import {serverNow} from './clock.js?v=9f0b7edc3b5d';
import {flights,flyway,halfTime,headAt} from './nest-flyway.js?v=9f0b7edc3b5d';
// The travellers of the sky: a golden dragon crosses it by day and roars, a galaxy
// whale and her calf glide by at night and sing. Both are modelled stretched out
// straight, nose to +z, and bent along their way in every picture, so the body
// follows the head like a real one.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,u)=>a+(b-a)*u,soft=u=>u*u*(3-2*u);
const ease=(u,a,b)=>soft(clamp((u-a)/(b-a)));

// ---- The dragon -------------------------------------------------------------------
// z from 0 to -22 is the body. Everything in front of z=0 is the head and stays stiff.
const long=22,girth=v=>(v<.1?mix(.6,.92,soft(v/.1)):v<.42?.92+.1*Math.sin((v-.1)/.32*Math.PI):.92*(1-soft((v-.42)/.58))**.8+.07);
function dragonParts(low){
 const k=kit(41,low?.62:1),gold=0xf59a12,deep=0xb4460f,cream=0xffe3a6,fire=0xe22c1c,ember=0xf56a12,horn=0xfff0cf,jade=0x37c2a0;
 // Back and belly, a seam between them.
 k.weave((u,w)=>{const a=(u-.5)*tau*.7,r=girth(w);return [Math.sin(a)*r,Math.cos(a)*r*1.06,-w*long]},18,low?40:64,gold,true);
 k.weave((u,w)=>{const a=Math.PI+(u-.5)*tau*.34,r=girth(w)*.985;return [Math.sin(a)*r,Math.cos(a)*r*1.02,-w*long]},8,low?40:64,cream,true);
 // Flames along the spine, and a plume at the end.
 const n=low?26:46;for(let i=0;i<n;i++){const u=(i+.6)/n,z=-u*long*.965,h=(.86+.3*Math.sin(i*2.4))*(1-u*.42),r=girth(u);k.face([[0,r*.9,z+.42],[0,r+h*.62,z-.1],[0,r+h,z-.85*(.8+h*.4)],[0,r+h*.24,z-.42],[0,r*.86,z-.5]],i%2?fire:ember,true)}
 for(let i=0;i<9;i++){const a=(i-4)*.33,s=1.9+.8*Math.cos(a*1.4);k.face([[0,0,-long+.35],[Math.sin(a)*.5,Math.cos(a)*.14+Math.sin(a*2)*.1,-long-.5*s],[Math.sin(a)*1.15,Math.cos(a*2)*.2,-long-1.25*s],[Math.sin(a)*.28,-.06,-long-.62*s]],[fire,ember,0xffc24a][i%3],true)}
 // Four legs, folded back in flight.
 for(const [z,s] of [[-5,1],[-12.6,.94]])for(const x of [-1,1])k.at(x*.72,-.42,z,{s},()=>{
  k.ball(x*.1,0,0,.44,.6,.68,gold,12);k.rod(x*.16,-.2,-.1,x*.5,-.95,-.75,.3,gold,{top:.2,s:9});k.rod(x*.5,-.95,-.75,x*.56,-1.02,.18,.19,gold,{top:.15,s:9});k.ball(x*.56,-1.02,.3,.24,.17,.28,gold,10);
  for(const q of [-1,0,1])k.rod(x*.56+q*.15,-1.04,.42,x*.56+q*.24,-1.24,.86,.075,horn,{top:.012,s:6});
  for(let i=0;i<3;i++)k.face([[x*.5,-.84-.1*i,-.8],[x*(.62+.1*i),-.55-.16*i,-1.55],[x*.5,-1.02,-.72]],i%2?ember:fire,true)
 });
 // ---- Head, a good deal larger than life so that its face is read from afar.
 k.at(0,.1,-.1,{s:1.42},()=>{
 k.ball(0,.02,.1,.74,.7,.86,gold,18);k.ball(0,.16,.62,.66,.5,.72,gold,16);
 k.at(0,.02,1.42,()=>{k.ball(0,0,0,.46,.33,.86,gold,16);k.ball(0,-.1,.02,.44,.2,.84,cream,14);for(const x of [-1,1]){k.ball(x*.2,.18,.68,.17,.14,.18,shade(gold,.18),10);k.ball(x*.23,.2,.83,.07,.05,.05,deep,8);k.rod(x*.3,-.1,.5,x*.3,-.42,.56,.062,horn,{top:.006,s:6});k.rod(x*.36,-.12,-.05,x*.37,-.28,-.02,.045,horn,{top:.006,s:5})}});
 k.ball(0,.36,1.02,.2,.13,.42,shade(gold,.25),10);
 for(const x of [-1,1]){
  // Eyes that glow, below a flaming brow.
  k.ball(x*.5,.4,.78,.2,.21,.24,[0xfffbe6,'gloss'],12);k.ball(x*.6,.41,.88,.115,.15,.13,[jade,'glow'],10);k.ball(x*.67,.42,.93,.045,.1,.055,[0x10202a,'gloss'],8);
  k.at(x*.45,.66,.78,{rz:-x*.42},()=>k.ball(0,0,0,.3,.07,.28,deep,10));k.face([[x*.36,.62,1.0],[x*.72,.72,.62],[x*.86,1.02,.02],[x*.5,.74,.4]],fire,true);
  // Antlers with two branches.
  k.tube([[x*.3,.6,.28],[x*.46,1.08,-.02],[x*.62,1.52,-.5],[x*.92,1.94,-.78]],.13,horn,{steps:9,s:8,end:.02});k.tube([[x*.5,1.18,-.1],[x*.84,1.44,-.02],[x*1.02,1.76,.06]],.085,horn,{steps:6,s:7,end:.015});k.tube([[x*.6,1.48,-.46],[x*.5,1.8,-.72],[x*.52,2.06,-1.02]],.07,horn,{steps:5,s:6,end:.012});
  // Ears, cheeks and a mane of flames.
  k.face([[x*.58,.42,.2],[x*1.12,.78,-.2],[x*1.42,.7,-.72],[x*.96,.42,-.42],[x*.62,.2,-.05]],jade,true);
  for(let i=0;i<(low?6:9);i++){const a=.35+i*.27,s=1.25+.42*((i*7)%3),r=.62,X=x*Math.sin(a)*r,Y=Math.cos(a)*r*1.02;k.face([[X*.8,Y*.8,.3],[X*1.5+x*.05,Y*1.5,-.35],[X*1.9,Y*1.75+.1,-.6-s],[X*1.25,Y*1.2,-.55-s*.45],[X*.7,Y*.7,-.4]],[fire,ember,0xffb63c][i%3],true)}
  // Whiskers reach back beside the body and wave with it.
  k.tube([[x*.4,-.04,2.02],[x*1.15,.18,1.75],[x*1.6,.34,.4],[x*1.5,.12,-1.8],[x*1.85,.3,-4.2]],.062,0xffd76a,{steps:low?10:18,s:5,end:.008})
 }
 for(let i=0;i<5;i++)k.face([[(i-2)*.12,-.3,.4],[(i-2)*.2,-.95-.12*(i%2),-.15],[(i-2)*.22,-1.25+.12*Math.abs(i-2),-.95],[(i-2)*.1,-.62,-.2]],i%2?ember:0xffc24a,true);
 });
 // ---- The jaw turns around its hinge.
 const jaw=kit(42,low?.62:1);jaw.at(0,-.07,.68,{s:1.42},()=>{jaw.ball(0,-.1,.72,.38,.15,.84,gold,14);jaw.ball(0,.0,.74,.31,.08,.72,0xb0303a,12);jaw.ball(0,.06,.62,.15,.05,.52,0xff8d8d,10);
 for(const x of [-1,1]){jaw.rod(x*.25,0,1.28,x*.26,.26,1.32,.052,horn,{top:.006,s:6});jaw.rod(x*.3,0,.72,x*.31,.17,.74,.04,horn,{top:.006,s:5})}
 for(let i=0;i<3;i++)jaw.face([[(i-1)*.12,-.2,1.2],[(i-1)*.22,-.74+.1*Math.abs(i-1),1.02],[(i-1)*.18,-1.05+.16*Math.abs(i-1),.5],[(i-1)*.08,-.24,.72]],i===1?0xffc24a:ember,true)
 });
 return [k.finish(false).solid,jaw.finish(false).solid]
}

// ---- The whale ----------------------------------------------------------------------
// Rows from the nose to the tail: place, half width, height above and below the middle.
const hull=[[2.9,.02,.02,.02],[2.74,.5,.3,.34],[2.3,.92,.58,.72],[1.6,1.16,.8,1.0],[.7,1.26,.96,1.1],[-.4,1.18,.98,1.0],[-1.6,.94,.86,.78],[-2.8,.62,.62,.52],[-4,.34,.38,.3],[-5,.19,.22,.18],[-5.7,.1,.12,.1]];
const row=(u,j)=>{const x=u*(hull.length-1),i=Math.min(hull.length-2,Math.floor(x)),f=x-i,a=hull[Math.max(0,i-1)][j],b=hull[i][j],c=hull[i+1][j],d=hull[Math.min(hull.length-1,i+2)][j];return Math.max(j?.01:-9,.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f))};
const veil=0xff00ff,halo=0x00ff00;
// Where along the hull it lies z in front of the middle.
const rowAt=z=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;if(row(m,0)>z)a=m;else b=m}return a};
// plain: without the parts that only a graphics chip can draw see-through.
function whaleParts(low,plain,calf){
 const k=kit(43,low?.7:1),top=0x4a5cc8,belly=0xd7e6ff;
 k.weave((u,w)=>{const a=(u-.5)*tau*.62,e=row(w,1);return [Math.sin(a)*e,Math.cos(a)*(Math.cos(a)>0?row(w,2):row(w,3)),row(w,0)]},low?20:30,low?26:46,top,true);
 k.weave((u,w)=>{const a=Math.PI+(u-.5)*tau*.38,e=row(w,1);return [Math.sin(a)*e,Math.cos(a)*(Math.cos(a)>0?row(w,2):row(w,3)),row(w,0)]},low?12:18,low?26:46,belly,true);
 for(const x of [-1,1]){
  // Fins and flukes are thin leaves with a round front edge.
  const sheet=(f,c)=>{for(const s of [1,-1])k.weave((u,w)=>{const p=f(u,w);p[1]+=s*.055*Math.sin(Math.PI*u)*(1-w*.7);return p},low?7:9,low?9:14,c,s*x>0)};
  sheet((u,w)=>{const wide=.98*(1-w)**.55*(.75+.5*w),sweep=-1.5*w*w-.35*w;return [x*(.98+2.5*w),-.52-.62*w,1.18+sweep-u*wide]},top);
  sheet((u,w)=>{const wide=1.05*(1-w)**.6+.02;return [x*2.05*w,.02+.1*w,-5.2-.95*w**1.5+.42*(1-w)-u*wide]},top);
  k.ball(x*1.0,-.1,1.92,.1,.2,.21,[0xf3fbff,'glow'],12);k.ball(x*1.07,-.09,1.95,.06,.145,.15,[0x04060f,'gloss'],10);k.ball(x*1.115,-.03,2.0,.03,.05,.05,[0xf3fbff,'glow'],8);
  // A long mouth that ends in a smile.
  k.tube([[x*.16,-.14,2.86],[x*.62,-.26,2.58],[x*.98,-.46,2.0],[x*1.12,-.42,1.62],[x*1.14,-.28,1.5]],.028,[0xe9f6ff,'glow'],{steps:12,s:5,end:.016})
 }
 // A crest of star crystals runs down the back.
 for(let i=0,n=low?7:12;i<n;i++){const u=i/(n-1),z=1.1-5.3*u,y=row(rowAt(z),2)*.94,h=(.24+.3*Math.sin(Math.PI*Math.min(1,u*1.25+.12)))*(i%2?.72:1);for(const x of [-1,1])k.face([[0,y-.05,z+.2],[x*.07,y,z-.02],[0,y+h,z-.3-h*.5]],[0xf3fbff,'glow'],true);k.face([[.07,y,z-.02],[0,y-.05,z-.24],[-.07,y,z-.02],[0,y+h,z-.3-h*.5]],[0xf3fbff,'glow'],true)}
 if(!plain){
  // Veils of light trail behind fins and flukes, and a mother wears a ring of dust.
  for(const x of [-1,1]){
   k.weave((u,w)=>[x*(3.42-.5*u-.35*w),-1.12+.16*Math.sin(w*5+u*2)-.3*w,-.62-.35*u-3.4*w],4,low?8:14,veil,true);
   for(let i=0;i<3;i++)k.weave((u,w)=>[x*(.5+.62*i+(u-.5)*.5*(1-.6*w)+.1*Math.sin(w*4+i)),.04+.05*i+.2*Math.sin(w*4.4+i*1.7)-.12*w,-5.75-.3*i-(2.7-.45*i)*w],3,low?7:12,veil,true)
  }
  if(!calf)k.at(0,.1,-.3,{rx:.34,rz:.16},()=>k.weave((u,w)=>{const a=u*tau,r=1.62+.95*w;return [Math.sin(a)*r,0,Math.cos(a)*r]},low?36:64,3,halo,true))
 }
 return [k.finish(false).solid]
}
// Who swims with her: size, how far behind, above and further out, and the beat of the
// tail. A weak phone sees the mother and one calf.
const pod=[{s:1,lag:0,y:0,near:0,beat:1.05},{s:.4,lag:7.6,y:-2.1,near:2.2,beat:1.9},{s:.3,lag:2.4,y:2.7,near:2.6,beat:2.3},{s:.7,lag:13.5,y:2.9,near:5.2,beat:1.3}];
const whaleV=`attribute vec3 rest;varying vec3 vRest,vNor,vEye,vTone;
void main(){vRest=rest;vTone=color;vec4 m=modelViewMatrix*vec4(position,1.);vNor=normalize(normalMatrix*normal);vEye=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
// A whale made of night sky: stars and slow gas in its skin, light along its rim.
const whaleF=`varying vec3 vRest,vNor,vEye,vTone;uniform float uTime,uAlpha;
float hash(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.)),f.x),f.y),f.z);}
void main(){
 // Veils and the ring of dust are light alone.
 if(vTone.g<.1&&vTone.r>.9){float w=clamp((-.6-vRest.z)/3.4,0.,1.);if(vRest.z<-5.5)w=clamp((-5.7-vRest.z)/2.8,0.,1.);float f=noise(vec3(vRest.x*5.,vRest.y*2.,vRest.z*.8+uTime*.7)),k=(1.-w)*(.25+.75*f)*smoothstep(0.,.12,w+.05);gl_FragColor=vec4(mix(vec3(.45,.85,1.),vec3(.85,.45,1.),w)*(.7+f),k*.62*uAlpha);return;}
 if(vTone.r<.1&&vTone.g>.9){float r=length(vRest-vec3(0.,.1,-.3)),u=(r-1.62)/.95,a=atan(vRest.x,vRest.z+.3)+uTime*.22/(.6+u),g=noise(vec3(cos(a)*7.,sin(a)*7.,u*9.));vec2 q=vec2(a*22.,u*9.);float s=hash(vec3(floor(q),4.)),dot1=step(.72,s)*(1.-smoothstep(.1,.34,length(fract(q)-.5)));
  float k=smoothstep(0.,.18,u)*(1.-smoothstep(.55,1.,u))*(.26+1.1*g*g)+dot1*smoothstep(0.,.1,u)*(1.-smoothstep(.8,1.,u));gl_FragColor=vec4(mix(vec3(1.,.82,.62),vec3(.55,.62,1.),u)*(.8+dot1),min(1.,k)*.85*uAlpha);return;}
 vec3 n=normalize(vNor);if(!gl_FrontFacing)n=-n;float face=clamp(dot(n,vEye),0.,1.),rim=pow(1.-face,2.4),pale=smoothstep(.45,.6,vTone.r),lit=.5+.5*n.y;
 vec3 q=vRest*.9+vec3(0.,0.,uTime*.16);float a=noise(q+noise(q*1.7+3.)*1.6),b=noise(q*2.3+20.);
 vec3 c=mix(vec3(.055,.1,.35),vec3(.09,.28,.59),lit);
 c+=smoothstep(.45,.9,a)*(.4+b)*vec3(.48,.15,.72)+smoothstep(.55,.95,1.-a)*(.3+b)*vec3(.045,.52,.61);
 // Lines of light run down the throat.
 float fold=pow(.5+.5*cos(atan(vRest.x,-vRest.y)*26.),5.)*smoothstep(-1.2,.2,vRest.z);c=mix(c,mix(vec3(.30,.42,.82),vec3(.72,.92,1.),fold),pale*.72);
 vec3 cell=vRest*6.5,id=floor(cell);vec3 off=fract(cell)-.5;float s=hash(id),near=length(off-(vec3(hash(id+3.),hash(id+5.),hash(id+7.))-.5)*.6);
 c+=step(.80,s)*(1.-smoothstep(.03,.17,near))*(.55+.45*sin(uTime*(1.+3.*fract(s*37.))+s*90.))*vec3(1.,.96,.86)*(1.-.6*pale)*1.4;
 // A galaxy turns on each flank, and a line of light runs along the side.
 vec2 sp=(vRest.zy-vec2(.35,.2))*vec2(1.,1.3);float R=length(sp),side=smoothstep(.45,.9,abs(vRest.x))*(1.-pale),arm=pow(.5+.5*cos(2.*atan(sp.y,sp.x)+R*6.5-uTime*.22),2.4)*exp(-R*R*1.25)*(.5+b)+exp(-R*R*20.)*1.3;
 c+=side*arm*mix(vec3(1.05,.86,.62),vec3(.46,.42,1.05),clamp(R*1.1,0.,1.))*1.15;
 float vein=1.-smoothstep(0.,.05,abs(vRest.y-.02-.12*sin(vRest.z*1.3)-.07*noise(vRest*3.)));c+=vein*(1.-pale)*smoothstep(-5.6,-1.2,-abs(vRest.z+1.6)-1.2)*(.25+.9*pow(.5+.5*sin(vRest.z*2.2+uTime*1.6),4.))*vec3(.4,.9,1.);
 // Luminous speckles along the dorsal ridge like plankton under glass.
 vec2 reef=vRest.zy*vec2(5.,9.);float spot=hash(vec3(floor(reef),6.));
 c+=vec3(.34,.97,1.)*step(.68,spot)*smoothstep(.02,.6,vRest.y)*(1.-smoothstep(.04,.19,length(fract(reef)-.5)))*(.68+.32*sin(spot*12.+uTime));
 c+=rim*vec3(.32,.72,1.)*1.05+pow(1.-face,6.)*vec3(.7,.5,1.);
 if(vTone.r>.78&&vTone.b>.95)c=vec3(.92,1.,1.);if(vTone.b<.03)c=vec3(.012,.018,.06)+pow(1.-face,3.)*vec3(.2,.3,.6);
 gl_FragColor=vec4(c,uAlpha*(.90+.10*rim));}`;
const dustV=`attribute vec4 grain;uniform float uPx;varying float vA,vPick;void main(){vec4 m=viewMatrix*vec4(position,1.);vA=grain.x;vPick=grain.z;gl_Position=projectionMatrix*m;gl_PointSize=vA<.01?0.:clamp(grain.y*uPx/-m.z,1.5,uPx*.05);}`;
const dustF=`uniform vec3 uOne,uTwo;varying float vA,vPick;void main(){vec2 q=gl_PointCoord-.5;float l=length(q),k=pow(max(0.,1.-l*2.),2.6)+max(1.-smoothstep(0.,.03,abs(q.x)),1.-smoothstep(0.,.03,abs(q.y)))*pow(max(0.,1.-l*2.),2.)*step(.6,vPick);if(k*vA<.01)discard;gl_FragColor=vec4(mix(mix(uOne,uTwo,vPick),vec3(1.),pow(max(0.,1.-l*3.),2.)),min(1.,k*vA));}`;

// One creature as a mesh whose points follow a line in space.
function creature(parts,material,{pivot=null,reach}){
 let n=0,m=0;for(const g of parts){n+=g.attributes.position.count;m+=g.index.count}
 const rest=new Float32Array(n*3),nor=new Float32Array(n*3),rgb=new Float32Array(n*3),flag=new Uint8Array(n),index=n>65535?new Uint32Array(m):new Uint16Array(m);let at=0,to=0;
 for(const [i,g] of parts.entries()){rest.set(g.attributes.position.array,at*3);nor.set(g.attributes.normal.array,at*3);rgb.set(g.attributes.color.array,at*3);flag.fill(i,at,at+g.attributes.position.count);for(const x of g.index.array)index[to++]=x+at;at+=g.attributes.position.count;g.dispose()}
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage),dir=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pos);g.setAttribute('normal',dir);g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setAttribute('rest',new T.BufferAttribute(rest,3));g.setIndex(new T.BufferAttribute(index,1));g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);g.boundingBox=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4));
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.visible=false;
 const count=49,frames=new Float32Array(count*12),p=new T.Vector3(),q=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),[front,back]=reach;
 return {
  mesh,frames,count,
  // line(d,out): the place d units behind the nose. bend(point): a last turn of
  // fins, given the straight point. open: how wide the jaw is.
  pose(line,scale,{open=0,roll=0,bend=null}={}){
   const step=(front+back)/(count-1),ca=Math.cos(open),sa=Math.sin(open);
   for(let i=0;i<count;i++){
    const d=i*step*scale;line(d-.3*scale,p);line(d+.3*scale,q);z.copy(p).sub(q).normalize();line(d,p);
    y.set(0,1,0);x.crossVectors(y,z).normalize();y.crossVectors(z,x);if(roll){const c=Math.cos(roll),s=Math.sin(roll);q.copy(x);x.multiplyScalar(c).addScaledVector(y,s);y.multiplyScalar(c).addScaledVector(q,-s)}
    frames.set([p.x,p.y,p.z,x.x,x.y,x.z,y.x,y.y,y.z,z.x,z.y,z.z],i*12)
   }
   const P=pos.array,N=dir.array,F=frames,stiff=front/step;
   for(let v=0;v<n;v++){
    const o=v*3;let a=rest[o],b=rest[o+1],c=rest[o+2],e=nor[o],f=nor[o+1],h=nor[o+2];
    if(flag[v]&&pivot){const u=b-pivot[1],w=c-pivot[2];b=pivot[1]+u*ca-w*sa;c=pivot[2]+u*sa+w*ca;const m=f*ca-h*sa;h=f*sa+h*ca;f=m}
    if(bend){const r=bend(a,b,c);b+=r}
    let i=clamp((front-c)/step,0,count-1.001),along=0;
    // In front of the neck everything hangs on the one frame of the neck.
    if(pivot&&c>0){i=stiff;along=c*scale}
    const j=i|0,u=i-j,A=j*12,B=A+12,l=k=>F[A+k]+(F[B+k]-F[A+k])*u;
    if(!along)along=(front-c-i*step)*-scale;
    a*=scale;b*=scale;const xx=l(3),xy=l(4),xz=l(5),yx=l(6),yy=l(7),yz=l(8),zx=l(9),zy=l(10),zz=l(11);
    P[o]=l(0)+xx*a+yx*b+zx*along;P[o+1]=l(1)+xy*a+yy*b+zy*along;P[o+2]=l(2)+xz*a+yz*b+zz*along;
    N[o]=xx*e+yx*f+zx*h;N[o+1]=xy*e+yy*f+zy*h;N[o+2]=xz*e+yz*f+zz*h
   }
   pos.needsUpdate=dir.needsUpdate=true
  },
  end(){g.dispose();material.dispose()}
 }
}
// Scales on the dragon's back and rings on its belly, painted where it is lit.
function scaly(material){
 material.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 rest;varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=rest;');
  s.fragmentShader='varying vec3 vRest;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if(vRest.z<.3&&length(vRest.xy)<1.12){float w=atan(vRest.x,vRest.y),g=smoothstep(.40,.46,abs(w)/6.283);vec2 q=vec2(w*3.4,vRest.z*2.1);q.y+=.5*mod(floor(q.x),2.);vec2 f=fract(q)-.5;float d=length(vec2(f.x,f.y-.18)*vec2(1.,.86)),edge=smoothstep(.40,.56,d),ring=smoothstep(.8,.98,abs(fract(vRest.z*1.7)*2.-1.));diffuseColor.rgb*=mix(mix(1.18,.62,edge),mix(1.03,.74,ring),step(2.2,abs(w)));}`)
 };
 return material
}

// The way comes from nest-flyway.js. homes(): the land of the homes in sight, the one in
// the middle first. clock(): the time that all players share. say('dragon'|'whale'):
// time to be heard.
export function beasts({group,low,cpu,camera,homes,say,clock=serverNow}){
 let pass=null;const made={},v=new T.Vector3(),w=new T.Vector3(),sight=new T.Frustum(),lens=new T.Matrix4(),ball=new T.Sphere();
 const plain=o=>({transparent:true,depthWrite:false,fog:false,toneMapped:false,...o});
 function get(kind){
  if(made[kind])return made[kind];
  const whale=kind==='whale',parts=whale?whaleParts(low,cpu):dragonParts(low);
  const material=()=>cpu?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):whale?new T.ShaderMaterial({transparent:true,fog:false,toneMapped:false,vertexColors:true,side:T.DoubleSide,vertexShader:whaleV,fragmentShader:whaleF,uniforms:{uTime:{value:0},uAlpha:{value:1}}})
   :scaly(low?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x3a1c06}):new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.4,metalness:.16,envMapIntensity:.45,emissive:0x1c0c02}));
  const list=[creature(parts,material(),whale?{reach:[2.95,6.9]}:{reach:[3.4,long+3.4],pivot:[0,-.07,.68]})];
  if(whale)for(const p of pod.slice(1,low||cpu?2:4))list.push(creature(whaleParts(true,cpu,p.s<.6),material(),{reach:[2.95,6.9]}));
  for(const c of list){c.mesh.renderOrder=1;group.add(c.mesh)}
  let dust=null;
  if(!cpu){
   const n=low?60:whale?300:170,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('grain',new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage));
   const mesh=new T.Points(g,new T.ShaderMaterial(plain({blending:whale?T.AdditiveBlending:T.NormalBlending,vertexShader:dustV,fragmentShader:dustF,uniforms:{uPx:{value:600},uOne:{value:new T.Color().setRGB(...whale?[.45,.75,1]:[1,.72,.22])},uTwo:{value:new T.Color().setRGB(...whale?[.85,.6,1]:[1,.38,.12])}}})));
   mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.renderOrder=5;mesh.visible=false;group.add(mesh);dust={mesh,n,next:0,owed:0,life:new Float32Array(n),move:new Float32Array(n*3)}
  }
  return made[kind]={list,dust}
 }
 // Homes that went out of sight stay on the way until the flight ends.
 const lay=()=>{const list=homes(),P=pass;P.known=[...list,...P.known.filter(o=>list.every(h=>Math.abs(h.x-o.x)>12))];P.way=flyway(P.known,{front:list[0].d/2,at:P.at,turned:P.turned,kind:P.kind,course:P.course})};
 // Seconds before or after the head passes the home that the flight is timed by.
 const moment=()=>(clock()-pass.time)/1000*pass.pace;
 function hide(){if(!pass)return;const q=made[pass.kind];if(q){for(const c of q.list)c.mesh.visible=false;if(q.dust){q.dust.mesh.visible=false;q.dust.life.fill(0)}}pass=null}
 const lengths={dragon:27,whale:24};
 function seen(){
  const P=pass,size=flights[P.kind].size,body=lengths[P.kind]*size;camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  P.way.place(P.way.along(headAt(P.kind,moment()))-body*.45,ball.center);ball.radius=body*.62+3;return sight.intersectsSphere(ball)
 }
 return {
  // Does the picture change? Out of sight nothing has to be drawn.
  get busy(){return !!pass&&seen()},get now(){return pass},
  // time: when it passes the home at `at`. pace: faster when they come very often.
  start(kind,{turned=false,time=clock(),at=0,pace=1,course=null}={}){hide();pass={kind,turned,time,at,pace,course,known:[],said:flights[kind].calls.map(()=>false)};lay()},
  stop:hide,
  // Other homes came into sight.
  relay(){if(pass)lay()},
  // The player crossed a bridge: everything stands dx further to the left now.
  moved(dx){if(pass){pass.at-=dx;pass.known=pass.known.map(h=>({...h,x:h.x-dx}))}},
  // As in nest-river.js. Seen from outside, with the homes behind it.
  view(to,from,tall){
   if(!pass)return null;
   const P=pass,s=moment(),end=halfTime[P.kind],size=flights[P.kind].size,whale=P.kind==='whale',d=whale?tall?31:25:tall?33:19,head=P.way.along(headAt(P.kind,s));if(Math.abs(s)>end-2.5)return null;
   P.way.place(head+3,from,w).addScaledVector(w,d);P.way.place(head-(whale?tall?2.7:7:lengths.dragon*size*.45),to);from.y=to.y+d*.2;return (end-2.5-s)/P.pace
  },
  // Several times a second, also while nothing is drawn.
  tick(){
   if(!pass)return;const s=moment(),{calls}=flights[pass.kind];
   if(s>halfTime[pass.kind]){hide();return}
   calls.forEach((at,i)=>{if(!pass.said[i]&&s>=at){pass.said[i]=true;if(s-at<1.3)say?.(pass.kind)}})
  },
  update(dt,t,{px=600,still=false}={}){
   if(!pass)return;
   const P=pass,q=get(P.kind),s=moment(),end=halfTime[P.kind];if(Math.abs(s)>end){for(const c of q.list)c.mesh.visible=false;return}
   // Far away it comes out of the distance and goes back into it.
   const {size,calls}=flights[P.kind],k=P.small=size*Math.max(.02,ease(s,-end,-end+2.4)*(1-ease(s,end-2.4,end))),head=P.way.along(headAt(P.kind,s)),out=P.turned?-1:1,time=s+60,whale=P.kind==='whale',wave=still?.4:1;
   if(whale){
    q.list.forEach((c,i)=>{
     const p=pod[i],z=k*p.s,lag=p.lag*k,low1=p.y*k,near=p.near*k,beat=time*p.beat+i*1.9;
     const line=(d,to)=>{const x=head-lag-d,f=clamp(d/(9*z));P.way.place(x,to,w);to.addScaledVector(w,near+Math.sin(x*.05/k+i)*.8*k);to.y+=low1+Math.sin(x/(6.4*k)*.8)*.75*k*wave+Math.sin(beat-d/z*.34)*z*(.05+.72*f*f)*wave;return to};
     c.pose(line,z,{roll:-out*.5+Math.sin(time*.5+i)*.12*wave,bend:(x,y,z)=>{const r=Math.abs(x),tip=clamp((-4.4-z)/.8);return (r>1.02?Math.sin(beat*.8+.6+Math.min(0,z)*.35)*(r-1.02)*.42*clamp((z+4.4)/2.6):0)*wave+r*Math.sin(beat-1.9+(z+5)*.3)*.16*tip*wave}});
     c.mesh.visible=true;if(!cpu){const m=c.mesh.material.uniforms;m.uTime.value=t%3600+i*40;m.uAlpha.value=ease(s,-end,-end+4)*(1-ease(s,end-4,end))}
    })
   }else{
    const c=q.list[0],open=Math.max(...calls.map(at=>ease(s-at,0,.22)*(1-ease(s-at,2,2.8))));
    const line=(d,to)=>{const x=head-d,f=ease(d,0,5*k)*.75+.25;P.way.place(x,to,w);to.addScaledVector(w,Math.sin(x/(4.6*k)+1-time*.5)*1.6*k*f*wave);to.y+=Math.sin(x/(3.5*k)-time*.9)*2.1*k*f*wave;return to};
    c.pose(line,k,{open:.09+.62*open,roll:-out*.3+Math.sin(time*.8)*.22*wave});c.mesh.visible=true;P.open=open
   }
   if(q.dust)trail(q,P,dt,px)
  },
  end(){hide();for(const q of Object.values(made)){for(const c of q.list){c.mesh.removeFromParent();c.end()}if(q.dust){q.dust.mesh.removeFromParent();q.dust.mesh.geometry.dispose();q.dust.mesh.material.dispose()}}}
 };
 // Sparks fall from the body and stay behind for a while; a roar blows more of them.
 function trail(q,P,dt,px){
  const {mesh,n,life,move}=q.dust,pos=mesh.geometry.attributes.position,grain=mesh.geometry.attributes.grain,k=P.small,whale=P.kind==='whale',hold=whale?4.2:2.4;q.dust.owed+=dt*n/hold*.9;
  mesh.visible=true;mesh.material.uniforms.uPx.value=px;
  while(q.dust.owed>1){
   q.dust.owed--;const i=q.dust.next=(q.dust.next+1)%n,c=q.list[whale&&i%3===0?i%q.list.length:0],F=c.frames,breath=!whale&&P.open>.4&&i%2,j=breath?0:Math.floor((whale?.1+.85*Math.random():.06+.94*Math.random())*(c.count-1)),o=j*12,s=k*(whale?pod[q.list.indexOf(c)].s:1),r=Math.random()*tau,out=breath?.25:whale?1.1:.8,X=Math.cos(r)*out*s,Y=Math.sin(r)*out*s;
   pos.setXYZ(i,F[o]+F[o+3]*X+F[o+6]*Y,F[o+1]+F[o+4]*X+F[o+7]*Y,F[o+2]+F[o+5]*X+F[o+8]*Y);life[i]=hold*(.55+.45*Math.random());const go=breath?(7+5*Math.random())*k:.35*k*Math.random();
   v.set(F[o+9]*go+F[o+3]*X*.5+F[o+6]*Y*.5,F[o+10]*go+F[o+4]*X*.5+F[o+7]*Y*.5-(breath?1.5*k:0),F[o+11]*go+F[o+5]*X*.5+F[o+8]*Y*.5).toArray(move,i*3);grain.setXYZW(i,0,(breath?.9:.34+.5*Math.random())*k,Math.random(),life[i])
  }
  for(let i=0;i<n;i++){
   if(life[i]<=0){if(grain.getX(i))grain.setX(i,0);continue}
   life[i]-=dt;const u=clamp(life[i]/grain.getW(i));pos.setXYZ(i,pos.getX(i)+move[i*3]*dt,pos.getY(i)+(move[i*3+1]-(whale?0:.25*k))*dt,pos.getZ(i)+move[i*3+2]*dt);grain.setX(i,Math.max(0,Math.min(1,u*2.2)*Math.min(1,(1-u)*8+.15)*(.75+.25*Math.sin(life[i]*9+i))))
  }
  pos.needsUpdate=grain.needsUpdate=true
 }
}
