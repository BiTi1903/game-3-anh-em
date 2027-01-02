import * as T from './three.module.min.js?v=bed49a3d12c3';
// The gate between worlds: a tear in the sky without any frame. It never leaves its
// place and never turns, only what is in it moves. Seen through it lies another sky,
// several layers deep, so it shifts when the camera does. Mist and light run around the
// torn edge, and sparks from all around are drawn into it.
const half=[15.5,20.5];
const riftV='varying vec2 vAt;varying vec3 vLook;void main(){vAt=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);vLook=transpose(mat3(modelMatrix))*(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}';
const riftF=`varying vec2 vAt;varying vec3 vLook;uniform float uTime,uNight,uSeen;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
// Folded mist: thin bright threads where the cloud turns.
float threads(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){float n=1.-abs(2.*noise(p)-1.);s+=a*n*n;p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float stars(vec2 p,float often,float t){vec2 id=floor(p),f=fract(p)-.5;float h=hash(id);if(h<often)return 0.;vec2 o=(vec2(hash(id+7.7),hash(id+3.3))-.5)*.6;f-=o;float l=length(f),k=fract(h*57.);
 return (.6+.4*sin(t*(1.+3.*k)+h*80.))*(exp(-l*l*260.)+k*k*.7*exp(-abs(f.x*f.y)*900.-l*l*42.));}
vec3 glowOf(float t){return vec3(.58,.36,.80)+vec3(.42,.34,.24)*cos(6.2832*(t+vec3(.02,.42,.70)));}
void main(){
 float T=uTime;vec2 q=vAt*vec2(${(half[0]/half[1]*2.32).toFixed(3)},2.0);
 // A tall eye with pointed ends, bent a little like a flame.
 q.x+=.10*sin(q.y*1.7+.6)*q.y;
 float tall=1.-pow(min(1.,abs(q.y)/1.42),2.2),open=max(.0,tall)*.82;
 float a=atan(q.y*.74,q.x),r=length(vec2(q.x,q.y*.62));
 // Everything runs around the middle and inwards, faster the nearer it is.
 float wind=a+1.15*log(r+.12)*1.6;vec2 ring=vec2(cos(wind-T*.16),sin(wind-T*.16));
 float mist=fbm(ring*1.7+vec2(r*2.6+T*.10,-r*1.4)),fold=threads(ring*2.3+vec2(r*3.4+T*.13,r*1.2-T*.05));
 float far=abs(q.x)/max(.03,open)-1.;                            // <0 in the tear, 0 at its edge
 float side=(abs(q.x)-open)*1.0;float edge=mix(side,length(vec2(q.x,(abs(q.y)-1.42)*1.4)),step(1.42,abs(q.y)));
 edge+=(mist-.47)*.52+(fold-.42)*.14;
 float inside=smoothstep(.03,-.10,edge),out1=max(0.,edge);
 // The other sky. Deeper layers follow the eye.
 vec3 look=normalize(vLook);vec2 slip=look.xy/max(.25,abs(look.z));vec2 p1=q*.62+slip*.55,p2=q*.50+slip*1.25,p3=q*.40+slip*2.3;
 float turn=T*.035;vec2 c=p2-vec2(.05,.12)-slip*1.25*.86;float cr=length(c*vec2(1.,1.5)),ca=atan(c.y*1.5,c.x);
 float arm=pow(.5+.5*cos(2.*(ca+2.4*log(cr+.05))+T*.22),2.2)*smoothstep(.95,.10,cr)*(.55+.9*fbm(c*7.+3.));
 float g1=fbm(p1*2.3+vec2(T*.02,-turn)),g2=fbm(p3*2.0-vec2(turn,T*.01)+5.);
 vec3 deep=vec3(.015,.006,.06)+vec3(.30,.05,.55)*smoothstep(.36,.80,g1)*1.15+vec3(.02,.30,.62)*smoothstep(.40,.82,g2)*1.25+vec3(.85,.16,.52)*pow(smoothstep(.45,.95,g1*g2*2.4),2.)*.9;
 deep+=mix(vec3(.35,.45,1.),vec3(1.,.62,.92),clamp(1.-cr*1.7,0.,1.))*arm*.95+vec3(1.,.90,.80)*exp(-cr*cr*70.)*1.25+vec3(.62,.42,1.)*exp(-cr*cr*9.)*.42;
 deep+=stars(p1*9.,.72,T)*vec3(.95,.92,1.)*1.2+stars(p2*15.+9.,.70,T*.8)*vec3(.70,.86,1.)*.9
#ifdef FINE
  +stars(p3*26.+4.,.62,T*.6)*vec3(1.,.80,.95)*.7
#endif
 ;
 // Darkness gathers just within the edge, then light breaks over it.
 deep*=mix(.42,1.,smoothstep(.0,-.42,edge));
 float hot=exp(-abs(edge)*22.),band=exp(-abs(edge-.02)*6.5),veil=exp(-out1*2.7)*(1.-inside),pulse=.86+.14*sin(T*.7+a*2.);
 vec3 tone=glowOf(wind*.16+r*.35-T*.02+mist*.5);
 vec3 light=tone*band*(.30+1.7*fold*fold*1.6)*pulse+mix(tone,vec3(1.,.95,1.),.72)*hot*(.35+1.35*fold);
 light+=tone*veil*(.10+1.5*smoothstep(.34,.86,fold*mist*2.))*.85;
 // Now and then a thread of lightning crawls along the edge.
 float beat=floor(T*.9),flick=step(.62,hash(vec2(beat,3.)))*pow(1.-fract(T*.9),2.);
 float vein=abs(edge-.10-.16*(noise(vec2(a*5.+beat*9.,beat))-.5)-.05*(noise(vec2(a*23.,beat*3.))-.5));light+=vec3(.78,.88,1.)*flick*exp(-vein*120.)*smoothstep(.35,.75,noise(vec2(a*1.4+beat*5.,beat)))*1.5;
 float rim=length(vAt),fade=smoothstep(1.,.62,max(abs(vAt.x),abs(vAt.y)))*smoothstep(1.12,.70,rim);
 light*=fade;
 vec3 nightC=deep*inside+light;float nightA=inside*.985;
 // By day the light lies on the sky as coloured mist, not as a lamp.
 float body=clamp(max(inside*.95,max(light.r,max(light.g,light.b))*.95),0.,1.);
 vec3 dayC=mix(tone*.62+.40,vec3(1.),clamp(hot*fold*1.6,0.,1.))*(body-inside*.95*step(.0,body))+mix(deep*1.35,tone*.55+.42,.4)*inside*.95+light*inside*.6;
 vec3 col=mix(dayC,nightC,uNight);col=col/(1.+.22*max(col.r,max(col.g,col.b)));
 gl_FragColor=vec4(max(col,0.),mix(body,nightA,uNight)*mix(1.,1.,fade));
 gl_FragColor*=uSeen;
 if(gl_FragColor.a+col.r+col.b<.004)discard;
}`;
const sparkV=`attribute vec4 seed;uniform float uTime,uPx,uNight;varying float vA;varying vec3 vC;
void main(){float f=fract(uTime*(.028+.03*seed.y)+seed.x),g=f*f,r=mix(1.25+.5*seed.z,.10,g),a=seed.w*6.2832+3.4*g*(1.4+seed.y)+uTime*.05;
 vec3 p=vec3(cos(a)*r*${(half[0]*.62).toFixed(2)},sin(a)*r*${(half[1]*.78).toFixed(2)},mix(5.+4.*seed.y,.3,g));
 vec4 m=modelViewMatrix*vec4(p,1.);vA=smoothstep(0.,.14,f)*smoothstep(1.,.86,f)*(.55+.45*sin(uTime*(1.+3.*seed.z)+seed.x*70.))*mix(.75,1.,uNight);
 vC=seed.y<.4?vec3(.70,.55,1.):seed.y<.7?vec3(.50,.86,1.):seed.y<.9?vec3(1.,.62,.90):vec3(1.,.93,.75);
 gl_Position=projectionMatrix*m;gl_PointSize=clamp(uPx*(.30+.95*seed.z*seed.z)*(1.15-.6*g)/-m.z,1.4,uPx*.05);}`;
