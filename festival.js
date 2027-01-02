import {atelier} from './atelier.js?v=bed49a3d12c3';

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
  // Sculpted imperial standing fan-collar + double filigree gorget & waist belt
  ring(trim,0,.868,-.014,.262,.038,edge,true);
  ring(trim,0,.896,-.024,.24,.018,aura,true);
  for(let j=-3;j<=3;j++){
   const a=j*.36,petal=group(trim,.248*sin(a),.915,-.03-.21*cos(a));
   petal.rotation.set(-.32,a,-j*.12);
   ball(petal,0,.055,0,.042,.088,.018,j%2?aura:edge,8);
   ball(petal,0,.095,.012,.018,.024,.014,snow,6)
  }
  ring(trim,0,.534,0,.292,.03,edge,true);
  ring(trim,0,.502,0,.302,.018,cloth,true);
  ring(trim,0,.564,0,.282,.014,aura,true);
  // Central jeweled waist buckle + front draped filigree chains
  diamond(trim,0,.534,.304,.076,.076,edge);
  diamond(trim,0,.534,.318,.046,.046,aura);
  for(const s of sides){
   const arm=limbs[s>0?3:1],armTrim=group(arm);
   const cuffR=boy?.128:.192;
   sew(arm,tier===2&&!boy?snow:cloth,[[-.19,cuffR],[-.085,.138],[.04,.148],[.098,.088],[.108,.004]],6);
   sew(armTrim,edge,[[-.196,cuffR+.008],[-.152,cuffR+.01]]);
   ring(armTrim,0,-.162,0,cuffR-.004,.02,aura,true);
   ring(armTrim,0,-.125,0,cuffR*.86,.012,edge,true);
   for(let k=0;k<4;k++){
    const a=k*PI/2;
    ball(armTrim,cuffR*cos(a),-.162,cuffR*sin(a),.016,.016,.016,k%2?snow:shine,6)
   }
   // 4-layer sculpted royal shoulder pauldrons with glowing gem rivets
   for(let j=0;j<4;j++){
    const plate=ball(armTrim,s*(.05+j*.038),.098-j*.034,.024,.088-j*.009,.126-j*.013,.112-j*.011,j%2?aura:edge,10);
    plate.rotation.z=-s*(.48+j*.18);
    ball(armTrim,s*(.078+j*.034),.092-j*.034,.092-j*.008,.018,.018,.014,j%2?snow:shine,6)
   }
   batch(armTrim);batch(armTrim,true);
   // Imperial sash, bodice embroidery ribs & chest filigree
   bar(trim,[s*.21,.872,.182],[tier===0?-s*.09:0,.568,.298],.021,edge);
   bar(trim,[s*.168,.858,.214],[0,.648,.312],.013,aura);
   bar(trim,[s*.095,.83,.258],[s*.085,.545,.292],.011,edge);
   // Draped front waist chain + 3-tier jeweled hip tassels
   for(let k=0;k<4;k++){
    const u=k/3;
    ball(trim,s*(.055+u*.175),.522-.048*sin(u*PI),.296-u*.055,.017,.017,.017,k%2?aura:edge,6)
   }
   for(let k=0;k<3;k++){
    bar(trim,[s*(.12+k*.07),.515,.278-k*.02],[s*(.125+k*.074),.435-k*.018,.282-k*.02],.008,edge);
    ball(trim,s*(.125+k*.074),.428-k*.018,.282-k*.02,.024,.038,.024,k%2?aura:edge,8)
   }
  }
  // Signature ornate chest medallion
  ring(trim,0,.715,.308,.072,.015,edge,false,16);
  ring(trim,0,.715,.314,.05,.009,shine,false,14);
  if(tier===0){
   for(let i=0;i<12;i++){
    const a=i*PI/6;
    bar(trim,[.042*sin(a),.715+.042*cos(a),.31],[.118*sin(a),.715+.118*cos(a),.304],.009,i%2?aura:edge)
   }
   for(const s of sides)ball(trim,s*.115,.74,.295,.058,.032,.018,edge,8).rotation.z=s*.42;
   star(trim,0,.715,.326,.068,aura)
  }else if(tier===1){
   for(let j=-3;j<=3;j++)ball(trim,j*.052,.802-Math.abs(j)*.022,.298,.022,.022,.022,j%2?aura:snow,8);
   ring(trim,0,.715,.32,.088,.011,shine,false,18);
   star(trim,0,.715,.328,.076,aura)
  }else{
   diamond(trim,0,.715,.318,.086,.086,edge);
   diamond(trim,0,.715,.33,.056,.056,aura);
   for(const s of sides){
    diamond(trim,s*.096,.74,.298,.046,.046,shine);
    diamond(trim,s*.064,.655,.306,.036,.036,edge)
   }
  }
  batch(trim);batch(trim,true);
  return
 }
 if(slot===23){
  if(boy){
   for(const s of sides){
    const leg=limbs[s>0?2:0],greave=group(leg);
    sew(leg,satin,[[-.31,.104],[-.22,.128],[-.12,.142],[.028,.14]]);
    bar(greave,[s*.11,-.26,.075],[s*.108,-.02,.1],.017,edge);
    bar(greave,[s*.065,-.25,.102],[s*.065,-.03,.116],.01,aura);
    ring(greave,0,-.228,0,.132,.022,edge,true);
    ring(greave,0,-.265,0,.118,.014,aura,true);
    diamond(greave,0,-.148,.13,.058,.058,edge);
    diamond(greave,0,-.148,.14,.034,.034,aura);
    batch(greave);batch(greave,true);
    // Twin layered billowing imperial coattails with gold piping & tassels
    const flap=group(body,s*.145,.532,-.27);
    tailor.tail(flap,satin,.5,.15);
    bar(flap,[s*.032,-.05,-.046],[s*.042,-.45,-.034],.012,edge);
    bar(flap,[-s*.045,-.05,-.046],[-s*.038,-.43,-.034],.009,aura);
    diamond(flap,0,-.35,-.044,.05,.05,aura);
    ball(flap,0,-.49,0,.022,.032,.022,edge,8);
    flap.rotation.z=s*.17;
    batch(flap);batch(flap,true);motion.push(t=>{flap.rotation.x=.09+.06*sin(2.1*t+s)})
   }
   // Central rear royal mantle with embroidered border & emblems
   const cape=group(body,0,.52,-.24);
   sew(cape,cloth,[[-.56,.022],[-.44,.24,.054],[-.18,.28,.064],[0,.19,.054]]);
   sew(cape,edge,[[-.568,.024],[-.49,.244,.056]]);
   for(const s of sides){
    bar(cape,[s*.145,-.05,.044],[s*.118,-.49,.032],.014,edge);
    bar(cape,[s*.065,-.06,.05],[s*.055,-.48,.038],.009,aura);
    star(cape,s*.11,-.44,.056,.044,shine)
   }
   diamond(cape,0,-.42,.058,.066,.066,aura);
   batch(cape);batch(cape,true);motion.push(t=>{cape.rotation.x=.09+.08*sin(1.9*t)})
  }else{
   const skirt=group(body),r=[.53,.55,.56][tier],y=[.11,.1,.09][tier];
   // 4-tier cascading royal gown with hip pannier bows & vertical gold ribbons
   tailor.skirt(skirt,satin,edge,.548,y,r,14);
   tailor.skirt(skirt,tier===2?snow:cloth,aura,.556,y+.105,r-.032,12);
   tailor.skirt(skirt,edge,shine,.564,y+.215,r-.095,10);
   tailor.skirt(skirt,satin,edge,.57,y+.315,r-.165,8);
   for(const s of sides){
    const bow=group(skirt,s*.31,.465,.12);bow.rotation.y=s*.52;
    ball(bow,0,0,0,.115,.072,.052,edge,10).rotation.z=s*.28;
    diamond(bow,0,0,.048,.052,.052,aura);
    bar(bow,[0,-.02,.03],[s*.055,-.24,.06],.014,edge);
    bar(bow,[0,-.02,.03],[-s*.04,-.21,.05],.011,aura)
   }
   // 16 sculpted perimeter hem ornaments + vertical gold drapery ribs
   for(let i=0;i<16;i++){
    const a=i*PI/8,px=(r+.012)*sin(a),pz=(r*.9+.012)*cos(a);
    if(i%2===0)bar(skirt,[.27*sin(a),.53,.25*cos(a)],[px*.96,y+.08,pz*.96],.009,i%4?aura:edge);
    const p=group(skirt,px,y+.065,pz);
    p.rotation.y=a;
    if(tier===0){
     const feather=group(p,0,.05,-.02);feather.rotation.x=-.35;
     ball(feather,0,0,0,.078,.155,.026,i%2?edge:aura,8);
     ball(feather,0,.035,.016,.046,.092,.02,snow,8)
    }else if(tier===1){
     star(p,0,.035,.02,.058,i%2?aura:edge);
     if(i%2===0){
      ball(p,0,.115,-.01,.028,.028,.028,snow,8);
      ball(p,0,.175,-.018,.018,.018,.018,shine,6)
     }
    }else{
     cyl(p,0,.068,0,.003,.175,i%2?aura:shine,.052,5);
     diamond(p,0,.01,.022,.042,.042,edge)
    }
   }
   batch(skirt);batch(skirt,true);motion.push(t=>{skirt.rotation.y=.048*sin(t*1.9);skirt.scale.z=1+.016*cos(t*2.1)})
  }
  return
 }
 if(slot===43){
  const crown=group(head);
  // Triple-band jeweled imperial circlet
  ring(crown,0,.302,0,.418,.026,edge,true);
  ring(crown,0,.334,0,.398,.018,aura,true);
  ring(crown,0,.36,0,.38,.011,shine,true);
  // 9 sculpted grand crown spires with filigree arches
  for(let j=-4;j<=4;j++){
   const a=j*.31,p=group(crown,.408*sin(a),.332,.408*cos(a));
   p.rotation.y=a;p.rotation.z=-j*.12;
   const h=(.33-Math.abs(j)*.042)*(boy?1.1:1.04);
   if(tier===0){
    ball(p,0,h*.48,0,.058,h*.64,.028,j%2?edge:aura,10);
    ball(p,0,h*.96,0,.03,.04,.024,snow,8);
    if(Math.abs(j)<=2)star(p,0,h*.52,.032,.034,shine)
   }else if(tier===1){
    cyl(p,0,h*.52,0,.003,h*1.04,j%2?edge:aura,.054,5);
    if(Math.abs(j)<=2)star(p,0,h*.98,.02,.052,j===0?aura:edge);
    ball(p,0,.045,.034,.022,.022,.022,snow,8)
   }else{
    cyl(p,0,h*.56,0,.003,h*1.12,j%2?shine:aura,.06,5);
    diamond(p,0,.045,.036,.048,.048,edge);
    if(Math.abs(j)<=1)diamond(p,0,h*.96,.024,.044,.044,snow)
   }
  }
  // Side royal temple wing-crests & 5-bead cascading pearl/gem tassels
  for(const s of sides){
   const wing=group(crown,s*.425,.295,.05);wing.rotation.z=-s*.52;
   sew(wing,edge,[[0,.056],[.12,.042],[.25,.004]]);
   sew(wing,aura,[[.02,.032],[.14,.024],[.22,.003]]);
   for(let i=0;i<5;i++)ball(crown,s*.442,.232-i*.042,.12,.02,.025,.02,i===4?aura:i%2?snow:edge,8)
  }
  ring(crown,0,.51,-.07,.31,.015,tier===1?shine:aura,true).rotation.x=.32;
  star(crown,0,.475,.326,.096,aura);
  batch(crown);batch(crown,true);
  return
 }
 // Slot 28: Iconic Grand Hào Quang Backpieces
 const pivot=group(body,0,.62,-.28),fan=group(pivot);
 if(tier===0&&!boy){
  // Phượng Hoàng Lửa: 3-tier 16-feather sweeping Phoenix Wings + double radiant flame halo
  ring(fan,0,.38,-.06,.7,.024,edge,false,36);
  ring(fan,0,.38,-.08,.58,.016,aura,false,32);
  for(let k=0;k<8;k++){
   const a=k*PI/4;
   star(fan,.7*cos(a),.38+.7*sin(a),-.04,.058,k%2?shine:aura)
  }
  for(const s of sides){
   for(let i=0;i<8;i++){
    const t=i/7,h=1.18-t*.42;
    const f1=group(fan,s*.11,.16-i*.024,-i*.018);
    f1.rotation.z=-s*(.3+t*1.68);f1.rotation.y=s*.22;
    sew(f1,i%2?cloth:aura,[[0,.034],[h*.38,.134,.046],[h*.74,.112,.042],[h,.003,.003,-.08]]);
    bar(f1,[0,.02,.028],[0,h*.84,.05],.013,edge);
    ball(f1,0,h*.78,.058,.052,.082,.022,shine,8);
    ball(f1,0,h*.78,.072,.026,.042,.014,snow,6);
    if(i<5){
     const f2=group(fan,s*.13,.09-i*.018,.04-i*.014);
     f2.rotation.z=-s*(.46+t*1.38);
     sew(f2,edge,[[0,.026],[h*.34,.084,.034],[h*.66,.003,.003,-.045]])
    }
   }
  }
 }else if(tier===0&&boy){
  // Thiên Đế Thái Dương: Triple Concentric Solar Halo + 16 Sun-Flare Spires + 6 Imperial Flame Wings
  const outer=group(pivot,0,.36,0),inner=group(pivot,0,.36,.024);
  ring(outer,0,0,0,.92,.03,edge,false,40);
  ring(outer,0,0,.01,.78,.014,shine,false,36);
  ring(inner,0,0,0,.62,.022,aura,false,32);
  for(let j=0;j<16;j++){
   const a=j*PI/8,ray=group(outer,.92*cos(a),.92*sin(a),0);
   ray.rotation.z=a-PI/2;
   cyl(ray,0,.15,0,.003,j%2?.22:.32,j%2?aura:edge,.054,5);
   if(j%2===0)star(inner,.62*cos(a),.62*sin(a),.032,.068,j%4?aura:shine)
  }
  for(const s of sides)for(let i=0;i<3;i++){
   const w=group(fan,s*.15,.18-i*.1,.045-i*.015);
   w.rotation.z=-s*(.62+i*.56);
   sew(w,i%2?aura:cloth,[[0,.036],[.46,.142,.046],[.96-i*.1,.004,.004,-.06]]);
   bar(w,[0,0,.032],[0,.8-i*.08,.054],.014,edge);
   star(w,0,.64-i*.06,.06,.048,shine)
  }
  batch(outer);batch(outer,true);batch(inner);batch(inner,true);
  motion.push(t=>{outer.rotation.z=t*.28;inner.rotation.z=-t*.45})
 }else if(tier===1&&!boy){
  // Nữ Thần Ngân Hà: 2-tier 12-plume Nebula Wings + Double Planetary Ring Halo
  const halo=group(pivot,0,.44,-.04);halo.rotation.set(.42,.18,.16);
  ring(halo,0,0,0,.8,.02,shine,false,40);
  ring(halo,0,0,.01,.62,.014,aura,false,32);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   star(halo,.8*cos(a),.8*sin(a),.022,.056,j%2?aura:edge);
   if(j%2===0)ball(halo,.62*cos(a),.62*sin(a),.02,.032,.032,.032,snow,8)
  }
  for(const s of sides){
   for(let i=0;i<6;i++){
    const t=i/5,w=group(fan,s*.12,.16-i*.045,-i*.02),h=1.12-t*.36;
    w.rotation.z=-s*(.36+t*1.52);w.rotation.y=s*.22;
    sew(w,i%2?aura:cloth,[[0,.032],[h*.45,.16,.04],[h*.82,.116,.032],[h,.003,.003,-.06]]);
    bar(w,[0,.02,.026],[0,h*.86,.048],.012,edge);
    star(w,0,h*.62,.054,.058,snow);
    ball(w,0,h*.82,.048,.026,.026,.026,shine,8)
   }
  }
  batch(halo);batch(halo,true);motion.push(t=>{halo.rotation.z=.16+t*.32})
 }else if(tier===1&&boy){
  // Chúa Tể Tinh Không: 4-Ring 3D Celestial Armillary Astrolabe + 4 Celestial Wing-Blades
  const astro=group(pivot,0,.36,-.04);
  ring(astro,0,0,0,.92,.026,edge,false,40);
  ring(astro,0,0,.01,.78,.012,shine,false,36);
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   star(astro,.92*cos(a),.92*sin(a),.022,.064,j%2?aura:edge);
   if(j%3===0)ball(astro,.74*cos(a),.74*sin(a),.032,.044,.044,.044,snow,10)
  }
  star(astro,0,0,.045,.12,aura);
  batch(astro);batch(astro,true);
  for(const s of sides)for(let i=0;i<2;i++){
   const b=group(fan,s*.18,.14-i*.16,.03);b.rotation.z=-s*(.74+i*.68);
   cyl(b,0,.48,0,.003,.96,i?aura:edge,.074,5);
   diamond(b,0,.58,.04,.064,.064,shine)
  }
  const r2=ring(pivot,0,.36,-.04,.68,.022,aura,false,32);r2.rotation.set(.52,.42,0);
  const r3=ring(pivot,0,.36,-.04,.5,.018,shine,false,28);r3.rotation.set(-.48,.65,0);
  motion.push(t=>{astro.rotation.z=t*.22;r2.rotation.y=.42+t*.48;r3.rotation.x=-.48-t*.36})
 }else if(tier===2&&!boy){
  // Thánh Nữ Pha Lê: 2-tier 14-Blade Crystalline Seraph Wings + Cathedral Diamond Halo
  ring(fan,0,.46,-.05,.58,.02,aura,false,36);
  ring(fan,0,.46,-.06,.44,.014,edge,false,32);
  diamond(fan,0,1.04,-.03,.125,.125,shine);
  for(let k=0;k<8;k++){
   const a=k*PI/4;
   diamond(fan,.58*cos(a),.46+.58*sin(a),-.03,.058,.058,k%2?edge:snow)
  }
  for(const s of sides){
   for(let i=0;i<7;i++){
    const t=i/6,h=1.16-t*.38;
    const blade=group(fan,s*(.12+i*.016),.2-i*.04,-i*.018);
    blade.rotation.z=-s*(.28+t*1.58);blade.rotation.y=s*.24;
    cyl(blade,0,h*.5,0,.003,h,i%2?aura:snow,.092,5);
    bar(blade,[0,.02,.032],[0,h*.85,.048],.011,edge);
    diamond(blade,0,h*.68,.052,.068,.068,i%2?edge:shine);
    if(i<4)diamond(blade,0,h*.36,.046,.048,.048,snow)
   }
  }
 }else{
  // Hoàng Đế Cực Quang: 2-tier 16-Ribbon Aurora Borealis Wings + Double Northern Light Arch
  ring(fan,0,.4,-.06,.78,.022,edge,false,40);
  ring(fan,0,.4,-.075,.64,.016,aura,false,36);
  for(let k=0;k<10;k++){
   const a=k*PI/5;
   cyl(fan,.78*cos(a),.4+.78*sin(a),-.05,.003,.18,k%2?shine:aura,.038,5).rotation.z=a-PI/2
  }
  for(const s of sides){
   for(let i=0;i<8;i++){
    const t=i/7,h=1.18-t*.36;
    const rib=group(fan,s*.12,.18-i*.032,-i*.018);
    rib.rotation.z=-s*(.32+t*1.62);rib.rotation.y=s*.26;
    sew(rib,i%3===0?cloth:i%3===1?edge:aura,[[0,.03],[h*.42,.126,.038],[h*.76,.102,.034],[h,.003,.003,-.09]]);
    bar(rib,[0,.02,.028],[0,h*.88,.048],.013,shine);
    if(i%2===0)diamond(rib,0,h*.64,.052,.056,.056,snow)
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
  tailor.jacket(body,satin,edge,true);
  const trim=group(body);
  ring(trim,0,.868,-.014,.248,.028,edge,true);
  for(const s of sides){
   const arm=limbs[s>0?3:1],armTrim=group(arm),r=cut===2||cut===7?.178:cut===0?.152:.116;
   sew(arm,cut===4?snow:cloth,[[-.158,r],[-.05,.13],[.032,.142],[.092,.082],[.106,.004]],5);
   sew(armTrim,edge,[[-.164,r+.005],[-.132,r+.007]]);
   ring(armTrim,0,-.142,0,r-.005,.014,light,true);
   if(cut===1||cut===6){
    box(armTrim,0,.055,.035,.25,.074,.231,gem,.026).rotation.z=-s*.34;
    ball(armTrim,s*.07,.08,.07,.022,.022,.016,light,8)
   }else{
    ball(armTrim,s*.055,.076,.024,.076,.106,.098,edge,8).rotation.z=-s*.46
   }
   batch(armTrim);batch(armTrim,true);
   if(cut===0){
    bar(trim,[s*.087,.87,.251],[s*.077,.68,.27],.013,snow);
    box(trim,0,.592,.263,.249,.088,.035,gem,.021)
   }else{
    bar(trim,[s*.21,.883,.164],[cut===2?-s*.12:0,.66,.297],cut===2?.031:.016,edge);
    bar(trim,[s*.15,.85,.22],[0,.69,.304],.01,light);
    if(cut===3||cut===4||cut===5)for(let j=0;j<3;j++)
     ball(trim,s*(.055+j*.05),.708+.03*j,.27-j*.018,.025,.023,.024,snow,8)
   }
   ball(trim,s*.135,.485,.268,.022,.034,.022,light,8)
  }
  ring(trim,0,.526,0,.284,.026,edge,true);
  ring(trim,0,.68,.304,.058,.012,edge,false,14);
  star(trim,0,.68,.322,.066,light);
  batch(trim);batch(trim,true);
  return
 }
 if(slot===23){
  if(boy){
   for(const s of sides){
    const leg=limbs[s>0?2:0],greave=group(leg),r=[.155,.137,.168][cut]??.111;
    sew(leg,cloth,cut===2?[[-.3,.13],[-.288,.176],[-.17,.174],[-.07,.156],[.026,.136]]:cut===0?[[-.3,.12],[-.285,.152],[-.121,.156],[.026,.136]]:[[-.3,.105],[-.22,r],[-.121,.134],[.026,.136]]);
    bar(greave,[s*.101,-.232,.079],[s*.1,-.028,.094],.015,edge);
    ring(greave,0,-.22,0,r+.008,.016,edge,true);
    ball(greave,0,-.14,.122,.028,.028,.02,light,8);
    batch(greave);batch(greave,true);
    if(cut>=2){
     const flap=group(body,s*.142,.532,-.27);
     tailor.tail(flap,cloth,.42,.138);
     bar(flap,[s*.03,-.05,-.045],[s*.036,-.37,-.034],.01,edge);
     flap.rotation.z=s*.17;
     batch(flap);batch(flap,true);motion.push(t=>{flap.rotation.x=.09+.06*sin(2*t+s)})
    }
   }
  }else{
   const length=[.29,.32,.153,.092,.097,.13,.24,.198][cut],r=[.393,.37,.352,.458,.527,.493,.428,.427][cut];
   const skirt=group(body);
   tailor.skirt(skirt,satin,edge,.539,length,r,10,{2:'column',3:'mermaid',7:'bubble'}[cut]);
   // The same folds as the skirt below and wide enough to lie over it, or it shows through.
   if(cut>3&&cut<7)tailor.skirt(skirt,snow,cloth,.553,length+.124,r+.012,10);
   if(cut===2||cut===7)for(const s of sides)
    ball(skirt,.19*s,.45,.242,.155,.067,.048,gem,12).rotation.z=.32*s;
   for(let i=0;i<8;i++){
    const a=i*PI/4;
    star(skirt,(r+.008)*sin(a),length+.055,(r*.9+.008)*cos(a),.038,i%2?light:edge)
   }
   batch(skirt);batch(skirt,true);motion.push(t=>{skirt.rotation.y=.043*sin(t*1.98);skirt.scale.z=1+.014*cos(t*2.2)})
  }
  return
 }
 if(slot===43){
  const crown=group(head);
  ring(crown,0,.304,0,.406,.02,edge,true);
  if(cut===0)ball(crown,0,.331,-.042,.489,.221,.423,cloth,18);
  if(cut===1)box(crown,0,.199,.385,.526,.097,.075,cloth,.032);
  for(const s of sides){
   if(cut===0||cut===7){
    const ear=group(crown,s*.267,.298,-.011);ear.rotation.z=-s*.42;
    sew(ear,cloth,[[0,.142,.102],[.14,.105,.084],[.323,.003,.005]]);
    ball(ear,0,.121,.08,.062,.13,.022,gem,10)
   }else if(cut===6){
    const horn=group(crown,s*.31,.322,.018);horn.rotation.z=-s*.46;
    sew(horn,edge,[[0,.118],[.161,.076,.066,-.064],[.372,.005,.005,-.224]]);
    ring(horn,0,.09,-.035,.088,.019,cloth,true)
   }else if(cut===1){
    box(crown,s*.104,.201,.427,.17,.028,.016,light)
   }else{
    for(let j=0;j<3;j++){
     const spike=ball(crown,s*(.08+.089*j),.396-.019*j,.237-.049*j,.041,.132-.014*j,.032,j===1?light:edge,10);
     spike.rotation.z=-s*(.261+j*.253)
    }
    if(cut===2||cut===3)for(let i=0;i<4;i++)
     ball(crown,s*.442,.255-.043*i,.16,.022,.024,.024,i===3?light:edge,8)
   }
  }
  star(crown,0,.365,.32,.086,light);
  batch(crown);batch(crown,true);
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
  for(let j=0;j<9;j++)star(fan,.789*cos(j*.698),.437+.789*sin(j*.698),.026,.068,light)
 }else if(cut===0){
  box(fan,0,.15,0,boy?.873:.52,.394,.228,cloth,.07);
  for(const s of sides)ball(fan,s*.41,.04,0,.083,.083,.09,edge,10)
 }else for(const s of sides){
  for(let i=0;i<(cut===1?2:4);i++){
   const fin=group(fan,.12*s,.093,-.049*i),h=cut===2?.79:.92-i*.103;
   fin.rotation.z=-s*((cut===2?1.89:.59)+i*.39);
   sew(fin,i%2?light:cloth,[[0,.03],[h*.41,.116,.054],[h*.72,cut===4?.074:.128,.061],[h,.002,.003,-.079]]);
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
