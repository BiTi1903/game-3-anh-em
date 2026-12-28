// Where a small thing can stand on a piece of furniture: on a table, but also on
// the seat of a chair, on a bed or on a wardrobe. No drawing here.
//
// Each place is [height, x from, x to, z from, z to] or, for a round one,
// [height, radius, x, z], in metres from the middle of the piece. Heights were
// measured on the models, so that nothing floats or sinks. tests/nest-tops.test.mjs
// measures them again.
const seat=(y,w,back,front)=>[[y,-w,w,back,front]];
export const tops={
 // Tables, cupboards and shelves.
 coffee:[[.42,-.54,.54,-.32,.32]],coffeer:[[.42,.44]],glasstable:[[.42,-.54,.54,-.34,.34]],side:[[.515,.24]],tvstand:[[.48,-.83,.83,-.22,.22]],
 booklow:[[.85,-.6,.6,-.17,.17]],shelfcube:[[1.2,-.6,.6,-.18,.18]],bookcase:[[2,-.55,.55,-.17,.17]],cabinet:[[1.86,-.49,.49,-.2,.18]],
 console:[[.755,-.6,.6,-.17,.17]],fireplace:[[1.18,-.75,.75,-.25,.25]],shoebox:[[.9,-.5,.5,-.17,.17]],
 night:[[.52,-.25,.25,-.21,.21]],dresser:[[.88,-.55,.55,-.24,.24]],vanity:[[.755,-.55,.55,-.05,.25]],vanityroyal:[[.77,-.58,.58,-.1,.25]],
 wardrobe:[[2.04,-.65,.65,-.29,.29]],wardrobe3:[[2.18,-.94,.94,-.29,.29]],
 counter:[[.88,-.5,.5,-.3,.3]],countersink:[[.88,-.49,-.3,-.28,.28]],island:[[.92,-.85,.85,-.42,.42]],stove:[[.89,-.36,.36,-.05,.3]],stovewood:[[.84,.05,.5,-.32,.32]],
 fridge:[[1.78,-.33,.33,-.31,.31]],fridgeretro:[[1.495,-.31,.31,-.27,.27]],vending:[[1.85,-.46,.46,-.34,.32]],
 table2:[[.75,-.42,.42,-.42,.42]],table4:[[.755,-.75,.75,-.42,.42]],tableround:[[.75,.59]],tableroyal:[[.78,-1.18,1.18,-.49,.49]],trolley:[[.79,-.34,.34,-.2,.2]],
 washer:[[.87,-.32,.32,-.29,.29]],basin:[[.79,.21,.41,-.24,.24]],bathshelf:[[1.34,-.28,.28,-.14,.14]],
 desk:[[.755,-.64,.64,-.3,.3]],deskgame:[[.75,-.52,.78,-.12,.34]],piano:[[1.24,-.74,.74,-.31,.08]],pooltable:[[.835,-1,1,-.48,.48]],
 picnic:[[.75,-.85,.85,-.37,.37]],umbrella:[[.71,.44]],stonechess:[[.74,-.37,.37,-.36,.36]],bbq:[[.73,.32,.54,-.19,.19]],fencestone:[[.67,-.31,.31,-.12,.12]],
 tuche:[[1.14,-.84,.84,-.24,.02]],trada:[[.45,.3]],fishtank:[[1.38,-.74,.74,-.27,.27]],
 gtable:[[.49,.5]],rdrum:[[.745,.42]],sdesk:[[.76,-.93,.93,-.21,-.04]],zxdesk:[[.84,.86]],zvanity:[[.76,-.6,.6,-.21,.18]],yteatime:[[.72,.4]],
 wbar:[[1.01,-.5,.6,-.02,.2]],zonyx:[[1.02,-.5,.5,.08,.36]],zbanquet:[[.755,-.2,.2,-.44,.44]],
 // The water of the pools holds floats, balls and lotus lamps.
 wpool:[[.5,-1.9,2.5,-1.4,1.4]],wslide:[[.52,-.1,2.7,-1.5,1.6]],wlagoon:[[.5,1.4,.1,.45]],winfin:[[.78,-2.9,1.65,-1,1.55]],wsky:[[.66,-2.45,2.45,-.8,1.6]],wmoon:[[.66,-1.4,1.4,-.9,1.5]],wroyal:[[.74,-2.3,2.3,-.95,1.6]],wneon:[[.68,-2.5,2.5,-.8,1.6]],
 shelf:[[.05,-.44,.44,.02,.25]],wallcab:[[.7,-.5,.5,.02,.35]],
 // Chairs and sofas.
 sofa2:seat(.44,.62,-.1,.34),sofa3:seat(.44,.92,-.1,.34),sofal:[[.42,-1,1.08,-.5,0],[.42,.34,1.08,0,.78]],armchair:seat(.43,.27,-.12,.38),
 royalsofa:seat(.48,.74,-.2,.38),cloudsofa:seat(.44,.62,-.05,.42),beanbag:[[.49,.17,0,.17]],rocker:seat(.48,.24,-.18,.22),stool:[[.42,.2]],ottoman:seat(.39,.3,-.21,.21),
 bench:seat(.47,.6,-.21,.21),chair:seat(.46,.21,-.17,.2),chairpad:seat(.49,.22,-.17,.23),chairroyal:seat(.5,.23,-.13,.22),barstool:[[.72,.17]],chairdesk:seat(.49,.24,-.15,.21),
 benchout:seat(.43,.74,-.17,.2),chong:seat(.41,.84,-.48,.48),sap:[[.62,-.33,.33,-.24,-.05],[.44,-.98,.98,.24,.68]],gachbong:seat(.445,.26,-.14,.23),
 kstool:[[.41,.2]],kdonut:seat(.54,.22,-.13,.22),bshell:seat(.485,.36,-.1,.27),tmush:[[.515,.2]],ichair:seat(.5,.23,-.18,.21),ithrone:seat(.55,.39,-.17,.35),
 rthrone:seat(.59,.59,-.23,.35),spod:seat(.555,.25,-.05,.33),jseat:seat(.51,.32,-.2,.23),zxthrone:seat(.69,.56,-.38,.5),ylog:seat(.375,.36,-.07,.1),ywist:seat(.49,.63,-.21,.02),ylotus:[[.42,.24]],
 yfirepit:[[.42,-.25,.25,.98,1.24]],ydome:[[.5,-.5,.5,-.5,-.05]],yloft:[[.48,-.85,.85,-.7,-.3],[.435,-.26,.26,.4,.84]],ycine:[[.48,-.9,-.46,.3,.7],[.48,.46,.9,.3,.7]],
 // Beds.
 wtowel:[[.37,-.58,-.14,.05,1]],wcabana:[[.47,-.85,-.3,-.15,.75],[.47,.3,.85,-.15,.75]],
 bed1:seat(.5,.48,-.32,.86),bed2:seat(.53,.78,-.26,.92),bedcloud:seat(.55,.75,-.28,.9),bedroyal:seat(.59,.8,-.3,.94),bedlow:seat(.38,.7,-.5,.86),
 bunk:[[.47,-.45,.45,-.5,.88],[1.44,-.45,.45,-.5,.88]],crib:seat(.51,.32,-.15,.46),lounge:seat(.37,.29,-.27,.78),
 kbed:seat(.55,.74,-.2,.88),bbed:seat(.55,.69,-.03,.9),gbed:seat(.65,.54,-.2,.78),sbed:seat(.56,.54,-.43,.94),hbed:seat(.59,.8,-.22,1),zswanbed:seat(.655,.7,-.2,.8),zpetal:seat(.47,.9,-.12,.36),yboat:seat(.52,.42,-.2,.08)
};

