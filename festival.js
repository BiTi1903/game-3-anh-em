import {atelier} from './atelier.js?v=49e8bc9ebeeb';

const sides=[-1,1],{sin,cos,PI}=Math;
// Each garment is independent. The back piece has its own joint so it also
// follows mixed outfits in the lobby, camera and activity scenes.
function grandHaoQuang(tier,boy,slot,body,head,limbs,kit,motion,cloth,edge,gem,complete){
 const {group,ball,cyl,bar,box,ring,tailor,batch,star,silk,glow,compact}=kit;
 const {sew}=tailor,satin=silk(cloth,tier===0?'roses':'brocade');
 const aura=glow(gem),shine=glow(edge),snow=0xfff8f2;
 function diamond(p,x,y,z,w,h,c){
  const d=group(p,x,y,z);d.rotation.z=PI/4;
  box(d,0,0,0,w,h,.026,c);
  return d
 }
 if(slot===21){
  tailor.jacket(body,satin,edge,true);
  const trim=group(body);
  // Sculpted imperial standing collar and double waist filigree belt
  ring(trim,0,.868,-.014,.258,.038,edge,true);
  ring(trim,0,.892,-.024,.236,.018,aura,true);
  ring(trim,0,.534,0,.288,.028,edge,true);
  ring(trim,0,.502,0,.296,.016,cloth,true);
  for(const s of sides){
   const arm=limbs[s>0?3:1],armTrim=group(arm);
   const cuffR=boy?.124:.182;
   sew(arm,tier===2&&!boy?snow:cloth,[[-.18,cuffR],[-.08,.134],[.04,.145],[.096,.085],[.108,.004]],6);
   sew(armTrim,edge,[[-.186,cuffR+.006],[-.146,cuffR+.008]]);
   ring(armTrim,0,-.155,0,cuffR-.006,.018,aura,true);
   // Layered 3D royal shoulder pauldrons
   for(let j=0;j<3;j++){
    const plate=ball(armTrim,s*(.055+j*.042),.088-j*.038,.025,.084-j*.01,.118-j*.014,.106-j*.012,j===1?aura:edge,10);
    plate.rotation.z=-s*(.52+j*.18)
   }
   batch(armTrim);batch(armTrim,true);
   // Imperial sash / chest filigree
   bar(trim,[s*.205,.87,.185],[tier===0?-s*.09:0,.57,.296],.02,edge);
   bar(trim,[s*.165,.855,.215],[0,.65,.308],.012,aura);
   // Hanging waist tassels
   for(let k=0;k<2;k++)ball(trim,s*(.12+k*.085),.468-k*.02,.275-k*.02,.024,.036,.024,k?edge:aura,8)
  }
  // Signature chest medallion
  ring(trim,0,.71,.306,.066,.014,edge,false,16);
  if(tier===0){
   for(let i=0;i<8;i++){
    const a=i*PI/4;
    bar(trim,[.045*sin(a),.71+.045*cos(a),.308],[.105*sin(a),.71+.105*cos(a),.304],.009,i%2?aura:edge)
   }
   star(trim,0,.71,.322,.064,aura)
  }else if(tier===1){
   for(let j=-2;j<=2;j++)ball(trim,j*.062,.795-Math.abs(j)*.024,.295,.022,.022,.022,j%2?aura:snow,8);
   star(trim,0,.71,.324,.072,aura)
  }else{
   diamond(trim,0,.71,.316,.078,.078,edge);
   diamond(trim,0,.71,.328,.052,.052,aura);
   for(const s of sides)diamond(trim,s*.092,.735,.296,.042,.042,shine)
  }
  batch(trim);batch(trim,true);
  return
 }
 if(slot===23){
  if(boy){
   for(const s of sides){
    const leg=limbs[s>0?2:0],greave=group(leg);
    sew(leg,satin,[[-.31,.102],[-.22,.126],[-.12,.14],[.028,.138]]);
    bar(greave,[s*.108,-.25,.075],[s*.106,-.02,.098],.016,edge);
    ring(greave,0,-.22,0,.128,.02,edge,true);
    diamond(greave,0,-.15,.124,.052,.052,aura);
    batch(greave);batch(greave,true);
    // Twin billowing imperial coattails
    const flap=group(body,s*.225,.535,-.115);
    sew(flap,satin,[[-.48,.012],[-.38,.138,.072],[-.18,.168,.112],[0,.072]]);
    bar(flap,[s*.03,-.04,.075],[s*.04,-.43,.04],.014,edge);
    diamond(flap,0,-.34,.082,.055,.055,aura);
    flap.rotation.z=s*.28;
    batch(flap);batch(flap,true);motion.push(t=>{flap.rotation.x=.13*sin(2.1*t+s)})
   }
   // Central rear royal mantle
   const cape=group(body,0,.52,-.24);
   sew(cape,cloth,[[-.54,.02],[-.42,.22,.05],[-.18,.26,.06],[0,.18,.05]]);
   bar(cape,[-.14,-.05,.04],[-.11,-.47,.03],.012,edge);
   bar(cape,[.14,-.05,.04],[.11,-.47,.03],.012,edge);
   batch(cape);batch(cape,true);motion.push(t=>{cape.rotation.x=.09+.08*sin(1.9*t)})
  }else{
   const skirt=group(body),r=[.52,.54,.55][tier],y=[.115,.105,.095][tier];
   // 3-tier cascading royal gown
   tailor.skirt(skirt,satin,edge,.548,y,r,12);
   tailor.skirt(skirt,tier===2?snow:cloth,aura,.556,y+.115,r-.035,10);
   tailor.skirt(skirt,edge,cloth,.564,y+.245,r-.11,8);
   // 12 sculpted hem ornaments around perimeter
   for(let i=0;i<12;i++){
    const a=i*PI/6,p=group(skirt,(r+.012)*sin(a),y+.065,(r*.9+.012)*cos(a));
    p.rotation.y=a;
    if(tier===0){
     const feather=group(p,0,.05,-.02);feather.rotation.x=-.35;
     ball(feather,0,0,0,.075,.145,.026,i%2?edge:aura,8);
     ball(feather,0,.03,.014,.044,.085,.02,snow,8)
    }else if(tier===1){
     star(p,0,.03,.02,.055,i%2?aura:edge);
     if(i%2===0)ball(p,0,.11,-.01,.028,.028,.028,snow,8)
    }else{
     cyl(p,0,.06,0,.004,.155,i%2?aura:shine,.048,5);
     ball(p,0,-.02,.015,.028,.034,.022,edge,8)
    }
   }
   batch(skirt);batch(skirt,true);motion.push(t=>{skirt.rotation.y=.048*sin(t*1.9);skirt.scale.z=1+.016*cos(t*2.1)})
  }
  return
 }
 if(slot===43){
  const crown=group(head);
  // Double-band imperial crown circlet
  ring(crown,0,.305,0,.415,.024,edge,true);
  ring(crown,0,.338,0,.392,.016,aura,true);
  // 7 sculpted grand crown spires
  for(let j=-3;j<=3;j++){
   const a=j*.38,p=group(crown,.405*sin(a),.332,.405*cos(a));
   p.rotation.y=a;p.rotation.z=-j*.14;
   const h=(.29-Math.abs(j)*.048)*(boy?1.08:1);
   if(tier===0){
    ball(p,0,h*.48,0,.055,h*.62,.028,j%2?edge:aura,10);
    ball(p,0,h*.95,0,.028,.038,.024,snow,8)
   }else if(tier===1){
    cyl(p,0,h*.5,0,.004,h,j%2?edge:aura,.052,5);
    if(Math.abs(j)<=1)star(p,0,h*.95,.02,.048,j===0?aura:edge)
   }else{
    cyl(p,0,h*.55,0,.003,h*1.08,j%2?shine:aura,.058,5);
    diamond(p,0,.04,.035,.046,.046,edge)
   }
  }
  // Side royal temple ornaments & hanging pearl/crystal tassels
  for(const s of sides){
   const wing=group(crown,s*.42,.29,.06);wing.rotation.z=-s*.52;
   sew(wing,edge,[[0,.052],[.11,.036],[.22,.004]]);
   for(let i=0;i<4;i++)ball(crown,s*.44,.225-i*.046,.12,.02,.024,.02,i===3?aura:edge,8)
  }
  if(tier===1)ring(crown,0,.49,-.06,.27,.015,shine,true).rotation.x=.28;
  star(crown,0,.46,.32,.088,aura);
  batch(crown);batch(crown,true);
  return
 }
 // Slot 28: Iconic Grand Hào Quang Backpieces
 const pivot=group(body,0,.62,-.28),fan=group(pivot);
 if(tier===0&&!boy){
  // Phượng Hoàng Lửa: 2-tier 12-feather sweeping Phoenix Wings + golden flame halo
  ring(fan,0,.38,-.06,.66,.022,edge,false,32);
  ring(fan,0,.38,-.08,.56,.014,aura,false,28);
  for(const s of sides){
   for(let i=0;i<6;i++){
    const t=i/5,h=1.08-t*.36;
    const f1=group(fan,s*.11,.14-i*.028,-i*.022);
    f1.rotation.z=-s*(.36+t*1.58);f1.rotation.y=s*.22;
    sew(f1,i%2?cloth:aura,[[0,.032],[h*.38,.125,.044],[h*.74,.105,.04],[h,.003,.003,-.07]]);
    bar(f1,[0,.02,.028],[0,h*.82,.048],.012,edge);
    ball(f1,0,h*.78,.055,.048,.075,.02,shine,8);
    if(i<4){
     const f2=group(fan,s*.13,.08-i*.02,.035-i*.015);
     f2.rotation.z=-s*(.52+t*1.35);
     sew(f2,edge,[[0,.024],[h*.32,.078,.032],[h*.64,.003,.003,-.04]])
    }
   }
  }
 }else if(tier===0&&boy){
  // Thiên Đế Thái Dương: Double Concentric Solar Halo + 12 Sun-Flare Spires + 4 Imperial Flame Wings
  const outer=group(pivot,0,.36,0),inner=group(pivot,0,.36,.02);
  ring(outer,0,0,0,.86,.028,edge,false,36);
  ring(inner,0,0,0,.64,.02,aura,false,32);
  for(let j=0;j<12;j++){
   const a=j*PI/6,ray=group(outer,.86*cos(a),.86*sin(a),0);
   ray.rotation.z=a-PI/2;
   cyl(ray,0,.13,0,.004,.26,j%2?edge:aura,.052,5);
   if(j%3===0)star(inner,.64*cos(a),.64*sin(a),.03,.072,shine)
  }
  for(const s of sides)for(let i=0;i<2;i++){
   const w=group(fan,s*.16,.14-i*.12,.04);
   w.rotation.z=-s*(.78+i*.68);
   sew(w,i?aura:cloth,[[0,.034],[.42,.13,.042],[.86,.004,.004,-.06]]);
   bar(w,[0,0,.03],[0,.74,.05],.013,edge)
  }
  batch(outer);batch(outer,true);batch(inner);batch(inner,true);
  motion.push(t=>{outer.rotation.z=t*.28;inner.rotation.z=-t*.45})
 }else if(tier===1&&!boy){
  // Nữ Thần Ngân Hà: Multi-layered Nebula Wings + Planetary Ring Halo
  const halo=group(pivot,0,.44,-.04);halo.rotation.set(.42,.18,.16);
  ring(halo,0,0,0,.74,.018,shine,false,36);
  for(let j=0;j<6;j++)star(halo,.74*cos(j*PI/3),.74*sin(j*PI/3),.02,.052,j%2?aura:edge);
  for(const s of sides){
   for(let i=0;i<4;i++){
    const w=group(fan,s*.12,.14-i*.06,-i*.024),h=1.02-i*.14;
    w.rotation.z=-s*(.42+i*.46);w.rotation.y=s*.2;
    sew(w,i%2?aura:cloth,[[0,.03],[h*.45,.155,.038],[h*.82,.11,.03],[h,.003,.003,-.05]]);
    bar(w,[0,.02,.025],[0,h*.84,.045],.011,edge);
    star(w,0,h*.62,.05,.055,snow)
   }
  }
  batch(halo);batch(halo,true);motion.push(t=>{halo.rotation.z=.16+t*.32})
 }else if(tier===1&&boy){
  // Chúa Tể Tinh Không: 3D Celestial Armillary Astrolabe with 3 Intersecting Rings
  const astro=group(pivot,0,.36,-.04);
  ring(astro,0,0,0,.86,.024,edge,false,36);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   star(astro,.86*cos(a),.86*sin(a),.02,.064,j%2?aura:edge);
   if(j%2===0)ball(astro,.68*cos(a),.68*sin(a),.03,.042,.042,.042,snow,10)
  }
  star(astro,0,0,.04,.11,aura);
  batch(astro);batch(astro,true);
  const r2=ring(pivot,0,.36,-.04,.68,.02,aura,false,32);r2.rotation.set(.52,.42,0);
  const r3=ring(pivot,0,.36,-.04,.5,.018,shine,false,28);r3.rotation.set(-.48,.65,0);
  motion.push(t=>{astro.rotation.z=t*.22;r2.rotation.y=.42+t*.48;r3.rotation.x=-.48-t*.36})
 }else if(tier===2&&!boy){
  // Thánh Nữ Pha Lê: 10-Blade Crystalline Seraph Wings + Diamond Halo
  ring(fan,0,.46,-.05,.52,.018,aura,false,32);
  diamond(fan,0,.98,-.03,.11,.11,shine);
  for(const s of sides){
   for(let i=0;i<5;i++){
    const t=i/4,h=1.06-t*.32;
    const blade=group(fan,s*(.13+i*.02),.18-i*.05,-i*.02);
    blade.rotation.z=-s*(.32+t*1.48);blade.rotation.y=s*.24;
    cyl(blade,0,h*.5,0,.003,h,i%2?aura:snow,.088,5);
    bar(blade,[0,.02,.03],[0,h*.82,.045],.01,edge);
    diamond(blade,0,h*.68,.048,.062,.062,i%2?edge:shine)
   }
  }
 }else{
  // Hoàng Đế Cực Quang: Sweeping 12-Ribbon Aurora Borealis Wings + Northern Light Arc
  ring(fan,0,.4,-.06,.72,.02,edge,false,36);
  for(const s of sides){
   for(let i=0;i<6;i++){
    const t=i/5,h=1.08-t*.28;
    const rib=group(fan,s*.12,.16-i*.04,-i*.022);
    rib.rotation.z=-s*(.38+t*1.52);rib.rotation.y=s*.26;
    sew(rib,i%3===0?cloth:i%3===1?edge:aura,[[0,.028],[h*.42,.118,.034],[h*.76,.095,.032],[h,.003,.003,-.08]]);
    bar(rib,[0,.02,.025],[0,h*.85,.045],.012,shine)
   }
  }
 }
 batch(fan);batch(fan,true);
 motion.push(t=>{pivot.rotation.z=.055*sin(t*1.8);pivot.rotation.x=.065*cos(t*1.55)});
 // Orbiting 3D Hào Quang aura motes
 if(!complete)return;
 const motes=compact?2:4;
 for(let m=0;m<motes;m++){
  const phase=m*PI*2/motes,orb=star(body,0,0,0,m%2?.044:.056,m%2?edge:aura);
  motion.push(t=>{
   const a=t*1.35+phase,rad=.72+.08*sin(t*2.1+m);
   orb.position.set(rad*cos(a),.78+.42*sin(t*1.7+phase),.16+.24*sin(a));
   orb.scale.setScalar(.58+.42*cos(3.4*t+m));orb.rotation.z=t*(m%2?-1.4:1.4)
  })
 }
}
export function festival(index,slot,body,head,limbs,kit,motion,complete){
 const {group,ball,bar,box,ring,tailor,batch,star,silk,glow}=kit;
 const {sew}=tailor,rawCut=(index-58)>>1,boy=index%2;
 const [cloth,edge,gem]=atelier[index].colors;
 if(rawCut>=8){
  grandHaoQuang(rawCut-8,boy,slot,body,head,limbs,kit,motion,cloth,edge,gem,complete);
  return
 }
 const cut=rawCut;
 const satin=silk(cloth,cut===2||cut===7?'roses':'brocade');
 const light=glow(gem),snow=0xfff6ed;
 if(slot===21){
  tailor.jacket(body,satin,null,true);
  for(const s of sides){
   const arm=limbs[s>0?3:1],r=cut===2||cut===7?.176:cut===0?.15:.113;
   sew(arm,cut===4?snow:cloth,[[-.154,r],[-.05,.129],[.032,.14],[.092,.082],[.106,.004]],5);
   sew(arm,edge,[[-.16,r+.003],[-.13,r+.005]]);
   if(cut===0){
    bar(body,[s*.087,.87,.251],[s*.077,.68,.27],.012,snow);
    box(body,0,.592,.263,.249,.088,.035,gem,.021)
   }else{
    bar(body,[s*.21,.883,.164],[cut===2?-s*.12:0,.66,.297],cut===2?.031:.016,edge);
    if(cut===1||cut===6)box(arm,0,.055,.035,.25,.074,.231,gem,.026).rotation.z=-s*.34;
    if(cut===3||cut===4||cut===5)for(let j=0;j<3;j++)
     ball(body,s*(.055+j*.05),.708+.03*j,.27-j*.018,.025,.023,.024,snow,8)
   }
  }
  ring(body,0,.526,0,.281,.024,edge,true);
  star(body,0,.68,.32,.062,gem);
  return
 }
 if(slot===23){
  if(boy){
   for(const s of sides){
    const leg=limbs[s>0?2:0],r=cut<2?.137:.111;
    sew(leg,cloth,[[-.3,.105],[-.22,r],[-.121,.134],[.026,.136]]);
    bar(leg,[s*.101,-.232,.079],[s*.1,-.028,.094],.014,edge);
    if(cut>=2){
     const flap=group(body,s*.222,.535,-.126);
     sew(flap,cloth,[[-.41,.01],[-.34,.116,.069],[-.14,.146,.106],[0,.06]]);
     flap.rotation.z=s*.32;
     batch(flap);motion.push(t=>{flap.rotation.x=.12*sin(2*t+s)})
    }
   }
  }else{
   const length=[.29,.32,.153,.174,.097,.13,.24,.198][cut],r=[.393,.37,.383,.46,.527,.493,.428,.447][cut];
   const skirt=group(body);
   tailor.skirt(skirt,satin,edge,.539,length,r,8);
   if(cut>2)tailor.skirt(skirt,cut===7?gem:snow,cloth,.55,length+.124,r-.021,7);
   if(cut===2||cut===7)for(const s of sides)
    ball(skirt,.19*s,.45,.242,.155,.067,.048,gem,12).rotation.z=.32*s;
   batch(skirt);motion.push(t=>{skirt.rotation.y=.043*sin(t*1.98);skirt.scale.z=1+.014*cos(t*2.2)})
  }
  return
 }
 if(slot===43){
  if(cut===0)ball(head,0,.331,-.042,.489,.221,.423,cloth,18);
  if(cut===1)box(head,0,.199,.385,.526,.097,.075,cloth,.032);
  for(const s of sides){
   if(cut===0||cut===7){
    const ear=group(head,s*.267,.298,-.011);ear.rotation.z=-s*.42;
    sew(ear,cloth,[[0,.142,.102],[.14,.105,.084],[.323,.003,.005]]);
    ball(ear,0,.121,.08,.062,.13,.022,gem,10)
   }else if(cut===6){
    const horn=group(head,s*.31,.322,.018);horn.rotation.z=-s*.46;
    sew(horn,edge,[[0,.118],[.161,.076, .066,-.064],[.372,.005,.005,-.224]]);
    ring(horn,0,.09,-.035,.088,.019,cloth,true)
   }else if(cut===1){
    box(head,s*.104,.201,.427,.17,.028,.016,light)
   }else{
    for(let j=0;j<3;j++){
     const spike=ball(head,s*(.08+.089*j),.396-.019*j,.237-.049*j,.041,.126-.014*j,.032,j===1?gem:edge,10);
     spike.rotation.z=-s*(.261+j*.253)
    }
    if(cut===2||cut===3)for(let i=0;i<4;i++)
     ball(head,s*.442,.255-.043*i,.16,.022,.024,.024,i===3?gem:edge,8)
   }
  }
  star(head,0,.361,.318,.081,gem);
  return
 }
 const fan=group(body,0,.565,-.249);
 if(cut===7){
  for(let j=-4;j<=4;j++){
   const tail=group(fan,0,0,-.039*(4-Math.abs(j)));
   tail.rotation.z=j*.491;
   sew(tail,cloth,[[0,.044],[.41,.094],[.731,.173],[.889,.135],[.968,.108]]);
   sew(tail,gem,[[.961,.11],[1.08,.066,.066,-.036],[1.21,.003,.003,-.106]])
  }
 }else if(cut===5){
  ring(fan,0,.437,0,.789,.021,edge,false,36);
  for(let j=0;j<9;j++)star(fan,.789*cos(j*.698),.437+.789*sin(j*.698),.026,.068,gem)
 }else if(cut===0){
  box(fan,0,.15,0,boy?.873:.52,.394,.228,cloth,.07);
  for(const s of sides)ball(fan,s*.41,.04,0,.083,.083,.09,edge,10)
 }else for(const s of sides){
  for(let i=0;i<(cut===1?2:4);i++){
   const fin=group(fan,.12*s,.093,-.049*i),h=cut===2?.79:.92-i*.103;
   fin.rotation.z=-s*((cut===2?1.89:.59)+i*.39);
   sew(fin,i%2?gem:cloth,[[0,.03],[h*.41,.116,.054],[h*.72,cut===4?.074:.128,.061],[h,.002,.003,-.079]]);
   bar(fin,[0,.016,.024],[0,h*.77,.054],.012,edge)
  }
 }
 batch(fan);batch(fan,true);
 motion.push(t=>{fan.rotation.z=.065*sin(t*1.9);fan.rotation.x=.072*cos(t*1.67)});
 for(const s of sides){
  const light=star(body,0,0,0,.049,gem);
  motion.push(t=>{
   light.position.set(s*(.657+.092*sin(t*1.93)),.84+.536*sin(t*1.64+s),.139);
   light.scale.setScalar(.55+.43*cos(4*t+s));light.rotation.z=t*s
  })
 }
}
