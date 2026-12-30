import * as T from './three.module.min.js?v=8b7e3f158278';
// What the animals of the galaxy are made of: a piece of the night sky under a clear
// skin. Gas and stars lie at several depths and shift against each other when the eye
// moves, and a constellation is drawn on the flank. Hair, veils and trails are ribbons
// of light that always face the eye.
const soft=u=>u*u*(3-2*u);
// Clouds in space that repeat without a seam: two soft ones, one of folds and one fine.
let made=null,users=0;
export function gasBox(low){
 users++;if(made)return made;
 const n=low?32:48,out=new Uint8Array(n*n*n*4),dice=new Float32Array(4096);let roll=4021;for(let i=0;i<4096;i++){roll=roll*16807%2147483647;dice[i]=roll/2147483647}
 const tables=[4,8,16].map(f=>Array.from({length:n},(_,i)=>{const v=i/n*f,a=v|0;return [a,(a+1)%f,soft(v-a)]}));
 const value=(o,x,y,z,s)=>{const f=4<<o,t=tables[o],[a,A,u]=t[x],[b,B,v]=t[y],[c,C,w]=t[z],g=(i,j,k)=>dice[(i+j*f+k*f*f+s)&4095];
  const one=k=>(g(a,b,k)*(1-u)+g(A,b,k)*u)*(1-v)+(g(a,B,k)*(1-u)+g(A,B,k)*u)*v;return one(c)*(1-w)+one(C)*w};
 let at=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const a=value(0,x,y,z,0),b=value(1,x,y,z,700),c=value(0,x,y,z,1500),d=value(1,x,y,z,2300),e=value(2,x,y,z,90);
  out[at++]=255*(a*.62+b*.28+e*.1);out[at++]=255*(c*.62+d*.38);out[at++]=255*(1-Math.abs(2*(b*.7+a*.3)-1));out[at++]=255*e
 }
 const t=new T.Data3DTexture(out,n,n,n);t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return made=t
}
export function gasDone(){if(--users<1){made?.dispose();made=null;users=0}}

export const gasF='precision highp sampler3D;uniform sampler3D uGas;\n#define gas(p) texture(uGas,p)\n';
const hash=`float hash(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}`;
// p: a point of the resting body. look: the way of the eye through it, same space.
// tones: 0 the dark, 1 and 2 the gas, 3 the light along the edge.
const skySkin=`${gasF}uniform vec3 uTone[4];
${hash}
// px: how much of a cell one pixel covers. Far away the stars grow wider and paler, or they
// would flash as the animal moves.
float starsIn(vec3 p,float t,float often,float size,float px){float wide=max(size,px*1.5),gain=size/wide;size=wide;gain*=gain*(1.-smoothstep(.45,1.1,px));if(gain<.01)return 0.;vec3 id=floor(p),f=fract(p)-.5;float s=hash(id);if(s<often)return 0.;
 vec3 o=(vec3(hash(id+3.1),hash(id+5.7),hash(id+7.9))-.5)*.62;float l=length(f-o),big=fract(s*91.7);
 return (1.-smoothstep(size*.2,size*(.6+.7*big),l))*(.55+.45*sin(t*(1.2+3.4*fract(s*37.))+s*90.))*(.55+.8*big)*gain;}
vec3 inside(vec3 p,vec3 look,float t,float lit){
 float px=length(fwidth(p));vec3 q=p+look*.34,r=p+look*.9;
 vec4 a=gas(q*.17+vec3(0.,t*.004,-t*.011)),b=gas(q*.43+a.xyz*.34+vec3(t*.007,0.,t*.006));
 vec4 deep=gas(r*.24+b.gra*.16+.37);
 float cloud=a.r*.55+b.r*.45,fold=smoothstep(.55,.98,b.b*.62+a.b*.42),dark=smoothstep(.42,.66,deep.g);
 vec3 c=uTone[0]*(.55+.95*lit);
#ifdef CHEEK
 c+=uTone[1]*(smoothstep(.44,.80,cloud)*(.20+.80*deep.r)+.14*fold*fold);
#else
 c+=uTone[1]*(smoothstep(.47,.80,cloud)*(.16+.80*deep.r)+.26*fold*fold);
#endif
 c+=uTone[2]*(smoothstep(.50,.80,deep.g*.5+b.g*.5)*.74+.08*fold);
 c+=(uTone[1]+uTone[2]+.35)*pow(max(0.,b.b*.55+deep.b*.45),9.)*.95;
#ifdef CHEEK
 c*=1.-.26*dark*(1.-fold);
#else
 c*=1.-.56*dark*(1.-fold);
#endif
#ifdef FINE
 vec4 fine=gas(p*1.55+b.xyz*.5);c*=.74+.52*fine.r;c+=uTone[3]*pow(fine.b,8.)*.16;
 c+=starsIn(r*13.,t,.80,.34,px*13.)*vec3(.62,.74,1.)*.8;
#endif
 c+=starsIn(q*7.2+4.,t,.80,.30,px*7.2)*vec3(1.,.94,.86)*1.35+starsIn(p*4.1+9.,t*.7,.86,.24,px*4.1)*vec3(1.25,1.3,1.45);
 return c;}
// A constellation: nodes with rays, joined by thin lines. p: along and up.
uniform vec4 uSign[SIGNS];
vec2 sign_(vec2 p,float t){float line=9.,star=0.;
 for(int i=0;i<SIGNS;i++){vec2 a=uSign[i].xy,b=uSign[i].zw,d=b-a,o=p-a;float u=clamp(dot(o,d)/max(.0001,dot(d,d)),0.,1.),l=length(o-d*u);line=min(line,l);
  float r=dot(o,o),beat=.72+.28*sin(t*1.7+float(i)*2.3);star+=beat*(exp(-r*1500.)*1.6+exp(-r*110.)*.34+exp(-abs(o.x*o.y)*5200.-r*90.)*.85);
  o=p-b;r=dot(o,o);star+=(1.4-beat)*(exp(-r*2100.)+exp(-r*150.)*.22);}
 float w=max(.003,length(fwidth(p))*.6);return vec2((1.-smoothstep(w,w*3.4,line))*min(1.,.006/w)+.16*exp(-line*42.),star);}`;

