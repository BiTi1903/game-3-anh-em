import {couture} from './couture.js?v=f626af00c2a0';
import * as T from './three.module.min.js?v=f626af00c2a0';
import {atelier} from './atelier.js?v=f626af00c2a0';

const sides=[-1,1],cream=0xfff6e2;
export function hairLocks(head,style,bang,color,{carve,ball,sew,group,sculpt,compact,batch,motion,strands=color}){
 const shine=new T.Color(color).lerp(new T.Color(0xffecda),.18);
 // Taper each lock and sweep the tips along the hairline, sharing the profile.
 const part=bang===2||style===17||style===25||style===23,side=bang===0||bang===5||style===13||style===16;
 const count=bang===3?7:part?6:5;
 for(let i=0;i<count;i++){
  const x=(i-(count-1)/2)*(.68/count),u=x/.34;
  const lock=group(head,x,.257-.037*u*u+.014*Math.sin(5*i+style),.364-.162*u*u);
  lock.rotation.set(-.52,u*.6,part?-Math.sign(u)*.54:side?-.52:bang===4?.35*Math.sin(i*2):-.13*u,'YXZ');
  const tuft=carve(lock,'forelock',strands);
  tuft.scale.set((part?Math.sign(u):1)*5.81/count,part?.95+Math.abs(u)*.33:side?.96-u*.19:bang===4?.99+.16*Math.sin(i*3):1,1);
  if(i===1||i===2||i===count-1){
   ball(lock,-.018,.023,.096,i===1?.046:.026,.011,.005,shine,10).rotation.z=.13;
   ball(lock,.029,.033,.095,.009,.014,.004,shine,8).rotation.z=-.32
  }
 }
 if(style<12)return;
 if(style>=18){
  if(style===23)ball(head,0,.398,-.207,.175,.166,.148,strands,16);
  for(const s of sides){
   if(style===18||style===22)ball(head,s*.345,style===18?.29:.04,-.19,.18,.172,.17,strands,16);
   if(style%2){
    for(let j=0;j<3;j++){
     const lock=carve(head,'forelock',strands,s*(.24+j*.062),.31-j*.09,.22-j*.065);
     lock.rotation.set(style===21?.71:-.1,s*.73,s*(style===25?.18:.98));
     lock.scale.set(s*.87,style===19?.9:1.19,.88)
    }
    continue
   }
   const lock=group(head,s*.394,.124,style===20?.015:-.126);
   const length=style===18?.38:style===24?.91:.7;
   if(style===20){
    for(let j=0;j<7;j++)ball(lock,s*(.038+.035*Math.sin(j*3)),.02-j*.096,.02,.093-.005*j,.115,.085,strands,10).rotation.z=s*(j%2?.55:-.55)
   }else sew(lock,strands,[[-length,.003,.003,.11],[-length*.82,.088,.078,.066],[-length*.55,.127,.111,-.025],[-.095,.136,.135],[.045,.11,.108],[.145,.016,.015]],5);
   batch(lock);motion.push(t=>{lock.rotation.z=s*.13+.062*Math.sin(t*2+s*.6);lock.rotation.x=.079*Math.cos(t*1.8+s)})
  }
  return
 }
 if(style===16){
  ball(head,0,.274,-.394,.165,.15,.149,cream,12);
  ball(head,.093,-.037,-.51,.195,.441,.173,color,14).rotation.z=.24
 }
 for(const s of sides){
  if(style===14&&!compact){
   for(let i=0;i<3;i++){
    const strand=sculpt(head,'cascade',strands,s*(.392-i*.119),.117,-.138-i*.144);
    strand.rotation.z=s*(.108-.09*i);
    strand.rotation.y=s*(i-.56)*.41;
    strand.scale.set(.906,1+i*.125,.95)
   }
  }else if(style===12||style===14){
   const twin=style===12;
   const tail=group(head,s*(twin?.399:.318),twin?.196:.091,-.182);
   tail.rotation.z=s*(twin?.33:.135);
   sew(tail,strands,[[-.684,.004,.004,-.066],[-.56,.109,.086,-.024],[-.395,.16,.125,.029],[-.202,.176,.154],[-.032,.159,.148],[.121,.075,.077],[.13,.003,.003]],5);
   ball(tail,s*.077,-.51,.026,.079,.153,.069,color,10).rotation.z=-s*.51;
   if(twin)ball(tail,0,.025,.078,.143,.046,.117,cream,10)
  }else if(style!==16){
   for(let j=0;j<(style===15?3:1);j++){
    const m=ball(head,s*(.375+j*.021),.159-j*.092,.137,.104,.217,.124,color,12);
    m.rotation.z=s*(.47+j*.09)
   }
   if(style===13||style===15)ball(head,s*.119,.386,.104,.101,.198,.131,color,12).rotation.z=s*.87
  }
 }
}

