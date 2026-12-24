import * as T from './three.module.min.js?v=37ac375bc9e8';
import {picture} from './picture.js?v=37ac375bc9e8';

// The painted far reef sits behind a refracting water layer. All foreground
// scenery, food and animals share the same camera and depth buffer.
export function water(scene,narrow){
 const image=new T.Texture();
 // WebGL ignores flipY for bitmaps, so the shader reads the picture top down.
 image.colorSpace=T.SRGBColorSpace;image.flipY=false;
 let closed=false;
 picture('art/lagoon.webp',narrow?1152:undefined).then(art=>{
  if(!art||closed)return art?.close?.();
  image.image=art;image.needsUpdate=true
 });
 const uniforms={map:{value:image},clock:{value:0},aspect:{value:1},tint:{value:new T.Color()}};
 const palettes=[0xffffff,0x87ffdc,0xe1abff,0x899bf7,0xffcc94].map(t=>new T.Color(t));
 const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`uniform float clock,aspect;uniform sampler2D map;uniform vec3 tint;varying vec2 tc;
   void main(){
    vec2 p=tc-.5; p*=vec2(min(aspect,1.),min(1./aspect,1.))*.88;
    // A tall screen shows a third of the painting. Frame the corals, not the bare sand.
    p.x-=.24*step(aspect,.7);
    float phase=clock+p.y*19.;
    p.x+=.002*sin(phase+p.x*24.)+.002*cos(clock*1.5+p.y*26.);
    p.y+=.0018*cos(p.x*19.-phase);
    float ray=pow(max(0.,sin(37.*p.x+9.*p.y+.55*sin(phase*.24+p.x*14.))),8.)*.12;
    float caustic=sin(p.x*47.+phase)*cos(p.y*56.+p.x*10.-clock*.6);
    ray+=.075*smoothstep(.62,1.,caustic);
    vec3 reef=texture2D(map,vec2(p.x+.5,.5-p.y)).rgb;
    float glow=smoothstep(.33,1.,tc.y)*(.7+.3*sin(9.*tc.x+clock*.27));
    reef=mix(reef,vec3(.24,1.,.92),glow*.31);
    reef=mix(reef,vec3(.02,.12,.37),.32*(1.-tc.y));
    gl_FragColor=vec4((reef*.62+vec3(.38,.92,1.)*ray*tc.y)*tint,1.);
    #include <colorspace_fragment>
   }`
 }));
 sheet.frustumCulled=false;sheet.renderOrder=-100;
 scene.add(sheet);
 return {update(t,aspect,tank){
  uniforms.clock.value=t;uniforms.aspect.value=aspect/(image.image?image.image.width/image.image.height:1);
  uniforms.tint.value.set([0xffffff,0xffccb0,0x8d8fe4][tank.theme]).multiply(palettes[tank.region])
 },dispose(){closed=true;image.image?.close?.();image.dispose()}}
}
