import * as T from './three.module.min.js?v=f31e3864b624';
// The northern lights of Tổ Ấm, all year round, and veils of pearl by day. They are
// real curtains: a map of folded ribbons is drawn first, then every ray of the eye
// climbs through it and gathers light. That happens in a small picture which the sky
// then shows at full size, so it costs little. Below the horizon the same curtains
// come back as in still water, because the camera mostly looks down past the island.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

// Four soft noises in one picture that repeats without a seam. Shared by whatever
// flows around the islands. Whoever makes it also throws it away.
export function mist(size=256){
 const data=new Uint8Array(size*size*4);let roll=4711;const rnd=()=>(roll=roll*16807%2147483647)/2147483647,soft=u=>u*u*(3-2*u);
 for(let c=0;c<4;c++){
  const sum=new Float32Array(size*size);
  for(const [n,k] of [[4,1],[8,.5],[16,.25],[32,.125]]){
   const g=Float32Array.from({length:n*n},rnd),step=n/size;
   for(let y=0;y<size;y++){const v=y*step,j=Math.floor(v),b=soft(v-j),J=(j+1)%n;for(let x=0;x<size;x++){const u=x*step,i=Math.floor(u),a=soft(u-i),I=(i+1)%n;sum[y*size+x]+=k*((g[j*n+i]*(1-a)+g[j*n+I]*a)*(1-b)+(g[J*n+i]*(1-a)+g[J*n+I]*a)*b)}}
  }
  for(let i=0;i<sum.length;i++)data[i*4+c]=Math.round(255*clamp((sum[i]/1.875-.5)*1.7+.5))
 }
 const map=new T.DataTexture(data,size,size);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map
}

