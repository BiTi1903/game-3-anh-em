import * as T from './three.module.min.js?v=0d1ad2426ba9';

// The water of Đảo San Hô: its colours in five seas and three hours of the day, and the
// ways to draw the open sea, the sand, all that grows, the shadows of the fish, sunbeams,
// bubbles and far animals. All of it moves in the shaders. JavaScript only turns the clock.
const {PI,sin,cos,min,max,floor,sqrt}=Math,TAU=PI*2;

// top, middle and low water, sunlight, sand and its shade, light from above and from below.
const waters=[
 [0x62dcf0,0x0f8ed4,0x083a90,0xfff4d0,0xfff0d4,0xd8b098,0xc9f6ff,0x5a78c8],
 [0xc4f58a,0x22a284,0x07434f,0xf6ffc0,0xf0ecb8,0x9db87a,0xd2ffd8,0x2f7a68],
 [0xf4b0ee,0x7c5cee,0x2a1a86,0xffe2fb,0xf9dcee,0xb389cf,0xecd6ff,0x6a4fc4],
 [0x5a92f0,0x18309a,0x040830,0xbcd4ff,0x7088d0,0x2a3888,0x9fc0ff,0x2b2f86],
 [0xbdeec4,0x1794b0,0x0b3f86,0xffe6a0,0xffe8b8,0xd0a070,0xfff0cc,0x3f7eb6]
];
// What the hour does to them: how much, and with which colours.
const hours=[
 null,
 {ink:[0xffb59a,0xc05a98,0x3a1c70,0xffc59a,0xffd2b4,0xb0708c,0xffc9c0,0x8a4a9a],much:.5,sun:-.5,bright:.98,glow:.12},
 {ink:[0x9ebcff,0x28409e,0x070c3c,0xcfdcff,0x8f9fdc,0x3a4490,0x9db6ff,0x2c2f86],much:.74,sun:.5,bright:.8,glow:.6}
];
export function mood(region,theme){
 const hour=hours[theme],list=waters[region].map((k,i)=>{const c=new T.Color(k);return hour?c.lerp(new T.Color(hour.ink[i]),hour.much):c});
 const [top,middle,low,sun,sand,shade,sky,earth]=list,deep=region===3;
 return {top,middle,low,sun,sand,shade,sky,earth,night:Math.min(1,(hour?.glow||0)+(deep?.6:0)),side:hour?.sun??.35,bright:(hour?.bright??1)*(deep?.8:1)}
}

// 256 dots that repeat. Red: the net of sunlight under waves. Green: soft clouds of noise.
// Blue: the cups of polyps. Alpha: grains of sand.
let pattern;
export function* weave(){
 if(pattern)return pattern;
 const n=256,data=new Uint8Array(n*n*4);let seed=91;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647),ease=t=>t*t*(3-2*t);
 const grids=[4,8,16,32,64].map(k=>[k,Float32Array.from({length:k*k},rand)]),cells=22,webs=7,knots=Array.from({length:webs*webs},()=>[rand(),rand()]),ties=Array.from({length:25},()=>[rand(),rand()]),cups=Array.from({length:cells*cells},()=>[.2+.6*rand(),.2+.6*rand()]);
 for(let y=0;y<n;y++){
  if(!(y%8))yield;
  for(let x=0;x<n;x++){
   const u=x/n,v=y/n;
   // The net of light that a wavy surface throws on the floor: walls between bent cells.
   // Two nets lie over each other, so the light gathers in glints and not in even cells.
   const web=(k,turn,list)=>{
    const a=turn?v:u,b=turn?1-u:v,X=(a+.035*sin(TAU*(b*2+.3+turn))+.02*sin(TAU*(b*3+a*2)))*k,Y=(b+.035*sin(TAU*(a*2+.7))+.02*cos(TAU*(a*3-b*2)))*k,gx=floor(X),gy=floor(Y);let f1=9,f2=9;
    for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const [e,f]=list[(gy+q+k*2)%k*k+(gx+p+k*2)%k],d=Math.hypot(gx+p+e-X,gy+q+f-Y);if(d<f1){f2=f1;f1=d}else if(d<f2)f2=d}
    const wall=f2-f1;return min(1,.8*Math.exp(-wall*wall*90)+.36*Math.exp(-wall*4))
   };
   const one=web(webs,0,knots),two=web(5,1,ties),net=min(1,one*two*1.5+.3*min(one,two));
   let cloud=0,part=.5;
   for(const [k,list] of grids){const a=u*k,b=v*k,p=floor(a),q=floor(b),s=ease(a-p),t=ease(b-q),at=(e,f)=>list[f%k*k+e%k];cloud+=part*((at(p,q)*(1-s)+at(p+1,q)*s)*(1-t)+(at(p,q+1)*(1-s)+at(p+1,q+1)*s)*t);part/=2}
   let near=9;const cx=floor(u*cells),cy=floor(v*cells);
   for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const [e,f]=cups[(cy+b+cells)%cells*cells+(cx+a+cells)%cells];near=min(near,(cx+a+e-u*cells)**2+(cy+b+f-v*cells)**2)}
   data.set([net*255,min(255,max(0,(cloud-.18)*1.55*255)),max(0,1-sqrt(near)*1.5)*255,rand()*255],(y*n+x)*4)
  }
 }
 pattern=new T.DataTexture(data,n,n);pattern.wrapS=pattern.wrapT=T.RepeatWrapping;pattern.magFilter=T.LinearFilter;pattern.minFilter=T.LinearMipmapNearestFilter;pattern.generateMipmaps=true;pattern.needsUpdate=true;
 return pattern
}

