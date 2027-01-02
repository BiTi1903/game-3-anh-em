import * as T from './three.module.min.js?v=bed49a3d12c3';
import {items,rideSpeed,poolside,flight} from './nest-data.js?v=bed49a3d12c3';
import {footprint,kindAt} from './nest-rules.js?v=bed49a3d12c3';
import {kit} from './nest-kit.js?v=bed49a3d12c3';
import {passengers,available} from './nest-seats.js?v=bed49a3d12c3';
import {stir} from './nest-motion.js?v=bed49a3d12c3';
import {spells} from './nest-spells.js?v=bed49a3d12c3';
import {chores} from './nest-chores.js?v=bed49a3d12c3';
import {handOver} from './nest-props.js?v=bed49a3d12c3';
import {basins,canSwim,keepIn,leapOf,reachOf,swim} from './nest-basins.js?v=bed49a3d12c3';
import {inside} from './nest-tops.js?v=bed49a3d12c3';
import {gestures,kneeling,labour,station,stepOf,stepUnder,support} from './nest-work.js?v=bed49a3d12c3';
import {openAt,opening,openings} from './nest-open.js?v=bed49a3d12c3';
// Using what stands in the yard: driving, flying, swinging, sliding, swimming.
// nest-scene.js asks for one frame at a time and nest.js decides what a tap means.
const pi=Math.PI,tau=pi*2,turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

// How each vehicle is ridden. at: the seat, seen from the middle of the piece ·
// sit: how the rider holds on · turn: how fast it comes round · fly: how high
// above the roof line it cruises · doors: they open for whoever gets in or out.
// far: a ship for the space around the islands. It goes much further out, sinks there to
// where the animals swim, and can fly along with them: see join() below.
// The speeds are rideSpeed in nest-data.js.
// How far the doors stand open, `s` seconds after they began to move.
const ajar=s=>s<.3?s/.3:Math.max(0,1-(s-.75)/.55);
const ride=(at,sit,o={})=>({at,sit,turn:4,...o});
export const rides={
 bicycle:ride([0,.92,-.25],'bike',{lean:1}),ebike:ride([0,.7,-.3],'moto',{lean:1}),tandem:ride([0,.93,.17],'bike',{lean:1}),trike:ride([0,.39,-.14],'bike',{turn:5}),
 kickscooter:ride([0,.138,-.06],'kick',{turn:5,lean:1}),skateboard:ride([0,.13,0],'board',{turn:5,lean:1}),
 scooter:ride([0,.82,-.3],'moto',{lean:1}),xemay:ride([0,.76,-.3],'moto',{lean:1}),sportbike:ride([0,.8,-.34],'moto',{lean:1}),
 pony:ride([0,1.24,-.04],'saddle'),buffalo:ride([0,1.2,-.1],'saddle',{turn:2.6}),
 xichlo:ride([0,.99,-.62],'bike'),foodcart:ride([0,0,-1.42],'push',{turn:3}),
 tuktuk:ride([0,.6,.2],'drive'),golfcart:ride([-.26,.68,-.22],'drive'),car:ride([0,.54,-.12],'drive'),jeep:ride([-.3,.97,-.1],'drive'),
 icecream:ride([-.24,.6,.48],'drive'),pickup:ride([-.26,.74,.1],'drive'),police:ride([-.24,.62,-.04],'drive'),digger:ride([-.24,.84,-.2],'drive',{turn:2.4}),
 camper:ride([-.3,.72,.76],'drive'),firetruck:ride([-.28,.7,.56],'drive'),racecar:ride([0,.52,-.16],'drive'),hotrod:ride([-.2,.75,-.46],'drive'),
 convertible:ride([-.24,.68,.04],'drive'),bus:ride([-.3,.74,.96],'drive',{turn:3}),carriage:ride([0,.93,.86],'drive'),tractor:ride([0,.86,-.44],'drive',{turn:3}),
 sleigh:ride([0,.52,.38],'drive',{fly:.8}),hbumper:ride([0,.5,-.2],'drive',{turn:5}),gcloud:ride([0,.42,0],'float',{fly:.6}),
 airballoon:ride([0,.12,0],'wave',{fly:1.6}),helicopter:ride([0,.84,.06],'drive',{fly:2.2}),biplane:ride([0,.93,-.16],'drive',{fly:1.8}),
 coralgt:ride([-.28,.5,-.13],'drive',{fit:.57}),tide:ride([-.28,.5,-.13],'drive',{fit:.64}),auroragt:ride([-.28,.5,-.13],'drive',{fit:.57,fly:2}),
 panthergt:ride([-.28,.5,-.13],'drive',{fit:.56,doors:1}),neptunegt:ride([-.28,.5,-.13],'drive',{fit:.56,doors:1}),royallimo:ride([-.28,.6,.1],'drive',{fit:.66,turn:3,doors:1}),
 diamondgt:ride([-.28,.5,-.13],'drive',{fit:.56,doors:1}),dragongt:ride([-.28,.5,-.13],'drive',{fit:.56,fly:2,doors:1}),novagt:ride([-.28,.5,-.13],'drive',{fit:.56,fly:2.2}),
 moonufo:ride([-.28,.5,-.13],'drive',{fit:.56,fly:2.4,far:1}),starshuttle:ride([-.28,.5,-.13],'drive',{fit:.56,fly:2.4,far:1}),mantaship:ride([-.28,.5,-.13],'drive',{fit:.56,fly:2.4,far:1,turn:3}),
 starsail:ride([0,.97,-1.34],'drive',{fit:.62,fly:2.4,far:1,turn:2.4}),galaxyacht:ride([-.3,1.56,-.07],'drive',{fit:.56,fly:2.6,far:1,turn:2.4})
};
// Everything else somebody can do outside. on: the part of the model that
// carries the player · back: how far from the middle they stand · stand: the spot
// beside it · at with do:'use': a place inside the model, `sits` on a stool there.
// What there is to do indoors is in nest-chores.js.
const act=(do_,say,o={})=>({do:do_,say,...o});
export const acts={
 shower:act('wash','Tắm vòi sen',{end:'Tắt nước'}),basin:act('wash','Rửa tay',{end:'Khóa vòi'}),
 washer:act('wash','Giặt đồ',{end:'Tắt máy'}),toilet:act('toilet','Ngồi',{end:'Đứng dậy'}),
 laundry:act('use','Xếp đồ giặt',{arms:'pull',end:'Xong'}),towel:act('use','Lấy khăn',{arms:'reach',end:'Xong'}),
 bathshelf:act('use','Lấy đồ',{arms:'reach',end:'Xong'}),mirrorbath:act('use','Soi gương',{arms:'wave',end:'Xong'}),
 swing:act('ride','Đu xích đu',{at:[-.3,.54,.12],other:[.3,.54,.12],sit:'swing',on:0}),
 tswing:act('ride','Đu xích đu hoa',{at:[-.25,.59,.095],other:[.25,.59,.095],sit:'swing',on:0}),eggswing:act('ride','Đu xích đu',{at:[0,.62,.06],sit:'swing',on:0}),
 seesaw:act('ride','Chơi bập bênh',{at:[1.04,.5,0],face:-pi/2,mate:[-1.04,.5,0],sit:'hold',on:0}),roundabout:act('ride','Quay vòng',{at:[.58,.18,0],face:-pi/2,mate:[-.58,.18,0],sit:'grip',on:0}),
 hcarousel:act('ride','Cưỡi ngựa gỗ',{at:[1.04,.9,0],face:pi,sit:'saddle',on:1}),hammock:act('ride','Nằm võng đu đưa',{at:[-.1,.46,0],face:pi/2,sit:'lie',on:0}),
 trampoline:act('bounce','Nhún nhảy'),slide:act('slide','Chơi cầu trượt'),pool:act('swim','Bơi'),jacuzzi:act('soak','Ngâm bồn',{at:[-.3,.2,-.25]}),
 bathtub:act('soak','Ngâm bồn',{at:[-.34,.14,0],face:pi/2}),clawtub:act('soak','Ngâm bồn',{at:[-.34,.24,0],face:pi/2}),
 hoop:act('shoot','Ném bóng rổ',{back:1.9}),goalpost:act('kick','Sút bóng',{back:2.2}),monkeybars:act('hang','Đu thang'),treehouse:act('climb','Leo lên nhà cây'),
 treadmill:act('run','Chạy bộ'),
 bbq:act('use','Nướng đồ ăn',{arms:'cook',prop:'spoon'}),campfire:act('use','Sưởi ấm',{arms:'warm'}),stove:act('use','Nấu ăn',{arms:'cook',prop:'spoon'}),stovewood:act('use','Nấu ăn',{arms:'cook',prop:'spoon'}),
 bed_veg:act('use','Tưới rau',{arms:'pour',prop:'can'}),flowerbed:act('use','Tưới hoa',{arms:'pour',prop:'can'}),flowerround:act('use','Tưới hoa',{arms:'pour',prop:'can'}),greenhouse:act('use','Chăm cây',{arms:'pour',prop:'can',at:[.1,.12,0]}),
 well:act('use','Múc nước',{arms:'pull'}),telescope:act('use','Ngắm sao',{arms:'look',stand:[0,-.66]}),sandbox:act('use','Xây lâu đài cát',{arms:'dig'}),snowman:act('use','Đắp người tuyết',{arms:'dig'}),
 fountain:act('use','Thả đồng xu',{arms:'toss'}),pond:act('use','Cho cá ăn',{arms:'toss'}),gaspump:act('use','Đổ xăng',{arms:'reach'}),mailbox:act('use','Mở thùng thư',{arms:'look'}),
 windmill:act('use','Ngắm cối xay',{arms:'wave'}),basketboat:act('soak','Chèo thuyền thúng',{at:[0,.02,-.08],row:1}),drums:act('use','Đánh trống',{arms:'drum',prop:'sticks',at:[0,.52,-.42],sits:1}),arcade:act('use','Chơi máy',{arms:'drum',top:.84}),pooltable:act('use','Chơi bida',{arms:'cue',prop:'cue'}),
 ymoon:act('ride','Đu xích đu trăng',{at:[0,.52,.05],sit:'swing',on:0}),yfount:act('use','Thả xu ước nguyện',{arms:'toss'}),yfall:act('use','Cho cá chép ăn',{arms:'toss'}),yswan:act('use','Cho thiên nga ăn',{arms:'toss'}),ywish:act('use','Treo điều ước',{arms:'up'}),
 wspa:act('soak','Ngâm bồn',{at:[0,.02,-.52],ring:1}),
 ...Object.fromEntries(Object.keys(basins).map(id=>[id,act('basin','Bơi',{end:'Lên bờ'})])),
 ...chores
};
// The little driver sits inside the cockpit at every size of the car.
// The same proportions on both screens. A toy may be resized in the editor.
const seats={bunk:.8,chair:.9,chairpad:.9,chairdesk:.94,chairroyal:.94,stool:.86,barstool:.88,bench:.88,benchout:.92,sofa2:.93,sofa3:.92,sofal:.9,bed2:.98,bedlow:.98,bedcloud:.98,sbed:.9,yteatime:.7,zbanquet:.84,ywist:.78,ylog:.82,kdonut:.86,zvanity:.72,campset:.85};
const drivers={car:.56,jeep:.56,icecream:.53,police:.51,pickup:.53,camper:.6,firetruck:.56,bus:.48,helicopter:.54,biplane:.56,convertible:.52,racecar:.54,hotrod:.55,tuktuk:.53,golfcart:.55,tractor:.68,digger:.63,carriage:.58,scooter:.48,xemay:.48,tandem:.72,bicycle:.78,ebike:.77,trike:.53,sportbike:.69,hbumper:.75,airballoon:.73};
const playFit={shower:.83,basin:.98,washer:.88,toilet:.71,bathtub:.77,hbath:.74,zlotustub:.74,drums:.86,greenhouse:.8,picnic:.82,trada:.7,stonechess:.78,piano:.8,grand:.8,ipiano:.8,hharp:.8,mroyal:.8,mrose:.8,mgalaxy:.8,maqua:.8,mneon:.8,mtranh:.8,mswan:.8,clawtub:.77,jacuzzi:.81,pool:.84,basketboat:.78,swing:.6,tswing:.5,eggswing:.64,ymoon:.67,seesaw:.72,roundabout:.65,hcarousel:.56,hammock:.86,slide:.52,trampoline:.8,monkeybars:.84,treehouse:.65,wspa:.82};
// Who stands beside a piece keeps their own size, however large the piece is.
const beside=id=>acts[id]?.do==='use'&&!acts[id].at;
export function driverFit(id,scale){
 if(beside(id))return 1;
 // A larger pool has more water, not larger swimmers.
 if(canSwim(id))return clamp(scale,30,100)/100;
 const fit=rides[id]?.fit||drivers[id]||playFit[id]||seats[id]||1;
 return fit*clamp(scale,30,300)/100
}
// Who keeps their feet on the ground there, and so the soft shadow under them.
export const grounded=id=>{const a=acts[id];return !!a&&(['shoot','kick','wash','run'].includes(a.do)||a.do==='use'&&!a.sits)};
// Pin both players to the moving part *as drawn here*, so that a delayed pose
// from a friend's phone cannot leave them hovering above a moving bench.
const mount=new T.Matrix4(),inverse=new T.Matrix4(),unit=new T.Vector3(),up=new T.Vector3(0,1,0);
export function takeSeat(actor,b,id,slot,fit,pet=false){
 const a=acts[id],horse=id==='hcarousel',part=b.userData.moves[a.on+(horse?slot:0)];
 const at=slot&&(a.other||a.mate)||a.at,face=(a.face||0)+(slot&&a.mate?pi:0);
 mount.makeRotationY(face).setPosition(...at);
 if(part)mount.premultiply(inverse.copy(part.userData.part.base).invert()).premultiply(part.matrix);
 b.updateWorldMatrix(true,false);mount.premultiply(b.matrixWorld).decompose(actor.position,actor.quaternion,unit);
 if(pet)return;
 if(a.sit==='lie'){actor.rotateX(-pi/2);actor.translateY(-.55*fit);actor.translateZ(.05*fit)}
 else if(a.sit!=='grip')actor.position.addScaledVector(unit.copy(up).applyQuaternion(actor.quaternion),-.26*fit)
}
export const canRide=id=>Object.hasOwn(rides,id),canAct=id=>Object.hasOwn(acts,id);
// What the button beside a piece says.
export function verbOf(id){
 const q=items[id],r=rides[id];
 if(r)return r.fly?'Bay thử':r.sit==='saddle'?'Cưỡi':r.sit==='push'?'Đẩy xe':r.sit==='bike'||r.sit==='kick'||r.sit==='board'?'Chạy xe':'Lái xe';
 return acts[id]?.say||spells[id]?.say||(q.lie?'Nằm nghỉ':q.seat?'Ngồi':'')
}