const flat='varying vec2 vAt;void main(){vAt=position.xy;gl_Position=vec4(position.xy,0.,1.);}';
// Where the curtains hang, seen from straight above. Red: light, green: its colour.
const foldsF=`varying vec2 vAt;uniform sampler2D uMist;uniform float uTime;
float line(float n,float wide){float slope=max(length(vec2(dFdx(n),dFdy(n))),.0028);return abs(n-.5)/slope/wide;}
void main(){
 vec2 p=vAt*.5+.5;float t=uTime;
 vec2 w=texture2D(uMist,p+vec2(t*.0011,-t*.0007)).rg-.5,q=p+w*.16+(texture2D(uMist,p*3.+vec2(-t*.004,t*.003)).ba-.5)*.016;
 float n=texture2D(uMist,q+vec2(t*.0008,t*.0005)).b,m=texture2D(uMist,q.yx+vec2(-t*.0009,.37)).a;
 float a=line(n,WIDE),b=line(m,WIDE);
 float some=smoothstep(.34,.54,texture2D(uMist,p+vec2(.31,t*.0013)).a),other=smoothstep(.40,.60,texture2D(uMist,p+vec2(-t*.0012,.63)).r);
 // Fine rays along each fold, and a pulse of light that runs through it.
 float ray=texture2D(uMist,p*7.+w*2.+vec2(t*.011,0.)).g,fine=texture2D(uMist,p*15.+vec2(0.,t*.02)).r,run=.55+.9*smoothstep(.45,.8,texture2D(uMist,p*2.+vec2(-t*.009,t*.006)).b);
 float k=(exp(-a*a)+.26*exp(-a*.42))*some+.8*(exp(-b*b)+.26*exp(-b*.42))*other;
 k*=(.42+.95*ray*ray+.5*fine*ray)*run;
 gl_FragColor=vec4(sqrt(clamp(k*.5,0.,1.)),texture2D(uMist,p+vec2(.6,.2)).g,0.,1.);
}`;
const climbF=`varying vec2 vAt;uniform sampler2D uFolds,uMist;uniform mat4 uLens;uniform mat3 uTurn;uniform vec3 uLow,uMid,uHigh;uniform float uNight,uDay,uTime,uFine;
float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec4 q=uLens*vec4(vAt,1.,1.);vec3 d=normalize(uTurn*(q.xyz/q.w));
 // Under the horizon it is a reflection, a little unsteady.
 float below=1.-smoothstep(-.03,.01,d.y);
 vec2 sway=texture2D(uMist,vec2(atan(d.x,d.z)*1.6,d.y*2.6+uTime*.012)).rg-.5;d.xz+=below*sway*.055*smoothstep(0.,.12,-d.y);
 vec2 way=d.xz/(abs(d.y)+.21);float jump=grain(gl_FragCoord.xy);
 // Far curtains come from a smaller copy of the map, or their rays would flicker.
 float blur=log2(max(uFine/(abs(d.y)+.21),length(way)*STRIDE));vec3 sum=vec3(0.);float all=0.;
 for(int i=0;i<STEPS;i++){
  float s=(float(i)+jump)/float(STEPS),h=1.+s*1.75;vec2 f=textureLod(uFolds,way*h*.105+.5,blur+log2(h)).rg;
  float k=f.r*f.r*2.*(smoothstep(0.,.05,s)*exp(-s*3.1)+.22*(1.-s)*(1.-s));
  // Each stretch leans to another colour: jade, turquoise, violet, rose.
  float hue=smoothstep(.34,.66,f.g),up=clamp(s*1.9+.42*(hue-.5),0.,1.);
  vec3 c=mix(mix(uLow,uMid,smoothstep(0.,.42,up)),uHigh,smoothstep(.36,.95,up));
  sum+=k*c;all+=k;
 }
 float part=1./float(STEPS),open=mix(1.,.62,below);sum*=part*6.4*open;all*=part*6.4*open;
 vec3 night=sum/(1.+.22*sum);
 vec3 tint=sum/max(all,.001),silk=mix(tint,vec3(1.),.34);float veil=(1.-exp(-all*1.15))*.62;
 gl_FragColor=sqrt(clamp(vec4(night*uNight+silk*veil*uDay,veil*uDay)+(jump-.5)/300.,0.,1.));
}`;
const showV='varying vec4 vClip;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vClip=p;gl_Position=vec4(p.xy,p.w*.99992,p.w);}';
const showF=`varying vec4 vClip;uniform sampler2D uPicture;uniform vec2 uDot;
void main(){vec2 p=vClip.xy/vClip.w*.5+.5;vec4 c=.25*(texture2D(uPicture,p+uDot)+texture2D(uPicture,p-uDot)+texture2D(uPicture,p+vec2(uDot.x,-uDot.y))+texture2D(uPicture,p+vec2(-uDot.x,uDot.y)));c*=c;if(max(c.a,max(c.r,max(c.g,c.b)))<.002)discard;gl_FragColor=c;}`;
// The foot, the middle and the top of the curtains in each season, by night and by day.
const hues={
 xuan:[[.16,1,.62],[.42,.55,1],[1,.34,.72]],
 ha:[[.10,1,.70],[.14,.66,1],[.62,.32,1]],
 thu:[[.62,1,.42],[1,.55,.42],[.86,.28,.92]],
 dong:[[.12,1,.56],[.20,.72,1],[.66,.34,1]]
},pearl=[[.62,.98,.90],[.80,.80,1],[1,.74,.90]];

