import * as T from './three.module.min.js?v=8acb9f0976c7';
import {painted} from './nest-panorama.js?v=8acb9f0976c7';
// The islands of Tổ Ấm hang in the middle of the universe: a river of stars with a golden
// heart, clouds of gas, far galaxies and planets. It lies all around and below them, by
// day too: then the upper half is blue air and the lower half open space.
// The planets are painted by scripts/nest-space.mjs.
const tau=Math.PI*2,edge=170,shade=new T.Color();
// How much of the evening is in a colour of the sky.
const warmth=hex=>{shade.setHex(hex);return Math.min(1,Math.max(0,(shade.r-shade.b)*2))};
const paint=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map};
// A direction: `turn` around the island as seen from its middle, `up` above the horizon.
const toward=(turn,up)=>new T.Vector3(Math.sin(turn)*Math.cos(up),Math.sin(up),Math.cos(turn)*Math.cos(up));
// The river of stars crosses the usual view of the home (from yaw .62) low and
// climbs out of sight behind it. scripts/nest-nebula.mjs paints its gas in the same place.
const axis=toward(.62+Math.PI+.5,.87),heart=toward(.62+Math.PI-.55,-.62).projectOnPlane(axis).normalize();

// ---- The deep sky ------------------------------------------------------------------
// Painted ahead of time by scripts/nest-nebula.mjs, a cube of six sides in one
// picture, each with a margin of 16 dots in 1024.
// The chip only copies them, one side in a picture, and adds the high veils of the day.
const flat='varying vec2 vAt;void main(){vAt=position.xy;gl_Position=vec4(position.xy,0.,1.);}';
const copyF=`precision highp float;varying vec2 vAt;uniform mat3 uFace;uniform vec2 uCell;uniform sampler2D uPainted;
float hash(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.)),f.x),f.y),f.z);}
const mat3 TILT=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=TILT*p*2.03+vec3(17.1,9.2,5.7);a*=.5;}return s;}
void main(){
 vec3 d=normalize(uFace*vec3(vAt,1.));vec2 q=vAt*.484375+.5;
 vec3 w=vec3(noise(d*2.3+31.),noise(d*2.3+57.),noise(d*2.3+83.))-.5;
 float pearl=smoothstep(.32,.72,fbm(d*2.1+w*2.2+200.)*.57+fbm((d+w*.34)*9.+77.)*.43);
 gl_FragColor=vec4(texture2D(uPainted,(q+uCell)/vec2(3.,2.)).rgb,pearl);}`;
