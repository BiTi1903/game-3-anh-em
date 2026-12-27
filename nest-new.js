import {items,skins} from './nest-data.js?v=83fb4e1e8034';
import {hasSkin} from './nest-rules.js?v=83fb4e1e8034';
import {manors} from './nest-manors.js?v=83fb4e1e8034';
import {sets} from './nest-treasure.js?v=83fb4e1e8034';

// What the home level of now has opened and the player has not bought yet. It wears
// the word "Mới" until it is bought. The next level hands the word on to its own
// things. Nothing is saved: the level and what is owned say it all.
const fresh=(state,q)=>!!q&&state.level>1&&q.level===state.level;
export const newItem=(state,id)=>fresh(state,items[id])&&!(state.own[id]>0);
export const newSkin=(state,key)=>{const q=skins[key[0]]?.[key.slice(1)];return fresh(state,q)&&!q.only&&!q.manor&&!hasSkin(state,key)};
export const newManor=(state,m)=>fresh(state,m)&&!state.manors.includes(m.id);
export const newSet=(state,set)=>fresh(state,set)&&!set.ids.some(id=>state.own[id]>0);
// Every new finish of one kind: w, f, r, g or o.
export const newSkins=(state,kind)=>skins[kind].map((q,i)=>kind+i).filter(key=>newSkin(state,key));
export const anyManor=state=>Object.values(manors).some(m=>newManor(state,m));
export const anySet=state=>sets.some(q=>newSet(state,q));
