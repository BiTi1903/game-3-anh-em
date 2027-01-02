import {photoURL,releasePhoto} from './photo-export.js?v=4ccb618202d2';
import {fashionScene,sceneImage} from './fashion-scenes.js?v=4ccb618202d2';
import {hallBehind,hallFrame,hallOn,hallShot} from './hall-stage.js?v=4ccb618202d2';
import {present} from './frame-meter.js?v=4ccb618202d2';
import {frameBudget} from './frame-budget.js?v=4ccb618202d2';
import {hold,portraitMotion} from './photo-hold.js?v=4ccb618202d2';
import {photoBook,dishName} from './dish-reward.js?v=4ccb618202d2';
import {cleanLook} from './closet.js?v=4ccb618202d2';
import * as T from './three.module.min.js?v=4ccb618202d2';
import {group,studio,pi,ivory,brass,peach,green} from './models.js?v=4ccb618202d2';
import {rendererFor,lowPower,highRefreshCap} from './render.js?v=4ccb618202d2';
import {names} from './art.js?v=4ccb618202d2';
import {options,offer} from './closet.js?v=4ccb618202d2';
import {pictureChoices,propArt,angleArt,swatch} from './picture-choices.js?v=4ccb618202d2';
const backgrounds=[
 ['Kẹo bông','#f4abd2','#fff1d6','#a13261'],['Biển xanh','#77d1ff','#c8fff6','#086590'],
 ['Đêm sao','#221458','#925ba6','#442483'],['Bơ sữa','#80d2a1','#f4ffbe','#156049'],
 ['Hoàng hôn','#fc8e78','#ffe695','#8a3151'],['Cực quang','#183560','#78f0c4','#15335b'],
 ['Ngọc trai','#d1f5ff','#f7c5fb','#462268'],['Đèn sân khấu','#24174e','#b886dd','#fff7c4']
];
function plainBackdrop(c,bg){
 const [,a,b]=backgrounds[bg];
 const gradient=c.createLinearGradient(0,0,0,1125);
 gradient.addColorStop(0,a);gradient.addColorStop(1,b);
 c.fillStyle=gradient;c.fillRect(0,0,900,1125);
 for(let i=0;i<75;i++){
  const x=449+426*Math.sin(i*2.22),y=60+(i*247)%938,r=4+2*(i%14);
  c.fillStyle=i%5?'#ffffff38':'#ffffffcc';c.beginPath();
  if(i%5)c.arc(x,y,r,0,pi*2);
  else for(let k=0;k<8;k++){const d=k%2?.27:1;c.lineTo(x+d*r*Math.cos(k*pi/4),y+1.5*d*r*Math.sin(k*pi/4))}
  c.fill()
 }
 c.fillStyle='#fff7dc';c.beginPath();c.ellipse(450,892,405,92,0,0,pi*2);c.fill();
 c.fillStyle='#ffffff';c.beginPath();c.ellipse(450,870,405,94,0,0,pi*2);c.fill();
}
// `image`: the picture of a hall, a print of the 3D hall (`whole`), or true when the live one shows through.
function backdrop(canvas,bg,label,displayName,image,whole){
 const c=canvas.getContext('2d');
 c.clearRect(0,0,canvas.width,canvas.height);c.save();c.scale(canvas.width/900,canvas.height/1125);
 if(image){
  c.imageSmoothingQuality='high';
  if(whole)c.drawImage(image,0,0,900,1125);
  // The platform of the picture lies under the feet, as large as in the live hall.
  else if(image!==true)c.drawImage(image,-450,-362,1800,1800);
  const shade=c.createLinearGradient(0,0,0,1125);
  shade.addColorStop(0,'#181139cf');shade.addColorStop(.18,'#18113900');
  shade.addColorStop(.78,'#18113900');shade.addColorStop(1,'#181139de');
  c.fillStyle=shade;c.fillRect(0,0,900,1125)
 }else plainBackdrop(c,bg);
 c.fillStyle=image||bg===2?'white':backgrounds[bg][3];c.textAlign='center';c.font='850 44px Nunito, sans-serif';c.fillText([displayName,label].filter(Boolean).join('  ×  '),450,1047,780);
 c.font='850 34px Nunito, sans-serif';c.fillText('✦   ĐẢO BÍ ẨN   ✦',450,77);
 c.strokeStyle='#fffaf1';c.lineWidth=16;c.beginPath();c.roundRect(14,14,872,1097,52);c.stroke();c.restore();
}
function dress(scene,S,hero,look,item){
 const model=S.chef(scene,hero,look,'',true);
 const carry=!!item?.kind;
 model.a.position.set((!item||carry)? .05:-.395,.048,-.06);model.a.rotation.y=look[38]===17?-1.84:look[38]===15?.64:carry?-.085:item? .225:0;
 model.a.scale.multiplyScalar(Math.min(1.09,1.17/model.a.scale.y));
 const pet=model.a.getObjectByName('pet');
 if(pet){
  pet.position.applyAxisAngle(new T.Vector3(0,1,0),-model.a.rotation.y);
  pet.rotation.y=-model.a.rotation.y
 }
 if(carry||!item){
  if(carry)hold(model,S,item,look);
  S.shade(scene,0,.013,0,1.45,.8)
 }else{
 const prop=group(scene,.62,.05,.21);
 const {box,ball,cyl,ring,bar}=S;
 S.shade(prop,0,.009,0,1.1,.73);
 cyl(prop,0,.189,0,.29,.378,0xffba55,.358);cyl(prop,0,.39,0,.387,.077,ivory);
 ring(prop,0,.355,0,.379,.021,brass,true);
 if(item==='gift'){
  box(prop,0,.712,0,.565,.55,.54,peach,.048);box(prop,0,.907,0,.62,.149,.596,0xff7182,.026);
  box(prop,0,.727,0,.098,.57,.605,brass);
  for(const u of [-1,1])ring(prop,u*.105,1.08,.049,.115,.036,brass)
 }else if(item==='flower'){
  cyl(prop,0,.682,0,.209,.5,0xff8544,.109);
  for(let i=-1;i<=1;i++){
   const x=i*.238,y=1.252-Math.abs(i)*.131;
   bar(prop,[0,.73,0],[x,y,0],.023,green);
   for(let k=0;k<7;k++)ball(prop,x+.111*Math.sin(.898*k),y+.111*Math.cos(.898*k),.017,.079,.082,.052,[ivory,peach,ivory][1+i]);
   ball(prop,x,y,.091,.085,.085,.055,brass)
  }
 }else{
  for(let i=-1;i<=1;i++){
   const x=i*.233,y=1.474-i*i*.37;
   bar(prop,[0,.43,0],[x,y,0],.008,ivory);
   ball(prop,x,y,0,.237,.307,.214,[peach,brass,0x44bdfb][1+i]);
   ball(prop,x-.105,y+.121,.17,.04,.072,.018,ivory)
  }
 }
 S.batch(prop)
 }
 return portraitMotion(model)
}

