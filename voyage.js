import {hasCoreLook} from './outfit-sets.js?v=9c9bab9670b2';
import {festival} from './festival.js?v=9c9bab9670b2';
import {gala} from './gala.js?v=9c9bab9670b2';
import {atelier,swimStart} from './atelier.js?v=9c9bab9670b2';
import {swimwear} from './swimwear.js?v=9c9bab9670b2';

// Runs in steps, one per garment, see chefSteps.
// Six pairs of silhouettes. Each part can also be combined with older pieces.
export function* voyage(look,body,head,limbs,kit,motion){
 const {group,ball,cyl,bar,box,ring,tailor,batch,compact,silk}=kit;
 const {PI,sin,cos}=Math,sides=[-1,1],brass=0xe2b56d;
 function flower(p,x,y,z,c,r=.064){
  for(let i=0;i<6;i++){
   const t=i*PI/3;
   ball(p,x+r*sin(t)*.58,y+r*cos(t)*.58,z,r*.34,r*.58,.023,c,8).rotation.z=-t
  }
  ball(p,x,y,z+.017,r*.35,r*.35,.023,brass,8)
 }
 for(const [slot,start] of [[21,41],[23,40],[43,25],[28,23]]){
  const index=look[slot]-start;
  if(index<28)continue;
  yield;
  if(index>=swimStart){swimwear(index,slot,body,head,limbs,kit,motion);continue}
  if(index>=58){festival(index,slot,body,head,limbs,kit,motion,slot===28&&hasCoreLook(look));continue}
  if(index>=40){gala(index,slot,body,head,limbs,kit,motion);continue}
  const [cloth,edge,accent]=atelier[index].colors;
  const cut=(index-28)>>1,boy=index%2;
  const woven=silk(cloth,[0,2,3].includes(cut)?'roses':'brocade');
  if(slot===21){
   tailor.jacket(body,woven,edge,true);
   for(const s of sides){
    const arm=limbs[s===1?3:1],bell=cut===0||cut===3;
    tailor.sew(arm,cloth,[[-.18,bell?.161:.104],[-.072,.117],[.045,.139],[.08,.034]]);
    tailor.sew(arm,edge,[[-.19,bell?.164:.106],[-.15,bell?.153:.12]]);
    if(cut===2||cut===4){
     for(let j=0;j<3;j++)ball(arm,s*.096,.01-j*.04,.033,.066,.104,.109,j%2?edge:accent,10).rotation.z=-s*.58
    }else if(cut===1||cut===5){
     bar(body,[s*.19,.86,.203],[-s*.077,.531,.292],.023,accent);
     box(arm,0,-.06,.128,.126,.075,.022,edge,.01)
    }else{
     ball(body,s*.116,.808,.237,.134,.086,.043,edge,12).rotation.z=s*.43;
     flower(arm,s*.085,-.123,.11,accent,.045)
    }
   }
   ring(body,0,.544,0,.288,.028,cut===5?accent:edge,true);
   if(cut===2||cut===3)flower(body,.086,.654,.288,accent);
   else for(let j=0;j<3;j++)ball(body,0,.61+j*.072,.282,.027,.027,.027,brass,10);
   if(cut===0||cut===5)ring(body,0,.865,0,.278,.051,accent,true)
  }else if(slot===23){
   if(boy||cut===5){
    for(const s of sides){
     const leg=limbs[s===1?2:0];
     tailor.sew(leg,woven,[[-.31,.094],[-.24,.113],[-.126,cut===1?.2:.137],[.027,.133]]);
     cyl(leg,0,-.243,0,.125,.044,edge);
     box(leg,s*.108,-.119,.089,.081,.104,.063,accent,.012)
    }
    if(cut===0||cut===2)for(const s of sides){
     const tail=group(body,s*.142,.532,-.27);tail.rotation.set(.07,0,s*.17);
     tailor.tail(tail,cloth,.4,.138)
    }
   }else{
    const y=[.117,.208,.18,.098,.224][cut],r=[.458,.401,.495,.479,.459][cut];
    tailor.skirt(body,woven,edge,.552,y,r,12,cut===3&&'mermaid');
    // Flamenco ruffles climb from the hem to the knee.
    if(cut===3)for(let i=1;i<=3;i++)tailor.sew(body,i%2?cloth:edge,[[y+i*.06-.022,r-.036*i+.004,(r-.036*i)*.9,0,.024],[y+i*.06+.012,r-.036*i-.022,(r-.036*i)*.9-.024,0,.016],[y+i*.06+.05,.31-.006*i,.28-.006*i,0,.006]],12);
    for(let j=0;j<12;j++){
     const a=PI*j/6,p=group(body,(r+.005)*sin(a),y+.067,(r*.9+.005)*cos(a));p.rotation.y=a;
     if(cut===2)flower(p,0,0,0,j%2?edge:accent,.05);
     if(cut===4){
      ball(p,0,.012,0,.078,.116,.041,j%2?accent:edge,10);
      bar(p,[0,0,0],[0,-.14,.026],.007,edge)
     }
     if(cut===1)box(p,0,.038,.015,.074,.074,.022,brass).rotation.z=PI/4
    }
   }
  }else if(slot===43){
   const hat=group(head,0,.326,0);hat.rotation.z=.085;
   if(cut===0){
    cyl(hat,0,.032,0,.55,.059,cloth);
    const cap=group(hat);cap.rotation.z=.28;
    tailor.sew(cap,woven,[[.03,.32],[.17,.231],[.34,.128],[.52,.008]]);
    ring(cap,0,.094,0,.293,.032,accent,true);flower(hat,-.17,.133,.294,edge)
   }else if(cut===1){
    for(let i=0;i<3;i++)ring(hat,0,i*.066-.069,0,.378-i*.022,.066,i===1?edge:cloth,true).rotation.z=i*.09;
    ball(hat,0,.034,.441,.073,.125,.044,accent)
   }else if(cut===2){
    ring(hat,0,0,0,.402,.027,cloth,true);
    for(let j=-4;j<=4;j++)flower(hat,.396*sin(j*.33),.024,.41*cos(j*.33),j%2?edge:accent);
    if(boy)for(const s of sides){
     bar(hat,[s*.254,0,0],[s*.338,.29,0],.026,brass);
     bar(hat,[s*.31,.152,0],[s*.446,.216,0],.021,brass)
    }
   }else if(cut===3&&!boy){
    for(let i=0;i<3;i++)flower(hat,-.264-i*.057,-.017+i*.099,.312,i===1?accent:cloth,.089)
   }else if(cut===4){
    ball(hat,0,0,0,.453,.241,.453,woven,20);
    for(let j=0;j<12;j++)ball(hat,.416*sin(j*PI/6),-.054,.416*cos(j*PI/6),.112,.088,.112,j%2?edge:accent,12)
   }else{
    if(cut===3||boy){
     cyl(hat,0,.052,0,.352,.164,cloth,.37);
     cyl(hat,0,-.019,0,.474,.032,edge)
    }
    if(cut===5)for(const s of sides){
     ring(hat,s*.125,-.115,.397,.106,.023,brass);
     ball(hat,s*.125,-.115,.398,.106,.106,.029,accent)
    }
   }
  }else{
   for(const s of sides){
    const p=group(body,s*.213,.67,-.354);
    if(cut===0){
     bar(p,[0,-.283,0],[s*.445,.557,0],.022,brass);
     for(let j=-2;j<=2;j++)ball(p,s*(.435+j*.065),.541-j*.03,0,.065,.212,.072,j%2?edge:accent).rotation.z=-s*(.5+j*.22)
    }else if(cut===1){
     ring(p,s*.309,.03,0,.294,.033,edge);
     for(let j=0;j<6;j++){
      const a=j*PI/3;
      bar(p,[s*.309,.03,0],[s*.309+.291*sin(a),.03+.291*cos(a),0],.019,accent)
     }
     ball(p,s*.309,.03,.02,.083,.083,.042,brass)
    }else if(cut===2){
     for(let i=0;i<7;i++){
      const x=s*(.15+i*.071),y=.025+i*.068;
      bar(p,[x,y,0],[x+.075*s,y+.073,0],.024,cloth);
      ball(p,x+.054*s,y,0,.112,.048,.03,i%2?cloth:accent).rotation.z=s*(i%2?.3:1.5);
      if(i%2===0)flower(p,x,y,.041,edge)
     }
    }else if(cut===3){
     for(let i=0;i<9;i++){
      const fan=group(p);fan.rotation.z=-s*(.32+i*.21);
      cyl(fan,0,.382,0,.092,.747,i%2?cloth:accent,.009,5);
      bar(fan,[0,0,.072],[0,.726,.072],.009,brass)
     }
    }else if(cut===4){
     for(let i=0;i<6;i++){
      const x=s*(.236+i*.072),y=.34-.106*i;
      bar(p,[0,0,0],[x,y,0],.02,edge);
      ball(p,x,y,0,.066,.141,.036,i%2?accent:cloth).rotation.z=s*.49
     }
    }else{
     box(p,s*.363,.187,0,.749,.147,.198,cloth,.036).rotation.z=s*.225;
     box(p,s*.346,-.094,0,.666,.107,.187,edge,.022);
     bar(p,[s*.59,-.11,0],[s*.617,.284,0],.028,accent);
     box(p,s*.65,.289,.123,.079,.202,.024,brass)
    }
    batch(p);
    if(!compact)motion.push(t=>{p.rotation.y=s*(.13+.085*cos(t*2));p.rotation.z=.051*s*sin(t*1.8)})
   }
  }
 }
}
