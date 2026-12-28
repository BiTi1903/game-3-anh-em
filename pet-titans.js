import * as T from './three.module.min.js?v=acf15f1cbf80';
import {arc} from './pet-look.js?v=acf15f1cbf80';
import {flick} from './pet-motion.js?v=acf15f1cbf80';

// Six more companions of the highest rank: a fire dragon, an ice phoenix and
// four dinosaurs. Unlike the five-coloured guardians each one shines in a light
// of its own: embers, northern lights, amber, jade, amethyst and glass.
const {PI,sin,cos,abs,max,min}=Math,sides=[-1,1],gold=0xffc64f,ivory=0xfff6df;
// coat, belly, accent, dark, iris, light in the eye
export const titanLooks={
 37:[0xe2402c,0xffcf7a,0xff8a1f,0x4b1526,0xc8620a,0xffe48a],
 38:[0xbfeaff,0xffffff,0x53cdfb,0x2f62d6,0x2c67dc,0xb9f6ff],
 39:[0xf0a033,0xfff0cc,0xff7a2c,0x8f3f17,0xa3510c,0xffdf7e],
 40:[0x86dcaa,0xfaffe8,0x2fb880,0x1a7a5e,0x14805a,0xc4ffd4],
 41:[0xa88bf5,0xf8efff,0xd77cff,0x5a37b8,0x6c33c4,0xf0c4ff],
 42:[0x4a78ec,0xe9f3ff,0xff8f6b,0x25409e,0x2b4ed0,0xffd9b8]
};
// Wide wings and long tails take up much of the width an island allows, so these
// get a little more room there and their bodies stay twice the usual size.
export const titanReach={37:1.22,38:1.12,39:1.24,40:1.18,41:1,42:1.26};

