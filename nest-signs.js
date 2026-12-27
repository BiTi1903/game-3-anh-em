import * as T from './three.module.min.js?v=74445d3fbd6d';
// The twelve signs of the zodiac around the night of Tổ Ấm, six above the horizon and six
// below it, where the camera looks past the island. Their stars always shine. One sign
// after the other wakes up: light runs along its lines and draws the figure.
// The pictures come from scripts/nest-signs.mjs.
const tau=Math.PI*2,far=100,turn=13;
const vertex='attribute vec4 mark;varying vec2 vUv;varying vec4 vMark;void main(){vUv=uv;vMark=mark;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99991,p.w);}';
const fragment=`varying vec2 vUv;varying vec4 vMark;uniform sampler2D uMap;uniform float uTime,uAlpha;
vec3 hue(float t){return .56+.44*cos(6.2832*(t+vec3(0.,.33,.67)));}
void main(){
 // Awake: 0 to 1 while light draws the figure, then it rests and fades.
 float age=mod(uTime-vMark.z*${turn.toFixed(1)},${(turn*12).toFixed(1)}),grow=clamp(age/5.5,0.,1.),stay=(1.-smoothstep(${(turn+1.5).toFixed(1)},${(turn+6).toFixed(1)},age));
 vec2 q=vUv*2.-1.,at=vec2(vMark.x+vUv.x,vUv.y);at.x*=.25;vec2 cell=vec2(at.x,(5.-vMark.y+at.y)/6.),stars=cell-vec2(0.,.5);
 float line=texture2D(uMap,cell).r,halo=texture2D(uMap,cell,3.6).r,star=texture2D(uMap,stars).r,soft=texture2D(uMap,stars,3.).r;
 float way=q.x*.32+q.y*.5+.5+.12*sin(q.x*7.+q.y*5.),on=smoothstep(0.,.25,grow*1.7-.1-way),tip=exp(-pow((grow*1.7-.2-way)*8.,2.))*step(grow,.995);
 float awake=on*stay,blink=.78+.22*sin(uTime*2.3+q.x*11.+q.y*7.);
 vec3 own=hue(vMark.w),c=mix(vec3(.62,.80,1.),own,.6)*line*(.07+1.05*awake)+own*halo*(.05+1.25*awake)+tip*stay*(line*2.4+halo)*vec3(1.,.94,.78);
 c+=mix(vec3(.86,.92,1.),vec3(1.,.9,.72),awake)*(star*(.62+.75*awake)*blink+soft*(.1+.3*awake));
 vec2 rim=smoothstep(vec2(1.),vec2(.93),abs(q));c*=rim.x*rim.y*uAlpha;if(max(c.r,max(c.g,c.b))<.004)discard;gl_FragColor=vec4(c,0.);
}`;

export function signs({add,low}){
 // Around the horizon every 30 degrees, high and low in turn, and never two of a kind
 // of figure side by side.
 const order=[4,7,0,11,6,1,8,10,2,9,5,3],pos=[],uv=[],mark=[],idx=[],up=new T.Vector3(0,1,0),n=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3();
 order.forEach((id,i)=>{
  const a=i*tau/12+.24,high=i%2?.40+.07*(i%3):-.60-.07*(i%3),r=far*(i%2?.25:.225);n.set(Math.sin(a)*Math.cos(high),Math.sin(high),Math.cos(a)*Math.cos(high));
  x.crossVectors(up,n).normalize().negate();y.crossVectors(x,n).normalize();
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){pos.push(n.x*far+(x.x*(u*2-1)+y.x*(v*2-1))*r,n.y*far+(x.y*(u*2-1)+y.y*(v*2-1))*r,n.z*far+(x.z*(u*2-1)+y.z*(v*2-1))*r);uv.push(u,v);mark.push(id%4,Math.floor(id/4),(i*5)%12,id/12)}
  idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('mark',new T.Float32BufferAttribute(mark,4));g.setIndex(idx);
 const u={uMap:{value:null},uTime:{value:0},uAlpha:{value:0}};
 const mesh=add(new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment,uniforms:u,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor})),-8);
 let map=null,asked=false,ended=false,seen=0;
 // Only a night needs the picture.
 const ask=()=>{if(asked)return;asked=true;new T.TextureLoader().load('art/nest-signs.webp',tex=>{if(ended){tex.dispose();return}map=tex;tex.format=T.RedFormat;tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=low?1:4;u.uMap.value=tex})};
 return {
  update({t,dt,camera,night,still}){
   if(night>.02)ask();seen=map?Math.min(1,seen+dt*.5):0;u.uAlpha.value=night*seen;mesh.visible=night*seen>.02;if(!mesh.visible)return;
   u.uTime.value=still?6:t%(turn*12*20);mesh.position.copy(camera.position)
  },
  end(){ended=true;map?.dispose()}
 }
}
