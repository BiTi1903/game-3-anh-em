import {petGrade} from './pet-traits.js?v=ee8235ebe19b';
import {neededRank} from './aquarium.js?v=ee8235ebe19b';

// One character level for the whole game. The first levels come quickly. From
// level 15 on, each level takes 100 EXP. No level needs more EXP than under the
// old flat 100 a level, so nobody dropped a level when this table arrived.
const early=[0,20,50,100,170,250,340,440,550,670,800,940,1080,1230];
export const expFor=level=>early[level-1]??100*(level-1);
export function levelOf(xp=0){
 let level=1+Math.floor(xp/100);
 while(xp>=expFor(level+1))level++;
 return level
}
export function levelProgress(xp=0){
 const level=levelOf(xp),from=expFor(level);
 return {level,have:xp-from,need:expFor(level+1)-from}
}

// What each finished action pays. Battles keep their own table in
// battle-rewards.js, the kitchen, the maze and the colour game pay on the spot.
export const exp={
 mission:10,meal:1,order:4,guest:6,crate:8,cargo:12,dish:2,shift:4,garden:5,
 trip:[10,20,30],hatch:grade=>10+10*grade,
 harvest:seconds=>1+Math.floor(seconds/180),
 fishMeal:1,fishFound:rank=>10+10*rank,dive:area=>8*(area+1),
 table:won=>won?20:8
};
// The server replays garden and tank steps on a copy without a character.
// Only the player's own profile earns EXP, and it is checked as one total.
export function gainExp(user,amount){
 if(user.look&&amount>0)user.xp=(user.xp||0)+amount
}
// One finished round at a table against other seats.
export function tableExp(user,save,won,toast){
 const amount=exp.table(won);
 gainExp(user,amount);save();toast('+'+amount+' EXP')
}
export function farmExp(user,action,{picked,before,farm}){
 let total=picked.reduce((n,seconds)=>n+exp.harvest(seconds),0);
 if(action==='meal')total+=exp.meal;
 else if(action==='claim')total+=exp.garden;
 else if(action==='take')total+=exp.dish*(farm.cooked-before.cooked);
 else if(action==='deliver')total+=exp.order;
 else if(action==='customer')total+=exp.guest;
 else if(action==='crate')total+=exp.crate;
 else if(action==='cargo'&&farm.cargoCount>before.cargoCount)total+=exp.cargo;
 else if(action==='gather'||action==='gatherAll')total+=exp.shift*(farm.jobs-before.jobs);
 else if(action==='return')total+=exp.trip[before.route];
 else if(action==='hatch')total+=exp.hatch(petGrade(farm.hatched.at(-1)));
 gainExp(user,total)
}
// Only the first fish of a species pays, so buying and selling earns nothing.
export function fishExp(user,op,{id,tank,seen,area}){
 if(op==='feed')gainExp(user,exp.fishMeal);
 else if(op==='school')gainExp(user,exp.fishMeal*id);
 else if(op==='return')gainExp(user,exp.dive(area));
 else for(const k of tank.seen)if(!seen.includes(k))gainExp(user,exp.fishFound(neededRank(k)))
}
