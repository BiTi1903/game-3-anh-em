// Resting poses, the small effects around them, walking and blinking.
import {animatePet} from './pets.js?v=390bff94b0d8';
import {brass,group,ivory,navy} from './model-colors.js?v=390bff94b0d8';

// Hip and shoulder turns: x and z of the left leg, left arm, right leg, right arm.
const poses=[
 [],[.16,0,0,-.32,0,.18,-.16,1.92],[.17,.18,-.22,-1.37,-.39,-.18,.19,1.37],
 [-.19,0,-.26,-1.34,-1.45,-.43,.26,1.34],[.12,.13,-1.11,.85,0,-.13,-1.11,-.85],
 [.41,.45,-.36,-1.85,0,-.39,-1.79,-.54],[-.92,.52,-.13,-2.23,-.39,-.48,-.34,2.23],
 [.12,-.28,-.53,-.96,-.93,.4,-.23,.64],[.74,0,-1.24,-.14,0,0,-1.24,.14],[0,.21,-.24,-.98,-.91,-.27,-.13,2.07],
 [.08,.12,-.18,-2.55,.08,-.12,-.18,2.55],[.14,.16,-.35,-.52,-.2,-.14,-1.22,.72],
 [-.35,.22,-.25,-1.55,-.35,-.22,-.25,1.55],[.12,-.15,-.85,.55,-.15,.18,-.15,2.2],
 [.04,.15,-.68,.6,-.49,-.13,-.99,-.49],[.1,.06,-.38,-1.4,-1.17,-.41,-.15,1.91],
 [.04,-.19,0,-1.58,.04,.19,0,1.58],[-.31,-.2,-.99,.21,-.42,.12,-.84,-.17],
 [.12,-.58,.17,-.71,.12,.58,.17,.71],[.11,.1,-1.05,.48,-.27,-.08,-1.05,-.48]
];

export function chefEffects(kit,who){
 const {bar,orb,badge,star,ring,glow,ball,box}=kit;
 const {a,limbs,pose,skin,expression,top}=who;
 // Align each limb to its resting pose. Locomotion temporarily replaces the pose.
 const effects=group(a),arm=limbs[3];
 if(pose===1)for(const u of [-1,1]){
  bar(effects,[.51,1.01,.041],[.52+.063*u,1.156,.096],.028,skin);
  orb(effects,.52+.063*u,1.156,.096,.029,skin)
 }
 if(pose===4)badge(effects,0,.858,.389,.216,'heart');
 if(pose===9)for(const u of [-1,1])badge(effects,u*.6,1.13+u*.13,.29,.165,'goldstar');
 if(pose===10){badge(effects,0,1.92,.22,.28,'heart');star(effects,-.42,1.76,.26,.07,0xffd76b);star(effects,.42,1.76,.26,.07,0xff99da)}
 if(pose===11){badge(effects,.34,1.16,.44,.2,'heart');star(effects,.48,1.34,.42,.065,0xfff3a0)}
 if(pose===12){for(const u of [-1,1])star(effects,u*.52,1.42,.24,.08,0x8df8ff);ring(effects,0,1.88,0,.32,.015,glow(0xffe985),true,24)}
 if(pose===13){for(const u of [-1,1])star(effects,u*.44,1.56,.26,.075,0xffdf66)}
 if(expression===8)for(const u of [-1,1])star(top,u*.152,-.02,.485,.072,0xffe454);
 if(expression===9)for(const u of [-1,1])badge(top,u*.155,-.02,.495,.14,'heart');
 if(expression===10)star(top,.25,-.1,.47,.058,0xfff08a);
 if(expression===11)for(const u of [-1,1])ball(top,u*.22,-.135,.41,.075,.042,.03,0xff6b95);
 for(const u of [-1,1]){
  if(pose===16)star(effects,u*.606,1.15,.14,.054,0xffe650);
  if(pose===18)for(let j=0;j<3;j++)bar(effects,[u*(.37+.041*j),.1,.08],[u*(.507+.077*j),.112+j*.067,.097],.013,0xffc31a);
  if(expression===12||expression===18){
   const x=u*(expression===12?.154:.221);
   ball(top,x,-.132,.455,.022,expression===12?.064:.036,.012,0x5bd7ff);
   orb(top,x,-.16,.465,.014,ivory)
  }
  if(expression===19){
   box(top,.155*u,-.031,.489,.076,.076,.017,glow(0x8fffee)).rotation.z=.785;
   star(top,.155*u,-.031,.508,.051,ivory)
  }
 }
 if(expression===14)for(let j=0;j<3;j++){
  const x=.255+j*.086,y=.009+j*.081;
  for(const d of [-1,1])bar(top,[x-.029,y+.03*d,.456],[x+.029,y+.03*d,.456],.009,0x4c87cb);
  bar(top,[x-.029,y-.03,.456],[x+.029,y+.03,.456],.009,0x4c87cb)
 }
 if(expression===15)badge(top,.263,-.092,.536,.141,'heart');
 Object.assign(who,{effects,arm})
}