// Shared by everything below. `frame`: middle and half size of what the camera sees.
// The colour of the open sea is soft, so the corners work it out and the dots only blend it.
export const seaCorner=`
uniform float tall,night;uniform vec4 frame;uniform vec3 top,middle,low,sun;uniform vec2 lamp;varying vec3 vSea;
vec3 openSea(vec2 at){
 vec2 q=(frame.xy+at*frame.zw)/tall;float y=q.y;
 vec3 c=mix(low,middle,smoothstep(-.95,.3,y));c=mix(c,top,.78*pow(smoothstep(.05,1.25,y),1.7));
 vec2 d=q-lamp;return c+sun*(.13*exp(-dot(d,d)*2.6)+.04*exp(-dot(d,d)*.6))*(1.-.35*night);
}
`;
export const seaWords=`
uniform float clock,tall,night,bright;uniform vec4 frame;uniform vec3 top,middle,low,sun;uniform vec2 lamp;uniform sampler2D net;
varying vec3 vSea;
// Bright places bend towards white only at the very end, so colours stay full.
vec3 calm(vec3 c){float m=max(c.r,max(c.g,c.b)),x=max(0.,m-.55)*2.222;return c*(m<.55?1.:(.55+.45*x/(1.+x))/m);}
// The net of light. One look at the pattern, bent by slow waves.
float ripple(vec2 p){float a=sin(p.y*2.1+clock*.9),b=cos(p.x*1.8+clock*.7);
 vec2 n=texture2D(net,p*.15+vec2(.02*a+.011*clock,.02*b+.007*clock)).rg;return n.r*(.55+.9*n.g+.3*a*b);}
`;
const paint=(name,fragment)=>seaWords+fragment+'\n#include <colorspace_fragment>\n}//'+name;

