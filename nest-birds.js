import * as T from './three.module.min.js?v=e083a369bc3f';
// A few small birds on the fence around the yard. They look about, change places now and
// then and fly up when somebody comes close. One mesh for all of them, by day and in dry
// weather only. nest-scene.js moves them once a drawn frame.
const vertex=`attribute vec3 color;attribute float wing;attribute vec4 pose;attribute vec3 tint;varying vec3 vC;varying float vL;uniform vec3 uSun;
void main(){float a=wing*pose.w,c=cos(a),s=sin(a);vec3 p=position,n=normal;if(wing!=0.){float x=p.x-.02*wing;p.x=.02*wing+x*cos(abs(a));p.y+=abs(x)*s*wing;}
 float y=pose.x;mat2 r=mat2(cos(y),-sin(y),sin(y),cos(y));p.xz=r*p.xz;n.xz=r*n.xz;vC=mix(color,color*tint,step(.5,color.r));vL=.62+.5*max(0.,dot(normalize(n),uSun));
 gl_Position=projectionMatrix*viewMatrix*vec4((instanceMatrix*vec4(p,1.)).xyz,1.);}`;
const fragment='varying vec3 vC;varying float vL;uniform vec3 uLight;void main(){gl_FragColor=vec4(vC*vL*uLight,1.);\n#include <colorspace_fragment>\n}';
function shape(){
 const pos=[],nor=[],rgb=[],wing=[],add=(g,c,w=0)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));rgb.push(...c);wing.push(w)}g.dispose()};
 const ball=(x,y,z,a,b,d)=>new T.IcosahedronGeometry(1,1).scale(a,b,d).translate(x,y,z);
 add(ball(0,.06,0,.045,.045,.075),[.95,.95,.95]);add(ball(0,.115,.055,.036,.036,.038),[1,1,1]);add(ball(0,.05,.045,.034,.034,.04),[1.25,1.12,1]);
 add(new T.ConeGeometry(.012,.035,5).rotateX(Math.PI/2).translate(0,.112,.105),[.42,.3,.1]);for(const s of [-1,1])add(ball(s*.026,.125,.08,.007,.007,.007),[.05,.04,.06]);
 add(new T.BoxGeometry(.035,.008,.08).rotateX(.35).translate(0,.075,-.1),[.8,.8,.8]);
 for(const s of [-1,1]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s>0?[.02,.08,.045,.17,.08,-.03,.02,.08,-.06,.02,.08,-.06,.17,.08,-.03,.02,.08,.045]:[-.02,.08,.045,-.02,.08,-.06,-.17,.08,-.03,-.17,.08,-.03,-.02,.08,-.06,-.02,.08,.045],3));g.computeVertexNormals();add(g,[.78,.78,.78],s)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('wing',new T.Float32BufferAttribute(wing,1));return g
}
const tints=[[.45,.68,1],[1,.62,.5],[1,.86,.4],[.62,.86,.62],[1,1,1],[.86,.66,1]];
export function birds({extras,low}){
 const n=low?3:6,g=shape(),pose=new T.InstancedBufferAttribute(new Float32Array(n*4),4),uniforms={uSun:{value:new T.Vector3(0,1,0)},uLight:{value:new T.Color()}},list=[],m4=new T.Matrix4();
 g.setAttribute('pose',pose);g.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(Array.from({length:n},(_,i)=>tints[i%tints.length]).flat()),3));
 const mesh=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide}),n);mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.visible=false;extras.add(mesh);
 let perches=[],key='';
 const spot=()=>perches[Math.floor(Math.random()*perches.length)],free=()=>{for(let i=0;i<8;i++){const p=spot();if(!list.some(b=>b.to===p))return p}return spot()};
 return {
  // Fence posts and nothing else: from level 2 on, and only in a yard that grows by itself.
  lay(home,level,at){
   const next=home.bare?'':level+':'+at.length;if(next===key)return;key=next;perches=home.bare?[]:at;list.length=0;
   if(perches.length>n)for(let i=0;i<n;i++){const p=free();list.push({x:p[0],y:p[1],z:p[2],to:p,yaw:Math.random()*6,look:0,next:3+Math.random()*14,fly:0})}
  },
  update(now,{t,dt,hero,still,light}){
   const on=list.length&&now&&now.night<.35&&now.rain<.05&&now.snow<.2&&light;mesh.visible=!!on;if(!on)return false;
   uniforms.uSun.value.set(now.x,now.y,now.z).normalize();uniforms.uLight.value.setHex(now.sun).lerp(new T.Color(0xffffff),.5).multiplyScalar(1-.5*now.night-.2*now.grey);
   for(const [i,b] of list.entries()){
    b.next-=dt;const near=hero&&!hero.f&&Math.hypot(hero.x-b.x,hero.z-b.z)<2;
    if(!b.fly&&!still&&(b.next<0||near)){b.from=[b.x,b.y,b.z];b.to=free();b.far=Math.hypot(b.to[0]-b.x,b.to[2]-b.z);b.fly=1e-4;b.next=8+Math.random()*18}
    let flap=1.35,lift=0;
    if(b.fly){b.fly=Math.min(1,b.fly+dt*3.4/Math.max(2,b.far));const u=b.fly,k=u*u*(3-2*u),[x,y,z]=b.from;b.x=x+(b.to[0]-x)*k;b.z=z+(b.to[2]-z)*k;b.y=y+(b.to[1]-y)*k+Math.sin(Math.PI*u)*(1.3+b.far*.09);b.yaw=Math.atan2(b.to[0]-x,b.to[2]-z);flap=Math.sin(t*26+i)*.95;if(u>=1)b.fly=0}
    else if(!still){if(Math.random()<dt*.7)b.look=(Math.random()-.5)*2.2;b.yaw+=(b.look-(b.yaw%6.283))*Math.min(1,dt*6)*.12;lift=Math.max(0,Math.sin(t*5+i*2))*Math.max(0,Math.sin(t*.7+i*1.9)-.8)*.12}
    mesh.setMatrixAt(i,m4.makeScale(1.15,1.15,1.15).setPosition(b.x,b.y+lift,b.z));pose.setXYZW(i,-b.yaw,0,0,flap)
   }
   mesh.instanceMatrix.needsUpdate=pose.needsUpdate=true;return true
  },
  moved(){key='';list.length=0},
  end(){mesh.removeFromParent();mesh.dispose();g.dispose();mesh.material.dispose()}
 }
}
