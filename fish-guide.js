import {amount,unseen} from './resources.js?v=dd851ab2fa81';
import {glyph} from './scene-ui.js?v=dd851ab2fa81';
import {fishPower} from './fish-powers.js?v=dd851ab2fa81';
import {previewQueue} from './preview-queue.js?v=dd851ab2fa81';
import * as T from './three.module.min.js?v=dd851ab2fa81';
import {studio} from './models.js?v=dd851ab2fa81';
import {software} from './render.js?v=dd851ab2fa81';
import {swimmer,flat,reef} from './reef-models.js?v=dd851ab2fa81';
import {versus} from './versus.js?v=dd851ab2fa81';
import {gradeName} from './grade-name.js?v=dd851ab2fa81';
import {species,neededRank,needShells,rarity,waters,fieldNotes,hybrids,fishGrade,formName,level,fishBonus,fishUpgrade} from './aquarium.js?v=dd851ab2fa81';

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
 let bed;
 // `d-type-rank` is an ornament. All its ranks share one frame, so the picture
 // of the next rank also shows how much it grows.
 function ornament(type,rank){
  bed??=reef(kit,new T.Scene(),false,true);
  const root=bed.furnish([{x:0,z:0,type,rank}],1);
  root.position.set(0,1.53,.48);root.rotation.y=-.35;scene.add(root);
  camera.position.x=camera.position.y=0;
  camera.top=.92;camera.bottom=-.92;camera.right=.92*280/176;camera.left=-camera.right;
  camera.updateProjectionMatrix();renderer.render(scene,camera);scene.remove(root);
  return copy()
 }
 function copy(){
  const tile=canvas();
  tile.width=280;tile.height=176;tile.getContext('2d').drawImage(scratch,0,0,tile.width,tile.height);
  return tile
 }
 function picture(key){
  if(key[0]==='d')return ornament(...key.split('-').slice(1).map(Number));
  const [id,form,rare,mark]=key.split('-').map(Number);
  const model=swimmer(kit,scene,{id,form,rare,mark,key:0},false,true);
  model.root.rotation.set(flat(id)?1.1:id>=20&&id<=25&&id!==23?.38:.12,-.39,.09);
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
  model.dispose();
  return copy()
 }
 return {picture,dispose(){kit.dispose(scene);renderer.dispose()}}
}
// Sort views, preserving saved tank order and species IDs.
export const byRarity=(a,b)=>fishGrade(a)-fishGrade(b)||neededRank(a)-neededRank(b)||a-b;
// A species not met yet is its own black shape under a question mark, like the
// eggs on Đảo Pet.
export const mystery=id=>'<span class="unknownFish" role="img" aria-label="Chưa gặp">'+portrait(id)+'</span>';
export const discovered=(tank,id)=>tank.seen.includes(id);
// The album: every species under its rank, with how many have been met. Prices
// stay in the shop and on the page of each species.
export function indexPage(tank){
 const counts=new Map();
 for(const f of [...tank.fish,...tank.reserve])counts.set(f.id,(counts.get(f.id)||0)+1);
 const ids=species.map((_,id)=>id).sort(byRarity);
 const card=id=>{
  const n=counts.get(id),unknown=!discovered(tank,id);
  return '<button data-reef="species" data-tier="'+fishGrade(id)+'" data-id="'+id+'"'+(unknown?' class="unseen"':'')+'>'+
   (unknown?mystery(id):portrait(id))+'<b>'+gradeName(fishGrade(id),unknown?'Bí ẩn':species[id][0])+'</b><small>'+(n?'Đang nuôi '+n:unknown?'Chưa gặp':'Đã gặp')+'</small></button>'
 };
 return '<div class="indexHeading"><h3>Bộ sưu tập cá</h3><b>'+tank.seen.length+' / '+species.length+' loài</b></div>'+
  rarity.map((name,rank)=>{
   const list=ids.filter(id=>fishGrade(id)===rank);
   if(!list.length)return '';
   return '<div class="albumRank"><b>'+gradeName(rank,name)+'</b><small>'+list.filter(id=>discovered(tank,id)).length+'/'+list.length+'</small></div>'+
    '<div class="specimens">'+list.map(card).join('')+'</div>'
  }).join('')
}
export function speciesPage(tank,id,btn){
 const rank=neededRank(id),grade=fishGrade(id),pair=hybrids.find(p=>p[2]===id),owned=tank.fish.filter(f=>f.id===id);
 const shells=needShells(id),hidden=!discovered(tank,id);
 const parent=k=>'<span>'+(discovered(tank,k)?portrait(k)+gradeName(fishGrade(k),species[k][0]):mystery(k)+'Chưa gặp')+'</span>';
 return '<section class="speciesCard"><div class="portraitBay'+(hidden?' unseen':'')+'" data-tier="'+grade+'"><strong>'+gradeName(grade,hidden?'Loài bí ẩn':species[id][0],true)+'</strong>'+
  '<small>'+rarity[grade]+' · '+waters[rank]+'</small>'+(hidden?mystery(id):portrait(id))+'</div>'+
  '<div class="speciesWays">'+(hidden?'<p>Đón cá về bể để mở hồ sơ.</p>':'<p>'+fieldNotes[id]+'</p><p>'+fishPower(id).name+' · '+fishPower(id).label+'</p>')+
  '<div class="fishPrice"><b>Bể cấp '+(rank+1)+'<small>'+amount('pearl',species[id][1]||5,true)+(shells?' · '+amount('shell',shells,true):'')+'</small></b>'+btn('offer',rank>tank.rank?'Nâng bể ›':'Đến cửa hàng ›',id)+'</div>'+
  (pair?'<div class="parents">'+parent(pair[0])+'<i>+</i>'+parent(pair[1])+'</div>'+btn('pair','Lai tạo · Cấp 2',id):'')+
  tank.reserve.filter(f=>f.id===id).map(f=>'<small>#'+(f.key+1)+' · Bể phụ</small>').join('')+
  owned.map(f=>btn('select','#'+(f.key+1)+' · '+formName(id,f.form),f.key)).join('')+'</div></section>'
}
// `fold` tucks the upgrade away while the fish is hungry, so care comes first.
export function progression(tank,f,btn,preview,free,library,dive,fold){
 const plan=fishUpgrade(tank,f);
 const shown=preview&&plan?plan.form:f.form;
 const steps='<div class="evoSteps" role="img" aria-label="Bậc '+(f.form+1)+' trên 5">'+
  [0,1,2,3,4].map(stage=>'<i'+(stage<=f.form?' class="done"':'')+'></i>').join('')+'</div>';
 const now=fishBonus({id:f.id,form:f.form}),gain=plan?fishBonus({id:f.id,form:plan.form})-fishBonus(f):0;
 const needs=plan?[
  [glyph('book'),'Cấp',level(f),plan.need,''],
  [glyph('breed'),'Thân thiết',f.bond,plan.bond,'%'],
  [amount('pearl','',false),'Ngọc',tank.pearls,plan.cost,''],
  ...(plan.shells?[[amount('shell','',false),'Vỏ ốc',tank.shells,plan.shells,'']]:[])
 ]:[];
 const coins={'Ngọc':'pearl','Vỏ ốc':'shell'};
 const missing=needs.filter(([,,have,goal])=>have<goal);
 const reqs=needs.map(([icon,label,have,goal,unit])=>'<li class="'+(have>=goal?'ok':'short')+'" title="'+label+'">'+icon+'<span>'+(coins[label]?unseen(label):label)+
  '</span><b>'+Math.min(have,goal)+'/'+goal+unit+(have>=goal?' ✓':'')+'</b></li>').join('');
 // Name what is missing on the button itself. Shells come from one place only.
 const lack=missing.map(([,label,have,goal,unit])=>label==='Cấp'?'cấp '+goal:coins[label]?amount(coins[label],goal-have):goal-have+unit+' '+label.toLowerCase()).join(', ');
 const power=fishPower(f.id);
 const card=plan
  ?'<div class="fishEvolveCard"><div class="evoHead"><b>Nâng bậc</b><small>Bậc '+(f.form+1)+'/5</small></div>'+steps+
   versus({picture:portrait(f.id,f.form,f.rare,f.mark),name:formName(f.id,f.form)},{picture:portrait(f.id,plan.form,f.rare,f.mark),name:formName(f.id,plan.form)},[
    ['Thêm mỗi bữa',amount('pearl','+'+now),amount('pearl','+'+(now+gain))],...(plan.form===4?[['Tuyệt kỹ','Chưa có','✦ '+power.name]]:[])])+
   '<ul class="evoReqs" aria-label="Điều kiện nâng bậc">'+reqs+'</ul>'+
   btn('evolve',plan.available&&free?'Nâng lên '+formName(f.id,plan.form):lack?'Còn thiếu '+lack:'Đợi cá lặn về',f.key,!plan.available||!free,plan.form)+
   (plan.shells>tank.shells&&dive?btn('tab','Lặn biển kiếm vỏ ốc ›',3):'')+'</div>'
  :'<div class="fishEvolveCard maxed"><div class="evoHead"><b>✦ '+formName(f.id,4)+' · Bậc cao nhất</b><small>Bậc 5/5</small></div>'+steps+
   '<p class="powerNote">✦ '+power.name+' · '+power.label+'</p></div>';
 return '<div class="portraitBay" data-tier="'+fishGrade(f.id)+'"><strong>'+gradeName(fishGrade(f.id),(f.rare?'✦ ':'')+species[f.id][0],true)+' · #'+(f.key+1)+'</strong>'+
  '<small>Cấp '+level(f)+' · '+(preview?'Thử ':'')+formName(f.id,shown)+(shown?' · +'+fishBonus({id:f.id,form:shown})+' ngọc/bữa':'')+'</small>'+
  portrait(f.id,shown,f.rare,f.mark)+(library?btn('species','Tra loài',f.id):'')+
  (plan?btn('preview',preview?'‹ Hiện tại':'Xem thử ›'):'')+'</div>'+
  (fold?'<details class="evoFold"><summary>'+(plan?'Nâng bậc · Bậc '+(f.form+1)+'/5'+(plan.available?' · Đủ điều kiện':''):'Bậc cao nhất')+'</summary>'+card+'</details>':card)
}
