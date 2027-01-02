import * as T from './three.module.min.js?v=2b4fac6ec8a1';
// Pieces that move and shine. A model lists its moving parts and its lights;
// here they become meshes that turn, float or swing around their own point.
const turn=new T.Matrix4(),shift=new T.Matrix4(),axes={x:new T.Vector3(1,0,0),y:new T.Vector3(0,1,0),z:new T.Vector3(0,0,1)},spot=new T.Vector3();
const wrap=v=>v-Math.floor(v);
// spin: turns a second · sway: how far it swings · bob: how high it floats
// pulse: how much it swells · rise: how high it climbs before it starts again
// ride: a point that goes round while the part stays upright, as in a big wheel
// The next four stand still until somebody drives: `trip` holds the metres
// driven, the turns of the engine and how hard the legs of an animal swing.
// roll: turns with the road · engine: turns with the engine · stride: a leg or
// a tail · pace: how quickly it beats, for a metre on the way · swing: how far the arm of a digger moves · play: a seat that swings
// while somebody sits in it
// The last ones answer a touch: `trip.open` goes from 0 to 1 and back.
// lid: how far a lid or a petal turns · lift: how high something rises
// grow: how small it is before · when: which part of the opening moves it
const parked={run:0,rev:0,gait:0},opens=m=>!!(m.lid||m.lift||m.grow!==undefined),driven=m=>!!(m.water||m.roll||m.engine||m.stride||m.swing||m.play)||opens(m)&&!m.spin&&!m.bob&&!m.ride&&!m.sway;
const share=(open,[a,b]=[0,1])=>{const u=Math.min(1,Math.max(0,(open-a)/(b-a)));return u*u*(3-2*u)};
export function pose(out,{base,move},t,trip=parked){
 const {axis='y',spin=0,sway=0,bob=0,pulse=0,rise=0,ride,rate=1,phase=0,roll=0,engine=0,stride=0,pace=3.4,swing=0,play=0,lid=0,lift=0,grow,when}=move,far=trip.open?share(trip.open,when):0,
  a=spin*t*Math.PI*2+(sway?Math.sin(t*rate+phase)*sway:spin?phase:0)+trip.run*roll+trip.rev*engine+Math.sin(trip.run*pace)*stride*.55*trip.gait+Math.sin(trip.rev*.5)*swing+Math.sin(trip.rev*rate)*play*trip.gait+lid*far;
 let x=0,y=(bob?Math.sin(t*(move.beat||rate)+phase)*bob:0)+lift*far,z=0,s=(pulse?1+Math.sin(t*rate+phase)*pulse:1)*(grow===undefined?1:grow+(1-grow)*far);
 if(move.water)s*=Math.max(.0001,trip.gait||0);
 if(rise){const u=wrap(t*rate+phase);y+=u*rise;s*=Math.sin(Math.PI*Math.min(1,u*1.05+.02))}
 out.copy(base);
 if(ride){spot.set(...ride).applyAxisAngle(axes[axis],a);x+=spot.x;y+=spot.y;z+=spot.z}
 out.multiply(shift.makeTranslation(x,y,z));
 if(!ride&&a)out.multiply(turn.makeRotationAxis(axes[axis],a));
 if(s!==1)out.multiply(shift.makeScale(Math.max(.001,s),Math.max(.001,s),Math.max(.001,s)));
 return out
}
// ---- Light around a lamp ------------------------------------------------------
// A single model shows its lights as sprites. A whole home draws all of them at
// once: nest-lights.js reads the plain lists that `loose` bodies keep.
let haze=null,spark=null;
const blob=(n,draw)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
export const soft=()=>haze??=blob(64,(g,n)=>{const q=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);q.addColorStop(0,'rgba(255,255,255,.62)');q.addColorStop(.25,'rgba(255,255,255,.26)');q.addColorStop(.6,'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)});
export const twinkle=()=>spark??=blob(64,(g,n)=>{const m=n/2;for(const [w,h] of [[m*.94,2.6],[2.6,m*.94]]){g.beginPath();g.moveTo(m-w,m);g.quadraticCurveTo(m,m-(h>w?0:0),m,m-h);g.quadraticCurveTo(m,m,m+w,m);g.quadraticCurveTo(m,m,m,m+h);g.quadraticCurveTo(m,m,m-w,m);g.fillStyle='#fff';g.fill()}const q=g.createRadialGradient(m,m,0,m,m,m*.4);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)});
const paints=new Map();export let strength=.3;
const paint=(c,star)=>{
 const key=c+(star?'*':'');let m=paints.get(key);
 if(!m){m=new T.SpriteMaterial({map:star?twinkle():soft(),color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});m.userData.star=star;paints.set(key,m)}
 m.opacity=star?1:strength;return m
};
// Lamps shine further into the dark: `power` is the glow of the hour.
export function glare(power){strength=Math.min(1,.03+power*.5);for(const m of paints.values())if(!m.userData.star)m.opacity=strength}
// The pictures of the light outlive a home. Whoever drew them listens for their end and
// would be kept with its whole home, so a scene that closes ends them. They come back by themselves.
export function dimAll(){haze?.dispose();spark?.dispose();for(const m of paints.values())m.dispose();new T.Sprite().geometry.dispose()}
const phaseOf=({x,y,z})=>(x*7.3+y*3.1+z*5.7)%6.28;
// One more light for a body whose lights are lists. `on` is a moving part of it.
export function lightUp(b,{x,y,z,r,c,star},on=null){const s={x,y,z,r,c,star,on,k:1,visible:true,phase:phaseOf({x,y,z})};b.userData.lights.push(s);if(star)b.userData.stars.push(s);return s}
export function lively(b){b.userData.lively=b.userData.stars.length>0||b.userData.moves.some(o=>!driven(o.userData.part.move))}
function lights(group,list){
 for(const {x,y,z,r,c,star} of list){
  const s=new T.Sprite(paint(c,star));s.position.set(x,y,z);s.scale.setScalar(r*2);s.raycast=()=>{};s.userData={light:true,star,r,phase:phaseOf({x,y,z})};s.renderOrder=3;group.add(s)
 }
}
// One body for a model. `matOf` picks the material of its solid or glass part.
export function bodyOf(g,matOf,{plain=false,loose=false}={}){
 const b=new T.Group();b.userData.moves=[];b.userData.stars=[];b.userData.lights=[];
 const add=(to,set)=>{for(const key of ['solid','glass'])if(set[key]){const m=new T.Mesh(set[key],matOf(key));m.userData.key=key;m.castShadow=key==='solid';m.receiveShadow=true;to.add(m)}if(!plain&&set.lights&&loose)for(const l of set.lights)lightUp(b,l,to===b?null:to);else if(!plain&&set.lights){lights(to,set.lights);for(const s of to.children)if(s.userData.light){b.userData.lights.push(s);if(s.userData.star)b.userData.stars.push(s)}}};
 add(b,g);
 for(const part of g.parts||[]){const o=new T.Group();o.matrixAutoUpdate=false;o.userData.part=part;pose(o.matrix,part,0);add(o,part);b.add(o);b.userData.moves.push(o)}
 // Does anything move here without a driver, or answer a touch?
 b.userData.opens=b.userData.moves.some(o=>opens(o.userData.part.move));
 lively(b);
 return b
}
export function stir(body,t){
 for(const o of body.userData.moves){pose(o.matrix,o.userData.part,t,body.userData.trip);o.matrixWorldNeedsUpdate=true}
 for(const s of body.userData.stars){const {r,phase}=s.userData||s,k=Math.max(0,Math.sin(t*1.7+phase*3));if(s.isSprite)s.scale.setScalar(r*2*k*k+.0001);else s.k=k*k}
}
export const eachMesh=(body,fn)=>body.traverse(m=>{if(m.isMesh)fn(m,m.userData.key)});
export function boundsOf(g,box=new T.Box3()){
 const one=new T.Box3(),m=new T.Matrix4();
 for(const key of ['solid','glass'])if(g[key])box.union(g[key].boundingBox);
 for(const part of g.parts||[])for(const key of ['solid','glass'])if(part[key])box.union(one.copy(part[key].boundingBox).applyMatrix4(pose(m,part,0)));
 return box
}
