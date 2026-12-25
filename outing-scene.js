import {outing,outings} from './island-games.js?v=b056a73bb135';
import {group} from './models.js?v=b056a73bb135';
import {glyph} from './scene-ui.js?v=b056a73bb135';

// Collectibles and hit areas use the same world coordinates and camera.
// Only the active clue is animated. Shared geometry belongs to the island.
function token(kit,parent,area,order){
 const root=group(parent);
 const bead=(x,y,z,r,h,d,c)=>kit.ball(root,x,y,z,r,h,d,c,8);
 if(area===0){
  for(const s of [-1,1]){
   bead(s*.145,.08,0,.146,.19,.063,0xff6499).rotation.z=-s*.45;
   bead(s*.13,-.094,.018,.111,.088,.055,0xffb22e);
   bead(s*.2,.11,.064,.044,.053,.02,0xfff7bf)
  }
  bead(0,0,.062,.045,.176,.047,0x472851)
 }else if(area===1){
  for(let i=-2;i<=2;i++)bead(i*.083,.04,0,.076,.194,.071,i%2?0xf68083:0xffbc92).rotation.z=-i*.28;
  bead(0,-.095,.12,.12,.12,.12,0xfffbe8)
 }else if(area===2){
  const color=[0x62df85,0xffc72e,0xff604b][order];
  for(const s of [-1,1])bead(.09*s,0,0,.113,.22,.055,color).rotation.z=-s*.56;
  bead(0,-.085,.06,.025,.17,.022,0x633c37)
 }else{
  for(let i=0;i<5;i++){
   const a=i*Math.PI*.4;
   bead(.13*Math.sin(a),.13*Math.cos(a),0,.087,.18,.064,0xffc526).rotation.z=-a
  }
  bead(0,0,.06,.13,.13,.08,0xfff6b0)
 }
 kit.batch(root);return root
}
export function outingScene({host,kit,scene,camera,area,day,finished,cancel,follow}){
 const {path,hint}=outing(area,day),picked=new Set(),models=[];
 // Keep game pieces out of the terrain texture, including the first
 // frame after rotating the phone or switching resolution.
 const pieces=group(scene);pieces.visible=false;
 const layer=document.createElement('section');
 layer.className='fieldQuest';
 layer.innerHTML='<div class="trailTitle"><b></b><button type="button" aria-label="Về đảo">'+glyph('close')+'</button></div><div role="status"></div>';
 host.append(layer);
 const title=layer.querySelector('b'),message=layer.querySelector('[role=status]');
 const markers=[],targets=area===1?Array.from({length:9},(_,i)=>i):area===0?[path[0]]:path;
 let step=0,done=false;
 function draw(){
  title.textContent=outings[area]+' · '+(step+1)+' / '+path.length;
  message.textContent=hint
 }
 function choose(index){
  if(done||area!==0&&picked.has(index))return;
  const i=area===0?path[step]:index;
  follow(models[index].userData.anchor);
  if(i!==path[step]){
   if(area===1){
    picked.add(i);models[i].visible=false;markers[i].hidden=true;
    message.textContent='Vỏ trống · Thử chiếc khác nhé!'
   }else message.textContent='Tìm '+(area===3?'sao số '+(step+1):['lá xanh','lá vàng','lá đỏ'][step])+' nhé!';
   return
  }
  picked.add(i);
  if(++step===path.length){done=true;finished(area,path.join(''));return}
  if(area!==0){models[i].visible=false;markers[i].hidden=true}
  draw()
 }
 for(const i of targets){
  const obj=token(kit,pieces,area,path.indexOf(i)),button=document.createElement('button');
  obj.rotation.x=-.54;
  obj.userData.anchor=obj.position.clone();models[i]=obj;markers[i]=button;
  button.className='trailSpot';button.type='button';
  const order=path.indexOf(i);
  const name=area===3?'Sao '+(order+1):area===2?['Lá xanh','Lá vàng','Lá đỏ'][order]:area===1?'Vỏ ốc '+(i+1):'Bướm';
  button.setAttribute('aria-label',name);
  if(area===3)button.textContent=String(order+1);
  button.onclick=()=>choose(i);layer.append(button)
 }
 layer.querySelector('button').onclick=cancel;
 draw();
 const point=scene.position.clone(),forward=point.clone();
 return {
  hide(){pieces.visible=false},
  paint(t,rx,rz,width,height){
   pieces.visible=true;camera.getWorldDirection(forward);
   const scale=(camera.top-camera.bottom)/height/camera.zoom;
   for(const i of targets){
    const obj=models[i];if(!obj.visible)continue;
    const index=area===0?path[step]:i;
    const x=(index%3-1)*rx*.59,z=(Math.floor(index/3)-1)*rz*.68;
    // Move toward the orthographic camera without moving the hit target
    // or the ground destination. A large resident cannot hide a collectible.
    obj.userData.anchor.set(x,.39+.063*Math.sin(t*3+i),z);
    obj.position.copy(obj.userData.anchor).addScaledVector(forward,-4);
    obj.rotation.y=.27*Math.sin(t*3+i);
    obj.scale.setScalar(scale*(area===0?68:54));
    if(!area)obj.scale.x*=.78+.22*Math.cos(t*10);
    point.set(x,.39,z).project(camera);
    const px=Math.round(width*(point.x+1)/2);
    const py=Math.round(height*(1-point.y)/2);
    const marker=markers[i];
    if(marker.px===px&&marker.py===py)continue;
    marker.px=px;marker.py=py;
    marker.style.transform='translate('+px+'px,'+py+'px) translate(-50%,-50%)'
   }
  },
  dispose(){
   done=true;layer.remove();
   kit.clear(pieces);pieces.removeFromParent()
  }
 }
}
