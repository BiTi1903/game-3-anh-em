import * as T from './three.module.min.js?v=dfee49a3472e';
import {food} from './pantry-art.js?v=dfee49a3472e';
import {group} from './models.js?v=dfee49a3472e';
import {skinOf} from './closet.js?v=dfee49a3472e';
export function hold(actor,s,d,look){
 if(!d)return;
 // Keep the gesturing arm free. Rotate the opposite hand and fit the plate or cup to its palm.
 const hand=actor.limbs[1];hand.rotation.set(-.66,0,.12);
 const palm=new T.Vector3(-.062,-.24,.075).applyEuler(hand.rotation).add(hand.position);
 const pizza=d.kind==='pizza'||d.kind==='cake',holder=group(actor.a,palm.x+.048,palm.y-.074,palm.z+.184);
 const skin=skinOf(look);
 const model=Array.isArray(d.parts)?food(d):null;
 const meal=model||s.meal(holder,d,true);
 if(model)holder.add(model);
 if(pizza){
  meal.scale.setScalar(model?.34/Math.max(.16,(d.size||30)/100):.84);meal.rotation.x=d.kind==='cake'?.45:.78;meal.position.set(.123,-.019,.105);
  s.ball(holder,-.16,-.074,.234,.072,.05,.052,skin).rotation.z=.55;
  s.ball(holder,-.132,-.121,.258,.061,.038,.041,skin).rotation.z=.51;
 }else{
  meal.scale.setScalar(model?1.26:.706);meal.position.set(.035,-.153,.061);meal.rotation.z=.19;
  s.ball(holder,-.113,.016,.085,.084,.106,.085,skin);
  for(let k=0;k<3;k++)s.ball(holder,-.071,.063-.051*k,.159,.081,.038,.036,skin).rotation.z=.16;
 }
 return holder
}
