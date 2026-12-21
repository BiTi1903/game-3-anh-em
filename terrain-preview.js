import * as T from './three.module.min.js?v=8bf4472b77a7';
import {studio} from './models.js?v=8bf4472b77a7';
import {park} from './park.js?v=8bf4472b77a7';
import {buildIsland} from './pet-islands.js?v=8bf4472b77a7';
import {software} from './render.js?v=8bf4472b77a7';

// This module is only loaded by the preview worker on non-WebGL devices.
// Camera matrices include the care panel offset and the user's current zoom.
const tile=new OffscreenCanvas(1,1),renderer=software(tile,true,360000);
const kit=studio({compact:true,distant:true});
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,80);
let key,world,where;
export function landscape({area,rx,rz,rank,structures,width,height,t,atlas,view,projection}){
 const next=JSON.stringify([area,rx,rz,rank,structures,!!atlas]);
 try{
  if(next!==key){
   kit.clear(scene);key=null;
   where=park(scene,kit,structures,rx,rz);
   world=buildIsland(scene,kit,area,rx,rz,rank,false,atlas||{},true);
   key=next
  }
 }finally{atlas?.close()}
 camera.matrix.fromArray(view).decompose(camera.position,camera.quaternion,camera.scale);
 camera.projectionMatrix.fromArray(projection);
 world.animate(t);where.animate(t);
 renderer.setSize(width,height);
 renderer.render(scene,camera);
 return tile.transferToImageBitmap()
}
