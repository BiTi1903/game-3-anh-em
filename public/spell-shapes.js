// Shapes of light shared by the companions and the fish of the highest rank.
// The noise, the pen of the magic signs, the star of the seal, the feather and
// the kinks of the lightning are adapted from Eteru-ThreeJS-VFX by SunneV
// (Apache License 2.0, https://github.com/SunneV/Eteru-ThreeJS-VFX, files
// src/effects/formKit/glsl.js, circle.js and bolt.js). Changed here: fewer
// octaves, no loops over cells, one flat picture instead of many meshes.
// The license is in eteru-LICENSE.txt.
export const noise=`
float cellular(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float lattice(vec3 p){
 vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
 return mix(mix(mix(cellular(i),cellular(i+e.yxx),f.x),mix(cellular(i+e.xyx),cellular(i+e.yyx),f.x),f.y),
  mix(mix(cellular(i+e.xxy),cellular(i+e.yxy),f.x),mix(cellular(i+e.xyy),cellular(i+e.yyy),f.x),f.y),f.z);
}
float strata(vec3 p){return .66*lattice(p)+.34*lattice(p.yzx*2.07+17.3);}
`;
export const signs=`
float strokeAt(vec2 q,vec2 a,vec2 b){vec2 d=b-a;return length(q-a-d*clamp(dot(q-a,d)/dot(d,d),0.,1.));}
float glyph(vec2 q,float id){
 id=id*13.7+2.;
 float a=cellular(vec3(id,3.1,1.)),b=cellular(vec3(id,7.7,2.)),c=cellular(vec3(id,1.3,5.)),x=.5*(a-.5),side=a>.5?1.:-1.;
 float d=strokeAt(q,vec2(x,-.72),vec2(x+.3*(b-.5),.72));
 d=min(d,strokeAt(q,vec2(x,.62-.5*b),vec2(x+side*.55,.72*(c-.35))));
 return min(d,strokeAt(q,vec2(x+side*.55,.72*(c-.35)),vec2(x+side*.12,-.6*b)));
}
float inked(float d,float w){float f=fwidth(d)+1e-4;return smoothstep(w+f,w-f,abs(d));}
// Rings, a star of k points and twelve written signs on a circle of radius 1.
float sealAt(vec2 p,float k,float jump,float id){
 float r=length(p),a=atan(p.y,p.x)/6.2832,i=floor(a*12.+.5),b=i/12.*6.2832,star=9.;
 for(int n=0;n<8;n++){
  if(float(n)>k-.5)break;
  float s=float(n)/k*6.2832,e=s+jump/k*6.2832;
  star=min(star,strokeAt(p/.74,vec2(cos(s),sin(s)),vec2(cos(e),sin(e))));
 }
 vec2 u=vec2(cos(b),sin(b)),q=vec2(dot(p,vec2(-u.y,u.x)),dot(p,u)-.87)/.1;
 float rim=min(abs(r-1.),abs(r-.74)),pen=max(abs(q.x),abs(q.y))<1.4?glyph(q,id+mod(i+12.,12.))*.1:.2;
 return max(max(inked(rim,.012),inked(star*.74,.01)),inked(pen,.016))+.35*exp(-20.*min(min(rim,star*.74),pen));
}
`;
// Small things that fly: `kind` picks one, q lies in the square -1..1.
// rgb is not multiplied by the cover yet.
export const bits=`
vec4 bitAt(vec2 q,float kind,float id,vec3 body,vec3 glow){
 float r=length(q),a=atan(q.y,q.x);
 if(kind<.5){ // ember
  vec2 e=vec2(q.x*(1.5+.9*q.y),q.y*.8);float k=length(e);
  return vec4(mix(body,glow,smoothstep(.55,.1,k)),smoothstep(.62,.3,k)+.3*pow(max(0.,1.-r),2.));
 }
 if(kind<1.5){ // snowflake
  float s=abs(mod(a+.5236,1.0472)-.5236),x=r*cos(s),y=r*sin(s);
  float arm=smoothstep(.09,.03,y)*step(x,.92),barb=smoothstep(.08,.03,abs(y-(x-.42)*.8))*step(.42,x)*step(x,.72)+smoothstep(.07,.03,abs(y-(x-.2)*.8))*step(.2,x)*step(x,.4);
  return vec4(mix(body,glow,.75),min(1.,arm+barb)+.18*max(0.,1.-r));
 }
 if(kind<2.5){ // bubble
  float rim=smoothstep(.62,.84,r)*smoothstep(.96,.88,r),shine=smoothstep(.24,.08,length(q-vec2(-.34,.38)));
  return vec4(mix(body,glow,shine+.45*rim),clamp(rim*.85+shine+.14*step(r,.9),0.,1.));
 }
 if(kind<3.5){ // petal
  float v=(q.y+1.)*.5,wide=.52*pow(max(0.,sin(3.1416*pow(v,.7))),.8),notch=smoothstep(.0,.1,abs(q.x)+.86-v);
  float cover=smoothstep(wide,wide-.14,abs(q.x))*notch*step(.01,v)*step(v,.99);
  return vec4(mix(body,glow,v*.7+.3*smoothstep(.05,.0,abs(q.x))),cover);
 }
 if(kind<4.5){ // sign
  float d=glyph(q*1.15,id);
  return vec4(mix(body,glow,smoothstep(.14,.04,d)),smoothstep(.17,.07,d)+.32*exp(-5.*d)*max(0.,1.-r));
 }
 if(kind<5.5){ // feather
  float v=(q.y+1.)*.5,x=q.x-.1*q.y*q.y,wide=.5*pow(max(0.,sin(3.1416*pow(v,1.5))),.7),barb=.5+.5*sin((q.y-abs(x)*1.2)*60.);
  float quill=smoothstep(.07,.03,abs(x))*step(v,.92);
  return vec4(mix(body,glow,.25+.2*barb+.5*quill),max(smoothstep(wide,wide-.14,abs(x))*(.9+.1*barb),quill)*step(.0,v)*step(v,1.));
 }
 if(kind<6.5){ // star
  float s=max(0.,1.-abs(q.x)*8.)*(1.-abs(q.y))+max(0.,1.-abs(q.y)*8.)*(1.-abs(q.x)),core=smoothstep(.3,.05,r);
  return vec4(mix(body,glow,min(1.,core+s)),clamp(s+core+.25*pow(max(0.,1.-r),2.),0.,1.));
 }
 // butterfly
 vec2 w=vec2(abs(q.x),q.y);
 float up=length((w-vec2(.44,.3))*mat2(.8,-.6,.6,.8)*vec2(1.,1.5)),low=length((w-vec2(.32,-.36))*vec2(1.2,1.1)),trunk=smoothstep(.07,.03,w.x)*step(abs(q.y),.5);
 float cover=max(max(smoothstep(.5,.42,up),smoothstep(.36,.28,low)),trunk);
 return vec4(mix(body,glow,smoothstep(.3,.1,min(up,low+.06))+trunk),cover);
}
`;
export const kinds={ember:0,snow:1,bubble:2,petal:3,sign:4,feather:5,star:6,butterfly:7};