// The skin of every animal of the sky. SPAN: how large it is next to a horse. vSkin: shade in the
// folds, kind (0 skin, .3 a thin fin, 1 horn that glows, 2 an eye), how much of it shows, a number of its own.
// CHEEK: how the whales and the dolphins look, like toys: large dark eyes, a smile, rosy
// cheeks and lighter colours. The herd and the rays go without it.
export const skinF=`varying vec3 vRest,vRestN,vNor,vEye,vLook;varying vec4 vSkin;varying float vHue;uniform float uTime,uDay;uniform vec2 uSwirl;uniform vec3 uEye;
#ifdef FACE
uniform vec2 uFace[3];
#endif
${skySkin}
void main(){vec3 n=normalize(vNor),e=normalize(vEye);if(dot(n,e)<0.&&!gl_FrontFacing)n=-n;
 float face=clamp(dot(n,e),0.,1.),edge=1.-face,thin=1.-smoothstep(.05,.3,vSkin.y)*step(vSkin.y,.5)*.72,rim=edge*edge*edge*thin,lit=.5+.5*n.y,ao=vSkin.x,kind=vSkin.y,night=1.-uDay;
 vec3 half_=normalize(e+normalize(vec3(.35,.8,.48))),p=vRest/SPAN+vec3(vSkin.w*1.7,0.,vSkin.w);float gloss=pow(max(0.,dot(n,half_)),46.),sheen=pow(max(0.,dot(n,half_)),9.);
 float t=uTime+vSkin.w*9.;vec3 c;
 if(kind>1.5){
#ifdef FLAT
  vec2 o=(vRest.xy-uEye.xy)/uEye.z;
#else
  vec2 o=(vRest.zy-uEye.xy)/uEye.z;
#endif
#ifdef CHEEK
  // Large, dark and shining, lighter below, and now and then they close.
  float r=length(o),beat=fract(uTime*.19+vSkin.w*.618),lid=smoothstep(.955,.97,beat)*(1.-smoothstep(.985,1.,beat));
  c=mix(vec3(.035,.025,.12),mix(uTone[1],uTone[3],smoothstep(-.25,-.8,o.y)),smoothstep(.15,-.75,o.y)*(1.-smoothstep(.74,.84,r))*.92);
  c=mix(c,vec3(1.),smoothstep(.87,.93,r)*.85);
  c=mix(c,vec3(1.15),max(1.-smoothstep(.24,.29,length(o-vec2(.26,.34))),max(1.-smoothstep(.10,.14,length(o-vec2(-.30,-.34))),.8*(1.-smoothstep(.05,.09,length(o-vec2(.42,-.18)))))));
  c=mix(c,mix(uTone[1],vec3(1.),.25+.3*uDay)*.9-.7*(1.-smoothstep(.05,.13,abs(o.y+.25-.35*o.x*o.x)))*(1.-smoothstep(.7,.85,abs(o.x))),lid);}
#else
  float r=length(o*vec2(1.,1.12)),spark=1.-smoothstep(.10,.24,length(o-vec2(.24,.34)));
  c=mix(mix(uTone[3],vec3(1.),.25)*1.15,uTone[1]*.9+.12,smoothstep(.40,.72,r));c=mix(vec3(.03,.02,.10),c,smoothstep(.34,.46,r));c=mix(c,vec3(.98,.99,1.),smoothstep(.80,.92,r));
  c=mix(c,vec3(.10,.07,.24)+(1.-smoothstep(.3,.9,r))*.0+smoothstep(.45,.9,r)*uTone[1]*.35,uDay*.85)+spark*1.2;}
#endif
 else if(kind>.5){float run=.5+.5*sin(vRest.y*7.+vRest.z*4.-uTime*2.6);
#ifdef CHEEK
  c=mix(mix(vec3(1.,.90,.62),vec3(1.),.35+.4*run),uTone[3],edge*.35)*1.12*(.80+.24*lit)+gloss*.5;
#else
  c=mix(mix(uTone[3],vec3(1.),.52+.4*run),uTone[2]*1.1,edge*.42)*(.80+.24*lit)+gloss*.5;
#endif
  c=mix(c,mix(vec3(.93,.66,.25),vec3(1.,.93,.66),lit*.75+.25*run)+gloss*.4,uDay);}
 else{
  float line=0.,lips=1.;
#ifdef FACE
  // The mouth and the nostrils are drawn on.
#ifdef CHEEK
  vec2 o=vRest.zy,d=uFace[1]-uFace[0];float u=clamp(dot(o-uFace[0],d)/dot(d,d),0.,1.);lips=length(o-uFace[0]-d*u-uEye.z*vec2(0.,.30*u*u-.42*sin(u*3.14)));float nose=length((o-uFace[2])*vec2(1.,1.3));
  line=max(1.-smoothstep(.06,.17,lips/uEye.z),(1.-smoothstep(.12,.24,nose/uEye.z))*smoothstep(.2,.5,abs(vRestN.x)));
#else
  vec2 o=vRest.zy,d=uFace[1]-uFace[0];float u=clamp(dot(o-uFace[0],d)/dot(d,d),0.,1.);lips=length(o-uFace[0]-d*u-vec2(0.,-.012*sin(u*3.14)));float nose=length((o-uFace[2])*vec2(1.,1.3));
  line=max(1.-smoothstep(.003,.011,lips),(1.-smoothstep(.009,.02,nose))*smoothstep(.2,.5,abs(vRestN.x)));
#endif
#endif
#ifdef FLAT
  vec2 side=vRest.xz;float facing=smoothstep(.55,.85,vRestN.y);
#else
  vec2 side=vRest.zy;float facing=smoothstep(.22,.6,abs(vRestN.x));
#endif
  vec2 mark=sign_(side/SPAN,t)*facing;
  if(night>.01){
#ifdef CHEEK
   c=(inside(p,vLook,t,lit)+uTone[1]*.13*lit)*(.52+.48*ao)*(.70+.36*lit);
#else
   c=inside(p,vLook,t,lit)*(.34+.66*ao)*(.62+.38*lit);
#endif
   // A small galaxy turns on the haunch.
   vec2 g=(side-uSwirl)*vec2(1.,1.25)/SPAN;float r=length(g),arm=pow(.5+.5*cos(2.*atan(g.y,g.x)+r*24.-uTime*.3),2.2)*exp(-r*r*34.)+exp(-r*r*420.)*1.6;
   c+=arm*facing*mix(vec3(1.,.9,.78),uTone[1]+.2,clamp(r*5.,0.,1.))*.62;
   c+=mark.x*(uTone[3]*.38+.10)+mark.y*mix(uTone[3],vec3(1.),.6)*.62;
   // Light gathers in the folds of the muscles and along the edge.
   c+=pow(1.-ao,2.)*uTone[1]*.22+rim*uTone[3]*.9+pow(edge,1.6)*uTone[2]*.12+pow(edge,8.)*.6*thin;
#ifdef WHALE
   // A pale belly with soft folds, and lamps in a row along the side.
   float under=smoothstep(.10,-.45,vRest.y)*smoothstep(-2.9,-.6,vRest.z)*(1.-smoothstep(1.3,1.55,abs(vRest.x))),fold=pow(.5+.5*cos(atan(vRest.x,-vRest.y+.2)*18.),4.);
   c=mix(c,mix(mix(uTone[3],vec3(1.),.25)*.86,uTone[1]*.75,fold)*(.66+.34*ao)+rim*uTone[3]*.4,under*.86);
   float wave=.5+.5*sin(vRest.z*1.7-uTime*1.4);for(int i=0;i<1;i++){float h=float(i);vec2 cell=vec2(vRest.z*(2.6+h)+h*.4,(vRest.y-.34-.27*h-.05*sin(vRest.z*1.2+h))*7.);cell.x=fract(cell.x)-.5;
    c+=(1.-under)*smoothstep(.35,.7,abs(vRestN.x))*smoothstep(-3.6,-2.6,vRest.z)*(1.-smoothstep(.5,1.,vRest.z))*(exp(-dot(cell,cell)*70.)*1.1+exp(-dot(cell,cell)*9.)*.18)*mix(uTone[3],vec3(1.),.4)*(.35+.75*wave);}
#endif
   c+=sheen*(.10+.14*cos(6.283*(edge*1.3+vec3(0.,.33,.67))))+gloss*.42*thin;
  }
#ifdef BELLY
  c=mix(c,mix(uTone[3],vec3(1.),.35)*(.72+.26*ao)+rim*uTone[1]*.4,smoothstep(.02,-BELLY,vRest.y)*.72);
#endif
  if(uDay>.01){
   vec4 a=gas(p*.3+vLook*.1+vec3(0.,0.,t*.01)),b=gas(p*.9+a.xyz*.4);
   vec3 opal=.5+.5*cos(6.283*(edge*.85+vRest.y*.30+vRest.z*.20+a.r*.7+vec3(0.,.33,.67)));
   vec3 d=mix(vec3(.62,.66,.90),vec3(1.,.985,.99),lit*.7+.3*ao)*(.66+.28*ao)*(.86+.14*lit);d=mix(d,d*(.62+.56*opal),.62);
   d=mix(d,mix(uTone[1],vec3(1.),.62),.34*smoothstep(.45,.75,b.r))+pow(b.b,7.)*.20*vec3(1.,.86,.62);
   d=mix(d,vec3(.95,.70,.32),clamp(mark.x*.5+mark.y*.75,0.,.9))+gloss*.4+sheen*.05+rim*vec3(.34,.24,.10);
#ifdef BELLY
   d*=mix(vec3(1.,.60,.80),vec3(1.,.93,.96),smoothstep(.12,-BELLY,vRest.y));
#endif
   c=night>.01?mix(c,d,uDay):d;
  }
#ifdef CHEEK
  c=mix(c,uTone[0]*.4+uDay*vec3(.30,.18,.26),line*.9);
  // Rosy cheeks.
  vec2 cheek=(vRest.zy-uEye.xy)/uEye.z-CHEEK;c=mix(c,mix(vec3(1.,.42,.66),uTone[3],.12)*(.75+.3*lit),.85*exp(-dot(cheek,cheek)*2.)*smoothstep(.25,.6,abs(vRestN.x)));
#else
  c=mix(c,uTone[0]*.5+uDay*vec3(.30,.18,.26),line*.85)+(1.-smoothstep(.0,.03,abs(lips-.017)))*.10*uTone[3];
#endif
 }
 gl_FragColor=vec4(c,vSkin.z);}`;
