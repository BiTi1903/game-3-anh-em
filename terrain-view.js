import {Vector3} from './three.module.min.js?v=32f6b3b0cc66';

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

// How an island is framed before any zoom, tilt or pan: the half height of the
// view, the island's radii and how far the world sits below the centre. The live
// camera and the waiting picture share it, so one replaces the other in place.
export function islandFrame(width,height,rank=1,tools=true){
 const aspect=width/height,expansion=1+.06*(rank-1),reach=Math.max(3.42,3.23/aspect)*expansion;
 // The palaces of the last two ranks need a little more sky.
 const half=reach*(aspect>1&&rank>3?1.03+.04*(rank-4):1)*(tools&&aspect>1&&height<430?1.06:1);
 // Leave room above the island for the fixed care card, even when closed. The
 // buttons under it take the bottom of a small screen: the front row of pets
 // stands with its feet above them.
 const bar=aspect>1?62:142,feet=2.49*Math.sin(defaultIslandPitch);
 return {half,rx:Math.min(6.15*expansion,reach*aspect*.87),rz:3.36*expansion,
  lift:tools?Math.min(.29+half*Math.min(.24,120/height),half*(1-2*bar/height)-feet):.29}
}
// The baked pictures of scripts/island-atlas.mjs, one for each island and rank,
// seen at the same tilt. `x` and
// `y` are half the width and height they cover and `up` raises their centre.
export const islandShots={
 tall:{name:'haven-',rx:2.81,rz:3.36,x:3.925,y:4.86,up:1.76,width:480,height:594},
 wide:{name:'haven-wide-',rx:5,rz:3.36,x:6.73,y:4.86,up:1.76,width:960,height:694}
};
// The coast and everything on it is placed at a multiple of the radii, so a
// picture stretched by the ratio of the radii lands on the same coast.
export function islandPicture(area,width,height,rank,tools,alive){
 const {half,rx,rz,lift}=islandFrame(width,height,rank,tools),unit=height/(2*half);
 const shot=islandShots[rx/rz>1.1?'wide':'tall'],w=2*shot.x*unit*rx/shot.rx,h=2*shot.y*unit*rz/shot.rz;
 return {src:'art/'+shot.name+area+'-'+(rank||1)+'.webp',width:w,height:h,
  left:(width-w)/2,top:(half+lift)*unit-h*(shot.y+shot.up)/(2*shot.y),
  // The open water around the coast, read from the finished scene.
  sea:(alive?(rank>4?freshSkies:freshSeas)[area]:rank>4?skies[area]:seas[area===3?1:0]).map(([rise,color])=>[color,(half+lift-rise*rz/3.36)*unit])}
}
const seas=[
 [[8,'#0074c2'],[5,'#239ec9'],[2,'#51bad0'],[-3.8,'#4db5d0'],[-5.2,'#2ea5cb']],
 [[8,'#000b62'],[5,'#003892'],[2,'#0251a3'],[-3.8,'#064da2'],[-5.2,'#003f97']]
];
// Rank 5 floats above the clouds, under the same colours as skyArt() paints.
const skies=[['#2f86dc','#6cc0f4','#c9efff'],['#4a7be0','#a08cf0','#ffc4e4'],['#d9567a','#ff9a62','#ffdf94'],['#140c4a','#3a2a94','#8a58c8']].map(([a,b,c])=>[[4.3,a],[-.5,b],[-5.5,c]]);
// The same for the moving sea and sky of island-air.js.
const freshSeas=[['#0087c6','#30afd6','#7bd7da','#70d2db','#3fb4d3'],['#27abc2','#58c9d2','#9adfdc','#b1e3e0','#80d3d0'],['#7e3082','#c34f89','#d9809a','#e5a58f','#d8708a'],['#160d85','#3c22b6','#4f8fe0','#5baee4','#3a48cc']].map(list=>list.map((color,i)=>[[8,5,2,-3.8,-5.2][i],color]));
const freshSkies=[['#3f92d8','#8fc8ee','#dbe6ea'],['#6f8ee0','#b4a8ea','#e2dae0'],['#c04a80','#e08a8a','#e3d1b4'],['#2a1660','#6a4aa8','#9a6bd2']].map(([a,b,c])=>[[4.3,a],[-.5,b],[-5.5,c]]);
// A scene that fills a tablet or a desktop window shows its scenery large enough
// for the rounder models and more pixels. On a phone only the animal the player
// brings close needs them, unless the player asked for high quality.
export const wideScene=(graphics,width=innerWidth,height=innerHeight)=>graphics==='detail'||width*height>=520000;
