// Hair of the characters in the Unity app: thick glossy locks, each one swept along its own curve over the head, with
// the shade between them painted into the corners. All of it is one mesh with the rest of the head, see mesh-batch.js.
import * as T from './three.module.min.js';
import {group} from './model-colors.js';

const {sin,cos,PI,abs,min,max,sign}=Math,rad=PI/180,V=(...a)=>new T.Vector3(...a);
const middle=V(0,.035,-.045),size=V(.472,.452,.452);
// A place on the head: degrees to the side (0 is the nose, 180 the back), degrees up, and how far it stands off.
export const onHead=(az,el,out=0)=>V(sin(az*rad)*cos(el*rad)*size.x,sin(el*rad)*size.y,cos(az*rad)*cos(el*rad)*size.z).multiplyScalar(1+out).add(middle);

// What the locks of one piece are gathered in, until it becomes a mesh.
function gather(light){
 const place=[],shade=[],order=[];
 // rows: [point, half width, thickness, way out]. tone: how light the lock is.
 function sweep(rows,{tone=1,around=10,ring=true}={}){
  if(light)around=6;const base=place.length/3,n=rows.length,along=V(),side=V(),out=V(),p=V();
  rows.forEach(([at,w,t,way],j)=>{
   along.subVectors(rows[min(n-1,j+1)][0],rows[max(0,j-1)][0]).normalize();
   out.copy(way||p.subVectors(at,middle)).addScaledVector(along,-out.dot(along)).normalize();side.crossVectors(along,out);
   const f=j/(n-1);
   for(let i=0;i<around;i++){
    const a=i/around*2*PI,c=cos(a),s=sin(a),up=s>0?s*(1+.10*cos(a*6)):s*.55;
    p.copy(at).addScaledVector(side,c*w).addScaledVector(out,up*t);place.push(p.x,p.y,p.z);
    // Dark between the locks and at the root, light on the ridge, and a bright band where the light of the sky lies.
    const high=p.y-middle.y,band=ring?Math.exp(-(((high-.225)/.095)**2))*max(0,s):0;
    shade.push(tone*(.60+.34*max(0,s)+.10*f)*(s<-.2?.72:1)*(1-.22*(1-min(1,f*5)))+.24*band)
   }
   if(j)for(let i=0;i<around;i++){const a=base+(j-1)*around+i,b=base+(j-1)*around+(i+1)%around;order.push(a,b,a+around,b,b+around,a+around)}
  });
  for(const [j,turn] of [[0,1],[n-1,0]]){const o=base+j*around;for(let i=1;i<around-1;i++)order.push(...turn?[o,o+i+1,o+i]:[o,o+i,o+i+1])}

 }
 return {place,shade,order,sweep,light,kept:[]}
}

// A lock through some points [point, half width, thickness], made smooth.
function lock(g,points,{steps=11,tip=.0,...more}={}){
 const  curve=new T.CatmullRomCurve3(points.map(q=>q[0]),false,'centripetal'),rows=[];if(g.light)steps=Math.ceil(steps*.6);
 for(let j=0;j<=steps;j++){
  const f=j/steps,k=f*(points.length-1),i=min(points.length-2,k|0),m=k-i,e=m*m*(3-2*m);
  const end=f>.9&&!tip?max(.04,1-((f-.9)/.1)**1.6):1;
  rows.push([curve.getPoint(f),(points[i][1]+(points[i+1][1]-points[i][1])*e)*end,(points[i][2]+(points[i+1][2]-points[i][2])*e)*end,points[i][3]])
 }
 g.sweep(rows,more)
}
// The same over the head: [side, up, off, half width, thickness].
const over=(g,rows,more)=>lock(g,rows.map(([a,e,o,w,t])=>[onHead(a,e,o),w,t]),more);
// Two numbers that look like chance but stay the same.
const odd=i=>{const s=sin(i*127.1+3.7)*43758.5;return s-Math.floor(s)},wave=i=>odd(i)*2-1;

