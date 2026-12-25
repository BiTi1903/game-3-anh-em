// Draw the pictures of the top-up shop, one sheet of 4 × 2 cells in the order
// of `art` in public/topup-shop.js. Run it again after a change here:
//   node scripts/build-topup-art.mjs
import {atlasPage,savePicture} from './atlas-page.mjs';

await atlasPage(async page=>{
 const url=await page.evaluate(async()=>{
  const T=await import('/three.module.min.js'),{RoundedBoxGeometry}=await import('/rounded.js');
  const cell=320,big=cell*2;
  const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  r.setSize(big,big);r.setClearColor(0,0);r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.12;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  // What the gems and the metal mirror: a violet night with bright windows.
  const sky=new T.Scene(),wall=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);sky.add(m)};
  sky.background=new T.Color(0x9fb4f2);
  wall(0xffffff,7,-7,8,7,6,6);wall(0xfff0d0,4,8,5,4,3,8);wall(0xffd0f4,3,0,3,-9,12,4);wall(0x2a1e6a,1,0,-9,0,30,30);wall(0x7fe9ff,3,6,1,-7,3,7);wall(0x3a55c8,1,-9,-1,-2,8,8);
  const gen=new T.PMREMGenerator(r),env=gen.fromScene(sky,.02).texture;
  const mat=(color,o={})=>new T.MeshPhysicalMaterial({color,roughness:.5,metalness:0,envMapIntensity:.75,...o});
  const gold=mat(0xffc23a,{metalness:.5,roughness:.27,envMapIntensity:1.15,emissive:0x7a4300,emissiveIntensity:.35}),silver=mat(0xd8e4ff,{metalness:.85,roughness:.25,envMapIntensity:1.2});
  const wood=mat(0xa8622f,{roughness:.62}),darkWood=mat(0x6b3a1e,{roughness:.7}),blue=mat(0x3f7fe0,{roughness:.36,clearcoat:.6}),violet=mat(0x7a45d6,{roughness:.34,clearcoat:.7}),velvet=mat(0x8b4bd0,{roughness:.85,sheen:1,sheenColor:new T.Color(0xf0b8ff),sheenRoughness:.4});
  const pink=mat(0xff7fae,{roughness:.4,clearcoat:.5}),cream=mat(0xfff6e2,{roughness:.6}),red=mat(0xe8476b,{roughness:.4,clearcoat:.5});
  let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  // A brilliant: table, crown, girdle and point, every facet flat.
  const facets=(n,rows)=>{
   const pos=[],col=[],ring=([rad,y,off])=>Array.from({length:n},(_,i)=>{const a=(i+off)/n*Math.PI*2;return new T.Vector3(Math.cos(a)*rad,y,Math.sin(a)*rad)});
   const top=new T.Color(0x86ecff),mid=new T.Color(0x1fa6ff),low=new T.Color(0x0f49d6),c=new T.Color();
   const tri=(a,b,d)=>{const y=(a.y+b.y+d.y)/3;y>.02?c.copy(mid).lerp(top,Math.min(1,y/.38)):c.copy(mid).lerp(low,Math.min(1,-y/.7));c.offsetHSL(0,0,(rnd()-.5)*.2);for(const p of [a,b,d]){pos.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b)}};
   const rings=rows.map(ring),cap=new T.Vector3(0,rows[0][1],0),tip=new T.Vector3(0,-.92,0);
   for(let i=0;i<n;i++){const j=(i+1)%n;tri(cap,rings[0][j],rings[0][i]);tri(tip,rings.at(-1)[i],rings.at(-1)[j]);
    for(let k=1;k<rings.length;k++){const u=rings[k-1],d=rings[k];tri(u[i],u[j],d[i]);tri(u[j],d[j],d[i])}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g
  };
  const cut=facets(8,[[.56,.42,0],[.86,.22,.5],[1,.02,0],[.98,-.06,0]]),stone=new T.MeshPhysicalMaterial({vertexColors:true,flatShading:true,roughness:.07,metalness:.3,envMapIntensity:.95,clearcoat:1,clearcoatRoughness:.03,emissive:0x0a6fe0,emissiveIntensity:.2});
  const mesh=(g,m,x=0,y=0,z=0,s=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;return o};
  const gem=(x,y,z,s=.3,rx,rz)=>{const o=mesh(cut,stone,x,y,z,s);o.rotation.set(rx??(rnd()-.5)*1.5,rnd()*6,rz??(rnd()-.5)*1.5);return o};
  // A stone lying on the floor rests on its girdle and its point.
  const lying=(x,z,s,turn=0)=>{const g=new T.Group(),o=mesh(cut,stone,0,0,0,s);o.rotation.set(0,rnd()*6,.83);g.add(o);g.position.set(x,s*.69,z);g.rotation.y=turn;return g};
  const coin=(x,y,z,s=.24,rx=0,rz=0)=>{const g=new T.Group();g.add(mesh(new T.CylinderGeometry(s,s,s*.24,36),gold),mesh(new T.CylinderGeometry(s*.72,s*.72,s*.3,5),gold));g.position.set(x,y,z);g.rotation.set(rx,rnd()*6,rz);return g};
  const heap=(n,w,h,d,y,s=.27)=>{const g=new T.Group();for(let i=0;i<n;i++){const a=rnd()*6.3,q=Math.sqrt(rnd()),x=Math.cos(a)*q*w,z=Math.sin(a)*q*d;g.add(gem(x,y+h*(1-q*q)*(.72+rnd()*.42),z,s*(.82+rnd()*.42)))}return g};
  const box=(w,h,d,m,x,y,z,q=.05)=>mesh(new RoundedBoxGeometry(w,h,d,4,q),m,x,y,z);
  function chest(body,trim,{fill,high,scale=1,lock=trim}){
   const g=new T.Group(),W=1.9,H=.86,D=1.24;
   g.add(box(W,H,D,body,0,H/2,0,.09),box(W+.09,.15,D+.09,trim,0,H-.04,0,.05),box(W+.09,.15,D+.09,trim,0,.09,0,.05));
   for(const x of [-.78,.78])g.add(box(.17,H+.03,D+.08,trim,x,H/2,0,.04));
   // The lid is half a barrel that stands open behind.
   const lid=new T.Group(),half=new T.CylinderGeometry(D/2,D/2,W,30,1,false,0,Math.PI).rotateZ(Math.PI/2),shell=mesh(half,body);shell.rotation.x=0;lid.add(shell);
   for(const x of [-.78,.78]){const b=mesh(new T.CylinderGeometry(D/2+.045,D/2+.045,.17,30,1,false,0,Math.PI).rotateZ(Math.PI/2),trim,x,0,0);lid.add(b)}
   lid.add(box(W+.09,.12,D+.09,trim,0,0,0,.04),box(W-.2,.05,D-.2,velvet,0,-.06,0,.02));lid.rotation.x=-1.28;lid.position.set(0,H+.52,-D/2-.2);g.add(lid);
   g.add(box(.34,.4,.12,lock,0,H-.1,D/2+.05,.05));g.add(mesh(new T.SphereGeometry(.07,16,12),darkWood,0,H-.08,D/2+.12));
   g.add(heap(fill,W*.43,high,D*.4,H-.02));g.scale.setScalar(scale);return g
  }
  function pouch(full){
   const g=new T.Group(),pts=[[0,0],[.5,.01],[.78,.16],[.9,.44],[.82,.74],[.58,.98],[.4,1.08],[.44,1.16],[.62,1.32]].map(([x,y])=>new T.Vector2(x*full,y)),geo=new T.LatheGeometry(new T.SplineCurve(pts).getPoints(40),64),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(z,x),k=1+.05*Math.sin(a*9)*Math.min(1,Math.max(0,(y-.45)/.5));p.setX(i,x*k);p.setZ(i,z*k)}
   geo.computeVertexNormals();const m=velvet.clone();m.side=T.DoubleSide;g.add(mesh(geo,m));
   const cord=mesh(new T.TorusGeometry(.415*full,.055,12,40).rotateX(Math.PI/2),gold,0,1.08,0);g.add(cord,heap(Math.round(12*full),.42*full,.24,.42*full,1.2,.22));
   g.add(mesh(new T.CylinderGeometry(.2,.2,.05,32).rotateX(Math.PI/2),gold,0,.52,.9*full),gem(0,.52,.95*full,.13,Math.PI/2,0));return g
  }
  function present(){
   const g=new T.Group();g.add(box(1.5,1,1.5,pink,0,.5,0,.09),box(1.64,.3,1.64,red,0,1.08,0,.08),box(.3,1.02,1.53,cream,0,.5,0,.03),box(1.53,1.02,.3,cream,0,.5,0,.03),box(.32,.32,1.67,cream,0,1.08,0,.03),box(1.67,.32,.32,cream,0,1.08,0,.03));
   for(const s of [-1,1]){const loop=mesh(new T.TorusGeometry(.27,.095,14,34),cream,s*.27,1.45,0);loop.scale.set(1.15,.82,1.3);loop.rotation.z=s*.5;g.add(loop)}
   g.add(mesh(new T.SphereGeometry(.15,20,14),cream,0,1.34,0));g.add(lying(1.12,.62,.33),lying(.72,1.12,.27,1),lying(-1.05,.8,.29,2),coin(-.62,.05,1.18,.27),coin(-.5,.13,1.12,.27,.1),coin(1.2,.26,-.02,.27,1.2,.3));return g
  }
  function card(){
   const g=new T.Group(),plate=new T.Group();plate.add(box(1.62,2.06,.16,violet,0,0,0,.08),box(1.72,2.16,.1,gold,0,0,-.03,.05),box(1.3,1.02,.05,cream,0,-.36,.08,.02));
   for(let i=0;i<12;i++)plate.add(box(.22,.2,.04,i===6?gold:i<6?blue:mat(0xd9cdf0,{roughness:.6}),-.45+i%4*.3,-.06-Math.floor(i/4)*.3,.115,.018));
   for(const x of [-.42,.42])plate.add(mesh(new T.TorusGeometry(.13,.045,12,28).rotateY(Math.PI/2),gold,x,1.06,0));
   const big=gem(0,.56,.17,.36,1.35,0);big.rotation.set(1.3,0,0);plate.add(big);plate.rotation.set(-.16,-.2,.05);plate.position.set(0,1.1,0);g.add(plate,lying(-.86,.66,.33),lying(.92,.6,.36,1),lying(.36,.86,.24,2));return g
  }
  const scenes=[
   ()=>present(),()=>card(),
   ()=>{const g=new T.Group();g.add(lying(.02,-.35,.66,1.35),lying(-.66,.42,.44,.4),lying(.72,.36,.46,2.5));return g},
   ()=>{const g=pouch(.92);g.add(lying(.9,.62,.27),lying(-.8,.78,.24,2));return g},
   ()=>{const g=pouch(1.16);g.add(lying(1.12,.62,.3),lying(-1.02,.82,.3,2),lying(.5,1.22,.26,1),lying(-.42,1.24,.22,3),coin(.98,.05,-.02+1.1,.25));return g},
   ()=>{const g=chest(wood,gold,{fill:34,high:.42});g.add(lying(1.18,.86,.28),lying(-1.02,1,.27,2));return g},
   ()=>{const g=chest(blue,silver,{fill:44,high:.62,lock:gold});g.add(lying(1.24,.82,.31),lying(-1.12,.94,.33,2),lying(.52,1.18,.27,1),lying(-.42,1.2,.24,1),coin(1,.06,1.2,.24));return g},
   ()=>{const g=chest(violet,gold,{fill:64,high:.95});g.add(lying(1.32,.74,.36),lying(-1.24,.84,.38,2),lying(.66,1.2,.33,1),lying(-.5,1.24,.31,1),lying(.08,1.3,.24),lying(1.56,.2,.27,3),lying(-1.52,.22,.29,1));
    for(const [x,y,z] of [[1.16,.05,1.24],[1.2,.12,1.2],[1.62,.05,.66],[-1.08,.05,1.36],[-1.56,.05,.72],[-1.52,.12,.68]])g.add(coin(x,y,z,.26,.04));g.add(coin(-.95,1.02,.45,.26,1,.4),coin(.9,1.04,.42,.26,1.1,-.5));return g}
  ];
  const out=document.createElement('canvas');out.width=cell*4;out.height=cell*2;const c=out.getContext('2d');c.imageSmoothingQuality='high';
  scenes.forEach((make,i)=>{
   seed=77+i*13;
   const s=new T.Scene(),g=make();s.environment=env;s.add(g);
   const sun=new T.DirectionalLight(0xfff2dc,2.5);sun.position.set(-1.7,7,2.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:16});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;
   const rim=new T.DirectionalLight(0xd9b6ff,1.5);rim.position.set(4,3,-4);s.add(sun,rim,new T.HemisphereLight(0xe8e4ff,0x7b5cc0,.9));
   const ground=new T.Mesh(new T.PlaneGeometry(30,30).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.3,color:0x1c1040}));ground.receiveShadow=true;s.add(ground);
   const cam=new T.PerspectiveCamera(24,1,.1,60),b=new T.Box3().setFromObject(g),mid=b.getCenter(new T.Vector3()),dir=new T.Vector3(.34,.5,1).normalize();
   cam.position.copy(mid).add(dir);cam.lookAt(mid);cam.updateMatrixWorld();
   const inv=cam.matrixWorldInverse.clone(),t=Math.tan(12*Math.PI/180)*.9,v=new T.Vector3();let dist=1,lo=new T.Vector2(9,9),hi=new T.Vector2(-9,-9);
   const each=fn=>g.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let k=0;k<p.count;k+=3)fn(v.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld))});
   g.updateMatrixWorld(true);each(p=>{p.applyMatrix4(inv);lo.min(p);hi.max(p)});
   const right=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1),cx=(lo.x+hi.x)/2,cy=(lo.y+hi.y)/2;
   each(p=>{p.applyMatrix4(inv);dist=Math.max(dist,1+Math.max(Math.abs(p.x-cx),Math.abs(p.y-cy))/t+p.z)});
   cam.position.copy(mid).addScaledVector(right,cx).addScaledVector(up,cy).addScaledVector(dir,dist);cam.updateMatrixWorld();
   r.render(s,cam);c.drawImage(r.domElement,i%4*cell,Math.floor(i/4)*cell,cell,cell)
  });
  return out.toDataURL('image/webp',.9)
 });
 await savePicture('topup',url)
},{webgl:true});
