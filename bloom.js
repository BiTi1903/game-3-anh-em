import {present} from './frame-meter.js?v=b4621a977968';
import {pickups,effects} from './bloom-items.js?v=b4621a977968';
export {guide} from './bloom-items.js?v=b4621a977968';
export {newSeed} from './bloom-rules.js?v=b4621a977968';
import {bloom,blast,bloomWorld,bloomTick,bloomMaps,CRATE,ICE,CRACK,MUD} from './bloom-rules.js?v=b4621a977968';
import {portrait3d} from './doll.js?v=b4621a977968';
import {offscreen} from './preview-queue.js?v=b4621a977968';
import {frameBudget} from './frame-budget.js?v=b4621a977968';
import {highRefreshCap} from './render.js?v=b4621a977968';
import {paintLand,boardEdge,tone} from './bloom-scenery.js?v=b4621a977968';
import {decimal} from './format.js?v=b4621a977968';
import {symbol} from './symbols.js?v=b4621a977968';

const colors=['#21f6b8','#ff7581','#ffc545','#9daaff'];
const names=['Mơ','Thỏ','Mít','Đậu'];
function circle(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function tile(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
// A crate that breaks changes a tile or two. Given the tiles of the last paint,
// only those cells are drawn again. Rocks and bushes reach a little into the
// cells around them, so those are part of the repair.
function paintBoard(canvas,g,tileSize,before){
 const c=canvas.getContext('2d');
 if(!before){
  canvas.width=tileSize*g.w;canvas.height=tileSize*g.h;
  c.scale(tileSize,tileSize);
  paintCells(c,g,g.tiles.keys());return
 }
 for(const i of g.tiles.keys()){
  if(g.tiles[i]===before[i])continue;
  const x=i%g.w,y=Math.floor(i/g.w);
  c.save();c.beginPath();c.rect(x-1,y-1,3,3);c.clip();
  paintCells(c,g,[...g.tiles.keys()].filter(n=>Math.abs(n%g.w-x)<3&&Math.abs(Math.floor(n/g.w)-y)<3));
  c.restore()
 }
}
function paintCells(c,g,cells){
 cells=[...cells];
 const [,,,,sand,alt,rock,bush,petal]=bloomMaps[g.boom-1];
 for(const i of cells){
  const x=i%g.w,y=Math.floor(i/g.w);
  c.fillStyle=(x+y)%2?sand:alt;c.fillRect(x,y,1,1);
  if(i%3===1){
   circle(c,x+.25,y+.68,.034,'#46303929');
   circle(c,x+.34,y+.61,.022,'#46303929')
  }
 }
 for(const i of cells){
  const k=g.tiles[i];
  if(!k)continue;
  c.save();c.translate(i%g.w+.5,Math.floor(i/g.w)+.5);
  if(k!==MUD)tile(c,-.44,-.26,.93,.75,.26,'#37204035');
  if(k===1){
   tile(c,-.47,-.36,.94,.82,.2,tone(rock,-.5));
   tile(c,-.47,-.5,.94,.84,.2,tone(rock,-.16));
   tile(c,-.47,-.53,.94,.7,.2,rock);
   tile(c,-.41,-.49,.82,.5,.16,tone(rock,.24));
   tile(c,-.31,-.44,.42,.08,.04,tone(rock,.62));
   circle(c,.24,-.12,.05,tone(rock,-.1));circle(c,-.2,-.16,.035,tone(rock,-.1))
  }else if(k===CRATE){
   tile(c,-.46,-.46,.92,.94,.14,'#803f24');
   tile(c,-.4,-.42,.8,.76,.1,'#f5a440');
   tile(c,-.31,-.32,.62,.57,.05,'#ac5721');
   for(const angle of [-.78,.78]){
    c.save();c.rotate(angle);tile(c,-.43,-.09,.86,.14,.04,'#ffcd6a');c.restore()
   }
  }else if(k===ICE||k===CRACK){
   tile(c,-.45,-.44,.9,.92,.16,'#1877ba');
   tile(c,-.42,-.48,.84,.82,.14,'#9fefff');
   tile(c,-.35,-.4,.53,.12,.05,'#fff');
   if(k===CRACK){
    c.strokeStyle='#235293';c.lineWidth=.09;c.beginPath();c.moveTo(.2,-.47);
    c.lineTo(-.16,-.08);c.lineTo(.12,.01);c.lineTo(-.2,.34);c.stroke()
   }else{
    c.rotate(.8);tile(c,-.18,-.18,.36,.36,.04,'#43bffc')
   }
  }else if(k===MUD){
   c.fillStyle='#8d5129b0';c.beginPath();c.ellipse(-.03,.08,.46,.29,-.2,0,Math.PI*2);c.fill();
   circle(c,-.23,.03,.05,'#ffd698');circle(c,.12,.14,.07,'#734233')
  }else if(k===2){
   for(const [dy,size,color] of [[.07,.27,tone(bush,-.42)],[-.02,.25,bush],[-.08,.17,tone(bush,.22)]])for(let n=0;n<5;n++){
    const a=n*Math.PI*.4;
    circle(c,.22*Math.sin(a),dy+.2*Math.cos(a),size,color)
   }
   c.rotate(i*.35);
   for(let n=0;n<5;n++){
    c.rotate(Math.PI*.4);
    circle(c,0,-.19,.122,petal);circle(c,-.024,-.228,.039,'#fffa')
   }
   circle(c,0,0,.127,'#f99c37');circle(c,-.025,-.037,.085,'#fff590')
  }else if(pickups[k]){
   tile(c,-.44,-.48,.88,.88,.18,'#fff');
   tile(c,-.38,-.42,.76,.76,.14,pickups[k][1]);
   c.textAlign='center';c.fillStyle='#fff';c.font='bold .6px sans-serif';
   c.fillText(pickups[k][0],0,.1)
  }
  c.restore()
 }
}
export function mapMenu(act){
 return '<div class="bloomMaps">'+Object.entries(bloomMaps).map(([i,[label,w,h,sea]])=>
  act('bloomStart','<canvas aria-hidden="true" style="--sea:'+sea+'"></canvas><span>'+label+'<small>'+w+' × '+h+'</small></span>','light',i)).join('')+'</div>'
}
export function drawPreviews(root,seed){
 const boards=[...root.querySelectorAll('.bloomMaps canvas')],ticket=drawing={};
 // One map per frame. A second shuffle takes over from the first.
 function next(){
  const canvas=boards.shift();
  if(ticket!==drawing||!canvas?.isConnected)return;
  paintBoard(canvas,bloomWorld(+canvas.parentNode.dataset.id,[],seed),8);
  if(boards.length)requestAnimationFrame(next)
 }
 next()
}
let drawing;
export function bloomGame(){
 let game,opening,followed,stop,paused=false,sequence=0,dx=0,dy=0;
 // A portrait screen rotates the board clockwise, never the labels or controls.
 const localInput=()=>innerWidth<innerHeight?[dy,-dx,0,0,0,0,sequence]:[dx,dy,0,0,0,0,sequence];
 function startGame({members,me,owner,getPlayers,end,tone,map,seed}){
  stop?.();
  const team=members.slice();
  if(team.length===1)for(let i=1;i<4;i++)team.push({id:i,name:names[i],hero:i%2,look:[],bot:true});
  game=bloomWorld(map,team,seed);
  // The host's clock counts, also when it plays under newer numbers.
  opening=game.time;followed=false;
  const root=document.getElementById('battle'),board=document.createElement('canvas'),ctx=board.getContext('2d');
  board.id='bloomBoard';board.setAttribute('aria-label',bloomMaps[map][0]);root.classList.add('bloom');root.append(board);
  const hp=root.querySelector('#health'),timer=root.querySelector('#time');
  const button=document.createElement('button');button.id='bloomDrop';button.ariaLabel='Đặt bom';
  button.innerHTML='<svg viewBox="0 0 64 64"><path d="M34 23q-1-19 18-11" stroke="#402840" stroke-width="5" fill="none"/><circle fill="#302b58" cx="29" cy="37" r="21"/><circle fill="#8076bc" cx="22" cy="30" r="7"/><path fill="#fff5cb" d="M51 0l3 9 9 4-9 3-3 9-4-9-9-3 9-4z"/></svg>';
  root.append(button);
  const joy=root.querySelector('#touchMove'),knob=joy.querySelector('i');
  const abort=new AbortController();
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal});
  // Small squares are hard to read, so a large map on a small screen starts near
  // and follows the player. A tap on the glass keeps the other view.
  let chosen=null,zoomed=false;
  const zoom=document.createElement('button');
  zoom.id='bloomZoom';root.append(zoom);
  function view(near){
   if(near===zoomed&&zoom.firstChild)return;
   zoomed=near;zoom.innerHTML=symbol(near?'shrink':'zoom');zoom.ariaLabel=near?'Xem toàn bản đồ':'Phóng gần bản đồ'
  }
  on(zoom,'click',()=>{chosen=!zoomed;view(chosen);zoom.blur()});
  const keys=new Set();
  let pointer=null,frame,cache,boardSize=0,last=performance.now(),elapsed=0;
  function release(){
   keys.clear();dx=dy=0;pointer=null;joy.style.translate='';knob.style.transform=''
  }
  function steer(e){
   if(pointer?.id!==e.pointerId)return;
   const x=e.clientX-pointer.x,y=e.clientY-pointer.y,d=Math.max(1,Math.hypot(x,y));
   dx=d>7?x/d:0;dy=d>7?y/d:0;
   knob.style.transform='translate('+dx*66+'%,'+dy*66+'%)'
  }
  on(board,'pointerdown',e=>{
   if(pointer||e.clientX>innerWidth/3)return;
   const r=joy.getBoundingClientRect();
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
   joy.style.translate=(pointer.x-r.left-r.width/2)+'px '+(pointer.y-r.top-r.height/2)+'px';
   board.setPointerCapture(e.pointerId)
  });
  on(board,'pointermove',steer);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(board,event,e=>{if(pointer?.id===e.pointerId)release()});
  // Three seconds to find oneself on the map. The host holds the clock. A guest
  // counts along and stops as soon as the clock of the host runs.
  const count=root.querySelector('#count');
  let ready=3000,said='';
  function countIn(dt){
   ready=game.time<opening?0:Math.max(0,ready-dt);
   const text=ready?String(Math.ceil(ready/1000)):'';
   if(text!==said){said=text;count.textContent=text;if(text)tone('fx:count')}
  }
  const drop=()=>{if(!ready){sequence++;tone('bomb')}};
  on(button,'pointerdown',e=>{e.preventDefault();drop()});
  on(button,'click',e=>{if(e.detail===0)drop()});
  on(window,'keydown',e=>{
   if(document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,button'))return;
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)drop();return}
   keys.add(e.code);keyboard()
  });
  function keyboard(){
   const held=(a,b)=>+(keys.has(a)||keys.has(b));
   dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');dy=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
  }
  on(window,'keyup',e=>{if(keys.delete(e.code))keyboard()});
  on(window,'resize',release);on(window,'blur',release);on(document,'visibilitychange',release);
  const portraits=new Map(),positions=new Map(),faces=[];
  for(const p of team){
   const c=document.createElement('canvas');c.width=c.height=100;
   portraits.set(p.id,c);faces.push([c,p.hero,p.look||[]])
  }
  // The worker paints the players. Until then each one is a coloured disc.
  // Without a worker the page paints one face per frame.
  async function paintFaces(){
   for(const [c,hero,look] of faces){
    const image=await offscreen('data-look',JSON.stringify([hero,look,-.15,false]));
    if(abort.signal.aborted){image?.close();return}
    if(image){c.getContext('2d').drawImage(image,0,0,100,100);image.close();continue}
    await new Promise(resolve=>requestAnimationFrame(resolve));
    portrait3d(c,hero,look,false,true)
   }
  }
  paintFaces();
  const bg=document.createElement('canvas');
  const [title,cols,rows,sea]=bloomMaps[map];
  root.style.setProperty('--sea',sea);
  let oldTime,oldStatus;
  const scene=document.createElement('canvas');
  function coast(W,H,ratio,top){
   scene.width=Math.round(W*ratio);scene.height=Math.round(H*ratio);
   const c=scene.getContext('2d');c.scale(ratio,ratio);
   paintLand(c,W,H,map);
   if(W<H&&top>128){
    c.textAlign='center';c.fillStyle='#fffbdf';c.font='bold 19px Nunito';c.fillText(title,W*.5,(top+54)/2)
   }
  }
  const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let oldPower='',burning=0,hearts=null;
  const confetti=[];
  function draw(now,dt){
   const g=game,W=innerWidth,H=innerHeight,portrait=W<H;
   const w=portrait?rows:cols,h=portrait?cols:rows;
   // The board ends above the stick and the bomb, or between them.
   const hand=Math.max(66,Math.min(105,Math.min(W,H)*.16)),foot=portrait?Math.max(109,H*.06+hand+12):0,side=portrait?9:Math.max(75,W*.02+hand+8);
   const size=Math.min((W-side*2)/w,(H-(portrait?67+foot:65))/h);
   view(chosen??size<20.5);
   const local=g.p.find(p=>p.id===me);
   // Nothing left to steer once the player is out, so the controls step aside.
   if(root.classList.contains('spectating')===!!local?.hp)root.classList.toggle('spectating',!local?.hp);
   const follow=zoomed&&local?.hp;
   const k=Math.max(5,Math.floor(size*(follow?1.5:1)));
   const pos=follow&&positions.get(me);
   function offset(span,count,cell,shift,margin){
    const center=(span-count*k+shift)*.5;
    if(!pos||count*k<=span-2*margin)return Math.round(center);
    const target=span*.5-(cell+.5)*k;
    return Math.round(Math.min(margin+shift*.5,Math.max(span-count*k-margin+shift*.5,target)))
   }
   const ox=offset(W,w,pos&&(portrait?rows-1-pos[1]:pos[0]),0,side);
   const oy=offset(H,h,pos&&(portrait?pos[0]:pos[1]),portrait?67-foot:follow?56:42,portrait?88:40);
   const ratio=Math.min(document.body?.dataset?.graphics==='speed'?1:1.7,devicePixelRatio||1),unit=Math.ceil(k*ratio);
   if(board.width!==Math.round(W*ratio)||board.height!==Math.round(H*ratio)){board.width=Math.round(W*ratio);board.height=Math.round(H*ratio);coast(W,H,ratio,oy)}
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);ctx.drawImage(scene,0,0,W,H);
   const same=boardSize===unit&&cache?.length===g.tiles.length;
   if(!same||g.tiles.some((k,i)=>k!==cache[i])){paintBoard(bg,g,unit,same?cache:null);cache=g.tiles.slice();boardSize=unit}
   boardEdge(ctx,ox,oy,w*k,h*k,map);
   ctx.save();
   if(portrait){ctx.translate(ox+w*k,oy);ctx.rotate(Math.PI/2)}
   ctx.drawImage(bg,portrait?0:ox,portrait?0:oy,cols*k,rows*k);ctx.restore();
   const x=i=>ox+((portrait?rows-1-Math.floor(i/cols):i%cols)+.5)*k;
   const y=i=>oy+((portrait?i%cols:Math.floor(i/cols))+.5)*k;
   for(const b of g.bombs){
    if(b.left<=1050){
     const glow=reduce?.32:.35+.14*Math.cos(b.left*.022);
     for(const i of blast(g,b)){
      tile(ctx,x(i)-k*.46,y(i)-k*.46,k*.92,k*.92,k*.11,'rgba(255,52,63,'+glow+')');
      ctx.save();ctx.translate(x(i),y(i));ctx.rotate(.7854);
      tile(ctx,-k*.17,-k*.17,k*.34,k*.34,k*.045,'#88284b');
      tile(ctx,-k*.11,-k*.11,k*.22,k*.22,k*.03,'#fff1a1');ctx.restore()
     }
    }
    const u=x(b.cell),v=y(b.cell),r=k*(.35+.035*Math.sin(b.left*.022));
    circle(ctx,u,v+k*.095,r,'#46254270');
    circle(ctx,u,v,r,b.left<600?'#d33056':b.range>7?'#eb1c66':b.pierce?'#903bc1':'#282745');
    circle(ctx,u-r*.28,v-r*.29,.33*r,'#ffffff90');
    circle(ctx,u+r*.56,v-r,.15*k,'#ff7435');
    circle(ctx,u+r*.56,v-r,.085*k,'#fff982');
    if(!reduce){
     for(let j=0;j<5;j++){
      const a=now*.008+j*1.257,off=r*(.52+.24*Math.cos(now*.017));
      circle(ctx,u+r*.56+off*Math.cos(a),v-r+off*Math.sin(a),k*.041,'#fff599')
     }
    }
    for(let j=0;j<5;j++)circle(ctx,u+r*.29*Math.sin(j*1.257),v+r*.16+r*.29*Math.cos(j*1.257),r*.2,'#ff93bc');
    circle(ctx,u,v+r*.16,r*.2,'#ffed89');
    ctx.save();ctx.beginPath();ctx.lineWidth=Math.max(2,k*.074);ctx.strokeStyle=b.left<=1050?'#fff29a':'#9cfff4';
    ctx.arc(u,v,r*1.15,-Math.PI/2,Math.PI*(b.left*2/Math.max(bloom.fuse,b.left)-.5));ctx.stroke();
    if(b.left<1050&&k>=20){
     circle(ctx,u,v,k*.304,'#69213e');
     ctx.fillStyle='#fff8da';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.font='900 '+Math.max(10,k*.35)+'px Nunito';ctx.fillText(decimal(b.left/1000),u,v)
    }
    ctx.restore()
   }
   for(const b of g.flames){
    const u=x(b.cell),v=y(b.cell),r=k*.61*Math.min(1,b.left/190);
    const age=reduce?0:1-b.left/440;
    circle(ctx,u,v,r*1.32,'#ff587638');
    for(let j=0;j<6;j++){
     const a=age*1.4+j*1.047,d=r*.54;
     circle(ctx,u+d*Math.cos(a),v+d*Math.sin(a),r*.5,j%2?'#ff5176':'#ff7829');
     if(!reduce)circle(ctx,u+k*age*Math.cos(a),v+k*age*Math.sin(a),r*.071,'#fffabe')
    }
    circle(ctx,u,v,r*.75,'#ffbe37');circle(ctx,u,v,r*.46,'#ffffca')
   }
   for(const p of g.p){
    if(!p.hp||p.cloak&&p.id!==me)continue;
    const a=positions.get(p.id)||[p.cell%cols,Math.floor(p.cell/cols)],s=1-Math.exp(-dt/48);
    a[0]+=(p.cell%cols-a[0])*s;a[1]+=(Math.floor(p.cell/cols)-a[1])*s;positions.set(p.id,a);
    const u=ox+((portrait?rows-1-a[1]:a[0])+.5)*k,v=oy+((portrait?a[0]:a[1])+.5)*k;
    circle(ctx,u,v+k*.15,k*.45,'#31244175');circle(ctx,u,v+k*.12,k*.39,colors[p.id]);
    if(p.id===me){
     ctx.strokeStyle='#ffffa8';ctx.lineWidth=Math.max(2,k*.075);
     ctx.beginPath();ctx.ellipse(u,v+k*.14,k*.55,k*.32,0,0,Math.PI*2);ctx.stroke()
    }
    const r=k*1.63;
    if(p.shield){
     circle(ctx,u,v-k*.27,k*.79,'#5bdbff69');
     ctx.strokeStyle='#e6ffff';ctx.lineWidth=1.6;ctx.stroke()
    }
    if(p.rush)for(let j=0;j<3;j++)circle(ctx,u-k*(.17+.32*j),v+k*.1,k*.09,'#ffdf38');
    ctx.globalAlpha=p.cloak?.42:p.safe?.66+.26*Math.sin(now*.021):1;
    ctx.drawImage(portraits.get(p.id),u-r/2,v-r*.82-(p.move?Math.sin(now*.02)*k*.075:0),r,r);
    ctx.globalAlpha=1;
    if(g.time<opening-4000&&k<37){
     for(let j=0;j<p.hp;j++)circle(ctx,u+(j-(p.hp-1)/2)*5,v+k*.49,2.2,p.id===me?'#fffca6':'#ff8497');
     continue
    }
    if(!reduce)ctx.globalAlpha=k<37?Math.max(0,Math.min(1,(g.time-opening+4000)/700)):1;
    const label=team.find(q=>q.id===p.id)?.name||'';
    ctx.font='bold '+Math.max(12,Math.min(16,k*.44))+'px Nunito';ctx.textAlign='center';
    const len=Math.min(ctx.measureText(label).width+10,Math.max(65,k*3.5)),left=Math.max(3,Math.min(W-len-3,u-len/2));
    // Keep a name clear of the timer, chat and pause controls on short screens.
    const above=v-k*1.1-16;
    const labelY=above<Math.max(58,H*.02+46)?v+k*.56:above;
    tile(ctx,left,labelY,len,17,6,'#251c43db');ctx.fillStyle=p.id===me?'#ffed82':'white';ctx.fillText(label,left+len*.5,labelY+13,len-4);
    ctx.globalAlpha=1;
    const lives=Math.max(bloom.hp,p.hp);
    for(let j=0;j<lives;j++)tile(ctx,u+(j-lives/2)*k*.42+1,labelY+18,k*.42-2,4,2,j<p.hp?colors[p.id]:'#4b324c')
   }
   const self=g.p.find(p=>p.id===me),seconds=Math.ceil(g.time/1000);
   if(g.flames.length>burning)tone('fx:blast');
   burning=g.flames.length;
   if(hearts!==null&&self&&self.hp<hearts)tone('fx:hurt');
   hearts=self?.hp??null;
   if(self?.hp){
    const active=Object.keys(effects).filter(key=>self[key]);
    const power=[self.range,self.cap,...active].join();
    if(!reduce&&oldPower&&power!==oldPower){
     for(let i=0;i<12;i++)confetti.push({at:now,x:x(self.cell),y:y(self.cell),a:i*.524})
    }
    if(oldPower&&power!==oldPower)tone('fx:power');
    oldPower=power;
    while(confetti.length&&now-confetti[0].at>540)confetti.shift();
    for(const q of confetti){
     const t=(now-q.at)/540;
     circle(ctx,q.x+Math.sin(q.a)*k*t*1.4,q.y+(Math.cos(q.a)*1.3-1.4)*k*t,k*.09*(1-t),q.a<3?'#ffe472':'#98fff9')
    }
    const cols=portrait?3:1;
    active.forEach((key,i)=>{
     const [glyph,bg]=pickups[effects[key]],row=Math.floor(i/cols);
     const count=Math.min(cols,active.length-row*cols);
     const left=portrait?W*.5+(i%cols-count*.5)*46:10;
     const top=portrait?H-87+row*26:61+row*23;
     tile(ctx,left,top,44,21,7,bg);ctx.fillStyle='#fff';ctx.font='bold 13px Nunito';ctx.textAlign='center';
     ctx.fillText(glyph+(self[key]>1?' '+Math.ceil(self[key]/1000)+'s':''),left+22,top+15,40)
    })
   }
   const txt=self?.hp?'♥ '+self.hp+'  ✦ '+self.range+'  '+self.cap:'Xem trận';
   if(oldStatus!==txt){
    oldStatus=txt;
    if(self?.hp){
     hp.innerHTML='<span>♥ '+self.hp+'</span><span>✦ '+self.range+'</span><span>'+symbol('bomb')+self.cap+'</span>';
     hp.setAttribute('aria-label',self.hp+' tim, tầm nổ '+self.range+' ô, đặt được '+self.cap+' bom')
    }else{hp.textContent=txt;hp.removeAttribute('aria-label')}
   }
   if(oldTime!==seconds){timer.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');oldTime=seconds}
  }
  // Screens above 60 Hz get 60 pictures, which halves the work on them.
  const pacing=frameBudget({max:highRefreshCap(),floor:1,emergencyFloor:1});
  function loop(now){
   if(paused){last=now;frame=requestAnimationFrame(loop);return}
   if(!pacing.due(now)){frame=requestAnimationFrame(loop);return}
   const dt=Math.max(0,Math.min(250,now-last));last=now;
   if(ready)countIn(dt);
   else if(owner){
    const inputs=Object.fromEntries(getPlayers().map(p=>[p.id,p.ctrl]));inputs[me]=localInput();
    elapsed+=dt;
    while(elapsed>=40){bloomTick(game,inputs,40);elapsed-=40}
   }
   draw(now,dt);present(board,now);
   if(game.winner!==null){finish();return}
   frame=requestAnimationFrame(loop)
  }
  // The last picture stays behind the result until the screen is left.
  const stay=new AbortController();
  function finish(){
   cancelAnimationFrame(frame);abort.abort();release();root.classList.add('over');
   window.addEventListener('resize',()=>draw(performance.now(),0),{signal:stay.signal});
   end(game,team)
  }
  stop=()=>{
   stop=null;cancelAnimationFrame(frame);abort.abort();stay.abort();release();count.textContent='';hp.removeAttribute('aria-label');
   root.classList.remove('bloom','spectating','over');root.style.removeProperty('--sea');board.remove();button.remove();zoom.remove()
  };
  frame=requestAnimationFrame(loop)
 }
 return {startGame,stopGame:()=>stop?.(),pauseGame:v=>{paused=v},localInput,gameFrame:()=>game,
  receiveFrame(g){
   if(!game||g?.boom!==game.boom||g.seed!==game.seed||g.w!==game.w||g.h!==game.h||followed&&g.time>game.time||!Array.isArray(g.tiles)||g.tiles.length!==game.w*game.h||!Array.isArray(g.p)||!Array.isArray(g.bombs)||!Array.isArray(g.flames))return;
   if(g.p.every(p=>Number.isInteger(p?.id)&&game.p.some(q=>q.id===p.id))){
    if(!followed)opening=Math.max(g.time,1);
    followed=true;game=g
   }
  }}
}