export function chefGun(kit,who){
 const {box,orb}=kit;
 const {limbs,hero}=who;
 const gun=group(limbs[1],-.061,-.196,.117);gun.rotation.z=.2;
 const tint=hero===1?0x00bdef:0xf961a6;
 box(gun,-.016,.025,.008,.119,.22,.105,navy,.018);
 box(gun,-.167,.134,0,.526,.158,.161,navy,.04);
 box(gun,-.101,.156,.026,.417,.156,.157,tint,.038);
 box(gun,-.408,.154,.003,.082,.19,.181,brass,.02);
 box(gun,-.198,.271,0,.176,.089,.094,ivory,.032);
 box(gun,-.218,.27,.05,.076,.062,.025,0x1a6baa,.006);
 for(const x of [-.21,-.15,-.09])box(gun,x,.163,.111,.033,.072,.015,ivory,.006);
 orb(gun,-.005,.15,.107,.044,brass)
}

export function chefMotion(kit,who){
 const {pose,limbs,arm,wrists,top,effects,accents,fabricMotion,look,lids,hero,a}=who;
 function move(stride=null,busy=false,time=performance.now()/1000){
  if(animated&&time!==null)animate(time);
  const still=stride===null&&!busy;
  const angles=still?poses[pose]||[]:[];
  limbs.forEach((m,i)=>m.rotation.set(still?angles[2*i]||0:(i===0||i===3?1:-1)*(stride||0)-(busy&&i%2?.47:0),0,angles[2*i+1]||0));
  if(still&&pose===1)arm.rotation.set(-.42,0,1.98);
  wrists.forEach((elbow,i)=>{
   const s=i?1:-1,hand=limbs[2*i+1];
   elbow.rotation.set(0,0,0);
   if(!still&&!busy&&stride){
    // Keep the forearm relaxed as the upper arm swings behind the torso.
    elbow.rotation.x=-Math.min(.38,Math.abs(stride)*.29+Math.max(0,-hand.rotation.x)*.35);
    hand.rotation.z=s*Math.min(.095,Math.abs(stride)*.14)
   }else if(still&&pose===16){
    hand.rotation.set(-.26,0,s*1.29);elbow.rotation.z=s*1.69
   }else if(still&&(pose===19||pose===14&&i)){
    hand.rotation.set(-1.077,0,-s*.25);elbow.rotation.x=-1.63
   }
  });
  top.rotation.z=still?([0,.179,-.14,.26,-.155,-.37,.17,-.21,.24,-.19,.12,-.16,.08,-.18,-.21,-.15,.06,.21,0,.18][pose]||0):0;
  top.rotation.x=still?({5:.41,14:.16,17:.32,18:-.23,19:.11}[pose]||0):0;
  if(pose===17)top.rotation.y=still?.88:0;
  effects.visible=still
 }
 const animated=!!(accents.length||fabricMotion||look[32]||lids.children.length);
 function animate(time){
  const blink=(time+.43*hero)%(3.7+hero*.27);
  const lid=Math.min(1,Math.abs(blink-2.9)*8);
  lids.scale.y=.07+.93*lid*lid*(3-2*lid);
  lids.position.x=.006*Math.sin(time*1.15)+.004*Math.sin(time*2.3);
  lids.position.y=-.044+.003*Math.cos(time*1.7);
  fabricMotion?.(time);
  for(const animatePart of accents)animatePart(time);
  if(look[32])animatePet(a,time*1000);
  return lid===1
 }
 Object.assign(who,{move,animated,animate})
}
