import * as T from './three.module.min.js?v=1c9ee566f723';
// The clouds over Tổ Ấm. scripts/nest_clouds.py has baked eight of them as small
// volumes and kept the light of the sun, of the sky and from behind apart, so one
// picture serves noon, dusk, storm and moonlight. A cloud forms, drifts and melts;
// a new one takes its place and is of the kind that fits the season by then. The
// sky therefore never changes all at once.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,u)=>a+(b-a)*u,soft=u=>u*u*(3-2*u);
// How often each picture comes: three fair weather heaps, two summer towers, two
// feathered sheets, a low bank. `lit` and `shade` tint the sunny and the other side.
const kinds={
 xuan:{odds:[4,4,5,0,0,1,1,1],size:.82,lit:0xfff1f3,shade:0xd9cdee},
 ha:{odds:[2,2,1,4,4,0,0,0],size:1.12,lit:0xffffff,shade:0xb4cdf0},
 thu:{odds:[1,2,1,0,0,5,5,1],size:1,lit:0xfff0d6,shade:0xd8bfcb},
 dong:{odds:[0,1,1,0,0,2,1,6],size:1.05,lit:0xf4f8ff,shade:0xaebfdc}
};
const heavy=[2,2,0,2,2,0,0,5];
const vertex=`attribute vec4 spot,look;uniform float uNear;varying vec2 vUv;varying vec4 vLook;varying float vFar;
void main(){vec4 m=viewMatrix*vec4(spot.xyz,1.);m.xy+=position.xy*vec2(1.6,1.)*spot.w;
 vec2 q=position.xy+.5;if(look.y>.5)q.x=1.-q.x;
 float col=mod(look.x,2.),row=floor(look.x*.5);vUv=vec2((col+mix(.01,.99,q.x))*.5,1.-(row+1.-mix(.01,.99,q.y))*.25);
 vLook=vec4(q,look.zw);vFar=-m.z;vLook.z*=smoothstep(uNear*.5,uNear,-m.z);gl_Position=vLook.z<.004?vec4(2.,2.,2.,1.):projectionMatrix*m;}`;
const fragment=`uniform sampler2D uMap;uniform vec3 uSun,uSky,uEdge,uHaze;uniform vec2 uFog;uniform float uTime,uGain,uPearl;varying vec2 vUv;varying vec4 vLook;varying float vFar;
void main(){
 // The rim billows a little.
 vec2 wave=vec2(sin(vLook.y*17.+uTime*.21+vLook.w*40.),cos(vLook.x*13.-uTime*.17+vLook.w*70.))*.0021;
 vec4 c=texture2D(uMap,vUv+wave);float a=clamp(c.a*uGain,0.,1.)*vLook.z;if(a<.004)discard;
 vec3 light=c.r*uSun+c.g*uSky+c.b*c.b*uEdge;
 // Thin rims break the light into colours, like mother-of-pearl.
 float thin=smoothstep(.02,.35,a)*(1.-smoothstep(.45,1.,c.a));vec3 film=.5+.5*cos(6.2832*(c.b*1.3+c.g*.9+vLook.x*.7+vLook.w+uTime*.006+vec3(0.,.33,.67)));
 light=mix(light,film*1.15,uPearl*(.10+.55*thin));
 light=mix(light,uHaze,clamp((vFar-uFog.x)*uFog.y,0.,.62));
 gl_FragColor=vec4(light,a);
 #include <colorspace_fragment>
}`;

