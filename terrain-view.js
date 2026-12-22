import {Vector3} from './three.module.min.js?v=00fbd7007e0b';

export const minIslandZoom=.78;
export const minIslandPitch=.088,maxIslandPitch=.66,defaultIslandPitch=.66;

// A zoomed-out cache covers the entire remaining pinch. At closer distances
// leave a small border for pans, unless the care panel has its own framing.
export function terrainPadding(zoom,care){
 if(care)return 1;
 return zoom<1?zoom/minIslandZoom:zoom===1?1.18:1.12
}

// Both views are orthographic and share the same camera angle. Their UV
// mapping therefore holds for every point, independent of its depth.
export function terrainWindow(view,source){
 if(view.quaternion.angleTo(source.quaternion)>.00001)return;
 const lo=new Vector3(-1,-1,0).unproject(view).project(source);
 const hi=new Vector3(1,1,0).unproject(view).project(source);
 if(Math.min(lo.x,lo.y)<-1.00001||Math.max(hi.x,hi.y)>1.00001)return;
 return {x:(lo.x+1)*.5,y:(lo.y+1)*.5,w:(hi.x-lo.x)*.5,h:(hi.y-lo.y)*.5}
}

// Rotate screen drag coordinates into the island's horizontal plane.
export function panDelta(x,y,yaw,pitch=defaultIslandPitch){
 const along=y/Math.max(.18,Math.sin(pitch)),c=Math.cos(yaw),s=Math.sin(yaw);
 return [x*c+along*s,along*c-x*s]
}
