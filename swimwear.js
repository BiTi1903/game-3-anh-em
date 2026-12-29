import * as T from './three.module.min.js?v=290123f9e3ab';
import {atelier,swimStart} from './atelier.js?v=290123f9e3ab';

// Seaside sets. Suits cover the body like the rest of the wardrobe: a one-piece
// with a frilled skirt, or a rash top with board shorts.
const {PI,sin,cos}=Math,sides=[-1,1];
const snow=0xfffaf0,straw=0xf3cf86,strawDark=0xd9a551,seed=0x40252c,gold=0xffd062,leaf=0x23955c,lime=0x7fce5a,sun=0xffd84f;
// Outline of the bodice, the same rows as tailor.jacket. Trim is laid on it.
const torso=[[.5,.288,.274],[.547,.286,.275],[.651,.273,.269],[.784,.276,.263],[.866,.267,.247],[.934,.167,.163]];
function girth(y){
 const i=Math.max(1,torso.findIndex(row=>row[0]>=y)),[a,b]=[torso[i-1],torso[i]],t=(y-a[0])/(b[0]-a[0]);
 return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
}
export function swimwear(index,slot,body,head,limbs,kit,motion){
 const {geo,mesh,carve,group,ball,bar,box,cyl,ring,star,tailor,batch,silk,glow,compact}=kit,{sew}=tailor;
 const cut=(index-swimStart)>>1,boy=index%2;
 const [cloth,edge,accent]=atelier[index].colors;
 const dot=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,8);
 // A joint on the bodice at height y, turned a radians from the front.
 function on(p,y,a,lift=.004){
  const [w,d]=girth(y),g=group(p,(w+lift)*sin(a),y,(d+lift)*cos(a));
  g.rotation.y=a;
  return g
 }
 function band(p,y,h,c,lift=.004){
  const row=v=>{const [w,d]=girth(v);return [v,w+lift,d+lift]};
  const [lw,ld]=girth(y),[hw,hd]=girth(y+h);
  sew(p,c,[[y-.002,lw-.01,ld-.01],row(y),row(y+h),[y+h+.002,hw-.01,hd-.01]])
 }
 function hibiscus(p,x,y,z,r,c,heart){
  const f=group(p,x,y,z);
  for(let i=0;i<5;i++){
   const t=i*PI*.4;
   ball(f,r*.52*sin(t),r*.52*cos(t),0,r*.42,r*.56,r*.17,c,10).rotation.z=-t;
   ball(f,r*.3*sin(t),r*.3*cos(t),r*.13,r*.1,r*.27,r*.06,heart,8).rotation.z=-t
  }
  bar(f,[0,0,r*.1],[r*.16,r*.2,r*.62],r*.075,sun);
  dot(f,r*.17,r*.21,r*.64,r*.13,gold);
  return f
 }
 function starfish(p,x,y,z,r,c){
  const f=group(p,x,y,z);
  for(let i=0;i<5;i++){
   const t=i*PI*.4,arm=group(f);arm.rotation.z=-t;
   ball(arm,0,r*.48,0,r*.27,r*.58,r*.2,c,10);
   dot(arm,0,r*.42,r*.17,r*.085,snow);dot(arm,0,r*.72,r*.13,r*.06,snow)
  }
  ball(f,0,0,r*.05,r*.36,r*.36,r*.22,c,10);dot(f,0,0,r*.24,r*.1,snow);
  return f
 }
 function scallop(p,x,y,z,r,c,rib){
  const f=group(p,x,y,z);
  for(let i=-2;i<=2;i++){
   const lobe=group(f,0,-r*.5,0);lobe.rotation.z=-i*.36;
   ball(lobe,0,r*(.72-.05*i*i),0,r*.25,r*(.66-.05*i*i),r*.2,i%2?rib:c,10)
  }
  ball(f,0,-r*.52,0,r*.36,r*.17,r*.2,c,8);
  dot(f,0,-r*.42,r*.22,r*.17,snow);
  return f
 }
 function bow(p,x,y,z,r,c,knot){
  const b=group(p,x,y,z);
  for(const s of sides){
   ball(b,s*r*.62,r*.05,0,r*.62,r*.42,r*.22,c,12).rotation.z=s*.3;
   ball(b,s*r*.34,-r*.62,-r*.04,r*.2,r*.55,r*.11,c,10).rotation.z=s*.36
  }
  ball(b,0,0,r*.13,r*.27,r*.25,r*.2,knot,10);
  return b
 }
 // A long leaf with a midrib and a row of leaflets on both sides.
 function palm(p,h,c,rib){
  bar(p,[0,0,.012],[0,h,.012],.013,rib);
  for(let j=0;j<6;j++)for(const s of sides){
   const t=.16+j*.14,l=h*.27*sin(PI*(.2+t*.72));
   const f=group(p,0,h*t,0);f.rotation.z=-s*(1.08-j*.09);
   ball(f,0,l*.8,0,h*.048,l,.014,c,8)
  }
  ball(p,0,h*1.02,0,h*.05,h*.13,.014,c,8)
 }
 // Pineapple skin: a net of diamonds over any round surface. at(angle, step) is a
 // point on it, and every line continues from one step to the next.
 function net(p,at,n,steps,r=.0075){
  for(let j=0;j<steps;j++)for(let i=0;i<n;i++)for(const s of sides){
   const a=(i+j*.5*s)*PI*2/n;
   bar(p,at(a,j),at(a+s*PI/n,j+1),r,0xe08a1e)
  }
 }
 function sunglasses(p,y,z,c,lens){
  const g=group(p,0,y,z);g.rotation.x=-.42;
  for(const s of sides){
   ball(g,s*.125,0,0,.113,.09,.026,c,16);
   ball(g,s*.125,0,.014,.089,.068,.022,lens,14);
   ball(g,s*.125-.03,.026,.034,.022,.011,.006,glow(snow),8).rotation.z=.5;
   bar(g,[s*.225,.012,0],[s*.33,.03,-.13],.014,c)
  }
  bar(g,[-.035,.01,.008],[.035,.01,.008],.015,c)
 }
 if(slot===21){
  tailor.jacket(body,silk(cut===2&&!boy?edge:cloth,'island-silk',[1,0,3,2][cut]),null,true);
  const trim=group(body);
  for(const s of sides){
   const arm=limbs[s>0?3:1],sleeve=group(arm);
   const c=cut===1&&boy?accent:cut===2&&!boy?edge:cloth;
   if(boy){
    const long=cut===3?-.128:-.112,w=cut===3?.138:.12;
    sew(sleeve,c,[[long,w],[-.03,.131],[.045,.126],[.093,.054],[.1,.004]]);
    sew(sleeve,cut===1?cloth:edge,[[long-.008,w-.02],[long-.006,w+.004],[long+.026,w+.005],[long+.028,w-.012]])
   }else{
    // Two flutter frills instead of a sleeve.
    sew(sleeve,c,[[-.03,.124],[.045,.126],[.093,.054],[.1,.004]]);
    sew(sleeve,cut===2?accent:edge,[[-.1,.15,.15,0,.014],[-.088,.156,.156,0,.014],[-.02,.128,.128,0,.004],[.004,.108]],7);
    sew(sleeve,cut===2?cloth:cut===3?accent:cloth,[[-.052,.143,.143,0,.013],[-.041,.148,.148,0,.013],[.025,.129,.129,0,.004],[.045,.1]],7)
   }
   batch(sleeve)
  }
  if(!boy){
   // Frilled neckline.
   const frill=cut===2?null:cut===3?sun:edge;
   if(frill)sew(trim,frill,[[.806,.292,.281,0,.011],[.818,.297,.286,0,.011],[.868,.268,.25,0,.004],[.89,.23,.215]],12);
   ring(trim,0,.892,0,.226,.02,accent,true)
  }else ring(trim,0,.9,0,.214,.03,cut===3?edge:accent,true);
  if(cut===0&&!boy){
   band(trim,.5,.034,accent,.012);band(trim,.534,.022,snow,.01);
   for(let j=0;j<2;j++)for(let i=0;i<9;i++){
    const p=on(trim,.612+j*.104,(i+(j%2)*.5)*PI*2/9+.35,0);
    ball(p,0,0,0,.013,.022,.009,seed,8)
   }
   bow(trim,0,.782,.302,.098,accent,sun)
  }else if(cut===0){
   net(trim,(a,j)=>{const y=.53+j*.072,[w,d]=girth(y);return [(w+.003)*sin(a),y,(d+.003)*cos(a)]},11,4);
   band(trim,.5,.036,edge,.011);
   for(let i=-3;i<=3;i++){
    const p=on(trim,.852,i*.36,.012);
    ball(p,0,-.028,0,.032,.062,.014,i%2?lime:edge,8)
   }
   dot(trim,0,.8,.286,.024,accent)
  }else if(cut===1&&!boy){
   band(trim,.5,.03,accent,.012);
   // Strings of pearls meet at a single shell clasp.
   for(const s of sides)for(let i=1;i<7;i++){
    const p=on(trim,.735+.0024*i*i,s*i*.155,.012);dot(p,0,0,0,.017,i%2?snow:0xffd9ea)
   }
   for(let i=0;i<14;i++){const p=on(trim,.56,i*PI/7,.008);ball(p,0,0,0,.05,.034,.012,i%2?accent:0xc3b4ff,8)}
   scallop(trim,0,.724,.293,.084,0xffc4dc,edge)
  }else if(cut===1){
   // A white wave rolls around the chest.
   band(trim,.592,.05,edge,.006);band(trim,.5,.03,accent,.01);
   for(let i=0;i<12;i++){
    const p=on(trim,.652,i*PI/6,.003);
    ball(p,0,0,0,.056,.034,.012,edge,10);
    ball(p,.036,.03,.003,.026,.024,.011,edge,8);
    ball(p,.012,.006,.01,.022,.014,.008,cloth,8)
   }
   bar(trim,[0,.88,.232],[0,.71,.281],.009,edge);box(trim,0,.7,.288,.026,.044,.014,accent);
   for(const s of sides)bar(trim,[s*.205,.852,.176],[s*.228,.67,.166],.012,accent)
  }else if(cut===2&&!boy){
   for(let i=0;i<4;i++)band(trim,.522+i*.067,.031,cloth,.005);
   // Sailor collar: two front lapels and a square panel behind.
   for(const s of sides){
    const flap=carve(trim,'lapel',cloth,s*.108,.8,.252);
    flap.scale.set(s*1.35,1.12,1.12);flap.rotation.z=.26*s;
    bar(trim,[s*.2,.862,.206],[s*.01,.7,.318],.009,snow)
   }
   const cape=group(trim,0,.8,-.272);cape.rotation.x=.08;
   box(cape,0,0,0,.36,.19,.026,cloth,.012);
   for(const s of sides)bar(cape,[s*.152,.09,-.016],[s*.152,-.068,-.016],.007,snow);
   bar(cape,[-.152,-.068,-.016],[.152,-.068,-.016],.007,snow);
   bow(trim,0,.732,.314,.1,accent,gold)
  }else if(cut===2){
   band(trim,.5,.036,accent,.01);band(trim,.6,.046,edge,.005);band(trim,.612,.022,accent,.008);
   // Lifebuoy badge and a whistle on its cord.
   const badge=on(trim,.756,-.42,.012);
   ring(badge,0,0,0,.042,.017,snow,false,18);
   for(let i=0;i<4;i++){const t=PI/4+i*PI/2;ball(badge,.042*cos(t),.042*sin(t),.004,.021,.021,.017,accent,8)}
   bar(trim,[-.15,.886,.186],[.05,.69,.292],.009,snow);bar(trim,[.17,.886,.176],[.06,.69,.292],.009,snow);
   const whistle=group(trim,.056,.665,.302);
   cyl(whistle,0,0,0,.031,.034,accent).rotation.x=PI/2;box(whistle,-.034,.017,0,.062,.024,.03,accent);dot(whistle,.004,0,.018,.012,seed)
  }else if(!boy){
   band(trim,.5,.034,accent,.012);
   for(const [y,a,r,c] of [[.63,-.62,.05,snow],[.59,.52,.055,sun],[.6,PI-.6,.05,snow],[.7,PI+.35,.058,sun],[.62,1.7,.05,snow],[.66,-1.75,.05,sun]])
    hibiscus(on(trim,y,a,.01),0,0,0,r,c,cloth);
   hibiscus(trim,-.02,.742,.304,.094,sun,0xff7a3d);
   for(const s of sides)ball(trim,-.02+s*.105,.72,.283,.062,.025,.012,accent,8).rotation.z=s*.4
  }else{
   // Open-collar holiday shirt with a cream tee underneath.
   sew(trim,edge,[[.66,.001,.001,.272],[.67,.02,.012,.268],[.8,.074,.022,.25],[.876,.095,.03,.216]]);
   for(const s of sides){
    const lapel=carve(trim,'lapel',cloth,s*.112,.806,.25);
    lapel.scale.set(s*1.2,.96,1.12);lapel.rotation.z=.3*s;
    bar(trim,[s*.196,.862,.206],[s*.012,.716,.314],.008,edge)
   }
   bar(trim,[0,.665,.283],[0,.51,.286],.007,edge);
   for(let i=0;i<3;i++)dot(trim,.016,.64-i*.05,.286,.012,gold);
   for(const [y,a,r,c] of [[.6,-.55,.058,accent],[.575,.62,.05,snow],[.7,.95,.055,accent],[.7,-1.05,.05,snow],[.58,1.6,.055,accent],[.58,-1.75,.055,snow],[.72,PI,.066,accent],[.58,PI-.62,.055,snow],[.6,PI+.7,.055,accent]])
    hibiscus(on(trim,y,a,.008),0,0,0,r,c,sun)
  }
  batch(trim);batch(trim,true);
  return
 }
 if(slot===23){
  const main=cut===3&&boy?edge:cloth;
  sew(body,main,[[.358,.21,.19],[.42,.262,.244],[.52,.279,.268]]);
  if(boy){
   for(const s of sides){
    const leg=limbs[s>0?2:0],shorts=group(leg);
    sew(shorts,silk(main,'island-silk',cut),[[-.186,.1],[-.19,.149],[-.1,.147],[.026,.136]]);
    sew(shorts,cut===3?accent:edge,[[-.196,.12],[-.194,.153],[-.162,.154],[-.16,.14]]);
    bar(shorts,[s*.142,-.16,.03],[s*.134,.01,.03],.013,accent);
    if(cut===0)net(shorts,(a,j)=>[(.149-j*.003)*sin(a),-.165+j*.065,(.149-j*.003)*cos(a)],8,2);
    if(cut===1)for(let i=0;i<8;i++){const a=i*PI/4;ball(shorts,.146*sin(a),-.148,.146*cos(a),.045,.026,.045,edge,8)}
    if(cut===2)sew(shorts,accent,[[-.142,.14],[-.141,.151],[-.122,.151],[-.121,.14]]);
    if(cut===3)for(const [a,y,c] of [[s*.35,-.07,cloth],[s*1.5,-.09,accent],[s*2.7,-.07,cloth]]){
     const p=group(shorts,.143*sin(a),y,.143*cos(a));p.rotation.y=a;hibiscus(p,0,0,.004,.046,c,sun)
    }
    batch(shorts)
   }
   // Waistband with a tied cord.
   const waist=group(body);
   sew(waist,edge===main?accent:edge,[[.462,.262,.25],[.464,.289,.277],[.503,.293,.281],[.505,.27,.26]]);
   for(const s of sides){ball(waist,s*.032,.482,.292,.03,.018,.012,snow,8).rotation.z=s*.4;bar(waist,[0,.482,.292],[s*.036,.41,.288],.007,snow);dot(waist,s*.036,.405,.288,.011,accent)}
   batch(waist);
   return
  }
  // Swim shorts are part of the skirt.
  for(const s of sides)sew(limbs[s>0?2:0],main,[[-.118,.09],[-.12,.126],[-.05,.132],[.02,.128]]);
  const skirt=group(body),r=[.43,.415,.425,.44][cut],y=[.315,.32,.33,.31][cut];
  if(cut===0){
   tailor.skirt(skirt,silk(cloth,'island-silk',1),accent,.535,y,r,11);
   // The white of the melon between flesh and rind.
   sew(skirt,snow,[[y+.03,r+.003,r*.9+.003,0,.019],[y+.055,r+.001,r*.9+.001,0,.018]],11);
   for(let j=0;j<2;j++)for(let i=0;i<11;i++){
    const a=(i+j*.5)*PI*2/11,w=j?.355:.405,p=group(skirt,w*sin(a),y+(j?.142:.088),w*.9*cos(a));
    p.rotation.y=a;ball(p,0,0,.006,.012,.021,.01,seed,8)
   }
  }else if(cut===1){
   // Overlapping scales, like the tail of a mermaid.
   tailor.skirt(skirt,silk(cloth,'island-silk',0),edge,.535,y,r-.03,10);
   for(let j=0;j<3;j++)for(let i=0;i<14;i++){
    const a=(i+(j%2)*.5)*PI/7,w=[.4,.352,.302][j],p=group(skirt,w*sin(a),y+.03+j*.068,w*.92*cos(a));
    p.rotation.set(-.5,a,0,'YXZ');
    ball(p,0,0,0,.084,.082,.02,[accent,0xb7a6ff,0xffb8d9][j],10);
    if(!j)dot(p,0,-.068,.012,.014,snow)
   }
  }else if(cut===2){
   tailor.skirt(skirt,silk(cloth,'island-silk',3),edge,.535,y,r,16);
   sew(skirt,accent,[[y+.05,r-.004,r*.9-.004,0,.019],[y+.064,r-.007,r*.9-.007,0,.018]],16);
   for(const s of sides)for(let j=0;j<2;j++)dot(skirt,s*.1,.5-j*.045,.285+j*.02,.017,gold)
  }else{
   tailor.skirt(skirt,accent,sun,.53,y,r,10);
   tailor.skirt(skirt,silk(cloth,'island-silk',2),sun,.54,y+.092,r-.03,10);
   for(const [a,s,c] of [[-.75,.085,sun],[.9,.06,snow],[2.3,.07,sun],[-2.3,.06,snow]]){
    const p=group(skirt,.352*sin(a),y+.165,.33*cos(a));p.rotation.set(-.3,a,0,'YXZ');hibiscus(p,0,0,.012,s,c,0xff7a3d)
   }
  }
  batch(skirt);batch(skirt,true);
  motion.push(t=>{skirt.rotation.y=.05*sin(t*2);skirt.scale.z=1+.016*cos(t*2.3)});
  return
 }
 if(slot===43){
  const hat=group(head,0,.3,-.02);
  function strawHat(brim,ribbon){
   hat.position.y=.325;hat.rotation.set(-.12,0,boy?-.08:.05);
   sew(hat,straw,[[.004,.36],[-.034,brim-.03],[-.028,brim],[-.012,brim-.006],[.03,.43],[.05,.385],[.16,.36],[.246,.25],[.272,.1],[.276,.004]]);
   for(const [y,w] of [[-.024,brim],[.006,(brim+.43)/2],[.2,.322]])ring(hat,0,y,0,w,.011,strawDark,true);
   sew(hat,ribbon,[[.044,.38],[.046,.4],[.116,.385],[.118,.36]])
  }
  if(cut===0&&!boy){
   strawHat(.63,accent);
   // A slice of melon tucked in the ribbon.
   const slice=group(hat,.235,.11,.33);slice.rotation.set(-.1,.62,-.35);
   wedge(slice,.15,.034,PI);
   for(const s of sides)ball(hat,.235+s*.12,.06,.33-s*.08,.07,.03,.016,leaf,8).rotation.z=s*.4
  }else if(cut===0){
   hat.rotation.x=-.1;
   sew(hat,cloth,[[-.02,.448],[.05,.44],[.15,.37],[.215,.22],[.236,.004]]);
   sew(hat,edge,[[-.034,.44],[-.032,.457],[.012,.456],[.014,.44]]);
   const visor=ball(hat,0,-.012,.4,.25,.022,.19,edge,18);visor.rotation.x=.16;
   net(hat,(a,j)=>{const [y,w]=[[.012,.448],[.078,.432],[.15,.374],[.204,.256]][j];return [w*sin(a),y,w*cos(a)]},14,3);
   for(let j=0;j<11;j++){
    const inner=j>6,a=j*(inner?PI/2:PI*2/7),p=group(hat,.04*sin(a),.216,.04*cos(a));
    p.rotation.set(inner?.24:.72,a,0,'YXZ');
    ball(p,0,inner?.17:.13,0,.05,inner?.19:.155,.02,j%2?lime:leaf,8)
   }
  }else if(cut===1&&!boy){
   ring(hat,0,.03,.02,.405,.02,gold,true);
   for(let i=-7;i<=7;i++){const a=i*.2;dot(hat,.412*sin(a),.05,.02+.412*cos(a),i%2?.022:.029,i%2?0xffd4e8:snow)}
   for(const s of sides)scallop(hat,s*.24,.105,.33,.078,s>0?0xffc4dc:0x8ee9de,snow).rotation.set(-.2,s*.6,-s*.3);
   starfish(hat,0,.135,.4,.12,0xff9a6b).rotation.x=-.24;
   for(const s of sides)for(let i=0;i<4;i++)dot(hat,s*.42,-.035-i*.045,.12,.02-i*.001,i===3?accent:snow)
  }else if(cut===1){
   // Goggles pushed up on the forehead.
   const g=group(hat,0,-.045,.03);g.rotation.x=-.1;
   sew(g,accent,[[-.03,.44],[-.028,.476],[.028,.472],[.03,.436]]);
   for(const s of sides){
    const lens=group(g,s*.128,.012,.425);lens.rotation.y=s*.28;
    ball(lens,0,0,0,.128,.098,.05,edge,18);ball(lens,0,0,.018,.105,.077,.05,0x0b5f86,16);
    ball(lens,0,.012,.034,.082,.052,.039,0x46d8f5,14);ball(lens,-.035,.032,.07,.024,.012,.006,glow(snow),8).rotation.z=.5
   }
   bar(g,[-.03,.012,.448],[.03,.012,.448],.02,edge)
  }else if(cut===2&&!boy){
   hat.position.set(-.07,.35,-.02);hat.rotation.set(-.12,0,.2);
   sew(hat,snow,[[.02,.28],[.03,.31],[.1,.372],[.15,.37],[.19,.25],[.2,.004]]);
   sew(hat,cloth,[[-.04,.3],[-.038,.318],[.038,.322],[.04,.3]]);
   ring(hat,0,0,0,.319,.01,snow,true);
   ball(hat,0,.215,0,.066,.056,.066,accent,12);
   for(const s of sides)ball(hat,.2+s*.026,-.11,-.25,.032,.13,.014,s>0?accent:cloth,8).rotation.z=s*.2;
   const a=group(hat,0,0,.32);
   ring(a,0,.032,.004,.015,.006,gold,false,10);bar(a,[0,.02,.008],[0,-.034,.008],.007,gold);
   for(const s of sides)bar(a,[0,-.034,.008],[s*.03,-.014,.006],.007,gold)
  }else if(cut===2){
   hat.rotation.x=-.1;
   sew(hat,cloth,[[-.022,.45],[.05,.444],[.15,.38],[.22,.23],[.243,.004]]);
   sew(hat,snow,[[-.036,.44],[-.034,.458],[.014,.457],[.016,.44]]);
   ball(hat,0,-.01,.41,.262,.024,.21,accent,18).rotation.x=.18;
   dot(hat,0,.243,0,.03,accent);
   const badge=group(hat,0,.1,.41);badge.rotation.x=-.36;
   ring(badge,0,0,0,.062,.024,snow,false,20);
   for(let i=0;i<4;i++){const t=PI/4+i*PI/2;ball(badge,.062*cos(t),.062*sin(t),.004,.03,.03,.024,accent,8)}
  }else if(!boy){
   sunglasses(hat,.055,.375,snow,0xff8fc0);
   for(const [x,y,z,r,c] of [[.335,-.01,.235,.135,cloth],[.29,.135,.19,.1,sun],[.415,-.13,.1,.085,snow]])
    hibiscus(hat,x,y,z,r,c,c===cloth?sun:0xff7a3d).rotation.y=.75;
   for(const [x,y,a] of [[.43,.09,-.9],[.45,-.06,-1.9],[.18,.14,.6]])ball(hat,x,y,.17,.045,.11,.016,x>.4?accent:leaf,8).rotation.set(0,.5,a)
  }else{
   strawHat(.56,cloth);
   sunglasses(hat,.09,.37,seed,0xff8a4d);
   hibiscus(hat,-.33,.09,.23,.095,accent,sun).rotation.y=-.9;
   ball(hat,-.4,.15,.14,.035,.09,.014,leaf,8).rotation.z=.7
  }
  batch(hat);batch(hat,true);
  return
 }
 // A sector of melon in the xy plane: point at the origin, rind outwards along -y.
 function wedge(p,r,depth,angle){
  const sector=(radius,d,c,z=0)=>{
   const g=geo('melon:'+angle.toFixed(2),()=>{
    const s=new T.Shape();s.moveTo(0,0);
    for(let i=0;i<=16;i++){const a=(i/16-.5)*angle;s.lineTo(sin(a),-cos(a))}
    s.closePath();
    const solid=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,steps:1});
    solid.translate(0,0,-.5);return solid
   });
   mesh(p,g,c,0,0,z).scale.set(radius,radius,d)
  };
  sector(r,depth*.8,accent);sector(r*.92,depth*.9,snow);sector(r*.85,depth,cloth);
  const n=r>.3?4:3;
  for(const f of sides)for(let j=0;j<(r>.3?2:1);j++)for(let i=0;i<n-j;i++){
   const a=(i-(n-j-1)/2)*angle/(n+.4),d=r*(j?.4:.64);
   ball(p,d*sin(a),-d*cos(a),f*depth*.5,r*.034,r*.062,depth*.12,seed,8).rotation.z=a
  }
 }
 const back=group(body,0,.66,-.36);
 if(cut===0&&!boy){
  for(const s of sides){
   const wing=group(back,s*.1,.04,0);
   for(const [a,r,z] of [[1.98,.68,0],[1.02,.5,-.05]]){
    const slice=group(wing,0,0,z);slice.rotation.z=s*a;wedge(slice,r,.07,.86)
   }
   batch(wing);
   motion.push(t=>{wing.rotation.y=s*(.2+.17*sin(t*2.6))})
  }
  bow(back,0,.02,-.09,.13,leaf,sun)
 }else if(cut===0){
  // Pineapple rucksack.
  ball(back,0,-.02,-.12,.235,.29,.2,cloth,22);
  net(back,(a,j)=>{
   const v=-.21+j*.084,k=Math.sqrt(1-(v/.29)**2);
   return [.239*k*sin(a),v-.02,-.12+.204*k*cos(a)]
  },11,5);
  for(let j=0;j<13;j++){
   const inner=j>7,a=j*(inner?PI*.4:PI/4),p=group(back,.05*sin(a),.235,-.12+.05*cos(a));
   p.rotation.set(inner?.2:.66,a,0,'YXZ');ball(p,0,inner?.23:.17,0,.055,inner?.25:.2,.02,j%2?lime:leaf,8)
  }
  for(const s of sides)bar(back,[s*.15,.2,.02],[s*.15,-.18,.02],.02,edge)
 }else if(cut===1&&!boy){
  // One great scallop shell, a pearl on every rib.
  const shell=group(back,0,-.2,-.05);
  for(let i=-5;i<=5;i++){
   const h=1.06-.0125*i*i,rib=group(shell,0,0,-.012*Math.abs(i));rib.rotation.z=-i*.215;
   sew(rib,[0xffc0de,0xb9a7ff,0x8ee9de][(i+5)%3],[[0,.03,.03],[h*.4,.09,.05],[h*.78,.135,.06],[h*.94,.118,.052],[h,.004,.004]]);
   bar(rib,[0,.05,.05],[0,h*.84,.066],.009,snow);bar(rib,[0,.05,-.05],[0,h*.84,-.066],.009,snow);
   dot(rib,0,h+.018,0,.034,i%2?snow:0xfff0b8)
  }
  for(const s of sides)ball(shell,s*.13,-.01,0,.15,.09,.07,0xffc0de,12).rotation.z=-s*.3;
  dot(shell,0,.02,-.1,.085,snow);
  if(!compact)for(const s of sides){
   const bubble=star(body,0,0,0,.05,accent);
   motion.push(t=>{bubble.position.set(s*(.7+.05*sin(t*2)),.6+(t*.23+(s>0?.5:0))%1*.95,.05);bubble.scale.setScalar(.6+.4*cos(t*3+s))})
  }
 }else if(cut===1){
  const board=group(back,.03,.17,-.06);board.rotation.z=-.42;
  sew(board,snow,[[-.86,.004,.004],[-.78,.11,.03],[-.5,.185,.036],[0,.21,.038],[.45,.18,.036],[.78,.09,.03],[.92,.004,.004,.02]]);
  for(const f of sides){
   const at=f*.034;
   ball(board,0,.02,at,.03,.82,.008,accent,12);
   for(const s of sides)ball(board,s*.095,.02,at*.93,.028,.62,.008,cloth,12).rotation.z=s*.03;
   hibiscus(board,0,.4,at,.12,accent,sun).rotation.y=f<0?PI:0;
   for(let i=0;i<3;i++)ball(board,(i-1)*.085,-.42+(i%2)*.03,at*1.05,.06,.045,.012,cloth,10)
  }
  for(const x of [-.075,0,.075])ball(board,x,-.68,-.075,.012,.075,.05,accent,8)
 }else if(cut===2&&!boy){
  const float=group(back,0,.05,-.09);
  ring(float,0,0,0,.37,.115,snow,false,36);
  for(let i=0;i<4;i++){
   const t=PI/4+i*PI/2,wrap=group(float,.37*cos(t),.37*sin(t),0);wrap.rotation.z=t;
   cyl(wrap,0,0,0,.128,.17,accent,.128,20);
   for(const s of sides)ring(wrap,0,s*.085,0,.126,.012,cloth,true,18)
  }
  // Rope looped from wrap to wrap.
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   const at=k=>{const t=PI/4+(i+k/6)*PI/2,r=.5+.055*sin(PI*k/6);return [r*cos(t),r*sin(t),0]};
   bar(float,at(j),at(j+1),.017,gold)
  }
  bow(float,0,.42,-.1,.13,cloth,gold);
  motion.push(t=>{float.rotation.z=.11*sin(t*1.5)})
 }else if(cut===2){
  const float=group(back,0,.03,-.1);float.rotation.z=.86;
  sew(float,cloth,[[-.52,.004],[-.5,.075],[-.4,.135],[0,.15],[.4,.135],[.5,.075],[.52,.004]]);
  for(const y of [-.3,.3])sew(float,snow,[[y-.05,.13],[y-.048,.15],[y+.048,.15],[y+.05,.13]]);
  sew(float,accent,[[-.09,.14],[-.088,.157],[.088,.157],[.09,.14]]);
  for(const s of sides)bar(float,[s*.17,-.2,0],[s*.17,.2,0],.018,snow);
  for(const s of sides)for(const y of [-.2,.2])bar(float,[s*.17,y,0],[s*.13,y,0],.018,snow);
  for(const s of sides){
   // Signal flags of the beach, red over yellow.
   const pole=group(back,s*.2,.05,.02);pole.rotation.z=-s*.42;
   bar(pole,[0,-.25,0],[0,.82,0],.016,snow);dot(pole,0,.84,0,.03,accent);
   const flag=group(pole,0,.79,0);
   for(let i=0;i<4;i++){const z=.018*sin(i*1.4);box(flag,s*(.045+i*.085),-.055,z,.09,.11,.018,cloth);box(flag,s*(.045+i*.085),-.165,z,.09,.11,.018,accent)}
   batch(pole);
   motion.push(t=>{flag.rotation.y=.24*sin(t*3+s);pole.rotation.x=.05*sin(t*2+s)})
  }
 }else if(!boy){
  for(const s of sides){
   const wing=group(back,s*.09,0,0);
   for(const [a,h,c,z] of [[.42,.98,leaf,0],[1.02,.92,accent,-.03],[1.64,.74,leaf,0],[2.25,.52,lime,-.03]]){
    const l=group(wing,0,0,z);l.rotation.z=-s*a;palm(l,h,c,lime)
   }
   for(const f of sides){
    hibiscus(wing,s*.2,.19,f*.05,.14,cloth,sun).rotation.y=f<0?PI:0;
    hibiscus(wing,s*.33,-.02,f*.05,.105,sun,0xff7a3d).rotation.y=f<0?PI:0
   }
   batch(wing);batch(wing,true);
   motion.push(t=>{wing.rotation.y=s*(.2+.14*sin(t*2.1));wing.rotation.z=s*.04*cos(t*1.8)})
  }
 }else{
  for(const s of sides){
   const wing=group(back,s*.1,.02,.03);
   for(const [a,h] of [[.5,.86],[1.15,.74]]){const l=group(wing);l.rotation.z=-s*a;palm(l,h,s*a>.6?lime:leaf,lime)}
   batch(wing);motion.push(t=>{wing.rotation.y=s*(.16+.1*sin(t*2))})
  }
  const uke=group(back,.02,-.06,-.11);uke.rotation.z=-.62;
  for(const [y,r,k] of [[-.2,.225,.9],[.05,.17,.92]])for(const [w,h,c] of [[r,.12,0xa9632d],[r-.022,.134,0xeeb468]]){
   const plate=cyl(uke,0,y,0,w,h,c);plate.rotation.x=PI/2;plate.scale.z*=k
  }
  ball(uke,0,-.035,-.079,.066,.066,.01,seed,16);ring(uke,0,-.035,-.082,.068,.009,snow,false,18);
  box(uke,0,.42,-.045,.062,.52,.04,0x7d4428);
  box(uke,0,.74,-.045,.1,.15,.042,0xc9803f,.012);
  for(const s of sides)for(const y of [.71,.77])dot(uke,s*.066,y,-.045,.02,gold);
  box(uke,0,-.24,-.086,.12,.026,.02,0x7d4428);
  for(let i=0;i<4;i++)bar(uke,[(i-1.5)*.016,-.24,-.1],[(i-1.5)*.014,.72,-.073],.0035,snow);
  hibiscus(uke,.11,-.26,-.075,.075,accent,sun).rotation.y=PI
 }
 batch(back);batch(back,true);
 motion.push(t=>{back.rotation.z=.03*sin(t*1.7);back.rotation.x=.035*cos(t*1.5)})
}