const domeV='varying vec3 vDir;void main(){vDir=position*.01;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99995,p.w);}';
const domeF=`varying vec3 vDir;uniform samplerCube uSky;uniform vec3 uSun;uniform float uAlpha,uTime,uDay,uWarm,uRing;
float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float speck(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float wisp(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(speck(i),speck(i+vec3(1.,0.,0.)),f.x),mix(speck(i+vec3(0.,1.,0.)),speck(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(speck(i+vec3(0.,0.,1.)),speck(i+vec3(1.,0.,1.)),f.x),mix(speck(i+vec3(0.,1.,1.)),speck(i+vec3(1.)),f.x),f.y),f.z);}
vec3 bow(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
vec3 pearl(float t){return vec3(.89,.86,.97)+vec3(.13,.09,.05)*cos(6.2832*(t+vec3(0.,.42,.7)));}
void main(){
 vec3 d=normalize(vDir);vec4 gas=textureCube(uSky,d);
 // Close by, fine threads of dust that follow the edges of the gas: the picture never looks blurred.
 if(gas.b>.035){vec3 q=d*26.+gas.rgb*6.;float thread=wisp(q)*.6+wisp(q.yzx*2.3+7.)*.4-.5;gas.rgb*=1.+thread*(.55+.9*smoothstep(.04,.3,gas.b));}
 // The brightest gas stays below white, or the eye goes there and not to the home.
 float hot=max(gas.r,max(gas.g,gas.b));gas.rgb*=hot>.5?(.5+(hot-.5)*.42)/hot:1.;
 vec3 c=gas.rgb*(1.+.05*sin(uTime*.21+d.x*4.));
 // Day: clear blue air above, a band of peach and lavender where the sea of clouds lies, and
 // below it open space in the soft light of morning: the deep is there, but pale enough for
 // the home to be the strongest colour in the picture.
 float y=d.y+.10*(gas.a-.5),near=dot(d,uSun),down=smoothstep(.05,-.17,y);
 vec3 air=mix(vec3(.66,.88,.98),vec3(.27,.62,.97),smoothstep(-.02,.46,y));air=mix(air,vec3(.27,.36,.84)+gas.rgb*.4,smoothstep(.42,.98,y));
 vec3 fire=mix(vec3(1.,.70,.48),vec3(.86,.44,.66),smoothstep(.0,.30,y));fire=mix(fire,vec3(.25,.22,.62)+gas.rgb*.5,smoothstep(.22,.75,y));
 vec3 space=mix(vec3(.74,.86,.99),vec3(.46,.62,.95),smoothstep(-.08,-.50,y));space=mix(space,vec3(.40,.44,.86),smoothstep(-.45,-.98,y));
 // The sea of clouds: the same gas, stretched flat, lit from the side of the sun.
 vec2 bank=textureCube(uSky,vec3(d.x,d.y*3.4+.35,d.z)).ba;float heap=smoothstep(.30,.72,bank.y)*smoothstep(-.02,-.14,y)*smoothstep(-.78,-.30,y),glow=.5+.5*near;
 space+=(gas.rgb-.12)*vec3(.34,.26,.20);space=mix(space,mix(vec3(.84,.82,.98),vec3(1.,.95,.92),clamp(bank.y*1.25-.35+glow*.25,0.,1.)),heap*.78);
 space=mix(space,vec3(1.,.84,.86),.42*exp(-pow((y+.13)*7.5,2.)));space=mix(space,vec3(.52,.24,.56)+gas.rgb*.4,uWarm*smoothstep(-.8,-.05,y)*.82);
 air=mix(mix(air,fire,uWarm),space,down);
 // A thin line of light where the air ends, as seen from a space station.
 air=mix(air,mix(vec3(.80,1.,.97),vec3(1.,.86,.62),uWarm),exp(-abs(y+.045)*17.)*.62);
 // High veils of mother-of-pearl, and a halo with all colours around the sun.
 float veil=gas.a*gas.a;vec3 shell=pearl(gas.a*.55+d.x*.5+d.y*.7+uTime*.004);air=mix(air,mix(shell,air*1.15+vec3(.16,.08,.04),uWarm*.62),.5*veil*(1.-down));
 float turn=acos(clamp(near,-1.,1.)),ring=(turn-.385)/.055,far=(turn-.80)/.07;
 float side=pow(max(0.,1.-abs(d.y-uSun.y)*7.),2.);
 air+=uRing*(bow(.02-ring*.30)*exp(-ring*ring*1.7)*(.20+.75*side)+.10*bow(.02-far*.3)*exp(-far*far*1.6)+vec3(1.,.86,.62)*.30*exp(-turn*turn*9.));
 float opacity=uDay+uAlpha;
 gl_FragColor=vec4(mix(c,air,uDay/max(.001,opacity))+(grain(gl_FragCoord.xy)-.5)/255.,opacity);
}`;
const starV=`attribute vec3 pick;uniform float uTime,uPx,uAlpha,uDay;varying float vA,vBig;varying vec3 vC;
void main(){float t=uTime*(.5+pick.x*1.9)+pick.y*40.;vBig=smoothstep(.972,1.,pick.x);float low=smoothstep(.06,-.2,position.y*.01);vA=(uAlpha+uDay*low)*(.72+.28*sin(t)*step(.35,pick.y))+uDay*(1.-low)*step(.01,vBig)*pow(.5+.5*sin(t*.6),3.);
 vC=pick.z<.5?mix(vec3(.62,.76,1.),vec3(1.),pick.z*2.):mix(vec3(1.),vec3(1.,.80,.58),pick.z*2.-1.);
 vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.9999,p.w);gl_PointSize=uPx*(1.36+1.55*pick.y*pick.y*pick.y+9.*vBig);}`;
const starF=`varying float vA,vBig;varying vec3 vC;
void main(){vec2 q=gl_PointCoord-.5;float l=length(q),dot1=1.-smoothstep(.2,.5,l),ray=max(1.-smoothstep(.02,.13,l),max(1.-smoothstep(0.,.03,abs(q.x)),1.-smoothstep(0.,.03,abs(q.y)))*pow(max(0.,1.-l*2.),1.7))+.35*pow(max(0.,1.-l*2.),3.),k=mix(dot1,ray,vBig);
 if(k*vA<.01)discard;gl_FragColor=vec4(mix(vC,vec3(1.),vBig*(1.-smoothstep(0.,.14,l))),min(1.,k*vA));}`;
