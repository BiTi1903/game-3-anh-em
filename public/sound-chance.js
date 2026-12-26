// Chance, the way ears like it. Plain dice often give the same thing twice in a
// row; a deck deals every card once, in a new order each round, and never
// starts a round with the card that ended the last one.
export const between=(a,b)=>a+Math.random()*(b-a);
export function deck(cards){
 let left=[],last;
 return ()=>{
  if(!left.length){
   left=[...cards];
   for(let i=left.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[left[i],left[j]]=[left[j],left[i]]}
   if(left.length>1&&left.at(-1)===last)left.unshift(left.pop())
  }
  return last=left.pop()
 }
}
