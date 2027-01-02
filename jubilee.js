// The part of a celebration that stands in the 3D scene itself: a star drawn in light
// on the ground, a curtain of light that climbs around the place, stars that wind up
// along it and rockets that open above. Four draws, moved by the graphics chip from
// one clock. The renderer without a graphics chip cannot show them: fanfare.js is
// there for it. Used by Tổ Ấm, Đảo Pet and Đảo San Hô.
import * as T from './three.module.min.js?v=8775b02ae7a1';
const tau=Math.PI*2,rgb=c=>{const v=new T.Color(c).convertLinearToSRGB();return [v.r,v.g,v.b]},mix=(a,b,k)=>a+(b-a)*k;
const groundV='varying vec2 vUv;void main(){vUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const groundF=`varying vec2 vUv;uniform float uTime;uniform vec3 uGold,uTint;
float line(float d,float w){return smoothstep(w,0.,abs(d));}
void main(){float r=length(vUv),a=atan(vUv.y,vUv.x),t=uTime,turn=a+t*.25;if(r>1.)discard;
 float seen=smoothstep(r-.04,r+.06,t*1.5),off=step(0.,t)*(1.-smoothstep(4.4,5.8,t));
 float star=cos(floor(.5+turn/1.2566)*1.2566-turn)*r,ring=line(r-.62,.014)+line(r-.68,.006)+line(r-.94,.01)+line(star-.5,.012)*step(r,.62);
 float teeth=line(r-.81,.05)*smoothstep(.86,.95,cos((a-t*.18)*24.));
 float wave=0.;for(int i=0;i<3;i++){float u=fract(t*.42-float(i)*.33);wave+=line(r-u,.035)*(1.-u);}
 vec3 c=uGold*(ring+teeth)+uTint*(wave*.9+.22*pow(1.-r,1.5));
 c*=seen*off*smoothstep(1.,.93,r);gl_FragColor=vec4(c,min(.85,max(c.r,max(c.g,c.b))));}`;
const wallV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const wallF=`varying vec2 vUv;uniform float uTime;uniform vec3 uGold,uTint;
void main(){float y=vUv.y,x=vUv.x*6.2832,t=uTime,front=1.15*(1.-exp(-1.5*max(0.,t-.15)));
 float streak=.35+.65*pow(.5+.5*sin(x*22.+sin(x*5.+t)*2.),3.)*(.6+.4*sin(x*9.-t*2.));
 float body=smoothstep(front,front-.5,y)*(1.-y)*.42,edge=smoothstep(.07,0.,abs(y-front))*.9;
 float off=smoothstep(0.,.3,t)*(1.-smoothstep(2.2,4.2,t));vec3 c=mix(uGold,uTint,smoothstep(.1,.9,y+.2*sin(x*3.+t)));
 c*=(body*1.5*streak+edge*(.5+.5*streak))*off*smoothstep(1.,.8,y)*smoothstep(0.,.04,y);gl_FragColor=vec4(c,min(.8,max(c.r,max(c.g,c.b))*.8));}`;
const plateV=`attribute vec4 seed;attribute vec3 tint;uniform float uTime,uBit;uniform vec3 uBox;varying vec2 vUv;varying vec4 vC;
void main(){float w=seed.w,t=uTime-.3-w*2.2,u=t/2.6,a=seed.x*6.2832+t*2.1;vec3 p=vec3(cos(a)*uBox.x*(1.02-.3*u),uBox.y*u*(.8+.4*seed.y),sin(a)*uBox.z*(1.02-.3*u));
 float on=step(0.,t)*step(u,1.),k=uBit*(.6+.8*seed.z)*on*smoothstep(0.,.12,u)*smoothstep(1.,.6,u)*(.6+.4*sin(t*14.+w*40.));
 vec4 m=modelViewMatrix*vec4(p,1.);m.xy+=position.xy*k*2.;vUv=position.xy*2.;vC=vec4(tint,1.);gl_Position=projectionMatrix*m;}`;
const plateF='varying vec2 vUv;varying vec4 vC;void main(){vec2 p=abs(vUv);float l=length(p),s=max(0.,1.-l),c=smoothstep(.16,0.,p.x*p.y*9.)*s,g=pow(s,3.);float k=min(1.,(c*.9+g)*vC.a);gl_FragColor=vec4(mix(vC.rgb,vec3(1.),g)*k,k);}';
// A spark is a quad between two places on its way. ray.w 1 marks the climbing rocket,
// 2 the flash. `burst`: where it opens and when.
const sparkV=`attribute vec4 ray;attribute vec4 burst;attribute vec4 tint;uniform float uTime,uBit,uWide;varying vec2 vUv;varying vec4 vC;
vec3 at(float t){
 if(ray.w>.5)return vec3(burst.x*(.8+.2*t/.7),burst.y*(1.-pow(1.-clamp(t/.7,0.,1.),2.2)),burst.z);
 vec3 side=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),back=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
 float e=max(0.,t);return burst.xyz+(side*ray.x+up*ray.y+back*ray.z)*uWide*tint.w*(1.-exp(-2.7*e))-vec3(0.,uWide*.11*e*e,0.);}
