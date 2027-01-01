import * as T from './three.module.min.js';

// Rings are [height, width radius, depth radius, forward offset, fold depth].
// Shared seam vertices keep normals continuous around each garment.
export function surface(rows,segments,folds=0,woven=false){
 const points=[],indices=[],uv=[],stride=segments+(woven?1:0);
 const bottom=rows[0][0],height=rows.at(-1)[0]-bottom;
 for(const [j,[y,x,z=x,offset=0,depth=0]] of rows.entries()){
  for(let i=0;i<stride;i++){
   const t=(i%segments)*Math.PI*2/segments+(woven?Math.PI:0),pleat=folds*t;
   const wave=depth*(.83*Math.cos(pleat)+.17*Math.cos(2*pleat));
   points.push((x+wave)*Math.sin(t),y+wave*.25,offset+(z+wave)*Math.cos(t));
   if(woven)uv.push(i/segments*(folds?3:2),.5*(y-bottom)/height);
   if(!j||i===segments)continue;
   const a=(j-1)*stride+i,b=(j-1)*stride+(i+1)%stride;
   indices.push(a,b,a+stride,b,b+stride,a+stride)
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 if(woven){
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  // The UV seam is at the back. Average its two normals to keep lighting continuous.
  const n=geometry.attributes.normal,v=new T.Vector3(),w=new T.Vector3();
  for(let i=0;i<n.count;i+=stride){
   v.fromBufferAttribute(n,i).add(w.fromBufferAttribute(n,i+segments)).normalize();
   n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i+segments,v.x,v.y,v.z)
  }
 }
 return geometry
}
// In the Unity app every seam curves from ring to ring. Turned hems, which lie close together, keep their edge.
function smooth(rows){
 const full=rows.map(r=>[r[0],r[1],r[2]??r[1],r[3]||0,r[4]||0]),n=full.length;if(n<3)return full;
 const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),out=[full[0]];
 const slope=(i,k)=>{
  if(!i||i===n-1)return 0;
  const h0=gap(full[i],full[i-1])||1e-6,h1=gap(full[i+1],full[i])||1e-6,d0=(full[i][k]-full[i-1][k])/h0,d1=(full[i+1][k]-full[i][k])/h1;
  // No seam may bulge past the rings that give its size.
  return d0*d1<=0?0:2*d0*d1/(d0+d1)
 };
 for(let i=0;i<n-1;i++){
  const a=full[i],b=full[i+1],h=gap(a,b),steps=h>.035?Math.min(5,Math.ceil(h/.03)):1;
  for(let s=1;s<=steps;s++){
   const t=s/steps,t2=t*t,t3=t2*t;
   out.push(a.map((v,k)=>{const m0=i?slope(i,k):(b[k]-v)/(h||1),m1=i<n-2?slope(i+1,k):(b[k]-v)/(h||1);return (2*t3-3*t2+1)*v+(t3-2*t2+t)*h*m0+(3*t2-2*t3)*b[k]+(t3-t2)*h*m1}))
  }
 }
 return out
}
// Plain cloth is painted a little darker in its folds and where it meets the waist.
function shaded(g,rows,segments,folds,c){
 const base=new T.Color(c),n=g.attributes.position.count,tint=new Float32Array(n*3),q=new T.Color(),low=rows[0][0],high=rows.at(-1)[0];
 const shadow=base.clone().multiply(new T.Color(.62,.54,.70));
 for(let i=0;i<n;i++){
  const [y,,,,depth]=rows[i/segments|0],f=(y-low)/(high-low||1),valley=folds?(1-Math.cos(folds*(i%segments)*2*Math.PI/segments))/2*Math.min(1,depth/.012):0;
  q.copy(base).lerp(shadow,Math.min(1,.62*valley+.34*Math.max(0,(f-.72)/.28)));q.toArray(tint,i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(tint,3));return g
}
export function tailoring({fine,detail,batchLook,compact,geo,mesh,bar,ball,box}){
 const close=fine&&!!detail?.fine;
 function sew(p,c,rows,folds=0){
  const n=folds?folds*(compact?3:6):compact?12:24;
  const woven=!!c.map;
  if(close){
   const soft=smooth(rows),around=folds?Math.max(36,folds*10):rows.some(r=>r[1]>.2)?40:28,key=folds+':'+rows.join('|');
   if(woven||c.isMaterial)return mesh(p,geo('close:'+(woven?'w':'')+key,()=>surface(soft,around,folds,woven)),c,0,0,0);
   const m=mesh(p,geo('close:'+new T.Color(c).getHex()+':'+key,()=>shaded(surface(soft,around,folds),soft,around,folds,c)),batchLook(),0,0,0);
   m.userData.tinted=true;return m
  }
  const g=geo((woven?'woven:':'fabric:')+folds+':'+rows.join('|'),()=>surface(rows,n,folds,woven));
  return mesh(p,g,c,0,0,0)
 }
 function jacket(body,c,edge,premium){
  sew(body,c,premium?
   [[.502,.21],[.5,.288,.274],[.547,.286,.275],[.651,.273,.269],[.784,.276,.263],[.866,.267,.247],[.934,.167,.163],[.942,.012]]:
   [[.495,.19],[.49,.266,.25],[.529,.277,.261],[.55,.275,.261],[.595,.261,.255],[.64,.247,.247],[.778,.264,.24],[.872,.255,.219],[.932,.173,.152],[.94,.012]]);
  if(edge)sew(body,edge,[[.503,.275,.258],[.514,.281,.266],[.54,.276,.264]])
 }
 // A thin pleated coattail hanging from the waist, wide enough to read as cloth.
 function tail(p,c,length,width){
  return sew(p,c,[[-length,width*.5,.012,0,.006],[-length*.9,width*.86,.016,0,.009],[-length*.5,width*.94,.02,0,.009],[-.06,width*.8,.026,0,.006],[0,width*.55,.028]],4)
 }
 // Every cut keeps its hem at `radius`, where a set hangs its trim.
 function skirt(body,c,hem,top,bottom,radius,folds,cut=''){
  const y=f=>bottom+f*(top-bottom),r=radius,waist=[top,Math.min(.267,r-.05),.247,0,.002];
  if(cut==='bubble'){
   // Gathered at the hem, fullest just above it.
   sew(body,c,[[y(.02),r-.07,r*.9-.063,0,.006],[y(.16),r-.012,r*.9-.011,0,.017],[y(.36),r+.016,r*.9+.014,0,.021],[y(.62),r-.02,r*.9-.018,0,.017],[y(.86),r-.092,r*.9-.07,0,.008],waist],folds);
   sew(body,hem,[[bottom-.012,r-.09,r*.9-.081,0,.006],[bottom-.022,r-.055,r*.9-.05,0,.009],[y(.09),r-.032,r*.9-.029,0,.012],[y(.12),r-.06,r*.9-.054,0,.009]],folds);
   return
  }
  if(cut==='column'){
   sew(body,c,[[y(.02),r-.012,r*.9-.01,0,.005],[y(.35),r-.012,r*.9-.01,0,.004],[y(.72),.3,.276,0,.003],waist],folds);
   sew(body,hem,[[bottom+.01,r-.05,r*.9-.05],[bottom,r-.004,r*.9-.004,0,.006],[y(.085),r+.002,r*.9+.002,0,.006],[y(.1),r-.02,r*.9-.018,0,.005]],folds);
   return
  }
  // Turn the edge under the skirt so the lining is visible from below.
  const edge=[y(.15),r-.009,r*.90-.008,0,.018];
  if(cut==='mermaid')sew(body,c,[edge,[y(.2),r-.036,r*.9-.032,0,.017],[y(.34),.337,.3,0,.012],[y(.48),.293,.268,0,.005],[y(.78),.287,.267],waist],folds);
  else sew(body,c,[edge,[y(.22),r-.016,r*.9-.014,0,.017],[y(.45),r-.05,r*.90-.039,0,.013],[y(.77),r-.092,r*.90-.07,0,.008],[top,Math.min(.267,r-.1),.247,0,.002]],folds);
  sew(body,hem,[[bottom+.014,r-.053,r*.90-.06,0,.013],[bottom,r-.008,r*.90-.01,0,.018],[y(.07),r,r*.90,0,.019],edge],folds)
 }
 function shoes(shin,u,id,c,sole,accent){
  sew(shin,sole,[[-.275,.001,.001,.046],[-.274,.113,.15,.046],[-.259,.126,.17,.048],[-.226,.127,.17,.048],[-.219,.116,.161,.048]]);
  if(!compact)sew(shin,accent,[[-.257,.126,.171,.048],[-.252,.128,.172,.048],[-.247,.127,.171,.048]]);
  sew(shin,c,[[-.228,.125,.167,.048],[-.19,.124,.164,.05],[-.158,.118,.147,.045],[-.127,.103,.119,.023],[-.112,.096,.101,.012],[-.121,.076,.079]]);
  if(id===0||id===5||id>=12&&id%2){
   for(const d of [0,.031])bar(shin,[-.054,-.133-d,.155+d],[.054,-.133-d,.155+d],.011,sole);
   bar(shin,[u*.118,-.177,.069],[u*.113,-.142,-.022],.012,accent)
  }else if(id===2||id>=12&&id%2===0){
   for(const s of [-1,1])ball(shin,s*.04,-.149,.173,.045,.029,.025,accent,8).rotation.z=s*.39;
   ball(shin,0,-.149,.191,.022,.025,.021,sole,8)
  }else if(id===1){
   sew(shin,c,[[-.17,.112],[-.1,.106],[.008,.118],[.008,.078]]);
   sew(shin,sole,[[-.03,.118],[-.006,.119]]);
   box(shin,u*.058,-.057,.094,.049,.035,.024,accent)
  }
 }
 // Open sandals: a cushioned sole, the bare foot and a wide strap, some with a rosette.
 function sandals(shin,u,skin,rosette,c,sole,accent){
  sew(shin,accent,[[-.276,.001,.001,.046],[-.275,.108,.15,.046],[-.262,.116,.16,.047],[-.252,.114,.158,.047]]);
  sew(shin,sole,[[-.253,.115,.159,.047],[-.236,.114,.158,.047],[-.229,.1,.142,.047],[-.228,.001,.001,.047]]);
  ball(shin,0,-.207,.052,.086,.046,.128,skin,14);
  sew(shin,skin,[[-.21,.08,.088,.006],[-.15,.074,.078,.002],[-.09,.078,.082,-.002]]);
  sew(shin,c,[[-.232,.104,.05,.103,0],[-.2,.1,.049,.1,0],[-.166,.07,.043,.092,0],[-.153,.028,.034,.086,0],[-.152,.001,.001,.086,0]]);
  sew(shin,c,[[-.222,.098,.106,.012],[-.196,.096,.103,.01],[-.186,.088,.095,.008]]);
  if(!rosette){
   sew(shin,accent,[[-.204,.098,.047,.105,0],[-.202,.103,.052,.105,0],[-.184,.094,.05,.1,0],[-.182,.08,.044,.1,0]]);
   return
  }
  for(let i=0;i<5;i++){
   const t=i*Math.PI*.4;
   ball(shin,u*.012+.026*Math.sin(t),-.163+.02*Math.cos(t),.137,.02,.017,.013,sole,8)
  }
  ball(shin,u*.012,-.161,.147,.015,.014,.012,accent,8)
 }
 return {sew,jacket,skirt,tail,shoes,sandals}
}
