// The lobby of the Unity app in 3D: the square with the player on it, the town of the lighthouse, the
// sea and the three islands in the sky. The models are native ones (scripts/kit/lobby.py, see
// docs/modules/unity-kit.md). Nothing here is used in a browser, which keeps the painted lobby.
import * as T from './three.module.min.js';
import {kit} from './unity-view.js';

const {sin,cos}=Math;
// The eye stands this far from the player. The lens is shifted: on the line of the player's feet a step is
// as long as in the flat view the lobby had before, so the player keeps the size and the place on screen.
export const away=7.5;
// The hour: where the sun stands and how the air looks. See KitCore.hlsl.
export const dusk={sun:[-.50,.34,-.80],fog:18,ink:[1.6,.95,.55],high:[.12,.15,.95],side:[1.10,.50,.58],low:[.42,.30,.72],exposure:.74,haze:.0065,stars:.9};
const doors=[['#isles','isle-mystery',1],['#nest','isle-nest',1],['#greenhouse','isle-guard',1]];
// On a phone that lies down the buttons are low: there the islands float over the square, in front of its trees and lamps.
export const depthOf=wide=>wide?-.8:17;
// How wide an island is, in dots, for a picture `w` wide that was there. Three must fit side by side.
export const scaleOf=(w,all)=>Math.min(w*1.1,all*.315);

// How the picture lies in the world. `view` is the whole picture and `hero` the part of it that the
// flat view had, both in dots of the page. `half` is half the height of the flat view, `x` and `feet` its place.
export function lens(view,hero,half,x,high,near=.1,far=160){
 const step=2*half/hero.h,left=x+(view.x-hero.x-hero.w/2)*step,right=left+view.w*step,top=high+(hero.y-view.y)*step,bottom=top-view.h*step;
 // The horizon lies over the middle, so that the sea and the town show behind the player.
 const eye=bottom+(top-bottom)*(view.w>view.h?.66:.64),k=near/away;
 return {eye:[x,eye,away],box:[(left-x)*k,(right-x)*k,(top-eye)*k,(bottom-eye)*k,near,far],left,right,top,bottom,step}
}
// What lies on the dot (px, py) of the page, `deep` behind the player.
export function spotAt(l,view,px,py,deep){
 const k=(away+deep)/away,x=l.left+(px-view.x)*l.step,y=l.top-(py-view.y)*l.step;
 return [l.eye[0]+(x-l.eye[0])*k,l.eye[1]+(y-l.eye[1])*k,-deep,k*l.step]
}

// Where everything stands that does not follow a button: [model, x, y, z, size, turn, kind of motion].
export function setting(wide){
 const out=[['lobby-plaza',0,0,0,1,0],['lobby-bay',wide?-.5:.35,-2.35,-25,wide?1.3:1.12,0],
  ['lobby-ship',wide?-7.5:-2.9,-2.95,-13,.95,.5,'sea'],['lobby-ship',wide?8.5:3.6,-2.95,-16,1,-2.7,'sea'],['lobby-ship',wide?15:7,-2.95,-30,1.2,.3,'sea'],
  ...(wide?[['balloon',7.5,6.6,-34,1.3,.4,'sky'],['balloon',-9,8.6,-46,1.3,1.2,'sky']]:[])];
 // Two banks of cloud close the sea off.
 for(let i=0;i<11;i++){const a=(i-5)*.19+.03*sin(i*7);out.push(['cloud',70*sin(a),-2+2.4*(i*i%3),-70*cos(a),5.4+1.9*sin(i*2.3),.4*sin(i*3),'far'])}
 for(let i=0;i<8;i++){const a=(i-3.5)*.25;out.push(['cloud',52*sin(a),-3.6,-52*cos(a),3.1+.8*sin(i*4),.5*cos(i*5),'far'])}
 return out
}