// The skull under the locks, with grooves that run out from the crown.
function scalp(g,low=-28){
 const rows=g.light?9:14,around=g.light?26:48,base=g.place.length/3,crown=V(0,.83,-.56).normalize();
 const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),crown),p=V();
 for(let j=0;j<=rows;j++)for(let i=0;i<around;i++){
  const a=i/around*2*PI,e=j/rows*132*rad,groove=j?cos(a*13+.4*sin(e*3)):0;
  p.set(sin(a)*sin(e),cos(e),cos(a)*sin(e)).applyQuaternion(q);
  const front=max(0,p.z)*max(0,.62-p.y)*2.2,under=p.y<sin(low*rad)?.9:1,k=(.985-.10*min(1,front)+.012*groove*min(1,j/3))*under;
  p.multiply(size).multiplyScalar(k).add(middle);g.place.push(p.x,p.y,p.z);
  const high=p.y-middle.y;g.shade.push(.66+.12*groove+.10*max(0,high)+.22*Math.exp(-(((high-.225)/.095)**2))*(.7+.3*groove))
 }
 for(let j=0;j<rows;j++)for(let i=0;i<around;i++){const a=base+j*around+i,b=base+j*around+(i+1)%around;g.order.push(a,a+around,b,b,a+around,b+around)}
}

// A knot of hair, wound like a ball of wool.
function bun(g,at,r,tone=1,fine=1){
 const around=Math.ceil((g.light?14:26)*fine),rows=Math.ceil((g.light?9:16)*fine),base=g.place.length/3,out=at.clone().sub(middle).normalize(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),out),p=V();
 for(let j=0;j<=rows;j++)for(let i=0;i<around;i++){
  const a=i/around*2*PI,e=j/rows*PI,w=cos(3*a+e*5.2),k=r*(1+.055*w*sin(e));
  p.set(sin(a)*sin(e)*k,cos(e)*k*.93,cos(a)*sin(e)*k).applyQuaternion(q).add(at);g.place.push(p.x,p.y,p.z);g.shade.push(tone*(.80+.17*w*sin(e)-.22*(j/rows)**3)+.28*Math.exp(-(((p.y-at.y-r*.55)/(r*.22))**2)))
 }
 for(let j=0;j<rows;j++)for(let i=0;i<around;i++){const a=base+j*around+i,b=base+j*around+(i+1)%around;g.order.push(a,a+around,b,b,a+around,b+around)}
}
// A big knot keeps its shape beside a hat.
function knot(g,at,r){const from=g.place.length;bun(g,at,r);g.kept.push([from,g.place.length])}
// A braid that hangs down from a point.
function braid(g,from,s,length,r){
 const n=Math.round(length/(r*.82));
 for(let i=0;i<n;i++)for(const k of [-1,1]){
  const y=-(i+(k>0?.5:0))*length/n,f=-y/length,w=r*(1-.42*f),x=s*.03*sin(f*3);
  lock(g,[[V(from.x+x-k*w*.75,from.y+y+w*.75,from.z),w*.42,w*.5,V(0,0,1)],[V(from.x+x,from.y+y,from.z+.02),w*.72,w*.95,V(0,0,1)],[V(from.x+x+k*w*.62,from.y+y-w*.85,from.z),w*.34,w*.45,V(0,0,1)]],{steps:6,ring:false,tone:.95+.05*k})
 }
 const end=V(from.x+s*.01,from.y-length,from.z);
 for(let i=-1;i<2;i++)lock(g,[[end,r*.3,r*.3,V(0,0,1)],[end.clone().add(V(i*r*.5,-r*.9,.01)),r*.36,r*.36,V(0,0,1)],[end.clone().add(V(i*r*.55,-r*2,0)),r*.05,r*.05,V(0,0,1)]],{steps:6,ring:false})
 return end
}
// A bundle that falls from a tie. `bend` turns its end.
function tail(g,from,to,r,{count=6,wavy=0,bend=.06,tone=1}={}){
 const d=to.clone().sub(from),out=V(from.x,0,from.z-middle.z).normalize(),side=V(out.z,0,-out.x);
 for(let i=0;i<count;i++){
  const a=i/count*2*PI,f=1-.16*odd(i+4),o=k=>out.clone().multiplyScalar(cos(a)*r*k).addScaledVector(side,sin(a)*r*k);
  const way=o(1).normalize(),at=(t,k,w)=>from.clone().addScaledVector(d,t*f).add(o(k)).addScaledVector(side,w);
  lock(g,[[at(0,.18,0),r*.34,r*.3,way],[at(.16,.72,wavy*.5),r*.66,r*.5,way],[at(.48,.78,-wavy),r*.72,r*.52,way],[at(.78,.5,wavy),r*.5,r*.4,way],[at(1,.18,bend),r*.06,r*.05,way]],{steps:13,ring:false,tone:tone*(.93+.1*odd(i))})
 }
}
// A ringlet: a tube wound around its own axis.
function ringlet(g,from,s,length,r){
 const rows=[],turns=length/.13,n=Math.round(turns*(g.light?8:13));
 for(let i=0;i<=n;i++){const f=i/n,a=f*turns*2*PI,k=r*(1-.5*f);rows.push([V(from.x+s*.05*f+cos(a)*k*.52,from.y-f*length,from.z+sin(a)*k*.52),k*.62*(f<.03?.3:1),k*.62*(f>.97?.2:1),V(cos(a),0,sin(a))])}
 g.sweep(rows,{around:8,ring:false})
}

