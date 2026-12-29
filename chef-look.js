// What a dressed character is made of, read once from the saved look.
import {atelier,offsets,swimStart} from './atelier.js?v=0c396180319b';
import {brass,group,ivory,navy,peach} from './model-colors.js?v=0c396180319b';
import {hairOf,shirtOf} from './garment-colors.js?v=0c396180319b';
import {skinOf} from './closet.js?v=0c396180319b';

export function chefLook(kit,who){
 const {cyl,star}=kit;
 const {look,hero,parent}=who;
 const theme=atelier[look[21]-41],footwear=atelier[look[24]-12]?.colors;
 // Swim sandals leave the foot and ankle bare.
 const barefoot=look[24]-offsets[24]>=swimStart;
 const color=theme?.hair===look[7]&&theme?.colors[3]&&look[21]>=89?theme.colors[3]:hairOf(look),apron=shirtOf(look,hero);
 const skin=skinOf(look),a=group(parent),top=group(a,0,1.306,0),limbs=[],knees=[];
 const [style,,bang,eyesKind,iris,shape,nose,lip,,blush,brow,glasses,cap,clip,coat,,skirt,shoes,ear,neck,pack,wings]=Array.from({length:22},(_,i)=>look[i+7]||0);
 const [earType,mouth,stud,pendant,tiara,bracelet]=[39,40,41,42,43,44].map(i=>look[i]||0);
 const expression=look[37]||0,pose=look[38]||0;
 const [prank,funHat,costume,silly]=[33,34,35,36].map(i=>look[i]||0);
 const wrists=[];
 const head=.935;
 cyl(a,0,.948,0,.113,.161,skin,.124,18);
 top.scale.set(head*([1,1.08,.91,.911,1.08][shape]||1),head*([1,.93,1.085,.91,1.042][shape]||1),head);
 const headY=top.position.y;
 const bottom=[0x243351,0xd96d89,0x4568a4,0x8d7295,0x4a625e,0xdd9d77][skirt],trim=ivory,print=look[48]||0;
 const growth=look[50]||0;
 a.scale.setScalar(1+growth*.052);
 if(growth){
  for(let i=0;i<growth;i++){
   const glint=star(a,[-.59,.61,.53][i],[1.52,1.17,1.74][i],.07,.092,[0xffe469,0xffa2db,0x85ecff][i]);
   glint.rotation.z=.24+i*.16
  }
 }
 const boot=footwear?.[0]||[navy,0xba6544,peach,0xb27644,ivory,brass,0xd9589c,0x1b5496,ivory,0x222743,0xeedaf6,0x493358][shoes]||navy;
 Object.assign(who,{theme,footwear,barefoot,color,apron,skin,a,top,limbs,knees,style,bang,eyesKind,iris,nose,lip,blush,
  brow,glasses,cap,clip,coat,skirt,shoes,ear,neck,pack,wings,earType,mouth,stud,pendant,tiara,bracelet,
  expression,pose,prank,funHat,costume,silly,wrists,headY,bottom,trim,print,boot})
}
