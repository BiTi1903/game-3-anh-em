import * as T from './three.module.min.js?v=62770e8a33e4';

// Light around the companions and fish of the highest rank. Everything here
// moves in the shader. A frame costs one uniform and one draw call per animal.
export const five=[0xff5c93,0xffb531,0x2fd596,0x3aa6ff,0x9a68ff];
export const auraTime={value:0};

// Mother-of-pearl: the hue slides with the angle of view and small glitter
// flakes light up one after the other. Shared by every pet of one studio.
export function opal(material,{amount=.5,flakes=26,before,key=''}={}){
 const depth={value:amount},grain={value:flakes};
 material.onBeforeCompile=shader=>{
  before?.(shader);
  Object.assign(shader.uniforms,{auraTime,opalDepth:depth,opalGrain:grain});
  shader.vertexShader='varying vec3 opalAt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nopalAt=position;');
  shader.fragmentShader=`uniform float auraTime,opalDepth,opalGrain;
   varying vec3 opalAt;
   float opalHash(vec3 p){p=fract(p*vec3(.1031,.1103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float opalFace=saturate(dot(normal,geometryViewDir)),opalEdge=pow(1.-opalFace,1.7);
   float opalTurn=normal.x*.34+normal.y*.42+opalAt.y*1.3+auraTime*.09;
   vec3 opalHue=.5+.5*cos(6.2832*(opalTurn+vec3(0.,.36,.68)));
   float opalLight=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
   outgoingLight=mix(outgoingLight,(opalHue*.72+.28)*(opalLight*.7+.3),opalDepth*opalEdge);
   outgoingLight+=opalEdge*opalEdge*.16;
   vec3 opalCell=opalAt*opalGrain,opalId=floor(opalCell);
   float opalSeed=opalHash(opalId+7.);
   float opalSpot=smoothstep(.34,.05,length(fract(opalCell)-.5));
   float opalBlink=pow(max(0.,sin(auraTime*(1.3+opalSeed*1.6)+opalSeed*91.)),14.);
   outgoingLight+=step(.72,opalSeed)*opalSpot*opalBlink*(opalHue*.5+.75);
   #include <opaque_fragment>`)
 };
 material.customProgramCacheKey=()=>'opal'+key;
 return material
}

// Kinds of light. Each is a square whose corners the vertex shader places, so
// `position` stays at the centre and never widens the bounds of the animal.
const MOTE=0,GLOW=1,WHEEL=2,LOTUS=3,WAVE=4,WAKE=5;
const vertex=`
attribute vec2 corner;attribute vec4 spark;attribute vec3 look;
uniform float auraTime,burst,power;
varying vec2 at;varying float kind,hue,fade;
void main(){
 at=corner;kind=look.x;hue=look.y;fade=1.;
 float angle=spark.x,size=spark.w,k=burst;
 float open=sin(3.1416*k),unit=length(modelMatrix[0].xyz);
 vec3 p=vec3(0.,spark.z,0.);
 if(kind<.5){
  float speed=look.z,rise=fract(spark.z+auraTime*.045*speed);
  angle+=auraTime*speed;
  float r=spark.y*(1.+.07*sin(auraTime*1.7+angle*2.)+1.05*open);
  p=vec3(r*cos(angle),-.24+.72*rise+.34*open*sin(angle*3.),r*.72*sin(angle));
  fade=smoothstep(0.,.12,rise)*smoothstep(1.,.8,rise);
  size*=.62+.5*sin(auraTime*3.1+spark.x*7.)+1.1*open;
 }else if(kind>4.5){
  float run=fract(spark.z+auraTime*look.z*.32);
  p=vec3(-.42-1.15*run-.4*open*run,spark.y*(.35+run)*sin(angle)+.09*sin(auraTime*2.2+run*7.+angle),spark.y*(.35+run)*cos(angle));
  p*=1.+.5*open*(1.-run);
  fade=smoothstep(0.,.1,run)*(1.-run);size*=1.15-.55*run+.7*open;
 }else if(kind>3.5){size*=.3+1.15*k;fade=k>0.?pow(1.-k,1.4):0.;}
 else if(kind>2.5){size*=1.+.28*open;}
 else{size*=1.+.05*sin(auraTime*1.4)+.3*open;}
 if(size<=0.||fade<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 view;
 if(kind>2.5&&kind<4.5)view=modelViewMatrix*vec4(p+vec3(corner.x*size,0.,corner.y*size),1.);
 else{
  view=modelViewMatrix*vec4(p,1.);
  if(kind>.5&&kind<2.5)view.z-=.34*unit;
  view.xy+=corner*size*unit;
 }
 gl_Position=projectionMatrix*view;
}`;
const fragment=`
uniform float auraTime,burst,power;
varying vec2 at;varying float kind,hue,fade;
vec3 tint(float h){return .56+.44*cos(6.2832*(h+vec3(0.,.34,.67)));}
void main(){
 float r=length(at),a=0.;vec3 c=tint(hue+auraTime*.05);
 if(r>1.)discard;
 if(kind<.5||kind>4.5){
  float cross=max(0.,1.-abs(at.x)*9.)*(1.-abs(at.y))+max(0.,1.-abs(at.y)*9.)*(1.-abs(at.x));
  float core=smoothstep(.26,.04,r);
  a=(core+cross*.85+.34*pow(1.-r,2.))*fade;c=mix(c,vec3(1.),min(1.,core+cross*.45));
 }else{
  float turn=atan(at.y,at.x)/6.2832;
  if(kind<1.5){a=.34*pow(1.-r,1.6)*(1.+.8*sin(3.1416*burst));c=tint(turn+r*.5+auraTime*.06);}
  else if(kind<2.5){
   float spin=turn+auraTime*.012,ray=pow(.5+.5*cos(6.2832*spin*15.),5.),slim=pow(.5+.5*cos(6.2832*(spin*30.+.5)),9.);
   float ring=smoothstep(.022,.006,abs(r-.62))+.55*smoothstep(.014,.004,abs(r-.7));
   float beads=smoothstep(.034,.012,length(vec2((fract(turn*20.-auraTime*.12)-.5)*.2,r-.66)));
   a=smoothstep(.4,.62,r)*(1.-smoothstep(.62,1.,r))*(.42*ray+.3*slim)+ring*.62+beads;
   c=mix(tint(turn*2.+auraTime*.07),vec3(1.),beads*.8);
  }else if(kind<3.5){
   float petal=abs(cos(6.2832*(turn*2.5+auraTime*.02))),inner=abs(cos(6.2832*(turn*2.5+.25-auraTime*.03)));
   float line=smoothstep(.05,.0,abs(r-.42-.42*petal))+.7*smoothstep(.04,.0,abs(r-.24-.3*inner));
   a=line*.62+.22*pow(1.-r,1.2);c=tint(turn+auraTime*.05);
  }else{a=fade*(smoothstep(.16,.0,abs(r-.82))+.2*r*r*step(r,.82));c=tint(turn*2.+burst);}
 }
 a=clamp(a*power,0.,1.);
 gl_FragColor=vec4(c*a,a*.62);
}`;

