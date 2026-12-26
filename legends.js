import {atelier} from './atelier.js?v=df760cc5ab3e';

const {sin,cos,PI}=Math;
const sides=[-1,1],ivory=0xfffaed,ink=0x292048;

// Phoenix, lotus, patisserie and storm. Parts are intentionally independent
// so a crown, coat, hem and pair of wings can belong to four different sets.
export function legends(index,slot,body,head,limbs,kit,motion){
 const {group,ball,bar,box,cyl,ring,star,jewel,batch,tailor,silk,compact,sculpt,glow,bothSides}=kit;
 const cut=(index-50)>>1,boy=index%2;
 const [cloth,edge,gem]=atelier[index].colors;
 const fire=cut===0,lotus=cut===1,pink=cut===2,thunder=cut===3;
 const trim=thunder?glow(edge):edge;
 const brocade=()=>{
  const mat=silk(0xffffff,'legends',cut);
  return typeof mat==='number'?cloth:mat
 };
 const dot=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,9);
 function leaf(p,x,y,z,a,h,r,c){
  const node=group(p,x,y,z);node.rotation.z=a;
  if(compact)ball(node,0,h*.5,0,r,h*.5,r*.39,c,9);
  else sculpt(node,'plume',c).scale.set(r,h,r);
  bar(node,[0,0,0],[0,h*.67,.31*r],.007,trim);
  return node
 }
 function emblem(p,x,y,z,r){
  const g=group(p,x,y,z);g.scale.setScalar(r);
  if(fire||lotus){
   for(let j=-2;j<=2;j++)leaf(g,0,-.2,.02*j,.54*j,1.49-.18*Math.abs(j),.302,j%2?edge:fire?gem:ivory)
  }else if(pink){
   for(const s of sides){
    ball(g,s*.67,.08,0,.68,.54,.39,edge,12).rotation.z=s*.31;
    ball(g,s*.74,.099,.101,.473,.387,.354,gem,12).rotation.z=s*.31;
    box(g,s*.51,-.63,0,.452,1.31,.146,edge,.055).rotation.z=s*.54
   }
  }else{
   for(const d of [0,1])ring(g,0,0,-d*.02,.84+d*.39,.082,d?edge:gem,false,4).rotation.z=PI/4;
   star(g,0,0,.34,1.46,edge)
  }
  jewel(g,0,0,.36,.493,[5,4,2,1][cut],null,false)
 }
 if(slot===21){
  tailor.jacket(body,brocade(),null,true);
  for(const s of sides){
   const arm=limbs[s>0?3:1];
   const cuff=lotus?-.192:pink&&!boy?-.075:-.146;
   const width=lotus?.166:pink?.142:.112;
   tailor.sew(arm,cloth,[[cuff,width],[cuff+.039,width-.017],[-.016,pink?.164:.129],[.058,.119],[.099,.018]],6);
   tailor.sew(arm,trim,[[cuff-.014,width+.004],[cuff+.016,width+.005]]);
   if(fire||thunder){
    for(let j=0;j<3;j++){
     const x=s*(.051+j*.033);
     if(thunder)box(arm,x,.058-j*.047,0,.179,.052,.266,j===1?trim:ink,.012).rotation.z=-s*.38;
     else leaf(arm,x,-.078+j*.019,.088,-s*(.542+j*.28),.173,.048,j===1?gem:edge)
    }
   }else if(pink){
    for(let j=0;j<8;j++)dot(arm,width*sin(j*PI/4),cuff,width*cos(j*PI/4),.028,ivory)
   }
   const collar=group(body,.117*s,.815,.206);collar.rotation.z=s*(lotus?.84:.573);
   ball(collar,0,0,0,.154,.062,.047,thunder?ink:ivory,12);
   bar(body,[s*.21,.857,.192],[lotus?-s*.074:0,lotus?.636:.711,.285],.014,trim);
   for(let j=0;j<4;j++)dot(body,s*(.056+j*.049),.601+.009*j*j,.274-.009*j*j,.014,j%2?edge:gem)
  }
  if(thunder)for(const arm of [limbs[1],limbs[3]])batch(arm,true);
  ring(body,0,.535,0,.283,.024,boy||thunder?ink:cloth,true);
  ring(body,0,.55,0,.285,.013,trim,true);
  emblem(body,0,.727,.297,pink?.095:.063);
  if(lotus)emblem(body,-.123,.543,.285,.063)
 }else if(slot===23){
  const length=[.428,.489,.331,.356][cut];
  if(!boy){
   const width=[.493,.362,.507,.431][cut];
   const y=.545-length;
   tailor.skirt(body,brocade(),edge,.545,y,width,pink?12:10,lotus?'column':pink&&'bubble');
   if(pink||thunder)tailor.skirt(body,pink?ivory:ink,edge,.553,y+length*.63,width-.102,10);
   for(let j=0;j<16;j++){
    const a=j*PI/8,p=group(body,(width+.009)*sin(a),y+.038,(width*.9+.011)*cos(a));
    p.rotation.y=a;
    if(pink)ball(p,0,.008,0,.101,.036,.026,ivory,10);
    if(thunder)box(p,0,.033,0,.029,.091,.019,edge).rotation.z=.383;
    else dot(p,0,-.014,.024,.017,j%2?gem:edge)
   }
  }else for(const s of sides){
   const leg=limbs[s>0?2:0];
   tailor.sew(leg,lotus||thunder?ink:cloth,lotus?[[-.292,.13],[-.28,.172],[-.17,.176],[-.07,.157],[.04,.133]]:[[-.284,.104],[-.197,.124],[-.086,.136],[.04,.133]]);
   cyl(leg,0,-.236,0,.129,.033,trim);
   bar(leg,[s*.092,-.223,.086],[s*.105,-.041,.105],.013,trim)
  }
  if(boy||lotus||fire)for(const s of sides){
   if(boy){
    const tail=group(body,s*.142,.532,-.27);tail.rotation.set(.07,0,s*.17);
    tailor.tail(tail,brocade(),length,.142);
    dot(tail,0,-length,0,.022,edge);
    continue
   }
   const flap=group(body,s*.201,.536,-.19);flap.rotation.z=s*(lotus?.692:.831);
   tailor.sew(flap,brocade(),[[-length,.006,.005],[-length*.899,.108,.054],[-length*.522,.153,.116],[-.078,.144,.141],[0,.101,.123]],5);
   dot(flap,0,-length,0,.022,edge)
  }
 }else if(slot===43){
  const hat=group(head,0,.342,0);
  if(lotus&&boy){
   tailor.sew(hat,brocade(),[[.026,.052],[.014,.591],[.051,.59],[.224,.307],[.312,.012]],12);
   ring(hat,0,.036,0,.589,.02,edge,true,36);emblem(hat,0,.169,.427,.082)
  }else if(pink&&!boy){
   for(const s of sides){
    const ear=group(hat,s*.172,.038,0);ear.rotation.z=-s*.279;
    ball(ear,0,.139,0,.086,.216,.061,ivory);ball(ear,0,.135,.026,.058,.179,.047,gem);
    emblem(hat,s*.252,.064,.247,.099)
   }
   ring(hat,0,.028,0,.346,.037,cloth,true)
  }else if(thunder){
   for(const s of sides){
    const speaker=group(hat,s*.437,-.231,.065);speaker.rotation.y=s*1.148;
    ball(speaker,0,0,0,.147,.149,.081,ink);
    ring(speaker,0,0,.058,.111,.016,trim);
    emblem(speaker,0,0,.081,.058);
    for(let i=0;i<2;i++)leaf(speaker,s*.037,.082,0,-s*(.234+i*.39),.356-i*.08,.057,i?edge:gem)
   }
   if(boy)box(hat,0,-.137,.362,.528,.071,.055,ink,.026);
   batch(hat,true)
  }else{
   ring(hat,0,.004,0,.384,.027,edge,true);
   for(let i=-3;i<=3;i++){
    const a=i*.381,g=group(hat,.39*sin(a),.004,.39*cos(a));g.rotation.y=a;
    leaf(g,0,-.012,.005,-i*.204,(boy?.251:.193)-Math.abs(i)*.019,.082,i%2?edge:cloth);
    dot(g,0,.068,.024,.027,gem)
   }
   for(const s of sides){
    if(lotus)emblem(hat,s*.301,.025,.254,.095);
    if(fire)leaf(hat,s*.263,.025,.131,-s*.759,.335,.064,gem);
    for(let j=0;j<6;j++)dot(hat,s*(.34+.015*j),-.041*j,.217,.015,j%2?gem:edge);
    star(hat,s*.427,-.239,.217,.043,ivory)
   }
   emblem(hat,0,.015,.408,.079)
  }
 }else if(slot===28){
  for(const s of sides){
   const wing=group(body,s*.128,.748,-.337);
   if(fire){
    for(let j=0;j<9;j++){
     const h=.921-j*.052;
     const feather=leaf(wing,0,0,j*.017,-s*(.588+.211*j),h,.098,[cloth,gem,edge][j%3]);
     ball(feather,0,h*.749,.034,.031,.074,.015,j%2?cloth:edge,9)
    }
   }else if(lotus&&boy){
    const sword=group(wing,s*.082,.019,.093);sword.rotation.z=-s*.88;
    box(sword,0,.059,0,.089,1.294,.067,cloth,.018);
    box(sword,0,.068,.036,.024,1.285,.016,gem);
    box(sword,0,.613,0,.351,.067,.091,edge,.018);
    cyl(sword,0,.742,0,.038,.24,ink);emblem(sword,0,.857,.031,.061)
   }else if(lotus){
    for(let j=0;j<8;j++){
     const rib=group(wing);rib.rotation.z=-s*(.712+j*.197);
     leaf(rib,0,.011,.013*j,0,.814,.107,j%2?cloth:gem);
     dot(rib,0,.784,.013*j,.026,edge)
    }
   }else if(pink){
    const bow=group(wing,s*.383,.134,0);bow.rotation.z=-s*.693;
    ball(bow,0,0,0,.241,.367,.136,edge);ball(bow,0,0,.018,.213,.326,.129,gem);
    for(let j=0;j<5;j++)dot(bow,.171*sin(j*1.32),.258*cos(j*1.32),.099,.024,ivory);
    const drape=group(wing,s*.176,0,0);drape.rotation.z=s*.74;
    if(!compact)sculpt(drape,'sash',brocade()).scale.set(1.363,.884,1);
    else ball(drape,0,-.341,0,.148,.384,.08,cloth);
    emblem(wing,s*.546,.186,.139,.12)
   }else{
    for(let j=0;j<(boy?4:3);j++){
     const blade=group(wing,0,0,.031*j);blade.rotation.z=-s*(.733+j*(boy?.433:.56));
     const h=.844-j*.071;
     box(blade,0,h*.51,0,.137,h,.054,ink,.026);
     box(blade,0,h*.501,.03,.077,h*.935,.031,j%2?gem:trim,.015);
     box(blade,0,h*.483,.045,.024,h*.718,.014,cloth);
     star(blade,0,h,.052,.086,edge)
    }
   }
   bothSides(wing);batch(wing);batch(wing,true);
   motion.push(t=>{
    wing.rotation.y=s*(.147+.187*sin(2*t+cut));
    wing.rotation.z=s*(lotus&&boy?.028:.078)*sin(t*2.55)
   });
   if(!compact){
    const spark=star(body,0,0,0,.061,gem);
    motion.push(t=>{
     const a=t*(thunder?3.9:2.08)+s;
     spark.position.set(s*(.692+.103*sin(a)),.801+.38*cos(a),.041);
     spark.scale.setScalar(.613+.381*sin(a*3))
    })
   }
  }
 }
}