const bangs=[
 // Swept to one side
 g=>{for(let i=0;i<7;i++){const t=i/6,a=58-t*116;over(g,[[34-t*34,74,.03,.045,.03],[a*.72+24,54,.085,.088,.052],[a+4,33,.085,.092,.05],[a-17,13-7*abs(t-.5),.045,.01,.012]],{tone:.97+.06*odd(i)})}},
 // Straight
 g=>{for(let i=0;i<8;i++){const a=-57+i*114/7;over(g,[[a*.25,76,.02,.035,.03],[a*.8,54,.07,.072,.05],[a,32,.085,.080,.05],[a*1.01,11+2*wave(i),.055,.052,.03]],{tip:.5,tone:.97+.06*odd(i)})}},
 // Parted in the middle
 g=>{for(const s of [-1,1])for(let i=0;i<4;i++)over(g,[[s*4,70-i*3,.035,.04,.03],[s*(18+i*11),56-i*3,.10-.008*i,.085,.055],[s*(38+i*11),33-i*3,.10,.092,.055],[s*(49+i*12),6-i*7,.05,.01,.012]],{tone:.96+.07*odd(i+s)})},
 // Thin
 g=>{for(let i=0;i<5;i++){const a=-50+i*25;over(g,[[a*.3,74,.03,.04,.03],[a*.82,54,.075,.070,.045],[a+3*wave(i),32,.085,.062,.042],[a+7*wave(i+2),12+5*odd(i),.05,.008,.01]],{tone:.96+.08*odd(i)})}},
 // Wavy
 g=>{for(let i=0;i<8;i++){const t=i/7,a=60-t*120,s=i<4?1:-1;over(g,[[20-t*30,76,.02,.04,.03],[a*.74+9,57,.08,.086,.052],[a+2,40,.10,.090,.055],[a-9*s,25,.095,.070,.048],[a+3*s,13-5*abs(t-.5),.06,.010,.012]],{steps:15,tone:.95+.08*odd(i)})}},
 // Brushed up
 g=>{for(let i=0;i<7;i++){const a=-54+i*18;over(g,[[a,27+3*abs(a)/18,.0,.055,.03],[a*.95+5,46,.15,.09,.065],[a*.7+12,70,.21,.09,.07],[a*.3+26,92,.10,.015,.015]],{tone:.95+.08*odd(i)})}}
];

