// Everything worn on the body, from the jacket to the bag.
import {brass,green,group,ivory,navy,oat,peach,pi,red,wood} from './model-colors.js?v=e5adaa8e8d1e';

export function chefClothes(kit,who){
 const {tailor,cloths,cyl,carve,bar,ball,box,orb,ring,badge}=kit;
 const {classic,a,cloth,coat,customer,trim,skirt,bottom,apron,print,neck,pendant}=who;
 if(classic)tailor.jacket(a,cloths(cloth,'island-silk',coat%4),customer&&coat<=2?trim:null,false);
 if(skirt<20)cyl(a,0,.433,0,.261,.142,bottom||(skirt===2?0x4568a4:navy),.251);
 if([1,3,5].includes(skirt)){
  const fabric=bottom||(skirt===5?peach:apron);
  tailor.skirt(a,cloths(fabric,'island-silk',skirt%4),trim,.54,skirt===3?.277:.321,.397,10);
  if(skirt===3)tailor.skirt(a,fabric,trim,.563,.387,.379,10)
 }
 if(customer&&(coat===1||coat===2)){
  for(const d of [-1,1]){
   const edge=coat===1?0xca526b:0xfff2d7;
   const collar=carve(a,'lapel',edge,d*.106,.793,.234);
   collar.scale.set(d*1.25,1.03,1.06);collar.rotation.z=d*.22;
   bar(a,[d*.186,.881,.193],[d*.012,.676,.298],.011,brass);
   ball(a,d*.073,.673,.312,.083,.047,.033,coat===1?0xad3759:0x296264,16).rotation.z=d*.28;
   if(!print)for(const y of [.553,.608])ball(a,d*.079,y,.252,.014,.014,.01,brass,9)
  }
  ball(a,0,.676,.35,.032,.032,.019,brass)
 }
 if(coat===3||!customer&&classic){
  box(a,0,.641,.243,.397,.4,.104,customer?(bottom||0x5577bd):apron,.042);
  box(a,0,.561,.301,.227,.11,.027,oat,.011);
  for(let u of [-1,1])bar(a,[.175*u,.905,.124],[.133*u,.711,.286],.031,apron)
 }
 if(coat===1&&!customer||coat===4)for(const u of [-1,1]){
  const edge=coat===1?bottom||trim:trim;
  bar(a,[.192*u,.87,.16],[0,.689,.262],.042,edge);
  if(coat===1){
   bar(a,[.18*u,.878,.192],[0,.716,.291],.009,cloth);
   if(!print&&!neck&&!pendant){
    ball(a,u*.063,.701,.296,.073,.046,.036,edge,10).rotation.z=u*.27;
    bar(a,[0,.687,.278],[u*.061,.581,.26],.023,edge)
   }
  }
 }
 if(coat===1&&!customer&&!print&&!neck&&!pendant)orb(a,0,.702,.332,.034,brass);
 if(coat===2){
  ring(a,0,.866,0,.244,.074,apron,true,20);
  for(const u of [-1,1]){
   bar(a,[.087*u,.853,.298],[.062*u,.692,.276],.012,trim);
   ball(a,u*.062,.692,.277,.016,.024,.016,brass,8);
   bar(a,[.103*u,.614,.237],[.152*u,.559,.215],.012,trim)
  }
 }
 if(coat===4||coat===5)for(let i=0;i<3;i++)ball(a,0,.684-.063*i,.26,.02,.02,.016,brass,8);
 if(print&&print!==7&&coat<21){
  const z=(!customer||coat===3)?.326:coat>=11?.316:.26;
  if(print===4){
   if(!customer||coat===3){
    for(let y of [.68,.742])box(a,0,y,z,.339,.03,.017,trim,.008)
   }else for(let y of [.621,.711])cyl(a,0,y,0,.318-y*.08,.038,trim,.322-y*.08,28)
  }else{
   const small=coat===4||coat===5;
   badge(a,small?-.114:0,.642,z+.006,small?.124:.202,['','heart','stars','flower','','bear','bow'][print])
  }
 }
}

export function chefJewellery(kit,who){
 const {ring,metal,jewel,orb,badge,bar,box}=kit;
 const {bracelet,limbs,look,pendant,a,costume,neck}=who;
 if(bracelet)for(const u of [-1,1]){
  const g=group(limbs[u<0?1:3].wrist,.05*u,-.185,.058);g.rotation.z=u*.28;
  ring(g,0,0,0,.107,.016,metal(look),true);
  for(let k=-1;k<2;k++)jewel(g,k*.059,0,.115-Math.abs(k)*.021,k?.019:.036,bracelet,look,k===0)
 }
 if(pendant){
  for(let i=0;i<=20;i++){
   const t=(i-10)/10;
   orb(a,t*.236,.668+t*t*.212,.36-.096*t*t,.016+(i%2)*.005,i%2?metal(look):ivory)
  }
  const front=costume?.509:.389;
  jewel(a,0,.612,front,.078,pendant,look);
  if(pendant===2)badge(a,0,.621,front+.063,.116,'heart');
  if(pendant>=4)for(let u of [-1,1])jewel(a,.117*u,.702,front,.038,pendant===6?u+3:pendant,look)
 }
 const chain=pendant?0:neck||[0,1,6,4][look[3]];
 if(chain){
  for(const u of [-1,1])bar(a,[u*.172,.916,.244],[0,.734,.325],.013,brass);
  if(chain===5)box(a,0,.681,.337,.07,.221,.027,navy);
  else if(chain===6)jewel(a,0,.705,.357,.062,3,look);
  else if(chain===1)orb(a,0,.719,.338,.051,0x29dbea);
  else badge(a,0,.725,.359,.189,['','','bow','heart','sun'][chain]||'heart')
 }
}

export function chefBack(kit,who){
 const {box,bar,badge,lightCloth,ball,sculpt,batch}=kit;
 const {pack,look,silly,a,apron,wings}=who;
 const bag=pack||look[6];
 if(bag&&silly!==2){
  box(a,0,.69,-.319,.47,.49,.219,(!pack&&[0,0xa75fee,0x358cc5,ivory][bag])||[apron,0x89402b,0xb16d36,ivory,red,green][bag]||apron,.087);
  for(const u of [-1,1])bar(a,[u*.224,.931,.11],[u*.232,.65,-.354],.039,wood);
  if(bag>1)badge(a,0,.68,-.436,.312,['','','bear','cat','berrybits','goldstar'][bag]).rotation.y=pi
 }
 const accents=[];
 const wing=wings||(look[6]===3?1:0);
 if(wing&&wing<5)for(const u of [-1,1]){
  const pinion=group(a,u*.214,.656,-.252);
  for(let i=0;i<4;i++){
   const c=wing===4?[red,brass,green,0x9369ea][i]:[0,ivory,0xad86f8,0x423667][wing];
   if(lightCloth)ball(pinion,u*(.12+i*.054),i*.086,.01,.099,.231,.063,c).rotation.z=-u*(.73+i*.052);
   else{
    const feather=sculpt(pinion,'flight',c,u*.03,i*.048,.01*i);
    feather.scale.set(u,1+i*.08,1);
    feather.rotation.z=-u*(1.89-i*.364);
    bar(pinion,[0,.05*i,.024+i*.01],[u*.249,.158*i-.083,.04],.008,ivory)
   }
  }
  batch(pinion);accents.push(t=>{pinion.rotation.y=u*(.16+.21*Math.sin(t*2.4));pinion.rotation.z=u*.08*Math.sin(t*2.4+.6)})
 }
 Object.assign(who,{bag,accents})
}
