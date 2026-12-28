import * as T from './three.module.min.js?v=4d1a19b6e784';
// The night around Tổ Ấm: the islands hang in the middle of a dark universe with
// a river of stars, clouds of gas, far galaxies and a few planets. It lies all
// around, below the islands too, because the camera mostly looks down.
const tau=Math.PI*2,edge=170,shade=new T.Color();
// How much of the evening is in a colour of the sky.
const warmth=hex=>{shade.setHex(hex);return Math.min(1,Math.max(0,(shade.r-shade.b)*2))};
const paint=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map};
// A direction: `turn` around the island as seen from its middle, `up` above the horizon.
const toward=(turn,up)=>new T.Vector3(Math.sin(turn)*Math.cos(up),Math.sin(up),Math.cos(turn)*Math.cos(up));
// The river of stars crosses the usual view of the home (from yaw .62) low and
// climbs out of sight behind it.
const axis=toward(.62+Math.PI+.5,.87),heart=toward(.62+Math.PI-.55,-.62).projectOnPlane(axis).normalize();
// Far galaxies: direction, size, how much they lean, turn and colour.
const islands=[[toward(4.0,-.74),.13,.42,.7,[.72,.74,1]],[toward(5.35,-.5),.17,.34,2.2,[1,.78,.66]],[toward(1.05,-.62),.15,.5,1.1,[.78,.7,1]],[toward(2.2,.3),.16,.36,-.5,[.7,.86,1]],[toward(.1,-.36),.12,.6,.2,[1,.84,.8]]];

// ---- The picture of it all, drawn once by the graphics chip -----------------------
const flat='varying vec2 vAt;void main(){vAt=position.xy;gl_Position=vec4(position.xy,0.,1.);}';
const bakeF=`precision highp float;varying vec2 vAt;uniform mat3 uFace;uniform vec3 uAxis,uHeart,uAt[5],uTint[5],uNest[4];uniform vec4 uForm[5];
float hash(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.)),f.x),f.y),f.z);}
const mat3 TILT=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*noise(p);p=TILT*p*2.03+vec3(17.1,9.2,5.7);a*=.5;}return s;}
void main(){
 vec3 d=normalize(uFace*vec3(vAt,1.));
 vec3 w=vec3(noise(d*2.3+31.),noise(d*2.3+57.),noise(d*2.3+83.))-.5,p=d+w*.34;
 float lat=dot(p,uAxis),away=1.-dot(d,uHeart),mist=fbm(p*4.+31.),fine=fbm(p*9.+77.);
 float river=exp(-lat*lat*17.),core=exp(-lat*lat*13.-away*away*2.2);
 vec3 c=mix(vec3(.006,.014,.060),vec3(.040,.026,.135),smoothstep(.3,.7,mist));
 c+=river*(.04+3.*pow(mist*(.45+fine),3.))*vec3(.14,.36,.86);
 c+=core*(.05+3.6*pow(fine*(.5+mist),2.4))*vec3(.98,.52,.62);
 // Dark lanes of dust along the middle.
 float lane=smoothstep(.40,.58,fbm(p*6.5+140.))*exp(-(lat+.03*sin(away*9.))*(lat+.03*sin(away*9.))*90.);c*=1.-.66*lane;
 // Clouds of gas in rose, teal, violet and gold. Their folds glow like silk, and dark
 // space stays between them.
 float gas=fbm(d*2.1+w*2.2+200.),veil=fbm(d*5.+w*2.6+240.),g=smoothstep(.47,.74,gas);
 float ridge=pow(1.-abs(2.*fbm(d*3.4+w*2.8+veil*.7+310.)-1.),7.),thread=pow(1.-abs(2.*fbm(d*8.+w*4.+350.)-1.),11.);
 float hue=smoothstep(.22,.78,noise(d*1.6+300.));vec3 tint=hue<.34?mix(vec3(.03,.62,.78),vec3(.16,.34,1.),hue/.34):hue<.68?mix(vec3(.16,.34,1.),vec3(.66,.16,.98),(hue-.34)/.34):mix(vec3(.66,.16,.98),vec3(1.,.20,.50),(hue-.68)/.32);
 c+=g*(tint*(.06+1.25*veil*veil)+ridge*mix(tint,vec3(1.,.74,.56),.42)*.95+thread*vec3(.70,.86,1.)*.16);
 // Folded sheets of ionised gas along the river, narrow and bright.
 float fold=lat+.34*(fine-.5)+.15*sin(p.x*6.+gas*5.);
 float lace=exp(-abs(fold)*22.)+.38*exp(-abs(fold-.08)*48.);
 c+=lace*(.08+.95*veil*veil)*mix(vec3(.05,.72,1.),vec3(1.,.34,.74),hue);
 // Nests of young stars light the gas from inside.
 for(int i=0;i<4;i++){float at=dot(d,uNest[i]);c+=(exp((at-1.)*260.)*(.12+.6*ridge)+exp((at-1.)*60.)*.10*(.2+veil))*(i<2?vec3(.42,.80,1.):vec3(1.,.62,.78));}
 // The alpha channel of the same cube holds a wispy layer of high cirrus.
 float pearl=smoothstep(.32,.72,gas*.57+fine*.43+.12*lace);

 for(int i=0;i<5;i++){
  vec3 n=uAt[i],s=normalize(cross(n,vec3(.31,.9,.2))),t=cross(n,s);vec2 q=vec2(dot(d,s),dot(d,t))/uForm[i].x;if(dot(d,n)<0.)continue;
  float a=uForm[i].z,ca=cos(a),sa=sin(a);q=mat2(ca,-sa,sa,ca)*q;q.y/=uForm[i].y;float r=length(q);if(r>1.6)continue;
  float arm=.5+.5*cos(2.*(atan(q.y,q.x)-3.4*log(r+.06))),glow=exp(-r*3.6);
  c+=(1.-smoothstep(1.1,1.6,r))*(glow*(.35+1.1*arm*arm)*uTint[i]*.9+exp(-r*r*46.)*vec3(1.,.9,.74));
 }
 // The deep belongs to the galaxy of nest-whirl.js.
 c*=mix(1.,.42,smoothstep(-.12,-.62,d.y));
 // Keep it deep: bright parts are held back more than dark ones.
 gl_FragColor=vec4(c/(1.+c*.58),pearl);}`;
