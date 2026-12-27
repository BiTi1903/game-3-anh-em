import * as T from './three.module.min.js?v=a9c3e841e840';
import {kit} from './nest-kit.js?v=a9c3e841e840';
import {serverNow} from './clock.js?v=a9c3e841e840';
import {chance,climate,courseOf,trailAt} from './nest-weather.js?v=a9c3e841e840';
import {flyway} from './nest-flyway.js?v=a9c3e841e840';
// A river of light runs through the sky around the homes, each time on another side, and a herd gallops along on
// it: the Milky Way with animals of stars at night, a band of rainbow cloud with
// animals of pearl by day. Like the dragon it follows the street and the clock, so
// everybody sees the same animals in the same place.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
const reach=132,wide=5.1,pace=7.2,lean=.62;
// ---- Animals ---------------------------------------------------------------------
// Nose to +z, feet at 0. A part is a shape with its limb: 0 the body, 1 to 4 the legs
// (front left, front right, back left, back right), 5 the head, 6 the tail, and the
// point (y,z) that it turns around.
const kinds={
 stag:{n:5,size:1.12,body:[[1.02,.1,1.52,.2],[.82,.3,1.5,.36],[.35,.33,1.42,.36],[-.3,.29,1.42,.31],[-.78,.31,1.44,.33],[-1.05,.13,1.46,.17]],leg:.09,neck:[[.78,1.58,.23],[1.12,2.02,.15],[1.3,2.34,.12]],head:[1.45,2.42,.36,.145],ears:.3,antlers:true,tail:.28},
 horse:{n:4,size:1.18,body:[[1.0,.13,1.5,.24],[.8,.35,1.46,.4],[.3,.37,1.4,.41],[-.35,.35,1.41,.38],[-.85,.37,1.45,.39],[-1.12,.15,1.46,.2]],leg:.115,neck:[[.76,1.6,.3],[1.08,2.0,.2],[1.3,2.32,.15]],head:[1.5,2.34,.46,.165],ears:.2,mane:true,horn:true,tail:1.25},
 fox:{n:4,size:.98,body:[[.82,.1,.86,.16],[.62,.24,.86,.27],[.2,.24,.84,.25],[-.3,.21,.86,.22],[-.62,.23,.88,.24],[-.82,.1,.9,.13]],leg:.075,neck:[[.66,.95,.2],[.86,1.14,.16],[.94,1.22,.15]],head:[1.12,1.26,.38,.19],ears:.36,brush:true},
 lion:{n:3,size:1.2,body:[[.95,.14,1.08,.22],[.74,.36,1.08,.38],[.2,.34,1.05,.34],[-.38,.3,1.06,.3],[-.8,.32,1.08,.33],[-1.02,.13,1.1,.18]],leg:.13,neck:[[.76,1.2,.3],[.98,1.4,.24],[1.06,1.46,.22]],head:[1.24,1.48,.36,.25],ears:.16,crown:true,tuft:true}
};
const pale=0xf4ecff,deep=0x5a62d8;
function animal(q,low){
 const parts=[],part=(limb,y,z,draw)=>{const k=kit(5,low?.6:1);draw(k);parts.push([k.finish(false).solid,limb,y,z])},b=q.body,legThick=q.leg,hip=Math.min(...b.map(r=>r[2]))-.06;
 const at=(w,j)=>{const x=w*(b.length-1),i=Math.min(b.length-2,x|0),f=x-i,A=b[Math.max(0,i-1)][j],B=b[i][j],C=b[i+1][j],D=b[Math.min(b.length-1,i+2)][j];return .5*(2*B+(C-A)*f+(2*A-5*B+4*C-D)*f*f+(3*B-A-3*C+D)*f*f*f)};
 // Mane and tail are locks of hair, thin at the end.
 const lock=(k,points,r,c)=>k.tube(points,r,c,{steps:low?5:8,s:low?4:5,end:.006});
 part(0,0,0,k=>k.weave((u,w)=>{const a=u*tau,W=(1-(2*w-1)**8)**.5;return [Math.sin(a)*at(w,1)*W,at(w,2)+Math.cos(a)*at(w,3)*W,at(w,0)]},low?10:16,low?12:20,deep,true));
 for(const [i,[x,z]] of [[1,b[1][0]-.05],[-1,b[1][0]-.05],[1,b[4][0]+.02],[-1,b[4][0]+.02]].entries())part(i+1,hip,z,k=>{
  const X=x*(b[1][1]*.62),back=i>1;
  k.tube([[X,hip+.12,z+(back?-.02:0)],[X,hip*.72,z+(back?.1:-.02)],[X,hip*.45,z+(back?-.1:.03)],[X,.1,z+(back?-.02:.0)]],legThick*1.75,deep,{steps:low?6:10,s:low?6:8,end:legThick*.62});
  k.cyl(X,0,z+(back?-.02:0),legThick*1.02,.13,[pale,'glow'],{top:legThick*.72,s:8})
 });
 part(5,q.neck[0][1],q.neck[0][0],k=>{
  const [hz,hy,hl,hr]=q.head;
  k.tube([[0,q.neck[0][1]-.1,q.neck[0][0]-.12],...q.neck.map(([z,y])=>[0,y,z]),[0,hy,hz-.05]],q.neck[0][2]*1.05,deep,{steps:low?7:12,s:low?8:12,end:q.neck.at(-1)[2]});
  k.ball(0,hy,hz-.02,hr,hr*1.02,hr*1.18,deep,low?9:14);
  k.tube([[0,hy-.01,hz+.02],[0,hy-hl*.18,hz+hl*.55],[0,hy-hl*.26,hz+hl]],hr*.82,deep,{steps:6,s:low?7:10,end:hr*.46});k.ball(0,hy-hl*.27,hz+hl,hr*.5,hr*.45,hr*.42,[pale,'glow'],8);
  for(const x of [-1,1]){
   k.ball(x*hr*.82,hy+hr*.12,hz+hr*.62,hr*.17,hr*.22,hr*.2,[pale,'glow'],7);
   k.face([[x*hr*.35,hy+hr*.7,hz-hr*.1],[x*hr*1.02,hy+hr*.62,hz-hr*.3],[x*hr*1.1,hy+hr*.7+q.ears,hz-hr*.35]],pale,true);
   if(q.antlers){
    const c=[pale,'glow'],o=[x*.07,hy+hr*.8,hz-.03];
    k.tube([o,[x*.3,hy+.55,hz-.22],[x*.52,hy+.92,hz-.2],[x*.46,hy+1.25,hz+.02]],.042,c,{steps:low?6:10,s:5,end:.014});
    for(const [t,y,z,X] of [[.24,.42,.2,.22],[.42,.76,.22,.5],[.5,1.0,-.42,.74]])k.tube([[x*t,hy+y,hz-.2],[x*(t+X)/2*1.05,hy+y+.12,hz-.2+z*.5],[x*X,hy+y+.32,hz-.2+z]],.03,c,{steps:5,s:4,end:.01});
    for(const [X,y,z] of [[.46,1.27,.02],[.22,.76,0],[.5,1.1,.02],[.74,1.34,-.62]])k.ball(x*X,hy+y,hz+z,.055,.055,.055,c,6)
   }
  }
  if(q.horn)k.rod(0,hy+hr*.8,hz+.1,0,hy+.78,hz+.42,.055,[pale,'glow'],{top:.006,s:6});
  if(q.mane){const line=[[hz+.06,hy+.16],...q.neck.slice().reverse().map(([z,y,r])=>[z-r*.7,y+.08]),[.42,1.84]],n=low?9:17;for(let i=0;i<n;i++){const u=i/(n-1)*(line.length-1),j=Math.min(line.length-2,u|0),f=u-j,z=line[j][0]+(line[j+1][0]-line[j][0])*f,y=line[j][1]+(line[j+1][1]-line[j][1])*f,l=.8+.25*Math.sin(i*2.3),x=(i%3-1)*.07;lock(k,[[x*.4,y-.08,z+.06],[x*1.4,y+.2*l,z-.16*l],[x*2.4,y+.2*l,z-.62*l],[x*3.4,y+.04+.1*Math.sin(i),z-1.15*l]],.085,i%2?[pale,'glow']:0x9fc8ff)}}
  if(q.crown)for(let ring=0;ring<3;ring++)for(let i=0,n=low?8:13;i<n;i++){const a=i/n*tau+ring*.25,r=.2+ring*.05,l=.3+.08*Math.sin(i*3.1)+ring*.09,X=Math.sin(a),Y=Math.cos(a),z=hz-.02-ring*.16;lock(k,[[X*r,hy+Y*r,z],[X*(r+l*.6),hy+Y*(r+l*.6),z-.04],[X*(r+l),hy+Y*(r+l)*.95-.04,z-.24-ring*.08]],.1,ring%2?0x9fc8ff:[pale,'glow'])}
 });
 const [tz,,ty]=b.at(-1);part(6,ty+.05,tz+.1,k=>{
  if(q.brush)k.weave((u,w)=>{const a=u*tau,r=.2*Math.sin(Math.PI*w**.75)**.8+.012;return [Math.sin(a)*r,ty+.05+.42*w+Math.cos(a)*r,tz+.08-1.05*w]},low?8:12,low?8:14,deep,true);
  else if(q.tuft){k.tube([[0,ty+.05,tz+.08],[0,ty+.22,tz-.42],[0,ty+.02,tz-.85],[0,ty+.2,tz-1.15]],.05,deep,{steps:10,s:5,end:.03});k.ball(0,ty+.24,tz-1.22,.1,.1,.17,[pale,'glow'],8)}
  else for(let i=0,n=q.tail>1?low?6:12:3;i<n;i++){const l=q.tail*(.8+.25*Math.sin(i*1.9)),x=(i%5-2)*.04;lock(k,[[x*.4,ty+.06,tz+.12],[x*1.5,ty+.2,tz-.2*l],[x*2.8,ty+.05,tz-.62*l],[x*(3.4+Math.sin(i)),ty-.28*l+.05*(i%4),tz-1.05*l]],q.tail>1?.095:.08,i%2?[pale,'glow']:0x9fc8ff)}
 });
 let n=0,m=0;for(const [g] of parts){n+=g.attributes.position.count;m+=g.index.count}
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),rgb=new Float32Array(n*3),limb=new Float32Array(n*3),index=new Uint16Array(m);let v=0,i=0;
 for(const [g,l,y,z] of parts){pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3);rgb.set(g.attributes.color.array,v*3);const c=g.attributes.position.count;for(let a=0;a<c;a++)limb.set([l,y,z],(v+a)*3);for(const x of g.index.array)index[i++]=x+v;v+=c;g.dispose()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setAttribute('limb',new T.BufferAttribute(limb,3));g.setIndex(new T.BufferAttribute(index,1));return g
}
// The gallop: legs swing around the hip and fold at the knee, back and head rock.
const herdV=`attribute vec3 limb;attribute vec4 beast;varying vec3 vRest,vNor,vEye,vTone;varying float vShow;uniform float uTime;
vec2 spin(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;return c+vec2(p.x*k-p.y*s,p.x*s+p.y*k);}
void main(){vec3 p=position,n=normal;float t=uTime*beast.y+beast.x,l=limb.x;vec2 yz=p.yz,nz=n.yz;
 if(l>.5&&l<4.5){float back=step(2.5,l),off=(l<1.5?0.:l<2.5?.55:l<3.5?3.0:3.5),a=sin(t+off)*mix(.78,.72,back)+mix(-.05,.12,back),knee=limb.y*.52,fold=max(0.,sin(t+off+1.9))*mix(1.35,-1.15,back)*(1.-smoothstep(knee-.08,knee+.08,yz.x));
  yz=spin(yz,vec2(knee,limb.z),fold);nz=spin(nz,vec2(0.),fold);yz=spin(yz,limb.yz,-a);nz=spin(nz,vec2(0.),-a);}
 else if(l>4.5&&l<5.5){float a=.13*sin(t+2.4)+.02;yz=spin(yz,limb.yz,a);nz=spin(nz,vec2(0.),a);}
 else if(l>5.5){float far=max(0.,limb.z-yz.y);yz.x+=sin(t*.5-far*2.6)*.13*far;p.x+=sin(t*.35-far*2.)*.16*far;}
 float rock=.085*sin(t+.6);yz=spin(yz,vec2(1.2,0.),rock);nz=spin(nz,vec2(0.),rock);yz.x+=.17*max(-.35,sin(t+4.4));
 p=vec3(p.x,yz);n=vec3(n.x,nz);vRest=position*1.4+beast.x;vTone=color;vShow=beast.z;
 vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);vNor=normalize(normalMatrix*mat3(instanceMatrix)*n);vEye=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const noise=`float hash(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.)),f.x),f.y),f.z);}`;
const herdF=`varying vec3 vRest,vNor,vEye,vTone;varying float vShow;uniform float uTime,uDay;${noise}
void main(){vec3 n=normalize(vNor);if(!gl_FrontFacing)n=-n;float face=clamp(dot(n,vEye),0.,1.),rim=pow(1.-face,2.),lit=.5+.5*n.y,a=noise(vRest*1.3+uTime*.12),b=noise(vRest*3.1-uTime*.1),pale=smoothstep(.55,.8,vTone.r);
 vec3 c=mix(vec3(.08,.12,.39),vec3(.16,.34,.69),lit)+smoothstep(.42,.85,a)*(.4+b)*vec3(.5,.16,.7)+smoothstep(.55,.95,1.-a)*vec3(.03,.4,.6)*(.3+b);
 vec3 cell=vRest*5.5,id=floor(cell);float s=hash(id),near=length(fract(cell)-.5-(vec3(hash(id+3.),hash(id+5.),hash(id+7.))-.5)*.5);
 c+=step(.74,s)*(1.-smoothstep(.04,.2,near))*(.6+.4*sin(uTime*(1.5+3.*fract(s*37.))+s*90.))*vec3(1.4);
 c+=vec3(.17,.055,.095)*(.5+.5*sin(vRest.y*.95+vRest.z*.45));
 c=mix(c,mix(vec3(.62,.8,1.15),vTone*1.25,.45),pale*.86)+rim*vec3(.32,.72,.98);
 vec3 d=mix(vec3(.36,.48,.79),vec3(.99,.955,.99),lit)+smoothstep(.45,.8,a)*vec3(.05,-.05,.02)+.12*(.5+.5*cos(6.283*(vRest.y*.35+vRest.z*.22+vec3(0.,.33,.67))));d=mix(d,vec3(1.,.86,.52)*(.8+.3*lit),pale*.8)+rim*vec3(.25,.20,.09);
 gl_FragColor=vec4(mix(c,d,uDay),vShow*mix(.94,.96,uDay));}`;
// ---- The river -------------------------------------------------------------------
// The gas of it is a picture that repeats without a seam, drawn once: a phone reads it
// far faster than it could reckon the noise for every point.
function gas(){
 const n=256,out=new Uint8Array(n*n*4),grid=new Float32Array(64*64);let roll=77;for(let i=0;i<grid.length;i++){roll=roll*16807%2147483647;grid[i]=roll/2147483647}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let v=0;for(let o=0,k=.5,f=8;o<4;o++,k*=.5,f*=2){const X=x/n*f,Y=y/n*f,i=X|0,j=Y|0,a=soft(X-i),b=soft(Y-j),g=(p,q)=>grid[(q%f%64)*64+(p%f+o*17)%64];v+=k*((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b)}
  const at=(y*n+x)*4;out[at]=out[at+1]=out[at+2]=v*255;out[at+3]=255
 }
 const t=new T.DataTexture(out,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
const bandV='attribute vec2 run;varying vec2 vRun;varying float vFar;void main(){vRun=run;vec4 m=modelViewMatrix*vec4(position,1.);vFar=-m.z;gl_Position=projectionMatrix*m;}';
const bandF=`varying vec2 vRun;varying float vFar;uniform float uTime,uDay,uShow;${noise}
uniform sampler2D uGas;float cloud(vec2 p,float t){return texture2D(uGas,p*.125+vec2(t*.05,t*.11)).r;}
void main(){float s=vRun.x,v=vRun.y,ends=1.-smoothstep(.72,1.,abs(s)/${reach}.);vec2 q=vec2((s-uTime*2.6)*.16,v*1.5);
 // Three fine strands travel through a veil of opal. Premultiplied so that
 // the highlights can shine at night without washing out the daytime sky.
 float wave=sin(.105*s-uTime*.64),bend=cloud(q*.8,uTime*.03)-.47;
 float u=v+bend*.46+.08*wave,gas=cloud(q+vec2(bend*1.7,bend*2.),uTime*.05);
 float body=exp(-u*u*3.)*(1.-smoothstep(.64,1.,abs(v))),core=exp(-u*u*34.);
 float silk=0.,widthK=mix(1150.,490.,smoothstep(50.,120.,vFar));
 for(int i=0;i<3;i++){
  float a=float(i)-1.,d=u-.34*a-.065*sin(.24*s-uTime*.85+3.*a);
  silk+=exp(-d*d*widthK)*(.72+.28*cos(.38*s-uTime*1.5+a));
 }
 float h=clamp(.5+u*.72+.08*wave,0.,1.);
 vec3 fire=mix(vec3(.43,.16,.84),vec3(.04,.78,1.),h);
 vec3 night=fire*(.38+.9*gas)+vec3(.96,.35,.7)*pow(gas,3.)+vec3(.56,.78,1.)*(.23*core+.62*silk);
 vec3 pearl=mix(vec3(.46,.68,1.),vec3(.36,.95,.94),smoothstep(.05,.44,h));
 pearl=mix(pearl,vec3(1.,.87,.55),smoothstep(.4,.62,h));
 pearl=mix(pearl,vec3(.99,.56,.83),smoothstep(.62,.93,h));
 pearl=mix(pearl,vec3(1.),clamp(.12+gas*.35+silk*.56+.22*core,0.,1.));
 float sparkle=0.;
 for(int i=0;i<2;i++){
  float k=1.+float(i)*.77;vec2 g=vec2(s-uTime*(2.8+k),v*10.)*k;
  vec2 id=floor(g);float r=hash(vec3(id,k));vec2 o=fract(g)-.5-(vec2(hash(vec3(id,9.)),hash(vec3(id,4.)))-.5)*.6;
  float l=length(o);sparkle+=step(.79,r)*(1.-smoothstep(.0,.15,l))*(.62+.38*sin(uTime*(1.+3.*fract(r*57.))+r*80.));
 }
 float show=ends*body*uShow;
 gl_FragColor=show*(mix(vec4(night,.60),vec4(pearl*.87,.87),uDay)+vec4(vec3(1.,.96,.83)*sparkle,0.));}`;
const dustV=`attribute vec4 grain;varying float vA,vPick;uniform float uPx;void main(){vec4 m=viewMatrix*vec4(position,1.);vA=grain.x;vPick=grain.z;gl_Position=projectionMatrix*m;gl_PointSize=vA<.01?0.:clamp(grain.y*uPx/-m.z,1.5,uPx*.03);}`;
const dustF=`uniform float uDay;varying float vA,vPick;void main(){vec2 q=gl_PointCoord-.5;float l=length(q),k=pow(max(0.,1.-l*2.),2.4)+max(1.-smoothstep(0.,.03,abs(q.x)),1.-smoothstep(0.,.03,abs(q.y)))*pow(max(0.,1.-l*2.),2.)*step(.5,vPick);k*=vA;if(k<.01)discard;vec3 c=mix(mix(vec3(.45,.75,1.),vec3(1.,.7,.95),vPick),mix(vec3(1.,.9,.5),vec3(1.),vPick),uDay);gl_FragColor=vec4(c*min(1.,k),min(1.,k)*uDay*.8);}`;

// Software mode cannot draw instanced geometry or shaders. Share one tiny
// model per species and a pair of swinging leg assemblies per runner.
function simpleAnimal(q){
 const k=kit(5,.5),legs=kit(6,.5),y=q.body[2][2],z=q.body[1][0],c=0x958bf3;
 k.ball(0,y,0,.35,.36,z*1.3,c,7);
 const [head,h,r,w]=q.head;
 k.rod(0,y,z*.7,0,h,head-.15,.23,c,{top:.14,s:5});
 k.ball(0,h,head,w,w,r,0xffedd8,6);
 for(const side of [-1,1]){
  const tall=q.antlers?.68:q.ears;
  k.rod(.09*side,h,head-.12,.26*side,h+tall,head-.29,.08,pale,{top:.01,s:4});
  legs.rod(.14*side,0,z*side,.14*side,-y,z*side,.13,c,{top:.055,s:4})
 }
 k.rod(0,y,-z,0,y+.22,-z-.85,q.brush?.24:.13,pale,{top:.02,s:5});
 return [k.finish(false).solid,legs.finish(false).solid]
}
// homes(): the land in sight, the home in the middle first. anchor(): where the home
// stands that everybody measures from.
export function river({group,low,cpu=false,homes,anchor,camera,clock=serverNow}){
 const time={value:0},day={value:0},show={value:0},blend={transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
 const N=low?72:128,g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(N*6),3).setUsage(T.DynamicDrawUsage),run=new Float32Array(N*4),idx=[];
 for(let i=0;i<N;i++){const s=(i/(N-1)*2-1)*reach;run.set([s,-1,s,1],i*4);if(i)idx.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)}
 g.setAttribute('position',pos);g.setAttribute('run',new T.BufferAttribute(run,2));g.setIndex(idx);
 const mist=cpu?null:gas();
 const band=new T.Mesh(g,cpu?new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true}):new T.ShaderMaterial({...blend,side:T.DoubleSide,vertexShader:bandV,fragmentShader:bandF,uniforms:{uTime:time,uDay:day,uShow:show,uGas:{value:mist}}}));
 if(cpu){
  const colors=[];
  for(let i=0;i<N;i++)for(const c of [0x75dfff,0xe3acff])colors.push(...new T.Color(c).toArray());
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 }
 const root=new T.Group();root.visible=false;group.add(root);const add=(o,order)=>{o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=order;root.add(o);return o};add(band,-1);
 // How many of each kind there are.
 const herds=low?3:4,long=reach*2,stock=[],meshes=[];let strewn=null;
 let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 function* make(){
  for(const [name,q] of Object.entries(kinds)){
   const n=(low?Math.ceil(q.n/2):q.n)*herds;
   if(cpu){
    const [body,legs]=simpleAnimal(q);
    for(let i=0;i<n;i++){
     const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide});
     const mesh=add(new T.Mesh(body,mat),0);
     for(const side of [-1,1]){
      const pair=new T.Mesh(legs,mat);pair.position.y=q.body[2][2];pair.rotation.y=side<0?Math.PI:0;pair.raycast=()=>{};mesh.add(pair)
     }
     mesh.visible=false;
     stock.push({mesh,size:q.size*(1.13+.26*rnd()),phase:rnd()*tau,beat:7.6/Math.sqrt(q.size)*(.94+.12*rnd())})
    }
    yield;continue
   }
   const shape=animal(q,low),beast=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);shape.setAttribute('beast',beast);
   const mesh=add(new T.InstancedMesh(shape,new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,fog:false,toneMapped:false,vertexShader:herdV,fragmentShader:herdF,uniforms:{uTime:time,uDay:day}}),n),0);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   for(let i=0;i<n;i++)stock.push({mesh,beast,size:q.size*(1.13+.26*rnd()),phase:rnd()*tau,beat:7.6/Math.sqrt(q.size)*(.94+.12*rnd()),name});
   meshes.push(mesh);yield
  }
 }
 const making=make();let made=false;
 // Every pass strews them anew along the whole river: alone, in pairs or a few
 // together, in five lanes. Whoever shares a lane runs equally fast.
 function strew(n){
  const list=stock.map((a,i)=>[chance(n*61+i),a]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),step=long/list.length;
  list.forEach((a,i)=>{const lane=(i*2+n%5+5)%5;a.back=(i+.9*chance(n*67+i)+(i%3?0:.55))*step;a.off=(lane-2)*1.55+(chance(n*71+i)-.5)*.5;a.lane=.88+.06*((lane*3+n%5+5)%5);a.high=.9*chance(n*73+i)});strewn=n
 }
 const M=low?90:260,dg=new T.BufferGeometry(),dp=new T.BufferAttribute(new Float32Array(M*3),3).setUsage(T.DynamicDrawUsage),dgr=new T.BufferAttribute(new Float32Array(M*4),4).setUsage(T.DynamicDrawUsage);dg.setAttribute('position',dp);dg.setAttribute('grain',dgr);
 const px={value:600};if(!cpu)add(new T.Points(dg,new T.ShaderMaterial({...blend,vertexShader:dustV,fragmentShader:dustF,uniforms:{uPx:px,uDay:day}})),1);
 const dice=Float32Array.from({length:M*4},rnd);
 // ---- Where it runs ---------------------------------------------------------------
 const p=new T.Vector3(),w=new T.Vector3(),q=new T.Vector3(),up=new T.Vector3(0,1,0),across=new T.Vector3(),z=new T.Vector3(),x=new T.Vector3(),mat=new T.Matrix4(),ball=new T.Sphere(),sight=new T.Frustum(),lens=new T.Matrix4();
 let way=null,pass=null,at=null,key='',seenAt=0;
 const lift=s=>-2.2+1.28*Math.sin(s*.066+pass.phase)+.55*Math.sin(s*.135-pass.phase);
 function point(s,p,w){
  way.place(s,p,w);p.y+=lift(s);return p
 }
 function lay(){
  way=flyway(homes(),{front:homes()[0].d/2,at,kind:'river',turned:pass.turned,course:courseOf(pass.n)});
  for(let i=0;i<N;i++){const s=run[i*4];point(s,p,w);across.copy(w).multiplyScalar(Math.cos(lean)).addScaledVector(up,Math.sin(lean));for(const [j,e] of [[0,-1],[1,1]])pos.setXYZ(i*2+j,p.x+across.x*e*wide,p.y+across.y*e*wide,p.z+across.z*e*wide)}
  pos.needsUpdate=true;if(cpu){g.computeVertexNormals();g.computeBoundingSphere()}
 }
 const spot=(a,t)=>((t*pace*a.lane-a.back)%long+long)%long-reach;
 return {
  root,
  // Does it move in the picture? Looked up now and then only.
  get busy(){
   if(show.value<.02||!way)return false;const now=performance.now();if(now-seenAt>400){seenAt=now;camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));root.userData.seen=[-96,-64,-32,0,32,64,96].some(s=>{point(s,ball.center);ball.radius=20;return sight.intersectsSphere(ball)})}
   return root.userData.seen
  },
  get now(){return pass},
  moved(dx){if(at!==null)at-=dx;key=''},
  // While it can be seen well: what to look at, from where, and the seconds left. The
  // camera flies along between the homes and the river, ahead of those that come and
  // slower than they run, so that one after another passes close by.
  view(to,from,tall){
   if(!way||!made||!pass||show.value<.3)return null;
   const s=(pass.age-climate.trail/2)*1.7;point(s+(tall?13:9),from,w).addScaledVector(w,tall?-11:-12);point(s-(tall?5:3),to);to.y+=1.2;from.y=Math.max(from.y,to.y)+(tall?4:3.2);return climate.trail-pass.age
  },
  // Shape everything while a loading screen is up.
  ready(){while(!making.next().done);made=true},
  // amount: how much of it can be seen, light: 0 at night, 1 by day.
  update(t,dt,{amount,light,scale}){
   const event=trailAt(clock());
   if(pass?.n!==event?.n)key='';
   pass=event;amount*=event?.alpha||0;
   show.value=amount;day.value=light;root.visible=amount>.02;if(!root.visible)return;
   if(!made)made=!!making.next().done;
   const want=anchor();at=at===null||Math.abs(want-at)>200?want:Math.abs(want-at)<.05?want:at+(want-at)*(1-Math.exp(-dt*.5));
   const now=homes().map(h=>[h.x,h.w,h.d].map(v=>v.toFixed(1))).join('|')+at.toFixed(2);if(now!==key){key=now;lay()}
   const T0=pass.age+pass.phase*8;time.value=T0;px.value=scale;
   if(!made){for(const m of meshes)m.visible=false;return}
   if(strewn!==pass.n)strew(pass.n);
   camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));for(const m of meshes)m.count=0;
   if(cpu)band.material.opacity=.58*amount;
   // Keep four out of five, rotating the gap through the species every pass.
   for(const [index,a] of stock.entries()){
    if(cpu)a.mesh.visible=false;
    if((index+pass.n)%5===0){a.s=null;continue}
    const s=a.s=spot(a,T0);point(s,p,w);ball.center.copy(p);ball.radius=9;if(!sight.intersectsSphere(ball))continue;point(s+.6,q);z.copy(q).sub(p).normalize();across.copy(w).multiplyScalar(Math.cos(lean*.7)).addScaledVector(up,Math.sin(lean*.7));
    p.addScaledVector(across,a.off);p.y+=.25+a.high;x.crossVectors(up,z).normalize();q.crossVectors(z,x);mat.makeBasis(x,q,z);
    const alpha=amount*soft(clamp((reach-Math.abs(s))/26));
    if(cpu){
     const o=a.mesh,t=T0*a.beat+a.phase;
     o.visible=true;o.material.opacity=alpha;o.position.copy(p);o.position.y+=.16*Math.sin(t);
     o.scale.setScalar(a.size);o.quaternion.setFromRotationMatrix(mat);
     o.children[0].rotation.x=.67*Math.sin(t);o.children[1].rotation.x=-o.children[0].rotation.x;
    }else{
     const i=a.mesh.count++;a.mesh.setMatrixAt(i,mat.scale(w.setScalar(a.size)).setPosition(p));
     a.beast.setXYZW(i,a.phase,a.beat,alpha,0)
    }
   }
   if(cpu)return;
   for(const m of meshes){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.beast.needsUpdate=true}
   // Sparks rise from the hooves. Each is a function of the clock and keeps no state.
   for(let i=0;i<M;i++){
    const a=stock[i%stock.length];if(a.s===null){dgr.setX(i,0);continue}
    const life=1.5+dice[i*4],age=(T0/life+dice[i*4+1])%1,s=a.s-age*life*pace*.8;if(s<-reach){dgr.setX(i,0);continue}
    point(s,p,w);p.addScaledVector(w,a.off*.8+(dice[i*4+2]-.5)*1.3).y+=.2+a.off*.45+age*(.4+1.5*dice[i*4+3]);dp.setXYZ(i,p.x,p.y,p.z);dgr.setXYZW(i,amount*Math.min(1,age*9)*(1-age),.32+.5*dice[i*4+3],dice[i*4+2],0)
   }
   dp.needsUpdate=dgr.needsUpdate=true
  },
  end(){mist?.dispose();root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.dispose?.()})}
 }
}
