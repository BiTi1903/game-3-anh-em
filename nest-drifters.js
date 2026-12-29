import * as T from './three.module.min.js?v=54578ac16deb';
import {kit} from './nest-kit.js?v=54578ac16deb';
import {gasBox,gasF,gasDone,glowing,ribbonF,ribbons,signs,skinF,spread,tones} from './nest-nebula.js?v=54578ac16deb';
// The rays and the jellyfish between the stars, as a graphics chip draws them.
// nest-marvels.js tells where they are and keeps plain ones for devices without a chip.
const tau=Math.PI*2;
// ---- Rays ----------------------------------------------------------------------------
// Local +x points along the flight. One wing from the middle (w 0) to the tip (w 1), from
// the front edge (u 0) to the back (u 1), with the body swelling out of it.
const wing=(u,w,side,s)=>{
 const lead=1.72-.35*Math.exp(-(((w-.12)/.07)**2))-2.75*w**1.75,chord=(4.2-1.5*Math.sin(Math.PI*w)-.35*w)*(1-w**3.2)**.8,fat=.46*Math.exp(-((w/.2)**2))+.16*(1-w)**1.2;
 return [lead-chord*u-.05*Math.sin(w*30)*u*u*w,.26*w*w-.12*Math.sin(Math.PI*w)+s*fat*Math.sin(Math.PI*u**.62)*(s>0?1:.72),side*4.45*w]
};
function rayShape(low){
 const pos=[],nor=[],skin=[],idx=[],add=(kind,draw)=>{const k=kit(82,low?.6:1);draw(k);const g=k.finish(false).solid,o=skin.length/2;for(const v of g.attributes.position.array)pos.push(v);for(const v of g.attributes.normal.array)nor.push(v);for(const i of g.index.array)idx.push(i+o);for(let i=0;i<g.attributes.position.count;i++)skin.push(1,kind);g.dispose()};
 add(.12,k=>{for(const side of [-1,1]){
  for(const s of [1,-1])k.weave((u,w)=>wing(u,w,side,s),26,44,0xffffff,side*s<0);
  // The rolled fins that lead to the mouth.
  for(const s of [1,-1])k.weave((u,w)=>{const a=1.9*w*w,r=.30*(1-.62*w);return [1.25+1.15*Math.sin(Math.min(1.5,w*1.35))-.12*a,.02+.10*w+(u-.5)*r*Math.cos(a)+s*.035*Math.sin(Math.PI*u),side*(.62+.10*Math.sin(w*3)-.30*w*w+(u-.5)*r*Math.sin(a))]},8,16,0xffffff,side*s<0);
 }
 k.tube([[-2.1,.03,0],[-3.2,.08,0],[-4.8,.26,0],[-6.6,.6,0]],.13,0xffffff,{steps:26,s:8,end:.012})});
 {
  add(1,k=>{for(const side of [-1,1]){
   // Pearls along the front edge, and two rows of lamps over the back.
   for(let i=0;i<22;i++){const w=.2+.76*i/21,[x,y,z]=wing(.012,w,side,1);k.ball(x,y,z,.045-.022*w,.03,.04,0xffffff,7)}
   for(let i=0;i<13;i++){const w=.10+.066*i,[x,y,z]=wing(.38+.09*Math.sin(i*1.9),w,side,1);k.ball(x,y+.005,z,i%4?.036:.07,.024,i%4?.036:.07,0xffffff,8)}
   for(let i=0;i<5;i++)k.tube([[1.0-.24*i,-.31+.01*i,side*.34],[.95-.24*i,-.27,side*.55],[1.0-.24*i,-.2,side*.72]],.014,0xffffff,{steps:8,s:5,end:.006})
  }});
  add(2,k=>{for(const side of [-1,1])k.at(1.24,.17,side*.74,{rx:-side*.35},()=>k.ball(0,0,0,.23,.23,.09,0xffffff,20))})
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('skin',new T.Float32BufferAttribute(skin,2));g.setIndex(idx);return g
}
function rayTrails(low){
 const list=[],n=low?12:26;
 for(const side of [-1,1])for(let i=0;i<n;i++){const w=.16+.82*i/(n-1),[x,y,z]=wing(.985,w,side,1),l=1.5+1.5*w+.5*Math.sin(i*2.3);list.push({p:[[x,y,z],[x-.3*l,y+.05,z+.04*side],[x-.65*l,y+.12*Math.sin(i),z+.02*side],[x-l,y+.2*Math.sin(i*1.7),z-.1*side]],w:.10,hue:w,sway:1.4})}
 for(let i=0;i<9;i++){const a=i*2.4;list.push({p:[[-6.2,.52,0],[-7.1,.72+.05*Math.sin(a),.12*Math.cos(a)],[-8.2,.85+.2*Math.sin(a),.28*Math.cos(a)],[-9.4-.1*i,.9+.32*Math.sin(a),.4*Math.cos(a)]],w:.10,hue:i/8,sway:2})}
 return ribbons(list,low?7:12)
}
const beat=`uniform float uTime;float own(){return length(modelMatrix[0].xyz);}
void flap(inout vec3 p,float t){float s=abs(p.z)*.23,tail=max(0.,-p.x-1.9);p.y+=s*(1.32*sin(t-s*1.54+.28*max(p.x,-3.))+.25)*smoothstep(0.,.18,s);p.z*=1.-.08*s*abs(cos(t-s));p.z+=.19*tail*sin(t*.87-tail*1.0);p.y+=.1*tail*cos(t-tail*.9);}`;
const rayV=`attribute vec2 skin;varying vec3 vRest,vRestN,vNor,vEye,vLook;varying vec4 vSkin;varying float vHue;
${beat}
void main(){vec3 p=position,n=normal;float t=uTime*2.1+own()*4.;
 // The normal turns with the wing: two neighbours are moved along.
 vec3 a=normalize(cross(n,vec3(.31,.2,.93))),b=cross(n,a),q=p+a*.02,r=p+b*.02;flap(p,t);flap(q,t);flap(r,t);n=normalize(cross(q-p,r-p));
 vRest=position;vRestN=normal;vSkin=vec4(skin,1.,own()*2.);vHue=0.;vec4 w=modelMatrix*vec4(p,1.),m=viewMatrix*w;vNor=normalize(normalMatrix*n);vEye=normalize(-m.xyz);vLook=normalize((w.xyz-cameraPosition)*mat3(modelMatrix));gl_Position=projectionMatrix*m;}`;
const trailV=`attribute vec3 way;attribute vec4 hair,strand;varying vec4 vHair;varying vec2 vMore;
${beat}${spread}
vec3 flow(vec3 p){float v=hair.y,t=uTime*1.4+hair.w,k=v*(.3+.7*v)*strand.w;p.y+=(sin(t-v*4.)*.16+sin(t*1.8-v*7.)*.05)*k;p.z+=cos(t*.8-v*3.6)*.13*k;flap(p,uTime*2.1+own()*4.);return p;}
void main(){vec3 a=(modelViewMatrix*vec4(flow(position),1.)).xyz,b=(modelViewMatrix*vec4(flow(position+way*.04),1.)).xyz;float v=hair.y;vHair=hair;vMore=vec2(strand.z,.9);gl_Position=projectionMatrix*vec4(spread(a,b,hair.x,max(hair.z*own()*(.4+.9*v)*(1.-.5*v*v),-a.z*.0011)),1.);}`;
const manta=[[1.1,.0,.35,1.0],[.35,1.0,-.5,.55],[-.5,.55,-1.3,1.3],[1.1,.0,.35,-1.0],[.35,-1.0,-.5,-.55],[-.5,-.55,-1.3,-1.3],[-.5,.55,-.5,-.55]].map(l=>l.map(v=>v*.62));
export function rays({low,time,day}){
 const gas=gasBox(low),shapes=[rayShape(low),rayTrails(low)];
 const uniforms={uTime:time,uDay:day,uGas:{value:gas},uTone:tones([[.05,.13,.44],[.12,.58,.90],[.58,.36,.96],[.62,.94,1]]),uSign:signs(manta),uSwirl:{value:new T.Vector2(-.1,0)},uEye:{value:new T.Vector3(1.24,.17,.23)}},defines={SIGNS:manta.length,SPAN:'1.6',FLAT:1};if(!low)defines.FINE=1;
 const coats=[new T.ShaderMaterial({defines,fog:false,toneMapped:false,side:T.DoubleSide,vertexShader:rayV,fragmentShader:skinF,uniforms}),new T.ShaderMaterial({...glowing,vertexShader:trailV,fragmentShader:ribbonF,uniforms})];
 return {
  one(){const [body,trail]=shapes.map((g,i)=>{const o=new T.Mesh(g,coats[i]);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=i*2;return o});body.add(trail);return body},
  end(){for(const q of [...shapes,...coats])q.dispose();gasDone()}
 }
}

// ---- Jellyfish -------------------------------------------------------------------------
// what: 0 the bell, 1 the bell within, 2 pearls and organs, 3 the frilled arms.
function jellyShape(low){
 const pos=[],nor=[],what=[],idx=[],add=(kind,draw)=>{const k=kit(73,low?.55:1);draw(k);const g=k.finish(false).solid,o=what.length;for(const v of g.attributes.position.array)pos.push(v);for(const v of g.attributes.normal.array)nor.push(v);for(const i of g.index.array)idx.push(i+o);for(let i=0;i<g.attributes.position.count;i++)what.push(kind);g.dispose()};
 // Inside first: all of it is light laid over light.
 add(3,k=>{for(let i=0;i<5;i++)k.weave((u,w)=>{const a=i*tau/5+.35*Math.sin(w*5+i),r=.13+.17*Math.sin(w*3),f=(u-.5)*(.62-.36*w),frill=.10*Math.sin(w*46+i*2)*Math.abs(u-.5)*2*(1-.5*w);return [Math.sin(a)*(r+f*.55)+Math.cos(a)*(f*.8+frill),-.02-3.1*w,Math.cos(a)*(r+f*.55)-Math.sin(a)*(f*.8+frill)]},7,low?26:60,0xffffff,false)});
 add(1,k=>k.weave((u,w)=>{const a=u*tau,r=Math.sin(w*Math.PI*.5)*.66*(1+.06*Math.cos(a*8)*w);return [Math.sin(a)*r+.0001,.02+Math.cos(w*Math.PI*.5)*.62,Math.cos(a)*r]},26,12,0xffffff));
 // Four looped organs shine through the bell like clover.
 add(2,k=>{for(let i=0;i<4;i++){const a=i*tau/4+.4,X=Math.sin(a)*.34,Z=Math.cos(a)*.34;k.tube(Array.from({length:9},(_,j)=>{const b=a+Math.PI*.2+j/8*Math.PI*1.6;return [X+Math.sin(b)*.17,.50-.10*Math.cos(j/8*Math.PI),Z+Math.cos(b)*.17]}),.034,0xffffff,{steps:22,s:6,end:.03})}
  for(let i=0;i<16;i++){const a=i*tau/16;k.ball(Math.sin(a)*1.1,-.21,Math.cos(a)*1.1,i%2?.03:.05,i%2?.035:.06,i%2?.03:.05,0xffffff,8)}});
 add(0,k=>k.weave((u,w)=>{const a=u*tau,r=Math.sin(w*Math.PI*.57)*1.12*(1+.045*Math.cos(a*16)*w**3);return [Math.sin(a)*r+.0001,Math.cos(w*Math.PI*.57)*1.12+.075*Math.cos(a*16)*w**6,Math.cos(a)*r]},low?40:80,low?16:26,0xffffff));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('what',new T.Float32BufferAttribute(what,1));g.setIndex(idx);return g
}
function threads(low){
 const list=[],n=low?14:32;for(let i=0;i<n;i++){const a=i*tau/n,l=3.1+1.5*(((i*7)%11)/11),r=1.07;list.push({p:Array.from({length:6},(_,j)=>{const v=j/5,R=r*(1-.28*Math.sin(v*2.4))+.12*Math.sin(v*6+i);return [Math.sin(a+.12*Math.sin(v*5+i))*R,-.17-l*v,Math.cos(a+.12*Math.sin(v*5+i))*R]}),w:i%4?.045:.09,hue:(i%5)/4,sway:1})}
 return ribbons(list,low?12:24)
}
const swim=`attribute vec4 beast;uniform float uTime;
void swim(inout vec3 p,float t){float b=sin(t),down=max(0.,-p.y);p.xz*=1.+(.17*b-.05*sin(t-1.2)*smoothstep(-.3,.3,p.y))*(1.-smoothstep(.2,1.,p.y))*exp(-down*.6);p.y*=1.-.1*b*step(0.,p.y);p.x+=sin(t*.6-down*1.3+beast.x)*.24*down;p.z+=cos(t*.5-down*1.1)*.2*down;}`;
const jellyV=`attribute float what;varying vec3 vN,vE,vP,vNr;varying float vA,vHue,vWhat;${swim}
void main(){vec3 p=position;swim(p,uTime*1.7+beast.x);vP=position;vNr=normal;vA=beast.y;vHue=beast.z;vWhat=what;vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vE=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const jellyF=`${gasF}varying vec3 vN,vE,vP,vNr;varying float vA,vHue,vWhat;uniform float uTime;uniform vec3 uTone[4];
void main(){float f=abs(dot(normalize(vN),normalize(vE))),edge=1.-f,rim=edge*edge,angle=atan(vP.z,vP.x),t=uTime,pulse=.5+.5*sin(t*1.7+vP.y*3.+vHue*6.);
 vec3 tint=mix(uTone[1],uTone[2],vHue),other=mix(uTone[2],uTone[1],vHue*.8);vec4 a=gas(vP*.21+vec3(vHue*3.,-t*.012,vHue)),b=gas(vP*.62+a.xyz*.35+vec3(0.,-t*.02,0.));vec3 c;float k;
 if(vWhat<.5){
  // The bell: ribs, a net of veins, a sky of small stars and a bright hem.
  float low=smoothstep(.9,-.2,vP.y),rib=pow(.5+.5*cos(angle*16.),18.)*smoothstep(.15,.7,length(vP.xz)),vein=pow(b.b,7.)*low,hem=exp(-pow((vP.y+.16)*8.,2.));
  c=tint*(.10+.16*a.r)+other*smoothstep(.48,.8,b.g)*.42+tint*rib*.20+uTone[3]*(vein*.16+hem*.20*(.6+.5*pulse))+rim*mix(tint,uTone[3],.35)*.62+pow(edge,6.)*.35;
  vec3 q=vP*8.5,id=floor(q);float s=fract(sin(dot(id,vec3(12.98,78.23,37.72)))*43758.5);c+=step(.80,s)*(1.-smoothstep(.05,.26,length(fract(q)-.5)))*(.5+.5*sin(t*2.+s*90.))*.9;
  float ring=fract(vP.y*1.1+t*.22);c+=uTone[3]*exp(-pow((ring-.5)*9.,2.))*.16*low;k=.20+.34*rim+.12*hem;
  c+=pow(max(0.,dot(normalize(vN),normalize(vE+vec3(.35,.8,.48)))),40.)*.7;
 }else if(vWhat<1.5){c=other*(.10+.34*rim+.30*smoothstep(.45,.8,b.r))+uTone[3]*pow(b.b,6.)*.14;k=.2;}
 else if(vWhat<2.5){c=mix(uTone[3],vec3(1.,.92,.78),.5)*(.42+.30*pulse);k=.6;}
 else{float down=clamp(-vP.y/3.1,0.,1.),lace=smoothstep(.40,.70,b.r+.12*sin(vP.y*20.));c=mix(mix(vec3(1.,.72,.95),uTone[3],.35),tint,down)*(.05+.24*lace+.14*rim)*(1.-down*.45);k=.20*(1.-down);c*=1.-smoothstep(.8,1.,down);}
 gl_FragColor=vec4(c*vA,min(1.,k)*vA);}`;
const threadV=`attribute vec3 way;attribute vec4 hair,strand;varying vec4 vHair;varying vec2 vMore;${swim}${spread}
vec3 flow(vec3 p){float v=hair.y,t=uTime*1.2+hair.w;p.x+=sin(t-v*6.)*.12*v*v;p.z+=cos(t*.9-v*5.)*.12*v*v;swim(p,uTime*1.7+beast.x);return p;}
void main(){mat4 m=modelViewMatrix*instanceMatrix;vec3 a=(m*vec4(flow(position),1.)).xyz,b=(m*vec4(flow(position+way*.03),1.)).xyz;float v=hair.y;vHair=hair;vMore=vec2(mix(beast.z,strand.z,.35),beast.y*1.1);gl_Position=projectionMatrix*vec4(spread(a,b,hair.x,max(hair.z*length(instanceMatrix[0].xyz)*(1.-.5*v),-a.z*.0011)),1.);}`;
// Two geometries for one school: what floats, and its threads.
export function jellies({low,time}){
 const uniforms={uTime:time,uDay:{value:0},uGas:{value:gasBox(low)},uTone:tones([[.02,.04,.2],[.05,.60,1],[.76,.22,.96],[.72,.94,1]])};
 return {shapes:[jellyShape(low),threads(low)],coats:[new T.ShaderMaterial({...glowing,vertexShader:jellyV,fragmentShader:jellyF,uniforms}),new T.ShaderMaterial({...glowing,vertexShader:threadV,fragmentShader:ribbonF,uniforms})],end:gasDone}
}