export function* runway(look,body,head,limbs,kit,motion){
 const {group,tailor,ball,bar,box,cyl,ring,star,batch,compact}=kit;
 const {sew}=tailor;
 const coat=look[21]-41,bottom=look[23]-40,crown=look[43]-25,back=look[28]-23;
 const {cos,sin,PI}=Math;
 function ribbon(p,x,y,z,size,c,accent){
  const bow=group(p,x,y,z);bow.scale.setScalar(size);
  for(const s of sides){
   ball(bow,s*.065,.009,0,.074,.053,.032,c,10).rotation.z=s*.33;
   box(bow,s*.043,-.053,0,.042,.123,.022,c).rotation.z=s*.52
  }
  ball(bow,0,0,.031,.04,.035,.027,accent,10)
 }
 function rose(p,x,y,z,c,edge){
  for(let i=0;i<6;i++){
   const t=i*PI/3;
   ball(p,x+.057*sin(t),y+.057*cos(t),z,.043,.063,.032,c,8).rotation.z=-t+.45
  }
  ball(p,x,y,z+.031,.059,.059,.032,edge,10);
  ball(p,x,y,z+.055,.037,.035,.022,c,8)
 }
 if(Math.max(coat,bottom,crown,back)>=12)yield* couture(look,body,head,limbs,kit,motion);
 if(coat>=0&&coat<12){
  const [main,lining,accent]=atelier[coat].colors;
  const c=main,edge=lining;
  const cut=coat>>1,boy=coat%2;
  tailor.jacket(body,c,null,true);
  sew(body,cut===3?accent:edge,[[.49,.282,.27],[.506,.296,.287],[cut===3?.586:.544,.292,.281]]);
  if(cut===0||cut===4){
   ball(body,0,.809,.237,.136,.154,.049,cream,14);
   for(const d of [0,.068])ball(body,0,.586+d,.275,.018,.018,.014,edge,8)
  }
  for(const s of sides){
   const sleeve=group(limbs[s===1?3:1],s*.028,-.094,.026);
   sleeve.rotation.set(-.276,0,.275*s);
   const wide=cut===3||cut===2;
   ball(sleeve,0,.043,0,.133,boy?.114:.132,.136,cut===0?cream:c,12);
   sew(sleeve,cut===0?cream:c,[[-.107,wide?.15:.104],[-.057,.127],[.045,.113]]);
   sew(sleeve,edge,[[-.123,.081],[-.121,wide?.151:.11],[-.076,wide?.145:.116]]);
   if(cut===2||cut===5)bar(sleeve,[s*.11,.041,.061],[s*.11,-.079,.083],.018,accent);
   if(cut===1||cut===0||cut===4){
    const lapel=kit.carve(body,'lapel',edge,s*.103,.789,.256);
    lapel.scale.set(s*1.18,1,1.1);lapel.rotation.z=.24*s;
    bar(body,[s*.174,.879,.213],[s*.013,.684,.313],.012,accent);
    if(cut===1)bar(body,[s*.214,.863,.192],[s*.029,.649,.29],.012,edge);
    if(cut===4)bar(body,[s*.17,.869,.221],[s*.027,.71,.317],.013,accent)
   }else if(cut===2){
    box(body,s*.146,.632,.246,.123,.067,.023,edge).rotation.z=s*.25;
    bar(body,[s*.216,.829,.166],[s*.143,.745,.239],.028,accent)
   }else if(cut===3){
    bar(body,[s*.162,.91,.185],[s*.006,.695,.274],.039,cream);
    bar(body,[s*.056,.714,.268],[s*.135,.58,.252],.018,edge)
   }else{
    for(let i=0;i<3;i++){
     const petal=ball(sleeve,s*(.038+i*.044),.092-i*.021,.08,.061,.122,.045,i===1?accent:edge,9);
     petal.rotation.z=-s*(.35+i*.25)
    }
    bar(body,[s*.215,.848,.194],[0,.628,.284],.017,edge)
   }
  }
  if(cut===2){
   ring(body,0,.86,0,.26,.055,c,true,16);
   box(body,0,.694,.272,.022,.307,.017,edge);
   box(body,-.113,.764,.258,.072,.072,.024,accent).rotation.z=PI/4
  }else if(cut===4&&!boy)rose(body,0,.717,.314,accent,edge);
  else if(cut===5||cut===3){
   const y=cut===3?.54:.67;
   box(body,0,y,.307,.098,.098,.043,edge).rotation.z=PI/4;
   box(body,0,y,.336,.07,.07,.027,accent).rotation.z=PI/4;
   star(body,0,y,.354,.049,cream)
  }else ribbon(body,0,.736,.318,boy?.69:.89,accent,edge)
 }
 yield;
 if(bottom>=0&&bottom<12){
  const [main,edge,accent]=atelier[bottom].colors;
  const c=main,cut=bottom>>1;
  sew(body,c,[[.365,.221,.195],[.42,.275,.25],[.521,.279,.263]]);
  if(bottom%2===0){
   const y=[.286,.301,.313,.251,.163,.198][cut],r=[.39,.412,.38,.426,.466,.47][cut];
   tailor.skirt(body,c,edge,.537,y,r,cut===2?8:12);
   if(cut>=3)tailor.skirt(body,cut===5?accent:c,cut===4?accent:edge,.552,y+.117,r+.016,12);
   for(let i=0;i<12;i++){
    const pivot=group(body);pivot.rotation.y=i*PI/6;
    if(cut===0||cut===1){
     bar(pivot,[0,.49,.257],[0,y+.02,r*.90+.011],.011,cut?c:accent)
    }else{
     box(pivot,0,y+.066,r*.90,.04,.04,.019,i%2?edge:accent).rotation.z=PI/4
    }
   }
  }else for(const s of sides){
   const leg=limbs[s===1?2:0],width=cut===2?.145:.12;
   sew(leg,c,[[-.308,.098],[-.298,width],[-.184,width+.008],[-.091,.143],[.015,.133]]);
   sew(leg,edge,[[-.297,width+.003],[-.27,width+.009]]);
   bar(leg,[s*.123,-.26,.025],[s*.134,-.052,.023],.013,edge);
   if(cut===2||cut===1){
    box(leg,.064*s,-.132,.099,.147,.118,.068,c);
    box(leg,.064*s,-.092,.139,.151,.028,.026,accent)
   }
  }
 }
 yield;
 if(crown>=0&&crown<12){
  const [c,edge,accent]=atelier[crown].colors;
  const cut=crown>>1;
  if(crown===1||cut===1||crown===9){
   const tall=crown===9,hat=group(head,-.036,.35,.04);
   hat.rotation.z=tall?.18:-.1;
   sew(hat,c,[[0,.003],[.014,.474],[.045,.473],[.065,.344],[.076,.012]]);
   sew(hat,cut===1?cream:c,[[.04,.356],[.097,.364],[tall?.32:.183,tall?.346:.382],[tall?.35:.239,.009]]);
   sew(hat,edge,[[.074,.364],[.118,.377]]);
   if(!tall)ball(hat,0,.196,0,.363,.093,.364,cut===1?cream:c,14);
   star(hat,0,.121,.385,.073,accent)
  }else if(cut===0||cut===4){
   ring(head,0,.067,0,.438,.033,c,false,24).rotation.x=.13;
   if(cut===0)ribbon(head,-.269,.345,.293,1.26,c,edge);
   else for(const s of sides)rose(head,.36*s,.206,.31,accent,edge)
  }else if(cut===5){
   ring(head,0,.334,0,.383,.016,edge,true,28);
   for(let i=-3;i<=3;i++){
    const t=i*.41,tip=group(head,.386*sin(t),.356,.386*cos(t));tip.rotation.y=t;
    box(tip,0,.037,0,.108,.108,.038,edge).rotation.z=PI/4;
    box(tip,0,.037,.019,.075,.075,.026,i%2?c:accent).rotation.z=PI/4;
    if(i%2===0)star(tip,0,.121,.01,.049,cream)
   }
  }
  if(cut===2||cut===3)for(const s of sides){
   if(cut===2){
    cyl(head,s*.444,.036,.081,.158,.116,c,.158,16).rotation.z=PI/2;
    cyl(head,s*.505,.036,.081,.113,.025,edge,.113,16).rotation.z=PI/2;
    bar(head,[s*.402,.143,.095],[s*.247,.38,.137],.044,c)
   }
   if(crown!==5){
    const ear=group(head,s*.309,.402,.014);
    ear.rotation.z=-s*(cut===3?.41:.24);
    cyl(ear,0,0,0,.028,cut===3?.41:.316,cut===3?cream:c,.198,4).rotation.y=PI/4;
    cyl(ear,0,-.011,.07,.006,.259,cut===3?0xf38c83:edge,.141,4).rotation.y=PI/4;
    ball(ear,s*.115,-.085,.136,.036,.038,.031,edge,8)
   }
  }
 }
 yield;
 if(back>=0&&back<12)for(const s of sides){
  const [c,edge,accent]=atelier[back].colors;
  const wing=group(body,s*.165,.656,-.307),cut=back>>1;
  if(cut===0){
   ribbon(wing,s*.25,.129,0,1.64,c,edge);
   box(wing,s*.274,-.066,0,.15,.44,.048,accent).rotation.z=s*.36
  }else if(cut===2){
   for(let i=0;i<3;i++){
    const x=s*(.42-.074*i),y=.205-.164*i;
    box(wing,x,y,0,.582,.108,.075,c).rotation.z=s*.48;
    box(wing,x,y,.044,.506,.042,.021,i===1?accent:edge).rotation.z=s*.48
   }
  }else if(cut===3){
   for(let i=0;i<3;i++){
    const tail=group(wing,s*(.32-.041*i),.144-i*.119,-.07*i);
    tail.rotation.z=s*(-.69-i*.46);
    sew(tail,back===6?0xf47931:0x8ddcef,[[-.406,.012],[-.31,.08],[-.081,.142],[.099,.151],[.248,.114]]);
    sew(tail,cream,[[.231,.119],[.337,.079],[.444,.002]])
   }
  }else{
   for(let j=0;j<4;j++){
    const petal=group(wing,s*(.43-j*.046),.26-j*.132,0);
    petal.rotation.z=-s*(.76+j*.351);
    const length=(cut===5?.461:.384)-.032*j,w=cut===4?.152:.096;
    ball(petal,0,0,0,w,length,.061,j%2?accent:c,10);
    ball(petal,0,-.018,.033,w*.64,length*.83,.048,cut===4?c:edge,10);
    if(cut===5)star(petal,0,length*.6,.091,.072,c)
   }
  }
  batch(wing);batch(wing,true);
  if(!compact)motion.push(t=>{
   wing.rotation.y=s*(.21+.134*cos(t*2.42));
   wing.rotation.z=s*.058*sin(t*2.42)
  })
 }
}