export function lobbyWorld(scene,renderer){
 const lobby=document.querySelector('#lobby'),canvas=renderer.domElement,things=[],islands=[];
 const camera=new T.PerspectiveCamera(),group=new T.Group();scene.add(group);
 // Only Unity looks at this light: it casts the shadow of the player on the square.
 const sun=new T.DirectionalLight(0xffffff,1);sun.kit=true;sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.002;sun.shadow.normalBias=.02;sun.shadow.radius=3;
 Object.assign(sun.shadow.camera,{left:-3.4,right:3.4,top:3,bottom:-3,near:1,far:16});sun.shadow.camera.updateProjectionMatrix();
 // The sun of the sky stands behind the player. This one is a little to the side, so that the shadow falls where it can be seen.
 sun.position.set(-4.2,7,-3.4);group.add(sun,sun.target);
 renderer.shadowMap.enabled=true;renderer.mood=dusk;
 let wide=null,l=null;
 function furnish(now){
  if(now===wide)return;wide=now;for(const o of things)o.removeFromParent();things.length=0;
  for(const [name,x,y,z,size,turn,moves] of setting(wide)){const o=kit(name);o.receiveShadow=name==='lobby-plaza';o.position.set(x,y,z);o.scale.setScalar(size);o.rotation.y=turn;o.home={x,y,turn,moves};group.add(o);things.push(o)}
  const sea=kit('sea');sea.position.y=-3;group.add(sea);things.push(sea);const sky=kit('sky');group.add(sky);things.push(sky)
 }
 for(const [door,name,size] of doors){const o=kit(name);o.visible=false;group.add(o);islands.push({door,o,size})}
 const box=q=>{const b=q.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}};
 let seen='',boxes=[],read=0;
 return {
  camera,group,
  // The eye, for a flat view `half` high around `x` whose upper edge lies at `top`, with the feet of the player at `foot`.
  look(hero,half,x,top,foot){
   const view=box(canvas),at=box(hero);if(!view.w||!at.w)return false;
   group.visible=!lobby.dataset.scenery;group.position.y=foot;furnish(view.w>view.h);l=lens(view,at,half,x,top);
   camera.position.set(...l.eye);camera.rotation.set(0,0,0);const [a,b,c,d,n,f]=l.box;camera.projectionMatrix.makePerspective(a,b,c,d,n,f);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld();
   // An island stands where its button is, as large as the picture that was there.
   const key=[view.w,view.h,half,x,top].map(n=>n.toFixed(2)).join();
   // The app's own buttons move the ones of the page, so the places are read again now and then.
   const now=performance.now();if(key!==seen||now-read>400){seen=key;read=now;boxes=islands.map(({door})=>{const b=lobby.querySelector(door),img=b&&!b.hidden&&b.querySelector('img:not(.lit)');return img?box(img):null})}
   islands.forEach((i,k)=>{const b=boxes[k];i.o.visible=!!b?.w;if(!b?.w)return;const [px,py,pz,step]=spotAt(l,view,b.x+b.w/2,b.y+b.h*.60,depthOf(wide));i.at=[px,py-foot,pz];i.o.scale.setScalar(scaleOf(b.w,view.w)*step/4.1*i.size)});
   return true
  },
  // A button moved without the picture changing its size.
  stir(){seen=''},
  tick(ms){
   const t=ms/1000;
   for(const o of things){const h=o.home;if(!h?.moves)continue;
    if(h.moves==='sea'){o.position.y=h.y+.05*sin(t*.9+h.x);o.rotation.z=.035*sin(t*.7+h.x);o.rotation.x=.02*sin(t*1.1);o.position.x=h.x+.5*sin(t*.06+h.x)}
    else if(h.moves==='sky'){o.position.y=h.y+.35*sin(t*.25+h.x);o.position.x=h.x+1.1*sin(t*.05+h.x);o.rotation.y=h.turn+t*.05}
    else o.position.x=h.x+1.6*sin(t*.018+h.x)}
   islands.forEach(({o,at},k)=>{if(!at||!o.visible)return;o.position.set(at[0],at[1]+.07*sin(t*.8+k*2.1),at[2]);o.rotation.y=.10*sin(t*.35+k*1.7)})
  },
  // For the labels: the middle of each island on the page.
  spots:()=>islands.map(({door},k)=>({door,box:boxes[k]})),
  stop(){group.removeFromParent();renderer.mood=null}
 }
}