// Locks in front of the ears. `low` is how far down they end, in degrees.
function sides(g,low=-30,wide=1,bend=0){
 for(const s of [-1,1]){
  over(g,[[s*42,66,.03,.04,.03],[s*66,40,.085,.085*wide,.055],[s*74,8,.085,.080*wide,.05],[s*(70+bend),low,.06,.01,.012]],{tone:.94});
  over(g,[[s*78,66,.03,.05,.03],[s*91,38,.07,.095,.055],[s*95,4,.075,.095,.055],[s*(91+bend),low-8,.05,.012,.014]],{tone:.99})
 }
}
// Two layers over the back of the head.
function back(g,low=-42,flick=.09,wavy=0){
 for(let i=0;i<9;i++){const a=102+i*19.5,w=wavy*(i%2?1:-1);over(g,[[a*.5+90,64,.01,.05,.03],[a+w,34,.045,.105,.05],[a-w,-4,.055,.105,.05],[a+w+4*wave(i),low+6*odd(i),flick,.012,.014]],{tone:.90})}
 for(let i=0;i<8;i++){const a=112+i*19.4,w=wavy*(i%2?-1:1);over(g,[[a*.4+108,70,.02,.05,.03],[a+w,44,.075,.10,.05],[a-w,14,.095,.095,.05],[a+w+5*wave(i+3),low*.42+8*odd(i+2),flick+.06,.012,.014]],{tone:1})}
}
// Long hair down the back, ending at the height `y`.
function fall(g,y,{wavy=0,count=8,wide=.47,curl=0}={}){
 for(let layer=0;layer<2;layer++)for(let i=0;i<count-layer;i++){
  const u=(i-(count-layer-1)/2)/((count-1)/2),a=180-u*82,x=u*wide*(1-.08*layer),z=-.34+.16*u*u-layer*.07,s=i%2?1:-1,h=y*(1-.10*abs(u)-.18*layer)-.03*odd(i);
  const way=V(u*.8,0,-1).normalize();
  lock(g,[[onHead(a,62,.0),.06,.03],[onHead(a,26,.05+.04*layer),.105,.055],[V(x*1.02+wavy*s,-.22,z),.11,.055,way],[V(x*1.06-wavy*s,-.22+(h+.22)*.5,z-.03),.108,.055,way],[V(x*1.02+wavy*s,h+.10,z-.01),.07,.042,way],[V(x*.96+curl*sign(u||1),h,z+.03),.008,.008,way]],{steps:16,tone:layer?1:.88})
 }
}
const H={short:g=>{sides(g,-26);back(g)},bob(g){sides(g,-52,1.15,-5);back(g,-62,-.02)}};

