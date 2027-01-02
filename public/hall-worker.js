// Draws the hall away from the page, so that trying on clothes never waits for it. hall-stage.js talks to it.
import {hallView} from './hall-view.js';
let view,canvas,serial=0,shown=false,rest=false,still=false,dirty=false,frame=0,yaw=0,aim=0,pace=1,own=1,last=0,drawn=0,late=0,steady=0,fence=null,dpr=1,time=0;
const next=self.requestAnimationFrame?.bind(self)??(run=>setTimeout(()=>run(performance.now()),16));
function wake(){if(!frame&&view&&shown&&!rest)frame=next(loop)}
function draw(){view.view.yaw=yaw+(still?0:Math.sin(time*.21)*.035);view.draw(time)}
function loop(now){
 frame=0;if(!view||!shown||rest)return;
 const gl=view.renderer.getContext(),turning=Math.abs(aim-yaw)>.002;
 if(still&&!dirty&&!turning)return;
 frame=next(loop);
 const gap=now-last;if(gap<(turning?12:30))return;
 // The chip is still busy with the frame before: skip this one, and make the hall coarser if that goes on.
 if(fence){if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){late++;return}gl.deleteSync(fence);fence=null}
 const dt=Math.min(.1,gap/1000);last=now;if(!still)time+=dt;
 yaw=still?aim:yaw+(aim-yaw)*(1-Math.exp(-dt*7));dirty=false;
 view.scale=Math.max(.45,own*(pace<1?.8:1));draw();fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 if(++drawn===45){
  // Recover after three quiet windows, never while dragging at reduced resolution.
  steady=late<3&&pace>=1&&!turning?steady+1:0;
  if(late>24)own=Math.max(.5,own*.8);
  else if(steady===3){own=Math.min(1,own*1.25);steady=0}
  drawn=late=0
 }
}
self.onmessage=async({data})=>{
 try{
  if(data.canvas){
   canvas=data.canvas;dpr=data.look;view=hallView(canvas,{level:data.level});
   if(!view){self.postMessage({fail:true});return}
   view.view.dpr=dpr;canvas.addEventListener('webglcontextlost',()=>self.postMessage({fail:true}))
  }
  if(!view)return;
  if(data.view){Object.assign(view.view,data.view);dirty=true}
  if('yaw' in data){aim=data.yaw;if(data.pace)pace=data.pace}
  if('rest' in data)rest=data.rest;
  if('show' in data){
   serial=data.serial;shown=false;still=!!data.still;const mine=serial;
   if(!data.show)return;
   if(view.name!==data.show)await view.show(data.show);
   if(mine!==serial)return;
   yaw=aim;shown=true;dirty=true;drawn=late=steady=0;draw();
   self.postMessage({ready:mine})
  }
  if(data.shot){
   const was={...view.view},scale=view.scale,kx=data.w/was.w;
   Object.assign(view.view,{w:data.w,h:data.h,dpr:1,unit:was.unit*kx,foot:was.foot.map(v=>v*kx)});view.scale=3;draw();
   const capture=createImageBitmap(canvas);Object.assign(view.view,was);view.scale=scale;dirty=true;
   const image=await capture;
   self.postMessage({shot:data.shot,image},[image])
  }
  wake()
 }catch(error){console.warn('hall',error);self.postMessage({fail:true})}
};