const sparkF=`varying float vA;varying vec3 vC;uniform float uNight;void main(){vec2 q=gl_PointCoord-.5;float l=length(q),k=(pow(max(0.,1.-l*2.),2.6)+.8*exp(-abs(q.x*q.y)*900.)*pow(max(0.,1.-l*2.),1.5))*vA;if(k<.01)discard;gl_FragColor=vec4(mix(vC,vec3(1.),smoothstep(.16,.0,l))*k,k*.8*(1.-uNight));}`;
// time and night are shared uniforms. The mesh is the gate, its child the sparks.
// seen: how much of the gate the weather and the daylight leave.
export function rift({low,time,night,seen}){
 const over={transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor},px={value:700};
 const gate=new T.Mesh(new T.PlaneGeometry(half[0]*2,half[1]*2),new T.ShaderMaterial({...over,vertexShader:riftV,fragmentShader:riftF,defines:low?{OCT:3}:{OCT:5,FINE:1},uniforms:{uTime:time,uNight:night,uSeen:seen}}));
 const n=low?90:260,seed=new Float32Array(n*4);let roll=71;for(let i=0;i<n*4;i++){roll=roll*16807%2147483647;seed[i]=roll/2147483647}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('seed',new T.BufferAttribute(seed,4));
 const sparks=new T.Points(g,new T.ShaderMaterial({...over,vertexShader:sparkV,fragmentShader:sparkF,uniforms:{uTime:time,uNight:night,uPx:px}}));sparks.frustumCulled=false;sparks.raycast=()=>{};sparks.renderOrder=1;
 gate.raycast=()=>{};gate.add(sparks);gate.userData.lens=v=>{px.value=v};return gate
}