// One entry for each haircut of closet.js: what stands still, and what swings: [pivot, build].
const cuts=[
 {still:H.short},
 {still:H.bob},
 {still(g){sides(g,-30,.8);back(g,-34,.03);for(const s of [-1,1])knot(g,onHead(s*68,42,.30),.178)},ties:[[68,42,.10,.085]]},
 {still(g){sides(g,-62,1.1,-4);back(g,-20,.02)},swing:[[V(0,0,0),g=>fall(g,-.98)]]},
 {still(g){H.short(g);for(let i=0;i<5;i++)over(g,[[62-i*6,52,.03,.05,.03],[40-i*14,64,.16,.09,.07],[2-i*16,62,.19,.085,.065],[-38-i*12,44-i*5,.14,.012,.014]],{tone:1})}},
 {still(g){back(g,-34,.06,6);for(let i=0;i<58;i++){const e=-26+i%5*22+5*wave(i),a=64+(i*67.3)%232;if(e<66)bun(g,onHead(e>50?a*1.3:a,e,.05+.05*odd(i)),.098+.026*odd(i+7),.92+.14*odd(i),.55)}for(let i=0;i<9;i++)bun(g,onHead(-72+i*18,50+5*wave(i),.06),.088+.02*odd(i),1,.55)}},
 {still(g){sides(g,-34,.85);back(g,-26,-.01);bun(g,onHead(180,40,.13),.10)},swing:[[onHead(180,38,.26),g=>tail(g,V(0,0,0),V(0,-.78,-.20),.165,{count:7})]],ties:[[180,40,.13,.105]]},
 {still(g){sides(g,-30,.8);back(g,-34,-.01)},swing:[-1,1].map(s=>[onHead(s*94,-14,.10),g=>braid(g,V(0,0,0),s,.56,.088),s,-.60])},
 {still(g){sides(g,-22);back(g,-36,.14);for(let i=0;i<9;i++){const a=-76+i*19;over(g,[[a,48,.03,.07,.04],[a*.8,64,.16,.085,.065],[a*.55+4*wave(i),80,.42+.10*odd(i),.012,.014]],{tone:.94+.1*odd(i)})}for(let i=0;i<6;i++)over(g,[[120+i*24,40,.03,.08,.04],[122+i*23,56,.17,.085,.06],[124+i*22,64,.38,.012,.014]],{tone:.92})}},
 {still(g){sides(g,-20);back(g,-38,.13)}},
 {still(g){sides(g,-28,.8);back(g,-34,-.01)},swing:[-1,1].map(s=>[onHead(s*82,16,.10),g=>{ringlet(g,V(0,0,0),s,.66,.125);ringlet(g,V(-s*.06,-.02,-.14),s,.52,.105)}])},
 {still(g){sides(g,-30,.8);back(g,-34,.02);for(const s of [-1,1])knot(g,onHead(s*78,32,.28),.165)},ties:[[78,32,.10,.085]]},
 {still(g){sides(g,-32,.85);back(g,-34,-.01)},swing:[-1,1].map(s=>[onHead(s*80,28,.10),g=>tail(g,V(0,0,0),V(s*.16,-.76,-.02),.155,{bend:s*.07})]),ties:[[80,28,.11,.085]]},
 {still(g){sides(g,-30,1.1,4);back(g,-44,.10,5);for(let i=0;i<5;i++)over(g,[[-50+i*25,62,.02,.06,.04],[-40+i*24,76,.13,.09,.06],[-20+i*20,90,.17,.015,.015]],{tone:1})}},
 {still(g){sides(g,-62,1.1,-4);back(g,-20,.03,5)},swing:[[V(0,0,0),g=>fall(g,-.96,{wavy:.045})]]},
 {still(g){sides(g,-56,1.05,6);back(g,-50,.13);for(let i=0;i<7;i++){const a=114+i*22;over(g,[[a,8,.05,.08,.04],[a,-24,.08,.085,.045],[a+5*wave(i),-58,.24,.012,.014]],{tone:.92})}}},
 {still(g){sides(g,-36,.9);back(g,-36,-.01);bun(g,onHead(180,4,.10),.09)},swing:[[onHead(180,2,.22),g=>tail(g,V(0,0,0),V(.05,-.62,-.12),.15,{count:6})]],bow:[180,6,.28]},
 {still(g){sides(g,-50,1.1,12);back(g,-52,.17,6)}},
 {still(g){sides(g,-32,.8);back(g,-34,.0);for(const s of [-1,1])knot(g,onHead(s*62,46,.28),.165)},swing:[-1,1].map(s=>[onHead(s*84,22,.16),g=>tail(g,V(0,0,0),V(s*.07,-.50,0),.085,{count:5})]),ties:[[62,46,.10,.08]]},
 {still(g){sides(g,-60,1.1);back(g,-58,.08,9)}},
 {still(g){sides(g,-30,.8);back(g,-34,-.01)},swing:[-1,1].map(s=>[onHead(s*88,6,.14),g=>braid(g,V(0,0,0),s,.74,.096),s,-.78])},
 {still(g){for(const s of [-1,1])over(g,[[s*60,44,.02,.05,.03],[s*84,30,.07,.09,.05],[s*112,6,.07,.09,.05],[s*128,-26,.05,.012,.014]]);back(g,-46,.03)}},
 {still(g){sides(g,-44,.9);back(g,-30,-.01);knot(g,onHead(180,10,.24),.19)},swing:[-1,1].map(s=>[onHead(s*78,2,.06),g=>tail(g,V(0,0,0),V(s*.05,-.62,.05),.07,{count:4})])},
 {still(g){sides(g,-34,.85);back(g,-34,-.01);bun(g,onHead(180,74,.26),.15)},swing:[[onHead(180,64,.34),g=>tail(g,V(0,0,0),V(0,-.46,-.24),.085,{count:5})]],ties:[[180,76,.10,.09]]},
 {still(g){sides(g,-66,1.15,-4);back(g,-16,.03,3)},swing:[[V(0,0,0),g=>fall(g,-1.14,{wavy:.025,count:9,curl:.05})]]},
 {still(g){sides(g,-54,1.2,8);back(g,-54,.05)}}
];

