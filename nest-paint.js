import * as T from './three.module.min.js?v=777867e9d46d';
// Materials and light of Tổ Ấm. Furniture shares one solid and one glass
// material: roughness, metal and glow come from the vertices. Lamps are painted
// into a small map of the house, seen from above, so that a room full of lamps
// costs no more than an empty one and light stops at the walls.
export const lamps={map:{value:null},box:{value:new T.Vector4(-13,-11,1/26,1/22)},rows:{value:1},storey:{value:2.8},power:{value:0},glow:{value:.35}};
const blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);blank.needsUpdate=true;lamps.map.value=blank;
const head=`varying vec3 vSpot;varying vec3 vFace;
uniform sampler2D lampMap;uniform vec4 lampBox;uniform float lampRows,lampStorey,lampPower;
vec4 lampAt(vec3 n){
 float f=clamp(floor((vSpot.y+.06)/lampStorey),0.,lampRows-1.);
 vec2 q=clamp((vSpot.xz+n.xz*.24-lampBox.xy)*lampBox.zw,.012,.988);
 return texture2D(lampMap,vec2(q.x,(f+q.y)/lampRows));
}
vec3 lampLight(vec3 n,vec4 c){return c.rgb*c.rgb*lampPower*(.86+.14*n.y);}`;
// `floor` also takes the soft contact shadows kept in the map's alpha. `night`
// lets the glowing parts of a picture grow stronger after dark.
export function dress(material,{surf=false,floor=false,night=false,glow=lamps.glow}={}){
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{lampMap:lamps.map,lampBox:lamps.box,lampRows:lamps.rows,lampStorey:lamps.storey,lampPower:lamps.power,glowPower:glow});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vSpot;varying vec3 vFace;${surf?'attribute vec3 surf;varying vec3 vSurf;':''}`).replace('#include <project_vertex>',`#include <project_vertex>
vec4 spot=vec4(transformed,1.);vec3 face=objectNormal;
#ifdef USE_INSTANCING
 spot=instanceMatrix*spot;face=mat3(instanceMatrix)*face;
#endif
vSpot=(modelMatrix*spot).xyz;vFace=mat3(modelMatrix)*face;${surf?'vSurf=surf;':''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${head}${surf?'varying vec3 vSurf;':''}${surf||night?'uniform float glowPower;':''}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
vec3 nestN=normalize(vFace)*(gl_FrontFacing?1.:-1.);vec4 nestL=lampAt(nestN);
${floor?'float nestA=nestN.y>.5?nestL.a:1.;reflectedLight.indirectDiffuse*=nestA;reflectedLight.indirectSpecular*=nestA;reflectedLight.directDiffuse*=.45+.55*nestA;nestL.rgb*=.4+.6*nestA;':''}
vec3 nestC=material.diffuseColor;
#ifdef STANDARD
 // Gold and silver catch lamp light too; without it they go black at night.
 nestC+=diffuseColor.rgb*metalnessFactor*.55;reflectedLight.indirectDiffuse+=diffuseColor.rgb*metalnessFactor*.05;
#endif
reflectedLight.indirectDiffuse+=lampLight(nestN,nestL)*nestC;`);
  if(surf)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vSurf.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vSurf.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vSurf.z*glowPower;diffuseColor.rgb*=1.-vSurf.z*.55;');
  if(night)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=glowPower;')
 };
 material.customProgramCacheKey=()=>'nest'+(surf?1:0)+(floor?1:0)+(night?1:0);
 return material
}
// `low` is a weak phone or the CPU renderer: plain shading, no reflections.
export function paints(low){
 const make=(o={},glow)=>dress(low?new T.MeshLambertMaterial({vertexColors:true,...o}):new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:1,...o}),{surf:true,glow}),clear={transparent:true,opacity:low?.34:.3,depthWrite:false};
 return {solid:make(),glass:make(clear),off:make({},{value:.04}),held:make({emissive:0x2f8f6a,emissiveIntensity:.34}),bad:make({emissive:0xc8352b,emissiveIntensity:.55}),low}
}
// Time of day: sky top, sky bottom, sun, sun strength, sky light, ground light,
// ambient strength, sun place, lamp strength, glow, fog.
export const hours={
 sang:{name:'Buổi sáng',sky:0x8fd0f7,low:0xe6f5ff,sun:0xfff1d8,power:2.2,over:0xdff1ff,under:0xe7d8bd,fill:.95,at:[-8,13,9],lamp:.16,glow:.3},
 chieu:{name:'Chiều hoàng hôn',sky:0xf6a58a,low:0xffe3b8,sun:0xffb878,power:2.1,over:0xffdcc4,under:0xd8a98c,fill:.8,at:[-13,7.5,7],lamp:.62,glow:.85},
 toi:{name:'Buổi tối',sky:0x16264f,low:0x40558c,sun:0x9db8ff,power:.62,over:0x6f86c4,under:0x3a3f5e,fill:.42,at:[7,13,6],lamp:1.5,glow:1.5},
 mua:{name:'Ngày mưa',sky:0x8ea6b8,low:0xc8d6de,sun:0xe6eef4,power:.95,over:0xd6e4ee,under:0xb9b6ae,fill:1.15,at:[-5,14,6],lamp:.55,glow:.8}
};
// What shiny things reflect: a soft sky, a warm floor and two bright windows.
export function surroundings(renderer,hour){
 const h=hours[hour],scene=new T.Scene(),gen=new T.PMREMGenerator(renderer),night=hour==='toi'?.55:1;
 const ball=new T.SphereGeometry(20,24,16),p=ball.attributes.position,rgb=[],top=new T.Color(h.sky).multiplyScalar(night*1.15),mid=new T.Color(h.low).multiplyScalar(night*1.25),down=new T.Color(h.under).multiplyScalar(night*.8),c=new T.Color();
 for(let i=0;i<p.count;i++){const y=p.getY(i)/20;y>0?c.copy(mid).lerp(top,Math.min(1,y*1.3)):c.copy(mid).lerp(down,Math.min(1,-y*4));rgb.push(c.r,c.g,c.b)}
 ball.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 scene.add(new T.Mesh(ball,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,toneMapped:false})));
 const pane=(x,y,z,w,t,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,t),new T.MeshBasicMaterial({color:new T.Color(h.sun).multiplyScalar(k),side:T.DoubleSide,toneMapped:false}));m.position.set(x,y,z);m.lookAt(0,0,0);scene.add(m)};
 pane(-9,9,8,7,7,hour==='toi'?2:7);pane(10,7,-6,5,8,hour==='toi'?1:3);pane(2,14,0,8,5,hour==='toi'?1.2:2.4);
 const target=gen.fromScene(scene,.03);gen.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
 return target
}
