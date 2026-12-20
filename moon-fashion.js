import {atelier} from './atelier.js?v=87545f0df998';

const sides=[-1,1],snow=0xf9f6ff;
const {sin,cos,PI}=Math;

// Moonlight ball gown and guard uniform. Each slot works independently,
// including the little trains that travel with the wing sockets.
export function moonFashion(index,slot,body,head,limbs,kit,motion){
 const {group,sculpt,ball,bar,ring,tailor,batch,star,silk,jewel,compact}=kit;
 const boy=index%2,[cloth,gold,ice]=atelier[index].colors;
 const fabric=()=>{
  const material=silk(0xffffff,'wisteria');
  return typeof material==='number'?cloth:material
 };
 const bead=(p,x,y,z,r,c=snow)=>ball(p,x,y,z,r,r,r,c,9);
 function petal(p,x,y,z,h,w,angle,c){
  const stem=group(p,x,y,z);
  stem.rotation.z=angle;
  if(!compact)sculpt(stem,'plume',c).scale.set(w,h,w);
  else tailor.sew(stem,c,[[0,.006,.004],[h*.34,w*.78,w*.21],[h*.61,w,w*.28],[h*.82,w*.62,w*.19],[h,.001,.001]]);
  bar(stem,[0,.05*h,.003],[0,h*.57,w*.28],.008,gold);
  return stem
 }
 if(slot===21){
  tailor.jacket(body,fabric(),null,true);
  for(const s of sides){
   const arm=limbs[s>0?3:1];
   tailor.sew(arm,cloth,[[-.145,.103],[-.058,.127],[-.008,.137],[.06,.114],[.093,.017]],6);
   tailor.sew(arm,gold,[[-.158,.105],[-.132,.112]]);
   for(let j=0;j<3;j++){
    const x=s*(.025+j*.032);
    petal(arm,x,-.048,.096-j*.011,.13,.037,-s*(.24+j*.47),j%2?gold:snow)
   }
   ball(body,s*.109,.817,.227,.15,.069,.043,snow,14).rotation.z=s*.61;
   bar(body,[s*.214,.871,.188],[0,.674,.289],.015,gold);
   for(let i=1;i<=8;i++){
    const t=i/9;
    bead(body,s*.268*sin(t),.59+.13*(1-t)**2,.28*cos(t),.013,i%2?snow:gold)
   }
   if(boy)bar(body,[s*.048,.68,.267],[s*.094,.522,.265],.014,cloth)
  }
  ring(body,0,.54,0,.283,.027,gold,true);
  jewel(body,0,.696,.301,.069,1,null,false);
  star(body,0,.551,.314,.068,ice)
 }else if(slot===23){
  if(boy){
   for(const s of sides){
    const leg=limbs[s>0?2:0];
    tailor.sew(leg,0x212c63,[[-.294,.103],[-.193,.122],[-.095,.138],[.03,.142]]);
    bar(leg,[s*.089,-.25,.088],[s*.105,-.024,.095],.015,gold);
    const panel=group(body,s*.217,.535,-.158);
    panel.rotation.z=s*.405;
    tailor.sew(panel,fabric(),[[-.478,.01,.008],[-.424,.114,.065],[-.304,.154,.092],[-.113,.13,.136],[.012,.094,.117]],4);
    bead(panel,0,-.474,.003,.028,gold)
   }
  }else{
   // Continue the pleats through the gold piping, down to an ivory lining.
   const edge=[.11,.536,.494,-.036,.024];
   tailor.sew(body,fabric(),[edge,[.184,.511,.471,-.034,.022],[.274,.482,.429,-.026,.019],
    [.372,.43,.388,-.009,.012],[.451,.384,.349,0,.009],[.544,.268,.26,0,.002]],14);
   tailor.sew(body,gold,[[.09,.538,.496,-.036,.025],edge],14);
   tailor.sew(body,snow,[[.111,.455,.414,-.036,.021],[.055,.531,.49,-.036,.027],[.09,.538,.496,-.036,.025]],14);
   for(let i=0;i<14;i++){
    const t=i*PI/7,loop=group(body,.337*sin(t),.49,.322*cos(t));loop.rotation.y=t;
    petal(loop,0,.017,-.016,.167,.068,PI,i%2?snow:cloth).rotation.x=-.72;
    bead(loop,0,-.105,.101,.019,i%2?gold:ice)
   }
  }
 }else if(slot===43){
  const crown=group(head,0,.319,0);
  ring(crown,0,0,0,.385,.018,gold,true,36);
  for(let i=-5;i<=5;i++){
   const a=i*.29,x=.389*sin(a),z=.389*cos(a);
   const arc=group(crown,x,.002,z);arc.rotation.y=a;
   const h=boy?.235-.025*Math.abs(i):.135+.07*cos(a*4);
   petal(arc,0,0,0,h,.051,-i*.158,i%2?gold:cloth);
   bead(arc,0,0,.018,.027,i%2?ice:snow);
   if(i%2===0)star(arc,.018*i,h,.026,.039,ice)
  }
  jewel(crown,0,.035,.418,.064,1,null,false);
  for(const s of sides){
   for(let i=0;i<8;i++)bead(crown,s*(.335+.011*i),-.025*i,.208+.006*i,.012,i%2?gold:snow);
   ball(crown,s*.419,-.232,.244,.03,.061,.032,ice,12)
  }
 }else if(slot===28){
  for(const s of sides){
   const wing=group(body,s*.166,.749,-.36);
   const veil=group(wing,s*.178,.051,0);veil.rotation.z=s*(boy?.52:.78);
   tailor.sew(veil,fabric(),[[-.826,.006,.005],[-.74,.131,.048,-.088,.011],[-.568,.156,.076,-.165,.015],
    [-.341,.14,.074,-.04,.011],[-.14,.092,.052,.051],[.04,.013,.009]],6);
   if(!compact){
    const ribbon=sculpt(veil,'sash',boy?gold:snow,s*.105,-.017,.004);
    ribbon.rotation.z=s*.137;ribbon.scale.set(.586,.921,.594)
   }
   bead(veil,0,-.816,0,.032,gold);
   for(let j=0;j<6;j++){
    const h=boy?.82-j*.064:.81-j*.037;
    const feather=petal(wing,0,0,.025*j,h,.105,-s*(.65+.272*j),[cloth,snow,ice][j%3]);
    bead(feather,0,.71*h,.028,.026,gold);
    star(feather,0,.71*h,.056,.042,snow)
   }
   batch(wing);batch(wing,true);
   motion.push(t=>{
    wing.rotation.y=s*(.155+.16*sin(t*1.78));
    wing.rotation.z=s*.052*cos(t*2.1);
    veil.rotation.x=.091*sin(2*t+s)
   });
   if(!compact){
    const glint=star(body,0,0,0,.05,ice);
    motion.push(t=>{
     glint.position.set(s*(.73+.11*cos(t*2.4)),.839+.562*sin(t*1.38+s),.082);
     glint.scale.setScalar(.61+.39*cos(t*5+s))
    })
   }
  }
 }
}