void main(){float t=uTime-burst.w,life=1.9,fade,k=1.,on;vUv=position.xy*2.;vec3 c=tint.rgb;
 if(ray.w>1.5){float e=t-.7;on=step(0.,e)*step(e,.4);vec4 m=modelViewMatrix*vec4(burst.xyz,1.);m.xy+=position.xy*uWide*(1.6+4.*e)*on;vC=vec4(c*(1.-e/.4)*.55,0.);gl_Position=projectionMatrix*m;return;}
 if(ray.w>.5){fade=1.;on=step(0.,t)*step(t,.72);k=1.3;c=mix(c,vec3(1.,.95,.7),.6);}
 else{t-=.7;fade=clamp((1.-t/life)*1.8,0.,1.);on=step(0.,t)*step(t,life);if(t>.9)fade*=.45+.55*abs(sin(t*19.+ray.x*40.+ray.y*23.));}
 vec4 a=modelViewMatrix*vec4(at(t),1.),b=modelViewMatrix*vec4(at(t-.13),1.);vec2 d=a.xy-b.xy;float l=length(d);d=l>.0001?d/l:vec2(0.,1.);
 float w=uBit*k*(.5+.5*fade)*on;vec4 m=mix(b,a,position.y+.5);m.xy+=(d*(position.y*2.)+vec2(-d.y,d.x)*position.x*2.)*w;
 vC=vec4(c*fade,position.y+.5);gl_Position=projectionMatrix*m;}`;
const sparkF='varying vec2 vUv;varying vec4 vC;void main(){float s=max(0.,1.-length(vec2(vUv.x,max(0.,abs(vUv.y)-.2)/.8))),g=s*s,w=mix(.25,1.,vC.a);float e=max(vC.r,max(vC.g,vC.b));vec3 c=(vC.rgb*g*1.2+vec3(1.)*pow(s,7.)*.7*e)*w;gl_FragColor=vec4(c,min(1.,g*1.1*e*w));}';
const forms=[
 (i,n,r)=>{const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=i*2.4,k=i%4?1:.55+.1*r();return [Math.cos(a)*q*k,y*k,Math.sin(a)*q*k]},
 (i,n)=>{const a=i/n*tau,q=.062;return [16*Math.sin(a)**3*q,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*q,0]},
 (i,n)=>{const u=i/n*10,j=Math.floor(u),at=k=>{const a=k*tau/10,q=k%2?.45:1.05;return [Math.sin(a)*q,Math.cos(a)*q]},a=at(j),b=at(j+1);return [mix(a[0],b[0],u-j),mix(a[1],b[1],u-j),0]},
 (i,n)=>{const a=i/n*tau*2,k=i<n/2?1:.62;return [Math.cos(a)*k,Math.sin(a)*k*.34+Math.cos(a)*k*.3,Math.sin(a)*k*.8]}
];
export const jubileeTime=6.2;
// x, y, z: the middle of the place on the ground · w, d: half its size · h: its height ·
// wide: how large a rocket opens · bit: the size of a spark · shells: [x, y, z] of every
// rocket, in sizes of the place · wait: seconds before all of it begins.
export function jubilee(world,{low=false}={}){
 let show=null;
 function end(){if(!show)return;show.group.removeFromParent();for(const m of show.group.children){m.geometry.dispose();m.material.dispose()}show=null}
 return {
  get busy(){return !!show},end,
  start({x=0,y=0,z=0,w,d,h,wide=h*.6,bit=.12,colors=['#ffd257','#ff8fb6','#b99bff','#7fe3d0'],ground=true,wall=true,from=.5,shells,wait=0,turn=0}){
   end();let roll=7+Math.floor(performance.now())%9973;const r=()=>(roll=roll*16807%2147483647)/2147483647,clock={value:-wait},group=new T.Group(),paints=colors.map(rgb);
   const gold={value:new T.Vector3(...rgb('#ffcf5a'))},tint={value:new T.Vector3(...paints[2])};
   const add=(geometry,vertexShader,fragmentShader,uniforms={},order=6)=>{
    const m=new T.Mesh(geometry,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{uTime:clock,uGold:gold,uTint:tint,uBit:{value:bit},...uniforms},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));
    m.frustumCulled=false;m.renderOrder=order;m.raycast=()=>{};group.add(m);return m
   };
   if(ground){const m=add(new T.PlaneGeometry(2,2),groundV,groundF,{},4);m.rotation.x=-Math.PI/2;m.position.y=.09;m.scale.set(w*1.5,d*1.5,1)}
   if(wall){const g=new T.CylinderGeometry(1.06,1.12,1,72,1,true);g.translate(0,.5,0);add(g,wallV,wallF,{},5).scale.set(w,h*1.5,d)}
   const plate=()=>{const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);return g},many=(g,key,size,list)=>g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(list),size));
   {const g=plate(),n=low?110:240,seeds=[],tints=[];for(let i=0;i<n;i++){seeds.push(r(),r(),r(),r());tints.push(...paints[i%paints.length])}many(g,'seed',4,seeds);many(g,'tint',3,tints);g.instanceCount=n;add(g,plateV,plateF,{uBox:{value:new T.Vector3(w*1.08,h*1.35,d*1.08)}},7)}
   {
    const g=plate(),rays=[],bursts=[],tints=[],each=low?64:120;
    shells??=Array.from({length:low?7:11},(_,i)=>[(i%2?1:-1)*(.35+.75*r()),1.15+.75*r(),(r()-.5)*1.2]);
    shells.forEach(([sx,sy,sz],i)=>{
     const at=[sx*w,sy*h,sz*d,from+i*.3+r()*.14],form=forms[[0,2,0,1,0,3][i%6]],a=paints[i%paints.length],b=paints[(i+1+Math.floor(r()*(paints.length-1)))%paints.length],size=.8+.4*r();
     const put=(ray,c)=>{rays.push(...ray);bursts.push(...at);tints.push(...c,size)};
     put([0,0,0,1],a);put([0,0,0,2],a);for(let j=0;j<each;j++)put([...form(j,each,r),0],j%2?b:a)
    });
    many(g,'ray',4,rays);many(g,'burst',4,bursts);many(g,'tint',4,tints);g.instanceCount=rays.length/4;add(g,sparkV,sparkF,{uWide:{value:wide}},8)
   }
   group.position.set(x,y,z);group.rotation.y=turn;world.add(group);group.updateMatrixWorld(true);show={group,clock}
  },
  frame(dt){if(!show)return false;show.clock.value+=Math.min(dt,.1);if(show.clock.value>jubileeTime)end();return true}
 }
}
