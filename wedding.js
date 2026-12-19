// Top and bottom IDs are independent. Both follow the same rig as everyday clothes.
const palette=[
 [0xfff8ef,0xf4c884,0xffc0b5],[0x1b203d,0xffecbf,0xfc5486],
 [0xffa5c7,0xffebf2,0xc04371],[0x285acf,0xfff6eb,0x62f2d3],
 [0xe75779,0xffead7,0xffb676],[0x202438,0xff5625,0xbff4ff],
 [0x402063,0xffd279,0xc185ff],[0xf9dbb8,0x7c4741,0xfffcec],
 [0xa99aff,0xffecfb,0xff88ad],[0x218673,0xdfff90,0xfffbe7],
 [0x9edcff,0xfffeff,0x38cdff],[0x292358,0xffdc70,0x9fd3ff],
 [0x7147db,0x98fff5,0xff82c8],[0x144644,0xfec85d,0x1ddca1],
 [0xff7180,0xffedba,0x4edfcf],[0x17285b,0xffc555,0xce2646],
 [0x33af98,0xffcddf,0xff647e],[0x243479,0x53eafa,0xffee72],
 [0x31124a,0xffb237,0xff5362],[0x421457,0xffe0a0,0xe8469e]
];
export function collectionOutfit(look,body,head,limbs,kit){
 const {ball,bar,ring,box,cyl,jewel,star}=kit;
 const pair=[-1,1],coat=look[21]-21,lower=look[23]-20;
 const {sin,cos,PI}=Math;
 const petal=(p,x,y,z,w,h,c,a)=>{ball(p,x,y,z,w,h,.04,c,12).rotation.z=a};
 const hat=look[43]-5;
 if(hat>=12&&hat<palette.length){
  const [base,edge,detail]=palette[hat];
  for(const s of pair){
   switch(hat){
    case 12:
     bar(head,[s*.23,.34,.24],[s*.32,.566,.24],.009,edge);
     star(head,s*.32,.576,.24,.064,detail);
     break;
    case 13:
     for(let i=0;i<3;i++)cyl(head,s*(.345+.062*i),.262+.09*i,.15,.035,.19,i===2?edge:base,.084,6).rotation.z=-s*(.9-.33*i);
     break;
    case 14:
     bar(head,[s*.37,.16,.24],[s*.41,.438,.24],.024,base);
     for(let j=0;j<3;j++){
      const k=j%2?-.08:.09,y=.26+j*.076;
      bar(head,[s*.392,y-.045,.24],[s*(.394+k),y,.24],.016,base);
      ball(head,s*(.394+k),y,.24,.029,.029,.029,edge,10)
     }
     break;
    case 16:
     for(let j=-2;j<=2;j++)petal(head,s*(.392+.044*j),.225-.011*j*j,.289,.05,.104,j%2?detail:edge,-s*j*.5);;
     jewel(head,s*.392,.175,.347,.044,1,look,false);
     break;
    case 17:
     for(let j=0;j<3;j++)cyl(head,s*(.41+.032*j),.2-j*.078,.213,.004,.299,j===1?detail:edge,.062,5).rotation.z=-s*1.13;
     break;
    case 18:
     for(let i=0;i<7;i++){
      const t=(i+.5)*PI/7;
      cyl(head,s*.636*sin(t),.636*cos(t),-.276,.002,i%2?.232:.131,i%2?edge:detail,.061,5).rotation.z=-s*t
     }
     break;
   }
  }
  if(hat===18)ring(head,0,0,-.276,.564,.024,edge,false,48);
  if(hat===19||hat===15){
   const tall=hat===19;
   cyl(head,0,.374,0,.52,.052,base,.52,32);
   cyl(head,0,tall?.558:.459,0,tall?.32:.446,tall?.35:.156,tall?base:0xfff8e8,tall?.274:.366,32);
   cyl(head,0,.424,0,tall?.297:.405,.067,detail,tall?.297:.405,32);
   star(head,0,.441,.429,.088,edge)
  }
 }
 if(coat>=0&&coat<palette.length){
  const [base,edge,detail]=palette[coat],formal=[1,7,11].includes(coat);
  const bow=(p,x,y,z,c,r)=>{
   for(const s of pair)ball(p,x+s*r,y,z,r*1.18,r*.78,r*.58,c,10).rotation.z=s*.26;
   ball(p,x,y,z+.016,r*.58,r*.61,r*.52,edge,10)
  };
  kit.tailor.jacket(body,base,null,true);
  ring(body,0,.528,0,.288,.022,edge,true);
  for(const s of pair){
   const arm=limbs[s<0?1:3];
   const puff=coat%2===0;
   ball(arm,s*.02,-.048,.012,.135,puff?.122:.14,.141,puff?edge:base,12);
   cyl(arm,s*.038,-.149,.045,.119,.086,base,.11,14);
   ring(arm,s*.025,-.166,.03,.113,.012,edge,true,16);
  }
  if(coat>=12){
   // Shoulder pieces attach to the torso, so cuffs remain free in every pose.
   for(const s of pair){
    const x=s*.27;
    switch(coat){
     case 12:
      for(const j of [-1,1]){
       petal(body,s*.409,.74+j*.13,.047,.105,j>0?.303:.19,base,-s*j*.72);
       petal(body,s*.437,.74+j*.157,.084,.074,j>0?.226:.126,edge,-s*j*.72);
       petal(body,s*.474,.74+j*.183,.12,.044,.064,detail,-s*j*.72)
      }
      break;
     case 13:
      for(let i=0;i<3;i++){
       box(body,s*(.31+i*.028),.842-i*.067,.121,.23,.085,.117,i===1?edge:base,.018).rotation.z=-s*.38
      }
      break;
     case 14:
      for(let i=-2;i<=2;i++)petal(body,s*.244+i*.036,.833-i*i*.009,.18,.042,.13,i%2?edge:base,-i*.36);
      break;
     case 15:
      box(body,x,.851,.183,.183,.06,.128,edge,.02);
      for(let j=-2;j<=2;j++)bar(body,[x+j*.032,.83,.225],[x+j*.032,.736,.225],.01,edge);
      for(let j=0;j<3;j++)ball(body,s*.078,.61+.073*j,.292,.018,.018,.016,edge);
      bar(body,[x,.834,-.018],[s*.458,.241,-.164],.096,detail);
      break;
     case 16:
      for(let j=-2;j<=2;j++){
       petal(body,s*(.25+.052*j),.753+.018*j,.18,.058,.111,j%2?base:edge,-s*j*.52)
      }
      break;
     case 17:
      for(const [x1,y1,x2,y2] of [[.35,.94,.49,.79],[.49,.79,.381,.79],[.381,.79,.52,.555]]){
       bar(body,[s*x1,y1,.198],[s*x2,y2,.198],.026,edge)
      }
      break;
     case 18:
      bar(body,[x,.86,.188],[s*.19,.632,.25],.016,edge);
      break;
     case 19:
      for(let j=0;j<3;j++){
       const y=.652+j*.126;
       box(body,s*(.41+.062*j),y,.063,.107,.155,.021,0xfff8ed,.009).rotation.z=-s*j*.36;
       box(body,s*(.41+.062*j),y,.082,.042,.042,.009,j%2?base:detail).rotation.z=.785
      }
      petal(body,s*.092,.769,.295,.106,.067,detail,.44*s);
      break
    }
   }
   jewel(body,0,.677,.312,.056,1+coat%6,look,false)
  }else if(coat%2===0){
   for(const s of pair){
    bar(body,[s*.175,.865,.195],[0,.682,.268],.024,edge);
    bar(body,[s*.062,.681,.27],[s*.084,.56,.276],.012,detail)
   }
   bow(body,0,.672,.286,detail,coat===2?.09:.054);
   for(let i=-3;i<=3;i++)ball(body,i*.047,.769+i*i*.008,.271-i*i*.004,.014,.014,.014,edge,8);
   if(coat===0){
    // A folded chapel veil, with a pearl band and blossoms above the bangs.
    for(let j=-3;j<=3;j++){
     ball(head,.115*j,-.158,-.408+.011*j*j,.139,.585-.019*j*j,.092,j%2?0xfffafb:0xdbe6ff,12).rotation.z=j*.081;
     ball(head,.101*j,.444-.009*j*j,.239,.032,.028,.03,base,10)
    }
    for(const s of pair)for(let j=0;j<5;j++){
     const t=j*2*PI/5;
     ball(head,s*.36+.048*sin(t),.326+.048*cos(t),.255,.041,.042,.036,detail,10)
    }
   }else if(coat===4||coat===10){
    for(const s of pair)star(body,.13*s,.625,.273,.042,edge)
   }else if(coat===8)for(const s of pair)bow(limbs[s<0?1:3],0,-.114,.147,detail,.044);
  }else if(formal){
   box(body,0,.755,.258,.163,.255,.041,0xfff7ec,.014);
   for(const s of pair){
    bar(body,[.154*s,.878,.207],[0,.598,.295],.038,edge);
    box(body,s*.162,.795,.239,.095,.069,.024,base).rotation.z=s*.46
   }
   bow(body,0,.807,.305,coat===1?base:edge,.062);
   for(let j=0;j<3;j++)ball(body,0,.571+j*.055,.298,.015,.015,.016,edge);
   jewel(body,.146,.735,.258,.036,coat===1?2:5,look,false)
  }else{
   ring(body,0,.859,0,.26,coat===9?.075:.039,edge,true);
   box(body,0,.694,.277,.027,.324,.018,edge);
   for(const s of pair){
    box(body,.14*s,.623,.25,.121,.064,.045,detail,.014).rotation.z=s*.22;
    if(coat===3||coat===5)bar(body,[.2*s,.858,.199],[.054*s,.718,.27],.027,edge);
    else bar(body,[.084*s,.827,.277],[.074*s,.674,.286],.011,detail)
   }
   star(body,.133,.767,.262,.063,detail)
  }
 }
 if(lower>=0&&lower<palette.length){
  const [base,edge,detail]=palette[lower];
  cyl(body,0,.466,0,.29,.122,base,.287,24);
  if(lower%2===0){
   const long=[0,6,10,14,18].includes(lower),layers=long?3:lower===2?3:2;
   const y=long?.163:lower===2?.245:.285,r=long?.473:.414;
   kit.tailor.skirt(body,base,detail,.536,y,r,12);
   if(layers===3)kit.tailor.skirt(body,lower===2?edge:base,edge,.551,y+.108,r-.01,12);
   if(long)kit.tailor.skirt(body,base,edge,.56,.371,.441,12);
   for(let i=0;i<12;i++){
    const t=i*PI/6;
    const gem=ball(body,(r+.003)*sin(t),y+.054,(r*.9+.002)*cos(t),.019,.025,.015,edge,8);
    gem.rotation.y=t
   }
   if(lower>=12)for(let i=0;i<12;i++){
    const t=i*PI/6,p=[sin(t),cos(t)],r=long?.423:.392;
    const leaf=ball(body,r*p[0],long?.34:.424,r*p[1],.097,long?.137:.089,.028,i%2?edge:detail,10);
    leaf.rotation.order='YXZ';leaf.rotation.y=t;leaf.rotation.x=-.39;
    if(i%2)star(body,.995*p[0]*r,long?.22:.337,p[1]*r+.03,.04,edge)
   }
   if(long)for(let i=0;i<8;i++){
    const t=i*PI/4;
    ball(body,.436*sin(t),.278,.436*cos(t),.023,.037,.023,detail,8)
   }
  }else for(const s of pair){
   const leg=limbs[s<0?0:2],loose=lower===5||lower===9;
   cyl(leg,0,-.15,0,.143,.333,base,loose?.147:.118,14);
   ring(leg,0,-.291,0,loose?.15:.122,.015,edge,true,14);
   if(lower>=12){
    for(const j of [0,1])box(leg,.012*s,-.156-.062*j,.122,.192,.061,.052,j?detail:edge,.013).rotation.z=s*(lower===15?0:.32);
    if(lower===13||lower===17)cyl(leg,.139*s,-.15,0,.002,.18,edge,.064,6).rotation.z=-s*.43
   }
   if(loose)box(leg,.091*s,-.163,.092,.146,.135,.102,edge,.025);
   else bar(leg,[s*.126,-.024,.053],[s*.105,-.282,.057],.012,edge)
  }
 }
}