const kept=new Map();
function shape(key,build,light,snug){
 let had=kept.get(key);if(had)return had;
 const g=gather(light);build(g);
 // Under a hat the locks lie flat on the skull.
 if(snug)for(let i=0;i<g.place.length;i+=3){
  if(g.kept.some(([from,to])=>i>=from&&i<to))continue;
  const [x,y,z]=[g.place[i]-middle.x,g.place[i+1]-middle.y,g.place[i+2]-middle.z],t=min(1,max(0,(y-.23)/.12)),far=Math.sqrt((x/size.x)**2+(y/size.y)**2+(z/size.z)**2),k=1+t*(min(1,1/far)-1);
  g.place[i]=x*k+middle.x;g.place[i+1]=y*k+middle.y;g.place[i+2]=z*k+middle.z
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(g.place,3));geo.setIndex(g.order);geo.computeVertexNormals();
 had={place:geo.attributes.position,normal:geo.attributes.normal,index:geo.index,shade:g.shade};kept.set(key,had);geo.dispose();return had
}

export function fineHair(kit,who){
 const {geo,mesh,batchLook,sculpt,ring,detail,compact}=kit,light=compact||!!detail?.lightCloth,{top,style,bang,color,cap,accents,tiara,customer,hero,look,costume}=who,
  hat=look[43]>=5,snug=!!(hat||costume||[1,2,3,6,7].includes(cap)||!cap&&!look[1]&&!tiara&&!customer&&hero!==1);
 const cut=cuts[style]||cuts[0],base=new T.Color(color),gleam=base.clone().lerp(new T.Color(0xffe6d2),.5),deep=base.clone().multiply(new T.Color(.80,.66,.86)),c=new T.Color();
 // The painted shade turns into a colour: below one towards the deep tone, above it towards the light one.
 const put=(p,key,build)=>{
  const m=mesh(p,geo('hair:'+key+(snug?'_':'')+':'+base.getHex(),()=>{
   const flat=snug&&!key.startsWith('swing'),had=shape(key+(light?'~':'')+(flat?'_':''),build,light,flat),g=new T.BufferGeometry(),tint=new Float32Array(had.shade.length*3);
   had.shade.forEach((s,i)=>{if(s<1)c.copy(deep).multiplyScalar(.72).lerp(base,max(0,(s-.45)/.55));else c.copy(base).lerp(gleam,min(1,(s-1)*2.2));c.toArray(tint,i*3)});
   g.setAttribute('position',had.place);g.setAttribute('normal',had.normal);g.setIndex(had.index);g.setAttribute('color',new T.BufferAttribute(tint,3));return g
  }),batchLook(),0,0,0);m.userData.tinted=true;return m
 };
 put(top,'cap',g=>scalp(g));
 put(top,'bang'+bang,bangs[bang]||bangs[0]);
 put(top,'cut'+style,cut.still);
 const silk=0xfff0d6,tie=(az,el,out,r)=>{const at=onHead(az,el,out),t=ring(top,at.x,at.y,at.z,r,.024,silk,false,20);t.quaternion.setFromUnitVectors(V(0,0,1),at.clone().sub(middle).normalize())};
 for(const [az,el,out,r] of cut.ties||[])for(const s of az===180?[1]:[-1,1])tie(s*az,el,out,r);
 if(cut.bow){const at=onHead(...cut.bow),b=group(top,at.x,at.y,at.z);b.rotation.y=PI;for(const s of [-1,1]){const m=sculpt(b,'ribbonKnot',silk,s*.09,0,0);m.scale.set(s*.30,.30,.30)}}
 for(const [i,[at,build,s=0,end]] of (cut.swing||[]).entries()){
  const p=group(top,at.x,at.y,at.z);put(p,'swing'+style+'.'+i,build);
  if(end){const t=ring(p,0,end+.03,0,.055,.02,silk,true,16);t.rotation.x=-PI/2}
  kit.batch(p);const long=!at.x&&!at.z&&!at.y;
  accents.push(t=>{p.rotation.z=(long?.012:.045)*sin(t*1.7+i*.8);p.rotation.x=(long?.014:.04)*cos(t*1.4+i+s)})
 }
}