function lights(list){
 const n=list.length,geo=new T.BufferGeometry(),index=[];
 const corner=new Float32Array(n*8),spark=new Float32Array(n*16),look=new Float32Array(n*12);
 list.forEach(({kind,angle=0,radius=0,height=0,size,hue=0,speed=0},i)=>{
  for(let j=0;j<4;j++){
   corner.set([j%3?1:-1,j<2?-1:1],i*8+j*2);
   spark.set([angle,radius,height,size],i*16+j*4);
   look.set([kind,hue,speed],i*12+j*3)
  }
  index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
 });
 geo.setIndex(index);
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*12),3));
 geo.setAttribute('corner',new T.BufferAttribute(corner,2));
 geo.setAttribute('spark',new T.BufferAttribute(spark,4));
 geo.setAttribute('look',new T.BufferAttribute(look,3));
 geo.boundingBox=new T.Box3(new T.Vector3(),new T.Vector3());
 geo.boundingSphere=new T.Sphere(new T.Vector3(),1.5);
 return geo
}
// Without normals the renderer that works without WebGL skips the whole mesh.
function glow(parent,list,power){
 const material=new T.ShaderMaterial({
  uniforms:{auraTime,burst:{value:0},power:{value:power}},vertexShader:vertex,fragmentShader:fragment,
  transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor
 });
 const mesh=new T.Mesh(lights(list),material);
 mesh.name='aura';mesh.renderOrder=3;parent.add(mesh);
 mesh.burst=p=>{material.uniforms.burst.value=p>0&&p<1?p:0};
 return mesh
}
// Five comets climb around a companion. `ground` adds the lotus at its feet,
// which an island leaves out because rings there mean "selected".
export function petAura(parent,{grade=0,mastery=0,lite=false,ground=true,head=.09}={}){
 const list=[{kind:GLOW,height:.05,size:.62},{kind:WHEEL,height:head,size:.5+.011*grade}];
 if(ground)list.push({kind:LOTUS,height:-.215,size:.46+.006*grade});
 list.push({kind:WAVE,height:-.2,size:.95});
 const tail=lite?4:8;
 for(let j=0;j<5;j++)for(let i=0;i<tail;i++)list.push({kind:MOTE,angle:j*1.2566-i*(lite?.17:.095),
  radius:.42+.005*grade,height:j*.2-i*.006,size:(.062+.0016*grade)*(1-i/(tail+1))*(i?.72:1),hue:j*.2,speed:1.15});
 const loose=(lite?6:14)+grade+mastery*2;
 for(let i=0;i<loose;i++)list.push({kind:MOTE,angle:i*2.4,radius:.3+.24*((i*.618)%1),height:(i*.382)%1,
  size:.026+.02*((i*.27)%1),hue:(i*.2)%1,speed:i%2?.34:-.26});
 return glow(parent,list,1)
}
// A fish carries its light behind it, so a turn draws a curve in the water.
export function fishAura(parent,{form=0,lite=false}={}){
 const list=[{kind:GLOW,size:1.12}];
 const count=(lite?12:22)+form*3;
 for(let i=0;i<count;i++)list.push({kind:WAKE,angle:i*2.4,radius:.12+.2*((i*.618)%1),height:(i*.382)%1,
  size:.05+.06*((i*.27)%1),hue:(i*.2)%1,speed:.8+.5*((i*.44)%1)});
 return glow(parent,list,.92)
}
