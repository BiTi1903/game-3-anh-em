import * as T from './three.module.min.js?v=b2ba2709e64b';
import {noise,signs,bits,kinds} from './spell-shapes.js?v=b2ba2709e64b';

// Light around the companions of the highest rank. Everything here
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

// Every companion commands a power of its own: a wreath behind the back, things
// that fly around it and a burst when it is stroked or dances.
const FIRE=0,ICE=1,WATER=2,BOLT=3,BLOOM=4,RUNE=5,PLUME=6;
const flies=[kinds.ember,kinds.snow,kinds.bubble,kinds.star,kinds.petal,kinds.sign,kinds.feather];
// power, deep, body and glowing colour, share of the five colours, width of the wreath
const spells={
 21:[PLUME,0xd0650c,0xffc03a,0xfff3c4,0,.66],
 29:[WATER,0x33208f,0x7a6bff,0xc9f8ff,.3,.7],
 30:[BLOOM,0x0c7a56,0x3fd99a,0xf2ffd8,0,.6],
 31:[WATER,0x0a6fa8,0x3fd6e6,0xfff0ec,.2,.64],
 32:[FIRE,0x2a1060,0x8f55ff,0xffd98a,0,.64],
 33:[BOLT,0x1c4fd0,0x4fb8ff,0xffffff,.75,.72],
 34:[RUNE,0xb23a12,0xffb02e,0xfff6d0,.35,.62],
 35:[WATER,0x0b6b70,0x37d3b4,0xf0ffe6,0,.66],
 36:[PLUME,0xc2261c,0xff8a2e,0xfff0b0,.85,.76],
 37:[FIRE,0xb01806,0xff7a14,0xfff0a0,0,.78],
 38:[ICE,0x2f74dc,0x8fe6ff,0xffffff,.12,.74],
 39:[BOLT,0xc25a00,0xffb319,0xfffbe0,0,.7],
 40:[BLOOM,0x15845a,0xff9cc0,0xffffff,0,.68],
 41:[RUNE,0x5a1fc4,0xb77bff,0xfbeaff,0,.72],
 42:[ICE,0xe04a72,0xffa45c,0xfff6dc,.4,.72]
};

