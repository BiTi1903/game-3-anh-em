import * as T from './three.module.min.js?v=66e2159e4019';
// Light and everything that floats in Sảnh Danh Vọng. Each effect is one draw:
// the movement happens on the GPU, from a clock that all of them share.
const tau=Math.PI*2,canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};
export const picture=(w,h,draw)=>{const map=new T.CanvasTexture(canvas(w,h,draw));map.colorSpace=T.SRGBColorSpace;return map};
const rgb=c=>{const v=new T.Color(c).convertLinearToSRGB();return [v.r,v.g,v.b]},paint=c=>new T.Vector3(...rgb(c));
const css=c=>'#'+c.toString(16).padStart(6,'0');

// ---- Small pictures -------------------------------------------------------------
// White shapes on one sheet, four by four. Every piece brings its own colour.
export const shapes=['glow','spark','petal','heart','star','paper','leaf','bubble','dot','fluff','butterfly','note','fish','lantern','paw','puff'];
const cell=128;
const draws={
 glow(g){const q=g.createRadialGradient(0,0,0,0,0,60);q.addColorStop(0,'#fff');q.addColorStop(.18,'#ffffffb0');q.addColorStop(.5,'#ffffff30');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(-64,-64,128,128)},
 spark(g){for(const [w,h] of [[60,5],[5,60],[24,3.4]]){g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(0,0,0,-h);g.quadraticCurveTo(0,0,w,0);g.quadraticCurveTo(0,0,0,h);g.quadraticCurveTo(0,0,-w,0);g.fill()}const q=g.createRadialGradient(0,0,0,0,0,26);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(-64,-64,128,128)},
 petal(g){const q=g.createLinearGradient(0,-50,0,50);q.addColorStop(0,'#fff');q.addColorStop(1,'#cfcfcf');g.fillStyle=q;g.beginPath();g.moveTo(0,52);g.bezierCurveTo(-52,20,-44,-44,-10,-48);g.quadraticCurveTo(0,-38,10,-48);g.bezierCurveTo(44,-44,52,20,0,52);g.fill()},
 heart(g){g.beginPath();g.moveTo(0,50);g.bezierCurveTo(-74,0,-50,-52,-22,-48);g.bezierCurveTo(-8,-47,0,-34,0,-26);g.bezierCurveTo(0,-34,8,-47,22,-48);g.bezierCurveTo(50,-52,74,0,0,50);g.fill();g.fillStyle='#ffffff';g.globalCompositeOperation='source-atop';g.globalAlpha=.4;g.beginPath();g.ellipse(-24,-24,12,8,-.7,0,tau);g.fill()},
 star(g){g.lineJoin='round';g.lineWidth=12;g.strokeStyle='#fff';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?22:46;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}g.closePath();g.fill();g.stroke()},
 paper(g){g.fillStyle='#fff';g.fillRect(-26,-44,52,88);g.fillStyle='#d4d4d4';g.fillRect(-26,0,52,44)},
 leaf(g){g.beginPath();g.moveTo(0,-54);g.bezierCurveTo(44,-20,34,30,0,52);g.bezierCurveTo(-34,30,-44,-20,0,-54);g.fill();g.strokeStyle='#bdbdbd';g.lineWidth=5;g.beginPath();g.moveTo(0,-40);g.lineTo(0,58);g.stroke()},
 bubble(g){const q=g.createRadialGradient(0,0,20,0,0,54);q.addColorStop(0,'#ffffff08');q.addColorStop(.75,'#ffffff30');q.addColorStop(.93,'#ffffffd8');q.addColorStop(1,'#fff0');g.fillStyle=q;g.beginPath();g.arc(0,0,54,0,tau);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(-20,-24,13,8,-.8,0,tau);g.fill();g.globalAlpha=.6;g.beginPath();g.arc(20,26,5,0,tau);g.fill()},
 dot(g){const q=g.createRadialGradient(0,0,10,0,0,40);q.addColorStop(0,'#fff');q.addColorStop(.7,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(-64,-64,128,128)},
 fluff(g){g.strokeStyle='#ffffffcc';g.lineWidth=2.4;for(let i=0;i<13;i++){const a=-Math.PI*(.08+.84*i/12),x=Math.cos(a)*42,y=Math.sin(a)*42;g.beginPath();g.moveTo(0,8);g.lineTo(x,y);g.stroke();g.beginPath();g.arc(x,y,4,0,tau);g.fill()}g.beginPath();g.moveTo(0,8);g.lineTo(0,48);g.stroke();g.beginPath();g.ellipse(0,50,4,8,0,0,tau);g.fill()},
 butterfly(g){for(const s of [-1,1]){g.fillStyle='#fff';g.beginPath();g.moveTo(0,0);g.bezierCurveTo(s*20,-56,s*62,-54,s*56,-20);g.bezierCurveTo(s*52,2,s*24,6,0,4);g.fill();g.fillStyle='#e2e2e2';g.beginPath();g.moveTo(0,4);g.bezierCurveTo(s*30,4,s*48,20,s*36,42);g.bezierCurveTo(s*24,54,s*6,34,0,10);g.fill();g.fillStyle='#ffffff';g.globalAlpha=.5;g.beginPath();g.arc(s*40,-26,8,0,tau);g.fill();g.globalAlpha=1}g.fillStyle='#4a3b52';g.beginPath();g.ellipse(0,2,4,24,0,0,tau);g.fill()},
 note(g){g.lineWidth=8;g.strokeStyle='#fff';g.beginPath();g.moveTo(-16,34);g.lineTo(-16,-38);g.lineTo(32,-48);g.lineTo(32,22);g.stroke();for(const [x,y] of [[-28,36],[20,24]]){g.beginPath();g.ellipse(x,y,15,11,-.3,0,tau);g.fill()}},
 fish(g){g.beginPath();g.moveTo(50,0);g.bezierCurveTo(30,-34,-14,-30,-30,-4);g.lineTo(-56,-28);g.quadraticCurveTo(-46,0,-56,28);g.lineTo(-30,4);g.bezierCurveTo(-14,30,30,34,50,0);g.fill();g.fillStyle='#d2d2d2';g.beginPath();g.moveTo(10,-24);g.quadraticCurveTo(-6,-46,-22,-34);g.lineTo(-12,-18);g.fill();g.fillStyle='#ffffff';g.globalCompositeOperation='source-atop';g.fillStyle='#bfbfbf';g.fillRect(4,-40,8,80);g.fillRect(-16,-40,6,80);g.fillStyle='#31304a';g.beginPath();g.arc(32,-5,5.5,0,tau);g.fill()},
 lantern(g){const q=g.createLinearGradient(0,-46,0,46);q.addColorStop(0,'#d8d8d8');q.addColorStop(.7,'#fff');q.addColorStop(1,'#fff');g.fillStyle=q;g.beginPath();g.moveTo(-24,-46);g.quadraticCurveTo(0,-56,24,-46);g.bezierCurveTo(44,-20,38,20,24,44);g.lineTo(-24,44);g.bezierCurveTo(-38,20,-44,-20,-24,-46);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(0,44,22,6,0,0,tau);g.fill()},
 paw(g){g.beginPath();g.ellipse(0,20,28,23,0,0,tau);g.fill();for(const [x,y,r] of [[-37,-4,.5],[-15,-30,.16],[15,-30,-.16],[37,-4,-.5]]){g.beginPath();g.ellipse(x,y,11,16,r,0,tau);g.fill()}},
 puff(g){for(const [x,y,r] of [[0,6,46],[-22,8,34],[24,10,32],[4,-14,34]]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#ffffff88');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(-64,-64,128,128)}}
};
let sheet=null;
export const atlas=()=>sheet??=(()=>{
 const map=picture(cell*4,cell*4,g=>shapes.forEach((name,i)=>{g.save();g.translate((i%4+.5)*cell,(Math.floor(i/4)+.5)*cell);g.fillStyle='#fff';draws[name](g);g.restore()}));
 map.colorSpace=T.NoColorSpace;map.generateMipmaps=true;return map
})();

// ---- Skies ----------------------------------------------------------------------
const skyV='varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}';
const skyF=`varying vec3 vDir;uniform float uTime,uStars,uAurora,uClouds,uDeep,uMoon,uHall;uniform vec3 uTop,uMid,uLow,uGlow,uOrb;uniform vec4 uAt;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float cloud(vec2 p){return noise(p)*.5+noise(p*2.1+3.7)*.28+noise(p*4.3+9.1)*.15+noise(p*8.7)*.07;}
void main(){vec3 d=normalize(vDir);float h=d.y*1.75+.1,a=atan(d.x,-d.z);
 vec3 c=mix(uLow,uMid,smoothstep(-.06,.24,h));c=mix(c,uTop,smoothstep(.16,.62,h));
 c=mix(c,uLow*.86,smoothstep(.0,-.5,h)*.6);
 vec3 o=normalize(uAt.xyz);float near=max(0.,dot(d,o));
 c+=uGlow*(pow(near,9.)*.2+pow(near,60.)*.22);
 if(uStars>.0){
  vec2 q=vec2(a*30.,h*20.),i=floor(q),f=fract(q)-.5;float r=hash(i);vec2 s=(vec2(hash(i+7.3),hash(i+3.1))-.5)*.7;float l=length(f-s),tw=.55+.45*sin(uTime*(1.+r*3.)+r*40.);
  c+=vec3(.92,.94,1.)*step(.45,r)*(smoothstep(.05+.045*r,.0,l)+.16*step(.93,r)*smoothstep(.34,.0,l))*tw*uStars*smoothstep(.05,.3,h);
  c+=mix(vec3(.55,.4,.9),vec3(.9,.6,.8),noise(vec2(a*3.,h*5.)))*pow(cloud(vec2(a*2.2+h*3.,h*3.4-a)),3.)*.55*uStars;
  float turn=floor(uTime/5.5),u=fract(uTime/5.5)*5.5;vec2 from=vec2(hash(vec2(turn,1.))*2.-1.,.5+.24*hash(vec2(turn,2.))),way=normalize(vec2(hash(vec2(turn,3.))-.5,-.42)),e=vec2(a,h)-from-way*u*.9;
  float along=dot(e,-way),off=abs(dot(e,vec2(way.y,-way.x)));c+=vec3(1.,.97,.9)*step(0.,along)*smoothstep(.28,.0,along)*smoothstep(.005,.0,off)*step(u,.9)*uStars;
 }
 if(uAurora>.0){for(int k=0;k<2;k++){float n=float(k),x=a*(2.2+n)+n*4.,b=.26+.1*n+.08*sin(x*1.3+uTime*.12)+.03*sin(x*3.7-uTime*.2),v=h-b,ray=.6+.4*sin(x*14.+3.*sin(x*2.+uTime*.2));
  c+=mix(vec3(.16,.9,.62),vec3(.62,.3,1.),clamp(v*4.,0.,1.))*smoothstep(0.,.03,v)*exp(-max(v,0.)*(7.+4.*ray))*ray*.62*uAurora;}}
 if(uMoon>.0){vec3 x=normalize(cross(vec3(0.,1.,0.),o)),y=cross(o,x);vec2 m=vec2(dot(d,x),dot(d,y))/uAt.w;float l=length(m);
  if(dot(d,o)>0.&&l<1.25){float crater=uMoon>1.5?0.:noise(m*2.6+4.)*.16+noise(m*6.)*.06;c=mix(c,uOrb*(1.04-crater-.14*l*l),smoothstep(1.02,.97,l));c+=uOrb*.3*smoothstep(1.25,1.,l)*step(1.,l);}}
 if(uClouds>.0){float y=h+.1;vec2 q=vec2(a*2.6+uTime*.006,h*9.);float n=cloud(q*vec2(1.,.8))*smoothstep(.5,.0,abs(h-.02)*1.4);c=mix(c,mix(uLow,vec3(1.),.62),smoothstep(.38,.72,n)*uClouds);
  if(h<-.02){vec2 g=d.xz/-h;float w=cloud(g*.55+uTime*.02);c=mix(c,mix(uMid,vec3(1.),.3+.6*w),smoothstep(-.02,-.2,h)*uClouds*.85);}}
 if(uDeep>.0){float w=0.;for(int k=0;k<3;k++){float n=float(k);w+=pow(.5+.5*sin(a*(9.+n*5.)+n*2.+sin(uTime*.3+n)*1.4),8.)*(.7-.18*n);}
  c+=vec3(.5,.95,1.)*w*.3*smoothstep(-.1,.7,h)*uDeep;float z=cloud(d.xz/max(.1,h+.2)*2.+uTime*.1);c+=vec3(.6,1.,1.)*pow(z,3.)*smoothstep(.45,.95,h)*.8*uDeep;}
 if(uHall>.0){c*=.72+.28*smoothstep(-.4,.6,cos(a*7.));}
 gl_FragColor=vec4(c,1.);}`;
// The same sky as a still picture, for a weak phone and for the CPU renderer.
function painted(s){
 return picture(1024,512,(g,w,h)=>{
  const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,css(s.top));q.addColorStop(.28,css(s.top));q.addColorStop(.42,css(s.mid));q.addColorStop(.52,css(s.low));q.addColorStop(1,css(s.low));g.fillStyle=q;g.fillRect(0,0,w,h);
  let r=9;const rnd=()=>(r=r*16807%2147483647)/2147483647;
  if(s.stars)for(let i=0;i<340;i++){g.globalAlpha=(.3+rnd()*.7)*s.stars;g.fillStyle='#fff';g.fillRect(rnd()*w,rnd()*h*.48,1+rnd()*1.4,1+rnd()*1.4)}
  g.globalAlpha=1;
  const [x,y,z]=s.at||[0,.4,-1],l=Math.hypot(x,y,z),u=(.5+Math.atan2(x,-z)/tau)*w,v=(.5-Math.asin(y/l)/Math.PI)*h,k=(s.size||.12)*w/tau;
  const glow=g.createRadialGradient(u,v,0,u,v,k*5);glow.addColorStop(0,css(s.glow)+'aa');glow.addColorStop(1,css(s.glow)+'00');g.fillStyle=glow;g.fillRect(0,0,w,h);
  if(s.orb){g.fillStyle=css(s.orb);g.beginPath();g.arc(u,v,k,0,tau);g.fill()}
  if(s.clouds){g.fillStyle='#fff';for(let i=0;i<90;i++){g.globalAlpha=.1*s.clouds;g.beginPath();g.ellipse(rnd()*w,h*(.5+rnd()*.12),30+rnd()*60,8+rnd()*12,0,0,tau);g.fill()}g.globalAlpha=1}
 })
}

// ---- Pieces that float ------------------------------------------------------------
const swarmV=`attribute vec4 seed;attribute vec4 look;uniform float uTime,uSway,uSpin,uFlap,uTwinkle,uWiggle,uShow;uniform vec3 uBox,uMid,uDrift;uniform vec2 uSize;varying vec2 vUv;varying vec4 vC;
void main(){float w=seed.w,pace=.6+.8*w;vec3 u=fract(seed.xyz+uDrift/uBox*uTime*pace);vec3 p=(u-.5)*uBox+uMid;
 p.x+=sin(uTime*(.5+w)+w*40.)*uSway;p.y+=sin(uTime*(.7+w*.6)+w*71.)*uSway*.35;p.z+=cos(uTime*(.4+w)+w*23.)*uSway;
 vec2 q=position.xy;float a=uSpin*(uTime*(w-.5)*2.4+w*50.),light=1.;
 if(uWiggle>0.){q.y+=sin(q.x*4.-uTime*(7.+4.*w)+w*30.)*.07*(1.-q.x);if(uDrift.x*(1.)<0.)q.x=-q.x;}
 if(uFlap>0.)q.x*=.25+.75*abs(sin(uTime*(8.+5.*w)+w*20.));
 else if(uSpin>0.&&uTwinkle==0.){float f=cos(uTime*(1.2+2.*w)+w*31.);q.x*=mix(1.,f,.8);light=.74+.26*abs(f);}
 float s=sin(a),c=cos(a);q=mat2(c,-s,s,c)*q;
 float size=mix(uSize.x,uSize.y,fract(w*7.31)),e=smoothstep(0.,.12,u.y)*smoothstep(1.,.82,u.y)*smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x);
 float tw=uTwinkle>0.?pow(abs(sin(uTime*(.6+w*1.3)+w*60.)),3.):1.;
 vec4 m=viewMatrix*vec4(p,1.);m.xy+=q*size*(uTwinkle>0.?tw:1.);
 float i=look.w;vUv=(vec2(mod(i,4.),3.-floor(i/4.))+uv)/4.;vC=vec4(look.rgb*light,e*uShow);gl_Position=projectionMatrix*m;}`;
const pieceF='uniform sampler2D uMap;varying vec2 vUv;varying vec4 vC;void main(){vec4 t=texture2D(uMap,vUv);float a=t.a*vC.a;if(a<.01)discard;gl_FragColor=vec4(t.rgb*vC.rgb,a);}';
const beamV='attribute vec4 tint;varying vec2 vUv;varying vec4 vC;varying float vEdge;void main(){vUv=uv;vC=tint;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);vEdge=abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}';
const beamF='uniform float uTime,uShow;varying vec2 vUv;varying vec4 vC;varying float vEdge;void main(){float y=vUv.y,a=pow(1.-y,1.7)*smoothstep(0.,.02,y)*pow(vEdge,1.6),r=.82+.18*sin(vUv.x*50.+uTime*.6)*sin(vUv.x*19.-uTime*.4);gl_FragColor=vec4(vC.rgb,a*r*vC.a*uShow);}';
const rayV='varying vec2 vUv;void main(){vUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const rayF='uniform float uTime,uShow,uStrength;uniform vec3 uTint;varying vec2 vUv;void main(){float r=length(vUv),a=atan(vUv.y,vUv.x),k=pow(.5+.5*sin(a*12.+uTime*.16),3.)*.6+pow(.5+.5*sin(a*19.-uTime*.11+1.),4.)*.5;float f=smoothstep(1.,.12,r);gl_FragColor=vec4(uTint,(k*f*f*.5+pow(f,3.)*.16)*uShow*uStrength);}';
const boomV=`attribute vec4 ray;attribute float group;uniform float uTime,uPx,uShow;uniform vec3 uWide;varying vec4 vC;
float hash(float n){return fract(sin(n*91.7)*43758.5453);}
void main(){float period=2.6+hash(group)*2.2,t=uTime/period+hash(group+3.),turn=floor(t),u=fract(t)*period,k=group*17.+turn*3.1;
 vec3 o=vec3((hash(k)-.5)*uWide.x,uWide.y*(.72+.4*hash(k+1.)),uWide.z-4.*hash(k+2.));float up=min(1.,u/.55),e=max(0.,u-.55);
 vec3 p=mix(vec3(o.x,-2.,o.z),o,1.-pow(1.-up,2.));p+=ray.xyz*(1.9+hash(k+4.)*1.1)*(1.-exp(-2.4*e))*step(.001,e);p.y-=e*e*.42;
 float life=e>0.?clamp(1.-e/1.75,0.,1.):.6*step(ray.w,.12);vec3 c=.55+.45*cos(6.283*(hash(k+5.)+vec3(0.,.33,.67)+ray.w*.12));c=mix(c,vec3(1.),.25+.35*step(.8,ray.w));
 vC=vec4(c,life*(.65+.35*sin(uTime*24.+ray.w*60.))*uShow);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*(.09+.08*ray.w)*(.4+.6*life)/-m.z;}`;
const boomF='varying vec4 vC;void main(){float l=length(gl_PointCoord-.5),a=smoothstep(.5,.0,l);if(a*vC.a<.01)discard;gl_FragColor=vec4(vC.rgb+pow(a,4.)*.5,a*vC.a);}';
const fireV='attribute vec4 spot;varying vec2 vUv;varying float vSeed;void main(){vUv=uv;vSeed=spot.x*3.1+spot.z*7.7;vec4 m=viewMatrix*vec4(spot.xyz,1.);m.xy+=vec2(position.x*.72,position.y+.5)*spot.w;gl_Position=projectionMatrix*m;}';
const fireF=`uniform float uTime,uShow;uniform vec3 uHot,uCool;varying vec2 vUv;varying float vSeed;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){vec2 q=vec2(vUv.x*2.-1.,vUv.y);float t=uTime*1.7+vSeed,n=noise(vec2(q.x*2.4+vSeed,q.y*3.-t*1.5))*.6+noise(vec2(q.x*5.,q.y*6.-t*2.6))*.4;
 q.x+=(n-.5)*.7*q.y;float w=.62*sqrt(max(0.,q.y+.03))*pow(max(0.,1.-q.y),.75)*2.,f=smoothstep(w,w*.35,abs(q.x))*smoothstep(1.,.5,q.y+(n-.5)*.5)*smoothstep(0.,.05,vUv.y);
 vec3 c=mix(uCool,uHot,smoothstep(.2,.9,f*(1.2-q.y)));c=mix(c,vec3(1.,.98,.86),smoothstep(.75,1.,f*(1.25-q.y*1.3)));gl_FragColor=vec4(c,f*uShow);}`;
const cloudV='attribute vec4 spot;attribute vec4 tint;uniform float uTime;varying vec2 vUv;varying vec4 vC;void main(){vUv=(vec2(3.,0.)+uv)/4.;vC=tint;vec3 p=spot.xyz;p.x+=sin(uTime*.11+spot.z)*.3;p.y+=sin(uTime*.23+spot.x*2.)*.09;vec4 m=viewMatrix*vec4(p,1.);m.xy+=position.xy*spot.w*vec2(1.25,.8);gl_Position=projectionMatrix*m;}';
const haloV='attribute vec4 spot;attribute vec4 tint;attribute float kind;uniform float uTime;varying vec2 vUv;varying vec4 vC;void main(){float k=kind>.5?pow(abs(sin(uTime*.9+spot.x*7.3+spot.y*3.1)),3.):.86+.14*sin(uTime*2.+spot.x*5.+spot.y*3.);vUv=(vec2(kind>.5?1.:0.,3.)+uv)/4.;vC=tint;vec4 m=viewMatrix*vec4(spot.xyz,1.);m.xy+=position.xy*spot.w*2.*k;gl_Position=projectionMatrix*m;}';
const burstV=`attribute vec4 seed;attribute vec4 look;uniform float uTime,uStart,uShow;uniform vec3 uFrom;varying vec2 vUv;varying vec4 vC;
void main(){float t=max(0.,uTime-uStart),w=seed.w,a=seed.x*6.283,e=1.-exp(-2.6*t);vec3 p=uFrom+vec3(cos(a)*(.4+seed.y),.5+seed.z*1.5,sin(a)*(.4+seed.y)*.7+.25)*e*1.35;p.y-=t*t*.34*(.5+w);p.x+=sin(t*3.+w*30.)*.09;
 float r=(w-.5)*.9*sin(t*4.+w*20.),s=sin(r),c=cos(r),size=(.12+.17*w)*smoothstep(0.,.14,t);vec4 m=viewMatrix*vec4(p,1.);m.xy+=mat2(c,-s,s,c)*position.xy*size;float i=look.w;vUv=(vec2(mod(i,4.),3.-floor(i/4.))+uv)/4.;vC=vec4(look.rgb,(1.-smoothstep(1.1,2.1,t+w*.4))*uShow);gl_Position=projectionMatrix*m;}`;

export function effects(group,{low=false,cpu=false}={}){
 const clock={value:0},show={value:1},px={value:900},all=[],moves=[],quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 let roll=77;const rnd=()=>(roll=roll*16807%2147483647)/2147483647,few=n=>Math.max(1,Math.round(n*(low?.45:1)));
 const add=(mesh,order=5)=>{mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.renderOrder=order;group.add(mesh);all.push(mesh);return mesh};
 const shader=(vertexShader,fragmentShader,uniforms,bright=true)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{uTime:clock,uShow:show,...uniforms},transparent:true,depthWrite:false,blending:bright?T.AdditiveBlending:T.NormalBlending});
 const plate=()=>{const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;for(const k of ['position','uv'])g.setAttribute(k,q.attributes[k]);return g};
 const many=(g,key,size,values)=>g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(values),size));
 const fx={
  clock,
  sky(s){
   const still=low||cpu,g=new T.SphereGeometry(cpu?60:120,still?28:32,still?16:20);
   if(still){const m=new T.Mesh(g,new T.MeshBasicMaterial({map:painted(s),side:T.BackSide,depthWrite:cpu,toneMapped:false,fog:false}));g.scale(-1,1,1);m.material.side=T.FrontSide;m.rotation.y=-Math.PI/2;return add(m,-10)}
   const at=new T.Vector4(...(s.at||[0,.4,-1]),s.size||.12);
   const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:skyV,fragmentShader:skyF,side:T.BackSide,depthWrite:false,uniforms:{uTime:clock,uTop:{value:paint(s.top)},uMid:{value:paint(s.mid)},uLow:{value:paint(s.low)},uGlow:{value:paint(s.glow)},uOrb:{value:paint(s.orb||0xffffff)},uAt:{value:at},
    uStars:{value:s.stars||0},uAurora:{value:s.aurora||0},uClouds:{value:s.clouds||0},uDeep:{value:s.deep||0},uMoon:{value:s.orb?s.sun?2:1:0},uHall:{value:s.indoor||0}}}));
   return add(m,-10)
  },
  // shape: names from the sheet · box and mid: the room they fill · drift: metres
  // a second · sway, spin: how they wander and turn · glow: they add light
  swarm({shape='spark',n=60,colors=[0xffffff],box=[9,7,6],mid=[0,3.4,0],drift=[0,.3,0],sway=.25,spin=1,size=[.08,.18],glow=false,twinkle=false,flap=false,wiggle=false,order=6}){
   if(cpu)return;const g=plate(),kinds=[shape].flat().map(k=>shapes.indexOf(k)),seeds=[],looks=[],total=few(n);
   for(let i=0;i<total;i++){seeds.push(rnd(),rnd(),rnd(),rnd());looks.push(...rgb(colors[i%colors.length]),kinds[i%kinds.length])}
   many(g,'seed',4,seeds);many(g,'look',4,looks);g.instanceCount=total;
   return add(new T.Mesh(g,shader(swarmV,pieceF,{uMap:{value:atlas()},uBox:{value:new T.Vector3(...box)},uMid:{value:new T.Vector3(...mid)},uDrift:{value:new T.Vector3(...drift)},uSway:{value:sway},uSpin:{value:spin},uSize:{value:new T.Vector2(...size)},uFlap:{value:+flap},uTwinkle:{value:+twinkle},uWiggle:{value:+wiggle}},glow)),order)
  },
  // Pillars of light: [x, y, z, radius, height, colour, strength].
  beams(list){
   if(cpu)return;const g=new T.CylinderGeometry(1.18,1,1,low?18:30,1,true);g.translate(0,.5,0);
   const m=new T.InstancedMesh(g,shader(beamV,beamF,{}),list.length),o=new T.Object3D(),tints=[];m.material.side=T.DoubleSide;
   list.forEach(([x,y,z,r,h,c,k=.6],i)=>{o.position.set(x,y,z);o.scale.set(r,h,r);o.updateMatrix();m.setMatrixAt(i,o.matrix);tints.push(...rgb(c),k)});many(g,'tint',4,tints);return add(m,4)
  },
  // Lamps that search the air above a runway: [x, y, z, colour, phase].
  sweep(list,{long=11,wide=.9}={}){
   if(cpu)return;const g=new T.CylinderGeometry(wide,.07,long,22,1,true);g.translate(0,long/2,0);
   for(const [x,y,z,c,phase] of list){
    const m=add(new T.InstancedMesh(g.clone(),shader(beamV,beamF,{}),1),4);m.material.side=T.DoubleSide;m.setMatrixAt(0,new T.Matrix4());many(m.geometry,'tint',4,[...rgb(c),.5]);m.position.set(x,y,z);
    moves.push(t=>m.rotation.set(-.12+Math.sin(t*.45+phase)*.12,0,Math.sin(t*.6+phase*1.7)*.42-Math.sign(x)*-.12))
   }
   g.dispose()
  },
  rays([x,y,z],size,c,k=1){if(cpu)return;const m=add(new T.Mesh(new T.PlaneGeometry(size,size),shader(rayV,rayF,{uTint:{value:paint(c)},uStrength:{value:k}},false)),1);m.position.set(x,y,z);return m},
  fireworks({wide=[16,7.5,-7],n=5}={}){
   if(cpu)return;const g=new T.BufferGeometry(),each=few(130),pos=[],ray=[],set=[];
   for(let b=0;b<n;b++)for(let i=0;i<each;i++){const y=1-2*(i+.5)/each,r=Math.sqrt(1-y*y),a=i*2.39996,k=.86+rnd()*.2;pos.push(0,0,0);ray.push(Math.cos(a)*r*k,y*k,Math.sin(a)*r*k,rnd());set.push(b+1)}
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('ray',new T.Float32BufferAttribute(ray,4));g.setAttribute('group',new T.Float32BufferAttribute(set,1));
   return add(new T.Points(g,shader(boomV,boomF,{uPx:px,uWide:{value:new T.Vector3(...wide)}})),2)
  },
  // Flames: [x, y, z, height].
  fire(list,hot=0xffd25a,cool=0xf0461e){if(cpu)return;const g=plate();many(g,'spot',4,list.flat());g.instanceCount=list.length;return add(new T.Mesh(g,shader(fireV,fireF,{uHot:{value:paint(hot)},uCool:{value:paint(cool)}})),7)},
  // A ring of soft clouds under the stage.
  clouds({colors=[0xffffff],n=26,near=6.4,y=-1.1,size=[3,5.4],alpha=.85}={}){
   if(cpu)return;const g=plate(),spots=[],tints=[],total=few(n);
   for(let i=0;i<total;i++){const a=Math.PI*(.5+(i+.5)/total*1)+(i%2?.12:-.12)+Math.PI*0,r=near+rnd()*5,front=i%4===0;const b=front?(rnd()-.5)*2.2:a+Math.PI/2;spots.push([Math.sin(b)*r*(front?.95:1.15),y-rnd()*1.3-(front?.7:0),Math.cos(b)*r,size[0]+rnd()*(size[1]-size[0])]);tints.push(...rgb(colors[i%colors.length]),alpha*(.6+.4*rnd()))}
   const order=spots.map((_,i)=>i).sort((a,b)=>spots[a][2]-spots[b][2]);
   many(g,'spot',4,order.flatMap(i=>spots[i]));many(g,'tint',4,order.flatMap(i=>tints.slice(i*4,i*4+4)));g.instanceCount=total;
   return add(new T.Mesh(g,shader(cloudV,pieceF,{uMap:{value:atlas()}},false)),0)
  },
  // Light in the air around lamps and stones: {x, y, z, r, c, star}.
  halos(list,k=1){
   if(cpu||!list.length)return;const g=plate();many(g,'spot',4,list.flatMap(l=>[l.x,l.y,l.z,l.r]));many(g,'tint',4,list.flatMap(l=>[...rgb(l.c),(l.star?.9:.42)*k]));many(g,'kind',1,list.map(l=>+!!l.star));g.instanceCount=list.length;
   return add(new T.Mesh(g,shader(haloV,pieceF,{uMap:{value:atlas()}})),5)
  },
  // Hearts or stars that fly up once around a winner.
  burst({shape='heart',n=34,colors=[0xff5f95,0xffa3c4,0xffffff]}={}){
   if(cpu)return ()=>{};const g=plate(),seeds=[],looks=[],from=new T.Vector3(),began={value:-99};
   for(let i=0;i<n;i++){seeds.push(rnd(),rnd(),rnd(),rnd());looks.push(...rgb(colors[i%colors.length]),shapes.indexOf([shape].flat()[i%[shape].flat().length]))}
   many(g,'seed',4,seeds);many(g,'look',4,looks);g.instanceCount=n;const m=add(new T.Mesh(g,shader(burstV,pieceF,{uMap:{value:atlas()},uStart:began,uFrom:{value:from}},false)),9);m.visible=false;moves.push(t=>{if(m.visible&&t-began.value>2.4)m.visible=false});
   return (x,y,z)=>{if(quiet)return;from.set(x,y,z);began.value=clock.value;m.visible=true}
  },
  // Rings of runes that turn on the ground.
  rune([x,y,z],r,c,speed=.12,alpha=.8){
   if(cpu)return;const m=add(new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:runes(),color:c,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),3);
   m.rotation.x=-Math.PI/2;m.position.set(x,y,z);moves.push(t=>{m.rotation.z=t*speed});return m
  },
  tick(t,height=900){clock.value=quiet?3.2:t;px.value=height*1.1;for(const move of moves)move(clock.value)},
  shine(k){show.value=k},
  clear(){for(const m of all){m.removeFromParent();m.geometry.dispose();const map=m.material.map;if(map&&map!==ring)map.dispose();m.material.dispose();m.dispose?.()}all.length=moves.length=0}
 };
 return fx
}
let ring=null;
const runes=()=>ring??=picture(512,512,g=>{
 g.translate(256,256);g.strokeStyle='#fff';g.fillStyle='#fff';
 for(const [r,w,a] of [[248,3,.9],[236,1.5,.6],[184,2.5,.9],[120,1.5,.5]]){g.globalAlpha=a;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
 g.globalAlpha=.85;
 for(let i=0;i<24;i++){g.save();g.rotate(i*tau/24);g.translate(0,-210);if(i%3===0){g.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,r=j%2?4:15;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}g.fill()}else{g.lineWidth=3;g.beginPath();g.moveTo(-6,-10);g.lineTo(i%2?6:0,0);g.lineTo(-6,10);g.moveTo(4,-9);g.lineTo(4,9);g.stroke()}g.restore()}
 g.globalAlpha=.4;g.lineWidth=2;for(const o of [0,Math.PI/8]){g.beginPath();for(let i=0;i<=8;i++){const a=o+i*3*tau/8;g.lineTo(Math.sin(a)*184,-Math.cos(a)*184)}g.stroke()}
 g.globalAlpha=.24;const q=g.createRadialGradient(0,0,60,0,0,250);q.addColorStop(0,'#fff0');q.addColorStop(.75,'#fff8');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(-256,-256,512,512)
});
export function forgetPictures(){sheet?.dispose();ring?.dispose();sheet=ring=null}