// Keep the same scene, pose and projection for both the viewfinder and the print.
function portrait(canvas,hero,look){
 const light=lowPower(),renderer=rendererFor(canvas,true,{antialias:!light,pixelLimit:1800*2250});
 const scene=new T.Scene(),subject=group(scene),S=studio({compact:light,redraw:!light&&!renderer.cpu?()=>renderer.render(scene,cam):undefined}),cam=new T.OrthographicCamera(-1.32,1.32,1.65,-1.65,.02,30);
 const lamp=new T.DirectionalLight(0xffedd3,2.13);lamp.position.set(3,7,6);
 const edge=new T.DirectionalLight(0xb6caff,1.2);edge.position.set(-3,2,-4);
 scene.add(lamp,edge,new T.HemisphereLight(0xffffff,0xffdfda,2.07));
 function lighting(i){
  lamp.color.set([0xffedd3,0xffcfac,0xc9e8ff,0xffecf6][i]);lamp.intensity=[2.13,2.3,2.07,1.7][i];
  edge.color.set([0xb6caff,0xffdda9,0x7effea,0xff75e3][i]);edge.intensity=[1.2,1.7,2.3,3][i]
 }
 const bounds=new T.Box3(),center=new T.Vector3(),size=new T.Vector3();
 let move,yaw=0,pitch=.14,zoom=1;
 function project(){
  const cos=Math.cos(pitch);
  cam.position.set(Math.sin(yaw)*cos,Math.sin(pitch),Math.cos(yaw)*cos).multiplyScalar(8).add(center);
  cam.lookAt(center);cam.updateMatrixWorld();
  // Project all eight corners, including pets, hats and items behind the actor.
  bounds.clone().applyMatrix4(cam.matrixWorldInverse).getSize(size);
  const fit=Math.max(.85,size.x/2.4,size.y/2.28);
  cam.zoom=zoom/fit;cam.updateProjectionMatrix()
 }
 function change(item){
  S.clear(subject);move=dress(subject,S,hero,look,item);
  bounds.setFromObject(subject,true).getCenter(center);project()
 }
 const clock=frameBudget({max:renderer.cpu?60:highRefreshCap(),floor:.625,software:renderer.cpu?120:0});
 let resolution=1;
 function resize(){
  resolution=clock.scale;
  const w=renderer.cpu?288:Math.round(resolution*Math.min(light?540:900,Math.max(384,canvas.clientWidth*devicePixelRatio)));
  renderer.setSize(w,Math.round(w*1.25),false)
 }
 function render(time){if(resolution!==clock.scale)resize();move(time);renderer.render(scene,cam)}
 function print(out){
  try{
   renderer.setSize(out.width,out.height,false);
   renderer.render(scene,cam);
   out.getContext('2d').drawImage(canvas,0,0,out.width,out.height)
  }finally{resize()}
 }
 function orbit(dx,dy){
  yaw+=dx;pitch=Math.min(.8,Math.max(-.32,pitch+dy));project()
 }
 function scale(k){zoom=k;project()}
 function reset(){yaw=0;pitch=.14;scale(1)}
 resize();
 // The feet on the picture, for the hall behind: dots of a picture that is 1 high.
 const sole=new T.Vector3();
 function stand(){sole.set(0,.03,0).project(cam);return {unit:cam.zoom/3.3,foot:[.4+sole.x*.4,.5-sole.y*.5],yaw:.42*Math.sin(yaw)}}
 return {change,render,stand,print,reset,orbit,scale,lighting,clock,dispose(){S.dispose(scene);renderer.dispose();renderer.forceContextLoss()}}
}
export function photo({panel,user,dish,look=user.look,hero=user.hero}){
 const displayName=(user.followName?user.heroNames?.[hero]:user.name)||names[hero];
 const objects=photoBook(user).map(({name,d})=>[name,d]);
 const recent=dish||(!objects.length&&user.latestDish);
 if(recent)objects.unshift([dishName(recent.kind)||'Món vừa làm',recent]);
 objects.push(['Tay trống',null],['Hoa tươi','flower'],['Quà xinh','gift'],['Bóng bay','balloon']);
 const l=cleanLook(look),scene=fashionScene(l),auto=backgrounds.length;
 const ready=scene?sceneImage(scene):null;
 let bg=scene?auto:0,obj=0,image;
 panel('Chụp một mình','<section class="photo10">'+
  '<figure><canvas width="720" height="900"></canvas><canvas class="camera3" tabindex="0" aria-label="Kéo hoặc dùng phím mũi tên để xoay góc chụp 3D"></canvas><img hidden alt="Ảnh kỷ niệm"></figure>'+
  '<div class="photoEdit"><div class="camTools"><button id="front10">Chính diện</button><input type="range" id="zoom10" min="75" max="170" value="100" aria-label="Thu phóng"><button id="pause10"></button></div>'+
  '<div id="picks10"></div><label class="printName"><input type="checkbox" id="printName" checked> Hiện tên trên ảnh</label>'+
  '<button class="yellow primary" id="snap10">Chụp ảnh</button><button class="blue primary" data-act="groupPhoto">Chụp nhóm</button>'+
  '<small aria-live="polite"></small></div>'+
  '<div class="photoPrint" hidden><a class="yellow primary" download="Dao-Bi-An.png">Tải ảnh PNG</a><small>1800 × 2250 · Nhấn giữ ảnh để lưu</small><button class="blue primary" id="again10">Chụp lại</button></div></section>','photo',true);
 const root=document.querySelector('.photo10'),$=q=>root.querySelector(q),modal=root.closest('dialog');
 const canvas=$('.camera3'),frame=$('canvas'),studio3=portrait(canvas,hero,l);
 const hint=$('small'),tip=hint.textContent;
 let url,closed=false,locked=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let raf=0,time=0,drag,dirty=false;
 const release=()=>{if(url){releasePhoto(url);url=null}};
 const observer=new MutationObserver(()=>{
  if(!root.isConnected||!modal.open){
   closed=true;cancelAnimationFrame(raf);observer.disconnect();hallBehind(figure);release();studio3.dispose()
  }
 });
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 function tick(now){
  raf=0;if(closed||locked||paused&&!dirty)return;
  if(document.hidden)studio3.clock.reset();
  else{
   const dt=studio3.clock.due(now,dirty);
   if(dt){
    if(!paused)time+=dt;
    dirty=false;studio3.render(time);present(canvas,now);follow()
   }
  }
  if(!paused)raf=requestAnimationFrame(tick)
 }
 // The live hall stands behind the viewfinder once it is ready.
 const figure=canvas.parentNode;let live=false;
 function follow(){
  if(bg!==auto)return;
  const h=canvas.clientHeight,at=studio3.stand();
  hallFrame(figure,{canvas,w:canvas.clientWidth,h,unit:at.unit*h,foot:at.foot.map(v=>v*h),feet:[0],yaw:at.yaw,pace:studio3.clock.scale,depth:5,eye:1.5})
 }
 figure.addEventListener('hallready',()=>{live=hallOn(figure);background()});
 function draw(){
  if(closed||locked)return;
  dirty=true;if(!raf)raf=requestAnimationFrame(tick)
 }
 function background(target=frame,print){
  const [name,item]=objects[obj];
  backdrop(target,bg===auto?0:bg,item?dishName(item.kind)||name:'',$('#printName').checked?displayName:'',bg===auto?print||(live&&target===frame?true:image):null,!!print)
 }
 function rebuild(){studio3.change(objects[obj][1]);background();draw()}
 function pauseLabel(){$('#pause10').textContent=paused?'Tiếp tục':'Giữ dáng'}
 $('#pause10').onclick=()=>{paused=!paused;pauseLabel();draw()};
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||locked)return;
  canvas.setPointerCapture(e.pointerId);drag=e
 };
 canvas.onpointermove=e=>{
  if(!drag||drag.pointerId!==e.pointerId||locked)return;
  studio3.orbit((drag.clientX-e.clientX)*5/canvas.clientWidth,(e.clientY-drag.clientY)*2/canvas.clientHeight);
  drag=e;draw()
 };
 canvas.onlostpointercapture=()=>{drag=null};
 canvas.onkeydown=e=>{
  const step={ArrowRight:[-.2,0],ArrowLeft:[.2,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];
  if(step){e.preventDefault();studio3.orbit(...step);draw()}
 };
 $('#zoom10').oninput=e=>{studio3.scale(+e.target.value/100);draw()};
 $('#front10').onclick=()=>{picks.set('angle',0);$('#zoom10').value='100';studio3.reset();draw()};
 $('#printName').onchange=()=>background();
 const own=slot=>options[slot-7].list.map((name,i)=>({i,name})).filter(({i})=>offer(user,slot,i).owned);
 const wear=(slot,name)=>({id:'slot'+slot,name,slot,value:l[slot],choices:own(slot),set(i){l[slot]=i;if(slot===37)l[40]=0;rebuild()}});
 const scenes=backgrounds.map(([name,a,b],i)=>({i,name,art:swatch('linear-gradient('+a+','+b+')')}));
 if(scene)scenes.unshift({i:auto,name:scene.name,art:swatch('url('+scene.url+') center/cover')});
 const picks=pictureChoices($('#picks10'),hero,[
  wear(38,'Tư thế'),wear(37,'Biểu cảm'),
  {id:'bg',name:'Phông nền',value:bg,choices:scenes,set(i){bg=i;live=false;background();hallBehind(figure,i===auto?String(scene.id):'');draw()}},
  {id:'prop',name:'Đạo cụ',value:0,choices:objects.map(([name,d],i)=>({i,name,dish:d?.kind&&d,art:propArt[d||'none']})),set(i){obj=i;rebuild()}},
  {id:'angle',name:'Góc máy',value:0,choices:['Chính diện','Nghiêng trái','Nghiêng phải','Từ trên','Sau lưng'].map((name,i)=>({i,name,art:angleArt[i]})),set(i){
   studio3.reset();studio3.scale(+$('#zoom10').value/100);
   studio3.orbit([0,-.66,.66,0,Math.PI][i],i===3?.47:0);draw()
  }},
  {id:'light',name:'Ánh sáng',value:0,choices:[['Tự nhiên','#fff6e2','#b6caff'],['Nắng ấm','#ffcfac','#ffdda9'],['Ánh trăng','#c9e8ff','#7effea'],['Viền hồng','#ffecf6','#ff75e3']].map(([name,a,b],i)=>({i,name,art:swatch('radial-gradient(circle at 34% 30%,'+a+' 30%,'+b+')')})),set(i){studio3.lighting(i);draw()}}
 ]);
 ready?.then(img=>{
  if(closed||!canvas.isConnected)return;
  image=img;
  if(!img)picks.disable('bg',auto);
  if(bg!==auto)return;
  if(!img){
   bg=0;picks.set('bg',0);
   hint.textContent='Chưa tải được cảnh trang phục. Bạn có thể chọn phông khác.'
  }
  background();if(image)hallBehind(figure,String(scene.id))
 });
 $('#snap10').onclick=async()=>{
  if(locked)return;
  locked=true;$('.photoEdit').inert=true;hint.textContent='Đang lưu ảnh…';
  const out=document.createElement('canvas');
  try{
   await document.fonts.ready;
   if(bg===auto)await ready;
   const hall=bg===auto?await hallShot(figure,1800,2250):null;
   if(closed)return;
   out.width=1800;out.height=2250;background(out,hall);hall?.close();studio3.print(out);
   url=await photoURL(out);
   if(closed){release();return}
   $('img').src=url;$('a').href=url;
   $('.photoEdit').hidden=canvas.hidden=true;$('.photoPrint').hidden=$('img').hidden=false;
   $('a').focus()
  }catch{
   hint.textContent='Chưa lưu được ảnh. Hãy thử lại nhé.';locked=false;$('.photoEdit').inert=false;draw()
  }finally{out.width=out.height=0;$('.photoEdit').inert=false}
 };
 $('#again10').onclick=()=>{
  $('.photoEdit').hidden=canvas.hidden=false;$('.photoPrint').hidden=$('img').hidden=true;
  $('img').removeAttribute('src');$('a').removeAttribute('href');release();hint.textContent=tip;
  locked=false;$('.photoEdit').inert=false;draw();$('#snap10').focus()
 };
 pauseLabel();rebuild()
}
