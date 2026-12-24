// Share out the dishes in stock so that as many pets as possible eat, one dish
// each. `pets` come in order of need as [id, dishes it eats, favourite first].
// When there is not enough for everyone, the earlier pets keep their meal. The
// favourite dish only decides between plans that feed the same pets, and the
// result never depends on where a pet stands on the island.
export function shareMeals(pets,stock){
 const meals=new Map(),diet=new Map(pets);
 const left=i=>(stock[i]||0)-[...meals.values()].filter(crop=>crop===i).length;
 // What a dish costs a pet: nothing for its favourite, one for the other.
 const price=(id,crop)=>Number(diet.get(id)[0]!==crop);
 for(const [id,dishes] of pets){
  // The cheapest chain of swaps that ends at a dish still in stock. Each step
  // moves a pet that already eats to another dish it likes.
  const best=new Map(dishes.map(crop=>[crop,{cost:price(id,crop),chain:[[id,crop]]}]));
  for(let round=0,changed=true;changed&&round<=stock.length;round++){
   changed=false;
   for(const [crop,{cost,chain}] of [...best])for(const [other,eats] of meals){
    if(eats!==crop||chain.some(([k])=>k===other))continue;
    for(const next of diet.get(other)){
     if(next===crop)continue;
     const total=cost+price(other,next)-price(other,crop);
     if(best.has(next)&&best.get(next).cost<=total)continue;
     best.set(next,{cost:total,chain:[...chain,[other,next]]});changed=true
    }
   }
  }
  let pick;
  for(const [crop,way] of best)if(left(crop)>0&&(!pick||way.cost<pick.cost))pick=way;
  if(pick)for(const [k,crop] of pick.chain)meals.set(k,crop)
 }
 return pets.filter(([id])=>meals.has(id)).map(([id])=>[id,meals.get(id)])
}
