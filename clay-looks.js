import * as T from './three.module.min.js?v=479ec333a6a6';
import {breeze,moods,waves} from './island-air.js?v=479ec333a6a6';

// What the scenery of an island is made of. Each look draws its own detail in
// the fragment shader, on top of the painted vertex colours: courses of stone,
// roof tiles, leaves, polished gold, turned balusters, soft cloud. The renderer
// without WebGL ignores all of it and shows the plain colours.
//  land   earth, wood and everything small
//  cliff  raw rock, split into facets
//  stone  masonry and marble, `uv` in world units
//  tile   roof tiles, `uv` in world units
//  leaf   crowns and hedges, with a ragged outline
//  gold   polished metal
//  rail   a balustrade cut out of one flat ribbon
//  puff   cloud, thin at its edge
//  lamp   its own light, deeper in colour at the rim
//  fall   falling water, `uv` in world units
//  blade  grass, reeds and fallen leaves of island-meadow.js, bent by the wind
//  soil   the painted ground, a plain picture that only receives light
export const stuffs=['land','cliff','stone','tile','leaf','gold','rail','puff','lamp','fall','blade'];

const noise=`
float hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float puffs(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// Two pictures of the island's height, one from the sun and one from the sky,
// give soft shadows and the dark of every corner. castLight() draws them.
const light=`
#ifndef TAPS
#define TAPS 10
#endif
uniform float lit,film;uniform vec3 sunInk,shadeInk,airInk;uniform sampler2D sunMap,skyMap;uniform mat4 sunView,skyView;uniform vec2 sunSpan;
float heightOf(sampler2D map,vec2 at){return dot(texture2D(map,at),vec4(1./(256.*256.*256.),1./(256.*256.),1./256.,1.)*(255./256.));}
vec2 spot(int i,float turn){float r=sqrt((float(i)+.5)/float(TAPS)),a=float(i)*2.39996+turn;return r*vec2(cos(a),sin(a));}
float sunAt(vec3 p,vec3 n){
 // The islet in front lies half outside the picture.
 if(p.z>5.4)return 1.;
 vec3 q=(sunView*vec4(p+n*.035,1.)).xyz*.5+.5;
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;
 // Most points lie fully in the sun or in the shade: four looks around tell.
 float open=0.,turn=hash3(floor(p*140.))*6.283;vec2 far=vec2(cos(turn),sin(turn))*sunSpan.x;
 open=step(q.z-.0022,heightOf(sunMap,q.xy+far))+step(q.z-.0022,heightOf(sunMap,q.xy-far))+step(q.z-.0022,heightOf(sunMap,q.xy+far.yx*vec2(1.,-1.)))+step(q.z-.0022,heightOf(sunMap,q.xy+far.yx*vec2(-1.,1.)));
 if(open<.5||open>3.5)return open*.25;
 for(int i=0;i<TAPS;i++)open+=step(q.z-.0022,heightOf(sunMap,q.xy+spot(i,turn)*sunSpan.x));
 return open/float(TAPS+4);
}
float skyAt(vec3 p,vec3 n){
 if(p.z>5.4)return 1.;
 vec3 q=(skyView*vec4(p+n*.06,1.)).xyz*.5+.5;
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;
 float dark=0.,turn=hash3(floor(p*90.))*6.283;
 for(int i=0;i<TAPS;i++){vec2 o=spot(i,turn);float d=q.z-heightOf(skyMap,q.xy+o*sunSpan.y);dark+=smoothstep(.002,.05,d)*(1.-.45*length(o));}
 return 1.-dark/float(TAPS)*.85;
}`;
const detail={
 land:`float grit=puffs(vAt*26.)*.6+puffs(vAt*61.)*.4;diffuseColor.rgb*=.9+.2*grit;`,
 cliff:`
 vec3 q=vAt*vec3(2.9,3.3,2.9)+1.1*puffs(vAt*1.9);vec3 base=floor(q),own=vec3(0.);float near=9.,next=9.;
 for(int i=0;i<8;i++){float k=float(i);vec3 c=base+vec3(mod(k,2.),mod(floor(k*.5),2.),floor(k*.25))-step(fract(q),vec3(.5));vec3 h=vec3(hash3(c),hash3(c+7.),hash3(c+19.));
  vec3 o=c+h-q;float d=dot(o,o);if(d<near){next=near;near=d;own=h;}else next=min(next,d);}
 float split=smoothstep(.0,.16,next-near),layers=puffs(vec3(vAt.x*1.4,vAt.y*21.,vAt.z*1.4)),grain=puffs(vAt*34.);
 diffuseColor.rgb*=(.82+.3*own.x)*(.74+.26*split)*(.8+.3*layers)*(.92+.16*grain);
 normal=normalize(normal+(viewMatrix*vec4(own-.5,0.)).xyz*.8);bump=.012*split+.006*layers;`,
 stone:`
 vec2 wall=vMapUv*vec2(4.,9.);float course=floor(wall.y);wall.x+=.5*mod(course,2.);
 vec2 cell=floor(wall),in_=fract(wall);
 float own=hash3(vec3(cell,3.)),fine=1.-smoothstep(.25,.7,max(fwidth(wall.x),fwidth(wall.y)));
 vec2 edge=min(in_,1.-in_)*vec2(.25,.11);float joint=1.-smoothstep(.004,.013,min(edge.x,edge.y));
 float grain=puffs(vAt*vec3(17.,30.,17.));
 diffuseColor.rgb*=mix(1.,(.88+.2*own)*(1.-.34*joint),fine)*(.92+.15*grain);
 bump=(1.-joint)*.012*fine+grain*.006;`,
 tile:`
 vec2 roof=vMapUv*vec2(8.,10.5);float row=floor(roof.y),down=1.-(roof.y-row);
 float a=fract(roof.x+.5*mod(row,2.))-.5,b=fract(roof.x+.5*mod(row+1.,2.))-.5;
 float tip=.8*sqrt(max(0.,1.-3.4*a*a)),over=step(down,tip),x=mix(b,a,over);
 float own=hash3(vec3(floor(roof.x+.5*mod(row+1.-over,2.)),row+1.-over,7.)),fine=1.-smoothstep(.3,.8,max(fwidth(roof.x),fwidth(roof.y)));
 float shade=mix(smoothstep(-.02,.3,down-tip)*.55+.35,.72+.42*down/max(.3,tip),over);
 diffuseColor.rgb*=mix(1.,shade*(.86+.26*own),fine);bump=mix(0.,.028*over*down-.01*x*x*4.,fine);`,
 leaf:`
 vec3 q=vAt*vec3(16.,13.,16.)+1.8*puffs(vAt*3.);vec3 base=floor(q),way=vec3(0.);float near=9.,next=9.,own=0.;
 for(int i=0;i<8;i++){float k=float(i);vec3 c=base+vec3(mod(k,2.),mod(floor(k*.5),2.),floor(k*.25))-step(fract(q),vec3(.5));float h=hash3(c);
  vec3 o=c+vec3(h,fract(h*17.),fract(h*41.))-q;float d=dot(o,o);if(d<near){next=near;near=d;way=o;own=h;}else next=min(next,d);}
 float facing=abs(normal.z);
 if(facing<.1+.42*own&&lit>.5)discard;
 float vein=smoothstep(.0,.35,next-near);
 float rib=smoothstep(.0,.1,abs(way.x+way.y*.5));
 diffuseColor.rgb*=(.74+.36*own)*(.84+.18*vein)*(.92+.1*rib)*(1.-.35*clamp(way.y+.2,0.,.6));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.16,.8),smoothstep(.6,1.,own)*vein);
 vec3 lean=vec3(own,fract(own*13.),fract(own*37.))-.5;
 normal=normalize(normal+(viewMatrix*vec4(lean*.85-way*.25,0.)).xyz);`,
 blade:`diffuseColor.rgb*=.9+.2*puffs(vAt*9.);`,
 gold:`float grit=puffs(vAt*40.);bump=.002*grit;`,
 rail:`
 vec2 r=vMapUv*vec2(1./.105,1.);float x=(fract(r.x)-.5)*2.,h=r.y/.27;
 float belly=.26+.5*exp(-pow((h-.36)*5.,2.))+.3*exp(-pow((h-.98)*9.,2.))+.4*exp(-pow(h*11.,2.));
 if(abs(x)>belly&&fwidth(r.x)<.75)discard;
 float curve=clamp(x/belly,-1.,1.);diffuseColor.rgb*=.62+.5*sqrt(1.-curve*curve);
 normal=normalize(normal+vec3(curve*1.1,0.,0.));`,
 puff:`
 vec2 off=(-vViewPosition.xy-vHeart.xy)/(vHeart.w*.82);
 float wisp=puffs(vAt*3.1)*.5+puffs(vAt*7.3)*.32+puffs(vAt*17.)*.18,far=dot(off,off)+(.5-wisp)*.62;
 if(far>1.)discard;
 normal=normalize(vec3(off,sqrt(max(.02,1.-min(1.,dot(off,off))))));
 diffuseColor.a*=smoothstep(1.,.42,far);bump=.07*wisp;diffuseColor.rgb*=.95+.09*wisp;`
};
// Bends the normal along the slope of a height, in the space of the screen.
const relief=`
vec3 carved(vec3 n,float h){
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
 vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);
}`;
const shared=()=>({lit:{value:0},film:{value:0},sunMap:{value:null},skyMap:{value:null},sunView:{value:new T.Matrix4()},skyView:{value:new T.Matrix4()},sunSpan:{value:new T.Vector2()},
 sunInk:{value:new T.Vector3(1.12,1.12,1.12)},shadeInk:{value:new T.Vector3(.2,.22,.36)},airInk:{value:new T.Vector3(.42,.42,.56)}});
// The film curve of the live view pales bright colours, so it gets richer ones.
const rich='if(film>.5)outgoingLight=max(vec3(0.),mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,1.3))*1.1;\n #include <opaque_fragment>';
// Crowns lean with the wind and their leaves tremble. Grass bends from the root: `sway`
// tells how far a point follows.
const wind={
 leaf:`float gust=.6+.4*sin(breeze*.6+position.x*.5+position.z*.4);
 transformed+=vec3(.026*sin(breeze*1.35+position.x*.9+position.z*1.3)+.009*sin(breeze*4.3+position.y*9.+position.x*7.),.007*sin(breeze*3.7+position.x*11.+position.z*8.),.015*sin(breeze*1.1+position.z*1.7))*gust;`,
 blade:`float gust=.55+.45*sin(breeze*.9-position.x*.55+position.z*.35),lean=sway*(.62*sin(breeze*1.7-position.x*1.5+position.z*.8)+.25*sin(breeze*4.1+position.x*6.+position.z*5.))*gust;
 transformed+=vec3(lean,-abs(lean)*.25,lean*.35);`
};
const seat=(shader,round)=>{
 shader.vertexShader='varying vec3 vAt,vFace;varying vec4 vHeart;\n'+(wind[round]?'uniform float breeze;\n':'')+(round==='blade'?'attribute float sway;\n':'')+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vAt=(modelMatrix*vec4(position,1.)).xyz;'+(wind[round]||'')+'vFace=mat3(modelMatrix)*normal;'+
  (round==='puff'?'vHeart=vec4((modelViewMatrix*vec4(position-normal*uv.x,1.)).xyz,uv.x);':''))
};
const bright={
 lamp:' vec3 rim=normalize(vLean);outgoingLight=mix(outgoingLight*outgoingLight*.92,outgoingLight*1.06,smoothstep(.0,.8,rim.z));',
 fall:` float drop=puffs(vec3(vUv.x*15.,vUv.y*1.5-breeze*1.9,2.))*.55+puffs(vec3(vUv.x*37.,vUv.y*3.2-breeze*3.4,5.))*.45,foam=puffs(vec3(vUv.x*9.,vUv.y*5.-breeze*2.6,9.));
 outgoingLight=mix(outgoingLight*vec3(.62,.82,.94),vec3(1.02),smoothstep(.34,.66,drop+.18*(foam-.5)));`
};
function brightLook(name){
 const look=new T.MeshBasicMaterial({vertexColors:true});
 look.name=name;if(name==='fall')look.defines={USE_UV:''};
 look.onBeforeCompile=shader=>{
  if(name==='fall')shader.uniforms.breeze=breeze;
  shader.vertexShader='varying vec3 vLean;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLean=normalMatrix*normal;');
  shader.fragmentShader='varying vec3 vLean;\n'+(name==='fall'?'uniform float breeze;\n':'')+shader.fragmentShader.replace('void main() {',noise+'\nvoid main() {').replace('#include <opaque_fragment>',bright[name]+'\n #include <opaque_fragment>')
 };
 look.customProgramCacheKey=()=>'island-'+name;
 return look
}
export function stuffLook(name){
 if(bright[name])return brightLook(name);
 const mapped=['stone','tile','rail','puff'].includes(name),look=new T.MeshLambertMaterial({vertexColors:true,side:name==='rail'||name==='blade'?T.DoubleSide:T.FrontSide});
 look.name=name;look.userData.light=shared();
 if(name==='puff'){look.transparent=true;look.depthWrite=false}
 if(mapped)look.defines={USE_UV:''};
 look.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,look.userData.light);if(wind[name])shader.uniforms.breeze=breeze;seat(shader,name);
  const code=detail[name].replaceAll('vMapUv','vUv');
  shader.fragmentShader='varying vec3 vAt,vFace;varying vec4 vHeart;\n'+shader.fragmentShader
   .replace('void main() {',noise+light+relief+'\nvoid main() {\n float bump=0.;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+code+(name==='leaf'||name==='rail'||name==='blade'?'':'\n normal=carved(normal,bump);'))
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n if(lit>.5){\n  vec3 face=normalize(vFace);float open=sunAt(vAt,face),air=skyAt(vAt,face);\n'+
    '  reflectedLight.directDiffuse*=mix(shadeInk,sunInk,open);reflectedLight.indirectDiffuse*=mix(airInk,vec3(1.),air);\n }')
   .replace('#include <opaque_fragment>',name==='gold'?`
 vec3 mirror=reflect(vec3(0.,0.,-1.),normal);float line=(mirror.y-.3)*3.2,shine=pow(max(0.,dot(mirror,normalize(vec3(.42,.6,.66)))),18.);
 outgoingLight=outgoingLight*vec3(1.,.88,.62)*(.5+.62*exp(-line*line)+.2*smoothstep(.45,1.,mirror.y))+vec3(1.,.86,.5)*(.55*shine);
 `+rich:rich)
 };
 look.customProgramCacheKey=()=>'island-'+name;
 return look
}
// The ground is a picture without shading of its own.
// `pool`: the ground of the lagoon is shallow water, with moving light on its floor.
export function soilLook(map,pool=false){
 const look=new T.MeshBasicMaterial({map});
 look.name='soil';look.userData.light=shared();
 look.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,look.userData.light);if(pool)Object.assign(shader.uniforms,{breeze,waves:{value:waves()}});seat(shader);
  shader.fragmentShader='varying vec3 vAt,vFace;\n'+(pool?'uniform float breeze;uniform sampler2D waves;\n':'')+shader.fragmentShader.replace('void main() {',noise+light+'\nvoid main() {')
   .replace('#include <opaque_fragment>',`
 float blade=puffs(vec3(vAt.x*30.,1.,vAt.z*13.))*.6+puffs(vec3(vAt.x*71.,4.,vAt.z*29.))*.4;outgoingLight*=.9+.2*blade;`+(pool?`
 vec4 swell=texture2D(waves,vAt.xz*.13+vec2(.013,.02)*breeze),chop=texture2D(waves,vAt.zx*.4+vec2(-.03,.024)*breeze);
 vec2 slope=swell.rg+chop.rg-1.;float net=min(texture2D(waves,vAt.xz*.24+vec2(.014,.009)*breeze+slope*.05).b,texture2D(waves,vAt.zx*.2-vec2(.012,.016)*breeze).b+.2);
 outgoingLight=outgoingLight*(.88+.24*swell.a+.4*(slope.x+slope.y))+vec3(.75,1.,.95)*(net*.75+.5*pow(max(0.,.4+slope.x*1.1+slope.y*.9),6.));
 outgoingLight+=vec3(1.)*.55*smoothstep(.62,.74,chop.a)*smoothstep(.1,.35,slope.x);`:'')+`
 if(lit>.5){float open=sunAt(vAt,vec3(0.,1.,0.)),air=skyAt(vAt,vec3(0.,1.,0.));outgoingLight*=mix(shadeInk*1.7+.06,sunInk*vec3(.946,.929,.875),open)*mix(airInk*1.2+.04,vec3(1.),air);}
 `+rich)
 };
 look.customProgramCacheKey=()=>pool?'island-pool':'island-soil';
 return look
}

// The shadows that the pets throw on the ground of the island. Where a house already keeps
// the sun away there is nothing left to darken.
export function catcher(tint){
 const look=new T.ShadowMaterial({color:tint,opacity:.42});
 look.name='catch';look.userData.light=shared();
 look.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,look.userData.light);seat(shader);
  shader.vertexShader=shader.vertexShader.replace('mat3(modelMatrix)*normal','vec3(0.,1.,0.)');
  shader.fragmentShader='varying vec3 vAt,vFace;\n'+shader.fragmentShader.replace('void main() {',noise+light+'\nvoid main() {').replace('#include <tonemapping_fragment>','if(lit>.5)gl_FragColor.a*=sunAt(vAt,vec3(0.,1.,0.));\n #include <tonemapping_fragment>')
 };
 look.customProgramCacheKey=()=>'island-catch';
 return look
}

// Draw the two height pictures of an island and hand them to its materials.
// Once is enough: nothing that casts a shadow moves. `roots` may hold the
// buildings of the player as well. The soft blots under trees then go away.
// `mood`: the island of island-air.js whose hour of the day it is.
const usual=[5.2,7.2,3.6];
// Small screens measure the light at fewer points.
export const taps=size=>({TAPS:size<2048?6:10});
export function castLight(renderer,roots,rx,rz,size=2048,film=0,mood){
 const {sun,ink,shade,air}=moods[mood]||{sun:usual};
 const looks=[];
 for(const root of roots)root.traverse(m=>{if(m.isMesh&&m.material.userData?.light)looks.push(m.material)});
 if(renderer.cpu||!looks.length)return null;
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,blending:T.NoBlending}),scene=new T.Scene(),homes=[],hidden=[];
 for(const root of roots)if(root){
  homes.push([root,root.parent]);scene.add(root);
  // Light, cloud, painted ground and moving parts leave no shadow.
  root.traverse(m=>{if(m.isMesh&&m.visible&&(['shade','glow','puff','lamp','fall','soil','catch',''].includes(m.material.name)||m.userData.still===false)){m.visible=false;hidden.push(m)}})
 }
 scene.overrideMaterial=depth;
 const before=[renderer.getRenderTarget(),renderer.getClearColor(new T.Color()),renderer.getClearAlpha(),renderer.autoClear,renderer.clippingPlanes];
 renderer.clippingPlanes=[];renderer.autoClear=true;renderer.setClearColor(0xffffff,1);
 const targets=[];
 const shoot=(from,wide,tall)=>{
  const target=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});
  const cam=new T.OrthographicCamera(-wide,wide,tall,-tall,.1,24);
  cam.position.copy(from).multiplyScalar(12);cam.up.set(0,0,-1);cam.lookAt(0,0,0);cam.updateMatrixWorld();
  renderer.setRenderTarget(target);renderer.render(scene,cam);targets.push(target);
  return new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 };
 const wide=rx*1.32,views=[shoot(new T.Vector3(...sun).normalize(),wide+1.4,rz*1.35+1.2),shoot(new T.Vector3(0,1,0),wide,rz*1.45)];
 renderer.setRenderTarget(before[0]);renderer.setClearColor(before[1],before[2]);renderer.autoClear=before[3];renderer.clippingPlanes=before[4];
 for(const [root,parent] of homes)parent?.add(root);
 for(const m of hidden)m.visible=!m.userData.blot;
 scene.overrideMaterial=null;depth.dispose();if(renderer.isUnity)renderer.renderLists.dispose();
 for(const look of looks){
  const u=look.userData.light;look.defines={...look.defines,...taps(size)};
  u.lit.value=1;u.film.value=film;u.sunMap.value=targets[0].texture;u.skyMap.value=targets[1].texture;u.sunView.value.copy(views[0]);u.skyView.value.copy(views[1]);
  if(ink){u.sunInk.value.set(...ink);u.shadeInk.value.set(...shade);u.airInk.value.set(...air)}
  u.sunSpan.value.set(.022/(wide+1.4)*2.2,.36/wide*.5)
 }
 return {dispose(){for(const t of targets)t.dispose()}}
}