const domeV='varying vec3 vDir;void main(){vDir=position*.01;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99995,p.w);}';
const domeF=`varying vec3 vDir;uniform samplerCube uSky;uniform vec3 uSun;uniform float uAlpha,uTime,uDay,uWarm,uRing;
float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 bow(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
vec3 pearl(float t){return vec3(.89,.86,.97)+vec3(.13,.09,.05)*cos(6.2832*(t+vec3(0.,.42,.7)));}
void main(){
 vec3 d=normalize(vDir);vec4 gas=textureCube(uSky,d);
 vec3 c=gas.rgb*(1.+.05*sin(uTime*.21+d.x*4.));
 // Day: a shell of pearl. Rose and lilac lie deep below, a line of light on the horizon,
 // then turquoise, and violet at the top.
 float y=d.y+.16*(gas.a-.5),near=dot(d,uSun);
 vec3 air=mix(vec3(.70,.55,.98),vec3(.50,.70,1.),smoothstep(-.95,-.42,y));
 air=mix(air,vec3(.52,.87,.97),smoothstep(-.5,-.16,y));air=mix(air,vec3(.24,.62,.98),smoothstep(-.02,.42,y));air=mix(air,vec3(.36,.36,.92),smoothstep(.4,.95,y));
 vec3 fire=mix(vec3(.46,.28,.72),vec3(.98,.50,.60),smoothstep(-.95,-.3,y));fire=mix(fire,vec3(1.,.70,.48),smoothstep(-.36,-.04,y));fire=mix(fire,vec3(.80,.42,.70),smoothstep(.02,.32,y));fire=mix(fire,vec3(.25,.27,.66),smoothstep(.24,.75,y));
 air=mix(air,fire,uWarm);
 air=mix(air,mix(vec3(1.,.97,.93),vec3(1.,.86,.62),uWarm),exp(-abs(y+.04)*7.)*.55);
 // High veils of mother-of-pearl, and a halo with all colours around the sun.
 float veil=gas.a*gas.a;vec3 shell=pearl(gas.a*.55+d.x*.5+d.y*.7+uTime*.004);air=mix(air,mix(shell,air*1.15+vec3(.16,.08,.04),uWarm*.62),.66*veil);
 float turn=acos(clamp(near,-1.,1.)),ring=(turn-.385)/.055,far=(turn-.80)/.07;
 float side=pow(max(0.,1.-abs(d.y-uSun.y)*7.),2.);
 air+=uRing*(bow(.02-ring*.30)*exp(-ring*ring*1.7)*(.20+.75*side)+.10*bow(.02-far*.3)*exp(-far*far*1.6)+vec3(1.,.86,.62)*.30*exp(-turn*turn*9.));
 float opacity=uDay+uAlpha;
 gl_FragColor=vec4(mix(c,air,uDay/max(.001,opacity))+(grain(gl_FragCoord.xy)-.5)/255.,opacity);
}`;
const starV=`attribute vec3 pick;uniform float uTime,uPx,uAlpha,uDay;varying float vA,vBig;varying vec3 vC;
void main(){float t=uTime*(.5+pick.x*1.9)+pick.y*40.;vBig=smoothstep(.972,1.,pick.x);vA=uAlpha*(.72+.28*sin(t)*step(.35,pick.y))+uDay*step(.01,vBig)*pow(.5+.5*sin(t*.6),3.);
 vC=pick.z<.5?mix(vec3(.62,.76,1.),vec3(1.),pick.z*2.):mix(vec3(1.),vec3(1.,.80,.58),pick.z*2.-1.);
 vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.9999,p.w);gl_PointSize=uPx*(1.36+1.55*pick.y*pick.y*pick.y+9.*vBig);}`;
