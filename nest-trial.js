// A finish on trial. The home wears it at once, so that nobody buys a paper, a roof or a door from
// a small picture. The plan, the score and the save never learn of it.
import {openings} from './nest-data.js?v=0c5c727eaeac';
import {edge,sidesOf,storey,tally} from './nest-rules.js?v=0c5c727eaeac';
import {inWay,reach,finishChanges} from './nest-hands.js?v=0c5c727eaeac';

export function nestTrial(app){
 const {ui,tone,toast,find,scope,touched,paints,usable,done,side,hint,drawer}=app;
 // The home wears it at once, so that nobody buys a paper, a roof or a door from
 // a small picture. The plan, the score and the save never learn of it: `undo`
 // takes it off again, and buying or using it keeps what is on show.
 function untry(){
  if(!ui.trial)return false;
  const {undo,shows,look,from}=ui.trial;ui.trial=null;for(const back of undo.reverse())back();
  // The camera goes back, too, unless the player has moved it since.
  if(look&&['x','z','dist'].every(k=>ui.scene.goal[k]===look[k]))Object.assign(ui.scene.goal,from);
  ui.scene.refresh(...shows);return true
 }
 // The room the camera looks at, or the one closest to it.
 function roomInView(f){
  const {list,at}=ui.scene.rooms(f),{x,z}=ui.scene.goal,here=at(x,z);if(here?.inside)return here;
  const far=q=>Math.min(...q.cells.map(c=>Math.hypot(c[0]+.5-x,c[1]+.5-z)));
  return list.filter(q=>q.inside&&q.cells.length>1).sort((a,b)=>far(a)-far(b))[0]||null
 }
 // What the brush starts from before anybody has touched the home: the last thing
 // the finger was on while it is in sight, or else what stands closest.
 function startAt(k){
  const f=ui.scene.view.f,t=touched[k],here=ui.home.floors[f],{x,z}=ui.scene.goal,mid=o=>k==='w'?[o.d?o.x:o.x+.5,o.d?o.z+.5:o.z]:[o.x+.5,o.z+.5];
  if(t?.f===f&&(!t.from||Math.hypot(t.from.x-x,t.from.z-z)<1.5)&&(k==='w'?here.walls.get(edge(t.o.x,t.o.z,t.o.d)):here.tiles.get((t.o.x+40)*100+t.o.z+40))===t.o){
   const [a,b]=mid(t.o),p=ui.scene.screen(a,f*storey+(k==='w'?1.3:0),b),r=find('.nsView').getBoundingClientRect();if(p.front&&p.x>r.left&&p.x<r.right&&p.y>r.top&&p.y<r.bottom)return t
  }
  const room=roomInView(f),far=o=>{const [a,b]=mid(o);return Math.hypot(a-x,b-z)},close=list=>list.sort((a,b)=>far(a[0])-far(b[0]))[0];
  let best;
  if(k==='f')best=close((room?tilesOf(f,room):[...here.tiles.values()]).map(t=>[t,'id']));
  else{
   // Without a room any wall will do, on the side that faces the camera.
   const all=room?[...sidesOf(ui.home,f,room)]:[...here.walls.values()].map(w=>[w,Math[w.d?'sin':'cos'](ui.scene.goal.yaw)>0?'b':'a']),tall=all.filter(([w])=>ui.scene.tall(w));best=close(tall.length?tall:all)
  }
  return best?{f,o:best[0],n:best[1]}:null
 }
 // The outer walls are painted from outside, with the roof on.
 function facade(){
  const out=ui.tab!=='f'&&scope.w==='out';if(ui.scene.view.out===out)return false;
  ui.scene.set({out});ui.scene.frameHome(out?{pitch:.52,high:7}:{pitch:.86});side();return true
 }
 function rescope(s){
  const k=paints(),shown=ui.trial?.key===ui.skin[k];untry();scope[k]=s;facade();hint(k+':'+s);
  // What is on show grows or shrinks at once: that says best what a word means.
  if(shown||touched[k])tryOn(ui.skin[k]);
  tone('tab',1);drawer()
 }
 const tilesOf=(f,room)=>[...ui.home.floors[f].tiles.values()].filter(t=>ui.scene.rooms(f).at(t.x+.5,t.z+.5)===room);
 // A door or a window to change: the closest one of its kind that stands at full
 // height, or a bare wall with nothing on it.
 function openingInView(f,id){
  const door=!!openings[id].door,{x,z}=ui.scene.goal,far=w=>Math.hypot((w.d?w.x:w.x+.5)-x,(w.d?w.z+.5:w.z)-z);
  const walls=[...ui.home.floors[f].walls.values()].filter(w=>w.o!==id&&!inWay(ui.home,f,w,id)).sort((a,b)=>far(a)-far(b)),same=walls.filter(w=>w.o&&!!openings[w.o].door===door),bare=walls.filter(w=>!w.o);
  return same.find(ui.scene.tall)||bare.find(ui.scene.tall)||same[0]||bare[0]
 }
 // `at` is what the finger chose: places for papers and floors, a wall for doors.
 function tryOn(key,at){
  untry();
  const owned=usable(key),k=key[0],id=Number(key.slice(1)),f=ui.scene.view.f,undo=[];let wall=null;const set=(o,name,v)=>{if(o[name]===v)return;const was=o[name];undo.push(()=>{o[name]=was});o[name]=v};
  let shows,look=null,how='',spots=[],pieces=0;
  if(k==='r'){set(ui.home.roof,0,id);shows=['roof']}
  else if(k==='g'){set(ui.home,'ground',id);shows=['ground']}
  else if(k==='o'){
   const w=at||openingInView(f,id);if(!w){toast(ui.home.floors[f].walls.size?'Tầng này chưa có mảng tường trống để gắn.':'Dựng tường trước rồi gắn cửa nhé.');return}
   wall=w;
   // A near wall is cut away: walk around the home to see it.
   if(!ui.scene.tall(w))ui.scene.goal.yaw+=Math.PI;
   set(w,'o',id);shows=['walls','items'];look={x:w.d?w.x:w.x+.5,z:w.d?w.z+.5:w.z,dist:11}
  }else{
   how=scope[k];spots=at||[startAt(k)].filter(Boolean);if(!spots.length&&!['out','all'].includes(how)){toast(k==='w'?'Tầng này chưa có tường để xem thử.':'Tầng này chưa có sàn để xem thử.');return}
   const changes=finishChanges((spots.length?spots:[null]).flatMap(spot=>reach(ui.home,ui.level,k,how,spot)),k,id);
   pieces=changes.length;
   for(const [o,n,v,other,back] of changes){if(other)set(o,other,back);set(o,n,v)}
   shows=[k==='w'?'walls':'floors'];const room=how==='room'&&!at&&!owned&&roomInView(f);
   if(room){const n=room.cells.length,mid=i=>room.cells.reduce((sum,c)=>sum+c[i]+.5,0)/n;look={x:mid(0),z:mid(1),dist:12+Math.sqrt(n)*2}}
  }
  if(!undo.length)return;
  const {x,z,dist}=ui.scene.goal,from={x,z,dist};if(look){look.dist=Math.min(dist,look.dist);Object.assign(ui.scene.goal,look)}
  // Shown without a finger: it counts as touched until the camera goes elsewhere.
  if(how&&!at&&spots[0])touched[k]={...spots[0],from:{x:ui.scene.goal.x,z:ui.scene.goal.z}};
  ui.trial={key,wall,picked:!!at,undo,shows,look,from,scope:how,spots,count:pieces||undo.length,gain:ui.score?tally(ui.home,ui.level,ui.state).total-ui.score.total:0};ui.scene.refresh(...shows)
 }
 // What is on show stays: it was just bought, or it already belongs to the home.
 function wearTrial(){ui.trial=null;done()}
 // Roofs and ground change the whole home as soon as they are owned.
 function wear(key){untry();if(key[0]==='r'){ui.home.roof=[Number(key.slice(1)),ui.home.roof[1]];ui.scene.refresh('roof')}else{ui.home.ground=Number(key.slice(1));ui.scene.refresh('ground')}done()}
 return {untry,facade,rescope,tryOn,wearTrial,wear};
}
