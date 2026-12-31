import * as T from './three.module.min.js?v=d6ecbc5ffe70';
import {constrained,gameSurface,highRefreshCap,lowPower,ownPace,shadowLevel,shadowSize} from './render.js?v=d6ecbc5ffe70';
import {frameBudget} from './frame-budget.js?v=d6ecbc5ffe70';
import {present} from './frame-meter.js?v=d6ecbc5ffe70';
import {prepareGpu,spread} from './steps.js?v=d6ecbc5ffe70';
import {studio} from './models.js?v=d6ecbc5ffe70';
import {animatePet,petBounds} from './pets.js?v=d6ecbc5ffe70';
import {forget,model} from './nest-models.js?v=d6ecbc5ffe70';
import {loadClay} from './nest-sculpt.js?v=d6ecbc5ffe70';
import {bodyOf,stir} from './nest-motion.js?v=d6ecbc5ffe70';
import {lamps,outside,paints,surroundings} from './nest-paint.js?v=d6ecbc5ffe70';
import {effects,forgetPictures,picture} from './fame-fx.js?v=d6ecbc5ffe70';
import {crown,draw,horizon,podiums,scenery} from './fame-sets.js?v=d6ecbc5ffe70';
import {groundPicture,reach,themes} from './fame-themes.js?v=d6ecbc5ffe70';
// One hall of Sảnh Danh Vọng at a time: three winners on their podiums, the set
// behind them and the air around them. fame.js holds the page and the data.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u),spring=u=>1+2.2*(u-1)**3+1.2*(u-1)**2;
const tall=2.05;
export function fameScene(canvas,{onTags,onLost,backdrop}={}){
 const {renderer,size}=gameSurface(canvas,{alpha:true,smooth:true,budget:1500000,dpr:2,pixelLimit:150000,unity:true}),cpu=!!renderer.cpu,low=cpu||lowPower(),weak=low||constrained();
 const scene=new T.Scene(),root=new T.Group(),air=new T.Group(),camera=new T.PerspectiveCamera(34,1,.5,160),pacing=frameBudget({max:cpu?60:highRefreshCap(),...renderer.isUnity?ownPace:{floor:.7},software:cpu?90:0});
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches,paint=paints(low),kept=[lamps.power.value,lamps.glow.value,outside.cover.value,outside.wet.value,outside.fallen.value];
 lamps.power.value=outside.cover.value=outside.wet.value=outside.fallen.value=0;
 scene.add(root,air);
 const sun=new T.DirectionalLight(0xffffff,2.4),fill=new T.HemisphereLight(0xffffff,0xffffff,1.3),left=new T.DirectionalLight(0xffffff,.9),right=new T.DirectionalLight(0xffffff,.9),shadows=cpu?0:shadowLevel(weak?0:undefined);
 sun.position.set(2.6,8.5,8);left.position.set(-7,3.6,-2.5);right.position.set(7,3.6,-2.5);
 // Light from below, or hats and hair leave the faces in the dark.
 const bounce=new T.DirectionalLight(0xfff0e6,.7);bounce.position.set(.6,-2.2,6);root.add(sun,sun.target,fill,left,right,bounce);
 if(shadows){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=shadows<2?T.PCFShadowMap:T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  sun.castShadow=true;sun.shadow.mapSize.setScalar(shadowSize(shadows));sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;sun.shadow.radius=3;
  Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:7,bottom:-5,near:1,far:26})
 }
 const S=studio({compact:weak,avatar:weak?undefined:document.body.dataset.graphics==='detail'?'portrait':'player',skinned:!cpu,redraw:cpu?undefined:()=>{dirty=true}});
 let W=0,H=0,wide=null,inset={top:0,right:0,bottom:0,left:0},alive=true,frame=0,dirty=true,ticks=0,began=0,clock=0,opening=null,hall=null,focus=-1,nudge=0;
 const eye={x:0,y:2.4,z:0,dist:14,yaw:0,pitch:.13},goal={...eye},off={x:0,y:0};

 // ---- The picture in the ground ---------------------------------------------------
 // Everything that stands on it is drawn once more upside down, at half the
 // size, and only while the device keeps up.
 const flip=new T.Matrix4().makeScale(1,-1,1),glass=weak?null:new T.WebGLRenderTarget(4,4,{samples:0}),mirror={map:{value:glass?.texture||null},size:{value:new T.Vector2(1,1)},power:{value:0}};
 function reflect(){
  if(!hall||!hall.theme.ground.shine||pacing.scale<.85){mirror.power.value*=.9;return}
  mirror.power.value+=(hall.theme.ground.shine-mirror.power.value)*.2;
  if(ticks%2&&!dirty)return;
  const w=Math.max(2,Math.round(canvas.width/2)),h=Math.max(2,Math.round(canvas.height/2));if(glass.width!==w||glass.height!==h)glass.setSize(w,h);
  const map=renderer.shadowMap,ground=hall.ground.visible;
  root.scale.y=-1;sun.shadow.matrix.multiply(flip);air.visible=hall.ground.visible=hall.rim.visible=false;map.needsUpdate=false;
  renderer.setRenderTarget(glass);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);
  root.scale.y=1;sun.shadow.matrix.multiply(flip);air.visible=true;hall.ground.visible=ground;hall.rim.visible=true;root.updateMatrixWorld(true)
 }
 function groundMaterial(o){
  const map=groundPicture(o,low?512:1024);map.anisotropy=weak?1:4;
  if(low)return new T.MeshLambertMaterial({map});
  const m=new T.MeshStandardMaterial({map,roughness:o.shine?.32:.95,metalness:o.shine?.12:0,envMapIntensity:o.shine?.4:.2});
  if(glass)m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{uMirror:mirror.map,uPixels:mirror.size,uPower:mirror.power});
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uMirror;uniform vec2 uPixels;uniform float uPower;').replace('#include <opaque_fragment>',`vec2 seen=gl_FragCoord.xy/uPixels,step1=1.6/uPixels;vec4 twin=texture2D(uMirror,seen)*.36+texture2D(uMirror,seen+vec2(step1.x,-step1.y))*.16+texture2D(uMirror,seen-vec2(step1.x,step1.y))*.16+texture2D(uMirror,seen-vec2(0.,step1.y*2.4))*.16+texture2D(uMirror,seen+vec2(0.,step1.y*2.))*.16;
 float facing=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);outgoingLight=mix(outgoingLight,twin.rgb/max(.02,twin.a),twin.a*uPower*(.3+.6*facing));