const streak=(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#ffffff00');q.addColorStop(.85,'#dfe9ffcc');q.addColorStop(1,'#ffffff');g.fillStyle=q;g.beginPath();g.moveTo(0,h/2);g.lineTo(w-6,h*.2);g.arc(w-h/2,h/2,h*.32,-Math.PI/2,Math.PI/2);g.closePath();g.fill()};

// [picture, where, how large]. Those below the horizon are there by day, too.
const orbits=[[0,toward(4.02,-.40),29],[1,toward(3.30,-.20),7],[2,toward(3.02,-.52),13],[4,toward(3.52,-.60),5],[3,toward(5.35,-.46),20],[5,toward(4.72,-.24),6],[2,toward(.95,-.36),12],[0,toward(1.75,-.52),24],[1,toward(2.35,-.34),11],[4,toward(2.62,.2),12],[3,toward(5.1,.26),17],[5,toward(.2,-.5),7]];
export function cosmos({group,low,cpu,renderer}){
 const plain=o=>({transparent:true,depthWrite:false,fog:false,toneMapped:false,...o}),all=[],rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);
 const add=(o,order)=>{o.visible=false;o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=order;group.add(o);all.push(o);return o};
 if(cpu)return painted({add,all,orbits,toward,renderer,rnd});
 // ---- The dome ---------------------------------------------------------------------
 const size=low?512:1024;let picture=null,target=null,face=0,again=0,work=null,seen=0,ended=false;
 const dome=add(new T.Mesh(new T.IcosahedronGeometry(100,4),new T.ShaderMaterial(plain({side:T.BackSide,vertexShader:domeV,fragmentShader:domeF,uniforms:{uSky:{value:null},uSun:{value:new T.Vector3(0,0,1)},uWarm:{value:0},uRing:{value:0},uDay:{value:0},uAlpha:{value:0},uTime:{value:0}}}))),-9);
 // The six sides of a cube map, in the order and turn that a graphics chip reads them.
 const faces=[[0,0,-1,0,-1,0,1,0,0],[0,0,1,0,-1,0,-1,0,0],[1,0,0,0,0,1,0,1,0],[1,0,0,0,0,-1,0,-1,0],[1,0,0,0,-1,0,0,0,1],[-1,0,0,0,-1,0,0,0,-1]];
 function begin(){
  if(work||ended||performance.now()<again)return work;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const m=new T.ShaderMaterial({vertexShader:flat,fragmentShader:copyF,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{uFace:{value:new T.Matrix3()},uCell:{value:new T.Vector2()},uPainted:{value:null}}});
  const scene=new T.Scene(),mesh=new T.Mesh(g,m),camera=new T.Camera();mesh.frustumCulled=false;scene.add(mesh);
  target=new T.WebGLCubeRenderTarget(size,{colorSpace:T.NoColorSpace,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  work={scene,camera,m,g,open:false};face=0;
  const now=work,go=()=>{if(work===now)now.open=true},shaders=()=>{if(work!==now)return;m.uniforms.uPainted.value=picture;if(renderer.compileAsync)renderer.compileAsync(scene,camera).then(go,go);else go()};
  new T.TextureLoader().load('art/nest-cosmos.webp',tex=>{if(ended||work!==now){tex.dispose();return}tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;picture=tex;shaders()},undefined,()=>{if(work===now){g.dispose();m.dispose();target.dispose();target=null;work=null;again=performance.now()+8000}});
  return work
 }
 // One side of the cube in a picture, so that nothing stops while night falls.
 function side(){
  const was=renderer.getRenderTarget();work.m.uniforms.uFace.value.fromArray(faces[face]);work.m.uniforms.uCell.value.set(face%3,face<3?1:0);
  renderer.setRenderTarget(target,face);renderer.render(work.scene,work.camera);renderer.setRenderTarget(was);
  if(++face===6){picture.dispose();picture=null;work.g.dispose();work.m.dispose();work=null;dome.material.uniforms.uSky.value=target.texture}
 }
 const drawn=()=>!!dome.material.uniforms.uSky.value;
 // ---- Stars, planets and shooting stars ----------------------------------------------
 const n=low?1600:5600,p=new Float32Array(n*3),pick=new Float32Array(n*3),v=new T.Vector3(),x=new T.Vector3().crossVectors(axis,heart);
 for(let i=0;i<n;i++){
  // Two in five belong to the river.
  if(i%5<2){const a=(rnd()+rnd()+rnd()-1.5)*2.1,h=(rnd()+rnd()+rnd()-1.5)*.26;v.copy(heart).multiplyScalar(Math.cos(a)).addScaledVector(x,Math.sin(a)).addScaledVector(axis,h).normalize()}
  else v.copy(toward(rnd()*tau,Math.asin(rnd()*1.92-.96)));
  v.multiplyScalar(100).toArray(p,i*3);pick.set([i%5<2?rnd()*.978:rnd(),rnd(),rnd()],i*3)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('pick',new T.BufferAttribute(pick,3));
 const stars=add(new T.Points(g,new T.ShaderMaterial(plain({vertexShader:starV,fragmentShader:starF,uniforms:{uTime:{value:0},uPx:{value:1},uAlpha:{value:0},uDay:{value:0}}}))),-8);
 const planets=orbits.map(([k,at,s])=>{
  const o=add(new T.Sprite(new T.SpriteMaterial(plain({opacity:0}))),-7);o.userData={k,at:at.clone().multiplyScalar(edge),low:at.y<0};o.scale.setScalar(s*edge*.01*1.4);return o
 });
 let sheet=null;
 new T.TextureLoader().load('art/nest-worlds.webp',tex=>{
  if(ended){tex.dispose();return}sheet=tex;tex.colorSpace=T.SRGBColorSpace;
  for(const o of planets){const map=tex.clone();map.repeat.set(1/3,1/2);map.offset.set(o.userData.k%3/3,o.userData.k<3?.5:0);o.material.map=map;o.material.needsUpdate=true}
 });
 const fall=add(new T.Sprite(new T.SpriteMaterial(plain({map:paint(256,16,streak),blending:T.AdditiveBlending}))),-6);
 let start=0,next=0;const from=new T.Vector3(),way=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3();
 return {
  // Under a loading screen the whole picture may be made at once.
  async ready(){if(drawn()||ended)return;begin();for(let i=0;i<300&&work&&!work.open;i++)await new Promise(done=>setTimeout(done,20));while(work?.open)side();seen=1},
  // dark: how much of the night sky shows, 0 to 1.
  update(n,{t,dt=0,camera,px,still,dark,sun}){
   if(!drawn()){begin();if(work?.open)side()}
   seen=drawn()?Math.min(1,seen+dt*.7):0;
   const k=dark*seen,d=dome.material.uniforms,s=stars.material.uniforms,time=still?0:t%3600;
   d.uDay.value=.9*seen*(1-n.night)*(1-n.grey)*Math.min(1,n.power*.55);
   d.uSun.value.copy(sun);d.uWarm.value+=(warmth(n.low)-d.uWarm.value)*(dt?Math.min(1,dt*2):1);d.uRing.value=still?.8:.8+.2*Math.sin(t*.3);
   dome.visible=k+d.uDay.value>.01;d.uAlpha.value=k;d.uTime.value=time;s.uDay.value=d.uDay.value*.95;stars.visible=dark+s.uDay.value>.02;s.uAlpha.value=dark;s.uTime.value=time;s.uPx.value=px;
   // All of it is endlessly far away: it moves with the eye, never with the island.
   dome.position.copy(camera.position);stars.position.copy(camera.position);
   for(const o of planets){const opacity=sheet?k+d.uDay.value*(o.userData.low?1:.3):0;o.visible=opacity>.02;o.material.opacity=opacity;o.position.copy(camera.position).add(o.userData.at)}
   // Now and then a shooting star runs through the picture, more of them in summer.
   if(dark>.5&&!still){
    if(!next)next=t+3+Math.random()*6;
    if(t>next){
     start=t;next=t+(n.hot>.5?5:9)+Math.random()*10;right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);
     const high=Math.tan(camera.fov*Math.PI/360),wide=high*camera.aspect,to=Math.random()<.5?1:-1;
     camera.getWorldDirection(from).addScaledVector(right,wide*(Math.random()*1.2-.6-.5*to)).addScaledVector(up,high*(.55+.4*Math.random()));way.copy(right).multiplyScalar(to*(.5+.3*Math.random())).addScaledVector(up,-.32);fall.material.rotation=Math.atan2(-.32,to*.65)
    }
    const u=(t-start)/.95;fall.visible=start>0&&u<1;
    if(fall.visible){fall.position.copy(from).addScaledVector(way,u*.62).normalize().multiplyScalar(edge).add(camera.position);fall.scale.set(23,1,1);fall.material.opacity=Math.sin(Math.PI*u)*dark}
   }else{next=0;fall.visible=false}
  },
  // The chip has lost its pictures: draw them again.
  lost(){dome.material.uniforms.uSky.value=null;work=null;picture?.dispose();picture=null;target?.dispose();target=null;face=0;seen=0},
  end(){ended=true;sheet?.dispose();work?.g.dispose();work?.m.dispose();work=null;picture?.dispose();target?.dispose();for(const o of all){if(!o.isSprite)o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}}
 }
}
