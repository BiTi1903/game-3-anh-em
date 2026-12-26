import {clay} from './reef-prism.js?v=359abe34f7f1';

// Three dolphins, a shark and two whales. Each has an outline of its own:
// profiles run from the nose to the tail as height above the middle line,
// height below it and half the width.
export const giants={
 // Bottlenose: round forehead, short beak, a small hooked fin.
 20:{tall:.22,wide:.195,fin:[.17,-.1,.15],size:.62,
  top:[.05,.145,.2,.222,.222,.205,.172,.13,.09,.055,.028],low:[.05,.115,.155,.178,.182,.168,.14,.105,.072,.044,.022],wideAt:[.06,.135,.175,.195,.195,.18,.15,.112,.073,.042,.02],
  eye:[.365,-.012,.058],beak:[.55,-.05,.17,.047,.066],dorsal:[-.02,.4,.36],fluke:.62,mouth:[[.66,-.056],[.5,-.068],[.4,-.055]]},
 // Beluga: a big soft forehead, no back fin, only a low ridge.
 21:{tall:.25,wide:.215,fin:[.17,-.12,.17],size:.66,
  top:[.07,.205,.262,.225,.222,.218,.196,.155,.108,.064,.03],low:[.06,.12,.172,.2,.212,.205,.176,.132,.088,.052,.025],wideAt:[.08,.17,.2,.205,.215,.21,.182,.138,.09,.05,.024],
  eye:[.375,-.028,.056],beak:[.56,-.075,.085,.042,.075],ridge:true,fluke:.6,mouth:[[.625,-.078],[.52,-.098],[.42,-.062]]},
 // River dolphin: slim body, long thin beak, a low hump.
 22:{tall:.2,wide:.17,fin:[.2,-.09,.13],size:.72,
  top:[.04,.135,.19,.186,.185,.192,.175,.128,.085,.05,.025],low:[.04,.09,.13,.155,.165,.158,.132,.098,.066,.04,.02],wideAt:[.05,.12,.155,.17,.17,.16,.135,.1,.066,.038,.018],
  eye:[.375,.012,.05],beak:[.63,-.05,.245,.03,.04],dorsal:[-.06,.56,.2],fluke:.6,mouth:[[.8,-.05],[.56,-.066],[.41,-.035]]},
 // Shark: pointed nose, gills, upright tail with a longer upper half.
 23:{tall:.2,wide:.18,fin:[.14,-.08,.13],size:.86,
  top:[.018,.07,.122,.165,.192,.19,.158,.115,.078,.05,.032],low:[.018,.05,.094,.136,.158,.152,.126,.092,.062,.04,.028],wideAt:[.03,.08,.13,.165,.178,.168,.136,.098,.063,.038,.022],
  eye:[.4,.032,.045],dorsal:[.03,.54,.5],mouth:[[.47,-.052],[.42,-.085],[.33,-.1]]},
 // Sperm whale: a square head that takes a third of the body.
 24:{tall:.29,wide:.235,fin:[.08,-.17,.18],size:.6,blunt:.045,
  top:[.2,.268,.284,.286,.29,.284,.25,.196,.132,.076,.034],low:[.1,.145,.165,.205,.24,.24,.208,.156,.106,.062,.028],wideAt:[.15,.205,.222,.232,.238,.232,.2,.15,.1,.056,.026],
  eye:[.2,-.075,.042],hump:true,fluke:.82,jaw:true,mouth:[[.5,-.15],[.36,-.163],[.245,-.135]]},
 // Blue whale: long and flat, a pleated throat and a tiny fin far back.
 25:{tall:.215,wide:.23,fin:[.17,-.13,.19],size:.72,
  top:[.035,.09,.13,.162,.186,.196,.184,.152,.112,.07,.032],low:[.06,.142,.196,.222,.222,.202,.168,.128,.09,.054,.026],wideAt:[.09,.17,.21,.226,.232,.224,.196,.152,.104,.06,.028],
  eye:[.3,-.012,.042],dorsal:[-.26,.2,.2],pleats:true,fluke:.84,mouth:[[.575,-.03],[.46,-.035],[.34,-.062]]}
};
export function giantBody(id,small){
 const g=giants[id],k=clay(small);
 k.trunk({from:.592,to:-.62,top:g.top,low:g.low,wide:g.wideAt,blunt:g.blunt??.1,rings:36,around:28,color:()=>white});
 return k.build()
}
const white={r:1,g:1,b:1};
// Eyes, mouth, fins and flukes, seated on the measured body.
export function giantParts(id,{kit,shape,group,head,tail,flippers,small,colors:[base,pattern,edge]}){
 const {ball,bar}=kit,g=giants[id],ink=0x15263a,{sqrt,max,sin,cos,PI}=Math;
 const {shape:cut,skin,back}=clay(2).trunk({from:.592,to:-.62,top:g.top,low:g.low,wide:g.wideAt,blunt:g.blunt??.1,color:()=>white});
 const line=(points,r,c)=>{for(let i=1;i<points.length;i++)bar(head,points[i-1],points[i],r,c)};
 if(g.beak){
  const [x,y,rx,ry,rz]=g.beak;
  ball(head,x,y+ry*.28,0,rx,ry,rz,base,14);
  ball(head,x-.012,y-ry*.52,0,rx*.94,ry*.72,rz*.94,pattern,14)
 }
 const width=(x,y)=>{
  const [bx,,rx,,rz]=g.beak||[0,0,0,0,0],k=1-((x-bx)/(rx||1))**2;
  return max(x<.585?skin(x,y):0,g.beak&&k>0?rz*sqrt(k):0)
 };
 for(const [i,s] of [-1,1].entries()){
  const [x,y,r]=g.eye,z=skin(x,y)*.95;
  ball(head,x,y,s*z,r*1.14,r*1.2,.036,0xfff7d9,12);
  ball(head,x+.009,y,s*(z+.018),r*.86,r*.98,.034,ink,12);
  ball(head,x+.026,y+r*.36,s*(z+.047),r*.3,r*.31,.01,0xffffff,8);
  ball(head,x+.004,y-r*.4,s*(z+.045),r*.3,r*.16,.007,0x8770d3,7);
  if(!small)ball(head,x-.075,y-r*1.05,s*(skin(x-.075,y-r)*.99),.036,.014,.012,0xff9c8e,8);
  line(g.mouth.map(([a,b],j)=>[a,b,s*(j||!g.beak?width(a,b)+.003:.012)]),.0075,ink);
  const fin=shape(flippers[i],'fan',edge),big=g.jaw||g.pleats;
  fin.rotation.order='XZY';fin.rotation.z=1.14;fin.rotation.x=s*2.31;
  fin.scale.set(big?.66:.5,id===23?.72:big?.66:.52,1);
  const fan=group(tail);
  if(g.fluke){
   // Flukes lie flat and beat up and down.
   tail.rotation.x=1.49;fan.rotation.z=PI/2-s*.96;
   shape(fan,'fluke',base).scale.set(s*.86*g.fluke,.92*g.fluke,1)
  }else{
   fan.rotation.z=PI/2-s*.93;
   shape(fan,'fluke',base).scale.set(s*.74,s>0?.64:.42,1);
   for(let j=0;j<(small?3:4);j++){
    const gx=.27-j*.042,gz=skin(gx,.01);
    ball(head,gx,.008,s*gz*1.005,.009,.058-.005*j,.01,edge,8).rotation.z=-.2
   }
   if(!small)for(let j=0;j<4;j++)ball(head,.455-j*.03,-.066-j*.0075,s*(skin(.455-j*.03,-.068)+.002),.0095,.017,.008,0xffffff,6)
  }
  if(g.pleats)for(let j=0;j<(small?2:4);j++){
   const a=.2+j*.27;
   line([.5,.36,.2,.04].map(x=>{const {m,b,w}=cut(x);return [x,m-b*cos(a)*1.003,s*w*sin(a)*1.003]}),.0055,edge)
  }
  if(g.jaw&&!small)for(let j=0;j<4;j++)ball(head,.5-j*.055,-.166,s*(.054-j*.002),.011,.019,.011,0xffffff,6)
 }
 if(g.dorsal){
  const [x,w,h]=g.dorsal;
  shape(head,'sail',edge,x,back(x)-.018).scale.set(-w,h,.85);
  if(id===23){
   shape(head,'sail',edge,-.36,back(-.36)-.01).scale.set(-.2,.2,.7);
   shape(head,'sail',edge,-.3,-cut(-.3).b+.012).scale.set(-.2,-.2,.7)
  }
 }
 if(g.ridge)ball(head,-.09,back(-.09)-.006,0,.2,.024,.022,edge,10);
 if(g.hump)for(let j=0;j<(small?3:5);j++)ball(head,-.1-j*.082,back(-.1-j*.082)-.004,0,.05-.005*j,.034-.004*j,.026,base,8);
 if(g.jaw)ball(head,.375,-.178,0,.19,.034,.057,pattern,12);
 if(id!==23)ball(head,id===24?.52:.27,back(id===24?.52:.27)-.002,0,.026,.007,.016,ink,8)
}