export function reefLooks(){
 // One box for each number, shared by all the looks.
 const sea={clock:{value:0},tall:{value:4.5},night:{value:0},bright:{value:1},frame:{value:new T.Vector4(0,0,2,4.5)},top:{value:new T.Color()},middle:{value:new T.Color()},low:{value:new T.Color()},sun:{value:new T.Color()},
  lamp:{value:new T.Vector2(.35,1.25)},net:{value:pattern||null},sand:{value:new T.Color()},shade:{value:new T.Color()},sky:{value:new T.Color()},earth:{value:new T.Color()},grown:{value:0},lean:{value:0}};
 const pick=(...names)=>Object.fromEntries(['clock','tall','night','bright','frame','top','middle','low','sun','lamp','net',...names].map(k=>[k,sea[k]]));
 const all=[],look=(name,uniforms,vertexShader,fragment,more={})=>{const m=new T.ShaderMaterial({name:'reef-'+name,uniforms,vertexShader,fragmentShader:paint(name,fragment),toneMapped:false,...more});all.push(m);return m};
 const water=()=>look('sea',pick(),seaCorner+'varying vec2 vAt;void main(){vAt=position.xy;vSea=openSea(vAt);gl_Position=vec4(position.xy,.99999,1.);}',`
varying vec2 vAt;
void main(){
 vec2 q=(frame.xy*.8+vAt*frame.zw)/tall;vec3 c=vSea;
 // Sunbeams fan out from the lamp and wander.
 vec2 d=q-lamp;float a=d.x/max(.25,-d.y+.35),far=length(d);
 float beam=texture2D(net,vec2(a*.5+clock*.004,.13+clock*.0021)).g;beam*=beam;
 c+=sun*smoothstep(.2,.62,beam)*exp(-far*.75)*smoothstep(-1.1,.6,q.y)*(.2-.09*night);
 // The underside of the waves, far above.
 float roof=smoothstep(.5,1.25,q.y);vec2 s=vec2(q.x*(2.6-1.1*q.y),4.2/max(.2,1.75-q.y));
 c+=sun*roof*(1.5*ripple(s*2.2)+.12)*.4*(1.-.4*night);
 // Three far reefs, each paler than the one before it.
 for(int i=0;i<3;i++){
  float k=float(i),x=q.x*(1.1-.2*k)+frame.x*(.03+.05*k)+k*3.7,line=texture2D(net,vec2(x*.2,.21+k*.27)).g*.8;
  float hill=-.52-.13*k+line*(.72-.1*k),body=smoothstep(.012,-.012,q.y-hill);
  c=mix(c,mix(vSea,low*.9+middle*.08,.24+.2*k),body*(.75+.1*k));
 }
 gl_FragColor=vec4(calm(c*bright),1.);`,{depthWrite:false});
 const shared=seaCorner+'uniform float clock,grown,lean;varying vec2 vAt;varying vec3 vSpot;\n';
 const sand=()=>look('sand',pick('sand','shade','lean'),`attribute float dim;varying float vDim;${shared}void main(){
 vSpot=position;vDim=dim;vec3 p=position;p.x+=p.z*lean;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);vAt=gl_Position.xy/gl_Position.w;vSea=openSea(vAt);}`,`
uniform vec3 sand,shade;varying vec3 vSpot;varying float vDim;
float dune(vec2 p){float w=texture2D(net,p*.045).g,k=sin(p.y*13.+sin(p.x*.9)*1.3+w*15.+p.x*1.6);return .5+.5*k*smoothstep(.15,.6,texture2D(net,p*.06+.4).g);}
void main(){
 vec2 p=vSpot.xz;float a=dune(p),b=dune(p+vec2(.03,.045)),cloud=texture2D(net,p*.09).g,grain=texture2D(net,p*1.3).a;
 // Ripples are lit from the front right.
 float slope=(a-b)*.62;vec3 c=mix(shade,sand,clamp(.72+slope*.6+.5*(cloud-.5)+.22*(grain-.5),0.,1.));
 c*=mix(vec3(.36,.36,.62),vec3(1.),vDim);
 float light=1.15*ripple(p*1.5+a*.03);
 c=c*.74+(c*.6+.4)*sun*light*(1.25-.5*night)*mix(.35,1.,vDim);
 c+=sun*step(.985,grain)*step(.55,texture2D(net,p*.7+clock*.01).g)*.35;
 float far=smoothstep(1.5,-6.8,vSpot.z);c=mix(c*mix(vec3(1.),vec3(.72,.92,1.),far),vSea,far*far*(3.-2.*far));
 // In front the floor sinks into the shade of the glass.
 c=mix(c,low,.5*smoothstep(2.5,8.,vSpot.z));
 gl_FragColor=vec4(calm(c*bright),1.);`);
 // The corners carry all that is soft: haze, glow and full colour. The dots add skin and light.
 const grown=(name,cut)=>look(name,pick('sky','earth','grown','lean'),`attribute vec4 life;varying float vRough;varying vec2 vHaze;varying vec3 vInk,vUp,vGlow;${shared}void main(){
 vSpot=position;vRough=life.w;vUp=normal;vInk=max(vec3(0.),mix(vec3(dot(color,vec3(.3,.55,.15))),color,1.3));vec3 p=position;
 float t=clock*.8+life.y;p.x+=life.x*(sin(t)+.35*sin(t*2.3+p.y*2.));p.z+=life.x*.6*cos(t*.8+p.x);p.y-=abs(life.x)*.12*(1.+sin(t));
 vGlow=color*life.z*(.55+2.3*night)*(1.+.25*sin(clock*1.1+life.y*3.));
 // The deeper in the picture, the bluer.
 float far=smoothstep(-2.4,-8.6,p.z);vHaze=vec2(far,.27*smoothstep(-1.55,-2.5,p.y)*(1.-far));
 p.y=mix(-3.4,p.y,grown);p.x+=p.z*lean;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);vAt=gl_Position.xy/gl_Position.w;vSea=openSea(vAt);}`,`
uniform vec3 sky,earth;varying vec3 vSpot,vInk,vUp,vGlow;varying float vRough;varying vec2 vHaze;
void main(){${cut}
 vec3 n=normalize(vUp);if(n.z<-.05)n=-n;
 // Cups of polyps or worn stone, printed from the side and from above.
 vec2 p=abs(n.y)>.75?vSpot.xz:vec2(vSpot.x+vSpot.z,vSpot.y);float polyp=min(1.,vRough),stone=clamp(vRough-1.,0.,1.);
 vec4 skin=texture2D(net,p*mix(.62,.3,stone));
 vec3 ink=vInk*mix(1.+polyp*(skin.b-.32)*.62,1.+(skin.g-.5)*1.5-.42*skin.r+.3*(skin.b-.3),stone);
 n+=vec3(.25,.5,.3)*polyp*(mix(skin.b,skin.g*1.6-.35-.5*skin.r,stone)-.4);
 float day=max(0.,dot(n,vec3(.36,.8,.48))*.72+.28),edge=1.-min(1.,abs(n.z));edge*=edge;
 vec3 lit=ink*(mix(earth,sky,.5+.5*n.y)*.5+sun*(day*day*.72+(1.-stone)*.26*edge));
 // Light comes through what is thin, and the net of sunlight runs over what looks up.
 lit+=(ink*.65+.35)*sun*ripple(vec2(vSpot.x+vSpot.y*.35,vSpot.z+vSpot.y*.5)*1.5)*(.75-.35*night)*clamp(n.y*1.2+.35,0.,1.);
 lit=mix((lit+vGlow)*vec3(1.-.14*vHaze.x,1.-.05*vHaze.x,1.),vSea,vHaze.x*.94);
 gl_FragColor=vec4(calm(mix(lit,low,vHaze.y)*bright),1.);`,{vertexColors:true,side:T.DoubleSide});
 const grow=()=>grown('grow',''),lace=()=>grown('lace',`
 vec2 h=vSpot.xy+vec2(vSpot.z*.4,0.);float hole=texture2D(net,h*.9).b,rough=1.-min(1.,vRough);if(hole<.1+.6*rough*rough)discard;`);
 // Two rows of numbers for each fish: where its shadow lies, how large and how dark.
 const shadow=()=>look('shadow',pick('lean'),`attribute vec3 mark;varying vec3 vMark;${shared}void main(){vMark=mark;vSpot=position;vec3 p=position;p.x+=p.z*lean;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);vAt=gl_Position.xy;vSea=openSea(vAt);}`,`
varying vec3 vMark;
void main(){vec2 p=vMark.xy;float body=length(vec2((p.x-.12)/.72,p.y/.5)),fin=length(vec2((p.x+.72)/.26,p.y/.62));
 float a=max(smoothstep(1.,.25,body),.7*smoothstep(1.,.2,fin))*vMark.z;if(a<.01)discard;gl_FragColor=vec4(low*.35*a,a);`,{side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 const beams=()=>look('beam',pick(),`${seaCorner}attribute vec3 mark;varying vec3 vMark;varying vec2 vAt;void main(){vMark=mark;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);vAt=gl_Position.xy;vSea=openSea(vAt);}`,`
varying vec3 vMark;
void main(){float x=vMark.x,wide=smoothstep(1.,.1,abs(x)),dust=texture2D(net,vec2(x*.16+vMark.z*1.7+clock*.006,vMark.y*.12-clock*.004)).g;
 float a=wide*wide*smoothstep(0.,.45,vMark.y)*smoothstep(.28,.75,dust)*(.7+.3*sin(clock*.33+vMark.z*9.));gl_FragColor=vec4(sun*a*(.062-.02*night),0.);`,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 // Bubbles rise in strings, dust hangs in the light. mark: corner, size, kind. seed: which one.
 const motes=()=>look('mote',pick(),`${seaCorner}uniform float clock;attribute vec4 mark;attribute vec2 seed;varying vec2 vAt,vCorner;varying vec3 vKind;void main(){
 vec3 p=position;float s=seed.x,t=clock,k=mark.w,fade;
 if(k>.5){float life=fract(t*(.045+.03*fract(s*7.3))+seed.y);p.y+=life*7.4;p.x+=.1*sin(t*1.6+s*40.+life*9.)*(.3+life);fade=smoothstep(0.,.04,life)*smoothstep(1.,.9,life);}
 else{p.x+=.35*sin(t*.11+s*30.);p.y+=.4*sin(t*.09+s*50.)+.1*sin(t*.5+s*9.);fade=.35+.65*pow(.5+.5*sin(t*(.4+s)+s*60.),2.);}
 vCorner=mark.xy;vKind=vec3(k,fade,s);vec4 q=modelViewMatrix*vec4(p,1.);q.xy+=mark.xy*mark.z*(k>.5?1.+.1*sin(t*3.+s*20.):1.);gl_Position=projectionMatrix*q;vAt=gl_Position.xy/gl_Position.w;vSea=openSea(vAt);}`,`
varying vec2 vCorner;varying vec3 vKind;
void main(){float r=length(vCorner);if(r>1.)discard;vec3 c;float a;
 if(vKind.x>.5){float rim=smoothstep(.55,.93,r)*smoothstep(1.,.93,r),spark=smoothstep(.3,.05,length(vCorner-vec2(-.38,.42)))+.5*smoothstep(.22,.02,length(vCorner-vec2(.4,-.42)));a=.08+.62*rim;c=mix(top,vec3(1.),.45)*a+vec3(1.)*spark*.85;a=min(1.,a+spark*.5);}
 else{float g=pow(1.-r,2.4);vec3 ink=mix(sun,mix(vec3(.35,1.,.9),vec3(1.,.5,.95),vKind.z),night);c=ink*g*(.55+1.1*night);a=0.;}
 gl_FragColor=vec4(c*vKind.y,a*vKind.y);`,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 // Animals far away. home: the middle of the round they swim. life.w: 0 a shoal, 1 jellyfish, 2 mantas.
 const drift=()=>look('drift',pick('sky'),`${seaCorner}uniform float clock;attribute vec4 life,home;varying vec2 vAt;varying vec3 vInk,vUp;varying vec2 vGlow;void main(){
 vec3 p=position,n=normal;float id=life.y,t=clock;
 if(life.w<.5){
  float a=t*(.1+.012*sin(id*9.))*sign(home.w)+id,wag=sin(t*7.+id*20.);p.z+=wag*.18*max(0.,.2-p.x);
  vec2 way=vec2(-sin(a)*2.3,cos(a)*.75)*sign(home.w);float turn=atan(-way.y,way.x),c=cos(turn),s=sin(turn);
  p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);
  p+=home.xyz+vec3(cos(a)*2.3+.5*sin(id*37.),.34*sin(id*53.)+.16*sin(t*.5+id*3.)+.25*sin(a*2.),sin(a)*.75+.4*cos(id*29.));
 }else if(life.w<1.5){
  float beat=sin(t*1.5+id);p.xz*=1.-.16*beat*life.x;p.y*=1.+.1*beat*life.x;p.x+=(1.-life.x)*.09*sin(t*1.3+id+p.y*5.);
  p+=home.xyz+vec3(.3*sin(t*.13+id*2.),.38*sin(t*.21+id)+.05*beat,0.);
 }else{
  p.y+=life.x*sin(t*1.1+id-abs(p.z)*1.4);float a=t*.07*home.w+id,c=cos(-a-1.57),s=sin(-a-1.57);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
  p+=home.xyz+vec3(cos(a)*3.4,.5*sin(a*2.+id),sin(a)*1.1);
 }
 vInk=color;vUp=n;vGlow=vec2(life.z,life.w);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);vAt=gl_Position.xy/gl_Position.w;vSea=openSea(vAt);}`,`
uniform vec3 sky;varying vec3 vInk,vUp;varying vec2 vGlow;
void main(){vec3 n=normalize(vUp);if(n.z<0.)n=-n;bool jelly=vGlow.y>.5&&vGlow.y<1.5;
 vec3 c=vInk*(sky*(.5+.3*n.y)+sun*max(0.,.35+.65*n.y)*.7);
 if(jelly){float rim=pow(1.-abs(n.z),1.6),a=.16+.6*rim;c=vInk*(.18+.8*rim+.55*vGlow.x)*(.7+.3*night);gl_FragColor=vec4(c*bright*(.4+a),a*.7);}
 else gl_FragColor=vec4(mix(c,vSea,vGlow.x)*bright,1.);`,{vertexColors:true,side:T.DoubleSide,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 return {sea,water,sand,grow,lace,shadow,beams,motes,drift,
  set(region,theme){const m=mood(region,theme);for(const k of ['top','middle','low','sun','sand','shade','sky','earth'])sea[k].value.copy(m[k]);sea.night.value=m.night;sea.bright.value=m.bright;sea.lamp.value.set(m.side,1.25);return m},
  dispose(){for(const m of all)m.dispose()}}
}
