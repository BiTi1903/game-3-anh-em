import {fishPower} from './fish-powers.js?v=e7161ecd0560';
import {previewQueue} from './preview-queue.js?v=e7161ecd0560';
import * as T from './three.module.min.js?v=e7161ecd0560';
import {studio} from './models.js?v=e7161ecd0560';
import {software} from './render.js?v=e7161ecd0560';
import {swimmer} from './reef-models.js?v=e7161ecd0560';
import {species,neededRank,needShells,rarity,waters,fieldNotes,hybrids,formName,level,fishBonus,fishUpgrade} from './aquarium.js?v=e7161ecd0560';

export function portrait(id,form=0,rare=false,mark=0){
 const position=' style="background-position:'+id%5*25+'% '+Math.floor(id/5)*100/(Math.ceil(species.length/5)-1)+'%"';
 if(!form&&!rare&&!mark)return '<span class="specimen baseFish" aria-hidden="true"'+position+'></span>';
 return '<canvas class="specimen" width="280" height="176" aria-hidden="true"'+position+' data-specimen="'+id+'-'+form+'-'+Number(rare)+'-'+mark+'"></canvas>'
}
// Standard fish come from scripts/fish-atlas.mjs. Render individual forms on demand.
export function illustrations(book){
 let studio;
 const queue=previewQueue(book,'data-specimen',36,key=>(studio??=specimenStudio()).picture(key));
 book.addEventListener('close',queue.reset);
 return {draw:queue.update,dispose(){book.removeEventListener('close',queue.reset);queue.dispose();studio?.dispose()}}
}
export function specimenStudio(){
 const canvas=()=>globalThis.document?.createElement('canvas')??new OffscreenCanvas(280,176);
 const scratch=canvas(),renderer=software(scratch,true);
 const scene=new T.Scene(),kit=studio({compact:true});
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,12);
 camera.position.z=5;
 renderer.setSize(280,176);
 function picture(key){
  const [id,form,rare,mark]=key.split('-').map(Number);
  const model=swimmer(kit,scene,{id,form,rare,mark,key:0},false,true);
  model.root.rotation.set(id===9||id===28?1.1:id>=20&&id<=25&&id!==23?.38:.12,-.39,.09);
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
  const tile=canvas();
  tile.width=280;tile.height=176;tile.getContext('2d').drawImage(scratch,0,0,tile.width,tile.height);
  model.dispose();
  return tile
 }
 return {picture,dispose(){kit.dispose(scene);renderer.dispose()}}
}
export function indexPage(tank,btn,filter){
 const seen=id=>tank.seen.includes(id);
 const labels=['Tất cả','Đang nuôi','Chưa gặp','Thần thoại'];
 const count=id=>tank.fish.concat(tank.reserve).filter(f=>f.id===id).length;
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
 const shells=needShells(id);
 const parent=k=>'<span>'+portrait(k)+species[k][0]+'</span>';
 return '<section class="speciesCard"><div class="portraitBay" data-tier="'+rank+'"><strong>'+species[id][0]+'</strong>'+
  '<small>'+rarity[rank]+' · '+waters[rank]+'</small>'+portrait(id)+'</div>'+
  '<div class="speciesWays"><p>'+fieldNotes[id]+'</p><p>✦ '+fishPower(id).name+' · '+fishPower(id).label+'</p>'+
  '<div class="fishPrice"><b>Bể '+(rank+1)+'<small>'+(species[id][1]||5)+' ngọc'+(shells?' · '+shells+' vỏ ốc':'')+'</small></b>'+btn('offer','Chợ cá',id)+'</div>'+
  (pair?'<div class="parents">'+parent(pair[0])+'<i>+</i>'+parent(pair[1])+'</div>'+btn('pair','Lai tạo · Cấp 2',id):'')+
  tank.reserve.filter(f=>f.id===id).map(f=>'<small>#'+(f.key+1)+' · Bể phụ</small>').join('')+
  owned.map(f=>btn('select','#'+(f.key+1)+' · '+formName(id,f.form),f.key)).join('')+'</div></section>'
}
export function progression(tank,f,btn,preview,free,library){
 const plan=fishUpgrade(tank,f);
 const shown=preview&&plan?plan.form:f.form;
 const needs=plan?[level(f)<plan.need?'Cấp '+plan.need:'',f.bond<plan.bond?'Thân '+plan.bond+'%':''].filter(Boolean):[];
 return '<div class="portraitBay" data-tier="'+neededRank(f.id)+'"><strong>'+(f.rare?'✦ ':'')+species[f.id][0]+' · #'+(f.key+1)+'</strong>'+
  '<small>Cấp '+level(f)+' · '+rarity[neededRank(f.id)]+' · '+(preview?'Thử ':'')+formName(f.id,shown)+(shown?' · +'+fishBonus({id:f.id,form:shown})+' ngọc':'')+'</small>'+
  portrait(f.id,shown,f.rare,f.mark)+(library?btn('species','Tra loài',f.id):'')+
  (plan?btn('preview',preview?'‹ Hiện tại':'Xem thử ›'):'')+'</div>'+
  (plan?.form===4||shown===4?'<p class="powerNote">✦ '+fishPower(f.id).name+' · '+fishPower(f.id).label+'</p>':'')+
  (plan?'<div class="fishPrice"><b>'+formName(f.id,plan.form)+'<small>'+[...needs,plan.cost+' ngọc',plan.shells?plan.shells+' vỏ ốc':''].filter(Boolean).join(' · ')+'</small></b>'+
   btn('evolve','Nâng #'+(f.key+1),f.key,!plan.available||!free,plan.form)+'</div>':'')
}
