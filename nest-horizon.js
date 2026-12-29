import * as T from './three.module.min.js?v=292fd5531269';
// The world far below and around the islands of Tổ Ấm: a valley with a river, lakes,
// fields and woods, and mountains that rise out of the mist around it. One mesh and one
// draw. Its colours follow the sky, so at night it is a dark shape with a few lit
// villages and the galaxy keeps turning above it. nest-sky.js moves it.
const tau=Math.PI*2,floor=-56,reach=228;
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,z){const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v),p=hash(i,j),q=hash(i+1,j),r=hash(i,j+1),s=hash(i+1,j+1);return p+(q-p)*a+(r-p)*b+(p-q-r+s)*a*b}
const fbm=(x,z)=>noise(x,z)*.55+noise(x*2.1+9,z*2.1)*.28+noise(x*4.3,z*4.3+5)*.17,ridge=(x,z)=>1-Math.abs(2*fbm(x,z)-1);
const step=(a,b,x)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
// How far a spot is from the middle of the river, which winds from side to side.
const river=(x,z)=>Math.abs(x*.42+z*.91-26*Math.sin(x*.021+.8)-9*Math.sin(x*.057));
const lake=(x,z)=>Math.min(Math.hypot((x-74)*.8,z-52)/24,Math.hypot(x+88,(z+46)*.75)/20);
export function land(x,z){
 const r=Math.hypot(x,z),far=step(62,176,r),wet=Math.min(river(x,z)/7,lake(x,z)),dry=step(.9,2.6,wet);
 const hills=(7+11*step(34,92,r))*fbm(x*.03+4,z*.03)*dry,peaks=(10+43*ridge(x*.017+3,z*.017+8)**2.4+8*ridge(x*.055,z*.055))*far*(.35+.65*step(.8,3.2,wet));
 return {y:floor+hills+peaks,wet:1-step(.75,1.05,wet)}
}
const vertex=`attribute vec4 kind;varying vec4 vKind;varying vec3 vAt,vN;varying float vFar;
void main(){vKind=kind;vAt=position;vN=normal;vec4 m=modelViewMatrix*vec4(position,1.);vFar=length(m.xyz);gl_Position=projectionMatrix*m;}`;
const fragment=`varying vec4 vKind;varying vec3 vAt,vN;varying float vFar;
uniform vec3 uSky,uLow,uSunAt,uSun,uWood,uField;uniform float uNight,uGrey,uFog,uSnow,uTime,uShow;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
// The same shores as river() and lake() above, drawn point by point: the corners of the
// mesh lie too far apart for a clear edge.
float shore(vec2 p){return min(abs(p.x*.42+p.y*.91-26.*sin(p.x*.021+.8)-9.*sin(p.x*.057))/7.,min(length(vec2((p.x-74.)*.8,p.y-52.))/24.,length(vec2(p.x+88.,(p.y+46.)*.75))/20.));}
void main(){
 vec3 n=normalize(vN);float r=length(vAt.xz)/${reach.toFixed(1)},fine=1.-smoothstep(90.,190.,vFar),wood=mix(.5,n2(vAt.xz*1.15)*.6+n2(vAt.xz*2.6)*.4,fine),big=n2(vAt.xz*.07+3.),high=vAt.y;
 // Woods on the slopes, a patchwork of fields in the valley, bare rock and snow above.
 vec2 bent=vAt.xz+vec2(n2(vAt.xz*.06),n2(vAt.xz*.06+9.))*13.,lot=bent*mat2(.94,-.34,.34,.94)/vec2(8.2,5.4);float plot=h2(floor(lot)),hedge=max(abs(fract(lot.x)-.5),abs(fract(lot.y)-.5));
 vec3 field=mix(uField,uField*vec3(1.16,1.03,.68),step(.5,plot))*(.86+.24*plot)*(1.+.07*fine*sin((plot>.45?lot.x:lot.y)*38.))*(1.-.09*smoothstep(.36,.5,hedge));
 float woods=clamp(max(vKind.y,smoothstep(.40,.50,big+wood*.10-.05)),0.,1.);
 vec3 c=mix(field,uWood*(.36+.86*wood+.42*n2(vAt.xz*.22+5.)),woods);
 c=mix(c,vec3(.50,.52,.66)*(.8+.34*n2(vAt.xz*vec2(.35,.35)+vAt.y*.4)),smoothstep(.25,.7,vKind.z+wood*.22));
 c=mix(c,vec3(.94,.96,1.),max(smoothstep(.45,.8,vKind.w+wood*.2+(n2(vAt.xz*.085+17.)-.5)*1.5*(1.-vKind.w*vKind.w*.6)*smoothstep(.02,.3,vKind.w)-smoothstep(.75,.35,n.y)*.45),uSnow*(1.-vKind.x)*.78*smoothstep(.2,.7,n.y+wood*.3)));
 float lit=.42+.76*max(0.,dot(n,uSunAt));c*=mix(vec3(lit),uSun*lit,.55);
 // Still water carries the sky: pale over the sand, deeper towards the middle, with
 // slow bands of light. A strip of sand runs around it. At night it holds the glow above.
 float edge=shore(vAt.xz)+(n2(vAt.xz*.32)-.5)*.13,wet=1.-smoothstep(.93,.97,edge),deep=1.-smoothstep(.35,.95,edge);
 float swell=n2(vAt.xz*vec2(.16,.62)+vec2(uTime*.05,uTime*.02)),band=smoothstep(.62,.86,swell*.6+n2(vAt.xz*vec2(.5,2.1)-uTime*.09)*.4)*mix(.35,1.,fine);
 vec3 water=mix(uLow,uSky,.42)*mix(vec3(.80,.97,.98),vec3(.46,.70,.86),deep)*(.94+.14*swell)+uSun*band*.16;
 c=mix(c,vec3(.90,.84,.66)*lit*(1.-.5*uSnow)+uSnow*.45,(1.-wet)*(1.-smoothstep(1.02,1.14,edge))*(.8-.5*uNight));c=mix(c,water,wet);
 float light=mix(1.,.115,uNight);c*=light*mix(vec3(1.),vec3(.72,.82,1.5),uNight);
 c+=wet*uNight*(1.-uGrey*.6)*(mix(vec3(.018,.060,.085),vec3(.060,.034,.105),n2(vAt.xz*.045+5.))*(.55+.75*swell)+vec3(.10,.15,.20)*band*.3);
 // Villages keep their windows lit.
 vec2 q=vAt.xz/2.6,cell=floor(q),o=vec2(h2(cell+3.),h2(cell+7.))*.5+.25;float home=step(.955,h2(cell))*step(.42,n2(vAt.xz*.05+11.))*(1.-woods*.75)*(1.-wet)*smoothstep(-20.,-44.,high);
 c+=vec3(1.,.66,.28)*home*exp(-dot(fract(q)-o,fract(q)-o)*26.)*uNight*1.15;
 // Mist lies in the valley and thickens with distance, so every range is paler than the one before.
 float bank=n2(vAt.xz*.028+vec2(uTime*.011,0.)),low=smoothstep(-34.,-58.,high)*(.02+.26*bank*bank*1.6),away=smoothstep(92.,275.,vFar);
 vec3 air=mix(uLow,uSky,.38*(1.-uNight))*mix(1.,.86,uNight);
 float haze=clamp(low*.75+away*.4+uGrey*.2+uFog*.6,0.,.97);c=mix(c,air,haze*mix(1.,.62,uNight));
 gl_FragColor=vec4(c,uShow*smoothstep(1.,.8,r)*(1.-uFog*.55));
 #include <colorspace_fragment>
}`;
const woods={xuan:0x6fae7c,ha:0x2f8a62,thu:0xc8743c,dong:0x6f93ad},fields={xuan:0xc3d98a,ha:0xa6d46e,thu:0xe8c56c,dong:0xd8e4ee};
// Without a graphics chip: the same land with few corners. Its colours are mixed here,
// when the light has changed, and cost nothing after that.
function plain(group){
 const rows=15,cols=54,pos=[],kind=[],idx=[],size=.8;
 for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++){
  const r=reach*(j/rows)**.72,a=(i+(j%2)*.5)/cols*tau,x=Math.sin(a)*r,z=Math.cos(a)*r,{y,wet}=land(x,z);
  pos.push(x*size,y*size-3,z*size);kind.push([wet,step(floor+4,floor+13,y+9*fbm(x*.07,z*.07+3)-4),step(-30,-12,y+6*fbm(x*.2,z*.2)),step(-16,-4,y),r/reach])
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const n=(i+1)%cols,a=j*cols+i,b=j*cols+n,c=a+cols,d=b+cols;j%2?idx.push(a,c,d,a,d,b):idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry(),rgb=new Float32Array(pos.length);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false}));mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.visible=false;group.add(mesh);
 const c=new T.Color(),q=new T.Color(),air=new T.Color(),sky=new T.Color(),lit=new T.Vector3(),n=g.attributes.normal;let key='';
 return {mesh,moved(){},end(){g.dispose();mesh.material.dispose()},
  update(now,{show,season='ha',back}){
   mesh.visible=show;if(!show)return;
   const mix=[now.sky,now.low,now.sun,season,Math.round(now.night*12),Math.round(now.grey*8),Math.round(now.fog*8),Math.round(now.cover*6)].join();if(mix===key)return;key=mix;
   sky.setHex(now.sky);air.setHex(now.low);lit.set(now.x,now.y,now.z).normalize();const water=air.clone().lerp(sky,.5),sun=q.setHex(now.sun).clone(),light=1-.86*now.night,to=back||air;
   for(let i=0;i<kind.length;i++){
    const [wet,wood,rock,snow,r]=kind[i],plot=hash(i,7);
    c.setHex(fields[season]||fields.ha).multiplyScalar(.8+.3*plot).lerp(q.setHex(woods[season]||woods.ha).multiplyScalar(.7+.5*plot),wood).lerp(q.setRGB(.42,.45,.6),rock).lerp(q.setRGB(.93,.95,1),Math.max(snow,now.cover*.75*(1-wet)));
    const l=.55+.6*Math.max(0,n.getX(i)*lit.x+n.getY(i)*lit.y+n.getZ(i)*lit.z);c.r*=l*(.5+.5*sun.r);c.g*=l*(.5+.5*sun.g);c.b*=l*(.5+.5*sun.b);
    c.lerp(water,wet).multiplyScalar(light);if(now.night>0){c.r*=1-.25*now.night;c.b*=1+.5*now.night}
    c.lerp(to,Math.min(1,step(.28,.98,r)*.72+now.grey*.18+now.fog*.55+step(.9,1,r)));rgb[i*3]=c.r;rgb[i*3+1]=c.g;rgb[i*3+2]=c.b
   }
   g.attributes.color.needsUpdate=true
  }
 }
}
export function horizon({group,low,cpu=false}){
 if(cpu)return plain(group);
 const rows=low?26:50,cols=low?84:168,pos=[],kind=[],idx=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++){
  const r=reach*(j/rows)**.8,a=(i+(j%2)*.5)/cols*tau,x=Math.sin(a)*r,z=Math.cos(a)*r,{y,wet}=land(x,z),steep=Math.hypot(land(x+2,z).y-y,land(x,z+2).y-y)/2;
  pos.push(x,y,z);kind.push(wet,step(floor+7,floor+17,y),step(.75,1.7,steep)*step(floor+14,floor+34,y),step(-17,-3,y))
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const n=(i+1)%cols,a=j*cols+i,b=j*cols+n,c=a+cols,d=b+cols;j%2?idx.push(a,c,d,a,d,b):idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('kind',new T.Float32BufferAttribute(kind,4));g.setIndex(idx);g.computeVertexNormals();
 const u={uSky:{value:new T.Color()},uLow:{value:new T.Color()},uSun:{value:new T.Color()},uSunAt:{value:new T.Vector3()},uWood:{value:new T.Color()},uField:{value:new T.Color()},uNight:{value:0},uGrey:{value:0},uFog:{value:0},uSnow:{value:0},uTime:{value:0},uShow:{value:1}};
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:fragment,transparent:true,fog:false,toneMapped:false}));
 // After the sun and the stars, before the galaxy and the clouds that drift above the land.
 mesh.renderOrder=-1.8;mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.visible=false;group.add(mesh);
 const to=new T.Color();let season='';
 return {mesh,
  update(n,{t,dt,camera,show,season:now='ha'}){
   mesh.visible=show;if(!show)return;
   const near=season?Math.min(1,dt*.4):1;season=now;
   u.uSky.value.setHex(n.sky);u.uLow.value.setHex(n.low);u.uSun.value.setHex(n.sun);u.uSunAt.value.set(n.x,n.y,n.z).normalize();
   u.uWood.value.lerp(to.setHex(woods[now]||woods.ha),near);u.uField.value.lerp(to.setHex(fields[now]||fields.ha),near);
   u.uNight.value=n.night;u.uGrey.value=n.grey;u.uFog.value=n.fog;u.uSnow.value=n.cover;u.uTime.value=t%3600;
   // The land is far away: it hardly slides while somebody walks from home to home.
   mesh.position.x+=(camera.position.x*.8-mesh.position.x)*Math.min(1,dt*.05);mesh.position.z-=mesh.position.z*Math.min(1,dt*.05)
  },
  moved(dx,dz=0){mesh.position.x-=dx;mesh.position.z-=dz},
  end(){g.dispose();mesh.material.dispose()}
 }
}
