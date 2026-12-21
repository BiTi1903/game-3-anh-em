import {atelier} from './atelier.js?v=06f03bfb0351';

const sides=[-1,1],{sin,cos}=Math;
// Each garment is independent. The back piece has its own joint so it also
// follows mixed outfits in the lobby, camera and activity scenes.
export function festival(index,slot,body,head,limbs,kit,motion){
 const {group,ball,bar,box,ring,tailor,batch,star,silk,glow}=kit;
 const {sew}=tailor,rawCut=(index-58)>>1,cut=rawCut<8?rawCut:[6,5,4][(rawCut-8)%3],boy=index%2;
 const [cloth,edge,gem]=atelier[index].colors;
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
