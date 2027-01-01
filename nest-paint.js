import * as T from './three.module.min.js?v=0d1ad2426ba9';
import {shine} from './unity-view.js?v=0d1ad2426ba9';
// Materials and light of Tổ Ấm. Furniture shares one solid and one glass
// material: roughness, metal and glow come from the vertices. Lamps are painted
// into a small map of the house, seen from above, so that a room full of lamps
// costs no more than an empty one and light stops at the walls.
export const lamps={tick:{value:0},map:{value:null},box:{value:new T.Vector4(-13,-11,1/26,1/22)},rows:{value:1},storey:{value:2.8},power:{value:0},glow:{value:.35},
 // How much of the light of the sky a shadow takes away, so that a tree, a car and a
 // chair stand on the ground and do not float over it. Less within closed rooms.
 deep:{value:.3},
 // Where the light of the day falls within the rooms (dayPicture in nest-build.js), and
 // how much of it a corner far from every window goes without.
 day:{value:null},room:{value:.24},
 // x: how hard the sun burns on white. y: how grey the sky is, which gets a little of its
 // contrast and colour back. nest-sky.js sets both.
 mood:{value:new T.Vector2(1,0)}};
// Weather on the ground: where a roof keeps it off, how much snow lies, how wet it
// is and how far leaves have turned. nest-sky.js sets them.
export const outside={map:{value:null},cover:{value:0},wet:{value:0},fallen:{value:0},wind:{value:1}};
const blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);blank.needsUpdate=true;lamps.map.value=blank;outside.map.value=blank;lamps.day.value=blank;
// The film look of the other games with deeper shades and fuller colours, so that a bright
// day is not milky. Three leaves this one function open for a look of one's own.
const plainTone='vec3 CustomToneMapping( vec3 color ) { return color; }';
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(plainTone,`vec3 CustomToneMapping( vec3 color ) {
 vec3 c=ACESFilmicToneMapping(color);c=mix(c,c*c*(3.-2.*c),.22);
 return saturate(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.1));
}`);
const spotLamp=`varying vec3 vSpot;
uniform sampler2D lampMap;uniform vec4 lampBox;uniform float lampRows,lampStorey,lampPower;
uniform float shadeDeep;uniform vec2 lampMood;
vec4 lampAt(vec3 n){
 float f=clamp(floor((vSpot.y+.06)/lampStorey),0.,lampRows-1.);
 vec2 q=clamp((vSpot.xz+n.xz*.24-lampBox.xy)*lampBox.zw,.012,.988);
 return texture2D(lampMap,vec2(q.x,(f+q.y)/lampRows));
}
`,head=`varying vec3 vFace;
${spotLamp}uniform sampler2D dayMap;uniform float roomDim;
float dayAt(vec3 n){
 float f=clamp(floor((vSpot.y+.06)/lampStorey),0.,lampRows-1.);
 vec2 q=clamp((vSpot.xz+n.xz*.24-lampBox.xy)*lampBox.zw,.012,.988);
 return texture2D(dayMap,vec2(q.x,(f+q.y)/lampRows)).a;
}
// The map knows no height above the topmost storey: there the light of the garden fades
// out, and towers and domes get the same soft floodlight from below all around, unless the
// home has its lamps off (the red of the day map, see nest-dusk.js). Right
// beside a lamp the light stops short of white.
vec3 lampLight(vec3 n,vec4 c){
 float up=vSpot.y-lampRows*lampStorey-.4;vec3 l=c.rgb*c.rgb*lampPower*(.86+.14*n.y)*mix(1.,.1,smoothstep(0.,3.4,up));
 l/=1.+.55*max(0.,max(l.r,max(l.g,l.b))-.7);
 // Outer walls and towers from the second storey up, which no lamp on the lawn reaches.
 vec4 dusk=texture2D(dayMap,clamp((vSpot.xz-lampBox.xy)*lampBox.zw,.012,.988)/vec2(1.,lampRows));
 l+=vec3(.50,.39,.25)*min(lampPower,1.)*dusk.r*step(1.5,lampRows)*smoothstep(.94,1.,dayAt(n))*smoothstep(1.2,3.6,vSpot.y)*(1.-smoothstep(.0,.6,up))*(.72-.42*n.y);
 return l+vec3(.68,.52,.31)*min(lampPower,1.)*step(1.5,lampRows)*dusk.r*smoothstep(.2,1.6,up)*(1.-.55*smoothstep(3.,11.,up))*(.62-.38*n.y);
}`;
const wetShine='roughnessFactor=mix(mix(roughnessFactor,.3,airDamp*.6),.9,airSnow);';
const sky=`uniform sampler2D roofMap;uniform float airCover,airWet,airFallen;
float airHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float airNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(airHash(i),airHash(i+vec2(1.,0.)),f.x),mix(airHash(i+vec2(0.,1.)),airHash(i+1.),f.x),f.y);}
float airOpen(){
 float f=clamp(floor((vSpot.y+.06)/lampStorey),0.,lampRows-1.);
 vec2 q=(vSpot.xz-lampBox.xy)*lampBox.zw;
 return q.x<0.||q.y<0.||q.x>1.||q.y>1.?1.:1.-step(.5,texture2D(roofMap,vec2(q.x,(f+q.y)/lampRows)).r);
}`;
// Cut stones flash: what a facet mirrors falls into small cells of the world
// around it, and a few of those burn. Turn the view and other facets catch fire.
const fireOf=`if(vSurf.x<.045){
 vec3 fireR=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix)*6.5+vSpot*.9+gemTick*.12,fireI=floor(fireR),fireF=abs(fract(fireR)-.5);
 float fireH=fract(sin(dot(fireI,vec3(12.9898,78.233,37.719)))*43758.5453),fireS=step(.84,fireH)*smoothstep(.5,.16,max(fireF.x,max(fireF.y,fireF.z)));
 totalEmissiveRadiance+=mix(vec3(1.),.5+.5*cos(6.2832*(fireH*9.+vec3(0.,.33,.67))),.4)*fireS*.95;
}`;
// Cut stones and ice have a depth: what the eye sees through the front falls on facets
// further in, some light and some dark, and after dark the heart of the stone shines.
const depthOf=`if(vSurf.y<.13&&vSurf.x<.07){
 vec3 deepV=normalize(vViewPosition),deepR=inverseTransformDirection(refract(-deepV,normal,.62),viewMatrix),deepP=deepR*2.7+vSpot*1.7;
 vec3 deepA=abs(fract(deepP)-.5),deepB=abs(fract(deepP.yzx*1.31+.37)-.5);
 float deepF=smoothstep(.14,.46,max(deepA.x+deepB.y,deepA.z+deepB.x)*.62),deepN=saturate(dot(normal,deepV));
 diffuseColor.rgb*=.80+.46*deepF;totalEmissiveRadiance+=diffuseColor.rgb*(.07+.30*glowPower*deepN*deepN)*deepF;
}`;
// Mother of pearl and moonstone turn through rose, gold and sea green towards their edge.
const pearlOf=`if(vSurf.y>.17&&vSurf.y<.42&&vSurf.x<.3){
 float filmV=1.-abs(dot(normal,normalize(vViewPosition)));
 vec3 filmC=.5+.5*cos(6.2832*(filmV*1.15+.16*normalize(vFace).y+vec3(.02,.36,.68)));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+filmC*.55*(.35+.65*max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))),.10+.42*filmV);
}
// Silk, petals and pearls let a little light through, so they keep their colour after dark.
if(vSurf.y>.1&&vSurf.y<.42&&vSurf.x>.15)totalEmissiveRadiance+=diffuseColor.rgb*(.13+.10*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.))*smoothstep(.35,1.4,glowPower);`;
// What gold mirrors after dark is the glow of a home: a warm band of light at the height of
// the lamps, soft light from above and very little from below. The black sky alone would
// turn every golden thing brown.
const goldOf=`if(vSurf.y>.6){
 float goldK=smoothstep(.35,1.4,glowPower);
 if(goldK>.001){vec3 goldR=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float goldB=goldR.y-.26-.10*sin(atan(goldR.x,goldR.z+.0001)*3.);
 reflectedLight.indirectSpecular+=diffuseColor.rgb*vec3(1.,.90,.74)*goldK*(.17+.20*smoothstep(-.35,.8,goldR.y)+.85*exp(-goldB*goldB*26.));}
}`;
// Snow melts on water: whatever is level and as blue as a pond, and all that a
// model has drawn with the look 'wet', for water of another colour.
const openWater='airSnow*=1.-max(step(1.5,vSurf.x),smoothstep(.1,.26,min(diffuseColor.g,diffuseColor.b)-diffuseColor.r)*smoothstep(.93,.97,airUp));';
// What tells one stuff from another close by: the grain of wood runs along a board, and
// cloth is a little brighter where the eye only brushes it. Both fade out far away.
// Water outdoors is never quite still: slow rings of light wander over whatever lies level
// and is drawn as water, a pond, a fountain or the pools of the terraces.
const ripple=`if(vSpot.y<.42&&normalize(vFace).y>.96&&(vSurf.x>1.5||diffuseColor.a<.95&&min(diffuseColor.g,diffuseColor.b)-diffuseColor.r>.2)){
 vec2 wavP=vSpot.xz*2.3;float wavT=gemTick*airWind,wavA=sin(wavP.x*1.9+wavT*.9+1.7*sin(wavP.y*.8+wavT*.37))+sin(wavP.y*2.3-wavT*.8+1.5*sin(wavP.x*.9-wavT*.31)),wavB=sin(wavP.x*3.7+wavP.y*2.9+wavT*1.6);
 float wavL=smoothstep(1.15,1.9,wavA+.35*wavB);diffuseColor.rgb=diffuseColor.rgb*(1.+.07*wavA)+vec3(.62,.72,.72)*wavL*.42;diffuseColor.a=min(1.,diffuseColor.a+.2*wavL);
}`;
const stuff=`if(abs(vSurf.x-.58)<.02&&vSurf.z<.01){
 vec3 grainN=abs(normalize(vFace));vec2 grainP=grainN.y>.6?vGrain.xz:grainN.x>grainN.z?vGrain.yz:vGrain.yx;
 float grainFar=smoothstep(.05,.012,fwidth(grainP.y));
 float grainW=stuffNoise(vec2(grainP.x*1.6,grainP.y*21.))*.6+stuffNoise(vec2(grainP.x*3.5+7.,grainP.y*64.))*.4;
 diffuseColor.rgb*=1.+(grainW-.56)*.3*grainFar;
}else if(vSurf.x>.98&&vSurf.x<1.02){
 float sheen=1.-abs(dot(normalize(vFace),normalize(cameraPosition-vSpot)));
 diffuseColor.rgb*=.95+.24*sheen*sheen*sheen;
}`;
// Pure white leaves no room for light and shade: it is held a little below.
const calmWhite='diffuseColor.rgb*=1.-(.17+.10*lampMood.x)*smoothstep(.55,1.,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));';
// Glass seen at a slant mirrors more and lets less through.
const slant='float paneS=1.-abs(dot(normalize(vFace),normalize(cameraPosition-vSpot)));diffuseColor.a=min(.95,diffuseColor.a+.50*paneS*paneS*paneS);';
// The map holds the light within the rooms: a roof over them keeps it in, or the lamps
// of the storey below would paint their walls on the tiles.
const roofLit='nestL.rgb*=airOpen()*(1.-.75*smoothstep(.2,.6,abs(nestN.y)));';
// Furniture and walls darken towards the floor where the map keeps a soft shadow, so
// that a white cupboard stands on its floor and a wall meets it in a corner.
const grounded=`float nestH=vSpot.y+.06-clamp(floor((vSpot.y+.06)/lampStorey),0.,lampRows-1.)*lampStorey,nestA=mix(1.,mix(nestL.a,1.,smoothstep(.06,.62,nestH)),.72);
reflectedLight.indirectDiffuse*=nestA;reflectedLight.indirectSpecular*=nestA;reflectedLight.directDiffuse*=.5+.5*nestA;nestL.rgb*=.4+.6*nestA;`;
// Bright by the window, dimmer in the depth of a room.
const indoors=`float nestD=1.-roomDim*(1.-dayAt(nestN));
reflectedLight.indirectDiffuse*=nestD;reflectedLight.indirectSpecular*=nestD;reflectedLight.directDiffuse*=nestD;`;
const swaying=how=>`vec3 airAt=transformed;
#ifdef USE_INSTANCING
 airAt=(instanceMatrix*vec4(transformed,1.)).xyz;
#endif
#ifdef USE_BATCHING
 airAt=(batchingMatrix*vec4(transformed,1.)).xyz;
#endif
float airBend=${how==='grass'?'max(0.,position.y+.02)*.42':'.024*max(0.,airAt.y-.5)'}*airWind;
transformed.xz+=airBend*vec2(sin(gemTick*1.5+airAt.x*.7+airAt.z*.45)+.35*sin(gemTick*3.7+airAt.x*2.6),.7*sin(gemTick*1.2+airAt.z*.8+airAt.x*.3));
`;
// `air` lets snow, rain and autumn reach a material: 'roof' and 'rim' are always
// outdoors, a 'path' is swept clear of most snow, 'leaf', 'ground' and 'rim' also turn red and gold. `floor` takes the
// soft contact shadows kept in the map's alpha. `night` lets the glowing parts
// of a picture grow stronger after dark. `sway`: 'grass' bends from its foot in the wind,
// 'crown' only moves high above the ground.
const on={value:1};
export function dress(material,{surf=false,floor=false,night=false,glow=lamps.glow,air='',pane=false,sway='',lit=on}={}){
 const fine=surf&&!!material.isMeshStandardMaterial&&!material.transparent;
 material.onBeforeCompile=s=>{
  if(air)Object.assign(s.uniforms,{roofMap:outside.map,airCover:outside.cover,airWet:outside.wet,airFallen:outside.fallen});
  Object.assign(s.uniforms,{gemTick:lamps.tick,lampMap:lamps.map,lampBox:lamps.box,lampRows:lamps.rows,lampStorey:lamps.storey,lampPower:lamps.power,shadeDeep:lamps.deep,glowPower:glow,houseLit:lit,lampMood:lamps.mood,dayMap:lamps.day,roomDim:lamps.room});if(sway||surf)s.uniforms.airWind=outside.wind;
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vSpot;varying vec3 vFace;${surf?'attribute vec3 surf;varying vec3 vSurf;':''}${fine?'varying vec3 vGrain;':''}${sway?'uniform float gemTick,airWind;':''}`).replace('#include <project_vertex>',`${sway?swaying(sway):''}#include <project_vertex>
vec4 spot=vec4(transformed,1.);vec3 face=objectNormal;
#ifdef USE_INSTANCING
 spot=instanceMatrix*spot;face=mat3(instanceMatrix)*face;
#endif
#ifdef USE_BATCHING
 spot=batchingMatrix*spot;face=mat3(batchingMatrix)*face;
#endif
vSpot=(modelMatrix*spot).xyz;vFace=mat3(modelMatrix)*face;${surf?'vSurf=surf;':''}${fine?'vGrain=position;':''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${head}${air?sky:''}${surf?'varying vec3 vSurf;':''}${fine?`varying vec3 vGrain;
float stuffHash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float stuffNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(stuffHash(i),stuffHash(i+vec2(1.,0.)),f.x),mix(stuffHash(i+vec2(0.,1.)),stuffHash(i+1.),f.x),f.y);}
`:''}${surf||night?'uniform float glowPower;uniform float houseLit;uniform float gemTick;':''}${surf?'uniform float airWind;':''}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
vec3 nestN=normalize(vFace)*(gl_FrontFacing?1.:-1.);vec4 nestL=lampAt(nestN);${air==='rim'?'nestL.rgb*=smoothstep(-.7,-.1,vSpot.y);':''}${air==='roof'?roofLit:''}
${floor?'float nestA=nestN.y>.5?nestL.a:1.;reflectedLight.indirectDiffuse*=nestA;reflectedLight.indirectSpecular*=nestA;reflectedLight.directDiffuse*=.45+.55*nestA;nestL.rgb*=.4+.6*nestA;':air==='roof'||air==='rim'?'':grounded}${air==='roof'||air==='rim'?'':indoors}
vec3 nestC=material.diffuseColor;
#ifdef STANDARD
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS==1&&NUM_DIR_LIGHTS==1
 // What the sun still gives here was worked out above. Only a side that faces it counts.
 float nestS=mix(1.,directLight.color.g/max(directionalLights[0].color.g,.0001),shadeDeep*smoothstep(.05,.4,dot(normal,directLight.direction)));
 reflectedLight.indirectDiffuse*=nestS;reflectedLight.indirectSpecular*=nestS;
#endif
 // Gold and silver catch lamp light too; without it they go black at night.
 nestC+=diffuseColor.rgb*metalnessFactor*.55;reflectedLight.indirectDiffuse+=diffuseColor.rgb*metalnessFactor*.05;
#endif
reflectedLight.indirectDiffuse+=lampLight(nestN,nestL)*nestC;${fine?`
// Dark pieces keep a thin light along their edges, so that a dark room does not swallow them.
reflectedLight.indirectDiffuse+=vec3(.34,.38,.52)*(1.-smoothstep(.04,.3,dot(diffuseColor.rgb,vec3(.3,.5,.2))))*pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.5)*(1.-.6*dayAt(nestN));
${goldOf}`:''}${air==='roof'?'\n// Moonlight, so that the tiles keep their colour at night, and a thin line of it where the\n// roof turns away from the eye, so that a dark roof does not melt into a dark sky.\nreflectedLight.indirectDiffuse+=lampPower*(vec3(.055,.06,.09)*max(0.,nestN.y)*nestC+vec3(.10,.115,.17)*pow(1.-saturate(abs(dot(nestN,normalize(cameraPosition-vSpot)))),3.));':''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`if(lampMood.y>.01){
 float moodL=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722))+.0001,moodK=clamp(pow(moodL/.3,.15*lampMood.y),.76,1.12);
 gl_FragColor.rgb=max(vec3(0.),mix(vec3(moodL),gl_FragColor.rgb,1.+.06*lampMood.y))*moodK;
}
#include <tonemapping_fragment>`);
  // Snow lies in patches first and rain darkens what looks up.
  if(air)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float airSnow=0.,airDamp=0.;
if(airCover+airWet+airFallen>.002){
 float airUp=${air==='rim'?'step(-.42,vSpot.y)':'normalize(vFace).y*(gl_FrontFacing?1.:-1.)'},airFree=${air==='roof'||air==='rim'?'1.':'airOpen()'},airN=airNoise(vSpot.xz*.42${air==='roof'?'':'+vSpot.y'})*.62+airNoise(vSpot.xz*1.9${air==='roof'?'':'+vSpot.y*2.3'})*.38;
${air==='item'||air==='roof'?' airN=.2+airN*.35;':` float airGreen=clamp((diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*7.,0.,1.)*airFree*airFallen;
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.62,.13,.02),vec3(.95,.50,.05),airNoise(vSpot.xz*.9+vSpot.y))*(.3+diffuseColor.g*1.5),airGreen*${air==='leaf'?'.9':'.5'});`}
 airSnow=airFree*smoothstep(${air==='item'?'.5,.95':'.2,.7'},airUp)*smoothstep(airN*.8,airN*.8+.35,airCover*1.15);${air==='item'&&surf?openWater:''}${air==='path'?'airSnow*=.3;':''}airDamp=airFree*airWet*smoothstep(.3,.8,airUp)*(1.-airSnow);
 // Snow has blue hollows and pale crests. One white all over would burn out under a bright sky.
 vec3 airWhite=mix(vec3(.33,.46,.70),vec3(.63,.73,.88),smoothstep(.22,.72,airNoise(vSpot.xz*.26+5.)*.66+airNoise(vSpot.xz*1.1+3.)*.34));
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.3*airDamp),airWhite,airSnow);
}`);
  if(air!=='roof'&&air!=='rim')s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+calmWhite+(fine?stuff:'')+(pane?slant:'')+(surf&&!night?ripple:''));
  // A lawn is never one green: broad patches lean to yellow or blue, and rain leaves puddles.
  if(air==='ground')s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float lawnA=airNoise(vSpot.xz*.21+7.)*.62+airNoise(vSpot.xz*.83+2.)*.38,lawnB=airNoise(vSpot.xz*.34+19.),lawnG=clamp((diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*7.,0.,1.);
diffuseColor.rgb*=mix(vec3(1.-.13*(1.-lawnA)+.06*lawnA),mix(vec3(.60,.79,.57),vec3(1.10,1.04,.80),smoothstep(.2,.78,lawnA))*(.93+.14*lawnB),lawnG);
float airPool=airWet*airOpen()*(1.-smoothstep(.0,.5,airCover))*smoothstep(.6,.72,airNoise(vSpot.xz*.46+31.)*.7+airNoise(vSpot.xz*1.7)*.3);diffuseColor.rgb*=1.-.38*airPool;`);
  if(surf)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vSurf.x;'+(air?wetShine:'')).replace('#include <metalnessmap_fragment>','float metalnessFactor=vSurf.y;'+(air?'metalnessFactor*=1.-airSnow;':'')).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vSurf.z*glowPower*mix(1.,houseLit,step(.9,vSurf.z));diffuseColor.rgb*=1.-vSurf.z*.55;'+(material.isMeshStandardMaterial?(fine?pearlOf+depthOf:'')+fireOf:''));
  else if(air)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+wetShine+(air==='ground'?'roughnessFactor=mix(roughnessFactor,.07,airPool);':''));
  if(night)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=glowPower;')
 };
 material.customProgramCacheKey=()=>'nest'+(surf?1:0)+(floor?1:0)+(night?1:0)+(fine?1:0)+(pane?1:0)+air+sway;
 return material
}
// `low` is a weak phone or the CPU renderer: plain shading, no reflections.
export function paints(low){
 const make=(o={},glow,air='item',pane=false,lit)=>dress(low?new T.MeshLambertMaterial({vertexColors:true,...o}):new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:1,...o}),{surf:true,glow,air,pane,lit,sway:air==='leaf'?'crown':''}),clear={transparent:true,opacity:low?.40:.36,depthWrite:false};
 const solid=()=>make(),leaf=()=>make({},undefined,'leaf'),off=()=>make({},{value:.04});
 // The same three once more for nest-batch.js: a material that is drawn in two ways
 // within one picture would look for its program again at every change.
 return {solid:solid(),leaf:leaf(),glass:make(clear,undefined,'',true),off:off(),solidMany:solid(),leafMany:leaf(),offMany:off(),glassMany:make(clear,undefined,'',true),held:make({emissive:0x2f8f6a,emissiveIntensity:.34}),bad:make({emissive:0xc8352b,emissiveIntensity:.55}),low,
  // For what is built into a home whose lamps are off: windows, towers, gate and path.
  // Only what shines as brightly as a lamp goes dark, a crystal keeps its shimmer.
  dimSolid:make({},undefined,'item',false,{value:0}),dimLeaf:make({},undefined,'leaf',false,{value:0})}
}
// The player, the friends and the pets come from other parts of the game, with
// materials that know neither the lamps nor the light all around a home. person()
// teaches them both, spot by spot, so a face turned to a lamp is warm and the
// back of the head is not. `around` is the light of the sky from above, from the
// side and from the ground; `past` how far a shadow must come from to count.
export const around={top:{value:new T.Color()},side:{value:new T.Color()},ground:{value:new T.Color()},past:{value:0}};
const skin=new T.Color();
// What the furniture gets from its reflections, for skin and cloth. A little of
// it stays in the darkest night, or nobody would find the player.
export function surround(n,low){
 const night=1-.45*n.night,much=(low?.16:.52)*(1-.3*n.night),least=.09+.02*n.night;
 for(const [key,hex,k] of [['top',n.sky,1.15],['side',n.low,1.25],['ground',n.under,.8]]){
  const c=around[key].value.setHex(hex).multiplyScalar(k*night*much),grey=(c.r+c.g+c.b)/3;
  // Closer to white than the sky itself, so that skin stays skin.
  c.lerp(skin.setRGB(grey,grey,grey),.2);const lack=Math.max(0,least-(c.r+c.g+c.b)/3);c.r+=lack*.72;c.g+=lack*.88;c.b+=lack*1.55
 }
}
const known=new WeakSet();
export function person(root){
 root.traverse(o=>{
  if(o.isMesh)o.receiveShadow=true;
  for(const m of [o.material].flat())if((m?.isMeshPhongMaterial||m?.isMeshLambertMaterial||m?.isMeshStandardMaterial)&&!known.has(m)){
   known.add(m);const first=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.onBeforeCompile=(s,renderer)=>{
    first.call(m,s,renderer);
    Object.assign(s.uniforms,{lampMap:lamps.map,lampBox:lamps.box,lampRows:lamps.rows,lampStorey:lamps.storey,lampPower:lamps.power,aroundTop:around.top,aroundSide:around.side,aroundGround:around.ground,shadePast:around.past});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSpot;uniform float shadePast;').replace('#include <project_vertex>','#include <project_vertex>\nvSpot=(modelMatrix*vec4(transformed,1.)).xyz;')
     // Hair and arms are too close to throw a shadow of their own: a wall, a roof or a tree does.
     .replace('#include <shadowmap_vertex>',`#include <shadowmap_vertex>
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
vDirectionalShadowCoord[0].z-=shadePast;
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${spotLamp}uniform vec3 aroundTop,aroundSide,aroundGround;vec3 personLit=vec3(1.);`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
vec3 personN=inverseTransformDirection(normal,viewMatrix);
// Two looks at the map, before and behind this spot, tell where the lamp is.
vec3 lampNear=lampAt(personN*1.5).rgb,lampFar=lampAt(-personN*1.5).rgb;lampNear*=lampNear;lampFar*=lampFar;
vec3 lampHere=max(lampNear*1.35-lampFar*.35,lampNear*.45)*lampPower*(.62+.12*personN.y);
reflectedLight.indirectDiffuse+=(lampHere+mix(aroundSide,personN.y>0.?aroundTop:aroundGround,abs(personN.y)))*diffuseColor.rgb;
personLit=min((reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.04)),vec3(1.2));`)
     // The bright edge of cloth, hair and fur is light, too: none at night, warm at dusk.
     .replace('outgoingLight+=','outgoingLight+=personLit*')
   };
   m.customProgramCacheKey=()=>key+'|person';m.needsUpdate=true
  }
 })
}

// Pets and friends throw a shadow of their own, like the player does.
export const sunlit=root=>root.traverse(o=>{if(o.isMesh)o.castShadow=![o.material].flat().some(m=>m.transparent)});

// Time of day: sky top, sky bottom, sun, sun strength, sky light, ground light,
// ambient strength, sun place, lamp strength, glow, fog.
export const hours={
 sang:{name:'Buổi sáng',sky:0x8fd0f7,low:0xe6f5ff,sun:0xfff1d8,power:2.2,over:0xdff1ff,under:0xe7d8bd,fill:.95,at:[-8,13,9],lamp:.16,glow:.3},
 chieu:{name:'Chiều hoàng hôn',sky:0xf6a58a,low:0xffe3b8,sun:0xffb878,power:2.1,over:0xffdcc4,under:0xd8a98c,fill:.8,at:[-13,5.8,7],lamp:.62,glow:.85},
 toi:{name:'Buổi tối',sky:0x0d1636,low:0x273463,sun:0x9db8ff,power:.62,over:0x6f86c4,under:0x3a3f5e,fill:.48,at:[7,13,6],lamp:1.5,glow:1.5},
 mua:{name:'Ngày mưa',sky:0x8ea6b8,low:0xc8d6de,sun:0xe6eef4,power:.95,over:0xd6e4ee,under:0xb9b6ae,fill:1.15,at:[-5,14,6],lamp:.55,glow:.8}
};
// What shiny things reflect: a soft sky, a warm floor and two bright windows.
export function surroundings(renderer,h=hours.sang,dark=0){
 const night=1-.45*dark,top=new T.Color(h.sky).multiplyScalar(night*1.15),mid=new T.Color(h.low).multiplyScalar(night*1.25),down=new T.Color(h.under).multiplyScalar(night*.8),c=new T.Color();
 const at=y=>y>0?c.copy(mid).lerp(top,Math.min(1,y*1.3)):c.copy(mid).lerp(down,Math.min(1,-y*4)),windows=[[-9,9,8,7,7,7-5*dark],[10,7,-6,5,8,3-2*dark],[2,14,0,8,5,2.4-1.2*dark]];
 if(renderer.isUnity)return shine((y,to)=>at(y).toArray(to),windows.map(([x,y,z,wide,tall,k])=>({at:new T.Vector3(x,y,z),wide,tall,ink:new T.Color(h.sun).multiplyScalar(k).toArray()})));
 const scene=new T.Scene(),gen=new T.PMREMGenerator(renderer);
 const ball=new T.SphereGeometry(20,24,16),p=ball.attributes.position,rgb=[];
 for(let i=0;i<p.count;i++){at(p.getY(i)/20);rgb.push(c.r,c.g,c.b)}
 ball.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 scene.add(new T.Mesh(ball,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,toneMapped:false})));
 const pane=(x,y,z,w,t,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,t),new T.MeshBasicMaterial({color:new T.Color(h.sun).multiplyScalar(k),side:T.DoubleSide,toneMapped:false}));m.position.set(x,y,z);m.lookAt(0,0,0);scene.add(m)};
 for(const w of windows)pane(...w);
 const target=gen.fromScene(scene,.03);gen.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
 return target
}
