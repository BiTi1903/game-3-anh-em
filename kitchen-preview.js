import * as T from './three.module.min.js?v=8c9e1f82ed54';
import {studio} from './models.js?v=8c9e1f82ed54';
import {software} from './render.js?v=8c9e1f82ed54';
import {offscreen} from './preview-queue.js?v=8c9e1f82ed54';
import {food,height,radius,liquid} from './pantry-art.js?v=8c9e1f82ed54';
import {ingredient,specials} from './pantry.js?v=8c9e1f82ed54';

// Pictures of dishes and ingredients. The worker draws them from the same
// models. The page thread is the fallback, one picture per frame.
export function preview(canvas,o){
 const r=software(canvas,true,154000),scene=new T.Scene(),S=studio();
 const g=food(o);scene.add(g);g.rotation.y=-.44;
 const size=Math.max(radius(o)*1.13,height(o)*.72,.068);
 const cam=new T.OrthographicCamera(-size*1.18,size*1.18,size,-size,.01,20);
 cam.position.set(0,height(o)*.5+(o.kind==='cup'||o.kind==='part'&&height(o)>.2?1:4.2),3);
 cam.lookAt(0,height(o)*.5,0);
 // The renderer picks its own buffer size, so remember the first one.
 canvas.asked??=[canvas.width,canvas.height];
 r.setSize(...canvas.asked);r.render(scene,cam);
 S.dispose(scene);r.dispose()
}
const tile=(w,h)=>globalThis.document?Object.assign(document.createElement('canvas'),{width:w,height:h}):new OffscreenCanvas(w,h);
const pictures={
 'data-stock'(id){
  const c=tile(120,96);
  preview(c,{kind:'part',parts:[{id,amount:liquid(id)?650:40}]});return c
 },
 'data-meal'(n){
  const [,kind,size,style,needs]=specials[n],c=tile(172,150),parts=[];
  for(const [id,total] of Object.entries(needs)){
   const count=kind==='cup'||['icing','oil','cheese','sauce','blue','cheddar','parmesan','chocolate'].includes(id)?1:6;
   for(let j=0;j<count;j++){
    const a=j*Math.PI/3+parts.length*.06+id.length*1.3,r=count===1?0:size*(id==='berry'?.003:.006);
    parts.push({id,x:Math.cos(a)*r,z:Math.sin(a)*r,amount:total/count})
   }
  }
  preview(c,{kind,size,style,color:[0xff798e,0x489ff1,0x78ab35][n%3],parts,baked:1,lid:true});return c
 }
};
export const kitchenPicture=(type,key)=>pictures[type](key);

const done=new Map(),waiting=new Map();
let line=Promise.resolve();
const drawHere=(type,key)=>line=line.then(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(pictures[type](key)))));
function paint(canvas,type,key){
 const id=type+key;
 canvas.picture=id;
 function copy(image){
  // The same canvas may have been given another picture while this one was drawn.
  if(canvas.picture!==id)return;
  const g=canvas.getContext('2d');
  g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(image,0,0,canvas.width,canvas.height)
 }
 if(done.has(id))return copy(done.get(id));
 if(!waiting.has(id))waiting.set(id,Promise.resolve(offscreen(type,key)).then(image=>image||drawHere(type,key)).then(image=>{
  done.set(id,image);waiting.delete(id);return image
 }));
 waiting.get(id).then(copy)
}
export function paintStock(canvas,id){
 if(Object.hasOwn(ingredient,id))paint(canvas,'data-stock',id)
}
export const paintMeal=(canvas,n)=>paint(canvas,'data-meal',n);
