// What a finger changes in the building: rooms, walls, floors, doors and paint.
import {items,openings} from './nest-data.js';
import {edge,lotOf,storey} from './nest-rules.js';
import {canCarry,inWay,layFloor,layRoom,layWall,reach,span,sweep,upstairsFalls,wallRun,wipe} from './nest-hands.js';

// Why a door or a window cannot go here, or '' when it can.
export function doorTrouble(home,f,w,id){
 const now=openings[w.o],hung=inWay(home,f,w,id);
 if(now&&!now.door!==!openings[id].door)return now.door?'Chỗ này đang là cửa ra vào. Gắn cửa sổ sang mảng tường trống, hoặc chọn Gỡ cửa trước.':'Chỗ này đang là cửa sổ. Gắn cửa ra vào sang mảng tường trống, hoặc chọn Gỡ cửa trước.';
 return hung?'Chỗ này đang treo '+items[hung.id].name.toLowerCase()+'. Dời món đó trước nhé.':''
}

export function nestDraft(app){
 const {ui,tone,toast,scope,touched,paints,mine,usable,floorKey,done,adopt,drawer,untry,tryOn,sizeNote}=app;
 const squareAt=(e,f=ui.scene.view.f)=>{const p=ui.scene.onFloor(e.x,e.y,f);return p&&{x:Math.floor(p.x),z:Math.floor(p.z),px:p.x,pz:p.z}};
 // Drawing on the ground.
 function draft(e){
  const f=ui.scene.view.f,y=f*storey+.03,first=squareAt(e);if(!first)return null;
  const corner=p=>({x:Math.round(p.px),z:Math.round(p.pz)}),lot=lotOf(ui.level),hold=p=>({x:Math.min(lot.w/2-1,Math.max(-lot.w/2,p.x)),z:Math.min(lot.d/2-1,Math.max(-lot.d/2,p.z))}),knot=p=>({x:Math.min(lot.w/2,Math.max(-lot.w/2,p.x)),z:Math.min(lot.d/2,Math.max(-lot.d/2,p.z))});
  let area=null,run=[],bad=false,shown='';
  const show=now=>{
   // The outline changes when the finger reaches another square, not before.
   const at=ui.tool==='wall'?knot(corner(now)):hold(now),key=at.x+','+at.z;if(key===shown)return;shown=key;
   ui.scene.clearGuide();
   if(ui.tool==='wall'){
    run=wallRun(knot(corner(first)),knot(corner(now)));bad=f>0&&run.some(([x,z,d])=>!canCarry(ui.home,f,{x1:x-(d?1:0),z1:z-(d?0:1),x2:x+1,z2:z+1})&&!canCarry(ui.home,f,{x1:x,z1:z,x2:x+1,z2:z+1}));
    for(const [x,z,d] of run)ui.scene.slab(d?x:x+.5,y+.45,d?z+.5:z,d?.16:1,.9,d?1:.16,bad)
   }else{
    area=span(hold(first),hold(now));bad=ui.tool==='erase'||!canCarry(ui.home,f,area);
    ui.scene.patch(area.x1,area.z1,area.x2,area.z2,y,bad);
    if(ui.tool==='room')for(const [x1,z1,x2,z2] of [[area.x1,area.z1,area.x2,area.z1],[area.x1,area.z2,area.x2,area.z2],[area.x1,area.z1,area.x1,area.z2],[area.x2,area.z1,area.x2,area.z2]])ui.scene.slab((x1+x2)/2,y+.45,(z1+z2)/2,Math.max(.12,x2-x1),.9,Math.max(.12,z2-z1),bad);
    sizeNote((area.x2-area.x1)+' × '+(area.z2-area.z1)+' m')
   }
  };
  show(first);
  return {move(e){const now=squareAt(e);if(now)show(now)},
   cancel(){ui.scene.clearGuide();sizeNote('')},
   end(moved){
    ui.scene.clearGuide();sizeNote('');
    if(ui.tool==='erase'){
     if(!moved){const hit=ui.scene.wallAt(e.x,e.y);if(hit){ui.home.floors[f].walls.delete(edge(hit.w.x,hit.w.z,hit.w.d));built('pan:cut')}else{const p=hold(first);wipe(ui.home,f,span(p,p),{tiles:true})&&built('pan:cut')}return}
     if(wipe(ui.home,f,area))built('pan:trash');return
    }
    if(!moved&&ui.tool!=='tile')return;
    if(bad){tone('error');toast('Tầng trên chỉ được nhô ra 1 ô so với tầng dưới.');return}
    if(ui.tool==='room'){if(area.x2-area.x1<2||area.z2-area.z1<2){toast('Phòng cần rộng ít nhất 2 ô mỗi chiều.');return}layRoom(ui.home,f,area,{tile:Number(floorKey().slice(1)),paper:0,face:outside()})}
    else if(ui.tool==='tile')layFloor(ui.home,f,area,Number(floorKey().slice(1)));
    else if(!layWall(ui.home,f,run,0))return;
    built('barn')
   }}
 }
 // The colour most outer walls have now, so that an extension matches.
 function outside(){
  const n={},f=Math.min(ui.scene.view.f,ui.home.floors.length-1);
  for(const g of [f,0]){const rooms=ui.scene.rooms(g);for(const w of ui.home.floors[g].walls.values())for(const [s,r] of [['a',rooms.where.get(w.d?(w.x-1+40)*100+w.z+40:(w.x+40)*100+w.z-1+40)],['b',rooms.where.get((w.x+40)*100+w.z+40)]])if(!r?.inside)n[w[s]]=(n[w[s]]||0)+1;if(Object.keys(n).length)break}
  return Number(Object.entries(n).sort((a,b)=>b[1]-a[1])[0]?.[0]||0)
 }
 function built(sound){
  if(upstairsFalls(ui.home,ui.level)){tone('error');toast('Tầng trên đang đứng trên chỗ này. Dọn tầng trên trước nhé.');adopt(JSON.parse(ui.last));return}
  const lost=sweep(ui.home,ui.level);if(lost.length)toast(lost.length+(mine()?' món đồ đã được cất vào kho.':' món đồ mượn đã trả lại khách.'));
  ui.scene.refresh('walls','floors','items');tone(sound);done()
 }
 // The wall side or the square of floor under the finger.
 function surface(e){
  if(paints()==='w'){const out=ui.scene.view.out,hit=ui.scene.wallAt(e.x,e.y,out?null:undefined);return hit&&{f:hit.f,o:hit.w,n:hit.side}}
  const f=ui.scene.view.f,p=squareAt(e),t=p&&ui.home.floors[f].tiles.get((p.x+40)*100+p.z+40);return t?{f,o:t,n:'id'}:null
 }
 // Paint what is under the finger and as much around it as the player chose. A
 // finish that nobody has bought is only put on show. True when something stays.
 function paintAt(e,dragged){
  const k=paints(),key=ui.skin[k],how=scope[k],spot=surface(e);if(!spot)return false;
  const id=Number(key.slice(1));touched[k]=spot;
  if(!usable(key)){
   let spots=[spot];
   if(['one','line'].includes(how)&&ui.trial?.key===key){
    // Piece after piece joins the show. A second tap takes one off again.
    const had=ui.trial.spots.findIndex(q=>reach(ui.home,ui.level,k,how,q).some(([o,n])=>o===spot.o&&n===spot.n));
    if(had>=0&&dragged)return false;
    spots=had>=0?ui.trial.spots.filter((_,i)=>i!==had):[...ui.trial.spots,spot]
   }
   if(spots.length)tryOn(key,spots);else untry();
   tone('tab',1);return false
  }
  untry();let n=0;
  for(const [o,name] of reach(ui.home,ui.level,k,how,spot))if(o[name]!==id){o[name]=id;n++}
  if(!n)return false;
  ui.scene.refresh(k==='w'?'walls':'floors');return true
 }
 function hangDoor(e){
  const hit=ui.scene.wallAt(e.x,e.y);if(!hit){toast('Chạm đúng vào một bức tường để gắn cửa.');return}
  const w=hit.w,id=Number(ui.skin.o.slice(1)),shown=ui.trial?.wall===w,no=text=>{tone('error');toast(text);drawer()};
  if(untry()&&shown){tone('tab',1);drawer();return}
  // The same door again takes it off, and so does Gỡ cửa for any of them.
  if(!id||w.o===id){if(!w.o){no('Mảng tường này chưa có cửa.');return}w.o=0;ui.scene.refresh('walls','items');tone('pan:cut');done();return}
  // A door is no window: neither takes the place of the other.
  const why=doorTrouble(ui.home,ui.scene.view.f,w,id);if(why){no(why);return}
  if(!usable(ui.skin.o)){tryOn(ui.skin.o,w);tone('tab',1);drawer();return}
  w.o=id;ui.scene.refresh('walls','items');tone('pan:lid');done()
 }
 return {draft,surface,paintAt,hangDoor};
}