// The places of a piece, each with its middle, its half sizes and its height.
const places={};
for(const [id,list] of Object.entries(tops))places[id]=list.map(p=>p.length===5?{y:p[0],x:(p[1]+p[2])/2,z:(p[3]+p[4])/2,w:(p[2]-p[1])/2,d:(p[4]-p[3])/2}:{y:p[0],x:p[2]||0,z:p[3]||0,w:p[1],d:p[1],round:true});
export const placesOf=id=>places[id]||[];
export const heightOf=id=>places[id]?.[0].y||0;
// A point of the home as the piece itself sees it, before it was turned and sized.
export function inside(it,x,z){
 const a=it.r*Math.PI/180,c=Math.cos(a),n=Math.sin(a),dx=x-it.x,dz=z-it.z,k=it.s/100;
 return {u:(dx*c-dz*n)/k,v:(dx*n+dz*c)/k}
}
export function outside(it,u,v){
 const a=it.r*Math.PI/180,c=Math.cos(a),n=Math.sin(a),k=it.s/100;
 return {x:it.x+(u*c+v*n)*k,z:it.z+(v*c-u*n)*k}
}
// How far a point is from the edge of a place: below zero is on it.
export function beyond(p,u,v){return p.round?Math.hypot(u-p.x,v-p.z)-p.w:Math.max(Math.abs(u-p.x)-p.w,Math.abs(v-p.z)-p.d)}
// The place that a small thing stands on, or undefined.
export const under=(it,o)=>{const {u,v}=inside(it,o.x,o.z);return placesOf(it.id).find(p=>Math.abs(it.y+p.y*it.s/100-o.y)<.06&&beyond(p,u,v)<.1)};
// Half the room that a small thing takes up along the two sides of a piece.
function sizeOn(it,o,size){
 const a=(o.r-it.r)*Math.PI/180,c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a)),k=o.s/it.s/2;
 return {w:(size.w*c+size.d*n)*k,d:(size.w*n+size.d*c)*k}
}
// Whether a thing may stand on a seat. A table takes everything.
export function holds(it,p,o,size){const n=sizeOn(it,o,size);return n.w<p.w*1.5+.06&&n.d<p.d*1.5+.06}
// Keep a small thing whole on its place. What is larger stands in the middle.
export function keepOn(it,p,o,size){
 const n=sizeOn(it,o,size),{u,v}=inside(it,o.x,o.z);let x=u-p.x,z=v-p.z;
 if(p.round){const far=Math.hypot(x,z),most=Math.max(0,p.w-Math.min(n.w,n.d));if(far>most){x*=most/far;z*=most/far}}
 else{const w=Math.max(0,p.w-n.w),d=Math.max(0,p.d-n.d);x=Math.min(w,Math.max(-w,x));z=Math.min(d,Math.max(-d,z))}
 return Object.assign(o,outside(it,p.x+x,p.z+z),{y:it.y+p.y*it.s/100})
}
// Which seats hold something, one bit for each: nobody sits down on a cake.
// `level` is the height of the seat or the mattress.
export function laden(it,list,spots,level,lie){
 let mask=0;if(!places[it.id])return mask;
 for(const o of list)if(o!==it&&o.f===it.f&&!o.hung){const p=under(it,o);if(!p)continue;const {u,v}=inside(it,o.x,o.z);spots.forEach(([x,z,h=0],i)=>{if(Math.abs(p.y-level-h)<.17&&Math.abs(u-x)<(lie?.3:.24)&&(lie||v>z-.24))mask|=1<<i})}
 return mask
}

// ---- On the wall ------------------------------------------------------------
// Pieces that stand on a floor or a table and hang on a wall just as well:
// [height above the floor, how far they stick out]. The model leaves its foot off.
export const hangs={tv:[1,.1],frame:[1.45,.05],liena:[1.4,.5],guitar:[.95,.16],mirrorfloor:[.45,.1],shelfcube:[.85,.37],booklow:[1.15,.35],planter:[.28,.4]};
// What may hang in front of a door or a window.
const drapes=new Set(['curtain','zbeads','flags','fairy','longdenday','wreath','stockings','phao']);
export const isDrape=id=>drapes.has(id);
