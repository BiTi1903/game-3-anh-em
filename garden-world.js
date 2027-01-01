import * as T from './three.module.min.js?v=0d1ad2426ba9';
import {crops,tierOf,potKey} from './farm.js?v=0d1ad2426ba9';
import {climate} from './farm-rules-day.js?v=0d1ad2426ba9';
import {sceneSurface,habitatBudget,frameGate} from './scene-surface.js?v=0d1ad2426ba9';
import {highRefreshCap,fineness,lowPower} from './render.js?v=0d1ad2426ba9';
import {present} from './frame-meter.js?v=0d1ad2426ba9';
import {spread,finish} from './steps.js?v=0d1ad2426ba9';
import {serverNow} from './clock.js?v=0d1ad2426ba9';
import {weave,gardenLooks} from './garden-light.js?v=0d1ad2426ba9';
import {potShape,cropShape} from './garden-plants.js?v=0d1ad2426ba9';
import {isle,pillow,cloudShape,farShape,birdShape,moteShape,sails,hub} from './garden-isles.js?v=0d1ad2426ba9';

// The garden of Đảo Mây in 3D, for the Unity app. It lies behind the buttons of
// farm-garden.js and changes nothing about them: every island stands where its row of
// buttons is, and the eye climbs as the row list scrolls. The web keeps the painted garden.
const {sin,cos,min,max,abs,PI}=Math,TAU=PI*2;
// The eye stands `away` from the pots and above the middle of the screen, looking level.
// The lens is shifted, so that on the line of the pots a step is as long as on the screen.
const away=19,near=1,far=70;
const ageOf=(p,now)=>{
 const left=p.ready-now;if(left<=0)return 'ripe';
 const age=1-left/max(1,p.start!=null?p.ready-p.start:crops[p.crop].seconds*1000);return age<.25?'shoot':age<.52?'leaves':age<.75?'bloom':'fruit'
};
const fruits=[0xff9a2e,0xff4a5a,0xffa21f,0xffe04a,0xb06cff,0xff5aa8,0xffdc6a,0xff5a46,0xffd02a,0xffb08a,0x7f9cff,0xffc4e0,0xff6af0,0x8ff4ff,0xff9a2a].map(c=>new T.Color(c));
const inks={gold:new T.Color(0xffd76a),white:new T.Color(0xffffff),earth:new T.Color(0x8a5230),leaf:new T.Color(0x8fe04a),drop:new T.Color(0x6fd4ff),mist:new T.Color(0xe4f2ff)};

