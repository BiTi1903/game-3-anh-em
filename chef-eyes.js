// Eyes, brows, blush and glasses, laid on the round face.
import * as T from './three.module.min.js?v=b787d2811cca';
import {brass,espresso,ivory,navy,peach,pi,wood} from './model-colors.js?v=b787d2811cca';
import {eyes} from './closet.js?v=b787d2811cca';

export function chefGaze(kit,who){
 const {top,iris,expression}=who;
 // Features are modelled on a flat plane. Lay them on the round face, or their
 // outer ends stand off it when the head is seen from the side.
 const hug=(from,x,y,z,turn,tilt,flat)=>{
  const lean=new T.Quaternion().setFromEuler(new T.Euler(tilt,turn,0));
  for(const part of top.children.slice(from)){
   if(Math.abs(part.position.x-x)>.1||part.position.z>.5)continue;
   part.position.set(part.position.x-x,part.position.y-y,(part.position.z-z)*flat).applyQuaternion(lean);
   part.position.x+=x;part.position.y+=y;part.position.z+=z;
   part.quaternion.premultiply(lean);
   if(!tilt)part.scale.z*=flat
  }
 };
 const eyeGlow=new T.Color(eyes[iris]||0x783f25).lerp(new T.Color(0xffc982),.47);
 // Closed or drawn eyes stay still, the others blink.
 const wink=u=>[6,14,15,17,18].includes(expression)||[2,4].includes(expression)&&u===1;
 Object.assign(who,{hug,eyeGlow,wink})
}

export function chefEye(kit,who,u){
 const {mesh,ball,orb,glow,star}=kit;
 const {iris,top,expression,eyesKind,wink,hero,eyeGlow,hug,lids}=who;
 const x=u*.155,eyec=iris?eyes[iris]:0x633738,first=top.children.length;
 if(expression===14)mesh(top,new T.TorusGeometry(.052,.011,8,18,pi),espresso,x,-.023,.457).rotation.z=pi;
 else if(expression===17){
  ball(top,x,-.043,.446,.08,.083,.025,ivory);
  for(let i=0;i<26;i++){
   const t=i*.5;
   orb(top,x+.0054*t*Math.sin(t),-.043+.0054*t*Math.cos(t),.47,.011,espresso)
  }
 }else if(eyesKind===3||wink(u))mesh(top,new T.TorusGeometry(.053,.012,8,16,pi),espresso,x,-.056,.446);
 else{
  const sy=eyesKind===2?.068:eyesKind===4?.037:eyesKind===5?.107:.094;
  ball(top,x,-.044,.425,.081,sy+.006,.029,ivory,22);
  if(!hero&&eyesKind!==4)ball(top,x+u*.063,-.038+sy*.61,.437,.024,.008,.009,espresso,10).rotation.z=u*.55;
  ball(top,x,-.04,.428,.071,sy+.004,.031,espresso,20);
  ball(top,x,-.044,.449,.059,sy*.9,.018,eyec,20);
  ball(top,x,-.044-sy*.41,.458,.046,sy*.41,.012,eyeGlow,16);
  for(const d of [-1,1])ball(top,x+d*.026,-.044-sy*.59,.469,.006,sy*.085,.004,glow(0xffedca),8).rotation.z=d*.45;
  ball(top,x,-.042,.461,.041,sy*.64,.012,0x22142b,16);
  ball(top,x-.018,-.038+sy*.44,.475,.022,.024,.009,glow(0xffffff),10);
  star(top,x+.023,-.046-sy*.26,.476,.013,0xfffcee);
  if(!hero&&eyesKind!==4)ball(top,x+u*.066,-.042+sy*.37,.442,.018,.006,.007,espresso,8).rotation.z=u*.32;
  if(eyesKind===1||eyesKind===5)orb(top,x+.016,-.042+sy*.15,.476,.01,glow(0xffffff));
 }
 hug(first,x,-.04,.429,u*.36,0,.62);
 if(eyesKind!==3&&!wink(u))for(const part of top.children.slice(first)){
  part.position.y+=.044;lids.add(part)
 }
}

export function chefBrow(kit,who,u){
 const {ball,orb,badge,ring,box}=kit;
 const {top,expression,brow,hug,blush,glasses,prank}=who;
 const x=u*.155;
 const brows=top.children.length;
 ball(top,x,.086,.418,.056,.010,.018,0x653938).rotation.z=u*(expression===13?.52:expression===12?-.49:[-.11,0,.4,-.41][brow]||0);
 hug(brows,x,.086,.411,u*.36,0,.8);
 if(blush<3){
  ball(top,u*.247,-.13,.37,.064,.025,.012,blush===1?0xf2a677:0xf6a99a).rotation.y=u*.57;
  if(blush!==2)for(const d of [-1,1])ball(top,u*(.24+d*.012),-.13,.39-d*.008,.004,.011,.004,0xffdcbe,8).rotation.z=-.42
 }
 if(blush===2)for(let i=0;i<3;i++)orb(top,u*(.206+i*.033),-.128-(i%2)*.024,.403-i*.016,.01,wood);
 if(blush===3||blush===4)badge(top,u*.252,-.132,.414,.091,blush===3?'heart':'goldstar');
 if(glasses&&!prank){
  const rim=[0,espresso,brass,peach,navy][glasses];
  ring(top,x,-.036,.487,.112,.011,rim);if(glasses===4)ball(top,x,-.036,.482,.112,.106,.013,navy);
  box(top,0,-.024,.478,.092,.012,.017,rim)
 }
}
