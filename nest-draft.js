// What a finger changes in the building: rooms, walls, floors, doors and paint.
import {items,openings} from './nest-data.js?v=9befcf8629e4';
import {cell,deckOnly,edge,lotOf,roomsOf,storey} from './nest-rules.js?v=9befcf8629e4';
import {canCarry,inWay,layFloor,layRoom,layWall,reach,finishChanges,span,sweep,upstairsFalls,wallRun,wipe} from './nest-hands.js?v=9befcf8629e4';
import {floorBeside,freeWay,meetRoom,meetWall,openUp,pushWall,stretch} from './nest-joins.js?v=9befcf8629e4';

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
  if(ui.tool==='deck'&&!f){tone('error');toast('Sân thượng nằm trên tầng khác. Bấm nút T1 bên trái để lên tầng.');return null}
  const corner=p=>({x:Math.round(p.px),z:Math.round(p.pz)}),lot=lotOf(ui.level),hold=p=>({x:Math.min(lot.w/2-1,Math.max(-lot.w/2,p.x)),z:Math.min(lot.d/2-1,Math.max(-lot.d/2,p.z))}),knot=p=>({x:Math.min(lot.w/2,Math.max(-lot.w/2,p.x)),z:Math.min(lot.d/2,Math.max(-lot.d/2,p.z))});
  const rooms=roomsOf(ui.home,f,lot);let area=null,run=[],bad=false,shown='';app.closeReview();
  const show=now=>{
   // The outline changes when the finger reaches another square, not before.
   const at=ui.tool==='wall'?knot(corner(now)):hold(now),key=at.x+','+at.z;if(key===shown)return;shown=key;
   ui.scene.clearGuide();
   if(ui.tool==='wall'){
    const met=meetWall(ui.home,f,knot(corner(first)),knot(corner(now))),joined=met.ends.filter(p=>p.met).length;run=wallRun(met.a,met.b);bad=f>0&&run.some(([x,z,d])=>!canCarry(ui.home,f,{x1:x-(d?1:0),z1:z-(d?0:1),x2:x+1,z2:z+1})&&!canCarry(ui.home,f,{x1:x,z1:z,x2:x+1,z2:z+1}));
    for(const [x,z,d] of run)ui.scene.slab(d?x:x+.5,y+.45,d?z+.5:z,d?.16:1,.9,d?1:.16,bad);
    for(const p of met.ends)if(p.met)ui.scene.slab(p.x,y+.55,p.z,.3,1.1,.3,'join');
    sizeNote(run.length?run.length+' m · '+(joined===2?'nối cả hai đầu':joined?'còn hở một đầu':'chưa nối tường nào'):'')
   }else{
    area=span(hold(first),hold(now));let shared=[],small=false;
    if(ui.tool==='room'){
     const met=meetRoom(ui.home,f,area,rooms);if(canCarry(ui.home,f,met))({shared,...area}=met);
     small=area.x2-area.x1<2||area.z2-area.z1<2
    }
    bad=ui.tool==='erase'||!canCarry(ui.home,f,area);
    ui.scene.patch(area.x1,area.z1,area.x2,area.z2,y,bad);
    if(ui.tool==='room')for(const [x1,z1,x2,z2] of [[area.x1,area.z1,area.x2,area.z1],[area.x1,area.z2,area.x2,area.z2],[area.x1,area.z1,area.x1,area.z2],[area.x2,area.z1,area.x2,area.z2]])ui.scene.slab((x1+x2)/2,y+.45,(z1+z2)/2,Math.max(.12,x2-x1),.9,Math.max(.12,z2-z1),bad);
    for(const [x,z,d] of shared)ui.scene.slab(d?x:x+.5,y+.55,d?z+.5:z,d?.2:1,1.1,d?1:.2,'join');
    sizeNote((area.x2-area.x1)+' × '+(area.z2-area.z1)+' m'+(small?' · cần từ 2 × 2':shared.length?' · nối phòng bên':''))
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
    if(!moved&&ui.tool!=='tile'&&ui.tool!=='deck')return;
    if(bad){tone('error');toast('Tầng trên chỉ được nhô ra 1 ô so với tầng dưới.');return}
    if(['room','wall'].includes(ui.tool)&&deckOnly(ui.level,f)){tone('error');toast('Trên nóc chỉ làm được sân thượng. Chọn Sân thượng để lát nhé.');return}
    if(ui.tool==='deck'){if(!layDeck(f,area,rooms))return}
    else if(ui.tool==='room'){if(area.x2-area.x1<2||area.z2-area.z1<2){toast('Phòng cần rộng ít nhất 2 ô mỗi chiều.');return}layRoom(ui.home,f,area,{tile:tileFor(f,area),paper:0,face:outside()})}
    else if(ui.tool==='tile')layFloor(ui.home,f,area,tileFor(f,area,hold(first)));
    else{
     const key=ui.wallKey||'w0',needed=run.filter(p=>!ui.home.floors[f].walls.has(edge(...p))).length;
     if(needed>app.left(key)){toast('Cần thêm '+(needed-app.left(key))+' mảng kính.');return}
     if(!layWall(ui.home,f,run,Number(key.slice(1))))return
    }
    built('barn',0,true)
   }}
 }
 // An open floor with a railing. Rooms that stand there keep their own floor.
 function layDeck(f,area,rooms){
  const at=ui.home.floors[f].tiles,tile=tileFor(f,area),first=!ui.home.floors.some((q,i)=>i&&q.tiles.size&&!q.walls.size);let n=0;
  for(let x=area.x1;x<area.x2;x++)for(let z=area.z1;z<area.z2;z++)if(!at.has(cell(x,z))&&!rooms.at(x+.5,z+.5)?.inside){layFloor(ui.home,f,{x1:x,z1:z,x2:x+1,z2:z+1},tile);n++}
  if(!n){toast('Chỗ này đã có sàn rồi.');return false}
  if(first&&!ui.home.rail)ui.home.rail=1;
  return true
 }
 // New floor goes on with the one beside it, unless the player has chosen a pattern.
 const tileFor=(f,area,start)=>(ui.follow?floorBeside(ui.home,f,area,start):undefined)??Number(floorKey().slice(1));
 // A wall under the finger: pulled it moves with its room, touched it opens two
 // rooms into one. Nothing when no room begins there.
 function pull(e){
  const f=ui.scene.view.f,hit=ui.scene.wallAt(e.x,e.y);if(!hit)return null;
  const rooms=roomsOf(ui.home,f,lotOf(ui.level)),q=stretch(ui.home,f,hit.w,rooms),at=q&&ui.scene.onFloor(e.x,e.y,f,hit.y);if(!at)return null;
  app.closeReview();
  const k=q.d?'x':'z',from=at[k],y=f*storey+.03,low=q.walls[0][q.d?'z':'x'],high=low+q.walls.length,ways={},free=way=>ways[way]??=freeWay(ui.home,ui.level,q,way);
  let n=0,way=1,shown='';
  const show=(want,to)=>{
   way=to;const {most,met,why}=free(way),key=way+':'+want;if(key===shown)return;shown=key;n=Math.min(want,most);
   const line=q.line+way*n,mid=(low+high)/2,long=high-low;ui.scene.clearGuide();
   if(n)q.d?ui.scene.patch(q.line,low,line,high,y):ui.scene.patch(low,q.line,high,line,y);
   ui.scene.slab(q.d?line:mid,y+.55,q.d?mid:line,q.d?.2:long,1.1,q.d?long:.2,!n||met&&n===most?'join':false);
   const grows=!(way>0?q.b:q.a),both=q.a&&q.b;
   sizeNote(want>most?why:n?(both?'Dời tường ':grows?'Nới ':'Thu ')+n+' m'+(met&&n===most?' · nối phòng bên':''):both?'Kéo để dời tường, chạm để thông hai phòng':'Kéo để nới hoặc thu phòng')
  };
  show(0,1);
  return {move(e){const p=ui.scene.onFloor(e.x,e.y,f,hit.y);if(p){const by=p[k]-from;show(Math.round(Math.abs(by)),by<0?-1:1)}},
   cancel(){ui.scene.clearGuide();sizeNote('')},
   end(moved){
    ui.scene.clearGuide();sizeNote('');
    if(moved){if(n)built('barn',pushWall(ui.home,q,way,n,rooms));else if(free(way).most<1){tone('error');toast(free(way).why)}return}
    if(!openUp(ui.home,q)){toast('Kéo bức tường này để nới phòng. Muốn thông phòng thì chạm tường giữa hai phòng.');return}
    built('pan:cut');toast('Đã thông hai phòng.')
   }}
 }
 // The colour most outer walls have now, so that an extension matches.
 function outside(){
  const n={},f=Math.min(ui.scene.view.f,ui.home.floors.length-1);
  for(const g of [f,0]){const rooms=ui.scene.rooms(g);for(const w of ui.home.floors[g].walls.values())for(const [s,r] of [['a',rooms.where.get(w.d?(w.x-1+40)*100+w.z+40:(w.x+40)*100+w.z-1+40)],['b',rooms.where.get((w.x+40)*100+w.z+40)]])if(!r?.inside)n[w[s]]=(n[w[s]]||0)+1;if(Object.keys(n).length)break}
  return Number(Object.entries(n).sort((a,b)=>b[1]-a[1])[0]?.[0]||0)
 }
 // `away` pieces went to the store room before the rest is looked at.
 function built(sound,away=0,whole=false){
  if(upstairsFalls(ui.home,ui.level)){tone('error');toast('Tầng trên đang đứng trên chỗ này. Dọn tầng trên trước nhé.');adopt(JSON.parse(ui.last));return}
  const lost=sweep(ui.home,ui.level).length+away;ui.built=true;if(lost)toast(lost+(mine()?' món đồ đã được cất vào kho.':' món đồ mượn đã trả lại khách.'));
  ui.scene.refresh('walls','floors','items');tone(sound);app.stock(whole);done()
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
  const id=Number(key.slice(1)),joins=['one','line'].includes(how)&&ui.trial?.key===key&&(ui.trial.picked||app.short(key)>0)?ui.trial.spots:null;touched[k]=spot;
  if(joins){
   // Piece after piece joins the show. A second tap takes one off again.
   const had=joins.findIndex(q=>reach(ui.home,ui.level,k,how,q).some(([o,n])=>o===spot.o&&n===spot.n));
   if(had>=0&&dragged)return false;
   const spots=had>=0?joins.filter((_,i)=>i!==had):[...joins,spot];
   if(spots.length)tryOn(key,spots);else untry();
   tone('tab',1);return false
  }
  untry();
  const fresh=finishChanges(reach(ui.home,ui.level,k,how,spot),k,id);if(!fresh.length)return false;
  // More than there is: it is only put on show. What the finger did before stays.
  if(fresh.length>app.left(key)){done();tryOn(key,[spot]);tone('tab',1);return false}
  for(const [o,name,v,other,back] of fresh){if(other)o[other]=back;o[name]=v}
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
 return {draft,pull,surface,paintAt,hangDoor};
}