// ---- Arms and legs ------------------------------------------------------------
export function limbs(actor,{hip=[0,0],knee=[0,0],arm=[0,0],out=.12,wide=.09,elbow=0,spine=0,nod=0,look=0,bob=0}){
 const j=actor.joints;
 if(j){j.spine.rotation.set(spine,0,0);j.spine.position.y=.5+bob}
 for(let i=0;i<2;i++){
  const s=i?1:-1;actor.limbs[i*2].rotation.set(hip[i],0,s*wide);if(j)j.knees[i].rotation.x=knee[i];
  actor.limbs[i*2+1].rotation.set(arm[i],0,s*out);actor.wrists?.[i]?.rotation.set(elbow,0,0)
 }
 actor.top.rotation.set(nod,look,0)
}
const both=v=>[v,v];
// While a song is played the hands follow its notes: when each hand last struck.
export const fingers={on:false,hit:[-9,-9]};
const struck=i=>{const u=performance.now()/1000-fingers.hit[i];return u<.32?Math.sin(u/.32*Math.PI):0};
// Each way to hold on, from the time and how far the wheels have turned.
const holds={
 bike:(t,g)=>{const a=g.run*3,s=Math.sin(a),c=Math.cos(a);return {hip:[-.95-.42*s,-.95+.42*s],knee:[1-.42*c,1+.42*c],arm:both(-1.08),out:.2,spine:.16}},
 moto:()=>({hip:both(-1.12),knee:both(1.5),wide:.2,arm:both(-1.12),out:.24,spine:.14}),
 saddle:(t,g)=>({hip:both(-.92),knee:both(1),wide:.5,arm:both(-.82),out:.1,bob:Math.abs(Math.sin(g.run*3.4))*.05*g.gait,spine:.06}),
 drive:(t,g)=>({hip:both(-1.45),knee:both(1.3),arm:[-1.2-.1*g.steer,-1.2+.1*g.steer],out:.02,look:-g.steer*.25}),
 float:t=>({hip:both(-1.5),knee:both(1.9),wide:.4,arm:both(-.3),out:.7,look:Math.sin(t*.7)*.2}),
 wave:t=>({arm:[-.25,-2.6],out:.3+.2*Math.sin(t*5),look:Math.sin(t*.5)*.4}),
 board:(t,g)=>({hip:[-.22,.12],knee:both(.32),wide:.2,arm:[-.2,-.2],out:.75+.12*Math.sin(t*2),look:-.9,spine:.06}),
 kick:(t,g)=>{const s=Math.sin(g.run*2.4);return {hip:[-.05,s*.55*g.gait],knee:[.1,Math.max(0,s)*.5*g.gait],arm:both(-1.15),out:.02}},
 push:(t,g)=>{const s=Math.sin(g.run*4.6)*.55*g.gait;return {hip:[s,-s],knee:[Math.max(0,s)*.7,Math.max(0,-s)*.7],arm:both(-1.3),out:.05,spine:.12*g.gait}},
 swing:(t,g)=>{const s=Math.sin(g.rev*1.9)*g.gait;return {hip:both(-1.35-.2*s),knee:both(1.15+.5*s),arm:both(-.6),out:.55,spine:-.1*s}},
 hold:(t,g)=>({hip:both(-1.2),knee:both(1.2),wide:.3,arm:both(-1.05),out:.05}),
 grip:t=>({arm:both(-1.2),out:.2,look:Math.sin(t*.9)*.5}),
 lie:t=>({spine:.2,hip:[-.42,-.24],knee:[.3,.1],arm:[-2.7,-.25],out:.3,nod:.16,look:Math.sin(t*.5)*.2})
};
const arms={
 cook:t=>({arm:[-.5,-1.15+.22*Math.sin(t*6)],out:.1+.08*Math.cos(t*6),elbow:-.4,nod:.18}),
 warm:t=>({arm:both(-1.25+.06*Math.sin(t*2)),out:.12,elbow:-.1,nod:.1}),
 pour:t=>({arm:[-.2,-1.1+.16*Math.sin(t*1.8)],out:.12,spine:.18,nod:.2,look:Math.sin(t*.9)*.3}),
 pull:t=>{const s=Math.sin(t*3.2);return {arm:[-1.2+.5*s,-1.2-.5*s],out:.05,spine:.1+.06*s}},
 look:t=>({arm:both(-1.35),out:.02,elbow:-.7,spine:.12,nod:.05+.04*Math.sin(t)}),
 dig:t=>{const s=Math.sin(t*4);return {hip:both(-1.5),knee:both(2.1),arm:[-1+.3*s,-1-.3*s],out:.06,spine:.3,low:.3}},
 toss:t=>{const u=t%2.4/2.4;return {arm:[-.1,u<.25?-.6-u*6:u<.4?-2.1+(u-.25)*9:-.5],out:.14,nod:.08}},
 wave:t=>({arm:[-.1,-2.7],out:.25+.25*Math.sin(t*6),look:Math.sin(t*.6)*.3}),
 drum:t=>fingers.on?{arm:[-1.24+.5*struck(0),-1.24+.5*struck(1)],out:.16+.06*Math.sin(t*1.1),elbow:-.36,spine:.06,nod:.1+.07*struck(0)+.07*struck(1),look:Math.sin(t*1.1)*.2}:({arm:[-1.1+.28*Math.sin(t*11),-1.1-.28*Math.sin(t*11)],out:.12,elbow:-.35,nod:.12+.05*Math.sin(t*11)}),
 reach:t=>({arm:[-.1,-1.35+.08*Math.sin(t*5)],out:.05,spine:.12,nod:.12}),
 shake:t=>({arm:both(-1.25+.1*Math.sin(t*16)),out:.05,elbow:-.2,spine:.08}),
 taste:t=>({arm:[-.1,-1.7+.2*Math.sin(t*5)],out:.02,elbow:-1.2,nod:.08*Math.sin(t*10)}),
 // Indoors.
 read:t=>({arm:both(-.72),out:-.02,elbow:-.72,nod:.26+.03*Math.sin(t),look:Math.sin(t*1.3)*.12}),
 type:t=>({arm:[-1.02+.07*Math.sin(t*13),-1.02-.07*Math.sin(t*11)],out:-.04,elbow:-.3,nod:.14,look:Math.sin(t*.8)*.1}),
 keys:t=>fingers.on?{arm:[-1.16+.16*struck(0),-1.16+.16*struck(1)],out:.08+.1*Math.sin(t*.9),elbow:-.2,spine:.05,nod:.1+.05*struck(0)+.05*struck(1),look:Math.sin(t*.9)*.16}:({arm:[-1.08+.08*Math.sin(t*9),-1.08+.08*Math.sin(t*9+2)],out:.12+.12*Math.sin(t*1.7),elbow:-.24,nod:.1+.05*Math.sin(t*4.5),look:Math.sin(t*1.7)*.18}),
 mallets:t=>({arm:fingers.on?[-1.25+.34*struck(0),-1.25+.34*struck(1)]:[-1.1+.24*Math.sin(t*8),-1.1-.24*Math.sin(t*8)],out:.1+.08*Math.sin(t*1.3),elbow:-.3,nod:.18,look:Math.sin(t*1.3)*.2}),
 strum:t=>fingers.on?{arm:[-1.35+.08*Math.sin(t*1.3),-1.05+.24*struck(1)-.2*struck(0)],out:.06,elbow:-.3,nod:.08+.05*struck(1),look:Math.sin(t*.9)*.18}:({arm:[-1.35+.1*Math.sin(t*2),-1.05+.26*Math.sin(t*7)],out:.06,elbow:-.3,nod:.08,look:Math.sin(t)*.2}),
 groom:t=>({arm:[-.2,-2.35+.24*Math.sin(t*4)],out:.12,elbow:-.7,look:.22*Math.sin(t*1.2),nod:-.04}),
 scrub:t=>({arm:[-.95,-1+.16*Math.sin(t*7)],out:.02+.1*Math.cos(t*7),elbow:-.25,spine:.14,nod:.22}),
 chop:t=>({arm:[-.92,-.98-.34*Math.max(0,Math.sin(t*9))],out:0,elbow:-.28,nod:.24}),
 paint:t=>({arm:[-.35,-1.42+.2*Math.sin(t*2.3)],out:.04+.2*Math.cos(t*2.3),elbow:-.15,look:.1*Math.sin(t*.9)}),
 sip:t=>{const u=(1-Math.cos(t*1.8))/2;return {arm:[-.1,-.95-.62*u],out:.04-.12*u,elbow:-.45-.75*u,nod:-.1*u}},
 up:t=>({arm:[-2.55+.26*Math.sin(t*2.6),-2.55-.26*Math.sin(t*2.6)],out:.1,nod:-.18,look:Math.sin(t*1.3)*.15}),
 rock:t=>({arm:both(-1.02),out:.02+.05*Math.sin(t*2),elbow:-.2,spine:.1+.05*Math.sin(t*2),nod:.2,look:.1*Math.sin(t)}),
 admire:t=>({arm:both(-.72),out:-.16,elbow:-.9,look:.22*Math.sin(t*.8),nod:-.06+.05*Math.sin(t*1.6)}),
 pet:t=>({arm:[-.15,-1.18+.2*Math.sin(t*3)],out:.04,elbow:-.1,spine:.1,nod:.14}),
 // At a party: a clap, a light stick swung overhead and a raised glass.
 clap:t=>{const s=Math.abs(Math.sin(t*9));return {arm:both(-1.75),out:-.3+.42*s,elbow:-.35,nod:.06*s,look:.1*Math.sin(t*2)}},
 stick:t=>({arm:[-.4,-2.8],out:.1+.34*Math.sin(t*5.6),look:.2*Math.sin(t*2.8),nod:-.08}),
 cheers:t=>({arm:[-.15,-1.9-.35*Math.min(1,Math.abs(Math.sin(t*1.6))*1.6)],out:.06,elbow:-.35,nod:-.1}),
 hug:t=>({arm:both(-1.3),out:-.12+.03*Math.sin(t*4),elbow:-.4,spine:.14,look:.12*Math.sin(t*3)})
};
// One short movement of somebody who stands beside a piece.
export const gesture=(actor,name,t)=>limbs(actor,(arms[name]||arms.reach)(t));

