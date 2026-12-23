import {amount} from './resources.js?v=046799bbb8cd';
import {fishPower} from './fish-powers.js?v=046799bbb8cd';
import {previewQueue} from './preview-queue.js?v=046799bbb8cd';
import * as T from './three.module.min.js?v=046799bbb8cd';
import {studio} from './models.js?v=046799bbb8cd';
import {software} from './render.js?v=046799bbb8cd';
import {swimmer} from './reef-models.js?v=046799bbb8cd';
import {gradeName} from './grade-name.js?v=046799bbb8cd';
import {species,neededRank,needShells,rarity,waters,fieldNotes,hybrids,fishGrade,formName,level,fishBonus,fishUpgrade} from './aquarium.js?v=046799bbb8cd';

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
// Sort views, preserving saved tank order and species IDs.
export const byRarity=(a,b)=>fishGrade(a)-fishGrade(b)||neededRank(a)-neededRank(b)||a-b;
const mystery=id=>'<span class="unknownFish">'+portrait(id)+'<svg viewBox="0 0 24 24" aria-label="Chưa gặp" role="img"><path d="M6 11V8a6 6 0 1 1 12 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="10" width="18" height="13" rx="4" fill="currentColor"/><path d="M12 15v3" stroke="#344968" stroke-width="3" stroke-linecap="round"/></svg></span>';
export const discovered=(tank,id)=>tank.seen.includes(id);
export function indexPage(tank){
 const counts=new Map();
 for(const f of [...tank.fish,...tank.reserve])counts.set(f.id,(counts.get(f.id)||0)+1);
 return '<div class="indexHeading"><h3>Thư viện cá</h3><b>'+tank.seen.length+' / '+species.length+' loài</b></div>'+
  '<div class="specimens">'+species.map((_,id)=>id).sort(byRarity).map(id=>{
   const rank=fishGrade(id),n=counts.get(id),unknown=!discovered(tank,id);
   return '<button data-reef="species" data-tier="'+rank+'" data-id="'+id+'"'+(unknown?' class="unseen"':'')+'><small>'+(n?n+' con':unknown?'Chưa gặp':'Đã gặp')+'</small>'+
    (unknown?mystery(id):portrait(id))+'<b>'+gradeName(rank,unknown?'Bí ẩn':species[id][0])+'</b><em>'+rarity[rank]+'</em></button>'
  }).join('')+'</div>'
}
export function speciesPage(tank,id,btn){
 const rank=neededRank(id),grade=fishGrade(id),pair=hybrids.find(p=>p[2]===id),owned=tank.fish.filter(f=>f.id===id);
 const shells=needShells(id),hidden=!discovered(tank,id);
 const parent=k=>'<span>'+(discovered(tank,k)?portrait(k)+gradeName(fishGrade(k),species[k][0]):mystery(k)+'Chưa gặp')+'</span>';
 return '<section class="speciesCard"><div class="portraitBay'+(hidden?' unseen':'')+'" data-tier="'+grade+'"><strong>'+gradeName(grade,hidden?'Loài bí ẩn':species[id][0],true)+'</strong>'+
  '<small>'+rarity[grade]+' · '+waters[rank]+'</small>'+(hidden?mystery(id):portrait(id))+'</div>'+
  '<div class="speciesWays">'+(hidden?'<p>Đón cá về bể để mở hồ sơ.</p>':'<p>'+fieldNotes[id]+'</p><p>'+fishPower(id).name+' · '+fishPower(id).label+'</p>')+
  '<div class="fishPrice"><b>Bể cấp '+(rank+1)+'<small>'+amount('pearl',species[id][1]||5,true)+(shells?' · '+amount('shell',shells,true):'')+'</small></b>'+btn('offer','Chợ cá',id)+'</div>'+
  (pair?'<div class="parents">'+parent(pair[0])+'<i>+</i>'+parent(pair[1])+'</div>'+btn('pair','Lai tạo · Cấp 2',id):'')+
  tank.reserve.filter(f=>f.id===id).map(f=>'<small>#'+(f.key+1)+' · Bể phụ</small>').join('')+
  owned.map(f=>btn('select','#'+(f.key+1)+' · '+formName(id,f.form),f.key)).join('')+'</div></section>'
}
export function progression(tank,f,btn,preview,free,library){
 const plan=fishUpgrade(tank,f);
 const shown=preview&&plan?plan.form:f.form;
 const steps=[0,1,2,3,4].map(stage=>{
  const cls=stage<f.form?'done':stage===f.form?'now':plan&&stage===plan.form?'next':'';
  return '<span class="'+cls+'"><b>'+(stage<f.form?'✓':stage+1)+'</b><small>'+formName(f.id,stage)+'</small></span>'
 }).join('');
 const gain=plan?fishBonus({id:f.id,form:plan.form})-fishBonus(f):0;
 const reqs=plan?[
  '<span class="'+(level(f)>=plan.need?'ok':'short')+'">'+(level(f)>=plan.need?'✓ ':'')+'Cấp '+level(f)+'/'+plan.need+'</span>',
  '<span class="'+(f.bond>=plan.bond?'ok':'short')+'">'+(f.bond>=plan.bond?'✓ ':'')+'Thân '+f.bond+'/'+plan.bond+'%</span>',
  '<span class="'+(tank.pearls>=plan.cost?'ok':'short')+'">'+amount('pearl',plan.cost,false)+'</span>',
  ...(plan.shells?['<span class="'+(tank.shells>=plan.shells?'ok':'short')+'">'+amount('shell',plan.shells,false)+'</span>']:[])
 ].join(''):'';
 const power=fishPower(f.id);
 const card=plan
  ?'<div class="fishEvolveCard"><div class="evoHead"><b>Nâng bậc · '+formName(f.id,f.form)+' → '+formName(f.id,plan.form)+'</b><small>Bậc '+(f.form+1)+'/5</small></div>'+
   '<div class="evoSteps" aria-label="Tiến trình tiến hóa">'+steps+'</div>'+
   '<div class="evoGain"><span>Quyền lợi bậc sau: <b>+'+gain+' ngọc/bữa</b>'+(plan.form===4?' · Mở ✦ '+power.name+' ('+power.label+')':'')+'</span></div>'+
   '<div class="evoReqs">'+reqs+'</div>'+
   btn('evolve',plan.available&&free?'Nâng lên '+formName(f.id,plan.form)+' · #'+(f.key+1):'Chưa đủ điều kiện nâng #'+(f.key+1),f.key,!plan.available||!free,plan.form)+'</div>'
  :'<div class="fishEvolveCard maxed"><div class="evoHead"><b>✦ Đã đạt '+formName(f.id,4)+' tối đa</b><small>Bậc 5/5</small></div>'+
   '<div class="evoSteps" aria-label="Tiến trình tiến hóa">'+steps+'</div>'+
   '<p class="powerNote">✦ '+power.name+' · '+power.label+'</p></div>';
 return '<div class="portraitBay" data-tier="'+fishGrade(f.id)+'"><strong>'+gradeName(fishGrade(f.id),(f.rare?'✦ ':'')+species[f.id][0],true)+' · #'+(f.key+1)+'</strong>'+
  '<small>Cấp '+level(f)+' · '+(preview?'Thử ':'')+formName(f.id,shown)+(shown?' · +'+fishBonus({id:f.id,form:shown})+' ngọc':'')+'</small>'+
  portrait(f.id,shown,f.rare,f.mark)+(library?btn('species','Tra loài',f.id):'')+
  (plan?btn('preview',preview?'‹ Hiện tại':'Xem thử ›'):'')+'</div>'+card
}