// Each light is a square whose corners the vertex shader places, so
// `position` stays at the centre and never widens the bounds of the animal.
const MOTE=0,GLOW=1,WREATH=2,SEAL=3,WAVE=4,BIT=5,PILLAR=6;
const vertex=`
attribute vec2 corner;attribute vec4 spark;attribute vec3 look;
uniform float auraTime,burst,element,calm;
varying vec2 at;varying float kind,hue,fade;
void main(){
 at=corner;kind=look.x;hue=look.y;fade=1.;
 float angle=spark.x,size=spark.w,k=burst,tilt=0.;
 float open=sin(3.1416*k),unit=length(modelMatrix[0].xyz);
 vec3 p=vec3(0.,spark.z,0.);vec2 put=corner;
 if(kind<.5||kind>4.5&&kind<5.5){
  // Snow and petals sink, everything else climbs.
  float speed=look.z,fall=kind>1.&&(element==1.||element==4.||element==6.)?-1.:1.;
  float rise=fract(spark.z+fall*auraTime*.045*abs(speed)*(kind>1.?1.5:1.));
  angle+=auraTime*speed;
  float r=spark.y*(1.+.07*sin(auraTime*1.7+angle*2.)+1.05*open);
  p=vec3(r*cos(angle),-.24+.72*rise+.34*open*sin(angle*3.),r*.72*sin(angle));
  fade=smoothstep(0.,.12,rise)*smoothstep(1.,.8,rise);
  if(kind<.5)size*=.62+.5*sin(auraTime*3.1+spark.x*7.)+1.1*open;
  else{
   size*=1.+.7*open;
   if(element==1.||element==4.||element==6.)tilt=auraTime*speed*2.+spark.x*3.;
   // A petal and a feather turn over while they sink.
   if(element==4.||element==6.)put.x*=.35+.65*abs(cos(auraTime*1.3+spark.x*5.));
  }
 }else if(kind>5.5){fade=open;size*=.4+.6*smoothstep(0.,.35,k);}
 else if(kind>3.5){size*=.3+1.15*k;fade=k>0.?pow(1.-k,1.4):0.;}
 // On an island the seal is written only for the burst. A ring that stays there
 // would mean "selected".
 else if(kind>2.5){fade=mix(1.,open,calm);size*=mix(1.+.3*open,.7+.75*smoothstep(0.,.5,k),calm);}
 else size*=1.+.03*sin(auraTime*1.4)+.34*open;
 if(size<=0.||fade<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 view;
 if(kind>2.5&&kind<4.5)view=modelViewMatrix*vec4(p+vec3(corner.x*size,0.,corner.y*size),1.);
 else{
  view=modelViewMatrix*vec4(p,1.);
  if(kind>.5&&kind<2.5)view.z-=.34*unit;
  float c=cos(tilt),s=sin(tilt);
  put=mat2(c,s,-s,c)*put;
  if(kind>5.5)put=vec2(put.x*.62,put.y+.86);
  if(kind>1.5&&kind<2.5&&calm>.5){
   // The camera of an island looks down, so the lower part of an upright wreath
   // would sink into the ground. It folds at the foot and lies on the floor.
   vec3 n=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),foot=(modelViewMatrix*vec4(0.,-.235,0.,1.)).xyz;
   float cut=(foot.y+(foot.z-view.z)*n.z/max(n.y,.1)-view.y)/(size*unit);
   cut=clamp(cut,-1.,1.);
   put.y=spark.x<.5?mix(cut,1.,corner.y*.5+.5):mix(-1.,cut,corner.y*.5+.5);
   at=put;view.xy+=put*size*unit;
   view.z=max(view.z,foot.z-n.y*(view.y-foot.y)/max(n.z,.1));
  }else view.xy+=put*size*unit;
 }
 gl_Position=projectionMatrix*view;
}`;
const fragment=`
uniform float auraTime,burst,element,flier,five,calm;uniform vec3 deep,body,glow;
varying vec2 at;varying float kind,hue,fade;
${noise}${signs}${bits}
vec3 rainbow(float h){return .56+.44*cos(6.2832*(h+vec3(0.,.34,.67)));}
vec3 tint(float h){return mix(mix(body,glow,.3+.3*cos(6.2832*h)),rainbow(h),five);}
// Deep, body and glowing colour by heat.
vec3 heated(float k,float h){vec3 b=mix(body,rainbow(h),five);return k<.5?mix(deep,b,k*2.):mix(b,glow,min(1.,k*2.-1.));}
// A long feather, pale at the quill, with an eye near its tip.
vec3 plumed(vec2 b,float far,float h){
 vec3 tone=mix(body,rainbow(h)*.8+.24,five),c=mix(glow,tone,smoothstep(.1,.62,b.y)*(1.-.35*smoothstep(.96,1.,b.x)));
 c=mix(c,glow,smoothstep(.72,.6,far));c=mix(c,mix(deep,rainbow(h+.4),five),smoothstep(.5,.4,far));
 return mix(c,vec3(1.),smoothstep(.2,.12,far));
}
// The wreath of one power. rgb is multiplied by the cover, a is the cover.
vec4 wreath(vec2 q,float r,float t){
 float turn=atan(q.y,q.x)/6.2832,up=.5+.5*q.y/max(r,.001),wide=1.+.14*sin(3.1416*burst);
 vec2 way=q/max(r,.001);
 if(element<.5){
  // Tongues of fire: every point came from below, so they all bend upwards.
  vec2 from=q-vec2(0.,max(0.,r-.36)*.8);float turned=length(from);vec2 w=from/max(turned,.001);
  float bend=lattice(vec3(q*4.2-vec2(0.,t*1.5),t*.5))-.5;
  w=normalize(w+vec2(-w.y,w.x)*bend*.5);
  float tongue=lattice(vec3(w*4.6,r*2.2-t*1.25)),lick=lattice(vec3(w*10.5,r*5.-t*2.7));
  float reach=(.1+.3*up*up+.62*pow(.68*tongue+.32*lick,1.6)*(.4+.8*up))*wide,d=(r-.4)/reach;
  float left=1.-d+.3*(lick-.5),cover=smoothstep(0.,.16,left)*smoothstep(.3,.46,r)*smoothstep(1.,.88,r);
  float heat=clamp(.1+left*.72+.55*(lick-.5)+.35*(tongue-.5),0.,1.);
  return vec4(heated(heat,turn)*cover,cover*(.62+.3*heat));
 }
 if(element<1.5){
  // A crown of crystals. Every prism has a lit and a shaded side.
  float cover=0.;vec3 c=vec3(0.);
  for(int i=0;i<2;i++){
   float n=i==0?17.:23.,a=turn*n+float(i)*.5+(i==0?.05:-.04)*t,id=floor(a),f=fract(a)-.5;
   float dice=cellular(vec3(mod(id,n),float(i),3.)),tall=(.16+.3*dice)*(i==0?1.:.72)*wide,v=(r-.44)/tall;
   float w=(v<.68?.5-.12*v:.418*(1.-v)/.32)*.8,x=f*r/.62;
   float on=step(0.,v)*step(v,1.)*smoothstep(w,w-.05,abs(x)),edge=smoothstep(w-.12,w-.02,abs(x))+smoothstep(.05,.0,abs(x));
   float side=x>0.?.42:.72,slide=.24*smoothstep(.14,.0,abs(fract(v*.6-t*.13+dice)-.5));
   vec3 one=heated(clamp(side+.3*edge+slide-.2*v,0.,1.),dice+turn);
   on*=.86-.2*v;c=mix(c,one,on);cover=max(cover,on);
  }
  float mist=.4*strata(vec3(q*3.4,t*.25))*smoothstep(.3,.46,r)*smoothstep(.74,.46,r);
  return vec4(c*cover+glow*mist*.5,cover*.9+mist*.4);
 }
 if(element<2.5){
  // Water that runs round, with foam on its folds and drops at the rim.
  float s=turn*6.2832-r*3.4+t*.55;vec2 run=vec2(cos(s),sin(s));
  float n=strata(vec3(run*2.1,r*5.-t*.3)),m=lattice(vec3(run*5.2,r*9.+t*.5));
  float edge=.2*wide+.13*(n-.5),d=abs(r-.63-.05*sin(turn*18.85+t*.9))/edge;
  float cover=smoothstep(1.,.62,d),foam=smoothstep(.13,.0,abs(n+.22*m-.62))+smoothstep(.34,.0,abs(d-.84))*.75;
  vec3 c=heated(clamp(.2+.42*n+.62*foam,0.,1.),turn*2.+t*.04);
  float drop=smoothstep(.8,.9,m)*smoothstep(1.9,1.,d);
  return vec4(c*cover+glow*drop*.6,cover*(.5+.4*foam)+drop*.5);
 }
 if(element<3.5){
  // Three arcs of lightning run round the ring and slowly change their kinks.
  float cover=0.,heat=0.;
  for(int i=0;i<3;i++){
   float f=float(i),beat=t*1.1+f*3.7;
   float kink=(lattice(vec3(way*(3.4+f),beat))-.5)*.3+(lattice(vec3(way*(11.+f*2.),beat*1.6))-.5)*.15+(lattice(vec3(way*31.,beat*2.))-.5)*.05;
   float d=abs(r-.6-.05*f-kink*wide),run=.35+.65*pow(.5+.5*sin(6.2832*(turn*(1.+f)-t*(.16+.05*f))+f*2.),1.5);
   cover+=run*(smoothstep(.03,.008,d)+.5*exp(-26.*d));heat+=run*smoothstep(.024,.004,d);
  }
  cover*=smoothstep(1.,.86,r);
  vec3 c=heated(clamp(.35+heat*.6,0.,1.),turn+t*.05);
  return vec4(c*min(1.4,cover),min(.92,cover*.8));
 }
 if(element<4.5||element>5.5){
  // Leaves and blossoms, or long feathers, in two rows that turn slowly.
  bool plume=element>5.5;float cover=0.;vec3 c=vec3(0.);
  for(int i=0;i<2;i++){
   float n=plume?(i==0?21.:17.):(i==0?20.:18.),a=turn*n+t*(i==0?.07:-.05),id=floor(a),f=fract(a)-.5,dice=cellular(vec3(mod(id,n),float(i),7.));
   float from=plume?(i==0?.36:.32):(i==0?.52:.42),tall=(plume?(i==0?.6:.42):.3)*(.8+.3*dice)*wide,v=(r-from)/tall,sway=.12*sin(t*1.2+id*1.7)*v;
   vec4 b=bitAt(vec2((f+sway)*r*6.2832/n/tall*(plume?2.7:1.9),v*2.-1.),plume?5.:3.,id,body,glow);
    vec3 one=plume?plumed(vec2(b.a,v),length(vec2((f+sway)*r*6.2832/n,(v-.82)*tall))/(r*2.2/n)+(i==0?0.:2.),mod(id,5.)/5.)*(i==0?.95:1.05):
    i==0?mix(deep*1.25,mix(deep,glow,.72),smoothstep(-.2,1.,v)*.75+.25*dice):mix(body,glow,.62*v);
   float on=b.a*step(0.,v)*step(v,1.);c=mix(c,one,on);cover=max(cover,on);
  }
  float haze=.26*smoothstep(.3,.5,r)*smoothstep(.95,.5,r);
  return vec4(c*cover+mix(body,glow,.4)*haze*(1.-cover),cover*.92+haze*.35);
 }
 float c1=cos(t*.12),s1=sin(t*.12);
 float line=sealAt(mat2(c1,s1,-s1,c1)*q/.8,8.,3.,2.)+.8*inked(length(q)-.93,.008);
 float veil=.3*smoothstep(1.,.45,r)*smoothstep(.2,.7,r)*(.6+.8*strata(vec3(q*2.6,t*.3)));
 vec3 c=heated(clamp(.5+.4*line,0.,1.),turn+t*.04);
 return vec4(c*line+mix(deep,body,.6)*veil,clamp(line*.85+veil,0.,.95));
}
void main(){
 float r=length(at),a=0.,cover=-1.,t=auraTime;vec3 c=tint(hue+t*.05);
 if(r>1.&&kind<4.5)discard;
 if(kind<.5){
  float cross=max(0.,1.-abs(at.x)*9.)*(1.-abs(at.y))+max(0.,1.-abs(at.y)*9.)*(1.-abs(at.x));
  float core=smoothstep(.26,.04,r);
  a=(core+cross*.85+.34*pow(1.-r,2.))*fade;c=mix(c,vec3(1.),min(1.,core+cross*.45));
 }else if(kind<1.5){a=.3*pow(1.-r,1.6)*(1.+.8*sin(3.1416*burst));c=tint(r*.5+t*.06);}
 else if(kind<2.5){
  if(r<.3)discard;
  vec4 w=wreath(at,r,t);
  // Off an island nothing hides the part below the feet, and the edge of a small
  // canvas would cut it. It fades out there and leaves the floor to the seal.
  w*=mix(smoothstep(-.64,-.34,at.y),1.,calm);
  if(w.a<.004)discard;
  gl_FragColor=w*(1.-.25*calm*(1.-sin(3.1416*burst)));return;
 }else if(kind<3.5){
  float turn=atan(at.y,at.x)/6.2832,c1=cos(t*.2),s1=sin(t*.2);
  float line=sealAt(mat2(c1,s1,-s1,c1)*at/.9,element==5.?8.:6.,element==5.?3.:2.,element*5.);
  a=(line*.8+.2*pow(1.-r,1.2))*fade;c=mix(tint(turn+t*.05),glow,.35*min(1.,line));cover=a*.8;
 }else if(kind<4.5){a=fade*(smoothstep(.16,.0,abs(r-.82))+.2*r*r*step(r,.82));c=tint(atan(at.y,at.x)/3.1416+burst);}
 else if(kind<5.5){
  vec3 b=mix(body,rainbow(hue),five);
  if(element==4.&&hue>.5)b=deep;
  vec4 w=bitAt(at,flier,floor(hue*40.),b,glow);a=w.a*fade;c=w.rgb;cover=a*.95;
 }else{
  // The burst throws a curtain of the power up into the air.
  float v=at.y*.5+.5,x=at.x,n=strata(vec3(x*2.6+hue*9.,v*3.1-t*2.3,hue*5.+t*.3)),m=lattice(vec3(x*7.,v*7.-t*4.2,hue*9.));
  float left=1.-abs(x+(n-.5)*.4*v)*(1.15+.7*v)-v*.95+1.15*(n-.5)+.3*(m-.5);
  a=smoothstep(0.,.42,left)*smoothstep(0.,.1,v)*fade*.85;c=heated(clamp(left*.8+.1,0.,1.),hue+v*.5);cover=a*.6;
 }
 a=clamp(a,0.,1.);
 if(a<.004)discard;
 gl_FragColor=vec4(c*a,cover<0.?a*.62:cover);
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
// All companions share one program. Without normals the renderer that works
// without WebGL skips the whole mesh.
function glow(parent,list,[element,deep,body,bright,five],calm){
 const own=(value)=>({value}),burst=own(0);
 const material=new T.ShaderMaterial({
  uniforms:{auraTime,burst,calm:own(calm),element:own(element),flier:own(flies[element]),five:own(five),
   deep:own(new T.Color(deep)),body:own(new T.Color(body)),glow:own(new T.Color(bright))},
  vertexShader:vertex,fragmentShader:fragment,
  transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor
 });
 const mesh=new T.Mesh(lights(list),material);
 mesh.name='aura';mesh.renderOrder=3;parent.add(mesh);
 mesh.burst=p=>{burst.value=p>0&&p<1?p:0};
 return mesh
}
// The light of companion `id`. `ground` keeps the seal at its feet, which an
// island shows only during a burst.
export function petAura(parent,id,{grade=0,mastery=0,lite=false,ground=true,head=.09}={}){
 const spell=spells[id],wide=spell[5];
 const list=[{kind:GLOW,height:.05,size:.62},{kind:WREATH,height:head,size:ground?wide+.011*grade:.78*wide},
  {kind:SEAL,height:-.215,size:.5+.008*grade},{kind:WAVE,height:-.2,size:.95}];
 if(!ground)list.push({...list[1],angle:1});
 for(let i=0;i<(lite?1:2);i++)list.push({kind:PILLAR,height:-.24,size:.62-.12*i,hue:.17+i*.43});
 const tail=lite?4:7,comets=lite?3:5;
 for(let j=0;j<comets;j++)for(let i=0;i<tail;i++)list.push({kind:MOTE,angle:j*6.2832/comets-i*(lite?.17:.095),
  radius:.42+.005*grade,height:j/comets-i*.006,size:(.058+.0016*grade)*(1-i/(tail+1))*(i?.72:1),hue:j*.2,speed:1.15});
 const loose=(lite?9:16)+grade+mastery*2;
 for(let i=0;i<loose;i++)list.push({kind:BIT,angle:i*2.4,radius:.36+.26*((i*.618)%1),height:(i*.382)%1,
  size:.034+.028*((i*.27)%1),hue:(i*.2+.05)%1,speed:i%2?.34:-.26});
 return glow(parent,list,spell,ground?0:1)
}
