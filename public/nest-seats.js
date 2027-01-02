// The optional sixth value in a live item is a seat, never a saved property.
// All offsets are local to the model, before rotation or resizing. The worker
// reads the same capacities without importing the renderer.
const pair=(x,z=0)=>[[-x,z],[x,z]],double=pair(.38);
const spots={
 bunk:[[0,0,0],[0,0,.95]],bed2:double,bedcloud:double,bedroyal:double,bedlow:double,kbed:double,bbed:double,gbed:double,zswanbed:double,sbed:pair(.34),hbed:double,
 sofa2:pair(.35,.09),sofa3:[[-.65,.09],[0,.09],[.65,.09]],sofal:[[-.72,-.25],[.04,-.25],[.75,.47]],
 royalsofa:pair(.39,.11),cloudsofa:pair(.4,.1),bench:pair(.33),benchout:pair(.36),chong:pair(.4),sap:pair(.45),
 kdonut:pair(.33),ywist:pair(.32,-.105),ylog:pair(.32),yteatime:[[-.76,0,0,Math.PI/2],[.76,0,0,-Math.PI/2]],zvanity:[[0,.31,0,Math.PI]],
 wtowel:[[-.36,0]],wcabana:pair(.44),zpetal:[[-.66,.1],[0,.1],[.66,.1]],zbanquet:[[-.52,-.76],[.52,-.76],[-.52,.76,0,Math.PI],[.52,.76,0,Math.PI]],yboat:pair(.29,-.08),ydome:pair(.38,-.36),yloft:pair(.5,-.5),ycine:[[-.68,.56,0,Math.PI],[.68,.56,0,Math.PI]],yfirepit:[0,1,2,3].map(i=>[Math.sin(i*Math.PI/2)*1.12,Math.cos(i*Math.PI/2)*1.12,0,(i+2)*Math.PI/2])
};
const single=[[0,0]];
export const restSpots=id=>Object.hasOwn(spots,id)?spots[id]:single;
const front=(x,y,z)=>[[x,y,z]];
// A vehicle has one driver. Coordinates below are additional passenger seats.
export const passengers={
 tandem:front(0,.93,-.55),xichlo:front(0,.63,.61),scooter:front(0,.82,-.68),xemay:front(0,.76,-.68),
 tuktuk:[[-.245,.68,-.69],[.245,.68,-.69]],golfcart:front(.26,.68,-.22),
 jeep:[[.3,.96,-.08],[-.255,.96,-.74],[.255,.96,-.74]],convertible:[[.24,.68,.04],[-.24,.68,-.54],[.24,.68,-.54]],
 icecream:front(.24,.6,.48),pickup:front(.26,.74,.1),police:front(.24,.62,-.04),camper:front(.3,.72,.76),firetruck:front(.28,.7,.56),
 bus:[[.3,.74,.96],...[-.2,-.8,-1.4].flatMap(z=>[[-.28,.76,z],[.28,.76,z]]),...[.9,.2,-.5,-1.2].flatMap(z=>[[-.36,1.98,z],[.36,1.98,z]])],
 carriage:front(0,.84,-.28),coralgt:front(.28,.5,-.13),tide:front(.28,.5,-.13),auroragt:front(.28,.5,-.13),
 panthergt:front(.28,.5,-.13),neptunegt:front(.28,.5,-.13),diamondgt:front(.28,.5,-.13),dragongt:front(.28,.5,-.13),novagt:front(.28,.5,-.13),
 moonufo:front(.28,.5,-.13),starshuttle:front(.28,.5,-.13),mantaship:front(.28,.5,-.13),starsail:[[-.34,.76,.1],[.34,.76,.1]],
 galaxyacht:[[.3,1.56,-.07],[-.5,.96,-2.36],[0,.96,-2.36],[.5,.96,-2.36]],
 royallimo:[[.28,.6,.1],[-.28,.6,-.58],[.28,.6,-.58]]
};
const places={swing:2,tswing:2,seesaw:2,roundabout:2,hcarousel:6,jacuzzi:2,pool:3,wspa:4,wpool:4,wslide:4,wlagoon:4,winfin:4,wsky:4,wmoon:4,wroyal:4,wneon:4};
export const capacity=id=>Object.hasOwn(passengers,id)?passengers[id].length+1:Object.hasOwn(places,id)?places[id]:restSpots(id).length;
export function available(id,mask,prefer=0){
 const n=capacity(id);
 if(prefer>=0&&prefer<n&&!(mask>>prefer&1))return prefer;
 for(let i=0;i<n;i++)if(!(mask>>i&1))return i;
 return -1
}
// The parked vehicle that a message is about. A copy of the home that is a moment
// old has it at another place, so then the nearest free one of its kind counts.
export function vehicleAt(list,id,x,z,free=()=>true){
 let best=null,near=Infinity;
 for(const it of list){
  if(it.id!==id||it.f)continue;
  const d=Math.max(Math.abs(it.x-x),Math.abs(it.z-z));if(d<.01)return it;
  if(d<near&&free(it)){near=d;best=it}
 }
 return best
}
// A home can contain several identical toys, including one directly upstairs.
export const occupied=(it,f,id,x,z,floor)=>it&&it[0]===id&&f===floor&&Math.abs(x-it[3])<.01&&Math.abs(z-it[4])<.01?1<<(it[5]||0):0;
