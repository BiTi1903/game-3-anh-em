import * as T from './three.module.min.js?v=a2fccc68a4e3';
import {seaWords,seaCorner} from './reef-light.js?v=a2fccc68a4e3';

// The skin of a fish close up: rows of scales that overlap and catch the light, fins that
// let the water behind them through, nets of sunlight on the back. Every fish shares one
// program. `part` in the shape says what a dot belongs to: 0 trunk, 1 fin, 2 eye or jewel.
export function tagParts(root){
 const list=[];
 root.traverse(m=>{
  if(!m.isMesh)return;
  const own=m.geometry.attributes.part,n=m.geometry.attributes.position.count,kind=m.isSkinnedMesh?0:m.userData.thin?1:2;
  for(let i=0;i<n;i++)list.push(own?own.getX(i):kind)
 });
 return new T.Float32BufferAttribute(list,1)
}
const corner=`${seaCorner}
attribute float part;uniform float clock,silk;varying vec4 vRest;varying vec3 vPlace;
`;
const words=`${seaWords}
uniform vec2 girth;uniform float gloss,mail;varying vec4 vRest;varying vec3 vPlace;
float dice(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*4375.85);}
// A scale starts near the head and lies over the next row. xy: where on it, z: which one, w: how much it shows.
vec4 scaleAt(){
 float a=atan(vRest.z/girth.y,vRest.y/girth.x),many=floor(18.+28.*girth.x);vec2 p=vec2(-vRest.x*23.+8.,a/6.2832*many);
 float row=floor(p.x)-1.,s=.5*mod(row,2.);vec2 c=vec2(row,floor(p.y-s+.5)+s),d=p-c;
 if(length(d)>1.16){row+=1.;s=.5*mod(row,2.);c=vec2(row,floor(p.y-s+.5)+s);d=p-c;}
 float fine=length(vec2(length(dFdx(vRest.xyz)),length(dFdy(vRest.xyz))))*23.;
 return vec4(d/1.16,dice(vec2(c.x,mod(c.y,many))),smoothstep(.75,.25,fine));
}
`;
export function fishSkin(material,sea,{grade=1,rare=false,form=0,tall=.3,wide=.25,silk=0,sleek=false},bones){
 material.onBeforeCompile=shader=>{
  bones(shader);
  for(const k of ['clock','tall','night','bright','frame','top','middle','low','sun','lamp','net'])shader.uniforms[k]=sea[k];
  Object.assign(shader.uniforms,{girth:{value:new T.Vector2(tall,wide)},silk:{value:silk},mail:{value:sleek?0:1},gloss:{value:Math.min(1.15,[0,.34,.56,.8,1][grade]+(rare?.15:0)+.03*form)}});
  shader.vertexShader=corner+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vRest=vec4(position,part);
   float veil=silk*(smoothstep(.55,1.6,-position.x)+.5*smoothstep(.42,1.1,abs(position.y)));
   transformed.z+=veil*.11*sin(clock*1.3+position.x*3.4+position.y*2.4);
   transformed.y+=veil*.04*sin(clock+position.x*4.2);
   float hem=(1.-silk)*step(.5,part)*step(part,1.5)*smoothstep(.22,.7,length(position.xy));
   transformed.z+=hem*.028*sin(clock*3.1+position.x*9.+position.y*7.);`)
   .replace('#include <project_vertex>',`#include <project_vertex>
   vPlace=(modelMatrix*vec4(transformed,1.)).xyz;vSea=openSea(gl_Position.xy/gl_Position.w);`);
  shader.fragmentShader=words+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float trunk=step(vRest.w,.5),fin=step(.5,vRest.w)*step(vRest.w,1.5);vec4 scale=scaleAt();
   float edge=length(scale.xy),shows=mail*trunk*scale.w*smoothstep(.5,.36,vRest.x);
   diffuseColor.rgb*=1.+shows*(.3*smoothstep(.45,.9,edge)-.3*smoothstep(.5,0.,edge)+.16*(scale.z-.5));
   // Rays spread from the root of the tail and from the middle of the back.
   vec2 root=vRest.x<-.5?vec2(vRest.x+.42,vRest.y):vec2(vRest.x-.12,vRest.y);float ray=.5+.5*sin(atan(root.y,root.x)*58.);
   diffuseColor.rgb*=1.+fin*(.34*ray*ray-.14);
   // A fuller colour than the paint, which the bright water would wash out.
   float grey=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=max(vec3(0.),mix(vec3(grey),diffuseColor.rgb,1.32))*.86;`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(normal+shows*edge*.34*vec3(-scale.x,scale.y*sign(-vRest.z*vRest.y+.0001)*.6,0.)+fin*vec3(.16*(ray-.5),0.,0.));`)
   .replace('#include <opaque_fragment>',`
   float facing=saturate(dot(normal,geometryViewDir)),rim=1.-facing;vec3 ink=diffuseColor.rgb;
   outgoingLight+=rim*rim*(ink*.4+top*.1);
   // Mother of pearl: the colour turns with the angle and from scale to scale.
   vec3 pearl=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+facing*1.1+vRest.x*.7+.22*scale.z+clock*.03));
   outgoingLight+=trunk*gloss*mix(ink*2.2,vec3(.6),.35)*pearl*(.04+.34*rim+.26*shows*smoothstep(.35,.95,edge))*(.4+.6*normal.y+.2);
   float wink=pow(max(0.,sin(clock*(.7+scale.z)+scale.z*97.)),14.)*step(.72,scale.z)*smoothstep(.85,.1,edge);
   outgoingLight+=shows*wink*gloss*gloss*(pearl*.5+.6)*.9;
   // Light shines through a fin, and so does the sea.
   vec3 behind=vSea;float thin=fin*(.2+.22*(1.-ray)+.12*rim);
   outgoingLight=mix(outgoingLight,behind*.3+ink*(.5+.6*sun)*(.75+.35*top),thin)+fin*gloss*pearl*(ink+.12)*.16;
   outgoingLight+=mix(ink,vec3(1.),.22)*sun*ripple(vec2(vPlace.x+vPlace.y*.3,vPlace.z+vPlace.y*.45)*1.5)*smoothstep(.05,.8,normal.y)*(.55-.25*night)*(1.-.5*fin);
   outgoingLight=calm(mix(outgoingLight,behind,.2*smoothstep(.4,-1.9,vPlace.z)));
   #include <opaque_fragment>`)
 };
 material.customProgramCacheKey=()=>'scales';
 return material
}
