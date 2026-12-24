// Draw the pictures of Tổ Ấm from its own 3D models: one sheet of thumbnails for
// each shelf of the shop, one for doors and roofs, the three starter homes and
// the house in the lobby. Run it again after a model or a table row changes:
//   node scripts/build-nest-art.mjs [shelf …]
import {readFile} from 'node:fs/promises';
import {atlasPage,savePicture} from './atlas-page.mjs';

await atlasPage(async page=>{
await page.evaluate(async()=>{
 document.body.dataset.graphics='detail';
 const T=await import('/three.module.min.js'),{model}=await import('/nest-models.js'),{items,openings,roofs}=await import('/nest-data.js'),{paints,surroundings,hours}=await import('/nest-paint.js');
 const R=await import('/nest-rules.js'),B=await import('/nest-build.js'),V=await import('/nest-view.js');
 const cell=176,across=V.across,h=hours.sang,paint=paints(false);
 const make=(w,h)=>{const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(w,h);r.setClearColor(0,0);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;return r};
 const small=make(cell*2,cell*2),env=surroundings(small,'sang');
 // A high sun keeps the shadow of a thumbnail inside its own cell.
 const stage=(R0,c,ground,at=[.35,1.7,.6])=>{
  const s=new T.Scene();s.environment=env.texture;
  const sun=new T.DirectionalLight(h.sun,h.power);sun.position.set(...at).normalize().multiplyScalar(R0*4).add(c);sun.target.position.copy(c);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  const o=sun.shadow.camera;o.left=o.bottom=-R0*1.5;o.right=o.top=R0*1.5;o.near=.01;o.far=R0*10;sun.shadow.bias=-.0005;sun.shadow.normalBias=.01;s.add(sun,sun.target,new T.HemisphereLight(h.over,h.under,h.fill));
  if(ground!==undefined){const m=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.13}));m.position.y=ground;m.receiveShadow=true;s.add(m)}
  return s
 };
 const cover=(cam,box,yaw,pitch)=>{
  // Fit the eight corners of the box, not its ball, so that flat things fill the cell.
  const c=box.getCenter(new T.Vector3());let d=1;
  const dir=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));cam.position.copy(c).add(dir);cam.lookAt(c);cam.updateMatrixWorld();
  const inv=cam.matrixWorldInverse.clone(),t=Math.tan(cam.fov*Math.PI/360)*.94;
  for(let i=0;i<8;i++){const p=new T.Vector3(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).applyMatrix4(inv);d=Math.max(d,1+Math.max(Math.abs(p.x)/cam.aspect,Math.abs(p.y))/t+p.z)}
  cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);cam.updateMatrixWorld()
 };
 const sheet=(n,draw)=>{
  const out=document.createElement('canvas');out.width=across*cell;out.height=Math.ceil(n/across)*cell;const g=out.getContext('2d');g.imageSmoothingQuality='high';
  for(let i=0;i<n;i++){draw(i);g.drawImage(small.domElement,i%across*cell,Math.floor(i/across)*cell,cell,cell)}
  return out.toDataURL('image/webp',.86)
 };
 const built=(home,{roof=true,f=1}={})=>{
  const g=new T.Group(),lot=R.lotOf(1);
  for(let i=0;i<f;i++){const rooms=R.roomsOf(home,i,lot);g.add(B.buildWalls(home,i,rooms,{tall:()=>true,paint,low:false}),B.buildFloor(home,i,{paint,low:false}));if(roof)g.add(B.buildRoof(home,i,rooms,{paint,low:false}))}
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g
 };
 window.shelf=cat=>{
  const ids=V.shelves[cat];
  return sheet(ids.length,i=>{
   const it=items[ids[i]],g=model(ids[i],0),box=new T.Box3();for(const k in g){g[k].boundingBox??(g[k].computeBoundingBox());box.union(g[k].boundingBox)}
   const c=box.getCenter(new T.Vector3()),r=Math.max(.2,box.getSize(new T.Vector3()).length()/2),s=stage(r,c,it.kind==='w'||it.kind==='c'?undefined:0),cam=new T.PerspectiveCamera(22,1,.02,90);
   for(const k in g){const m=new T.Mesh(g[k],paint[k]);m.castShadow=k==='solid';m.receiveShadow=true;s.add(m)}
   cover(cam,box,it.kind==='w'?.4:.6,it.kind==='r'?.85:it.kind==='w'?.2:.42);small.render(s,cam)
  })
 };
 window.build=()=>sheet(V.buildCells.length,i=>{
  const key=V.buildCells[i],n=Number(key.slice(1)),cam=new T.PerspectiveCamera(22,1,.02,90),door=key[0]==='o',form=door&&openings[n];
  const home=R.draft(({room,open,line,home})=>{if(door)line(-1,0,2,0,8,8);else{room(-3,-2,3,2,0,0,0);open(0,2,0,1);open(-2,2,0,7);open(3,-1,1,7);home.roof=[n,[0,3,8,2,1,6,5][n]??0]}});
  if(door)R.setWall(home,0,0,0,0,{o:n});
  const g=built(home,{roof:!door}),box=door?new T.Box3(new T.Vector3(-.35,form.door?-.05:.55,-.2),new T.Vector3(1.35,form.door?2.45:2.35,.25)):new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),s=stage(door?2.2:7,c,0);
  s.add(g);cover(cam,box,door?.3:.62,door?.08:.4);small.render(s,cam)
 });
 // A whole home: its roof on for the lobby, or open from above for the first choice.
 const whole=(home,w,high,o)=>{
  const r=make(w*2,high*2),env2=surroundings(r,'sang'),s=stage(o.reach,new T.Vector3(0,1,0),o.lawn?undefined:-.05,o.lawn?h.at:undefined);s.environment=env2.texture;
  if(o.lawn)s.add(B.buildIsland(home,1,{paint,low:false}));
  const lot=R.lotOf(1),rooms=R.roomsOf(home,0,lot);
  const walls=B.buildWalls(home,0,rooms,{tall:w=>o.roof||!(w.d?rooms.where.get(R.cell(w.x-1,w.z))?.inside&&!rooms.where.get(R.cell(w.x,w.z))?.inside:rooms.where.get(R.cell(w.x,w.z-1))?.inside&&!rooms.where.get(R.cell(w.x,w.z))?.inside),paint,low:false});
  s.add(walls,B.buildFloor(home,0,{paint,low:false}));if(o.roof)s.add(B.buildRoof(home,0,rooms,{paint,low:false}));
  for(const it of home.items){
   const g=model(it.id,it.c),b=new T.Group();for(const k in g){const m=new T.Mesh(g[k],paint[k]);m.castShadow=k==='solid';m.receiveShadow=true;b.add(m)}
   b.position.set(it.x,it.y+R.groundAt(home,0,it.x,it.z)+(items[it.id].kind==='r'?.006:0),it.z);b.rotation.y=it.r*Math.PI/180;b.scale.setScalar(it.s/100);s.add(b)
  }
  const cam=new T.PerspectiveCamera(20,w/high,.1,200);cover(cam,o.box,o.yaw,o.pitch);r.render(s,cam);
  const out=document.createElement('canvas');out.width=w;out.height=high;const g=out.getContext('2d');g.imageSmoothingQuality='high';
  if(o.sky){const q=g.createLinearGradient(0,0,0,high);q.addColorStop(0,'#9bd6f8');q.addColorStop(1,'#e3f4fd');g.fillStyle=q;g.fillRect(0,0,w,high)}
  if(o.vivid)g.filter='saturate(1.45) contrast(1.08)';
  g.drawImage(r.domElement,0,0,w,high);r.dispose();return out.toDataURL('image/webp',.88)
 };
 window.start=i=>whole(R.decode(R.packs[i].plan,{level:1}),840,600,{lawn:true,sky:true,reach:11,yaw:.62,pitch:.66,box:new T.Box3(new T.Vector3(-6.2,0,-4.6),new T.Vector3(6.2,1.6,5))});
 // The cottage of the lobby is a small home of its own.
 window.house=()=>whole(R.draft(({room,open,put,home})=>{
  room(-3,-2,2,2,0,0,5);open(-1,2,0,3);open(-3,2,0,8);open(1,2,0,8);open(2,-1,1,11);
  put('sakura',-3.7,1.2,0,{s:120});put('flowerbed',-2.1,2.45);put('flowerbed',1.4,2.45);put('postlamp',.35,2.9);put('mailbox',-1.6,3.5);put('stones',-.5,2.7);put('stones',-.45,3.5,90);
  put('topiary',2.6,2.3);for(const x of [-3.6,-2.6])put('fence',x,3.8);for(const x of [.9,1.9,2.9])put('fence',x,3.8);home.roof=[0,0]
 }),480,400,{roof:true,vivid:true,reach:7,yaw:.5,pitch:.3,box:new T.Box3(new T.Vector3(-4,0,-2.2),new T.Vector3(3.2,4,3.9))})
});
const save=async(name,url)=>{await savePicture(name,url);console.log(name,Math.round((await readFile('public/art/'+name+'.webp')).length/1024)+' KB')};
const shelves=await page.evaluate(async()=>Object.keys((await import('/nest-view.js')).shelves)),want=process.argv.slice(2),all=!want.length;
for(const cat of shelves)if(all||want.includes(cat))await save('nest-'+cat,await page.evaluate(c=>window.shelf(c),cat));
if(all||want.includes('build'))await save('nest-build',await page.evaluate(()=>window.build()));
for(const i of [0,1,2])if(all||want.includes('start'))await save('nest-start'+i,await page.evaluate(n=>window.start(n),i));
if(all||want.includes('house'))await save('nest-house',await page.evaluate(()=>window.house()))
},{webgl:true});
