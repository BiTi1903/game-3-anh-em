// Small ready-made things: plants, bottles, cups, jewels and stars.
import * as T from './three.module.min.js?v=5042a92572b5';
import {brass,espresso,green,group,ivory,oat} from './model-colors.js?v=5042a92572b5';
import {brilliantCut} from './gem-cut.js?v=5042a92572b5';

export function modelProps(kit){
 const {shade,cyl,ball,label,ring,mesh,geo,compact,cached,materials,glow}=kit;
 function plant(p,x,y,z,s=1,c=ivory){
  const a=group(p,x,y,z);a.scale.setScalar(s);shade(a,0,.008,0,.72);
  cyl(a,0,.16,0,.21,.32,c,.155);cyl(a,0,.316,0,.22,.066,c);
  cyl(a,0,.355,0,.18,.01,espresso);
  for(let k=0;k<14;k++){
   const f=group(a);f.rotation.y=k*2.4;const b=group(f,0,.337,0);b.rotation.z=.32+(k%5)*.24;
   const h=.72-((k*7)%5)*.083;ball(b,0,h*.46,0,.112,h*.51,.045,[0x46882c,0x91bb39,0x299953,0x55aa37][k%4],8)
  }
  return a
 }
 function bottle(p,x,y,z,h,c,key=''){
  const b=group(p,x,y,z);b.scale.setScalar(h);
  shade(b,0,.005,0,.65);cyl(b,0,.33,0,.193,.64,c);ball(b,0,.63,0,.194,.12,.194,c);cyl(b,0,.815,0,.082,.22,c);
  cyl(b,0,.944,0,.104,.108,brass);cyl(b,0,.35,0,.195,.29,oat);
  if(key)label(b,0,.355,.199,.29,.17,key,'#713e32');
  else ball(b,0,.35,.195,.067,.083,.009,c)
 }
 function cup(p,x,y,z,s=1){
  const b=group(p,x,y,z);b.scale.setScalar(s);
  cyl(b,0,.15,0,.121,.3,ivory,.09);ring(b,0,.298,0,.121,.008,oat,true);
  cyl(b,0,.299,0,.111,.004,0xdeb996);cyl(b,0,.15,0,.116,.1,green,.104);
  ball(b,0,.15,.11,.033,.036,.008,oat);return b
 }
 const metal=l=>[0xffc145,0xc6e3ff,0xf39485,0xfff5e6,0x46345a][l?.[45]]||brass;
 function jewel(p,x,y,z,r,id,l,shine=true){
  const g=group(p,x,y,z),hue=[0,0x45dafa,0xff3475,0xa052fc,0x10ce89,0xffa52d,0xb0ecff][id]||0x47e5ff;
  ring(g,0,0,-r*.18,r*.94,r*.19,metal(l),false,20);
  for(const [px,py] of [[-.72,.72],[.72,.72],[-.72,-.72],[.72,-.72]])ball(g,px*r,py*r,r*.08,r*.17,r*.17,r*.17,metal(l),8);
  const stone=mesh(g,geo('crystal',()=>compact?new T.OctahedronGeometry(1):brilliantCut()),cached(materials,'jewel'+id,()=>new T.MeshPhongMaterial({color:hue,emissive:new T.Color(hue).multiplyScalar(.42),specular:0xffffff,shininess:180,flatShading:true})),0,0,0);
  stone.userData.inlay=true;
  stone.scale.set(r,r*(id===4?1.48:1.1),r*.82);stone.rotation.set(.17,.27,.17);
  ball(g,-r*.26,r*.3,(compact?.71:.8)*r,.21*r,.25*r,.09*r,glow(0xffffff),10).userData.inlay=true;
  ball(g,r*.24,-r*.24,.64*r,.11*r,.11*r,.06*r,glow(0xfff4d6),8).userData.inlay=true;
  if(shine){
   const glint=star(g,.68*r,.78*r,.72*r,r*.98,0xfffef7);
   glint.rotation.z=-.21
  }
  return g
 }
 const orb=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c);
 // Panels carry their trim on +z. Repeat it on the reverse of each panel, so
 // wings and fans are not blank when the player turns the character around.
 function bothSides(root){
  for(const panel of root.children)if(!panel.isMesh)for(const part of panel.children.slice()){
   if(part.position.z<.006||!part.isMesh&&!part.userData.twinkle)continue;
   const back=part.clone();
   back.position.z*=-1;
   back.quaternion.set(-part.quaternion.x,-part.quaternion.y,part.quaternion.z,part.quaternion.w);
   panel.add(back)
  }
 }
 function star(p,x,y,z,r,c){
  const g=group(p,x,y,z);
  const shape=geo('glint',()=>{
   const outline=new T.Shape();
   outline.moveTo(0,1);
   for(const [x,y] of [[-.17,.18],[-.78,0],[-.17,-.18],[0,-1],[.17,-.18],[.78,0],[.17,.18]])outline.lineTo(x,y);
   outline.closePath();
   const geometry=new T.ShapeGeometry(outline);
   // Explicit reverse faces for the CPU renderer, in the same draw call.
   const indices=Array.from(geometry.index.array);
   geometry.setIndex(indices.concat(indices.slice().reverse()));
   return geometry
  });
  mesh(g,shape,glow(c),0,0,0).scale.setScalar(r);
  g.userData.twinkle=g.userData.star=true;
  return g
 }
 return {plant,bottle,cup,metal,jewel,orb,bothSides,star}
}