// While a body comes and goes it is half transparent. Its nearest surface is laid down
// first and only that is painted, or the far side and all that lies inside would show.
export function ghostly(solid){return [false,true].map(colorWrite=>{const m=new T.ShaderMaterial({defines:solid.defines,vertexShader:solid.vertexShader,fragmentShader:solid.fragmentShader,side:solid.side,fog:false,toneMapped:false,transparent:true,colorWrite});m.uniforms=solid.uniforms;return m})}
export function twice(g){const n=g.index.count;g.clearGroups();g.addGroup(0,n,0);g.addGroup(0,n,1);return g}
// The glow around it: a second skin a little further out, of which only the far side is drawn.
export const auraF=`varying vec3 vNor,vEye;varying float vA,vHue;uniform vec3 uTone[4];uniform float uDay;
void main(){float k=pow(clamp(-dot(normalize(vNor),normalize(vEye))*1.12-.12,0.,1.),2.)*vA;vec3 c=mix(uTone[1],uTone[3],k)*k*1.05;gl_FragColor=mix(vec4(c,0.),vec4(vec3(1.,.95,.82),1.)*k*.34,uDay);}`;

// ---- Ribbons -----------------------------------------------------------------------
// list: {p: points from the root to the tip, w: width, n: steps, seed, hue: 0 to 1, limb:
// [part, weight], sway}. The vertex carries the middle line; the shader gives it width.
export function ribbons(list,steps=12){
 let n=0,m=0;for(const q of list){const s=q.n||steps;n+=(s+1)*2;m+=s*6}
 const pos=new Float32Array(n*3),way=new Float32Array(n*3),hair=new Float32Array(n*4),limb=new Float32Array(n*4),idx=new (n>65535?Uint32Array:Uint16Array)(m),p=new T.Vector3(),t=new T.Vector3();let v=0,i=0;
 for(const [k,q] of list.entries()){
  const line=new T.CatmullRomCurve3(q.p.map(a=>new T.Vector3(...a))),s=q.n||steps,seed=q.seed??k*1.731%6.283;
  for(let j=0;j<=s;j++){line.getPoint(j/s,p);line.getTangent(j/s,t);for(const side of [-1,1]){p.toArray(pos,v*3);t.toArray(way,v*3);hair.set([side,j/s,q.w,seed],v*4);limb.set([...(q.limb||[0,0]),q.hue??.5,q.sway??1],v*4);v++}
   if(j){const a=v-4;idx.set([a,a+1,a+2,a+2,a+1,a+3],i);i+=6}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('way',new T.BufferAttribute(way,3));g.setAttribute('hair',new T.BufferAttribute(hair,4));g.setAttribute('strand',new T.BufferAttribute(limb,4));g.setIndex(new T.BufferAttribute(idx,1));return g
}
// Light laid over the picture: adds at night, covers a little by day.
export const glowing={transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide};
// Give a point of the middle line its width: `here` and `next` in front of the eye.
export const spread=`vec3 spread(vec3 here,vec3 next,float side,float w){vec3 d=next-here,s=cross(d,here);float l=length(s);return here+(l>1e-6?s/l:vec3(0.,1.,0.))*side*w;}`;
export const ribbonF=`${gasF}uniform vec3 uTone[4];uniform float uTime,uDay;varying vec4 vHair;varying vec2 vMore;
void main(){float x=vHair.x,v=vHair.y,s=vHair.w;
 float flow=gas(vec3(x*.22+s,v*.62-uTime*.16,s*.37)).r,silk=gas(vec3(x*.95+s*2.,v*.30-uTime*.07,s)).a,far=clamp(fwidth(x)*1.3-.15,0.,1.);silk=mix(silk,.56,far);
 float body=pow(max(0.,1.-x*x),1.4),core=exp(-x*x*22.),k=(1.-smoothstep(.35,1.,v))*smoothstep(0.,.05,v+.02);
 // Veils that leave a fin come out of nothing, so no edge shows where they start.
#ifdef LATE
 k*=smoothstep(0.,LATE,v);
#endif
 float a=k*(body*(.17+.95*smoothstep(.40,.72,silk)*(.3+flow))+core*(.34-.2*v))*vMore.y;
 vec3 night=mix(mix(uTone[3],vec3(1.),.12),mix(uTone[1],uTone[2],vMore.x),smoothstep(0.,.62,v+.25*(flow-.5)));
 night+=vec3(1.)*pow(max(0.,1.-abs(fract(v*3.-uTime*.35+s)-.5)*9.),2.)*core*.5;
 vec3 day=mix(vec3(1.,.93,.74),mix(vec3(.98,.70,.86),vec3(.62,.80,1.),vMore.x),smoothstep(.05,.8,v))+core*.12;
 gl_FragColor=mix(vec4(night,.72)*min(1.,a*.62),vec4(day,1.)*min(1.,a*1.15),uDay);}`;
export const tones=list=>({value:list.map(c=>new T.Vector3(...c))});
export const signs=list=>({value:list.map(q=>new T.Vector4(...q))});
