import {previewQueue} from './preview-queue.js?v=f4138255a6f4';
import * as T from './three.module.min.js?v=f4138255a6f4';
import {studio} from './models.js?v=f4138255a6f4';
import {software} from './render.js?v=f4138255a6f4';
import {swimmer} from './reef-models.js?v=f4138255a6f4';
import {species,neededRank,needShells,rarity,waters,fieldNotes,hybrids,forms,level,fishBonus,fishUpgrade} from './aquarium.js?v=f4138255a6f4';

export const portrait=(id,form=0,rare=false,mark=0)=>!form&&!rare&&!mark?
 '<span class="specimen baseFish" aria-hidden="true" style="background-position:'+id%5*25+'% '+Math.floor(id/5)*50+'%"></span>':
 '<canvas class="specimen" width="280" height="176" aria-hidden="true" data-specimen="'+id+'-'+form+'-'+Number(rare)+'-'+mark+'"></canvas>';
// Standard fish come from scripts/fish-atlas.mjs. Render individual forms on demand.
export function illustrations(book){
 let studio;
 const queue=previewQueue(book,'data-specimen',36,key=>(studio??=specimenStudio()).picture(key));
 book.addEventListener('close',queue.reset);
 return {draw:queue.update,dispose(){book.removeEventListener('close',queue.reset);queue.dispose();studio?.dispose()}}
}
export function specimenStudio(){
 const scratch=document.createElement('canvas'),renderer=software(scratch,true);
 const scene=new T.Scene(),kit=studio({compact:true});
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,12);
 camera.position.z=5;
 renderer.setSize(280,176);
 function picture(key){
  const [id,form,rare,mark]=key.split('-').map(Number);
  const model=swimmer(kit,scene,{id,form,rare,mark,key:0},false,true);
  model.root.rotation.set(id===9?1.1:.08,-.28,.09);
  model.animate(.47,0);
  // The CPU preview has already applied bone transforms to the vertex buffer.
  // Read these positions directly to avoid skinning a second time for bounds.
  model.root.updateMatrixWorld(true);
  const box=new T.Box3(),point=new T.Vector3();
  model.root.traverse(m=>{
   if(!m.isMesh)return;
   const pos=m.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)box.expandByPoint(point.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld))
  });
  const h=Math.max((box.max.y-box.min.y)*.55,(box.max.x-box.min.x)*.35);
  camera.position.x=(box.min.x+box.max.x)/2;camera.position.y=(box.min.y+box.max.y)/2;
  camera.top=h;camera.bottom=-h;camera.left=-h*280/176;camera.right=-camera.left;
  camera.updateProjectionMatrix();renderer.render(scene,camera);
  const tile=document.createElement('canvas');
  tile.width=280;tile.height=176;tile.getContext('2d').drawImage(scratch,0,0,tile.width,tile.height);
  model.dispose();
  return tile
 }
 return {picture,dispose(){kit.dispose(scene);renderer.dispose()}}
}
export function indexPage(tank,btn,filter){
 const seen=id=>tank.seen.includes(id);
 const labels=['Tất cả','Đang nuôi','Chưa gặp','Thần thoại'];
 const count=id=>tank.fish.filter(f=>f.id===id).length;
 return '<div class="indexHeading"><h3>Thư viện cá</h3><b>'+tank.seen.length+' / '+species.length+' loài</b></div>'+
  '<div class="indexFilter">'+labels.map((label,i)=>btn('filter',label,i,filter===i)).join('')+'</div>'+
  '<div class="specimens">'+(species.map(([name],id)=>{
   const rank=neededRank(id),n=count(id);
   if(![true,n,!seen(id),rank===3][filter])return '';
   return '<button data-reef="species" data-tier="'+rank+'" data-id="'+id+'"><small>'+(n?n+' con':seen(id)?'Đã gặp':'Chưa gặp')+'</small>'+
    portrait(id)+'<b>'+name+'</b><em>'+rarity[rank]+'</em></button>'
  }).join('')||'<p>Đã gặp đủ mọi loài!</p>')+'</div>'
}
export function speciesPage(tank,id,btn){
 const rank=neededRank(id),pair=hybrids.find(p=>p[2]===id),owned=tank.fish.filter(f=>f.id===id);
 const home=waters[rank]+' · '+rarity[rank],shells=needShells(id);
 return '<div class="indexHeading">'+btn('tab','‹ Thư viện',5)+'<b>'+home+'</b></div>'+
  '<div class="fishSpot" data-tier="'+rank+'">'+portrait(id)+'<div><h3>'+species[id][0]+'</h3><p>'+fieldNotes[id]+'</p></div></div>'+
  '<p><b>Chợ cá</b> · Bể '+(rank+1)+' · '+(species[id][1]||5)+' ngọc'+(shells?' và '+shells+' vỏ ốc':'')+'</p>'+
  (pair?'<p><b>Lai tạo</b> · '+species[pair[0]][0]+' + '+species[pair[1]][0]+' từ cấp 2, bể '+(rank+1)+'.</p>':'')+
  '<div class="indexFilter">'+btn('offer','Đến chợ',id)+(pair?btn('pair','Lai tạo',id):'')+owned.map(f=>btn('select','#'+(f.key+1)+' · '+forms[f.form],f.key)).join('')+'</div>'
}
export function progression(tank,f,btn,preview,free){
 const plan=fishUpgrade(tank,f);
 const shown=preview&&plan?plan.form:f.form;
 return '<div class="fishSpot" data-tier="'+neededRank(f.id)+'">'+portrait(f.id,shown,f.rare,f.mark)+
  '<div><b>'+(shown!==f.form?'Xem thử · ':'')+forms[shown]+'</b><p>'+(shown?'+'+fishBonus({form:shown})+' ngọc/bữa<br>Lặn nhanh hơn '+shown*10+'%':'Cho ăn để tăng cấp và thân thiết.')+'</p>'+
  (plan?btn('preview',preview?'Xem hiện tại':'Xem bậc sau'):'<b>Đã đạt bậc cao nhất</b>')+'</div></div>'+
  (plan?'<article><b>'+forms[plan.form]+'<small>Cấp '+(level(f)>=plan.need?'✓':level(f)+'/'+plan.need)+' · Thân '+(f.bond>=plan.bond?'✓':f.bond+'/'+plan.bond)+'</small><small>'+plan.cost+' ngọc'+(plan.shells?' · '+plan.shells+' vỏ ốc':'')+'</small></b>'+
   btn('evolve','Nâng bậc',plan.form,!plan.available||!free)+'</article>':'')
}
