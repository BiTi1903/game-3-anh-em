import {items} from './nest-data.js?v=1c9ee566f723';
// A home with all its lamps off. The furniture goes dark by itself, see `off` in
// nest-scene.js. What is built in follows it here: windows, towers, the gate, the lamps
// along the way and their light on the ground. Nothing is stored for it.
export const lampsOf=home=>home.items.filter(it=>items[it.id].lamp);
// Every lamp of a home, and whether one of them still shines.
export const lightsOf=home=>{const lamps=lampsOf(home);return {n:lamps.length,lit:lamps.some(it=>!it.off)}};
// A home without a single lamp has no switch either: its windows and gate stay lit.
export const isDark=home=>{const {n,lit}=lightsOf(home);return n>0&&!lit};
// The same parts with the material whose lamps are out, or back again.
export function dimmed(group,paint,dark){
 const life=group.userData.life,swap=dark?[[paint.solid,paint.dimSolid],[paint.leaf,paint.dimLeaf]]:[[paint.dimSolid,paint.solid],[paint.dimLeaf,paint.leaf]];
 group.traverse(o=>{for(const [from,to] of swap)if(o.material===from)o.material=to});
 for(const s of life?.userData.lights||[])s.visible=!dark
}
// Towers stand in a soft light from below. The red of the day map says where.
export function flood(map,lit){
 const {data}=map.image,v=lit?255:0;if(data[0]!==v){for(let i=0;i<data.length;i+=4)data[i]=v;map.needsUpdate=true}
 return map
}
