// Legs with socks and shoes, arms with sleeves and gloves.
import * as T from './three.module.min.js';
import {armSkin,legSkin} from './figure.js';
import {brass,group,ivory,navy,peach} from './model-colors.js';

export function chefLimbs(kit,who){
 const {lightCloth,cyl,tailor,badge,carve,ring,ball,bar,sculpt,star,orb}=kit;
 const {theme,coat,customer,apron,a,limbs,skirt,bottom,skin,knees,trim,shoes,boot,footwear,barefoot,wrists,hands}=who;
 const cloth=theme?.colors[0]||(coat||customer?apron:ivory);
 const classic=coat<21;
 for(const u of [-1,1]){
  const leg=group(a,.132*u,.47,0);limbs.push(leg);
  const sock=skirt===2?(bottom||0x3364a2):skirt===4?ivory:skin;
  const shin=group(leg,0,-.185,0);knees.push(shin);
  const calf=legSkin(leg,shin,sock,lightCloth);
  if(skirt!==2&&!barefoot)cyl(shin,0,-.074,-.004,.099,.109,trim);
  if(skirt===0||skirt===2||skirt===4){
   const denim=bottom||(skirt===2?0x4568a4:navy);
   cyl(leg,0,-.096,0,.129,.142,denim,.119);
   cyl(leg,0,-.16,0,.121,.021,new T.Color(denim).lerp(new T.Color(trim),.19))
  }
  if(skirt===4)for(let i=0;i<3;i++)cyl(leg,0,-.129-i*.057,0,.086,.026,bottom||peach);
  if(barefoot)tailor.sandals(shin,u,skin,shoes%2===0,...footwear);
  else tailor.shoes(shin,u,shoes,boot,footwear?.[1]||trim,footwear?.[2]||apron);
  if(shoes===3||shoes===4)badge(shin,0,-.144,.203,.14,shoes===3?'bear':'heart');
  const arm=group(a,u*.267,.868,0);limbs.push(arm);
  const elbow=group(arm,.04*u,-.137,.041),wrist=group(elbow,-.04*u,.137,-.041);
  wrists.push(elbow);arm.wrist=wrist;
  const glove=hands?.indices[0]?hands.palette[0]:skin;
  const sleeved=armSkin(arm,elbow,u,glove,skin,cloth,classic,lightCloth);
  if(kit.fine)for(const m of [calf,sleeved]){m.material.dispose();m.material=kit.batchLook()}
  if(classic&&coat<4){
   const sleeve=carve(arm,'cuff',cloth,.019*u,.004,.014);
   sleeve.rotation.set(-.19,0,.24*u);
   const cord=ring(arm,.036*u,-.117,.044,.114,.009,coat===1?0xd77c84:ivory,true,16);
   cord.rotation.z=u*.27;
   if(!lightCloth){
    // Piping and a small inset fastener, batched with the upper sleeve.
    const edge=ring(arm,.031*u,-.095,.04,.116,.005,trim,true,16);
    edge.rotation.z=cord.rotation.z;
    ball(arm,.058*u,-.103,.155,.019,.019,.008,brass,8);
    ball(arm,.054*u,-.099,.162,.007,.007,.003,ivory,6)
   }
  }
  if(classic&&coat<4)bar(wrist,[u*.044,-.144,.044],[u*.057,-.186,.058],.106,trim);
  if(coat===1||coat===2)bar(arm,[u*.035,-.115,.036],[u*.039,-.127,.04],.105,bottom||trim);
  if(!hands&&!lightCloth)sculpt(wrist,'thumb',glove,u*.014,-.247,.127).rotation.z=-u*.47;
  else if(!hands)ball(wrist,u*.009,-.242,.121,.036,.05,.037,glove,12).rotation.z=-u*.45;
  if(!hands&&!lightCloth)for(let j=0;j<4;j++){
   const offset=(j-1.5)*.035;
   ball(wrist,u*(.066+offset),-.299+.01*Math.abs(j-1.5),.11-.013*j,.024,.037+(j===1?.006:0),.029,skin,10).rotation.z=u*.15
  }
  if(hands){
   const {indices,palette}=hands;
   ball(wrist,.009*u,-.252,.128,.049,.047,.045,glove);
   bar(wrist,[u*.045,-.146,.045],[u*.056,-.183,.056],.108,palette[2]);
   if(indices[3])star(wrist,.079*u,-.243,.17,.049,palette[3]);
   if(indices[4]||indices[0]>3)star(wrist,.16*u,-.207,.118,.042,indices[4]?palette[4]:brass)
  }
  if(coat===5)for(let i=0;i<3;i++)cyl(arm,.024*u,-.05*i,.02,.106,.019,trim);
  if(coat===6)orb(arm,0,-.029,0,.137,peach)
 }
 Object.assign(who,{cloth,classic})
}