// ---- One player outside ----------------------------------------------------------
export function playground(host){
 // host: home, level, hero, herd, bodies, size, storey(), ways(skip), ground(x,z),
 // roomy(x,z), paint, world, say(event) and shaken() after something has moved.
 let now=null,ball=null,rings=null;
 const v=new T.Vector3(),e=new T.Euler(0,0,0,'YXZ');
 const bodyOf=it=>host.bodies.get(it.n),scaleOf=it=>it.s/100;
 const tripOf=b=>b.userData.trip??={run:0,rev:0,gait:0,steer:0};
 // An orange one with dark seams for the hoop, a white one with dark spots for the goal.
 function toys(kick=false){
  if(ball?.userData.kick===kick)return ball;
  ball?.geometry.dispose();ball?.removeFromParent();
  const k=kit(3),dark=0x3b3a42;k.ball(0,0,0,.13,.13,.13,kick?0xfffcf3:0xe07a34,16);
  if(kick)for(let i=0;i<12;i++){const y=1-(i+.5)/6,a=i*2.4,q=Math.sqrt(1-y*y);k.ball(Math.sin(a)*q*.106,y*.106,Math.cos(a)*q*.106,.032,.032,.032,dark,7)}
  else{k.hoop(0,0,0,.131,.005,dark);k.hoop(0,0,0,.131,.005,dark,{lie:true})}
  ball=new T.Mesh(k.finish(false).solid,host.paint.solid);ball.castShadow=true;ball.visible=false;ball.userData.kick=kick;host.world.add(ball);return ball
 }
 // From the middle of a piece to the world.
 const world=(it,x,y,z)=>{const a=it.r*pi/180,s=scaleOf(it),c=Math.cos(a),d=Math.sin(a);return {x:it.x+(x*c+z*d)*s,y:it.y+host.ground(it.f,it.x,it.z)+y*s,z:it.z+(z*c-x*d)*s}};
 // `show` lets a buyer see somebody on it while it stays where it is.
 function start(it,{show=false}={}){
  const r=rides[it.id],a=acts[it.id],b=bodyOf(it),hero=host.hero;if(!hero||!b||!r&&!a)return false;
  if(r&&!show&&it.f){host.say('ground');return false}
  const mask=show?0:host.occupied?.(it)||0,seat=available(it.id,mask);
  const lift=r&&seat>0&&host.lift?.(it);
  if(seat===-1||r&&seat>0&&!lift){host.say('taken');return false}
  const from={x:hero.x,z:hero.z};stop();hero.path=[];hero.then=null;hero.rest={it,lie:false,play:true};hero.f=it.f;
  if(lift)now={kind:'passenger',seat,it,r,b:lift,since:0};
  else if(r){now={kind:'ride',seat,show,it,r,b,x:it.x,z:it.z,yaw:it.r*pi/180,v:0,stick:null,path:[],alt:0,up:0,lean:0,spool:0,land:null,under:!show&&!!r.fly&&covered(it.x,it.z),since:0,was:{x:it.x,z:it.z,r:it.r,f:it.f,y:it.y,t:it.t}};b.rotation.order='YXZ';b.userData.trip={run:0,rev:0,gait:0,steer:0}}
  else{if(show){const g=gate(it);Object.assign(hero,{x:g.x,z:g.z})}now={kind:'act',it,a,b,seat,show,since:0,count:0,beat:-1};tripOf(b);if(a.do==='basin')dive(now,from);if(a.do==='shoot'||a.do==='kick')toys(a.do==='kick').visible=true}
  handOver(hero.actor,a?.prop,host.paint,a?.hold?it:null);now.before=hero.actor.a.scale.clone();now.fit=driverFit(it.id,it.s);hero.actor.a.scale.multiplyScalar(now.fit)
  host.shaken(true);return true
 }
 // Leave everything as it stands. A vehicle stays where it was driven.
 function stop(){
  if(!now)return null;const old=now;apart(old);now=null;if(ball)ball.visible=false;if(rings)rings.visible=false;if(host.hero)handOver(host.hero.actor,'',host.paint);
  for(const p of host.herd)delete p.seat;
  if(host.hero?.rest?.play)host.hero.rest=null;
  if(host.hero)stepUnder(host.hero.actor,0,host.paint);old.open?.(null);if(old.a?.hold)old.b.visible=old.b.userData.show!==false;
  if(old.before&&host.hero)host.hero.actor.a.scale.copy(old.before);
  if(old.kind==='passenger'){host.shaken(true);return old}
  if(old.show){old.b.rotation.set(0,old.it.r*pi/180,(old.it.t||0)*pi/180);delete old.b.userData.trip;stir(old.b,0)}
  else if(old.foreign)old.b.removeFromParent();
  else if(old.kind==='ride'){
   const {it,b}=old;Object.assign(it,{x:Math.round(old.x*20)/20,z:Math.round(old.z*20)/20,r:(Math.round(old.yaw*180/pi)%360+360)%360,y:0});delete it.t;
   b.rotation.set(0,it.r*pi/180,0);old.moved=Math.hypot(it.x-old.was.x,it.z-old.was.z)>.2||Math.abs(turn((it.r-old.was.r)*pi/180))>.15
   if(!old.moved){Object.assign(it,old.was);b.rotation.set(0,it.r*pi/180,(it.t||0)*pi/180)}
   // The fire goes out, and the doors let the player go.
   b.userData.trip.gait=0;if(old.r.doors)b.userData.trip.out=0;easing.add(b)
  }else easing.add(old.b);
  host.shaken(true);return old
 }
 // Swings come to rest by themselves after their rider has left.
 const easing=new Set();
 function settle(dt){
  for(const b of easing){const g=b.userData.trip;if(!g||now?.b===b){easing.delete(b);continue}
   if(rides[b.userData.it?.id]){if(g.out>=0&&g.out<1.3){g.out+=dt;g.open=Math.min(1,ajar(g.out))}else{delete g.out;g.open=0;easing.delete(b)}stir(b,g.at||0);continue}
   g.gait*=Math.exp(-dt*1.6);g.rev+=dt*(b.userData.it?.id==='roundabout'?g.gait:1);if(g.gait<.02){g.gait=0;easing.delete(b)}stir(b,g.at||0)}
  return easing.size>0
 }
 // ---- Driving ------------------------------------------------------------------
 // How many of the corners would stand in something.
 function hits(d,x,z,yaw){
  const s=scaleOf(d.it),it=items[d.it.id],w=it.w*s*.4,l=it.d*s*.44,c=Math.cos(yaw),k=Math.sin(yaw),wide=it.w*s>.8,ways=host.ways(d.it);let n=0;
  for(const [a,b] of [[0,0],[w,l],[-w,l],[w,-l],[-w,-l],[0,l],[0,-l]]){const X=x+a*c+b*k,Z=z+b*c-a*k;if(!ways.free(0,X,Z)||wide&&host.roomy(X,Z))n++}
  return n
 }
 // Whatever flies keeps out of the houses: under a roof it glides low through the
 // rooms and the door, in the yard it goes around the walls, and only above the
 // highest roof may it cross. How many of its edges are under a roof here:
 function eaves(d,x,z){
  const s=scaleOf(d.it),it=items[d.it.id],R=Math.min(1.5,Math.max(it.w,it.d)*s*.45)+.55;let n=0;
  for(let i=0;i<8;i++)if(host.roofed?.(x+Math.sin(i*pi/4)*R,z+Math.cos(i*pi/4)*R))n++;
  return n
 }
 const covered=(x,z)=>!!host.roofed?.(x,z),aloft=d=>d.alt>host.tall()+.05;
 // Every home in sight, the one in the middle first: whatever flies may cross them all.
 const lands=()=>host.lands?.()||[{x:0,z:0,...host.lot()}];
 // How far outside of the nearest home a spot is, 0 over the land itself.
 const offshore=(x,z)=>{let near=Infinity;for(const l of lands())near=Math.min(near,Math.hypot(Math.max(0,Math.abs(x-l.x)-l.w/2),Math.max(0,Math.abs(z-l.z)-l.d/2)));return near};
 // A step that ends at the edge of the sky. Whoever is beyond it only comes back.
 const upTo=(v,by,a,b)=>by>0?Math.max(v,Math.min(b,v+by)):Math.min(v,Math.max(a,v+by));
 function roam(d,dx,dz){
  const m=d.r.far?flight.far:flight.near;let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const l of lands()){x0=Math.min(x0,l.x-l.w/2);x1=Math.max(x1,l.x+l.w/2);z0=Math.min(z0,l.z-l.d/2);z1=Math.max(z1,l.z+l.d/2)}
  return [upTo(d.x,dx,x0-m,x1+m),upTo(d.z,dz,z0-m,z1+m)]
 }
 // Over the homes everything cruises above the roofs. A ship sinks to the animals once it
 // is out of reach of the land, and looks ahead, so that it is up again before it returns.
 const reef=4,open=12;
 function cruise(d,dt){
  const roof=host.tall();d.roof=Math.max(roof,(d.roof??roof)-dt*1.2);const top=d.r.fly+d.roof;if(!d.r.far||d.land&&d.path.length<1)return top;
  const ahead=1.7,out=Math.min(offshore(d.x,d.z),offshore(d.x+(d.vx||0)*ahead,d.z+(d.vz||0)*ahead)),k=clamp((out-reef)/(open-reef),0,1);
  return top+((d.beside?d.beside.y:host.shoal?.(d.x,d.z)??6)-top)*k*k*(3-2*k)
 }
 function mayFly(d,x,z){
  if(aloft(d))return true;
  const far=d.r.far?offshore(d.x,d.z):0;if(far>0){const to=offshore(x,z);return to>reef||to>=far}
  const ways=host.ways(d.it),open=ways.free(0,x,z)||!ways.free(0,d.x,d.z);
  if(covered(d.x,d.z))return open;
  const lot=host.lot(),off=(a,b)=>Math.max(Math.abs(a)-lot.w/2,Math.abs(b)-lot.d/2);
  return !covered(x,z)&&eaves(d,x,z)<=eaves(d,d.x,d.z)&&(open||d.alt>1.8)&&(off(x,z)<.8||off(x,z)<=off(d.x,d.z))
 }
 function drive(d,dt){
  const {r}=d,g=d.b.userData.trip,air=!!r.fly;let want=d.show?{x:Math.sin(d.yaw)*.6,z:Math.cos(d.yaw)*.6}:d.land?null:d.stick;d.since+=dt;
  if(want&&!d.land)d.path=[];
  // Somebody who steers, lands or crosses a bridge leaves the animals. They may leave, too.
  if(d.beside&&(want||d.land||d.span||!d.beside.where(d.beside)))apart(d);
  // The last steps in the air are a glide: with few pictures a second a ship would circle the spot.
  let glide=null;
  if(!want&&d.path.length){
   const p=d.path[0],dx=p.x-d.x,dz=p.z-d.z,far=Math.hypot(dx,dz),last=d.path.length===1;
   if(far<(last?.3:.6)){d.path.shift();d.stuck=0}else{const k=last?Math.min(1,.25+far/1.6):1;want={x:dx/far*k,z:dz/far*k};if(air&&last&&!d.span&&far<2.4&&aloft(d))glide={x:dx/far,z:dz/far,far}}
  }
  const power=want?Math.min(1,Math.hypot(want.x,want.z)):0,off=power>.05?turn(Math.atan2(want.x,want.z)-d.yaw):0,rate=clamp(off*2.2,-1,1)*r.turn*(.35+.65*Math.min(1,d.v/1.5));
  if(air&&(power>.05||d.span))d.launched=true;
  if(power>.05&&!glide)d.yaw=turn(d.yaw+(Math.abs(rate*dt)>Math.abs(off)?off:rate*dt));
  const wild=r.far&&!d.show&&!d.beside?clamp((offshore(d.x,d.z)-8)/16,0,1):0;
  const top=air&&d.up<.5?0:rideSpeed[d.it.id]*(1+(flight.boost-1)*wild)*power*Math.max(.18,Math.cos(clamp(off,-1.5,1.5)));if(!d.beside)d.v+=(top-d.v)*(1-Math.exp(-dt*(top>d.v?2.4:4.5)));if(d.v<.02&&!power)d.v=0;
  if(glide)d.v=Math.min(d.v,.6+glide.far*2.4)+(d.v<.6?1.5*dt:0);
  let step=d.v*dt;const dx=d.show?0:Math.sin(d.yaw)*step,dz=d.show?0:Math.cos(d.yaw)*step,x0=d.x,z0=d.z,y0=d.alt;
  if(d.beside)step=alongside(d,dt);
  else if(d.span){
   // Follow the found path up to the bridge, then the centre line. Unlike yard
   // collisions, the strip over the gap has no cells in either home's grid.
   const p=d.path[0];
   if(p&&(!air||d.under||aloft(d))){const x=p.x-d.x,z=p.z-d.z,k=Math.min(1,step/(Math.hypot(x,z)||1));d.x+=x*k;d.z+=z*k}
  }else if(air){
   if(glide)step=Math.min(glide.far,Math.max(.6,d.v)*dt);
   const [x,z]=glide?[d.x+glide.x*step,d.z+glide.z*step]:roam(d,dx,dz);
   if(mayFly(d,x,z)){d.x=x;d.z=z}
   else if(Math.abs(dx)>1e-4&&mayFly(d,x,d.z))d.x=x;else if(Math.abs(dz)>1e-4&&mayFly(d,d.x,z))d.z=z;else d.v*=.8
  }
  else if(step&&!d.show){
   const was=hits(d,d.x,d.z,d.yaw),ok=(x,z)=>{const h=hits(d,x,z,d.yaw);return !h||h<=was&&was>0&&h<7};
   if(ok(d.x+dx,d.z+dz)){d.x+=dx;d.z+=dz;d.stuck=0}
   else{
    // Slide along a fence instead of stopping dead.
    if(ok(d.x+dx,d.z))d.x+=dx;else if(ok(d.x,d.z+dz))d.z+=dz;else{if(d.v>1.6)host.say('bump');d.v*=.2}
    d.v*=.94;d.stuck=(d.stuck||0)+dt;if(d.stuck>1.2)d.path=[]
   }
  }
  // Take off, cruise above the roofs, and come down once over the clearing.
  if(air&&!d.show&&!aloft(d)){if(covered(d.x,d.z))d.under=true;else if(d.under&&!eaves(d,d.x,d.z))d.under=false}else d.under=false;
  const flies=air&&d.launched&&!(d.land&&!d.path.length),high=!flies?0:d.show?.7:d.under?.22:cruise(d,dt),climb=dt*(r.far?7:2.6);d.up+=((flies?1:0)-d.up)*(1-Math.exp(-dt*1.4));
  const lift=high-d.alt;d.alt+=clamp(lift,-climb,climb)*Math.min(1,.25+Math.abs(lift));if(d.alt<.03&&!flies)d.alt=0;
  if(dt){const k=1-Math.exp(-dt*5);d.vx=(d.vx||0)+((d.x-x0)/dt-(d.vx||0))*k;d.vz=(d.vz||0)+((d.z-z0)/dt-(d.vz||0))*k;d.vy=(d.vy||0)+((d.alt-y0)/dt-(d.vy||0))*k}
  d.spool+=((air&&!d.launched||d.land&&d.alt<.2?0:1)-d.spool)*(1-Math.exp(-dt*2.2));
  g.run+=step/scaleOf(d.it);g.rev+=dt*3.4*(air?d.spool:.25+.75*Math.min(1,d.v));g.gait+=(Math.min(1,d.v/1.1)-g.gait)*(1-Math.exp(-dt*8));g.steer+=((d.beside?d.bank||0:clamp(off,-1,1)*Math.min(1,power*2))-g.steer)*(1-Math.exp(-dt*6));
  d.lean+=((r.lean?-1:air?-.7:.12)*g.steer*Math.min(1,d.v/3)*.3-d.lean)*(1-Math.exp(-dt*7));
  if(r.doors)g.open=Math.min(1,ajar(d.since));
  const floor=host.ground(d.show?d.it.f:0,d.x,d.z)+(d.show?d.it.y:0),shake=air?Math.sin(d.since*1.6)*.05*d.up:Math.sin(g.run*7)*.008*Math.min(1,d.v);
  d.b.position.set(d.x,floor+d.alt+shake,d.z);d.b.rotation.set(air?(.12*Math.min(1.2,d.v/rideSpeed[d.it.id])-(r.far?.03*clamp(d.vy||0,-7,7):0))*d.up:(top-d.v)*-.012,d.yaw,d.lean);stir(d.b,d.since);
  const hero=host.hero,s=scaleOf(d.it),[x,y,z]=r.at,stand=['board','kick','push','wave'].includes(r.sit),a=hero.actor.a;
  v.set(x*s,y*s-(stand?0:.26*(d.fit||1)),z*s).applyEuler(d.b.rotation).add(d.b.position);a.position.copy(v);
  if(r.sit==='push')a.position.y=floor;
  e.set(d.b.rotation.x,d.yaw+(r.sit==='board'?pi/2:0),d.b.rotation.z,'YXZ');a.rotation.copy(e);
  limbs(hero.actor,holds[r.sit](d.since,g));
  Object.assign(hero,{x:d.x,z:d.z,y:d.alt,yaw:d.yaw,f:d.show?d.it.f:0});
  if(d.span&&!d.path.length){
   const {n,then}=d.span;d.span=null;d.v=0;then(n)
  }
  if(d.land&&!d.path.length&&d.alt===0){const fn=d.land;d.land=null;fn()}
 }
 // ---- Beside the animals ---------------------------------------------------------
 // where(q) fills in x, y, z and yaw of a place beside one of them, again for every
 // picture, or says false when it is gone. `done` runs when the ship goes its own way again.
 function join(where,done){
  const d=now;if(d?.kind!=='ride'||!d.r.far||d.show||d.span||d.land||d.under)return false;
  const q={where,done,x:d.x,y:d.alt,z:d.z,yaw:d.yaw};if(!where(q))return false;
  const old=d.beside;d.beside=q;old?.done?.(true);d.launched=true;d.stick=null;d.path=[];return true
 }
 function apart(d=now){const q=d?.beside;if(!q)return;d.beside=null;q.done?.(false)}
 // It hurries there, then goes as fast as they do and turns the way they swim.
 function alongside(d,dt){
  const q=d.beside,dx=q.x-d.x,dz=q.z-d.z,far=Math.hypot(dx,dz)||1e-6,most=rideSpeed[d.it.id]*flight.boost*1.25;
  if(d.up<.5){d.v=0;return 0}
  d.v+=(Math.min(most,far*1.5)-d.v)*(1-Math.exp(-dt*(far>9?1.8:5)));const step=Math.min(far,d.v*dt),x=d.x+dx/far*step,z=d.z+dz/far*step;
  if(mayFly(d,x,z)){d.x=x;d.z=z}else d.v*=.8;
  const off=turn((far>8?Math.atan2(dx,dz):q.yaw)-d.yaw),most2=d.r.turn*.5*dt;d.yaw=turn(d.yaw+clamp(off*(1-Math.exp(-dt*2.6)),-most2,most2));d.bank=clamp(off,-1,1);return step
 }
 // A passenger follows the driver's rendered vehicle. Only the driver changes
 // its position, honks or parks it. Leaving the home ends the shared ride.
 // The server assigned a different seat after simultaneous taps. Return
 // our provisional vehicle to its exact parked transform, without saving it.
 function share(seat){
  const d=now;
  if(!d?.r||d.show||seat<1||!passengers[d.it.id]?.[seat-1])return false;
  if(d.kind==='ride'){
   const {it,b,was}=d;
   b.position.set(was.x,host.ground(was.f,was.x,was.z)+was.y,was.z);
   b.rotation.set(0,was.r*pi/180,(was.t||0)*pi/180);delete b.userData.trip;stir(b,0);
   now={kind:'passenger',it,r:d.r,seat,fit:d.fit,b:host.lift?.(it),before:d.before,since:0,waiting:0};
   host.shaken(true)
  }else d.seat=seat;
  return true
 }
 function passenger(d,dt){
  const b=host.lift?.(d.it),hero=host.hero;
  if(!b){
   if(d.waiting!==undefined&&(d.waiting+=dt)<1.2)return;
   host.say('landed');return
  }
  delete d.waiting;
  d.since+=dt;d.b=b;
  const a=hero.actor.a,g=b.userData.trip;
  a.position.set(...passengers[d.it.id][d.seat-1]).multiplyScalar(scaleOf(d.it));
  a.position.y-=.26*d.fit;a.position.applyQuaternion(b.quaternion).add(b.position);
  a.quaternion.copy(b.quaternion);limbs(hero.actor,holds[d.it.id==='tandem'?'bike':'hold'](d.since,g));
  Object.assign(hero,{x:b.position.x,z:b.position.z,y:b.position.y,yaw:b.rotation.y,f:d.it.f})
 }
 // The nearest place where the whole vehicle fits.
 function berth(d){
  if(d.under)return {x:d.x,z:d.z};
  const lot=host.lot(),X=clamp(d.x,1-lot.w/2,lot.w/2-1),Z=clamp(d.z,1-lot.d/2,lot.d/2-1),fits=(x,z)=>Math.abs(x)<lot.w/2-.1&&Math.abs(z)<lot.d/2-.1&&!(d.r.fly&&(covered(x,z)||eaves(d,x,z)))&&!hits(d,x,z,d.yaw);
  for(let ring=0;ring<26;ring++)for(let i=0;i<Math.max(1,ring*6);i++){const a=i/Math.max(1,ring*6)*tau,x=X+Math.sin(a)*ring*.5,z=Z+Math.cos(a)*ring*.5;if(fits(x,z))return {x,z}}
  // The old place is in another home when that is where the vehicle came from.
  return d.foreign?{x:0,z:lot.d/2-4}:{x:d.was.x,z:d.was.z}
 }
 // Park, then call back. What flies looks for a clearing first.
 function park(then){
  if(now?.kind!=='ride'||now.r.fly&&!now.launched){then();return}
  now.stick=null;const at=berth(now);
  if(!now.r.fly){if(Math.hypot(at.x-now.x,at.z-now.z)<1.2){now.x=at.x;now.z=at.z}now.v=0;then();return}
  now.path=now.under?[]:[at];now.land=then
 }
 function cross(n,then){
  const d=now;if(d?.kind!=='ride'||d.show||d.span||d.land)return false;
  const entry={f:0,x:n.ax-n.ux*1.65,z:n.az-n.uz*1.65};
  const route=d.r.fly&&!d.under?{points:[entry],arrived:true}:host.ways(d.it).path({f:0,x:d.x,z:d.z},entry);
  if(!route?.arrived||route.points.some(p=>p.f))return false;
  d.stick=null;d.span={n,then};d.path=[...route.points,{x:n.ax,z:n.az},{x:n.bx+n.ux*2.4,z:n.bz+n.uz*2.4}];
  return true
 }
 function driveTo(x,z){
  if(now?.pool){const p=inside(now.it,x,z);if(now.show||reachOf(now.q,p.u,p.v,0)>1.12)return false;if(!now.way)now.goal={...keepIn(now.q,{x:p.u,z:p.v}),left:9};return true}
  if(now?.kind!=='ride'||now.span||now.land)return false;now.stick=null;
  if(now.r.fly&&!now.under){apart();now.path=[{x,z}];return true}
  const p=host.ways(now.it).path({f:0,x:now.x,z:now.z},{f:0,x,z});if(!p)return false;
  now.path=p.points.slice(1);if(!now.path.length)now.path=[{x,z}];return true
 }
 // ---- Playing --------------------------------------------------------------------
 function place(it,x,y,z,yaw=0,o={}){const hero=host.hero,p=world(it,x,y,z),a=hero.actor.a;a.position.set(p.x,p.y,p.z);hero.yaw=it.r*pi/180+yaw;a.rotation.set(o.tilt||0,hero.yaw,0,'YXZ');Object.assign(hero,{x:p.x,z:p.z,y:p.y})}
 const throwBall=(it,x,y,z)=>{const p=world(it,x,y,z);ball.position.set(p.x,p.y,p.z);ball.scale.setScalar(scaleOf(it))};
 const mix=(a,b,u)=>a+(b-a)*u,soft=u=>u*u*(3-2*u);
 // Walk a list of [seconds, x, y, z, how] and say where somebody is.
 function along(list,t){
  let i=0;while(i<list.length-2&&t>=list[i+1][0])i++;
  const a=list[i],b=list[i+1],u=clamp((t-a[0])/(b[0]-a[0]),0,1);return {x:mix(a[1],b[1],u),y:mix(a[2],b[2],u),z:mix(a[3],b[3],u),how:a[4],to:b[4],dx:b[1]-a[1],dz:b[3]-a[3],u}
 }
 const slideRun=[[0,0,0,-1.08,'climb'],[1.6,0,1.16,-.68,'sit'],[2.15,0,1.16,-.32,'slip'],[2.43,0,1,.0,'slip'],[2.74,0,.62,.35,'slip'],[2.97,0,.27,.8,'slip'],[3.18,0,.14,1.05,'land'],[3.54,0,0,1.4,'stand'],[3.84,.8,0,1.2,'walk'],[5.25,.8,0,-1.08,'walk'],[5.8,0,0,-1.08,'walk']];
 const climbRun=[[0,0,0,1.5,'climb'],[1.9,0,1.72,1.1,'climb'],[2.4,.1,1.72,.72,'stand'],[999,.1,1.72,.72,'stand']];
 const beat=(n,name)=>{if(now.beat!==n){now.beat=n;host.say(name)}};
 function play(d,dt,t){
  const {it,a,b}=d,hero=host.hero,g=tripOf(b),s=scaleOf(it),walk=Math.sin(t*9)*.5;d.since+=dt;const u=d.since;g.at=t;
  if(a.do==='ride'){
   g.gait+=(1-g.gait)*(1-Math.exp(-dt*1.4));g.rev+=dt*(it.id==='roundabout'?g.gait:1);
   const actor=hero.actor.a;
   stir(b,t);takeSeat(actor,b,it.id,d.seat||0,d.fit||1);
   Object.assign(hero,{x:actor.position.x,z:actor.position.z,y:actor.position.y});limbs(hero.actor,holds[a.sit](t,g));
   // The pet yields the opposite end immediately when a friend joins.
   const mate=a.mate&&host.herd[0];
   if(mate){
    if(!d.show&&host.occupied?.(it))delete mate.seat;
    else{mate.path=[];mate.seat=true;takeSeat(mate.rig,b,it.id,d.seat?0:1,1,true);mate.rig.position.y-=mate.foot;Object.assign(mate,{x:mate.rig.position.x,z:mate.rig.position.z,yaw:0})}
   }
   return
  }
  if(a.do==='bounce'){
   const k=u*2.9,h=Math.abs(Math.sin(k)),n=Math.floor(k/pi),spin=n%3===2?(k/pi-n)*tau:0;beat(n,'bounce');
   place(it,.1*Math.sin(u),.64+h*(.55+.25*(n%3)),.1*Math.cos(u),spin);limbs(hero.actor,{hip:n%3===1?both(-1.2*h):both(0),knee:n%3===1?both(1.4*h):both(.3*(1-h)),wide:n%3===0?.1+.5*h:.1,arm:both(-.3-2.3*h),out:.2+.4*h})
  }else if(a.do==='slide'||a.do==='climb'){
   const list=a.do==='slide'?slideRun:climbRun,p=along(list,a.do==='slide'?u%slideRun.at(-1)[0]:u),c=Math.sin(u*9)*.5;if(a.do==='slide'&&p.how==='slip')beat(Math.floor(u/slideRun.at(-1)[0]),'slide');
   if(p.how==='climb'){place(it,p.x,p.y,p.z,a.do==='climb'?pi:0);limbs(hero.actor,{hip:[-.5-c,-.5+c],knee:[.7+c,.7-c],arm:[-1.9+c,-1.9-c],out:.05})}
   else if(p.how==='sit'||p.how==='slip'||p.how==='land'){
    const sitting=p.how==='sit'?soft(p.u):p.how==='land'?1-soft(p.u):1,lean=p.how==='sit'?0:sitting;
    place(it,p.x,p.y-(.26*d.fit/s-.02)*sitting,p.z,0,{tilt:-.24*lean});
    limbs(hero.actor,{hip:both(-1.35*sitting),knee:both(.6*sitting-.45*lean),arm:both(-.4-2.3*lean),out:.28})
   }
   else if(p.how==='walk'){place(it,p.x,p.y,p.z,Math.atan2(p.dx,p.dz));limbs(hero.actor,{hip:[walk,-walk],arm:[-walk,walk]})}
   else{place(it,p.x,p.y,p.z,0);limbs(hero.actor,a.do==='climb'?arms.wave(t):{arm:both(-2.6),out:.4})}
  }else if(a.do==='wash'){
   const shower=it.id==='shower',tap=it.id==='basin',rub=Math.sin(u*8);
   g.gait=Math.min(1,u*3);g.rev+=dt*3*g.gait;stir(b,t);
   place(it,shower?-.035:0,shower?.086:tap?stepOf(host.home,it,a)/s:0,shower?-.1:tap?.5:.59,shower?0:pi);
   limbs(hero.actor,shower?{arm:[-2.67+.26*rub,-2.67-.26*rub],out:.24,elbow:-.55,nod:.12*Math.sin(u*2)}:
    tap?{arm:[-1.68+.08*rub,-1.68-.08*rub],out:-.14+.06*rub,nod:.25,spine:.18,elbow:-.24}:
    {arm:[-.23,-.35-Math.max(0,1-u)*1.45],out:.15,nod:.24});
   if(tap)stepUnder(hero.actor,stepOf(host.home,it,a),host.paint);
   if(shower||tap)beat(Math.floor(u/3),'swim')
  }else if(a.do==='toilet'){
   place(it,0,.44-.26*d.fit/s,.1);limbs(hero.actor,{hip:both(-1.48),knee:both(1.53),arm:both(-.59),look:Math.sin(u)*.13})
  }else if(a.do==='swim'){
   // Three separate lanes also work for swimmers who start at different times.
   const k=u*.92,x=1.24*Math.cos(k),z=(d.seat-1)*.71,yaw=pi/2*Math.tanh(-Math.sin(k)*5),c=u*4;
   place(it,x,.09,z,yaw,{tilt:1.42});hero.actor.a.translateY(-.57*d.fit);hero.actor.a.position.y+=.03*s*Math.sin(u*2);limbs(hero.actor,{hip:[.25*Math.sin(c*2),-.25*Math.sin(c*2)],arm:[-pi/2-1.4*Math.sin(c),-pi/2+1.4*Math.sin(c)],out:.15,nod:-.6});beat(Math.floor(u/2.4),'swim')
  }else if(a.do==='basin'){bathe(d,dt,t)
  }else if(a.do==='soak'){
   const turned=a.ring?(d.seat||0)*pi/2:0;
   place(it,a.ring?Math.sin(turned)*a.at[2]:d.seat?.41:a.at[0],a.at[1],a.ring?Math.cos(turned)*a.at[2]:a.at[2],turned+(a.face||0));hero.actor.a.position.y+=.012*s*Math.sin(u*1.6);
   if(a.row){b.rotation.y=it.r*pi/180+Math.sin(u*.8)*.25;b.rotation.z=Math.sin(u*1.7)*.05;hero.actor.a.rotation.y=b.rotation.y}
   const c=Math.sin(u*2.6);limbs(hero.actor,a.row?{hip:both(-1.5),knee:both(1.6),wide:.3,arm:[-.9+.45*c,-.9-.45*c],out:.12}:{hip:both(-1.5),knee:both(.5),arm:both(-.25+.1*Math.sin(u)),out:.95,nod:-.12,look:Math.sin(u*.5)*.3});if(!a.row)beat(Math.floor(u/3),'swim')
  }else if(a.do==='shoot'){
   const T0=2.7,n=Math.floor(u/T0),w=u%T0,miss=n%4===3,back=a.back;place(it,0,0,back,pi);
   const up=clamp((w-.5)/.45,0,1);limbs(hero.actor,{hip:both(w<.55?-.35:0),knee:both(w<.55?.6:0),arm:both(w<1.6?-1.1-1.7*soft(up):-.4),out:.04,nod:-.2,bob:w<.55?-.05:0});if(w>.75&&w<1.05)hero.actor.a.position.y+=.22*Math.sin((w-.75)/.3*pi);
   if(w<.95)throwBall(it,0,.85+.55*up,back-.32);
   else if(w<1.7){const k=(w-.95)/.75;throwBall(it,miss?.2*k:0,mix(1.45,1.98,k)+1.1*Math.sin(k*pi),mix(back-.32,.1,k))}
   else if(w<2.05){const k=(w-1.7)/.35;if(!miss)beat(n,'score');throwBall(it,miss?.2+.5*k:0,1.98-1.85*k*k,miss?.1+.7*k:.1)}
   else{const k=(w-2.05)/.65;throwBall(it,miss?.7*(1-k):0,.13+.5*Math.abs(Math.sin(k*pi*1.5))*(1-k*.5)+.72*k*k,mix(miss?.8:.1,back-.32,k))}
   ball.rotation.x-=dt*6
  }else if(a.do==='kick'){
   const T0=2.6,n=Math.floor(u/T0),w=u%T0,back=a.back,aim=[-.8,.7,.1,-.45,.95][n%5],high=[.3,1.1,.8,1.25,.4][n%5],run=clamp((w-.35)/.5,0,1);
   place(it,0,0,back-.55*run+.55*clamp((w-1.7)/.7,0,1),pi);const kick=w>.75&&w<1.15?Math.sin((w-.75)/.4*pi):0;limbs(hero.actor,{hip:[kick?.2:walk*(run>0&&run<1?1:0),-1.3*kick-walk*(run>0&&run<1?1:0)],arm:[-.6*kick,.6*kick],out:.2+.3*kick});if(w>1.4&&w<2.3)limbs(hero.actor,{arm:both(-2.7),out:.35});
   const from=back-.95;if(w<.95)throwBall(it,0,.13,from);else if(w<1.45){const k=(w-.95)/.5;throwBall(it,aim*k,mix(.13,high,Math.sin(k*pi/2)),mix(from,-.1,k))}else if(w<1.8){beat(n,'score');const k=(w-1.45)/.35;throwBall(it,aim,Math.max(.13,high-1.6*k*k),-.1+.1*k)}else{const k=(w-1.8)/.8;throwBall(it,aim*(1-k),.13,mix(0,from,soft(clamp(k*1.1,0,1))))}
   ball.rotation.x-=dt*7
  }else if(a.do==='hang'){
   // Arms this short do not reach past the head. So the knees hold the bar, and the
   // player swings upside down below it.
   const S=.72*d.fit,w=.42*Math.sin(u*2.1)*Math.min(1,u/3),in_=soft(clamp(u/.8,0,1)),o=hero.actor.a;place(it,0,1.9,0,0);
   e.set(pi*in_+w,hero.yaw,0,'YXZ');o.rotation.copy(e);
   // The bar lies in the hollow of the knees, .285 above the soles.
   v.set(0,.285*S,.02*S).applyEuler(e);o.position.sub(v);
   limbs(hero.actor,{hip:both(-.05-w*.3),knee:both(1.9),wide:.07,arm:both(-2.75+w*.5),out:.3+.05*Math.sin(u*1.3),nod:-.12,look:Math.sin(u*.6)*.25})
  }else if(a.do==='run'){
   const c=Math.sin(u*10);place(it,0,.2,.1,pi);limbs(hero.actor,{hip:[.75*c,-.75*c],knee:[Math.max(0,c)*1,Math.max(0,-c)*1],arm:[-.6*c-.3,.6*c-.3],elbow:-1.1,spine:.1,bob:.03*Math.abs(c)})
  }else{
   if(u>=(now.due||0)){now.due=u+(a.every||2.6)*(1+Math.random());host.say(a.arms)}
   // Hands that know what they touch: nest-work.js finds the place for the feet.
   if(!a.at&&gestures[a.arms]&&hero.actor.wrists){
    const p=d.station??=station(host.home,it,a,hero,(x,z)=>host.ways(support(host.home,it)).free(it.f,x,z),host.occupied),o=hero.actor.a;
    Object.assign(hero,{x:p.x,z:p.z,yaw:p.yaw,y:p.chair?p.y:0});const y=p.chair?host.ground(it.f,p.x,p.z)+p.y:host.ground(hero.f,p.x,p.z)+p.step-(p.kneel?kneeling*d.fit*.72:0);
    // With a book in hand the player turns to the room.
    // A drink comes out of the fridge first, then the door shuts.
    const fetch=!!openings[it.id]&&a.arms==='sip';if((a.arms==='read'||fetch)&&!p.chair)hero.yaw=p.yaw+pi*.82*soft(clamp((u-(fetch?2:.7))/.9,0,1));
    if(hero.actor.held)hero.actor.held.visible=!fetch||u>1.3;
    o.position.set(p.x,y,p.z);o.rotation.set(0,hero.yaw,0);labour(hero.actor,a.arms==='read'&&u<.8&&!p.chair||fetch&&u<1.9?'pull':a.arms,fetch?Math.max(0,u-2.2):t,p);stepUnder(hero.actor,p.chair?0:p.step,host.paint);
    if(a.hold)b.visible=false;
    if(d.open===undefined&&(d.open=opening(it,host)))host.shaken(true);d.open?.(openAt(a,u));return
   }
   // Stand in front of it, or beside it when something is in the way.
   const p=(arms[a.arms]||arms.reach)(t);
   if(a.at){const [x,y,z]=a.at;place(it,x,y-(a.sits?.26*d.fit/s:0),z,a.face||0);limbs(hero.actor,a.sits?{...p,hip:both(-1.3),knee:both(1.2),wide:.3}:p);return}if(d.stand===undefined)d.stand=Math.atan2(it.x-hero.x,it.z-hero.z);
   hero.yaw=d.stand;hero.actor.a.position.set(hero.x,host.ground(hero.f,hero.x,hero.z)-(p.low||0)*d.fit,hero.z);hero.actor.a.rotation.set(0,hero.yaw,0);limbs(hero.actor,p)
  }
 }
 // ---- In the pools of the shelf "Hồ bơi" -------------------------------------------
 // Rings that spread on the water where somebody swims.
 function ripples(){
  if(rings)return rings;
  rings=new T.Group();const flat=new T.RingGeometry(.86,1,36).rotateX(-pi/2);
  for(let i=0;i<5;i++){const o=new T.Mesh(flat,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));o.raycast=()=>{};o.userData.age=9;rings.add(o)}
  host.world.add(rings);return rings
 }
 const ripple=(d,p,size)=>{const list=ripples().children,o=list[d.wave=((d.wave||0)+1)%list.length];o.position.set(p.x,p.y+.012,p.z);Object.assign(o.userData,{age:0,size})};
 function dive(d,from){
  const {it}=d,q=basins[it.id],p=d.show?{u:q.starts[0][0],v:q.starts[0][1]}:inside(it,from.x,from.z),s=scaleOf(it);
  const to=keepIn(q,{x:p.u,z:p.v},{room:.8/s});
  Object.assign(d,{pool:true,q,sw:{x:to.x,z:to.z,v:0,yaw:Math.atan2(q.at[0]-to.x,q.at[1]-to.z)},calm:0,go:0,rest:0,dip:0,stick:null,goal:null,turnAt:2,way:d.show?null:[[0,p.u,0,p.v,'hop'],[.75,to.x,q.y,to.z,'hop']],t:0});
  for(const o of ripples().children)o.material.opacity=0;rings.visible=true
 }
 // The second button: from the board, down the flume or off the rocks.
 function leap(){
  const d=now;if(!d?.pool||d.way||!d.q.leap)return false;
  d.goal=null;d.t=0;d.way=leapOf(d.it.id,d.sw,poolside.speed/scaleOf(d.it));return true
 }
 // What else floats or stands in this pool, for the swimmer to go around.
 function floats(d){
  const {it,q}=d,s=scaleOf(it),list=(q.rocks||[]).slice();
  for(const o of host.home?.items||[]){
   if(o===it||o.f!==it.f||kindAt(o)!=='t'||Math.abs(o.x-it.x)+Math.abs(o.z-it.z)>9*s)continue;
   const p=inside(it,o.x,o.z),w=items[o.id];if(Math.abs(o.y-it.y-q.y*s)<.25&&reachOf(q,p.u,p.v,0)<1)list.push([p.u,p.v,Math.max(w.w,w.d)*o.s/200/s])
  }
  return list
 }
 function bathe(d,dt,t){
  const {it,q,sw}=d,hero=host.hero,s=scaleOf(it),f=d.fit,u=d.since;
  // The body turns about its middle, so that it can stand, lie and tumble.
  const pose=(x,y,z,yaw,tilt,o)=>{place(it,x,y,z,yaw,{tilt});hero.actor.a.translateY(-.57*f);limbs(hero.actor,o)};
  const splash=big=>{const p=world(it,sw.x,q.y,sw.z);host.splash?.(p,big);for(let i=0;i<(big?3:1);i++)ripple(d,p,(big?1.5:.9)-i*.4);host.say('swim')};
  for(const o of rings.children){const k=o.userData.age+=dt/1.9;o.visible=k<1;if(o.visible){o.scale.setScalar(o.userData.size*(.25+k*.95));o.material.opacity=.42*(1-k)*Math.min(1,k*7)}}
  const surface=q.y+.02*Math.sin(u*1.9);
  // Only on the way to the water is there ground under the feet.
  d.dry=!!d.way&&['walk','ready'].includes(along(d.way,d.t).to);
  if(d.way){
   d.t+=dt;const p=along(d.way,d.t),done=d.t>=d.way.at(-1)[0],yaw=Math.hypot(p.dx,p.dz)>.02?Math.atan2(p.dx,p.dz):d.face??sw.yaw,c=Math.sin(u*9)*.5,sit=.26*f/s,high=.57*f/s;
   if(p.to!=='sit')d.face=yaw;
   if(done){const last=d.way.at(-1);Object.assign(sw,{x:last[1],z:last[3],yaw:d.face,v:last[4]==='flip'?2.2:.8});keepIn(q,sw);const big=last[4]!=='hop';d.way=null;d.dip=big?1:.6;d.goal=null;splash(big)}
   else if(p.to==='swim')stroke(p.x,p.z,yaw,1);
   else if(p.to==='hop'){pose(p.x,p.y+high+.75*Math.sin(p.u*pi)/s,p.z,yaw,.1,{hip:[-.5,.35],knee:[.8,.3],arm:both(-2.3),out:.5});return}
   else if(p.to==='climb'){pose(p.x,p.y+high,p.z,yaw,0,{hip:[-.5-c,-.5+c],knee:[.7+c,.7-c],arm:[-1.7+c,-1.7-c],out:.05});return}
   else if(p.to==='walk'){pose(p.x,p.y+high,p.z,yaw,0,{hip:[c,-c],arm:[-c,c]});return}
   else if(p.to==='ready'){const k=Math.sin(p.u*pi);pose(p.x,p.y+high-.05*k,p.z,yaw,.1*k,{hip:both(-.4*k),knee:both(.7*k),arm:both(-2.9*soft(p.u)),out:.1});return}
   else if(p.to==='sit'||p.to==='slip'){const k=p.to==='sit'?soft(p.u):1;pose(p.x,p.y+high-sit*k,p.z,yaw,-.22*k,{hip:both(-1.4*k),knee:both(.3*k),arm:both(-.3-2.2*k),out:.3});if(p.to==='slip'&&d.slid!==d.way){d.slid=d.way;host.say('slide')}return}
   else if(p.to==='splash'){pose(p.x,p.y+high-sit+.35*Math.sin(p.u*pi)/s,p.z,yaw,-.3,{hip:both(-1.5),knee:both(.4),arm:both(-2.6),out:.5});return}
   else if(p.to==='flip'){const k=soft(p.u),tuck=Math.sin(p.u*pi);pose(p.x,p.y+high*(1-p.u)+.6*tuck/s,p.z,yaw,k*(tau+2.5),{hip:both(-1.9*tuck),knee:both(2*tuck),arm:both(-1.4-1.5*p.u),out:.08});return}
   else if(p.to==='bomb'){const k=Math.sin(p.u*pi);pose(p.x,p.y+high*(1-p.u*.6)+.75*k/s,p.z,yaw+p.u*tau,.25,{hip:both(-2.2),knee:both(2.3),arm:both(-1.25),out:-.05,nod:.3});return}
   if(d.way)return
  }
  // The stick leads, then the place somebody tapped. A buyer watches a whole round.
  if(d.show&&!d.goal&&(d.turnAt-=dt)<0){d.lap=(d.lap||0)+1;if(d.lap%4===3){d.turnAt=1.2;leap();return}const [x,z]=q.starts[d.lap%q.starts.length];d.goal={x,z,left:7};d.turnAt=.5}
  let want=null;const a=it.r*pi/180,C=Math.cos(a),S=Math.sin(a);
  if(d.stick){d.goal=null;want={x:d.stick.x*C-d.stick.z*S,z:d.stick.x*S+d.stick.z*C}}
  else if(d.goal){const x=d.goal.x-sw.x,z=d.goal.z-sw.z,far=Math.hypot(x,z);if(far<.14||(d.goal.left-=dt)<0)d.goal=null;else{const k=Math.min(1,.2+far)/far;want={x:x*k,z:z*k}}}
  if((d.look=(d.look||0)-dt)<0){d.look=1;d.rocks=floats(d)}
  swim(q,sw,want,poolside.speed/s,dt,{rocks:d.rocks,room:.56/s});
  d.dip=Math.max(0,d.dip-dt*1.3);d.calm=want||d.dip?0:d.calm+dt;
  stroke(sw.x,sw.z,sw.yaw,want?Math.min(1,Math.hypot(want.x,want.z)):0);
  // Upright and treading water, flat and swimming, or on the back after a while.
  function stroke(x,z,yaw,pull){
   d.go+=(pull-d.go)*(1-Math.exp(-dt*3.2));d.rest+=((d.calm>6?1:0)-d.rest)*(1-Math.exp(-dt*1.6));d.beat2=(d.beat2||0)+dt*(3.2+3*d.go);
   const g=soft(clamp(d.go*1.15,0,1)),r=d.rest*(1-g),up=(1-g)*(1-r),c=d.beat2,arm=c*.75,mixed=(a,b,e)=>a*g+b*up+e*r,k=Math.sin(c*2.4)*.32,egg=Math.sin(c*1.3)*.3;
   const y=surface-(.06*g+.3*up+.03*r)*f/s-.34*Math.sin(d.dip*pi/2)**2*f/s;
   pose(x,y,z,yaw+r*Math.sin(u*.25)*.6,1.24*g+.12*up-1.44*r,{
    hip:[mixed(k,-1.05+egg,.06*egg),mixed(-k,-1.05-egg,-.06*egg)],knee:[mixed(.25+k*.5,1.25-egg,.12),mixed(.25-k*.5,1.25+egg,.12)],wide:.09+.16*up+.05*r,
    arm:[mixed(-pi/2-1.45*Math.sin(arm),-.75+.25*Math.sin(c),-.2),mixed(-pi/2+1.45*Math.sin(arm),-.75-.25*Math.sin(c),-.2)],out:mixed(.12,.62+.22*Math.sin(c*.9),1.15+.06*Math.sin(u)),nod:mixed(-1,-.06,-.1),look:mixed(.35*Math.sin(arm),.22*Math.sin(u*.6),0)});
   d.swell=(d.swell||0)-dt*(1+1.6*g);if(d.swell<0){d.swell=1.15;ripple(d,world(it,x+Math.sin(yaw)*.25*g/s,q.y,z+Math.cos(yaw)*.25*g/s),.62+.3*g)}
   if(g>.5&&(d.gulp=(d.gulp||0)-dt)<0){d.gulp=2.3;host.say('stroke')}
  }
 }
 // Where somebody should stand to begin.
 function gate(it){
  const a=acts[it.id],p=footprint(it),r=rides[it.id],at=a?.stand||a?.do==='use'&&a.at&&[a.at[0],a.at[2]];if(at)return world(it,at[0],0,at[1]);
  const f=a?.back??(a?.do==='use'||a?.do==='climb'?p.d+.38:0);
  if(a?.do==='wash')return world(it,0,0,it.id==='shower'?.65:.55);
  if(r?.sit==='push')return world(it,0,0,r.at[2]);
  return f?world(it,0,0,f/(a?.back?1:scaleOf(it))):{x:it.x,z:it.z}
 }
 return {
  start,stop,park,share,driveTo,cross,settle,leap,join,apart,
  get now(){return now},get busy(){return now||easing.size>0},
  // The wheels, the ball and the seats that move without the rest of the home.
  loose:()=>[now?.b,now?.open?.body,ball?.visible&&ball,rings?.visible&&rings,...easing].filter(Boolean),
  stick(x,z){if(now?.pool&&!now.show)now.stick=x||z?{x,z}:null;else if(now?.kind==='ride'&&!now.land&&!now.span)now.stick=x||z?{x,z}:null},
  frame(dt,t){if(!now)return false;host.hero.actor.animated&&host.hero.actor.animate(t);now.kind==='ride'?drive(now,dt):now.kind==='passenger'?passenger(now,dt):play(now,dt,t);return true},
  end(){stop();easing.clear();if(ball){ball.geometry.dispose();ball.removeFromParent();ball=null}if(rings){rings.children[0].geometry.dispose();for(const o of rings.children)o.material.dispose();rings.removeFromParent();rings=null}},
  gate
 }
}