export function titan(id,api){
 const {kit,group,ball,cyl,glow,compact,tube,plume,link,orb,rig,body,head,tier,grown,coat,belly,dark}=api;
 // A sheet between neighbouring ribs, scalloped along its free edge. Every rib is
 // a list of points from the shoulder outwards.
 function web(p,ribs,ramp,sag=.16,lift=.012){
  const across=compact?2:4,rows=ribs[0].length,at=[],shade=[],index=[],tones=ramp.map(c=>new T.Color(c));
  const mix=k=>{const q=min(tones.length-1.001,max(0,k*(tones.length-1))),i=Math.floor(q);return tones[i].clone().lerp(tones[i+1],q-i)};
  const width=(ribs.length-1)*across+1;
  for(let face=0;face<2;face++)for(let j=0;j<rows;j++)for(let i=0;i<width;i++){
   const r=min(ribs.length-2,Math.floor(i/across)),u=i/across-r,a=ribs[r],b=ribs[r+1],v=j/(rows-1),dip=1-sag*sin(PI*u)*v;
   const o=a[0],to=k=>(a[j][k]*(1-u)+b[j][k]*u-o[k])*dip+o[k];
   at.push(to(0),to(1),to(2)-lift*sin(PI*u));
   const c=mix(v*.92+.08*sin(PI*u));shade.push(c.r,c.g,c.b)
  }
  for(const face of [0,1])for(let j=0;j<rows-1;j++)for(let i=0;i<width-1;i++){
   const a=face*rows*width+j*width+i,b=a+1,c=a+width,d=c+1;
   index.push(...(face?[a,c,b,b,c,d]:[a,b,c,b,d,c]))
  }
  const geo=new T.BufferGeometry(),place=new T.Float32BufferAttribute(at,3);
  geo.setIndex(index);geo.setAttribute('position',place);geo.setAttribute('color',new T.Float32BufferAttribute(shade,3));
  geo.computeVertexNormals();
  // Part the faces along their own normals. Parted along z, a fold that turns
  // sideways would put the back in front. Then join them all round the edge, or
  // a view from the side looks in between.
  const out=geo.attributes.normal,far=rows*width,hem=(a,b)=>index.push(b,a,a+far,b,a+far,b+far);
  for(let i=0;i<place.count;i++)place.setXYZ(i,place.getX(i)+out.getX(i)*.003,place.getY(i)+out.getY(i)*.003,place.getZ(i)+out.getZ(i)*.003);
  for(let i=0;i<width-1;i++){hem(i,i+1);hem(far-width+i+1,far-width+i)}
  for(let j=0;j<rows-1;j++){hem(j*width+width-1,(j+1)*width+width-1);hem((j+1)*width,j*width)}
  geo.setIndex(index);geo.computeVertexNormals();
  const m=kit.mesh(p,geo,kit.tinted,0,0,0);m.userData.tinted=true;return m
 }
 // One cut stone, dark at the root and bright at the point.
 function crystal(p,x,y,z,l,w,low,high,turn=[0,0,0]){
  const g=group(p,x,y,z),at=[],shade=[],from=new T.Color(low),to=new T.Color(high),mid=from.clone().lerp(to,.45);
  const ring=(r,h)=>Array.from({length:6},(_,i)=>[w*r*cos(i*PI/3),l*h,w*r*sin(i*PI/3)]),foot=ring(.74,0),belt=ring(1.05,.52),point=[0,l,0];
  const face=(...list)=>{for(const [v,c] of list){at.push(...v);shade.push(c.r,c.g,c.b)}};
  for(let i=0;i<6;i++){
   const j=(i+1)%6,edge=i%2?mid:mid.clone().lerp(to,.3);
   face([foot[i],from],[belt[i],edge],[foot[j],from]);face([foot[j],from],[belt[i],edge],[belt[j],edge]);face([belt[i],edge],[point,to],[belt[j],edge]);
   if(i&&i<5)face([foot[0],from],[foot[i],from],[foot[j],from])
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.setAttribute('color',new T.Float32BufferAttribute(shade,3));geo.computeVertexNormals();
  kit.mesh(g,geo,kit.tinted,0,0,0).userData.tinted=true;
  g.rotation.set(...turn);
  ball(g,-w*.34,l*.5,w*.8,w*.13,l*.16,w*.1,glow(0xffffff),6);return g
 }
 const claw=(p,x,y,z,r,l,c=ivory,down=.3)=>tube(p,[[x,y,z],[x,y-l*down*.4,z+l*.6],[x,y-l*down,z+l]],[r,r*.8,r*.1],c,{seg:7});
 const patch=(p,x,y,z,w,h,d,c,rz=0,rx=0,ry=0)=>{const m=ball(p,x,y,z,w,h,d,c,10);m.rotation.set(rx,ry,rz);return m};
 const flake=(p,x,y,z,r,c,arms=3)=>{
  const g=group(p,x,y,z);
  for(let j=0;j<arms;j++){
   const a=j*PI/arms,u=cos(a),v=sin(a);
   tube(g,[[-u*r,-v*r,0],[0,0,0],[u*r,v*r,0]],[r*.03,r*.12,r*.03],c,{seg:6,fine:4});
   if(!compact)for(const e of sides)for(const k of sides){const b=a+k*.62;tube(g,[[e*u*r*.52,e*v*r*.52,0],[e*(u*r*.52+cos(b)*r*.3),e*(v*r*.52+sin(b)*r*.3),0]],[r*.06,r*.02],c,{seg:5,fine:2})}
  }
  orb(g,0,0,r*.1,r*.16,glow(0xffffff),8);return g
 };
 // A thick tail of balls would show its joints, so it swings in two smooth parts.
 function tail(points,radii,ramp,{x=0,y=0,z=0,swing=.2,rise=.05,speed=1.9,cut=0,under=belly}={}){
  const at=link(body,x,y,z,(m,t,{hop})=>{m.rotation.y=(swing+.25*hop)*sin(t*speed);m.rotation.x=rise*cos(t*speed)-.12*hop});
  tube(at,points,radii,ramp,{seg:14,fine:14});
  tube(at,points.map(([a,b,c],i)=>[a,b-radii[min(i,radii.length-1)]*.34,c]),radii.map(r=>r*.8),under,{to:.8-cut,seg:12,fine:10});
  return at
 }
 function legs(place,r,h,c,nail=ivory,{wide=1.1,toes=3}={}){
  for(const [i,[x,y,z]] of place.entries()){
   const leg=link(rig,x,y,z,(m,t,{hop,phase})=>{m.rotation.x=(i===0||i===3?1:-1)*(.03+.5*hop)*cos(phase*2)});
   tube(leg,[[0,r*.5,0],[0,-h*.4,0],[0,-h+r*.4,.004]],[r*wide,r,r*1.06],c,{seg:14});
   ball(leg,0,-h+r*.28,r*.2,r*1.12,r*.42,r*1.2,c,16);
   for(let k=0;k<toes;k++){const u=k-(toes-1)/2;ball(leg,u*r*.62,-h+r*.18,r*1.22-abs(u)*r*.22,r*.27,r*.25,r*.24,nail,9)}
  }
 }

 if(id===37){
  // Fire dragon: broad leather wings, obsidian spines and lava under the skin.
  const lava=glow(0xffd35a),ember=glow(0xff7a1e),coal=[0x2b0f1c,0x7a1d20,0xff9a2e];
  head.position.set(0,.115,.12);
  api.torso(.168,.17,.186);api.skull(.186,.152,.158);
  ball(head,0,-.044,.146,.096,.058,.094,coat,24);ball(head,0,-.074,.14,.084,.034,.09,belly,20);
  for(let j=0;j<4;j++)ball(body,0,-.0+.0-j*.042,.118+.012*sin(j*1.1+.6),.088-.008*abs(j-1.4),.0245,.03,j%2?belly:0xffb85a,18);
  for(const s of sides){
   ball(head,s*.036,-.018,.23,.0135,.011,.011,ember,9);
   tube(head,[[s*.072,.1,.0],[s*.13,.17,-.05],[s*.2,.2+.02*tier,-.13],[s*.225,.29+.035*tier,-.17]],[.032,.028,.019,.002],coal,{seg:10});
   tube(head,[[s*.11,.03,-.03],[s*.18,.035,-.08],[s*.23,.075,-.13]],[.022,.017,.002],coal,{seg:8});
   tube(head,[[s*.1,-.055,-.0],[s*.16,-.075,-.05],[s*.2,-.06,-.09]],[.017,.013,.002],coal,{seg:7});
   tube(head,[[s*.036,.07,.146],[s*.084,.093,.142],[s*.135,.072,.106]],[.008,.018,.004],dark,{seg:8});
   claw(head,s*.05,-.066,.216,.0095,.026,ivory,1.1);
   const wing=link(body,s*.1,.07,-.075,(m,t,{hop,love,dance})=>{const w=t*(dance?6.4:2.5);m.rotation.z=s*(.1+(.2+.36*hop)*sin(w)+.14*love);m.rotation.y=s*(.24+.14*cos(w))});
   const l=grown,o=[0,0,0],elbow=[s*.12*l,.17*l,-.02];
   const fingers=[[.36,.42],[.5,.27],[.52,.075],[.41,-.1],[.22,-.17]].map(([x,y],i)=>[s*x*l,y*l,-.03-.012*i]);
   const bone=f=>[0,1,2,3,4].map(k=>{const u=k/4;return [0,1,2].map(q=>(1-u)*(1-u)*o[q]*.4+(1-(1-u)*(1-u)-u*u)*elbow[q]*.72+u*u*f[q]+(q===1?.03*sin(PI*u):0))});
   web(wing,fingers.map(bone),[0x8f1d2c,0xff6a24,0xffc14a],.17);
   for(const [i,f] of fingers.entries())tube(wing,bone(f).map(([x,y,z])=>[x,y,z+.008]),i?[.0155,.012,.0095,.004]:[.031,.026,.018,.005],i?[coat,dark]:[coat,0xb52a26,dark],{seg:8});
   crystal(wing,elbow[0]*.92,elbow[1]*.96,.0,.07,.013,0x2b0f1c,0xff9a2e,[0,0,-s*.5]);
   for(const f of fingers.slice(0,4))orb(wing,f[0],f[1],f[2]+.006,.0095,ember,8);
   // Lava runs in cracks over the flanks.
   for(let j=0;j<3;j++){
    const y=.035-j*.055,z=-.0-j*.03;
    tube(body,[[s*.158,y+.02,z+.07],[s*.17,y-.004,z+.035],[s*.166,y+.014,z-.005],[s*.166,y-.018,z-.05]],[.002,.0062,.0052,.001],j%2?lava:ember,{seg:5})
   }
   const arm=link(body,s*.128,-.035,.085,(m,t,{hop})=>{m.rotation.x=-.1+.1*sin(t*2+s)-.9*hop});
   tube(arm,[[0,.02,0],[s*.034,-.03,.03],[s*.012,-.055,.08]],[.04,.034,.028],coat,{seg:12});
   for(let k=-1;k<=1;k++)claw(arm,s*.012+k*.019,-.058,.098,.0095,.028,0x3a1420,.7)
  }
  for(let j=0;j<6;j++)crystal(body,0,.112-j*.035-.004*j*j,-.12-j*.017,.075-.005*abs(j-2)+.006*tier,.019,0x3a1220,0xff8a26,[-1.0-j*.16,0,0]);
  for(let j=0;j<3;j++)crystal(head,0,.142-j*.03,-.03-j*.05,.062+.008*tier,.017,0x3a1220,0xff8a26,[-.5-j*.4,0,0]);
  legs([[-.105,-.085,.045],[.105,-.085,.045]],.066,.13,coat,0x3a1420);
  const back=tail([[0,0,.05],[.05,-.045,-.1],[.18,-.05,-.19],[.29,.03,-.16],[.3,.13,-.1]],[.105,.082,.056,.036,.022],[coat,coat,0xb52a26,dark],{y:-.06,z:-.13,swing:.13});
  for(let j=0;j<4;j++){const u=[[.06,.034,-.12],[.13,.02,-.18],[.215,.02,-.19],[.285,.075,-.15]][j];crystal(back,...u,.05-.005*j,.013,0x3a1220,0xff8a26,[-.4,0,-.2-j*.25])}
  const fire=link(back,.3,.135,-.1,(m,t,{hop})=>{m.scale.set(1+.07*sin(t*7),1+.13*sin(t*5.3)+.4*hop,1);m.rotation.z=.1*sin(t*3.1)});
  for(const [r,h,c] of [[.05,.19,ember],[.034,.13,glow(0xffa62e)],[.019,.08,glow(0xfff0a0)]])tube(fire,[[0,-.01,r*.5],[.004,h*.34,r*.5],[-.012,h*.72,r*.45],[.006,h*(1+.08*tier),r*.4]],[r*.55,r,r*.46,.001],c,{seg:9});
  for(let j=-1;j<=1;j++)tube(fire,[[j*.03,.01,0],[j*.055,.06,0],[j*.05,.12,0]],[.018,.017,.001],ember,{seg:7});
  // A burning heart in the middle of the chest.
  ball(body,0,.032,.152,.033,.036,.014,dark,12);ball(body,0,.032,.157,.023,.027,.014,ember,10);ball(body,0,.034,.163,.011,.014,.01,lava,8);
  return {eyes:{x:.084,y:.016,z:.132,yaw:.38,size:1.06},mouth:[-.06,.236,.0145],cheeks:[.142,-.03,.092]}
 }

 if(id===38){
  // Ice phoenix: wings of cut ice and a curtain of northern lights for a tail.
  const night=[0x35f0c0,0x4bb7ff,0x8a6bff,0xe78bff];
  head.position.set(0,.262,.085);
  // A slender swan neck and a small head, unlike any of the round birds.
  tube(body,[[0,-.15,-.02],[0,-.07,.02],[0,.02,.03],[0,.11,.02],[0,.21,.055]],[.06,.128,.122,.068,.058],[0xffffff,0xe6f7ff,0x9fdcff,0x6fc6ff],{seg:20,fine:20});
  tube(body,[[0,-.14,.02],[0,-.07,.066],[0,.02,.075],[0,.1,.052]],[.04,.092,.084,.036],0xffffff,{seg:16,fine:12});
  api.skull(.134,.126,.13,0x8fd6ff);ball(head,0,-.034,.05,.1,.076,.082,0xffffff,24);
  tube(head,[[0,-.008,.1],[0,-.01,.166],[0,-.034,.216],[0,-.068,.222]],[.032,.028,.017,.001],[0xbfe9ff,0x5a93f5,0x2f49b8],{seg:12});
  for(const s of sides){
   tube(head,[[s*.04,.056,.11],[s*.085,.07,.092],[s*.16,.1,.03],[s*.26,.17,-.05]],[.006,.016,.013,.001],[0x4d7dff,0x53cdfb,0xffffff],{seg:8});
   const wing=link(body,s*.095,.0,-.05,(m,t,{hop,love,dance})=>{const w=t*(dance?6.6:2.7);m.rotation.z=s*(.24+(.22+.4*hop)*sin(w)+.16*love);m.rotation.y=s*(.2+.16*cos(w))});
   for(let j=0;j<8;j++){
    // Primaries are splinters of ice, flat and sharp.
    const a=.98-j*.225,l=(.54-.038*j)*grown,g=group(wing,0,0,-j*.012);g.rotation.z=s*(a-PI/2);
    tube(g,[[0,0,0],[0,l*.4,0],[s*.012,l*.76,0],[s*.03,l,0]],[.016,.036,.034,.001],[0x3f7ef0,0x74d3ff,j%2?0xb8a4ff:0x9ff7ea,0xffffff],{seg:7,fine:9}).scale.z=.34;
    if(!compact)tube(g,[[0,l*.1,.014],[0,l*.5,.017],[s*.014,l*.84,.01]],[.002,.0052,.001],glow(0xe6fffb),{seg:5,fine:5});
    if(j%2===0)crystal(g,s*.03,l-.01,0,.055+.01*tier,.012,0x53cdfb,0xffffff,[0,0,-s*.1])
   }
   for(let j=0;j<6;j+=compact?1.7:1){
    const a=1.08-j*.27,l=.245-.014*j;
    plume(wing,[[0,0,.045],[s*cos(a)*l*.55,sin(a)*l*.55+.014,.045],[s*cos(a)*l,sin(a)*l,.03]],.031,[0xffffff,0xcaf2ff,0x74cfff],{seg:8})
   }
   flake(wing,s*.05,.03,.085,.045,0xffffff);
   const foot=link(rig,s*.055,-.17,.03,(m,t,{hop})=>{m.rotation.x=.12*sin(t*2+s)+.6*hop});
   for(let k=-1;k<=1;k++)ball(foot,k*.02,-.022,.028-abs(k)*.006,.012,.012,.028,0x4d8dff,10);
   cyl(foot,0,0,.004,.013,.05,0x4d8dff,.013,8)
  }
  for(let j=-2;j<=2;j++){
   const crest=link(head,j*.018,.1,.01-abs(j)*.012,(m,t,{hop})=>{m.rotation.z=-j*.33+.04*sin(t*2.2+j);m.rotation.x=-.2-.2*hop});
   const l=(.27-.045*abs(j))*grown;
   // Long quills curl backwards and carry a snowflake each.
   tube(crest,[[0,0,0],[0,l*.5,.03],[0,l*.92,.0],[0,l,-.06]],[.013,.019,.014,.002],[0x3f7ef0,0x7fe4ff,0xffffff],{seg:8});
   if(j%2===0)flake(crest,0,l+.012,.012,.042-.004*abs(j),0xffffff);else crystal(crest,0,l*.8,.01,.05,.012,0x8a6bff,0xf2e9ff,[.4,0,0])
  }
  for(let row=0;row<3;row++)for(let j=-2;j<=2;j++){
   const a=(j+(row%2)*.5)*.36,m=kit.carve(body,'scale',row%2?0xbdeeff:0xffffff,.108*sin(a),-.01-row*.042,.028+.098*cos(a));
   m.scale.set(.12,.13,.12);m.rotation.set(-.3,a,0)
  }
  ball(body,0,.06,.112,.026,.034,.014,0x2f62d6,6);ball(body,0,.06,.12,.016,.022,.012,glow(0xa8fff4),6);
  // The curtain: three sheets, each folded like the lights over the snow.
  const sheets=1+min(2,tier);
  for(let k=-1;k<=1;k++){
   const veil=link(body,k*.02,-.04,-.13,(m,t,{hop,dance})=>{m.rotation.z=-k*(.86+.06*hop)+.07*sin(t*1.5+k)+(dance?.12*sin(t*6+k):0);m.rotation.x=-.22+.07*cos(t*1.3+k)+.2*hop});
   const l=(.84-.1*abs(k))*(.9+.06*tier),ribs=[];
   for(let i=0;i<=(compact?3:6);i++){
    const u=i/(compact?3:6)*2-1,row=[];
    for(let j=0;j<=(compact?4:8);j++){const v=j/(compact?4:8);row.push([u*(.03+.17*v*(1.15-.35*v))+.05*sin(v*4.4+k),l*v*(1-.12*u*u),-.05*sin(v*PI)+.035*v*sin(u*4.4+v*3+k)])}
    ribs.push(row)
   }
   web(veil,ribs,k?night.slice(k<0?0:1,k<0?3:4):[0x9ff5ff,0x3fe8c6,0x4bb7ff,0x9a6bff],.1,.0);
   for(let i=0;i<ribs.length;i+=compact?3:2)tube(veil,ribs[i].filter((_,q)=>q%2===0).map(([x,y,z])=>[x,y,z+.006]),[.003,.0056,.001],glow(i%4?0xc9fff2:0xffffff),{seg:5,fine:7});
   if(sheets>1||!k)flake(veil,.03*sin(5+k),l*1.04,.02,.045,0xffffff);
   if(sheets>2)for(let i=1;i<ribs.length;i+=2){const [x,y,z]=ribs[i].at(-1);orb(veil,x,y+.012,z,.011,glow(night[(i+k+4)%4]),8)}
  }
  return {eyes:{x:.066,y:.01,z:.106,yaw:.5,size:.84},mouth:null,cheeks:[.098,-.034,.078],crown:-.05}
 }

 if(id===39){
  // Tyrant of amber: the body leans forward over two heavy legs.
  const amber=[0xb8500e,0xffb02a],spark=glow(0xffe38a);
  head.position.set(0,.2,.13);
  tube(body,[[0,.12,.06],[0,.04,.03],[0,-.035,-.035],[0,-.092,-.11]],[.092,.128,.15,.112],coat,{seg:20,fine:16});
  tube(body,[[0,.112,.088],[0,.03,.074],[0,-.05,.022],[0,-.1,-.05]],[.066,.1,.122,.07],belly,{seg:20,fine:16});
  for(let j=0;j<4;j++)arc(kit,body,0,.075-j*.04,.166+.012*sin(j*.9)-(j>2?.012:0),.058+.006*j,.0035,0xe6c48e,true);
  api.skull(.166,.142,.156);
  // Upper jaw, open lower jaw, a red tongue between two rows of teeth.
  ball(head,0,-.012,.14,.116,.064,.13,coat,28);
  ball(head,0,.03,.2,.06,.028,.05,coat,16);
  const jaw=link(head,0,-.052,.03,(m,t,{hop,love,dance})=>{m.rotation.x=.2+.035*sin(t*1.7)+.34*hop+.12*love+(dance?.18*abs(sin(t*5)):0)});
  ball(jaw,0,-.016,.092,.098,.033,.122,0xe0862a,24);ball(jaw,0,-.026,.09,.088,.032,.112,belly,20);
  ball(jaw,0,.004,.1,.076,.018,.1,0x7a1f2c,18);ball(jaw,0,.0145,.118,.04,.013,.072,0xff7f8c,16);
  for(let j=-3;j<=3;j++){
   const a=j*.36,x=sin(a),z=cos(a);
   tube(head,[[.101*x,-.045,.142+.112*z],[.099*x,-.066,.144+.112*z],[.094*x,-.084-(j%2?.004:0),.143+.108*z]],[.0125,.01,.001],ivory,{seg:7,fine:4});
   if(j%2===0)tube(jaw,[[.086*x,.0,.098+.102*z],[.087*x,.018,.099+.102*z],[.086*x,.034,.098+.1*z]],[.0105,.0085,.001],ivory,{seg:7,fine:4})
  }
  for(const s of sides){
   ball(head,s*.038,.026,.246,.0125,.0095,.01,dark,9);
   // Bony brow and cheek knobs.
   tube(head,[[s*.04,.082,.128],[s*.085,.105,.118],[s*.135,.09,.07]],[.012,.022,.006],dark,{seg:9});
   crystal(head,s*.088,.108,.088,.045+.012*tier,.015,...amber,[.2,0,-s*.45]);
   for(let j=0;j<3;j++)patch(head,s*(.15-.008*j),.05-j*.012,.02-j*.045,.012,.036-.005*j,.018,dark,s*.16,0);
   const arm=link(body,s*.1,.036,.115,(m,t,{hop,phase,love})=>{m.rotation.x=-.25+.22*sin(phase*2+s*.8)-1.1*hop-.5*love;m.rotation.z=s*.12});
   tube(arm,[[0,.012,0],[s*.014,-.026,.016],[s*.004,-.036,.058]],[.027,.022,.0175],coat,{seg:11});
   for(const k of sides)claw(arm,s*.004+k*.011,-.036,.07,.0075,.024,ivory,.7);
   const leg=link(rig,s*.104,-.055,-.02,(m,t,{hop,phase})=>{m.rotation.x=s*(.02+.55*hop)*cos(phase*2)});
   ball(leg,s*.012,.0,.0,.074,.094,.092,coat,24);
   tube(leg,[[s*.012,-.04,.01],[s*.016,-.096,-.028],[s*.016,-.134,.006]],[.062,.04,.038],coat,{seg:14});
   ball(leg,s*.016,-.142,.036,.054,.024,.068,coat,18);
   for(let k=-1;k<=1;k++)claw(leg,s*.016+k*.032,-.144,.086-abs(k)*.012,.0145,.034,ivory,.4);
   for(let j=0;j<3;j++)patch(leg,s*.081,.035-j*.033,-.012-j*.01,.008,.012,.045-.006*j,dark,0,.35);
   for(let j=0;j<4;j++)patch(body,s*(.1+.012*sin(j)),.085-j*.045,-.045-j*.026,.022,.013,.045,dark,-s*.9,.4)
  }
  const back=tail([[0,.0,.06],[0,-.015,-.12],[.05,-.03,-.27],[.16,.0,-.37],[.25,.085,-.37]],[.125,.1,.066,.038,.008],[coat,coat,0xd9802a,dark],{y:-.055,z:-.11,swing:.17});
  // A ridge of raw amber with light inside.
  const row=[[body,0,.155,-.05,-.5],[body,0,.105,-.115,-.8],[body,0,.045,-.16,-1.0],[back,0,.108,-.03,-.6],[back,.01,.082,-.13,-.6],[back,.045,.05,-.23,-.7],[back,.1,.036,-.31,-.7]];
  for(const [i,[p,x,y,z,a]] of row.entries()){
   const l=(.085-.006*abs(i-2))*(1+.12*tier);
   crystal(p,x,y,z,l,.022-.0012*i,...amber,[a,0,0]);
   if(tier&&i<5)for(const s of sides)crystal(p,x+s*.034,y-.014,z-.01,l*.6,.0135,amber[0],0xffd45e,[a,0,-s*.55])
  }
  for(let j=-1;j<=1;j++)crystal(head,j*.045,.136,-.02-.012*abs(j),(.07-.016*abs(j))*(1+.14*tier),.0165,...amber,[-.35,0,-j*.4]);
  for(let j=0;j<5+2*tier;j++){const a=j*2.4;orb(body,.142*sin(a),-.0+.07*cos(a*1.3),-.05-.012*j,.0065,spark,6)}
  // The oldest piece hangs on the chest with a leaf inside.
  ball(body,0,.066,.15,.038,.046,.016,gold,14);ball(body,0,.066,.158,.029,.037,.016,0xff9a1f,12);tube(body,[[0,.044,.173],[.004,.068,.176],[0,.092,.172]],[.001,.0085,.001],0x7a3a10,{seg:6});
  return {eyes:{x:.079,y:.038,z:.124,yaw:.42,size:1.02},mouth:null,cheeks:[.128,-.008,.09],crown:-.02,yaw:-.5,turn:.16}
 }

 if(id===40){
  // Old one of jade: the neck rises over everything else.
  const jade=[0x1e9a6e,0xb6ffd9],blossom=[0xffb3cb,0xffd9e6,0xfff3f7];
  head.position.set(0,.43,.19);
  ball(body,0,-.03,-.05,.17,.15,.225,coat,30);ball(body,0,-.075,-.03,.146,.114,.206,belly,26);
  tube(body,[[0,-.03,.05],[0,.07,.15],[0,.22,.185],[0,.38,.15]],[.128,.092,.062,.062],coat,{seg:18,fine:18});
  tube(body,[[0,-.07,.1],[0,.055,.192],[0,.215,.216],[0,.37,.178]],[.102,.068,.044,.042],belly,{seg:14,fine:14});
  api.skull(.138,.12,.132);ball(head,0,-.03,.105,.085,.054,.078,coat,24);ball(head,0,-.05,.1,.076,.036,.074,belly,20);
  const flower=(p,x,y,z,r,turn=0)=>{
   const g=group(p,x,y,z);g.rotation.y=turn;
   for(let k=0;k<5;k++){const a=k*PI*.4;ball(g,r*.8*sin(a),r*.8*cos(a),0,r*.58,r*.58,r*.24,blossom[k%2],9)}
   ball(g,0,0,r*.2,r*.34,r*.34,r*.24,gold,8);return g
  };
  const leaf=(p,x,y,z,l,rx,rz,c=0x37c07f)=>{const g=group(p,x,y,z);g.rotation.set(rx,0,rz);tube(g,[[0,0,0],[0,l*.5,.006],[0,l,0]],[l*.08,l*.27,.001],[0x178a5c,c],{seg:8,fine:6}).scale.z=.4;return g};
  for(const s of sides){
   ball(head,s*.03,-.008,.177,.0095,.008,.008,dark,8);
   const ear=link(head,s*.118,.045,-.02,(m,t)=>{m.rotation.z=-s*(1.0+.25*flick(t,id+s,1.1))});
   leaf(ear,0,-.01,0,.095,0,0);
   crystal(head,s*.052,.094,-.005,.05+.014*tier,.0135,...jade,[-.1,0,-s*.35]);
   for(let j=0;j<6;j++){
    const a=.75+.34*(j%2),z=.07-.05*j,k=Math.sqrt(max(.08,1-(z/.225)**2));
    ball(body,s*.17*k*sin(a),-.03+.15*k*cos(a),z-.05,.02,.02,.02,j%3?0x5fc592:0xc9ffdf,9)
   }
  }
  legs([[-.105,-.08,.06],[.105,-.08,.06],[-.105,-.08,-.15],[.105,-.08,-.15]],.056,.135,coat);
  const back=tail([[0,.0,.05],[.02,-.02,-.12],[.09,-.03,-.24],[.2,.02,-.29],[.27,.13,-.25]],[.105,.07,.043,.024,.009],[coat,coat,0x4fc18c],{y:-.05,z:-.22,swing:.2});
  flower(back,.272,.142,-.24,.028);
  for(let j=0;j<7;j++){
   // Jade plates walk down the nape.
   const u=j/6,y=.4-.33*u,z=.094+.04*sin(u*PI)-.09*u*u;
   crystal(body,0,y,z,.05+.01*sin(u*PI)+.006*tier,.0155,...jade,[-1.15,0,0])
  }
  // A vine in blossom winds around the neck.
  const vine=[],turns=2.6;
  for(let j=0;j<=14;j++){const u=j/14,a=u*turns*2*PI+.6,r=.128-.052*min(1,u*1.5),y=.06+.3*u,cz=.14+.045*sin(min(1,u*1.25)*PI);vine.push([r*sin(a),y,cz+r*cos(a)])}
  tube(body,vine,[.0095,.008,.005],0x2f9d63,{seg:6,fine:compact?14:34});
  for(let j=1;j<14;j+=compact?3:1){const [x,y,z]=vine[j],a=Math.atan2(x,z-.165);if(j%2)flower(body,x*1.06,y+.004,.165+(z-.165)*1.06,.0215+.003*(j%3),a);else leaf(body,x*1.05,y,.165+(z-.165)*1.05,.046,cos(a)*.9,-sin(a)*.9)}
  // A lotus pond rests on its back, one more ring of petals with every form.
  const pond=link(body,0,.108,-.09,(m,t,{hop})=>{m.position.y=.108+.004*sin(t*2)+.05*hop});
  cyl(pond,0,-.0,0,.115,.022,0x1f8f68,.1,20);cyl(pond,0,.008,0,.1,.014,0x72e6d4,.1,20);
  for(let k=0;k<2+min(2,tier);k++){
   const n=5+k,r=.028+.021*k;
   for(let j=0;j<n;j++){const a=j*2*PI/n+k*.5,g=group(pond,r*.7*sin(a),.016,r*.7*cos(a));g.rotation.set(0,a,0);g.rotation.order='YXZ';g.rotation.x=.25+.33*k;tube(g,[[0,0,0],[0,.05,.008],[0,.098-.008*k,0]],[.011,.025,.001],[0xff8fb4,0xffd3e1,0xffffff],{seg:8,fine:6}).scale.z=.4}
  }
  orb(pond,0,.052,0,.022,glow(0xfff2b0),12);
  for(let j=0;j<4+tier;j++){const a=j*1.9;const fly=link(body,0,.2,-.02,(m,t)=>{m.position.set(.24*cos(a+t*.35),.17+.13*sin(a*2.1+t*.6),-.03+.17*sin(a+t*.35))});orb(fly,0,0,0,.0105,glow(j%2?0xd8ffb0:0xfff0a0),8)}
  return {eyes:{x:.066,y:.012,z:.108,yaw:.42,size:.9},mouth:[-.036,.172,.0125],cheeks:[.098,-.022,.082],crown:-.12,yaw:-.8,turn:.36}
 }

 if(id===41){
  // Three horns in front of a fan of amethyst.
  const stone=[0x6a34d4,0xf0c8ff],gem=glow(0xf6d6ff);
  head.position.set(0,.06,.14);
  ball(body,0,-.04,-.07,.18,.155,.215,coat,30);ball(body,0,-.082,-.04,.155,.12,.2,belly,26);
  api.skull(.176,.146,.15);
  ball(head,0,-.046,.13,.092,.064,.088,coat,24);
  tube(head,[[0,-.022,.18],[0,-.04,.226],[0,-.082,.228]],[.052,.036,.006],[0xffd985,0xe89a3a],{seg:12});
  const frill=link(head,0,.05,-.045,(m,t,{hop,love})=>{m.rotation.x=-.24+.03*sin(t*1.8)-.22*hop;m.scale.setScalar(1+.05*hop+.04*love)});
  const n=11,R=(.252+.012*tier),arcAt=(i,r)=>{const a=PI*(-.16+1.32*i/(n-1));return [r*1.08*cos(a),r*sin(a),0]};
  const ribs=[];for(let i=0;i<n;i++)ribs.push([.12,.42,.72,1].map((k,j)=>{const [x,y]=arcAt(i,R*k);return [x,y,-.03*j+.02]}));
  web(frill,ribs,[0x7f57e0,0xb58cff,0xff9fe0,0xffe0f4],-.07,-.012);
  tube(frill,ribs.map(r=>[r[3][0],r[3][1],r[3][2]]),[.016,.021,.021,.016],0x7446dc,{seg:9,fine:26});
  for(let i=0;i<n;i++){
   const a=PI*(-.16+1.32*i/(n-1)),[x,y]=arcAt(i,R*1.02);
   crystal(frill,x,y,-.07,(i%2?.07:.11)*(1+.12*tier),.019,...stone,[0,0,a-PI/2]);
   if(i%2){const [u,v]=arcAt(i,R*.68);ball(frill,u,v,-.018,.03,.03,.012,gold,14);ball(frill,u,v,-.011,.022,.022,.014,i%4===1?0x8c3df0:0xff6fc0,6);ball(frill,u-.006,v+.008,.001,.006,.007,.004,gem,6)}
  }
  const horn=[0xd9a24a,0xfff0cf,0xffffff];
  for(const s of sides){
   tube(head,[[s*.07,.088,.1],[s*.088,.15,.15],[s*.102,.205+.015*tier,.225],[s*.1,.26+.03*tier,.27]],[.031,.027,.018,.002],horn,{seg:11});
   for(let j=0;j<2;j++)arc(kit,head,s*(.08+.012*j),.128+.04*j,.132+.045*j,.0275-.005*j,.0045,gold,true);
   tube(head,[[s*.13,-.06,.04],[s*.185,-.085,.03],[s*.215,-.075,.0]],[.024,.015,.002],horn,{seg:8});
   for(let j=0;j<7;j++){
    const a=.62+.36*(j%2),z=.06-.045*j,k=Math.sqrt(max(.08,1-(z/.215)**2));
    ball(body,s*.18*k*sin(a),-.04+.155*k*cos(a),z-.07,.021,.021,.021,j%3?0x7f57e0:0xffc3ee,8)
   }
  }
  tube(head,[[0,.012,.194],[0,.052,.222],[0,.095+.01*tier,.236]],[.026,.019,.002],horn,{seg:10});
  legs([[-.112,-.085,.06],[.112,-.085,.06],[-.112,-.085,-.17],[.112,-.085,-.17]],.062,.13,coat);
  // A geode has broken open on its back.
  const cluster=[[0,.105,-.1,.15,0,-.3],[-.06,.095,-.07,.105,.5,-.1],[.06,.095,-.07,.105,-.5,-.1],[-.045,.085,-.16,.11,.35,-.8],[.045,.085,-.16,.11,-.35,-.8],[-.1,.065,-.12,.08,.85,-.4],[.1,.065,-.12,.08,-.85,-.4]];
  for(const [i,[x,y,z,l,rz,rx]] of cluster.slice(0,3+2*min(2,tier)).entries())crystal(body,x,y,z,l*(1+.1*tier),.02+l*.075,[0x6a34d4,0xb04af0,0x4b49dc][i%3],[0xf0c8ff,0xffc4f0,0xc9d0ff][i%3],[rx,0,rz]);
  const back=tail([[0,0,.05],[.02,-.03,-.09],[.09,-.03,-.19],[.17,.03,-.21]],[.1,.066,.036,.008],[coat,coat,0x7f57e0],{y:-.05,z:-.23,swing:.26,speed:2.4});
  for(let j=0;j<3;j++)crystal(back,[.012,.045,.1][j],[.058,.03,.008][j],[-.05,-.13,-.195][j],.05-.006*j,.014,...stone,[-.5,0,-.2]);
  return {eyes:{x:.09,y:.012,z:.122,yaw:.46,size:1.04},mouth:[-.082,.206,.0125],cheeks:[.138,-.034,.09],crown:.06,yaw:-.3}
 }

 // Stegosaurus: two rows of window glass from rose to gold along the spine.
 const glass=[[0xe8205e,0xff8fae],[0xf04a24,0xffa06a],[0xf08a10,0xffcf5a],[0xff5a3c,0xffb04a],[0xb82ed0,0xff86d8]];
 head.position.set(0,-.0,.19);
 tube(body,[[0,-.05,.13],[0,-.0,.03],[0,.022,-.08],[0,-.03,-.2]],[.1,.142,.158,.1],coat,{seg:22,fine:18});
 ball(body,0,-.078,-.04,.142,.108,.196,belly,26);
 api.skull(.152,.134,.14);ball(head,0,-.034,.112,.08,.056,.076,coat,22);ball(head,0,-.05,.108,.072,.04,.072,belly,20);
 for(const s of sides){
  ball(head,s*.028,-.012,.18,.0095,.008,.008,dark,8);
  for(let j=0;j<3;j++)crystal(head,s*(.05+.03*j),.106-.022*j,.02-.03*j,.045+.008*tier-.005*j,.012,glass[j][0],glass[j][1],[-.2,0,-s*(.4+.35*j)]);
  for(let j=0;j<8;j++){
   const a=.95+.32*(j%2),z=.1-.045*j,k=Math.sqrt(max(.08,1-((z+.03)/.24)**2));
   ball(body,s*.156*k*sin(a),-.0+.15*k*cos(a),z-.04,.017,.017,.017,j%3?0x9fc4ff:0xffd08a,8)
  }
 }
 legs([[-.1,-.09,.08],[.1,-.09,.08],[-.105,-.08,-.14],[.105,-.08,-.14]],.056,.128,coat);
 // A pane: gold frame, graded glass, one streak of light.
 function pane(p,x,y,z,h,hue,rx,rz,ry){
  const g=group(p,x,y,z);g.rotation.order='YXZ';g.rotation.set(rx,ry,rz);g.scale.setScalar(h);
  const shape=(k,d,c,ramp)=>{
   const outline=[[0,-.12],[.3,.12],[.44,.42],[.28,.74],[0,1.06],[-.28,.74],[-.44,.42],[-.3,.12]].map(([u,v])=>[u*k,.45+(v-.45)*k]);
   const at=[],shade=[],index=[],low=new T.Color(ramp[0]),high=new T.Color(ramp[1]);
   for(const f of sides){
    const o=at.length/3;at.push(0,.45,f*d*1.7);let q=low.clone().lerp(high,.62);shade.push(q.r,q.g,q.b);
    for(const [u,v] of outline){at.push(u,v,f*d*.5);q=low.clone().lerp(high,max(0,min(1,v*1.05)));shade.push(q.r,q.g,q.b)}
    for(let i=0;i<8;i++)index.push(...(f>0?[o,o+1+i,o+1+(i+1)%8]:[o,o+1+(i+1)%8,o+1+i]))
   }
   for(let i=0;i<8;i++){const a=1+i,b=1+(i+1)%8;index.push(a,b,9+b,a,9+b,9+a)}
   const flat=index.flatMap(i=>at.slice(i*3,i*3+3)),tone=index.flatMap(i=>shade.slice(i*3,i*3+3)),geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(flat,3));geo.setAttribute('color',new T.Float32BufferAttribute(tone,3));geo.computeVertexNormals();
   const m=kit.mesh(g,geo,kit.tinted,0,0,0);m.userData.tinted=true
  };
  shape(1,.09,0,[0xe89a2c,0xffe08a]);shape(.8,.15,0,hue);
  for(const f of sides)tube(g,[[-.14,.3,f*.125],[-.17,.5,f*.12],[-.09,.72,f*.105]],[.008,.024,.006],glow(0xffffff),{seg:5,fine:4})
 }
 const rows=compact?4:5;
 for(let j=0;j<rows;j++)for(const s of sides){
  const u=(j+(s>0?.0:.5))/(rows-.5),z=.14-.38*u,y=.07+.095*sin(PI*(.14+.72*u))-.035*u,h=(.09+.115*sin(PI*min(1,.12+.82*u)))*(1+.09*tier);
  pane(body,s*.05,y,z,h,glass[(j+(s>0?2:0))%5],-.12-.35*(u-.4),-s*.24,1.12)
 }
 const back=tail([[0,0,.05],[.01,-.02,-.1],[.06,-.02,-.22],[.15,.03,-.29],[.2,.09,-.28]],[.1,.07,.045,.028,.018],[coat,coat,dark],{y:-.045,z:-.2,swing:.24});
 for(let j=0;j<3;j++)for(const s of sides)pane(back,[.004,.03,.075][j]+s*.018,[.065,.035,.03][j],[-.05,-.14,-.225][j],.075-.014*j,glass[(j+2)%5],-.4,-s*.35,1.1);
 for(const s of sides)for(let j=0;j<1+min(2,1+tier);j++)tube(back,[[.17+.012*j,.065,-.29+.012*j],[.17+s*.05+.012*j,.1+.01*j,-.3],[.17+s*.1+.02*j,.17+.02*j,-.32]],[.016,.013,.001],[gold,ivory],{seg:8});
 return {eyes:{x:.075,y:.012,z:.114,yaw:.44,size:.96},mouth:[-.042,.176,.0125],cheeks:[.11,-.026,.088],crown:.12,yaw:-.98,turn:.5}
}