const starF=`varying float vA,vBig;varying vec3 vC;
void main(){vec2 q=gl_PointCoord-.5;float l=length(q),dot1=1.-smoothstep(.2,.5,l),ray=max(1.-smoothstep(.02,.13,l),max(1.-smoothstep(0.,.03,abs(q.x)),1.-smoothstep(0.,.03,abs(q.y)))*pow(max(0.,1.-l*2.),1.7))+.35*pow(max(0.,1.-l*2.),3.),k=mix(dot1,ray,vBig);
 if(k*vA<.01)discard;gl_FragColor=vec4(mix(vC,vec3(1.),vBig*(1.-smoothstep(0.,.14,l))),min(1.,k*vA));}`;
const streak=(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#ffffff00');q.addColorStop(.85,'#dfe9ffcc');q.addColorStop(1,'#ffffff');g.fillStyle=q;g.beginPath();g.moveTo(0,h/2);g.lineTo(w-6,h*.2);g.arc(w-h/2,h/2,h*.32,-Math.PI/2,Math.PI/2);g.closePath();g.fill()};

// A planet with bands, a dark side and, if asked, a ring that goes behind it.
function planet(bands,ring,air){
 return (g,s)=>{
  const c=s/2,r=s*(ring?.215:.33),lean=-.38;
  const mist=g.createRadialGradient(c,c,r*.9,c,c,r*1.5);mist.addColorStop(0,air+'66');mist.addColorStop(.35,air+'22');mist.addColorStop(1,air+'00');g.fillStyle=mist;g.fillRect(0,0,s,s);
  const loop=(from,to)=>{if(!ring)return;g.save();g.translate(c,c);g.rotate(lean);g.scale(1,.27);for(const [a,b,col] of [[1.42,.1,'#f7dfb4aa'],[1.62,.22,'#ffe9c4e6'],[1.86,.14,'#d9b98cbb'],[2.04,.05,'#f3dcb688']]){g.strokeStyle=col;g.lineWidth=r*b;g.beginPath();g.arc(0,0,r*a,from,to);g.stroke()}g.restore()};
  loop(Math.PI,tau);
  g.save();g.beginPath();g.arc(c,c,r,0,tau);g.clip();g.translate(c,c);g.rotate(lean);
  bands.forEach((col,i)=>{const y=-r+i*2*r/bands.length;g.fillStyle=col;g.beginPath();g.moveTo(-r*1.2,y);g.bezierCurveTo(-r*.5,y+r*.09,r*.4,y-r*.07,r*1.2,y+r*.03);g.lineTo(r*1.2,r*1.2);g.lineTo(-r*1.2,r*1.2);g.fill()});
  g.rotate(-lean);
  const dark=g.createRadialGradient(-r*.5,-r*.55,r*.35,-r*.3,-r*.3,r*1.65);dark.addColorStop(0,'#ffffff38');dark.addColorStop(.28,'#ffffff00');dark.addColorStop(.5,'#05062066');dark.addColorStop(.8,'#040414f2');dark.addColorStop(1,'#040414');g.fillStyle=dark;g.fillRect(-r,-r,r*2,r*2);g.restore();
  const rim=g.createLinearGradient(c-r,c-r,c+r*.3,c+r*.3);rim.addColorStop(0,air);rim.addColorStop(.6,air+'00');g.strokeStyle=rim;g.lineWidth=r*.035;g.beginPath();g.arc(c,c,r*.985,0,tau);g.stroke();
  loop(0,Math.PI)
 }
}

export function cosmos({group,low,cpu,renderer}){
 const plain=o=>({transparent:true,depthWrite:false,fog:false,toneMapped:false,...o}),all=[],rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);
 const add=(o,order)=>{o.visible=false;o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=order;group.add(o);all.push(o);return o};
 if(cpu){
  // Without a graphics chip the stars are small diamonds in one piece.
  const p=[];for(let i=0;i<420;i++){const at=toward(rnd()*tau,rnd()*1.9-1.2).multiplyScalar(120),r=.2+.55*rnd()**4,side=new T.Vector3(0,1,0).cross(at).normalize().multiplyScalar(r),up=at.clone().cross(side).normalize().multiplyScalar(r),q=(a,b)=>p.push(at.x+side.x*a+up.x*b,at.y+side.y*a+up.y*b,at.z+side.z*a+up.z*b);q(1,0);q(-1,0);q(0,1);q(1,0);q(0,-1);q(-1,0)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  const stars=add(new T.Mesh(g,new T.MeshBasicMaterial(plain({color:0xf2f5ff,opacity:1,side:T.DoubleSide}))),-3);
  // The planet with the ring, built from flat rounds: glow, ring behind, body, bands, ring in front.
  const flat=(shape,c,opacity=1)=>new T.Mesh(shape,new T.MeshBasicMaterial(plain({color:c,opacity,side:T.DoubleSide}))),world=new T.Group(),ring=(from,arc,z)=>{const o=flat(new T.RingGeometry(1.4,2.05,30,1,from,arc),0xf1d9ae,.95);o.scale.y=.3;o.position.z=z;return o};
  world.add(flat(new T.CircleGeometry(1.35,24),0x5fb7e6,.2),ring(0,Math.PI,.02),flat(new T.CircleGeometry(1,28),0x4f93c4),ring(Math.PI,Math.PI,.12));world.children[2].position.z=.06;
  for(const [y,h,c] of [[.42,.2,0x8fdcd6],[-.05,.16,0x79c0dc],[-.5,.2,0x3a659c]]){const w=Math.sqrt(1-y*y)*.97,o=flat(new T.PlaneGeometry(w*2,h),c);o.position.set(0,y,.08);world.add(o)}
  for(const o of world.children)o.raycast=()=>{};const spot=toward(3.64,-.67).multiplyScalar(125);add(world,-3).scale.setScalar(5);
  return {update(n,{dark,camera}){stars.visible=world.visible=dark>.45;if(!world.visible)return;stars.position.copy(camera.position);world.position.copy(camera.position).add(spot);world.quaternion.copy(camera.quaternion);world.rotateZ(.38)},async ready(){},end(){for(const o of all)o.traverse(q=>{q.geometry?.dispose();q.material?.dispose()})}}
 }
 // ---- The dome ---------------------------------------------------------------------
 const size=low?384:960;let target=null,face=0,work=null,seen=0,ended=false;
 const dome=add(new T.Mesh(new T.IcosahedronGeometry(100,4),new T.ShaderMaterial(plain({side:T.BackSide,vertexShader:domeV,fragmentShader:domeF,uniforms:{uSky:{value:null},uSun:{value:new T.Vector3(0,0,1)},uWarm:{value:0},uRing:{value:0},uDay:{value:0},uAlpha:{value:0},uTime:{value:0}}}))),-9);
 // The six sides of a cube map, in the order and turn that a graphics chip reads them.
 const faces=[[0,0,-1,0,-1,0,1,0,0],[0,0,1,0,-1,0,-1,0,0],[1,0,0,0,0,1,0,1,0],[1,0,0,0,0,-1,0,-1,0],[1,0,0,0,-1,0,0,0,1],[-1,0,0,0,-1,0,0,0,-1]];
 function begin(){
  if(work||ended)return work;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const m=new T.ShaderMaterial({defines:{OCT:low?4:5},vertexShader:flat,fragmentShader:bakeF,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{uFace:{value:new T.Matrix3()},uAxis:{value:axis},uHeart:{value:heart},uAt:{value:islands.map(q=>q[0])},uForm:{value:islands.map(([,s,lean,turn])=>new T.Vector4(s,lean,turn,0))},uTint:{value:islands.map(q=>new T.Vector3(...q[4]))},uNest:{value:[toward(3.3,-.62),toward(1.5,.2),toward(4.6,-.82),toward(3.9,.28)]}}});
  const scene=new T.Scene(),mesh=new T.Mesh(g,m),camera=new T.Camera();mesh.frustumCulled=false;scene.add(mesh);
  target=new T.WebGLCubeRenderTarget(size,{colorSpace:T.NoColorSpace,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  work={scene,camera,m,g,open:false};face=0;
  const go=()=>{if(work)work.open=true};
  if(renderer.compileAsync)renderer.compileAsync(scene,camera).then(go,go);else go();
  return work
 }
 // One side of the cube in a picture, so that nothing stops while night falls.
 function side(){
  const was=renderer.getRenderTarget();work.m.uniforms.uFace.value.fromArray(faces[face]);
  renderer.setRenderTarget(target,face);renderer.render(work.scene,work.camera);renderer.setRenderTarget(was);
  if(++face===6){work.g.dispose();work.m.dispose();work=null;dome.material.uniforms.uSky.value=target.texture}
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
 const art=low?160:256,worlds=[
  paint(art,art,planet(['#7fd0d8','#5aa9c6','#8fdcd6','#4b86b4','#79b9d6','#3f6ea6','#6fa6cf'],true,'#8fe6ff')),
  paint(art,art,planet(['#d98a8f','#b85f86','#e6a08a','#97497f','#c97390','#7b3a75'],false,'#ff9fc4')),
  paint(art,art,planet(['#cbb7ff','#a68ff0','#d9ccff','#8a74dc','#b7a3f6','#6e5cc4'],false,'#c3b2ff'))
 ];
 const planets=[[0,toward(3.97,-.50),18],[1,toward(3.33,-.33),6.5],[2,toward(5.75,-.6),7],[0,toward(.95,-.52),14],[1,toward(2.3,-.55),9],[2,toward(2.62,.2),13],[0,toward(5.1,.24),13]].map(([k,at,s])=>{const o=add(new T.Sprite(new T.SpriteMaterial(plain({map:worlds[k],color:0xd9def2}))),-7);o.userData.at=at.multiplyScalar(edge);o.scale.setScalar(s*edge*.01*(k?1:1.55));return o});
 const fall=add(new T.Sprite(new T.SpriteMaterial(plain({map:paint(256,16,streak),blending:T.AdditiveBlending}))),-6);
 let start=0,next=0;const from=new T.Vector3(),way=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3();
 return {
  // Under a loading screen the whole picture may be made at once.
  async ready(){if(drawn()||ended)return;begin();for(let i=0;i<200&&work&&!work.open;i++)await new Promise(done=>setTimeout(done,20));while(work?.open)side();seen=1},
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
   for(const o of planets){const opacity=k+(o===planets[0]||o===planets[5]?d.uDay.value*.34:0);o.visible=opacity>.02;o.material.opacity=opacity;o.position.copy(camera.position).add(o.userData.at)}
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
  lost(){dome.material.uniforms.uSky.value=null;work=null;target?.dispose();target=null;face=0;seen=0},
  end(){ended=true;work?.g.dispose();work?.m.dispose();work=null;target?.dispose();for(const o of all){if(!o.isSprite)o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}}
 }
}
