// Tiaras, hats and the plain cook's cap.
import {brass,espresso,green,group,ivory,navy,oat,red} from './model-colors.js?v=0540f5a9dc55';

export function chefHat(kit,who){
 const {ring,metal,bar,jewel,cyl,ball,box,orb}=kit;
 const {tiara,top,look,funHat,cap,customer,apron,hero}=who;
 if(tiara&&tiara<=6){

  ring(top,0,.377,0,.39,.023,metal(look),true);
  for(let i=-3;i<4;i++){
   const x=.122*i,z=.435-.019*i*i,y=.373+(.14-.04*Math.abs(i))*(tiara>2?1.32:.88);
   bar(top,[x,.339,z],[x,y,z],.017,metal(look));
   jewel(top,x,y,z,i?.047:.079,tiara===6?i+4:tiara,look,i%2===0);
   if(i<3)bar(top,[x,.334,z],[x+.122,.334,.435-.019*(i+1)**2],.016,metal(look))
  }
 }else if(funHat===1){
  const pan=group(top,0,.46,.012);pan.rotation.set(.29,0,-.13);
  cyl(pan,0,0,0,.31,.068,navy,.265);ring(pan,0,.041,0,.307,.027,navy,true);
  bar(pan,[.246,0,.01],[.64,.075,0],.049,espresso);
  for(let u=0;u<6;u++)ball(pan,.107*Math.sin(u),.036,.11*Math.cos(u),.134,.031,.125,ivory);
  ball(pan,0,.072,.01,.097,.074,.104,0xffad0a)
 }else if(funHat===2){
  box(top,0,.459,0,.59,.137,.395,ivory,.043);
  for(const u of [-1,1])bar(top,[u*.23,.519,-.071],[u*.28,.752,-.069],.02,navy);
  for(let i=0;i<4;i++)orb(top,.14-i*.074,.461,.199,.016,i===3?red:green)
 }else if(funHat===3){
  bar(top,[0,.408,0],[0,.621,0],.023,green);
  for(const u of [-1,1])ball(top,.118*u,.641,0,.162,.077,.079,0x8acb42).rotation.z=.47*u
 }else if(!cap&&!look[1]&&!tiara&&!customer){
  cyl(top,0,.431,0,.29,.136,ivory,.255);
  for(let j=-1;j<2;j++)ball(top,.177*j,.526-j*j*.032,0,.181,.144,.225,ivory);
  cyl(top,0,.392,0,.281,.048,apron)
 }else if(cap===1||!cap&&!look[1]&&hero===3){
  cyl(top,0,.362,0,.344,.09,apron,.369);
  ball(top,.04,.439,0,.406,.126,.395,apron,24).rotation.z=-.113;
  orb(top,.027,.565,0,.032,brass);orb(top,.205,.41,.323,.036,brass)
 }else if(cap===4||!cap&&look[1]===3){
  cyl(top,0,.401,0,.289,.107,brass);
  for(let i=0;i<7;i++)cyl(top,.221*Math.cos(i*.897),.506,.221*Math.sin(i*.897),.007,.181,brass,.102,5)
 }else if(cap===5||!cap&&look[1]===2)ring(top,0,.575,0,.314,.029,brass,true);
 else if(cap===6){cyl(top,0,.429,0,.221,.164,oat);orb(top,0,.56,0,.072,red)}
 else if(!cap&&look[1]===1)for(const u of [-1,1])ball(top,.072*u,.527,0,.046,.121,.046,0x8cd832).rotation.z=-.76*u;
}
