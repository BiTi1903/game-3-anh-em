// Names, marks and small pieces of markup that every part of the farm uses.
import {places} from './places.js?v=eac5bb93b082';
import {crops} from './farm.js?v=eac5bb93b082';
import {options} from './closet.js?v=eac5bb93b082';
import {hatchEgg} from './hatch-egg.js?v=eac5bb93b082';
import {portraitPosition} from './discoveries.js?v=eac5bb93b082';
import {talent,traits} from './pet-traits.js?v=eac5bb93b082';

export const comma=n=>String(n).replace('.',',');
// Pets have XP of their own, so EXP for the character names who gets it.
export const heroExp=n=>'Nhân vật +'+n+' EXP';
export const speciesNames=options.find(o=>o.slot===32).list;
export const tabs=['Vườn','Xưởng','Giao hàng',places.pets,'Nhiệm vụ'];
// Between two hatchings the nest shows the mystery egg, the same picture as on
// its card in the hatchery.
export const cloudEgg=index=>index!=null?hatchEgg(index+1):'<span aria-hidden="true" class="cloudEgg"><img alt="" draggable="false" src="art/mystery-egg.webp" width="448" height="558"></span>';
export const progress=(n,max)=>'<progress value="'+n+'" max="'+max+'"></progress>';
export const sortedSeeds=crops.map((_,i)=>i).sort((a,b)=>crops[a].need-crops[b].need);
export const step=(op,i,sign,label,off)=>'<button data-farm="'+op+'" data-index="'+i+'" aria-label="'+label+'"'+(off?' disabled':'')+'>'+sign+'</button>';
export const placeStyle=i=>' style="--left:'+(i%2*100)+'%;--top:'+(i>1?100:0)+'%" data-land="'+i+'"';
// The rail and trip picker use the existing atlas, never a 3D renderer.
export const icon=k=>'<span aria-hidden="true" class="petIcon" style="background-position:'+portraitPosition(k)+'"></span>';
export const gift=(k,grade)=>talent(k,Math.min(grade+1,10),grade===10);
export function specialty(k,grade){
 const {stat,value,tier,name}=gift(k,grade);
 if(!tier)return 'Mở '+traits[k].bud+' ở cấp '+traits[k].start;
 return name+' · '+(stat==='speed'?'Giảm '+value+'% thời gian':'+'+value+(stat==='stars'?' sao':' phần ăn'))
}
