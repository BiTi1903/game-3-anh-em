// Nose, mouth and the joke glasses.
import * as T from './three.module.min.js?v=e5adaa8e8d1e';
import {espresso,group,ivory,navy,peach,pi} from './model-colors.js?v=e5adaa8e8d1e';
import {makeup} from './closet.js?v=e5adaa8e8d1e';

export function chefFace(kit,who){
 const {ball,badge,mesh,bar,box,ring,orb}=kit;
 const {top,clip,nose,skin,lip,look,expression,mouth,hug,prank}=who;
 if(clip&&clip<=5)badge(top,.29,.189,.385,.212,['','flower','bow','goldstar','heart','berrybits'][clip]);
 if(nose!==3)ball(top,0,-.093,.465,nose===1?.033:.019,nose===1?.022:.015,.013,nose===2?peach:new T.Color(skin).multiplyScalar(.78));
 const lipstick=lip?(makeup[lip]||espresso):([4,5,12,13,14,15].includes(look[15])?0xff998d:0x813a38);
 const lips=top.children.length;
 if(expression===12||expression===13){
  mesh(top,new T.TorusGeometry(.046,.012,8,18,pi),espresso,0,-.206,.463);
  if(expression===13)for(const u of [-1,1])ball(top,.223*u,-.144,.367,.091,.063,.046,0xff7670)
 }else if(expression===14||expression===17)ball(top,0,-.174,.444,.036,.038,.016,espresso);
 else if(expression===16){
  for(const u of [-1,1]){
   mesh(top,new T.TorusGeometry(.032,.009,8,16,pi),espresso,.032*u,-.166,.458).rotation.z=pi;
   for(const j of [-1,1])bar(top,[.208*u,-.133,.433],[.336*u,-.133+j*.025,.415],.007,espresso)
  }
 }else if(mouth>0&&mouth<7){
  const c=lip?lipstick:espresso;
  if(mouth===1||mouth===2||mouth===6){
   const n=mouth===2?2:1;
   for(let i=0;i<n;i++)mesh(top,new T.TorusGeometry(n===2?.035:.057,.013,8,16,pi),c,(i-(n-1)*.5)*.071,-.166,.447).rotation.z=mouth===6?0:pi
  }else if(mouth===4){
   for(const u of [-1,1])ball(top,u*.024,-.17,.461,.042,.026,.019,lip?c:0xc13657).rotation.z=u*.42;
   ball(top,0,-.19,.461,.046,.021,.021,lip?c:0xd73964)
  }else{
   ball(top,0,-.179,.439,.089,.045,.031,c);
   if(mouth===3)for(const u of [-1,1])box(top,u*.021,-.186,.472,.038,.061,.026,ivory,.007);
   else ball(top,0,-.169,.457,.078,.031,.02,ivory)
  }
 }else if(mouth===7||expression===1||expression===4){
  ball(top,0,-.168,.447,.079,.049,.021,0x6f2430);
  const tongue=group(top,0,-.173,.47);tongue.rotation.z=expression===4?.42:-.08;
  ball(tongue,0,-.044,.002,.052,.065,.018,0xff5877);
  bar(tongue,[0,-.017,.02],[0,-.06,.022],.004,0xbc3457);
  ball(tongue,.024,-.07,.018,.011,.006,.003,0xffadc0)
 }else if(expression===3||expression===15){
  for(const u of [-1,1])ball(top,u*.019,-.171,.461,.034,.022,.025,lip?lipstick:0xe74672).rotation.z=u*.43;
  badge(top,.13,-.182,.535,.104,'heart')
 }else if(expression===5)ball(top,0,-.182,.44,.038,.048,.014,espresso);
 else if(expression===6||expression===18){ball(top,0,-.164,.446,.086,.069,.018,0x892e40);ball(top,0,-.189,.459,.056,.035,.009,0xff6988)}
 else if(expression===7){
  for(const u of [-1,1])ball(top,.221*u,-.146,.335,.123,.097,.068,skin);
  ball(top,0,-.179,.445,.055,.011,.013,lipstick)
 }else{
  mesh(top,new T.TorusGeometry(.045,lip?.017:.008,8,22,pi),lipstick,0,-.16,.443).rotation.z=pi;
  if(lip)ball(top,0,-.195,.445,.033,.016,.012,lipstick)
 }
 if(![3,7,15,16].includes(expression))hug(lips,0,-.166,.443,0,.32,.7);
 if(prank===1){
  for(const u of [-1,1]){
   ring(top,.154*u,-.037,.516,.118,.018,navy);
   box(top,.153*u,.093,.512,.218,.041,.044,espresso,.018).rotation.z=.18*u;
   ball(top,.071*u,-.181,.521,.101,.045,.048,espresso).rotation.z=-.255*u
  }
  bar(top,[-.046,-.034,.515],[.046,-.034,.515],.021,navy);
  ball(top,0,-.088,.553,.077,.093,.095,0xf78154)
 }else if(prank===2)for(const u of [-1,1]){
  orb(top,.15*u,-.031,.524,.134,ivory);
  orb(top,.107*u,-.031+u*.046,.641,.05,navy)
 }else if(prank===3){
  orb(top,0,-.091,.48,.048,peach);
  for(const u of [-1,1])for(let i=-1;i<=1;i++)bar(top,[.112*u,-.135+i*.02,.47],[.398*u,-.135+i*.088,.47],.007,navy)
 }
}
