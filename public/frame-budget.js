import {interacting,stumble} from './calm.js';
// The browser clock and the render clock are separate. A skipped draw on
// 90/120/144 Hz displays isn't a slow frame. Physics uses elapsed seconds.
export function frameBudget({max=60,initial=60,initialScale=1,software=0,brisk=0,floor=.75,emergencyFloor=.5,layers=0}={}){
 let fps=software?1000/software:Math.min(initial,max);
 let next=0,last=0,callback=0,spare=0,late=0,stalls=0,scale=initialScale,cooldown=0,heavy=0;
 let missed=0,raised=-Infinity,retry=0,hold=15000,grace=0;
 // `layers`: how many times a scene can leave out something that is only beautiful. That
 // goes before motion does. `eased` says how many are gone now.
 let eased=0;
 const start=fps;
 let proven=0,since=0;
 // `brisk`: a shorter wait without a GPU, for as long as something moves and the
 // pictures are quick enough. Past 55 ms the wait grows with the picture, so the
 // pace eases off instead of dropping by half. A device that takes nearly as long
 // as the slow pace gets its rest back. One long picture, as when a roof is built,
 // says little about the device, so it counts only up to a limit.
 let cost=software,quick=false,busyTill=-Infinity,rested=-Infinity;
 function spent(ms,moving,now){
  if(!brisk)return;
  cost+=(Math.min(ms,software*1.3)-cost)*.25;if(moving)busyTill=now+280;
  if(quick&&cost>=software*.87){quick=false;rested=now+10000}
  else if(quick&&now>busyTill)quick=false;
  else if(!quick&&now<=busyTill&&cost<software*.72&&now>=rested){quick=true;next=Math.min(next,last+brisk)}
  fps=quick?1000/(cost<55?brisk:Math.min(software,cost*1.15)):start
 }
 function reset(){
  next=last=callback=spare=late=stalls=heavy=missed=cooldown=0
 }
 function adjust(now,delay){
  spare=late=stalls=heavy=missed=0;cooldown=now+delay;since=now
 }
 // A level that fails right after it was raised does not fit this device.
 // Wait longer before each new attempt, or quality and speed swing forever.
 function lower(now,delay){
  const held=now-raised;
  if(held<4000){retry=now+hold;hold=Math.min(300000,hold*2)}
  else if(held>30000)hold=15000;
  raised=-Infinity;adjust(now,delay)
 }
 function raise(now,delay){raised=now;adjust(now,delay)}
 function due(now,force=false){
  const gap=callback?now-callback:0;
  if(gap>=50)stumble();
  if(gap>1250)settle(now,800);
  else if(!software&&gap>0&&now>=grace){
   since||=now;
   if(now-since>3000)proven=scale;
   // A finger on the screen needs the next frame more than it needs pixels.
   const eager=interacting();
   const target=1000/fps;
   heavy=gap>=95?heavy+1:Math.max(0,heavy-1);
   // Keep the canvas deadline near 16.67 ms even on the low preset.
   // Shrink the 3D buffer first. Repeated missed vblanks are needed to
   // enter the 30 Hz safety mode, so loading a single asset cannot do it.
   late=gap>target*1.15?late+1:Math.max(0,late-.55);
   // One lost frame in every four never forms a streak, yet the player sees it.
   missed+=((gap>target*1.5&&gap<95)-missed)/90;
   stalls=gap>=(fps>60?16:31)?stalls+1:Math.max(0,stalls-.65);
   const headroom=fps===60&&scale===1&&!eased?12:fps>60?11.8:18.4;
   spare=gap<=headroom?spare+1:Math.max(0,spare-(gap>=30?12:3));
   if(now>=cooldown){
    if(heavy>=3){
     // A tiny mobile canvas may already be at its minimum legible size.
     scale=Math.max(emergencyFloor,scale-.25);fps=Math.min(fps,30);eased=Math.min(layers,eased+1);
     lower(now,1000)
    }else if(fps>60&&stalls>=6){
     fps=60;lower(now,1200)
    }else if((late>=(eager?4:6)||missed>.06)&&scale>floor){
     scale=Math.max(floor,scale-.125);
     lower(now,650)
    }else if(fps===60&&eased<layers&&scale<=floor&&(late>=8||missed>.08)){
     eased++;lower(now,900)
    }else if(fps>30&&scale<=floor&&eased>=layers&&stalls>=12){
     fps=30;lower(now,1400)
    }else if(fps<60&&max>=60&&spare>=48&&now>=retry){
     // When load subsides, restore motion before spending time on pixels.
     fps=60;next=0;raise(now,1800)
    }else if(spare>=(eager?360:180)&&now>=retry&&(scale<1||eased||fps<max)){
     if(scale<1)scale=Math.min(1,scale+.125);
     else if(eased)eased--;
     else fps=Math.min(max,90);
     // Notice a failed attempt at once instead of after two slow seconds.
     raise(now,400)
    }
   }
  }
  callback=now;
  const interval=1000/fps;
  if(!force&&now+1.25<next)return 0;
  const elapsed=last?now-last:interval;
  // Preserve fractional deadlines on high-refresh displays. Never issue
  // a second render to catch up after a missed frame.
  next=(force||!next||now-next>interval*.8?now:next)+interval;
  last=now;
  return Math.max(.0001,Math.min(.105,elapsed/1000))
 }
 // Loading an outfit costs a few long frames. They say nothing about the
 // device, and each change of resolution would cost another one.
 function settle(now,delay){reset();since=0;grace=cooldown=now+delay}
 // Back on a screen that had been covered. Whatever the other screen or its
 // teardown did to the pace is over: full motion again at once, and at least
 // the resolution this screen last held for a while.
 function restart(now,delay=1200){
  settle(now,delay);
  fps=start;scale=Math.max(scale,floor,proven);raised=-Infinity;retry=0;hold=15000
 }
 return {due,spent,reset,settle,restart,
  // Fallen back to 30 because the device is late, not because 30 was asked for.
  get strained(){return !software&&fps<=30&&max>30},
  get scale(){return scale},get eased(){return eased},get fps(){return fps}}
}
// Floor mirrors go first when a phone is late, and a floor that loses and regains them over and
// over is worse than one without. They fade instead of jumping and come back once. After a
// second loss they stay away until the home is entered again. `most`: how many layers there are.
// Only the best level, with three, has mirrors in the first of them.
export function steadyMirrors(most){
 let gone=false,losses=0,near=1;
 return (eased,dt)=>{
  if(most<3)return {step:eased,near:1};
  if(eased>0&&!gone){gone=true;losses++}else if(!eased&&gone&&losses<2)gone=false;
  near=Math.min(1,Math.max(0,near+(gone?-dt:dt)*2));
  return {step:gone&&!near?Math.max(1,eased):0,near}
 }
}