export function gardenWorld(root,state,closed){
 const surface=sceneSurface(),{canvas}=surface,renderer=surface.acquire(302000),gate=frameGate(renderer),pacing=habitatBudget(renderer),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const simple=lowPower(),rich=!simple&&highRefreshCap()>=60&&document.body.dataset.graphics==='detail',fine=simple?.45:rich?1:.75;
 canvas.className='gardenWorld';canvas.setAttribute('aria-hidden','true');root.prepend(canvas);root.classList.add('world3d');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),looks=gardenLooks(simple),mats={},mat=name=>mats[name]??=looks[name](),shapes=new Set(),kept=new Map();
 // The lens is set by hand in lens().
 camera.updateProjectionMatrix=()=>{};
 const keep=g=>{shapes.add(g);return g},put=(parent,g,name,order=0)=>{const m=new T.Mesh(g,mat(name));m.renderOrder=order;m.frustumCulled=false;parent.add(m);return m};
 const shape=(key,make)=>{let g=kept.get(key);if(!g)kept.set(key,g=keep(make()));return g};
 let raf=0,job,close=false,over=false,width=0,height=0,size=1,foot=0,range=0,grove,time=0,built=false,skyAt='',layout='',rate=pacing.scale;
 const isles=[],plots=new Map(),wanted=[];
 looks.sea.net.value=finish(weave());
 put(scene,keep(new T.PlaneGeometry(2,2)),'heaven',9); // Last of all that is solid, so that only the open sky is painted.

 // ---- Sparks, drops and crumbs -----------------------------------------------------------
 const most=simple?120:260,spark=new T.BufferGeometry(),lists={};let turn=0;
 for(const [name,n] of [['position',3],['color',3],['born',4],['push',4],['mark',2]]){const a=lists[name]=new T.BufferAttribute(new Float32Array(most*4*n),n);if(name!=='mark')a.setUsage(T.DynamicDrawUsage);spark.setAttribute(name,a)}
 {const I=[];for(let i=0;i<most;i++){[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y],k)=>lists.mark.setXY(i*4+k,x,y));lists.born.setX(i*4,-99);I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}for(let i=0;i<most*4;i++)lists.born.setXYZW(i,-99,1,0,0);spark.setIndex(I)}
 keep(spark);const show=put(scene,spark,'sparks',6);show.visible=false;let shownTill=0;
 // Kinds: 0 a star, 1 a drop, 2 mist, 3 a crumb or a petal.
 function throwOne(x,y,z,kind,big,long,ink,vx,vy,vz,drop,wait=0){
  const i=turn++%most;for(let k=i*4;k<i*4+4;k++){lists.position.setXYZ(k,x,y,z);lists.color.setXYZ(k,ink.r,ink.g,ink.b);lists.born.setXYZW(k,time+wait,long,kind,big);lists.push.setXYZW(k,vx,vy,vz,drop)}
  shownTill=max(shownTill,time+wait+long)
 }
 function sent(){for(const k of ['position','color','born','push'])lists[k].needsUpdate=true}
 const effects={
  sow(x,y){for(let i=0;i<12;i++){const a=i*TAU/12;throwOne(x+cos(a)*.16,y+.5,.12+sin(a)*.12,3,.05+.03*(i%3),.75,i%3?inks.earth:inks.leaf,cos(a)*.9,1.5+.5*(i%2),sin(a)*.5,2.6)}for(let i=0;i<7;i++)throwOne(x+(i-3)*.12,y+.62,.4,0,.13,.8,inks.gold,(i-3)*.22,.85,.1,.2,.12+i*.03)},
  water(x,y){
   for(let i=0;i<7;i++)throwOne(x+(i-3)*.13,y+1.62+.09*(i%2)-.02*abs(i-3),.3,2,.2-.02*abs(i-3),1.5,inks.mist,(i-3)*.03,.05,0,0,i*.02);
   for(let i=0;i<16;i++)throwOne(x+((i*.618)%1-.5)*.85,y+1.66,.34+.2*((i*.37)%1),1,.075,.52,inks.drop,0,-.7,0,2.6,.18+i*.05);
   for(let i=0;i<8;i++){const a=i*TAU/8;throwOne(x+cos(a)*.3,y+.5,.35+sin(a)*.2,0,.1,.6,inks.drop,cos(a)*.35,.6,.1,.5,.7+i*.05)}
  },
  pick(x,y,crop){const ink=fruits[crop]||inks.gold;for(let i=0;i<14;i++){const a=i*TAU/14;throwOne(x+cos(a)*.15,y+.85,.35,i%2?0:3,i%2?.2:.075,.95,i%2?inks.gold:ink,cos(a)*1.5,1.1+sin(a)*1.2,.3,1.1)}throwOne(x,y+.85,.4,0,.95,.5,inks.white,0,0,0,0)},
  ripe(x,y,crop){for(let i=0;i<9;i++){const a=i*TAU/9;throwOne(x+cos(a)*.42,y+.9+sin(a)*.42,.45,0,.17,.9,i%2?inks.gold:fruits[crop]||inks.white,cos(a)*.3,sin(a)*.3+.15,0,0,i*.05)}},
  rare(x,y){const i=(time*10|0)%7;for(let k=0;k<2;k++){const a=(i+k*3.5)*TAU/7;throwOne(x+cos(a)*.5,y+.95+sin(a*2)*.4,.42,0,.17,1.1,inks.gold,0,.22,0,0)}}
 };

 // ---- Where everything stands --------------------------------------------------------------
 // Reads the places of the buttons once, after the page has laid them out anew.
 function measure(){
  if(over||!grove?.isConnected)return;
  const box=canvas.getBoundingClientRect(),rows=[...grove.querySelectorAll('.cloudRow')].reverse();
  if(!box.width||!box.height||!rows.length)return;
  const first=rows[0].getBoundingClientRect(),tight=min(1,first.height*.455*3.0769/first.width);
  const lane=max(first.width*.045,first.width*(1-tight)/2),pad=Math.round(lane)+'px';
  if(grove.style.getPropertyValue('--lane')!==pad)grove.style.setProperty('--lane',pad);
  const cells=rows[0].querySelectorAll('[data-farm=plot]'),a=cells[0]?.getBoundingClientRect(),b=cells[2]?.getBoundingClientRect(),step=a&&b?(b.left-a.left)/2:first.width*.29;
  size=max(20,min(step/1.5,first.height/3));
  width=box.width;height=box.height;range=grove.scrollHeight-grove.clientHeight;
  const middle=x=>(x-box.left-width/2)/size,line=r=>r.bottom-r.height*.45+grove.scrollTop,zero=line(first);
  foot=(zero-box.top-height/2)/size;
  for(const [n,row] of rows.entries()){
   const q=isles[n]??=islandAt(n),r=row.getBoundingClientRect(),asleep=row.classList.contains('sleeping');
   q.group.position.set(a&&b?middle((a.left+b.right)/2):middle(r.left+r.width/2),(zero-line(r))/size,0);
   q.here=true;if(q.asleep!==asleep){q.asleep=asleep;q.stale=true}
   const buttons=[...row.querySelectorAll('[data-farm=plot]')];
   for(const [k,el] of buttons.entries()){
    const i=+el.dataset.index,key=n+'/'+k,c=el.getBoundingClientRect();let p=plots.get(key);if(!p){plots.set(key,p={key,n,group:new T.Group(),pot:null,crop:null,look:'',plant:'',pop:9,bounce:9,wet:0});scene.add(p.group)}
    if(p.i!==i){p.i=i;p.plant='';p.was=undefined}
    p.group.position.set(middle(c.left+c.width/2),q.group.position.y,0)
   }
  }
  isles.forEach((q,n)=>{q.here=n<rows.length});close=rows.length>1&&isles[1].group.position.y<3.7;isles.forEach(nestle);
  const ratio=min(devicePixelRatio||1,simple?1.25:2,Math.sqrt((rich?1.9e6:1.2e6)/(width*height)))*rate*(renderer.cpu?1:fineness()),now=[width,height,ratio].join();
  if(layout!==now){layout=now;renderer.setDrawingBufferSize(width,height,ratio)}
  lens();sync();begin()
 }
 function lens(){
  const w=width/2/size,h=height/2/size,up=7.2+h*.12,k=near/away;
  camera.projectionMatrix.makePerspective(-w*k,w*k,(h-up)*k,(-h-up)*k,near,far);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.userData.up=up;looks.sea.frame.value.z=w;looks.sea.frame.value.w=h
 }
 // On a low screen the rows stand close, so the clouds under an island move behind the crops of the row below.
 function nestle(q){q.cloud?.position.set(0,close?.4:0,close?-1.8:0)}
 function islandAt(n){const group=new T.Group();scene.add(group);return {n,group,stale:true,rise:9}}

 // ---- Growing the scene ----------------------------------------------------------------------
 // What is nearest to the eye comes first. Each part shows as soon as it is ready.
 function* build(){
  const order=()=>isles.filter(q=>q.here&&q.stale).sort((a,b)=>abs(a.group.position.y-eyeAt())-abs(b.group.position.y-eyeAt()))[0];
  for(let q;q=order();){
   q.stale=false;const made=yield* isle(q.n,fine,q.asleep);yield;
   const cloud=pillow(q.n,fine*.7,q.asleep);yield;
   for(const m of [...q.group.children])drop(m);
   put(q.group,keep(made.solid),'solid');q.cloud=put(q.group,keep(cloud),'cloud');nestle(q);if(made.water)put(q.group,keep(made.water),'water',2);
   if(q.n===0&&!q.asleep){q.mill=put(q.group,shape('sails',()=>sails(fine)),'solid');q.mill.position.set(...hub);q.mill.rotation.x=-.05}
   q.rise=built||reduced.matches?9:0;yield true
  }
  if(built)return;
  const list=[];for(let y=-5,i=0;y<27;y+=simple?3.1:2.1,i++)list.push([((i*.618)%1-.5)*30,y,-5.5-9*((i*.377)%1),1.1+1.1*((i*.71)%1),.05+.09*((i*.53)%1)]);
  for(let i=0;i<7;i++)list.push([(i-3)*4.6+sin(i*4),-5.7-.35*(i%3),-3.5-1.6*(i%3),2.7+.5*sin(i*3),.03]);yield;
  // In storeys, so that only those near the eye are drawn.
  for(let y=-9;y<27;y+=6){const near=list.filter(c=>c[1]>=y&&c[1]<y+6);if(!near.length)continue;const m=put(scene,keep(cloudShape(near,fine*.55)),'cloud');floors.push([m,y-1.5,y+7.5]);yield true}
  put(scene,keep(farShape(fine,22)),'solid');yield true;
  if(!reduced.matches){birds=put(scene,keep(birdShape()),'solid');put(scene,keep(moteShape(simple?36:rich?110:70)),'motes',5)}
  built=true
 }
 let birds;const floors=[];
 function drop(m){m.removeFromParent();if(![...kept.values()].includes(m.geometry)&&shapes.delete(m.geometry))m.geometry.dispose()}
 function begin(){if(!job&&(!built||isles.some(q=>q.here&&q.stale)))job=spread(build(),()=>{job=null;if(isles.some(q=>q.here&&q.stale))begin()},fail,simple?6:9)}
 function fail(e){job=null;console.error(e);dispose();closed()}

 // ---- What grows in the pots -----------------------------------------------------------------
 function sync(){
  const f=state(),now=serverNow();
  for(const p of plots.values()){
   const seat=f.plots[p.i];p.group.visible=p.n<isles.length&&isles[p.n].here&&p.i<f.plots.length;if(!p.group.visible)continue;
   const pot=f.pots[potKey(f,p.i)]||{},wet=!!seat?.watered&&seat.ready>now,look=[tierOf(f,p.i),pot.style||0,pot.rank||0,wet?1:0].join(),age=seat?ageOf(seat,now):'',plant=seat?seat.crop+'/'+age:'';
   const old=p.was,{x,y}=p.group.position;
   if(old!==undefined&&isles[p.n].rise>1){
    if(seat&&(!old||old.start!==seat.start||old.crop!==seat.crop)){if(old&&old.ready<=now)effects.pick(x,y,old.crop);effects.sow(x,y);p.bounce=0;sent()}
    else if(old&&!seat){effects.pick(x,y,old.crop);p.bounce=0;sent()}
    else if(seat&&wet&&!old.wet){effects.water(x,y);p.bounce=-.35;sent()}
    else if(age==='ripe'&&p.age!=='ripe'){effects.ripe(x,y,seat.crop);sent()}
   }
   p.was=seat?{start:seat.start,crop:seat.crop,ready:seat.ready,wet}:null;p.age=age;p.rare=!!seat?.rare;
   if(p.look!==look){p.look=look;want(p,'pot',look)}
   if(p.plant!==plant){p.fresh=old!==undefined;p.plant=plant;want(p,'crop',plant)}
  }
 }
 // One new shape in each picture, so that a harvest of all pots does not stop the game.
 function want(p,part,key){const i=wanted.findIndex(q=>q.p===p&&q.part===part);if(i>=0)wanted.splice(i,1);wanted.push({p,part,key})}
 function grow(){
  for(let made=0;wanted.length&&made<1;){
   const {p,part,key}=wanted.shift();let g=null;
   if(key){const id=part+key;if(!kept.has(id))made++;g=shape(id,()=>{if(part==='crop'){const [crop,age]=key.split('/');return cropShape(+crop,age,fine)}const [floor,style,rank,wet]=key.split(',').map(Number);return potShape(floor,{style,rank},!!wet,fine)})}
   const m=p[part];if(!g){if(m)m.visible=false}else if(m){m.geometry=g;m.visible=true}else p[part]=put(p.group,g,'solid');
   if(part==='crop'&&g)p.pop=p.fresh&&!reduced.matches?0:9
  }
 }

 // ---- Every picture ----------------------------------------------------------------------------
 const eyeAt=()=>foot-(grove?.isConnected?grove.scrollTop:range)/size;
 const spring=t=>t>=1?1:1-Math.exp(-6*t)*cos(t*11);
 function weather(level){
  const sky=climate(serverNow()),key=level.toFixed(2)+sky.name+sky.night;if(skyAt===key)return;skyAt=key;looks.set(level,sky)
 }
 function frame(now){
  raf=requestAnimationFrame(frame);
  if(document.hidden||!canvas.isConnected||!width||root.querySelector('.farmPopup[open]'))return;
  if(gate.busy())return;
  const dt=pacing.due(now);if(!dt)return;
  if(rate!==pacing.scale){rate=pacing.scale;measure()}
  if(!reduced.matches)time+=dt;else if(shownTill>time)time+=dt;
  grow();
  const middle=eyeAt(),high=height/2/size,rows=isles.filter(q=>q.here).length,step=rows>1?isles[1].group.position.y||1:1,{frame:seen,clock}=looks.sea;
  clock.value=time;seen.value.y=middle;weather(max(0,min(rows-1,(middle-foot+range/size)/step)));
  camera.position.set(0,middle+camera.userData.up,away);
  for(const q of isles){
   q.group.visible=q.here&&q.group.position.y-middle<high+3&&q.group.position.y-middle>-high-2.6;if(!q.group.visible)continue;
   if(q.rise<2){q.rise+=dt*1.15;const k=max(.001,spring(q.rise));q.group.scale.set(.75+.25*k,k,.75+.25*k)}else if(q.group.scale.y!==1)q.group.scale.setScalar(1);
   if(q.mill)q.mill.rotation.z=-time*.42
  }
  for(const p of plots.values()){
   const q=isles[p.n];if(!q?.here||!p.pot)continue;
   const off=p.group.position.y-middle;p.pot.visible=q.group.children.length>0&&q.rise>.25&&q.group.visible&&off<high+.7&&off>-high-1.9;if(p.crop)p.crop.visible=p.pot.visible&&!!p.plant;if(!p.pot.visible)continue;
   if(p.bounce<1.2)p.bounce+=dt;if(p.pop<1.2)p.pop+=dt;
   const t=max(0,p.bounce),b=p.bounce>1.1||p.bounce<0?0:sin(t*15)*Math.exp(-t*4.5)*.13,idle=reduced.matches?0:.008*sin(time*2.1+p.i*1.9),y=1+b+idle,x=1-b*.7-idle*.6;p.pot.scale.set(x,y,x);
   if(p.crop?.visible){const k=max(.01,spring(p.pop*1.1)),up=p.age==='ripe'&&!reduced.matches?.022*sin(time*3+p.i*2.3):0;p.crop.scale.set(k*(1-up*.6),k*(1+up+b),k*(1-up*.6));p.crop.position.y=.5*b;if(p.rare&&p.age==='ripe'&&now>(p.next||0)){p.next=now+420;effects.rare(p.group.position.x,p.group.position.y);sent()}}
  }
  // The eye looks from above, so what stands far back is in view from lower down.
  const {up}=camera.userData;for(const [m,low,top] of floors)m.visible=top>middle+up-(up+high)*1.8&&low<middle+up+max(1.15*(high-up),1.8*(high-up));
  if(birds){const t=time*.55;birds.position.set(((t+9)%34)-17,middle+high*.42+.5*sin(t*.5),-8.5);birds.rotation.y=-.5;birds.rotation.x=.12*sin(time*3.2);birds.scale.setScalar(.8)}
  show.visible=time<shownTill;
  renderer.render(scene,camera);gate.submitted();present(canvas,now)
 }
 function poke(e){const b=e.target.closest?.('[data-farm=plot]');if(!b)return;for(const p of plots.values())if(p.i===+b.dataset.index&&p.group.visible)p.bounce=0}
 root.addEventListener('pointerdown',poke);
 const resize=new ResizeObserver(()=>{if(grove?.isConnected&&!canvas.hidden)measure()});resize.observe(canvas);
 function dispose(){
  if(over)return;over=true;cancelAnimationFrame(raf);job?.cancel();resize.disconnect();root.removeEventListener('pointerdown',poke);root.classList.remove('world3d');gate.reset();
  for(const g of shapes)g.dispose();looks.dispose();looks.sea.net.value?.dispose();surface.release()
 }
 return {
  // After the rows were written anew.
  mount(){if(over)return;const next=root.querySelector('.grove');if(next!==grove){if(grove)resize.unobserve(grove);grove=next;if(grove)resize.observe(grove)}canvas.hidden=false;measure();if(!raf){pacing.reset();raf=requestAnimationFrame(frame)}},
  sync(){if(!over&&grove?.isConnected&&width)sync()},
  // Another page is on screen.
  rest(){canvas.hidden=true;cancelAnimationFrame(raf);raf=0},
  get settled(){return built&&!job&&!wanted.length},scene,dispose
 }
}