#include <opaque_fragment>`)
  };
  return m
 }
 const shadowMap=()=>picture(128,128,g=>{const q=g.createRadialGradient(64,64,8,64,64,64);q.addColorStop(0,'#000');q.addColorStop(.55,'#000a');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,128,128)});

 // ---- Building a hall ----------------------------------------------------------------
 const places=()=>{const s=wide?2.63:1.36;return [{x:0,z:-.5,h:wide?1.55:1.99,r:1.04},{x:-s,z:.73,h:.92,r:.88},{x:s,z:.73,h:.62,r:.88}]};
 const matOf=key=>paint[key];
 function piece(geometry,into=root){const b=bodyOf(geometry,matOf,{plain:true});for(const m of b.children)if(m.isMesh)m.castShadow=shadows>0&&m.castShadow;into.add(b);return b}
 function collect(list,geometry,matrix){
  const v=new T.Vector3(),s=matrix.getMaxScaleOnAxis(),take=(from,m)=>{for(const l of from||[]){v.set(l.x,l.y,l.z).applyMatrix4(m);list.push({x:v.x,y:v.y,z:v.z,r:l.r*s,c:l.c,star:l.star})}};
  take(geometry.lights,matrix);for(const part of geometry.parts||[])take(part.lights,new T.Matrix4().multiplyMatrices(matrix,part.base))
 }
 function clear(){
  if(!hall)return;
  for(const w of hall.winners)dismiss(w);for(const p of hall.pets){S.clear(p);p.removeFromParent()}
  for(const b of hall.bodies)b.removeFromParent();
  for(const g of hall.own)for(const set of [g,...g.parts||[]]){set.solid?.dispose();set.glass?.dispose()}
  hall.ground.removeFromParent();hall.ground.geometry.dispose();hall.ground.material.map.dispose();hall.ground.material.dispose();
  for(const m of hall.shades){m.removeFromParent();m.geometry.dispose();m.material.map.dispose();m.material.dispose()}
  hall.fx.clear();hall.env?.dispose();scene.environment=null;hall=null;forget()
 }
 function dismiss(w){if(w?.actor){S.clear(w.actor.a);w.actor.a.removeFromParent();w.actor=null}}
 const quality=low?.5:1,made=(fn,seed)=>{const g=draw(fn,quality,seed);hall.own.push(g);return g};
 function* build(key,people){
  const theme=themes[key],spots=places();clear();mirror.power.value=0;for(const m of [paint.solid,paint.glass])m.envMapIntensity=theme.day?.5:1;
  hall={key,theme,spots,people,wide,bodies:[],own:[],pets:[],shades:[],winners:[],fx:effects(air,{low,cpu}),env:null,lights:[]};
  sun.color.set(theme.light.sun);sun.intensity=theme.light.power;fill.color.set(theme.light.over);fill.groundColor.set(theme.light.under);fill.intensity=theme.light.fill*(low?1.35:1);
  left.color.set(theme.light.left);right.color.set(theme.light.right);left.intensity=right.intensity=1.5;lamps.glow.value=theme.glow;
  if(!low){hall.env=surroundings(renderer,{sky:theme.sky.top,low:theme.sky.low,under:theme.ground.a,sun:theme.light.sun},.3);scene.environment=hall.env.texture}
  // The painted vista is outside the render target. Keep the procedural set
  // when a picture is missing from the offline cache.
  const painted=backdrop&&(!backdrop.complete||backdrop.naturalWidth>0);
  if(!painted)hall.fx.sky(theme.sky);
  yield;
  const ground=hall.ground=new T.Mesh(new T.CircleGeometry(reach,cpu?40:72),groundMaterial(theme.ground));ground.rotation.x=-Math.PI/2;ground.receiveShadow=shadows>0;root.add(ground);yield;
  const edge=theme.ground.edge,rim=made(k=>{k.lathe(0,-.5,0,[[reach-.5,0],[reach-.1,.1],[reach+.16,.28],[reach+.2,.42],[reach+.12,.5],[reach-.1,.505]],[edge,theme.ground.shine?'gloss':'matte'],80);k.lathe(0,-3.4,0,[[0,0],[1.6,.5],[3.6,1.5],[5.2,2.4],[reach-.4,2.95]],theme.ground.kind==='grass'||theme.ground.kind==='sand'?0x8a684c:0x8d7fb5,34);if(theme.ground.shine)k.hoop(0,-.12,0,reach+.2,.05,[0xf2bd4c,'metal'],{lie:true,s:80})});
  const rimBody=piece(rim);hall.bodies.push(rimBody);hall.rim=rimBody;yield;
  if(!painted&&wide){
   // One static mesh outside the mirror and shadow passes.
   const town=piece(made(horizon[key]),air);
   town.traverse(m=>{m.castShadow=m.receiveShadow=false});hall.bodies.push(town);yield
  }
  if(!painted){const back=made(scenery[key]);hall.bodies.push(piece(back));collect(hall.lights,back,new T.Matrix4());yield}
  for(const [i,s] of spots.entries()){
   const g=made(k=>podiums[key](k,s.r,s.h,i),i+3),b=piece(g);b.position.set(s.x,0,s.z);hall.bodies.push(b);s.body=b;b.updateMatrix();collect(hall.lights,g,b.matrix);
   const m=new T.Mesh(new T.PlaneGeometry(s.r*3.7,s.r*3.7),new T.MeshBasicMaterial({map:shadowMap(),color:0,transparent:true,opacity:.42,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(s.x,.012,s.z);m.renderOrder=1;root.add(m);hall.shades.push(m);yield
  }
  for(const [id,x,z,s,ry=0,o={}] of theme.props){
   if(o.skip||o.wide===1&&!wide||o.wide===2&&wide)continue;
   const g=model(id,o.colour||0,quality),b=piece(g);b.position.set(x,o.y||0,z);b.rotation.y=ry;b.scale.setScalar(s);b.updateMatrix();b.traverse(m=>{if(m.isMesh)m.castShadow=shadows>0&&m.userData.key==='solid'});collect(hall.lights,g,b.matrix);hall.bodies.push(b);yield
  }
  if(theme.pets&&wide)for(const [id,x,z,ry] of [[16,-4.36,.45,.5],[26,4.36,.45,-.5]]){
   const rig=S.petModel(root,id,2),b=petBounds(rig),s=1.3/Math.max(.4,b.max.y-b.min.y);rig.scale.multiplyScalar(s);rig.position.set(x,-b.min.y*s,z);rig.rotation.y=ry;hall.pets.push(rig);yield
  }
  if(!cpu){
   const {fx}=hall,dim=theme.day?.45:1;fx.halos(hall.lights,theme.glow);theme.fx(fx);for(const a of theme.air)fx.swarm(a);if(!painted&&theme.cloud)fx.clouds({colors:theme.cloud});
   fx.beams(spots.map((s,i)=>[s.x,s.h,s.z,s.r*.94,i?3.4:4.4,i?[0,0xdfe9ff,0xffc49a][i]:theme.beam,(i?.3:.5)*dim]));
   fx.rune([0,.03,.1],wide?3.4:2.9,theme.beam,.07,.5*dim);spots.forEach((s,i)=>{s.rune=fx.rune([s.x,s.h+.03,s.z],s.r*.92,theme.beam,i%2?-.3:.3,.55*dim)});
   hall.love=fx.burst();hall.cheer=fx.burst({shape:['star','paper','spark'],n:46,colors:[0xffe27a,0xffffff,theme.beam,0xff9ac0]});yield
  }
  for(const i of [0,1,2]){hall.winners[i]={person:null,actor:null,turn:0,seen:0};yield* seat(i,people[i])}
  if(!cpu)yield* prepareGpu(renderer,scene,camera,()=>alive)
 }
 // How high the hat or the hair reaches over the middle, wings and flags aside.
 function headTop(a){
  a.updateMatrixWorld(true);const v=new T.Vector3(),from=a.getWorldPosition(new T.Vector3());let top=0;
  a.traverse(o=>{const at=o.isMesh&&o.geometry.attributes.position;if(at)for(let i=0;i<at.count;i+=3){v.fromBufferAttribute(at,i).applyMatrix4(o.matrixWorld).sub(from);if(v.y>top&&Math.abs(v.x)<.32&&v.z>-.36)top=v.y}});
  return top
 }
 // Put somebody on a podium, or a star that waits for an owner.
 function* seat(i,person){
  const w=hall.winners[i];dismiss(w);
  if(w.crown&&!!person!==!!w.person){w.crown.removeFromParent();w.crown=null}
  w.person=person;w.turn=0;
  if(!person){
   if(w.crown)return;
   const g=hall.star??=made(k=>{k.move(0,1.05,0,{spin:.12,bob:.08,beat:1.2},()=>k.slab(0,0,-.09,'star',1,1,.18,[0xffe6a8,'gem'],.05))}),b=piece(g);w.crown=b;hall.bodies.push(b);w.top=1.5;return
  }
  const actor=yield* S.chefSteps(root,person.hero,person.look,'',true,false);w.actor=actor;const a=actor.a;
  a.scale.multiplyScalar(i?(wide?1.27:1.15):1.38);a.traverse(o=>{if(o.isMesh)o.castShadow=shadows>0&&!o.material.transparent});actor.move(null,false,null);
  w.top=clamp(headTop(a),1.7,tall*1.38+.2);
  if(!w.crown){
   w.crown=piece(made(k=>crown(k,i)));w.crown.scale.setScalar(i?.92:1.15);hall.bodies.push(w.crown)
  }
  yield
 }

 // ---- Camera ---------------------------------------------------------------------------
 function aim(){
  const w=Math.max(80,W-inset.left-inset.right),h=Math.max(80,H-inset.top-inset.bottom),t=Math.tan(camera.fov*Math.PI/360)*2/H;
  if(focus>=0&&hall?.spots[focus]){const s=hall.spots[focus];Object.assign(goal,{x:s.x,y:s.h+1.34,z:s.z,pitch:.05,yaw:0,dist:Math.max(3.58/(t*h),2.48/(t*w))+.4})}
  else{const top=wide?4.84:5.83,low=wide?.02:-.4,half=wide?3.75:2.28;Object.assign(goal,{x:0,y:(top+low)/2,z:0,pitch:wide?.1:.12,yaw:nudge,dist:Math.max((top-low)/(t*h),half*2/(t*w))+.42})}
 }
 function place(k){
  for(const key of ['x','y','z','dist','yaw','pitch'])eye[key]+=(goal[key]-eye[key])*k;
  const ox=(inset.right-inset.left)/2,oy=(inset.bottom-inset.top)/2;off.x+=(ox-off.x)*k;off.y+=(oy-off.y)*k;
  const drift=quiet?0:Math.sin(clock*.22)*.055,yaw=eye.yaw+(focus<0?drift:drift*.4),c=Math.cos(eye.pitch);
  camera.position.set(eye.x+Math.sin(yaw)*c*eye.dist,eye.y+Math.sin(eye.pitch)*eye.dist,eye.z+Math.cos(yaw)*c*eye.dist);camera.lookAt(eye.x,eye.y,eye.z);
  camera.setViewOffset(W,H,off.x,off.y,W,H);camera.updateMatrixWorld()
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||w===W&&h===H)return false;
  W=w;H=h;camera.aspect=w/h;camera.fov=w<h?38:32;camera.updateProjectionMatrix();wide=w>h;aim();
  if(!opening&&hall?.ready&&hall.wide!==wide)open(hall.key,hall.people,true).catch(onLost);
  return true
 }

 // ---- Every frame ------------------------------------------------------------------------
 const v=new T.Vector3();
 function animate(dt){
  const since=quiet?9:clock-began,{fx,winners,spots}=hall;
  for(const [i,s] of spots.entries()){
   const w=winners[i];if(!w)continue;
   const at=.12+(2-i)*.2,u=clamp((since-at)/.6,0,1),rise=u<=0?0:u>=1?1:spring(u);s.body.position.y=-(s.h+.3)*(1-rise);if(s.rune)s.rune.position.y=s.body.position.y+s.h+.03;
   const j=clamp((since-at-.34)/.55,0,1),drop=(1-soft(j))*2.4,y=s.body.position.y+s.h;
   if(w.actor){
    const {a}=w.actor;a.visible=j>0;if(focus!==i&&w.turn)w.turn*=Math.exp(-dt*4);
    a.position.set(s.x,y+drop+(j>=1&&!quiet?Math.max(0,Math.sin(clock*1.6+i*2.1))*.012:0),s.z);a.rotation.y=(focus===i?0:-s.x*.1)+Math.sin(clock*.55+i*2)*.1*(quiet?0:1)+w.turn;w.actor.animate(clock);
    if(j>=1&&!w.seen){w.seen=1;if(!i)hall.cheer?.(s.x,y+1,s.z)}
    const c=clamp((since-at-.95)/.5,0,1);w.crown.visible=c>0;w.crown.position.set(s.x,y+w.top+.04+(1-soft(c))*1.3+(quiet?0:Math.sin(clock*1.5+i)*.035),s.z);w.crown.rotation.y=clock*.5+i
   }else if(w.crown){w.crown.visible=j>0;w.crown.position.set(s.x,y,s.z);w.crown.rotation.y=0}
  }
  for(const b of hall.bodies)if(b.userData.moves.length)stir(b,clock);
  for(const [i,p] of hall.pets.entries()){animatePet(p,clock*1000+i*700)}
  fx.tick(clock,H*(renderer.getPixelRatio?.()||1)*Math.min(1.5,canvas.height/Math.max(1,H)));lamps.tick.value=clock;
  if(since<2.4)dirty=true
 }
 function tags(){
  if(!onTags||!hall)return;
  onTags(hall.spots.map((s,i)=>{v.set(s.x,i?.4:1.04,s.z+s.r).project(camera);return {x:(v.x+1)/2*W,y:(1-v.y)/2*H}}))
 }
 function tick(t){
  if(!alive)return;frame=requestAnimationFrame(tick);
  if(document.hidden){pacing.reset();return}
  const fresh=resize(),dt=pacing.due(t,fresh);if(!dt||!hall?.ready)return;
  step(dt);present(canvas,t)
 }
 // `drawn` is false when a script only wants time to pass.
 function step(dt,drawn=true){
  clock+=Math.min(dt,.06);ticks++;aim();place(quiet?1:1-Math.exp(-dt*(focus<0?4.5:6)));size(W,H,dt*pacing.fps/60,pacing.scale);mirror.size.value.set(canvas.width,canvas.height);
  animate(dt);if(!drawn)return;
  // Winners only breathe: their shadows can wait for every sixth frame.
  if(shadows&&(dirty||ticks%6===0))renderer.shadowMap.needsUpdate=true;
  if(glass){if(renderer.shadowMap.needsUpdate){renderer.render(scene,camera)}reflect()}
  renderer.render(scene,camera);dirty=false;tags()
 }
 let sculpted=null;
 // Rotation can happen while a new set or a guest is being built. Finish
 // the same request in the new orientation so the loading veil always closes.
 function* arrange(key,people,guest){
  if(guest!==undefined)yield* seat(guest,people[guest]);
  else yield* build(key,people);
  while(hall.wide!==wide)yield* build(key,people)
 }
 function open(key,people,again=false,guest){
  opening?.cancel();
  if(!again)focus=-1;
  nudge=0;
  const job=opening={};
  job.done=new Promise((done,failed)=>{
   let work;
   job.cancel=()=>{work?.cancel();done()};
   const run=()=>{
    if(!alive||opening!==job)return;
    resize();
    work=spread(arrange(key,people,guest),()=>{
     opening=null;began=again?clock-9:clock;hall.ready=dirty=true;aim();
     if(!again){place(1);eye.dist*=1.14;eye.pitch+=.07}
     else for(const w of hall.winners)w.seen=1;
     done()
    },e=>{opening=null;failed(e)},9)
   };
   sculpted??=loadClay(low).catch(()=>{sculpted=null});sculpted.then(run)
  });
  return job.done
 }
 const lost=e=>{e.preventDefault();onLost?.()};canvas.addEventListener('webglcontextlost',lost);
 frame=requestAnimationFrame(tick);
 return {
  open,step,
  view(next){inset=next;aim()},
  get key(){return hall?.key},
  focus(i){focus=i;dirty=true},
  // Another person on one podium, for the list of ten.
  async stand(i,person){
   if(opening)await opening.done;
   if(!alive||!hall?.ready)return;
   hall.people[i]=person;await open(hall.key,hall.people,true,i)
  },
  turn(dx){if(focus>=0&&hall?.winners[focus]){hall.winners[focus].turn+=dx;dirty=true}},
  nudge(k){nudge=clamp(k,-1,1)*.3},
  love(i){const s=hall?.spots[i];if(s)hall.love?.(s.x,s.h+1.1,s.z+.3)},
  // The winner under a finger.
  at(x,y){if(!hall?.ready)return -1;let best=-1,least=1e9;hall.spots.forEach((s,i)=>{const p=q=>{v.set(s.x,q,s.z).project(camera);return [(v.x+1)/2*W,(1-v.y)/2*H]},[cx,top]=p(s.h+2.72),[,foot]=p(0),reachX=(foot-top)*.27,d=Math.abs(x-cx);if(d<reachX&&y>top&&y<foot+10&&d<least){best=i;least=d}});return best},
  stop(){alive=false;cancelAnimationFrame(frame);opening?.cancel();canvas.removeEventListener('webglcontextlost',lost);clear();S.dispose(scene);glass?.dispose();for(const key of ['solid','leaf','glass','off','held','bad'])paint[key].dispose();forgetPictures();[lamps.power.value,lamps.glow.value,outside.cover.value,outside.wet.value,outside.fallen.value]=kept;renderer.dispose();renderer.forceContextLoss?.()}
 }
}