export function cloudField({group,low}){
 const rnd=Math.random,counts=low?[6,7,4]:[10,16,9],total=counts[0]+counts[1]+counts[2],list=[];
 const spot=new T.InstancedBufferAttribute(new Float32Array(total*4),4).setUsage(T.DynamicDrawUsage),look=new T.InstancedBufferAttribute(new Float32Array(total*4),4).setUsage(T.DynamicDrawUsage);
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('spot',spot);g.setAttribute('look',look);g.instanceCount=0;
 const uniforms={uMap:{value:null},uSun:{value:new T.Color()},uSky:{value:new T.Color()},uEdge:{value:new T.Color()},uHaze:{value:new T.Color()},uFog:{value:new T.Vector2(60,.006)},uTime:{value:0},uNear:{value:9},uPearl:{value:0},uGain:{value:1}};
 const mesh=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,vertexShader:vertex,fragmentShader:fragment,uniforms}));
 mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.renderOrder=-1;mesh.visible=false;group.add(mesh);
 let map=null,ended=false,shown=0;
 const loading=new Promise(done=>new T.TextureLoader().load('art/nest-clouds.webp',tex=>{if(ended){tex.dispose();done();return}map=tex;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;uniforms.uMap.value=tex;done()},undefined,()=>done()));
 let around=14;const tint={lit:new T.Color(),shade:new T.Color()},a=new T.Color(),b=new T.Color(),v=new T.Vector3(),sun=new T.Vector3(),right=new T.Vector3();
 function pick(odds){let at=rnd()*odds.reduce((s,n)=>s+n,0);return Math.max(0,odds.findIndex(n=>(at-=n)<0))}
 // Another cloud for this place. Belt 0 floats around the island, belt 1 lies
 // deep below it like a sea and belt 2 stands far away on the horizon.
 function form(c,n,season,camera){
  const k=kinds[season]||kinds.ha,grey=n.grey||0;
  c.tile=pick(k.odds.map((w,i)=>mix(w,heavy[i],grey*.85)));const flat=c.tile>4?1:0,towers=c.tile===3||c.tile===4;
  c.angle=(c.place+rnd()*.8)/counts[c.belt]*tau;c.life=110+rnd()*120;c.age=0;c.seed=rnd();
  if(c.belt===0){c.r=around+rnd()*11;c.y=-8+rnd()*8;c.size=(5+rnd()*5)*k.size*(flat?1.15:1)}
  else if(c.belt===1){c.r=around*.6+Math.sqrt(rnd())*(around*.4+44);c.y=-40+rnd()*22;c.size=(14+rnd()*13)*k.size}
  else{c.r=74+rnd()*26;c.y=(towers?6:9)+rnd()*13+flat*7;c.size=(17+rnd()*14)*k.size}
  // The light comes from the left in the picture, so a sun on the right turns it over.
  c.flip=0;if(camera){v.set(Math.sin(c.angle)*c.r,c.y,Math.cos(c.angle)*c.r).sub(camera.position);right.set(-v.z,0,v.x);c.flip=right.dot(sun)>0?1:0}
 }
 for(const [belt,many] of counts.entries())for(let place=0;place<many;place++)list.push({belt,place,rank:(place*.618+belt*.37)%1,age:-1});
 return {
  ready:()=>loading,
  // The land has another size: the clouds make room for it.
  lay(size){around=size*.8+7;for(const c of list)c.age=-1},
  // n: the light of nest-sky.js. `isles`: the homes next door. `facing`: the sun or the moon.
  update(n,{t,dt,camera,season,isles,facing,far}){
   if(!map)return;
   sun.set(n.x,n.y,n.z).normalize();shown=Math.min(1,shown+dt*.8);
   const s=kinds[season]||kinds.ha,ease=tint.set?1-Math.exp(-dt*.05):1;tint.set=true;tint.lit.lerp(a.setHex(s.lit),ease);tint.shade.lerp(a.setHex(s.shade),ease);
   const night=n.night,grey=n.grey,power=clamp(n.power/2.2),storm=n.cloud;
   uniforms.uSun.value.setHex(n.sun).lerp(b.setHex(0xffffff),.35*(1-night)).multiply(tint.lit).multiplyScalar(mix(.3+.9*power,.07,night)*(1-.35*grey));
   uniforms.uSky.value.setHex(n.over).lerp(b.setHex(n.sky),.45).multiply(tint.shade).multiplyScalar(mix(1.09,.21,night)*(1-.46*storm)*mix(1,1.22,grey*(1-storm)));
   // Looking towards the sun, the clouds get a bright edge.
   v.copy(camera.position).negate().setY(0).normalize();const against=clamp(v.dot(a2.copy(sun).setY(0).normalize())*.5+.5);
   uniforms.uEdge.value.setHex(n.sun).lerp(b.setHex(0xffcce6),.32).multiplyScalar((.18+.48*against**3)*(1-grey*.8)*mix(clamp(power*1.2),.16,night));
   uniforms.uHaze.value.setHex(n.low).lerp(b.setHex(n.sky),.25);uniforms.uFog.value.set(mix(58,14,n.fog),mix(.0062,.03,n.fog));uniforms.uTime.value=t%3600;uniforms.uNear.value=Math.min(16,far*.42);uniforms.uGain.value=1+.35*storm;uniforms.uPearl.value=(1-grey)*mix(.62,.08,night);
   // Clear nights have none, so that the universe stays open.
   const amount=clamp((.62+.55*Math.max(grey,storm))*(1-.62*night*(1-grey)));
   for(const c of list){
    const fresh=c.age<0;if(fresh){form(c,n,season,camera);c.age=rnd()*.72*c.life+.14*c.life}
    c.age+=dt;if(c.age>c.life)form(c,n,season,camera);
    c.angle+=dt*(c.belt?.0016:.0062)*(1+n.wind*3);c.x=Math.sin(c.angle)*c.r;c.z=Math.cos(c.angle)*c.r;
    let y=c.y;if(c.belt<2)for(const i of isles)y=Math.min(y,c.y-9*clamp((i.r-Math.hypot(c.x-i.x,c.z-i.z))/5));
    const u=c.age/c.life;let k=soft(clamp(Math.min(u,1-u)/.16));const want=clamp((amount-c.rank)*6+.5);c.here=fresh||c.here===undefined?want:c.here+(want-c.here)*(1-Math.exp(-dt*.12));k*=c.here;
    v.set(c.x,y,c.z).sub(camera.position);c.far=v.lengthSq();
    if(facing){const wide=c.size*.5/Math.sqrt(c.far),at=v.normalize().dot(facing);k*=1-.92*soft(clamp((at-Math.cos(wide+.09))/(1-Math.cos(wide+.09))*2.2))}
    c.k=k*shown*(1-soft(clamp(night*(1-grey)*1.15)));c.at=y
   }
   list.sort((p,q)=>q.far-p.far);let i=0;
   for(const c of list){if(c.k<.01)continue;spot.setXYZW(i,c.x,c.at,c.z,c.size);look.setXYZW(i,c.tile,c.flip,c.k,c.seed);i++}
   g.instanceCount=i;mesh.visible=i>0;spot.needsUpdate=look.needsUpdate=true
  },
  end(){ended=true;map?.dispose();g.dispose();mesh.material.dispose()}
 }
}
const a2=new T.Vector3();
