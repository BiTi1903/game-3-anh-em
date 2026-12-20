import {group} from './models.js?v=bea592ce2281';

export const accessories=['Không đeo','Nơ đào','Ngọc biển','Vương miện'];
export const bonds=[0,0,10,20];

export function changeCharm(actor,user){
 const id=actor.id;
 const choice=user?.petCharms?.[id];
 const kind=Number.isInteger(choice)&&accessories[choice]&&user.farm?.affection?.[id]>=bonds[choice]?choice:0;
 if((actor.charm||0)===kind)return;
 const kit=actor.maker;
 if(actor.pin){kit.clear(actor.pin);actor.pin.removeFromParent();actor.pin=null}
 actor.charm=kind;
 if(!kind)return;
 const pin=actor.pin=group(actor.root);
 const gold=0xffc241;
 if(kind===1){
  for(const j of [-1,1])kit.ball(pin,j*.095,0,0,.102,.088,.055,0xff5281,8);
  kit.ball(pin,0,0,.032,.06,.06,.05,gold,8)
 }else if(kind===2){
  kit.ring(pin,0,0,0,.12,.021,gold);
  kit.ball(pin,0,0,0,.086,.105,.08,0x33dfff,8)
 }else{
  kit.ring(pin,0,0,0,.16,.038,gold,true);
  for(let j=0;j<5;j++){
   const t=j*Math.PI*.4;
   kit.ball(pin,.14*Math.cos(t),.08,.14*Math.sin(t),.052,.1,.052,gold,8)
  }
 }
 kit.batch(pin)
}
