import * as T from './three.module.min.js?v=5bb69453489a';
import {items,rideSpeed} from './nest-data.js?v=5bb69453489a';
import {soft,twinkle,strength,lightUp,lively} from './nest-motion.js?v=5bb69453489a';
// Every halo and twinkle of a home in two draws: one for the soft light, one for
// the stars. The bodies from nest-motion.js only keep lists of their lights.
const quad=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);return g};
const vertex=`attribute vec4 spot;attribute vec3 ink;varying vec2 vAt;varying vec3 vInk;
void main(){vAt=uv;vInk=ink;vec4 p=viewMatrix*vec4(spot.xyz,1.);p.xy+=position.xy*spot.w;gl_Position=projectionMatrix*p;}`;
const fragment=`uniform sampler2D map;uniform float power;varying vec2 vAt;varying vec3 vInk;
void main(){vec4 c=texture2D(map,vAt);gl_FragColor=vec4(vInk*c.rgb,c.a*power);
#include <colorspace_fragment>
}`;
export function lightField(){
 const group=new T.Group(),tone=new T.Color(),at=new T.Vector3(),m=new T.Matrix4(),inks=new Map();
 const layer=map=>{
  const g=quad(),mat=new T.ShaderMaterial({uniforms:{map:{value:map},power:{value:1}},vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),mesh=new T.Mesh(g,mat);
  mesh.frustumCulled=false;mesh.renderOrder=3;mesh.raycast=()=>{};group.add(mesh);
  const one={mesh,g,mat,room:0,n:0,spot:null,ink:null};
  one.grow=()=>{one.room=Math.max(256,one.room*2);for(const [k,size] of [['spot',4],['ink',3]]){const old=one[k],a=new Float32Array(one.room*size);if(old)a.set(old);one[k]=a;const b=new T.InstancedBufferAttribute(a,size);b.setUsage(T.DynamicDrawUsage);g.setAttribute(k,b)}g._maxInstanceCount=undefined};
  one.grow();return one
 };
 const halos=layer(soft()),stars=layer(twinkle());
 const inkOf=c=>{let q=inks.get(c);if(!q)inks.set(c,q=tone.setHex(c).toArray());return q};
 return {
  group,
  // bodies: whatever stands in the home. Those that are hidden keep dark.
  update(bodies){
   halos.n=stars.n=0;
   for(const b of bodies){
    const list=b.userData.lights;if(!b.visible||!list?.length)continue;
    let base=b.matrix,on;const k=b.scale.x;
    if(b.userData.inner){b.updateWorldMatrix(true,false);base=b.matrixWorld}else b.updateMatrix();
    for(const s of list){
     if(!s.visible||s.star&&s.k<.02)continue;
     if(s.on!==on){on=s.on;if(on)m.multiplyMatrices(base,on.matrix)}
     at.set(s.x,s.y,s.z).applyMatrix4(on?m:base);const to=s.star?stars:halos;if(to.n===to.room)to.grow();
     let i=to.n*4;to.spot[i++]=at.x;to.spot[i++]=at.y;to.spot[i++]=at.z;to.spot[i]=s.r*k*s.k;to.ink.set(inkOf(s.c),to.n*3);to.n++
    }
   }
   halos.mat.uniforms.power.value=strength;
   for(const q of [halos,stars]){q.g.instanceCount=q.n;q.mesh.visible=q.n>0;q.g.attributes.spot.needsUpdate=q.g.attributes.ink.needsUpdate=true}
  },
  dispose(){for(const q of [halos,stars]){q.g.dispose();q.mat.dispose()}}
 }
}
// ---- Stars that show --------------------------------------------------------------
// nest-stars.js builds the setting of a piece with two or three stars. This is the
// light on it: a twinkle for two, gold sparks that circle it for three. All of them
// fall into the same two draws. `n` is 0, 1 or 2.
export function adorn(b,it,n){
 // A vehicle carries its twinkles on its own stones, see nest-livery.js.
 if(!n||Object.hasOwn(rideSpeed,it.id))return;
 const {w,d,h,kind}=items[it.id],R=Math.min(1.5,Math.max(w,d)*.5),r=Math.min(.24,.06+Math.max(w,d,h)*.07),wall=kind==='w',flat=kind==='r';
 const spots=[[.42,.92,.4],[-.44,.7,.42],[.1,1.02,-.2],[-.2,.45,.5],[.46,.3,.3],[-.35,1,.1],[.25,.62,.52]].slice(0,n>1?7:4);
 for(const [i,[x,y,z]] of spots.entries())lightUp(b,{x:x*w,y:flat?.06:y*h,z:wall?d+.02:z*d,r:r*(i%2?.8:1.1),c:n>1?[0xffe08a,0xffffff,0xffc84a][i%3]:[0xffffff,0xb8e6ff][i%2],star:true});
 if(n>1&&!flat)for(let i=0;i<4;i++){
  const o=new T.Group();o.matrixAutoUpdate=false;o.userData.part={base:new T.Matrix4().makeTranslation(0,h*(.25+.22*i),wall?d*.5:0),move:{axis:'y',spin:(i%2?-.13:.16),ride:[R*(1.08-.1*i),0,0],bob:.05*Math.min(1,h),rate:1.4,phase:i*2.1}};
  b.add(o);b.userData.moves.push(o);lightUp(b,{x:0,y:0,z:0,r:r,c:0xffcf5a},o);lightUp(b,{x:0,y:0,z:0,r:r*1.4,c:0xfff0b8,star:true},o)
 }
 lively(b)
}
