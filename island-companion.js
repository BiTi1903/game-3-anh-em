import {group} from './models.js?v=ec1a096b50d6';
import {accessories,equippedCharm} from './pet-traits.js?v=ec1a096b50d6';

export function changeCharm(actor,user,guestCharm){
 const kind=user?equippedCharm(user.farm,user.petCharms,actor.id):accessories[guestCharm]?guestCharm:0;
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
