// Head, the hair on each side, ears and earrings.
import * as T from './three.module.min.js';
import {fineHead} from './chef-visage.js';
import {brass,group,ivory,navy,peach,pi} from './model-colors.js';

export function chefHead(kit,who){
 const {silk,ball,compact,sculpt}=kit;
 if(kit.fine){fineHead(kit,who);who.strands=who.color;who.lids=group(who.top,0,-.044,0);return}
 const {color,top,skin,style}=who;
 const strands=silk(color,'pet-weave',3);
 ball(top,0,.04,-.055,.461,.441,.433,strands,28);
 if(compact)ball(top,0,-.036,.081,.413,.366,.379,skin,18);
 else sculpt(top,'cheeks',skin);
 // Only the long cut needs a back panel. On the others it broke through the crown.
 if(style===3)for(let i=-2;i<=2;i++)ball(top,.118*i,-.026,-.346+.015*i*i,.107,.544,.098,strands);
 if(style===6){
  ball(top,0,.27,-.453,.14,.155,.135,peach);
  ball(top,0,.123,-.592,.178,.416,.194,color).rotation.x=-.32;
  ball(top,0,.395,-.457,.158,.163,.16,color)
 }
 const lids=group(top,0,-.044,0);
 Object.assign(who,{strands,lids})
}

export function chefSide(kit,who,u){
 const {carve,ball,badge,orb}=kit;
 const {style,top,strands,hero,color,tiara,cap}=who;
 const locks=style===1||style===3;
 const side=carve(top,'tress',strands,u*.387,locks?-.019:.074,.155);
 side.scale.set(u,style===3?1.5:locks?1.17:.92,1);
 side.rotation.y=u*.25;side.rotation.z=u*.094;
 if(style===2||!style&&hero===2)ball(top,u*.43,.169,-.13,.194,style===2?.191:.256,.19,color);
 if(style===2&&!tiara&&!cap){
  for(const j of [-1,1])ball(top,u*(.408+j*.047),.167+j*.033,.075,.069,.036,.031,ivory,12).rotation.z=u*.62;
  ball(top,u*.421,.128,.071,.032,.117,.024,ivory,10).rotation.z=u*.29
 }
 if(style===7){
  for(let i=0;i<6;i++){
   const lock=ball(top,u*(.422+.045*Math.sin(i*1.6)),.083-i*.106,.133+i*.015,.081,.106,.097,color);
   lock.rotation.z=(i%2?1:-1)*u*.56
  }
  badge(top,u*.462,-.365,.319,.135,'bow')
 }
 if(style===5)for(let i=0;i<5;i++)orb(top,u*(.389+.024*Math.cos(i)),.306-i*.124,.117,.126,color);
}

export function chefEar(kit,who,u){
 const {ball,cyl,orb,bar,metal,jewel,ring,badge}=kit;
 const {earType,top,skin,stud,look,ear,cap,hero}=who;
 if(earType){
  const point=earType>=3,rx=point?.141:earType===2?.104:.073,ry=point?.075:.098;
  const pin=group(top,.422*u,-.098,.197);pin.rotation.z=u*(point?[.42,.85,.1][earType-3]:.12);
  ball(pin,0,0,0,rx,ry,.069,skin);
  ball(pin,0,0,.051,rx*.67,ry*.67,.029,earType===4?0xf487ac:0xe68773);
  if(point)cyl(pin,u*.119,0,0,.005,.19,skin,.073,8).rotation.z=-u*pi/2
 }
 if(stud){
  const x=u*.436,drop=.237+(stud%3)*.033;
  orb(top,x,-.13,.302,.032,ivory);
  bar(top,[x,-.134,.303],[x,-drop,.322],.008,metal(look));
  jewel(top,x,-drop,.332,.052,stud,look);
  if(stud>=3)orb(top,x,-drop-.076,.322,.024,stud===5?ivory:metal(look));
  if(stud===6)jewel(top,x,-.179,.333,.029,1,look)
 }
 const gem=stud?0:ear||[0,1,4,5][look[2]];
 if(gem){const ex=u*.394;orb(top,ex,-.129,.277,.022,brass);bar(top,[ex,-.144,.28],[ex,-.198,.267],.008,brass);
  if(gem===1)orb(top,ex,-.211,.266,.041,ivory);else if(gem===2)ring(top,ex,-.204,.276,.05,.012,brass);
  else badge(top,ex,-.213,.28,.119,gem===4?'heart':gem===5?'goldstar':'berrybits')
 }
 if(cap===2||!cap&&!look[1]&&hero===3)cyl(top,u*.262,.37,-.045,.01,.26,hero?0x226c79:navy,.16,4).rotation.z=-u*.26;
 if(cap===3){ball(top,u*.217,.504,0,.098,.29,.093,ivory).rotation.z=-u*.18;ball(top,u*.217,.54,.061,.057,.193,.047,peach).rotation.z=-u*.18}
}

export function chefCurls(kit,who){
 const {ball,lightCloth,sculpt,batch}=kit;
 const {hero,style,cap,funHat,tiara,top,color,accents}=who;
 if(hero===1&&style===0&&!cap&&!funHat&&!tiara){
  for(const s of [-1,1])ball(top,s*.048,.425,.046,.063,.124,.072,color).rotation.z=-s*.74
 }
 if(!lightCloth)for(const s of [-1,1]){
  const curl=group(top,.359*s,.222,.222);
  const lock=sculpt(curl,'curl',color);
  lock.scale.set(s,style>=12?1.25:hero?.61:.86,1);
  const glint=new T.Color(color).lerp(new T.Color(0xffd3b0),.26);
  ball(curl,-.02*s,-.103*lock.scale.y,.038,.008,.043*lock.scale.y,.006,glint,9);
  batch(curl);
  accents.push(t=>{curl.rotation.x=.04+.06*Math.sin(t*2.3+s*.27);curl.rotation.z=s*(.094+.05*Math.sin(t*1.9))})
 }
}