// Does the ground of a home fill the whole picture, so that no sky shows? The land is
// level and has no holes: it does when all four corners look down on it. Its own
// corners are round, so two metres at the edge do not count.
const corner=new T.Vector3();
export function grounded(camera,lots=[]){
 const {x,y,z}=camera.position;if(y<=0)return false;
 return lots.some(l=>[-1,1].every(i=>[-1,1].every(j=>{
  corner.set(i,j,.5).unproject(camera).sub(camera.position);if(corner.y>-1e-4)return false;const k=-y/corner.y;
  return Math.abs(x+corner.x*k-l.x)<l.w/2-2&&Math.abs(z+corner.z*k-l.z)<l.d/2-2
 })))
}
export function aurora({add,low,renderer,noise}){
 const wide=low?256:512,folds=new T.WebGLRenderTarget(wide,wide,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,colorSpace:T.NoColorSpace,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),picture=new T.WebGLRenderTarget(4,4,{depthBuffer:false,colorSpace:T.NoColorSpace});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const pass=(fragmentShader,uniforms,defines)=>{const m=new T.ShaderMaterial({vertexShader:flat,fragmentShader,uniforms,defines,depthTest:false,depthWrite:false,toneMapped:false}),scene=new T.Scene(),mesh=new T.Mesh(g,m);mesh.frustumCulled=false;scene.add(mesh);return {scene,m,u:uniforms}};
 const time={value:0},lens=new T.Camera(),fold=pass(foldsF,{uMist:{value:noise},uTime:time},{WIDE:low?'1.5':'2.6'}),
  climb=pass(climbF,{uFolds:{value:folds.texture},uMist:{value:noise},uLens:{value:new T.Matrix4()},uTurn:{value:new T.Matrix3()},uLow:{value:new T.Vector3()},uMid:{value:new T.Vector3()},uHigh:{value:new T.Vector3()},uNight:{value:0},uDay:{value:0},uFine:{value:1},uTime:time},{STEPS:low?18:34,STRIDE:(1.75/(low?18:34)*.105*wide*.3).toFixed(3)});
 const dome=add(new T.Mesh(new T.IcosahedronGeometry(100,2),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.BackSide,vertexShader:showV,fragmentShader:showF,uniforms:{uPicture:{value:picture.texture},uDot:{value:new T.Vector2()}},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})),-8.5);
 const size=new T.Vector2(),a=new T.Vector3(),glow=new T.Color(),view=new T.Matrix4(),eyes=new T.Matrix4();let shown='',folded=null;
 return {
  // What the curtains throw on roofs and lawn: a colour that wanders with them.
  glow,
  // night, day: how strong they are, 0 to 1. season: whose colours they wear.
  update({t,dt,camera,night,day,season,still,lots}){
   dome.visible=night+day>.02;if(!dome.visible)return;
   const u=climb.u,set=hues[season]||hues.ha,ease=shown?1-Math.exp(-dt*.12):1,mixed=night/(night+day);shown=season;
   for(const [i,k] of ['uLow','uMid','uHigh'].entries())u[k].value.lerp(a.set(...set[i]).lerp(size3.set(...pearl[i]),1-mixed),ease<1&&mixed>0&&mixed<1?1:ease);
   time.value=still?40:t%3600+40;u.uNight.value=night;u.uDay.value=day;
   const sway=.5+.5*Math.sin(time.value*.11);glow.setRGB(...u.uLow.value.toArray()).lerp(tint.setRGB(...u.uHigh.value.toArray()),sway*.75);
   camera.updateMatrixWorld();if(grounded(camera,lots)){dome.visible=false;return}
   u.uLens.value.copy(camera.projectionMatrixInverse);u.uTurn.value.setFromMatrix4(camera.matrixWorld);dome.position.copy(camera.position);
   renderer.getDrawingBufferSize(size);const part=low?4:3,w=Math.max(2,Math.round(size.x/part)),h=Math.max(2,Math.round(size.y/part));const sized=picture.width!==w||picture.height!==h;if(sized)picture.setSize(w,h);dome.material.uniforms.uDot.value.set(.5/w,.5/h);
   // The curtains wander slowly: thirty pictures a second of them look like sixty. The
   // rays follow every move of the camera, but over a still view they wait for new folds.
   const due=folded===null||Math.abs(time.value-folded)>1/31,moved=!view.equals(camera.projectionMatrix)||!eyes.equals(camera.matrixWorld)||sized;
   if(!due&&!moved)return;
   view.copy(camera.projectionMatrix);eyes.copy(camera.matrixWorld);
   const was=renderer.getRenderTarget(),shade=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false;
   if(due){folded=time.value;renderer.setRenderTarget(folds);renderer.render(fold.scene,lens)}
   renderer.setRenderTarget(picture);renderer.render(climb.scene,lens);
   renderer.setRenderTarget(was);renderer.shadowMap.needsUpdate=shade
  },
  // The chip has lost its pictures.
  lost(){folded=null},
  end(){g.dispose();fold.m.dispose();climb.m.dispose();folds.dispose();picture.dispose()}
 }
}
const size3=new T.Vector3(),tint=new T.Color();
