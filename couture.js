import {voyage} from './voyage.js?v=bbb9f09dd6e0';
import {atelier} from './atelier.js?v=bbb9f09dd6e0';

// Each piece can be worn independently, including with older collections.
const sides=[-1,1],pearl=0xfffaed;
const {sin,cos,PI}=Math;
function style(id){
 const [cloth,edge,gem]=atelier[id].colors;
 return {cut:(id-12)>>1,boy:id%2,cloth,edge,gem}
}
export function* couture(look,body,head,limbs,kit,motion){
 const {group,ball,cyl,bar,ring,box,tailor,batch,compact,silk,bothSides}=kit,{sew}=tailor;
 const coat=look[21]-41,skirt=look[23]-40,hat=look[43]-25,back=look[28]-23;
 if(Math.max(coat,skirt,hat,back)>=28)yield* voyage(look,body,head,limbs,kit,motion);
 function stone(p,x,y,z,size,edge,gem){
  const a=group(p,x,y,z);a.rotation.z=PI/4;
  box(a,0,0,0,size,size,.022,edge);
  box(a,0,0,.016,size*.68,size*.68,.017,gem)
 }
 function flower(p,x,y,z,r,c,center){
  for(let i=0;i<5;i++){
   const t=2*PI*i/5;
   ball(p,x+r*.59*sin(t),y+r*.59*cos(t),z,r*.39,r*.61,r*.29,c,8).rotation.z=-t
  }
  ball(p,x,y,z+r*.28,r*.4,r*.4,r*.26,center,8)
 }
 if(coat>=12&&coat<28){
  const {cut,boy,cloth,edge,gem}=style(coat),fabric=cloth,trim=edge;
  tailor.jacket(body,silk(fabric),null,true);
  sew(body,trim,[[.497,.294,.281],[.525,.297,.288],[.56,.289,.283]]);
  const robe=cut===0||cut===4,armor=boy&&[1,2,3,4].includes(cut);
  for(const s of sides){
   const sleeve=group(limbs[s===1?3:1],s*.029,-.083,.028);
   sleeve.rotation.set(-.27,0,s*.28);
   const w=robe?.165:armor?.135:.108;
   const cuff=robe?-.191:armor?-.085:-.126;
   sew(sleeve,fabric,[[cuff,w],[0,armor?.15:.124],[.08,.129],[.133,.06],[.14,.002]]);
   sew(sleeve,trim,[[cuff-.012,.073],[cuff-.01,w+.009],[cuff+.031,w+.005]]);
   if(armor||cut===5)for(let j=0;j<3;j++)
    ball(sleeve,s*(.082+.042*j),.081-.046*j,.035,.069,.13,.108,j===1?gem:trim,10).rotation.z=-s*.79;
   if(robe){
    bar(body,[s*.177,.88,.202],[-s*.099,.546,.292],.024,s>0?trim:gem);
    flower(sleeve,s*.05,-.073,.133,.048,gem,trim)
   }else if(cut===6){
    box(body,s*.123,.704,.267,.174,.069,.034,trim).rotation.z=s*.4;
    box(sleeve,0,.015,.13,.164,.044,.031,gem)
   }else{
    const fold=kit.carve(body,'lapel',trim,s*.116,.786,.248);
    fold.scale.set(s*1.25,boy?1.21:1,1.1);fold.rotation.z=.33*s;
    bar(body,[s*.202,.867,.194],[0,boy?.585:.678,.313],.014,gem);
    if(!boy)ball(body,s*.087,.759,.274,.083,.093,.037,trim,12).rotation.z=s*.53;
    else for(let i=0;i<3;i++)ball(body,s*.098,.58+i*.063,.266,.017,.017,.014,trim,8)
   }
  }
  if(cut===0||cut===4)flower(body,.088,.547,.312,.079,gem,pearl);
  else if(cut===7)for(const s of sides)ball(body,s*.077,.772,.303,.084,.065,.033,gem,10).rotation.z=s*.33;
  else stone(body,0,.695,.317,.102,trim,gem)
 }
 yield;
 if(skirt>=12&&skirt<28){
  const {cut,boy,cloth,edge,gem}=style(skirt),fabric=cloth;
  sew(body,fabric,[[.358,.228,.195],[.431,.271,.25],[.52,.282,.271]]);
  if(boy)for(const s of sides){
   const leg=limbs[s===1?2:0],w=[.175,.123,.117,.126,.141,.101,.149,.11][cut];
   // The bamboo swordsman wears wide pleated trousers.
   if(cut===0)sew(leg,silk(fabric),[[-.316,.12],[-.303,.178],[-.18,.176],[-.07,.155],[.018,.13]],5);
   else sew(leg,silk(fabric),[[-.319,.093],[-.303,w],[-.165,w+.009],[-.07,.142],[.018,.13]]);
   sew(leg,edge,[[-.301,w+.005],[-.265,w+.008]]);
   bar(leg,[s*w,-.26,.02],[s*.136,-.056,.034],.012,edge);
   if(cut%2===0)stone(leg,0,-.157,w+.013,.063,edge,gem)
  }else{
   const y=[.112,.098,.218,.228,.193,.273,.303,.109][cut],r=[.352,.442,.46,.452,.485,.424,.407,.536][cut];
   const folds=[8,6,10,8,10,12,8,12][cut];
   tailor.skirt(body,silk(fabric),edge,.534,y,r,folds,['column','mermaid'][cut]);
   if(cut===5||cut===7||cut===3){
    tailor.skirt(body,cut===7?gem:fabric,edge,.55,y+.084,r+.012,folds);
    if(cut===7)tailor.skirt(body,fabric,edge,.564,y+.169,r+.018,folds)
   }
   for(let i=0;i<folds;i++){
    const a=i*PI*2/folds,p=group(body,(r+.018)*sin(a),y+.052,(r*.9+.018)*cos(a));
    p.rotation.y=a;
    if(cut===1||cut===2||cut===4){
     const petal=group(p,0,.091,-.044);petal.rotation.x=-.39;
     ball(petal,0,0,0,.104,.165,.033,edge,10);
     ball(petal,0,0,.015,.087,.147,.029,i%2?gem:fabric,10)
    }else if(cut===0&&i%2===0)flower(p,0,.014,0,.049,gem,pearl);
    else stone(p,0,0,0,.049,edge,gem)
   }
  }
 }
 yield;
 if(hat>=12&&hat<28){
  const {cut,boy,cloth,edge,gem}=style(hat);
  if(cut===7&&boy){
   const cap=group(head,-.122,.397,.018);cap.rotation.z=.17;
   cyl(cap,0,0,0,.372,.039,cloth);cyl(cap,0,.133,0,.263,.243,cloth,.225);
   cyl(cap,0,.062,0,.236,.069,edge);stone(cap,0,.067,.24,.105,gem,pearl)
  }else if(cut===6){
   ring(head,0,.033,0,.457,.042,edge,false,24).rotation.x=-.2;
   for(const s of sides)for(let i=0;i<3;i++)
    cyl(head,s*(.45+.033*i),.043,.057,.164-i*.035,.05,[cloth,edge,gem][i],undefined,16).rotation.z=PI/2
  }else if(cut===0){
   ring(head,0,.259,0,.419,.023,edge,true);
   for(const s of sides){
    if(!boy||s===1)flower(head,s*.346,.275,.296,.13,cloth,edge);
    for(let i=0;i<3;i++)ball(head,s*.418,.19-.06*i,.241,.021,.028,.023,i%2?edge:gem,8)
   }
  }else{
   ring(head,0,.318,0,.403,.022,edge,true);
   for(let j=-3;j<=3;j++){
    const a=j*.427,p=group(head,.402*sin(a),.324,.402*cos(a));
    p.rotation.y=a;p.rotation.z=-j*.12;
    const h=(cut===2?.247:cut===1&&boy?.272:.175)*(1-.15*Math.abs(j));
    if(cut===5||cut===4||cut===2)ball(p,0,h*.45,0,.073,h*.65,.036,j%2?edge:cloth,10);
    else cyl(p,0,h/2,0,.004,h,j%2?gem:edge,.084,5);
    stone(p,0,.025,.044,.06,edge,gem)
   }
  }
 }
 yield;
 if(back>=12&&back<28){
  const {cut,boy,cloth,edge,gem}=style(back);
  for(const s of sides){
   const wing=group(body,s*.153,.704,-.339);
   if(cut===6){
    const orbit=group(wing,s*.427,.162,0);
    orbit.rotation.z=-s*.65;
    ring(orbit,0,0,0,.316,.031,edge,false,24).scale.x=.64;
    for(const k of sides)stone(orbit,0,k*.302,0,.098,gem,pearl)
   }else if(cut===7){
    for(let j=0;j<6;j++){
     const panel=group(wing,s*(.262+.094*j),.086,.012*j);
     panel.rotation.z=-s*(.22+j*.077);
     const height=.95-.084*j;
     box(panel,0,0,0,.115,height,.055,boy?pearl:j%2?cloth:gem);
     box(panel,0,height*.22,.034,.069,height*.45,.025,boy?cloth:edge);
     stone(panel,0,-height*.42,.041,.064,edge,gem)
    }
   }else{
    const count=cut===2?8:cut===0?7:5;
    for(let i=0;i<count;i++){
     const t=i/(count-1),p=group(wing,0,0,-i*.016);
     p.rotation.z=-s*(.3+t*1.85);
     const h=[.79,.81,.87,.84,.83,.94][cut]*(1-(cut===2||cut===0?.12:.5)*t*t);
     if(cut===0||cut===3){
      cyl(p,0,h*.5,0,cut===0?.15:.002,h,i%2?gem:cloth,cut===0?.012:.125,5);
      bar(p,[0,0,.072],[0,h,.072],.009,edge);
      stone(p,0,h*.85,.079,.066,edge,pearl)
     }else{
      const width=cut===2?.096:.131;
      ball(p,0,h*.54,0,width,h*.52,.046,i===1?silk(cloth):i%2?cloth:gem,10);
      ball(p,0,h*.51,.027,width*.64,h*.445,.032,cut===5?cloth:edge,10);
      if(cut===2){
       ball(p,0,h*.83,.059,.071,.099,.023,edge,10);
       ball(p,0,h*.83,.079,.048,.063,.016,gem,10)
      }
     }
    }
   }
   bothSides(wing);batch(wing);
   if(!compact)motion.push(t=>{wing.rotation.y=s*(.17+.125*cos(t*2));wing.rotation.z=s*.043*sin(t*2)})
  }
 }
}
