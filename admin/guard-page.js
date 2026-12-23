// What the Vườn Hộ Vệ tab needs from the game itself: its pictures, its rules
// and a player that tries a level. scripts/pack-admin.mjs packs this file into
// /admin/guard.js, because the admin page may not load files of the game.
import {applyNumbers} from '../public/numbers.js';
import {foes,bosses,worlds,modes,levelCount,levelMode,levelFoes,levelName,perWorld,topLevel} from '../public/guard-data.js';
import {foePicture,plantPictures,worldPicture} from '../public/guard-art.js';
import {attempt,usualRank} from './guard-bot.js';
export {attempt,usualRank,perWorld,topLevel,levelName};
// The page edits its draft in place, and applyNumbers skips a set it has already
// seen, so it gets a copy each time.
export const use=draft=>applyNumbers({...draft});
export const gardens=worlds.map(w=>w.name);
const url=canvas=>canvas.toDataURL('image/webp',.86);
export async function pictures(){
 return {
  plants:(await plantPictures(112)).map(url),foes:Object.keys(foes).map(k=>url(foePicture(k,112))),
  bosses:bosses.map((_,i)=>url(foePicture(i,112))),lands:worlds.map((_,i)=>url(worldPicture(i,260,150)))
 }
}
const order=Object.keys(foes);
// Every level as the numbers in use make it.
export const plans=()=>Array.from({length:levelCount},(_,i)=>{
 const mode=levelMode(i);
 return {name:levelName(i),mode,title:modes[mode].name,foes:mode==='whack'?[order.indexOf('mole')]:levelFoes(i).map(k=>order.indexOf(k)),boss:mode==='boss'?Math.floor(i/perWorld):null}
});
