// The same rules drive the score panel, solo play and durable online payouts.
export function battleReward(kind,player,winner){
 const won=winner===player.id;
 if(kind==='bloom'){
  const xp=winner<0?20:won?35:12;
  return {xp,coins:xp*4,rounds:1}
 }
 const kills=player.k,win=Number(won&&kills>0);
 return {xp:60+5*kills+25*win,coins:140+30*kills+100*win,rounds:1,kills,wins:win,duelWins:win}
}
