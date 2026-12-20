import {Vector3} from './three.module.min.js?v=b89edb9093db';

// Both views are orthographic and share the same camera angle. Their UV
// mapping therefore holds for every point, independent of its depth.
export function terrainWindow(view,source){
 const lo=new Vector3(-1,-1,0).unproject(view).project(source);
 const hi=new Vector3(1,1,0).unproject(view).project(source);
 if(Math.min(lo.x,lo.y)<-1.00001||Math.max(hi.x,hi.y)>1.00001)return;
 return {x:(lo.x+1)*.5,y:(lo.y+1)*.5,w:(hi.x-lo.x)*.5,h:(hi.y-lo.y)*.5}
}
