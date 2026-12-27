// Only an explicit look input changes yaw. Keep the whole avatar in the frustum
// by lifting the eye as the camera arm shortens near a wall.
// A cook who faces a bare wall or a window sees it from a step back.
const sight=1.4;
export function kitchenCamera(at,yaw,pitch,third,distance=2.58){
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 const wall=(limit,v,dir)=>Math.abs(dir)<1e-6?Infinity:(limit-Math.sign(dir)*v)/Math.abs(dir);
 if(!third){
  const front=Math.min(wall(5.6,at.x,-sin),wall(5,at.z,-cos)),behind=Math.min(wall(5.34,at.x,sin),wall(4.70,at.z,cos));
  const back=Math.max(0,Math.min(sight-front,behind));
  return {x:at.x+back*sin,y:1.63,z:at.z+back*cos,angle:pitch}
 }
 const reach=Math.max(2.18,Math.min(3.3,Number(distance)||2.58));
 const d=Math.max(0,Math.min(reach,wall(5.34,at.x,sin),wall(4.70,at.z,cos)));
 const tilt=Math.max(.29,Math.min(.92,pitch+.11));
 const y=Math.max(1.06+(reach-d)*.82,Math.min(3.65,1.06+(d+.67)*Math.tan(tilt)));
 return {x:at.x+d*sin,y,z:at.z+d*cos,angle:Math.atan2(y-1.06,d+.67)}
}
