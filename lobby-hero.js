// The character on the lawn: turning, tapping, the picture quality and what the pet says.
import {registerPortrait} from './art.js?v=6556fcb638c4';
import {setPicture} from './preferences.js?v=6556fcb638c4';
import {pictureLook} from './render.js?v=6556fcb638c4';

export function lobbyHero(app){
 const {ui,user,$,modal,quality,drawStage,party}=app;
 const bubble=document.createElement('div');
 bubble.id='petTalk';
 bubble.hidden=true;
 bubble.setAttribute('role','status');
 $('#stage').append(bubble);
 function petTalk(){
  const pet=user.look[32];
  if(document.hidden||!pet||modal.open||$('#lobby').hidden||!$('#hero').clientWidth)return;
  bubble.textContent=app.petLine(pet);bubble.hidden=false;
  setTimeout(()=>{bubble.hidden=true},3850)
 }
 function nextTalk(){
  setTimeout(()=>{petTalk();nextTalk()},18000+Math.random()*18000)
 }
 nextTalk();
 registerPortrait(app.portrait3d);
 function lobbyStage(canvas){
  canvas.style.touchAction='none';canvas.style.cursor='grab';
  let startX=0,startY=0,x=0,dragged=false,justDragged=false,turn=0,dragFrame=0;
  canvas.onpointerdown=e=>{
   startX=x=e.clientX;startY=e.clientY;dragged=false;
   canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'
  };
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return;
   const dx=e.clientX-x;x=e.clientX;
   if(!dragged&&Math.hypot(e.clientX-startX,e.clientY-startY)>6)dragged=true;
   if(dragged){
    turn+=dx*.018;
    if(!dragFrame)dragFrame=requestAnimationFrame(()=>{ui.avatar.turn(turn);turn=dragFrame=0})
   }
  };
  canvas.onpointerup=e=>{
   canvas.style.cursor='grab';
   if(dragged){justDragged=true;setTimeout(()=>{justDragged=false},120);return}
   ui.avatar.react((e.clientY-canvas.getBoundingClientRect().top)/canvas.clientHeight)
  };
  canvas.onlostpointercapture=()=>{canvas.style.cursor='grab'};
  canvas.addEventListener('click',e=>{if(justDragged){e.preventDefault();e.stopPropagation();justDragged=false}},true);
  return app.stage(canvas,false,false,ms=>{
   if(document.body.dataset.graphics==='speed'||!quality.sample(user.graphics,ms,false))return false;
   applyQuality();return true
  })
 }
 let heroCanvas=$('#hero canvas');
 ui.avatar=lobbyStage(heroCanvas);
 if(ui.avatar.software&&quality.sample(user.graphics,0,true))setPicture(user,quality.resolve(user.graphics));
 const stageSize=new ResizeObserver(()=>{if(heroCanvas.clientWidth)ui.avatar.resize()});
 stageSize.observe(heroCanvas);
 function applyQuality(){
  if(ui.avatar.software)quality.sample(user.graphics,0,true);
  const before=pictureLook();
  setPicture(user,quality.resolve(user.graphics));
  if(before===pictureLook())return;
  // Antialiasing is fixed when a WebGL context is created.
  stageSize.disconnect();ui.avatar.dispose();
  const fresh=heroCanvas.cloneNode(false);heroCanvas.replaceWith(fresh);
  heroCanvas=fresh;ui.avatar=lobbyStage(fresh);ui.stageLook='';
  delete $('#party').dataset.looks;
  drawStage();party();stageSize.observe(fresh)
 }
 return {applyQuality};
}
