import * as T from './three.module.min.js?v=290123f9e3ab';
// Deep below the islands turns a galaxy: arms of gas with thousands of stars in them.
// It has a place in the world, so it slides past the edge of the land when the camera
// moves. By day the same whirl is a sea of pearl-coloured cloud.
const deep=-21,wide=96;
const gasV='varying vec2 vAt;void main(){vAt=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const gasF=`varying vec2 vAt;uniform sampler2D uMist;uniform float uTime,uNight,uDay;
float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 pearl(float t){return vec3(.89,.86,.97)+vec3(.13,.09,.05)*cos(6.2832*(t+vec3(0.,.42,.7)));}
void main(){
 float r=length(vAt)/${wide.toFixed(1)};if(r>1.)discard;
 float turn=uTime*.0122173,c0=cos(turn),s0=sin(turn);vec2 p=mat2(c0,-s0,s0,c0)*vAt;
 float a=atan(p.y,p.x),wind=2.7*log(r+.09);
 vec2 m=p*.0065;vec4 n=texture2D(uMist,m),f=texture2D(uMist,m*3.1+n.rg*.22+uTime*.00055556),g=texture2D(uMist,m*8.3+f.ba*.12);
 float arm=.5+.5*cos(2.*(a-wind)+3.*(n.r-.5)),thin=pow(arm,4.2),spur=pow(.5+.5*cos(5.*(a-wind*.86)+5.*(f.g-.5)),4.);
 float cloud=(.25+1.3*f.r*f.r+.55*(g.g-.4))*(1.25*thin+.3*spur*arm),dust=smoothstep(.52,.74,f.b)*smoothstep(.35,.9,arm);
 float fall=smoothstep(1.,.52,r)*smoothstep(.02,.16,r),k=max(0.,cloud)*fall;
 vec3 night=mix(vec3(1.,.58,.50),mix(vec3(.52,.14,1.),vec3(.03,.50,1.),smoothstep(.34,.66,n.b)),smoothstep(.14,.42,r));
 night=mix(night,vec3(1.,.14,.50),smoothstep(.54,.74,n.a)*.7)*(k*.62*(1.-.62*dust))+vec3(.95,.72,.62)*exp(-r*r*46.)*.4+k*k*k*vec3(.5,.62,.9)*.12;night/=1.+.9*max(night.r,max(night.g,night.b));
 float veil=clamp(k*1.25+.16*fall*f.g,0.,.86);vec3 day=mix(pearl(r*1.5+n.b*.8),vec3(1.),.12+.78*clamp(g.g*1.5+f.r*.8-.75,0.,1.)*thin);
 night+=(grain(gl_FragCoord.xy)-.5)/200.;
 gl_FragColor=vec4(max(night,0.)*uNight+day*veil*uDay,veil*uDay);
}`;
const starsV=`attribute vec4 seed;uniform float uTime,uPx,uNight;varying float vA,vBig;varying vec3 vC;
void main(){
 float r=6.+${(wide-14).toFixed(1)}*pow(seed.x,.8),a=2.7*log(r/${wide.toFixed(1)}+.09)+seed.y+uTime*.0122173;vec3 p=vec3(cos(a)*r,position.y,sin(a)*r);
 vec4 m=modelViewMatrix*vec4(p,1.);vBig=smoothstep(.955,1.,seed.z);float blink=.62+.38*sin(uTime*(.6+seed.w*2.2)+seed.z*90.);
 vA=uNight*blink*smoothstep(${wide.toFixed(1)},${(wide*.6).toFixed(1)},r);
 vC=seed.w<.3?vec3(.55,.82,1.):seed.w<.55?vec3(1.,.72,.92):seed.w<.78?vec3(1.):vec3(1.,.86,.58);
 gl_Position=projectionMatrix*m;gl_PointSize=vA<.01?0.:clamp(uPx*(.16+.2*seed.w+1.5*vBig)/-m.z,1.3,uPx*.03);}`;
const starsF=`varying float vA,vBig;varying vec3 vC;
void main(){vec2 q=gl_PointCoord-.5;float l=length(q),dot1=1.-smoothstep(.1,.5,l),ray=max(1.-smoothstep(.02,.12,l),max(1.-smoothstep(0.,.03,abs(q.x)),1.-smoothstep(0.,.03,abs(q.y)))*pow(max(0.,1.-l*2.),1.7))+.4*pow(max(0.,1.-l*2.),3.),k=mix(dot1,ray,vBig)*vA;
 if(k<.01)discard;gl_FragColor=vec4(mix(vC,vec3(1.),vBig*(1.-smoothstep(0.,.14,l)))*k,0.);}`;

export function whirl({add,low,noise}){
 const time={value:0},night={value:0},day={value:0},px={value:600},over={transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};let roll=99;const rnd=()=>(roll=roll*16807%2147483647)/2147483647;
 const gas=add(new T.Mesh(new T.CircleGeometry(wide,48).rotateX(-Math.PI/2),new T.ShaderMaterial({...over,vertexShader:gasV,fragmentShader:gasF,uniforms:{uMist:{value:noise},uTime:time,uNight:night,uDay:day},side:T.DoubleSide})),-1.7);
 const n=low?1100:4200,at=new Float32Array(n*3),seed=new Float32Array(n*4),g=new T.BufferGeometry();
 for(let i=0;i<n;i++){const spread=(rnd()+rnd()+rnd()-1.5)*(i%4?.62:2);at[i*3+1]=(rnd()+rnd()-1)*3.4;seed.set([rnd(),(i%2)*Math.PI+spread,rnd(),rnd()],i*4)}
 g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('seed',new T.BufferAttribute(seed,4));
 const stars=add(new T.Points(g,new T.ShaderMaterial({...over,vertexShader:starsV,fragmentShader:starsF,uniforms:{uTime:time,uPx:px,uNight:night}})),-1.6);
 let x=0,z=0;
 return {
  // The player crossed a bridge: the whirl stays where it was and comes along slowly.
  moved(dx,dz=0){x-=dx;z-=dz},
  update({t,dt,night:k,day:q,scale,still}){
   x*=Math.exp(-dt*.05);z*=Math.exp(-dt*.05);gas.visible=k+q>.02;stars.visible=k>.02;night.value=k;day.value=q;time.value=still?0:t%3600;px.value=scale;
   gas.position.set(x,deep,z);stars.position.copy(gas.position)
  }
 }
}
