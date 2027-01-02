import {legends} from './legends.js?v=8acb9f0976c7';
import {moonFashion} from './moon-fashion.js?v=8acb9f0976c7';
import {atelier} from './atelier.js?v=8acb9f0976c7';

const {PI,sin,cos}=Math;
const sides=[-1,1],pearl=0xfff8e7;
// Art, colour, movement and geometry follow the equipped piece when mixing sets.
export function gala(index,slot,body,head,limbs,kit,motion){
 if(index>=50)return legends(index,slot,body,head,limbs,kit,motion);
 if(index>=48)return moonFashion(index,slot,body,head,limbs,kit,motion);
 const {group,ball,ring,bar,cyl,tailor,batch,star,silk,compact,bothSides}=kit;
 const boy=index%2,cut=(index-40)>>1;
 const [cloth,edge,gem]=atelier[index].colors;
 const embroidered=()=>{const mat=silk(0xffffff,'gala',cut);return typeof mat==='number'?cloth:mat};
 const weave=()=>kit.silk(cloth,'island-silk',[0,1,3,2][cut]);
 const dot=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,9);
 function brooch(p,x,y,z,r){
  const pin=group(p,x,y,z);
  if(cut===0){
   ring(pin,0,0,0,r*.72,r*.12,edge,false,14);
   star(pin,0,0,.008,r,edge)
  }else if(cut===1){
   for(let j=0;j<7;j++){
    const a=j*PI*2/7;
    ball(pin,.57*r*sin(a),r*.57*cos(a),j*.002,.4*r,.58*r,.28*r,j%2?gem:cloth,9).rotation.z=.45-a
   }
  }else for(const s of sides){
   for(let j=0;j<2;j++)ball(pin,s*r*.58,(j?-.35:.38)*r,0,r*.37,r*(j?.61:.83),r*.25,j?gem:edge,9).rotation.z=s*(j?.9:-.84)
  }
  dot(pin,0,0,.022,.37*r,cut===1?edge:gem);
  dot(pin,-r*.083,r*.13,.022+r*.33,r*.104,pearl)
 }
 // Tapered, overlapping feather / wing panels with an inset and a beaded tip.
 function plume(p,x,y,z,a,h,w,c){
  const v=group(p,x,y,z);v.rotation.z=a;
  ball(v,0,h*.48,0,w,h*.52,w*.28,edge,12);
  ball(v,0,h*.48,w*.066,w*.89,h*.481,w*.27,c,12);
  ball(v,0,h*.68,w*.247,w*.47,h*.174,w*.16,gem,10);
  dot(v,0,h*.69,w*.41,.018,pearl);
  return v
 }
 if(slot===21){
  tailor.jacket(body,embroidered(),null,true);
  const collar=boy?.155:.126;
  for(const s of sides){
   const arm=limbs[s>0?3:1],wide=[.119,.155,.114,.145][cut];
   const sleeve=boy?-.217:[-.18,-.093,-.125,-.179][cut];
   tailor.sew(arm,weave(),[[sleeve,wide],[sleeve+.04,wide-.008],[-.011,.133],[.057,.125],[.093,.054]]);
   tailor.sew(arm,edge,[[sleeve-.01,wide+.004],[sleeve+.019,wide+.005]]);
   if(cut===1&&!boy){
    for(let i=0;i<6;i++)ball(arm,s*.09*sin(i*PI/3),-.012,.09*cos(i*PI/3),.084,.105,.087,i%2?gem:cloth,10)
   }else if(cut===2||boy){
    for(let j=0;j<3;j++)ball(arm,s*(.064+j*.032),.04-j*.038,0,.093,.051,.14,j===1?gem:edge,10).rotation.z=-s*.38
   }else brooch(arm,s*.078,sleeve+.045,.105,.044);
   ball(body,s*.106,.825,.225,collar,.065,.043,boy?cloth:pearl,12).rotation.z=s*.51;
   bar(body,[s*.209,.864,.205],[0,.685,.287],.014,edge);
   for(let j=0;j<4;j++)dot(body,s*(.045+j*.046),.62+.009*j*j,.273-j*j*.009,.014,edge);
   if(boy)bar(body,[s*.094,.717,.255],[s*.081,.548,.272],.011,edge)
  }
  ring(body,0,.536,0,.292,.029,cloth,true);
  ring(body,0,.561,0,.292,.012,edge,true);
  brooch(body,0,.711,.291,.081);
  brooch(body,boy?0:-.12,.54,.303,.056)
 }else if(slot===23){
  if(!boy){
   const r=[.487,.506,.414,.477][cut],y=[.081,.119,.204,.148][cut];
   const fabric=embroidered();
   tailor.skirt(body,fabric,edge,.543,y,r,12);
   // The same folds as the skirt below and wide enough to lie over it, or it shows through.
   if(cut===1||cut===3)tailor.skirt(body,cut===1?gem:pearl,edge,.555,y+.204,r+.006,12);
   for(let i=0;i<12;i++){
    const a=i*PI/6,p=group(body,(r+.004)*sin(a),y+.049,(r*.9+.005)*cos(a));
    p.rotation.y=a;
    if(cut===2)plume(p,0,.075,.016,-.23,.162,.058,cloth);
    else if(i%2===0)brooch(p,0,.006,.015,.041);
    else dot(p,0,-.022,.006,.017,pearl)
   }
  }else for(const s of sides){
   const leg=limbs[s>0?2:0];
   const w=cut===2?.166:.129;
   tailor.sew(leg,weave(),[[-.306,.092],[-.263,.115],[-.152,w],[.021,.14]]);
   cyl(leg,0,-.236,0,.124,.037,edge);
   bar(leg,[s*.088,-.231,.088],[s*.117,-.026,.096],.014,edge);
   const flap=group(body,s*.142,.528,-.27);flap.rotation.set(.07,0,s*(cut===3?.24:.17));
   const h=[.403,.491,.307,.435][cut],fabric=embroidered();
   tailor.tail(flap,fabric,h,.142);
   dot(flap,0,-h,0,.024,edge)
  }
 }else if(slot===43){
  const crown=group(head,0,.338,0);
  if(boy&&cut<2){
   crown.rotation.z=.109;
   cyl(crown,0,.024,0,.446,.041,edge);
   tailor.sew(crown,weave(),[[.025,.385],[.177,.327],[.221,.233],[.234,.01]]);
   ring(crown,0,.063,0,.377,.023,gem,true);
   for(let j=0;j<3;j++)plume(crown,-.28,.027,.216,.61+j*.31,.337-.061*j,.067,cloth);
   brooch(crown,-.163,.084,.36,.082)
  }else{
   ring(crown,0,.003,0,.38,.024,edge,true);
   for(let j=-3;j<=3;j++){
    const a=j*.37,arc=group(crown,.38*sin(a),0,.38*cos(a));arc.rotation.y=a;
    if(!cut||cut===2)plume(arc,0,-.023,.002,-j*.149,(boy?.296:.211)-.038*Math.abs(j),.066,cloth);
    if(cut===1||cut===3)brooch(arc,0,.033,.023,j%2?.058:.088);
    if(!j||Math.abs(j)===3){
     for(let n=0;n<(j?4:2);n++)dot(arc,0,-n*.039,.029+n*.016,.017,pearl);
     dot(arc,0,j?-.158:-.083,j?.094:.067,.03,gem)
    }
   }
   if(cut===3)for(const s of sides)plume(crown,s*.29,.054,.14,-s*.65,.245,.071,cloth);
   if(cut===1)for(const s of sides)for(let j=0;j<3;j++){
     // A veil of overlapping panels follows the back of the head to the shoulders.
     const a=PI-s*(.5+j*.46),panel=group(crown,.42*sin(a),.012,.41*cos(a));
     panel.rotation.set(-.24,a,0,'YXZ');
     tailor.tail(panel,j===1?0xffe9ee:pearl,.6-j*.05,.12);
     dot(panel,0,-.6+j*.05,.02,.02,gem)
    }
   if(cut===0)star(crown,0,.245,.408,.079,0xffef9a)
  }
 }else if(slot===28){
  for(const s of sides){
   const wing=group(body,s*.178,.756,-.365);
   if(cut===0){
    // Behind the hair, or the head would cut the hoops open.
    const hoop=group(wing,s*.285,.223,-.15);
    ring(hoop,0,0,0,.404,.018,edge);
    ring(hoop,0,0,0,.358,.009,gem).scale.y=.64;
    for(let j=0;j<7;j++){
     const a=(j-3)*.49;
     star(hoop,s*.404*cos(a),.404*sin(a),.02,.044+(j%2)*.025,j%2?gem:pearl)
    }
    for(let j=0;j<3;j++)plume(wing,0,.002,.02,-s*(.99+j*.45),.598-.054*j,.084,cloth)
   }else if(cut===1){
    const drape=group(wing,s*.18,.115,0);drape.rotation.z=s*(boy?.345:.55);
    tailor.sew(drape,weave(),[[-.696,.036,.051],[-.603,.219,.116],[-.363,.231,.096],[0,.154,.139],[.064,.016,.013]],6);
    for(let j=0;j<3;j++)brooch(wing,s*(.304+j*.073),-.081-j*.168,.113,.078-j*.01);
    for(let j=0;j<3;j++)plume(wing,s*.172,.137,0,-s*(1.089+j*.337),.478-j*.057,.078,boy?cloth:gem)
   }else if(cut===2){
    for(let j=0;j<7;j++)plume(wing,0,.004,-.012*j,-s*(.55+.272*j),.872-.057*j,.108,j%2?cloth:gem)
   }else{
    for(let j=0;j<4;j++){
     const upper=j<2;
     const lobe=plume(wing,0,0,-.015*j,-s*[.724,1.058,1.92,2.39][j],[.87,.76,.68,.593][j],upper?.183:.16,j%2?cloth:gem);
     for(let n=-1;n<=1;n++)dot(lobe,n*.067,upper?.618:.393,.053,.018,pearl);
     if(j%2===0)star(lobe,0,upper?.417:.256,.084,.062,pearl)
    }
   }
   bothSides(wing);batch(wing);batch(wing,true);
   motion.push(t=>{
    wing.rotation.y=s*(.211+.165*sin(t*(cut===3?3.8:1.73)));
    wing.rotation.z=s*.066*cos(t*1.87)
   });
   if(!compact){
    const firefly=star(body,0,0,0,.052,gem);firefly.userData.twinkle=false;
    motion.push(t=>{firefly.position.set(s*(.681+.16*cos(t*2)),.914+.483*sin(t*1.8+s),.118*cos(t));firefly.scale.setScalar(.657+.365*sin(t*4))})
   }
  }
 }
}
