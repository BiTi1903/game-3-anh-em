// Draw the pictures of Tổ Ấm from its own 3D models: one sheet of thumbnails for
// each shelf of the shop, one for doors and roofs, one for papers and floors,
// the three starter homes and the house in the lobby. A collection of Kho báu also gets a banner. Run it
// again after a model or a table row changes:
// The grand homes are photographed by day and by night on their own island.
//   node scripts/build-nest-art.mjs [shelf … | picks | bridges | build | skins | paths | set-<collection> | manor-<home> …]
import {readFile} from 'node:fs/promises';
import {atlasPage,savePicture} from './atlas-page.mjs';

await atlasPage(async page=>{
await page.evaluate(async()=>{
 document.body.dataset.graphics='detail';
 const T=await import('/three.module.min.js'),{model}=await import('/nest-models.js'),{items,openings,roofs}=await import('/nest-data.js'),{paints,surroundings,hours}=await import('/nest-paint.js');
 const {bodyOf,boundsOf,stir,glare}=await import('/nest-motion.js'),{loadClay}=await import('/nest-sculpt.js'),{sets}=await import('/nest-treasure.js');await loadClay();
 const {kit}=await import('/nest-kit.js');
 const R=await import('/nest-rules.js'),B=await import('/nest-build.js'),V=await import('/nest-view.js');
 const cell=176,h=hours.sang,paint=paints(false),wide=cat=>sets.some(q=>q.id===cat)?[V.rareAcross,232]:[V.across,cell];
 const body=(id,colour=0,t=1.3)=>{const b=bodyOf(model(id,colour),k=>paint[k]);stir(b,t);return b};
 const make=(w,h)=>{const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(w,h);r.setClearColor(0,0);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;return r};
 const small=make(464,464),env=surroundings(small);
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
 const sheet=(n,draw,[across,cell]=wide(''))=>{
  const out=document.createElement('canvas');out.width=across*cell;out.height=Math.ceil(n/across)*cell;const g=out.getContext('2d');g.imageSmoothingQuality='high';
  for(let i=0;i<n;i++){draw(i);g.drawImage(small.domElement,i%across*cell,Math.floor(i/across)*cell,cell,cell)}
  return out.toDataURL('image/webp',.86)
 };
 const built=(home,{roof=true,f=1}={})=>{
  const g=new T.Group(),lot=R.lotOf(1),all=Array.from({length:f},(_,i)=>R.roomsOf(home,i,lot));
  for(let i=0;i<f;i++){const rooms=all[i];g.add(B.buildWalls(home,i,rooms,{tall:()=>true,paint,low:false}),B.buildFloor(home,i,{paint,low:false}));if(roof)g.add(B.buildRoof(home,i,all,{paint,low:false}))}
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g
 };
 window.shelf=cat=>{
  const ids=V.shelves[cat];
  return sheet(ids.length,i=>{
   const it=items[ids[i]],box=boundsOf(model(ids[i],0)),c=box.getCenter(new T.Vector3()),r=Math.max(.2,box.getSize(new T.Vector3()).length()/2),s=stage(r,c,it.kind==='w'||it.kind==='c'?undefined:0),cam=new T.PerspectiveCamera(22,1,.02,90);
   glare(.35);s.add(body(ids[i]));cover(cam,box,it.kind==='w'?.4:.6,it.kind==='r'?.85:it.kind==='w'?.2:.42);small.render(s,cam)
  },wide(cat))
 };
 window.bridges=async()=>{
  const {bridge,crossing}=await import('/nest-street.js'),{bridges}=await import('/nest-data.js');
  const ids=Object.keys(bridges),out=document.createElement('canvas'),w=400,h=200;out.width=w*2;out.height=h*Math.ceil(ids.length/2);
  const g=out.getContext('2d');
  for(const [i,id] of ids.entries()){
   const span=crossing(1,1,1,id,id),mesh=bridge(span,paint),cam=new T.PerspectiveCamera(20,1,.02,90);
   const c=new T.Vector3((span.from+span.to)/2,id==='city'?1:.35,span.z),s=stage(6,c);
   s.add(mesh);cam.position.copy(c).add(new T.Vector3(6,14,29));cam.lookAt(c);small.render(s,cam);
   g.drawImage(small.domElement,0,116,464,232,i%2*w,Math.floor(i/2)*h,w,h)
  }
  return out.toDataURL('image/webp',.93)
 };
 window.build=()=>sheet(V.buildCells.length,i=>{
  const key=V.buildCells[i],n=Number(key.slice(1)),cam=new T.PerspectiveCamera(22,1,.02,90),door=key[0]==='o',form=door&&openings[n];
  const home=R.draft(({room,open,line,home})=>{if(door)line(-1,0,2,0,8,8);else{room(-3,-2,3,2,0,0,0);open(0,2,0,1);open(-2,2,0,7);open(3,-1,1,7);home.roof=[n,[0,3,8,2,1,6,5,3,0,0,6,2][n]??0]}});
  if(door)R.setWall(home,0,0,0,0,{o:n});
  const g=built(home,{roof:!door}),box=door?new T.Box3(new T.Vector3(-.35,form.door?-.05:.55,-.2),new T.Vector3(1.35,form.door?2.45:2.35,.25)):new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),s=stage(door?2.2:7,c,0);
  s.add(g);cover(cam,box,door?.3:.62,door?.08:.4);small.render(s,cam)
 });
 // Papers, floors and grounds, flat. A tall paper shows its busy lower half.
 window.finishes=async()=>{
  const S=await import('/nest-skins.js'),wide=V.skinAcross,w=144,high=88,out=document.createElement('canvas');out.width=wide*w;out.height=Math.ceil(V.skinCells.length/wide)*high;const g=out.getContext('2d');g.imageSmoothingQuality='high';
  V.skinCells.forEach((key,i)=>{const c=S.skinCanvas(key),N=c.width,tallOne=S.tallPaper(key),part=tallOne?N:key[0]==='f'?N*.72:N*.56,x=i%wide*w,y=Math.floor(i/wide)*high;g.drawImage(c,0,tallOne?N*.34:0,part,part*high/w,x,y,w,high)});
  return out.toDataURL('image/webp',.86)
 };
 // Every surface of a way, bent over a lawn. The first one shows how it changes with the home.
 window.paths=async()=>{
  const P=await import('/nest-paths.js'),{layPath}=await import('/nest-lanes.js'),{skinMaterial}=await import('/nest-skins.js'),wide=V.pathAcross,w=216,high=132,out=document.createElement('canvas'),r=make(w*2,high*2),env2=surroundings(r),yard={X:-20,Z:-20,at:()=>0};
  out.width=wide*w;out.height=Math.ceil(P.paths.length/wide)*high;const g=out.getContext('2d');g.imageSmoothingQuality='high';r.toneMappingExposure=.82;
  P.paths.forEach((q,i)=>{
   const s=stage(4,new T.Vector3()),lot=R.lotOf(9),cells=new Map(),draw=(a,b,id)=>P.stroke(cells,lot,a,b,1.5,id),k=kit(5),lane=new T.Group(),at=[{x:-3,z:1.1},{x:-.9,z:.5},{x:.9,z:-.5},{x:3,z:-1.1}];s.environment=env2.texture;
   const lawn=new T.Mesh(new T.PlaneGeometry(12,12).rotateX(-Math.PI/2),skinMaterial('g0',false));lawn.geometry.attributes.uv.array.forEach((v,n,a)=>{a[n]=v*6});lawn.position.y=-.05;lawn.receiveShadow=true;s.add(lawn);
   for(let n=0;n<3;n++)draw(at[n],at[n+1],i||[1,6,13][n]);
   layPath(lane,k,cells,yard,{});s.add(lane,bodyOf(k.finish(),key=>paint[key]));
   const cam=new T.PerspectiveCamera(20,w/high,.1,60);cam.position.set(0,8.4,6);cam.lookAt(0,0,0);r.render(s,cam);g.drawImage(r.domElement,i%wide*w,Math.floor(i/wide)*high,w,high)
  });
  r.dispose();return out.toDataURL('image/webp',.86)
 };
 // A whole home: its roof on for the lobby, or open from above for the first choice.
 const whole=(home,w,high,o)=>{
  const r=make(w*2,high*2),env2=surroundings(r),s=stage(o.reach,new T.Vector3(0,1,0),o.lawn?undefined:-.05,o.lawn?h.at:undefined);s.environment=env2.texture;
  if(o.lawn)s.add(B.buildIsland(home,1,{paint,low:false}));
  const lot=R.lotOf(1),rooms=R.roomsOf(home,0,lot);
  const walls=B.buildWalls(home,0,rooms,{tall:w=>o.roof||!(w.d?rooms.where.get(R.cell(w.x-1,w.z))?.inside&&!rooms.where.get(R.cell(w.x,w.z))?.inside:rooms.where.get(R.cell(w.x,w.z-1))?.inside&&!rooms.where.get(R.cell(w.x,w.z))?.inside),paint,low:false});
  s.add(walls,B.buildFloor(home,0,{paint,low:false}));if(o.roof)s.add(B.buildRoof(home,0,[rooms],{paint,low:false}));
  for(const it of home.items){
   const b=body(it.id,it.c);
   b.position.set(it.x,it.y+R.groundAt(home,0,it.x,it.z)+(items[it.id].kind==='r'?.006:0),it.z);b.rotation.y=it.r*Math.PI/180;b.scale.setScalar(it.s/100);s.add(b)
  }
  const cam=new T.PerspectiveCamera(20,w/high,.1,200);cover(cam,o.box,o.yaw,o.pitch);r.render(s,cam);
  const out=document.createElement('canvas');out.width=w;out.height=high;const g=out.getContext('2d');g.imageSmoothingQuality='high';
  if(o.sky){const q=g.createLinearGradient(0,0,0,high);q.addColorStop(0,'#9bd6f8');q.addColorStop(1,'#e3f4fd');g.fillStyle=q;g.fillRect(0,0,w,high)}
  if(o.vivid)g.filter='saturate(1.45) contrast(1.08)';
  g.drawImage(r.domElement,0,0,w,high);r.dispose();return out.toDataURL('image/webp',.88)
 };
 // The banner of a collection: its best pieces on one stage, in its own light.
 // [piece, x, z, turn, size, height]
 const casts={
  ngot:[['khouse',-2.7,-.9,28],['ktrain',.9,.1],['klolli',-1.1,-1.7,10,1.35],['kgum',3.3,-1.2,-20,1.1],['kdonut',-3.5,1.2,35],['kfount',3.4,.9,0,1.1],['kstool',-1.9,1.5],['kstool',2,2,0,1]],
  hoi:[['hwheel',.2,-2.1],['hcarousel',-2.7,-.2],['hship',2.9,-.7,-14],['hpop',.9,1.2,-18],['hballoon',-.75,.9],['hclaw',3.7,1.1,-32],['hbumper',-1.5,2,48]],
  bien:[['barch',-2.5,-1,16],['bdolphin',.6,.3],['bbed',3.5,-.7,-32],['bseahorse',-.2,-1.9,0,1.35],['bshell',-3.6,1.1,34],['bchest',2.6,1.5,-26],['bjelly',1.7,-1.2,0,1.2,2.3],['bjelly',-1,.2,0,.9,2.5],['bjelly',3.5,.8,0,1,2.4],['bcoral',-1.7,1.6,0,1.1]],
  tien:[['ttree',0,-1.5],['thouse',-2.8,-.4,26],['tuni',1.9,.9,-52],['tgate',3.4,-1,-24],['tmush',-1.3,1.5],['tbutter',2.6,1.3,0,1,2.7],['tjar',.1,1.9,0,2],['tswing',-3.7,1.4,46,.8]],
  trang:[['gmoon',0,-1.2],['gtree',-3,-.7],['gbed',3,.1,-52],['grabbit',-1.4,1.5,22],['gtable',1.2,1.7,0,.8],['gkeoquan',1.2,1.7,0,1,.42],['glan',2.6,-1.3,-10,1.1,2.5],['gcloud',-3.4,1.6]],
  phep:[['pdragon',0,-1],['pshelf',-2.9,-.9,22],['pclock',3.3,-.9,-22],['pmirror',1.9,-.2,-16],['pcauld',-1.5,1],['pbook',1.2,1.5,-12,1.7],['pcrystal',2.7,1.3,0,1.8]],
  bang:[['icastle',0,-1.1],['ithrone',-3.1,-.5,26],['ipiano',3.2,-.3,-38],['ibear',-1.7,1.2,20],['iswan',1.5,1.5,-48],['ilamp',2,-1.6],['ilamp',-1.9,-1.8,0,1.2],['ichair',-3.6,1.5,40]],
  rong:[['rdragon',0,-.6],['rthrone',-2.8,-.4,24],['rscreen',3,-1.1,-18],['rpillar',-1.7,-1.9,0,1.1],['rpillar',1.7,-1.9,0,1.1],['rdrum',2.4,.9],['rvase',-1.4,1.3],['rlan',-3.1,-.9,0,.9,2.6],['rlan',3.2,.2,0,.9,2.6],['rurn',2.4,.9,0,1,.76],['rvase',3.7,1.1,0,1]],
  sao:[['sgate',0,-1.5],['srocket',-2.8,-.9],['sufo',3,-.6],['srobot',-1.2,1.3,18,1.1],['sdesk',1.4,1.1,-16],['spod',-3.4,1.2,38],['splanet',2.4,-1.6,0,1,2.8]],
  thien:[['hpalace',0,-1.5],['hphoenix',-3,-.2,22],['hpeacock',3.1,-.1,-24],['hharp',-1.4,1.6,16],['hbath',1.5,1.7,-22],['hchand',-2.6,-1.9,0,.9,2.9]],
  lien:[['jpagoda',0,-1.5],['jgate',-2.95,-.25,24,.85],['jspring',3,-.1,-23],['jlotus',-2.6,1.45],['jbridge',-.4,1.55,12,.95],['jseat',1.92,1.45,-25],['jbell',2.46,-1.25,0,.83,2.4]],
  tinhvan:[['zxtemple',0,-1.7],['zxsolar',-3,0,18],['zxthrone',2.95,0,-24],['zxscope',-1.92,1.7,12],['zxdesk',.2,1.55],['zxgem',2,1.7],['zxmoon',-2.64,-1.65,0,.8,2.5]]
 };
 const heights={hoi:4.7,tien:4,phep:4,sao:4.1,thien:4.1,lien:4.27,tinhvan:4.6};
 window.banner=id=>{
  const set=sets.find(q=>q.id===id),W=900,H=500,r=make(W*2,H*2),env2=surroundings(r),s=stage(6.4,new T.Vector3(0,1,0),undefined,[-.5,1.25,.9]);s.environment=env2.texture;r.toneMappingExposure=.9;
  const pale=new T.Color(set.ink[0]),deep=new T.Color(set.ink[1]),floor=(y,k,c)=>{const m=new T.Mesh(new T.CylinderGeometry(5.3*k,5.4*k,.22,96),new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.05}));m.scale.z=.6;m.position.y=y;m.receiveShadow=true;s.add(m)};
  floor(-.11,1,pale.clone().lerp(deep,.2));floor(-.33,1.05,deep.clone().lerp(pale,.45));floor(-.55,1.1,deep);
  glare(.75);
  for(const [q,x,z,turn=0,size=1,y=0] of casts[id]){const b=body(q,0,2.1);b.position.set(x,y,z);b.rotation.y=turn*Math.PI/180;b.scale.setScalar(size);s.add(b)}
  const cam=new T.PerspectiveCamera(19,W/H,.1,200);cover(cam,new T.Box3(new T.Vector3(-4.3,-.2,-1.6),new T.Vector3(4.3,heights[id]||3.7,2)),0,.24);r.render(s,cam);
  const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d'),back=g.createRadialGradient(W/2,H*.42,20,W/2,H*.5,W*.62);g.imageSmoothingQuality='high';
  back.addColorStop(0,'#ffffff');back.addColorStop(.3,set.ink[0]);back.addColorStop(1,set.ink[1]);g.fillStyle=back;g.fillRect(0,0,W,H);
  for(let i=0;i<26;i++){const x=(i*271)%W,y=(i*137)%Math.round(H*.8),k=8+(i*53)%34;g.globalAlpha=.1+.1*(i%3);g.fillStyle='#fff';g.beginPath();g.arc(x,y,k,0,7);g.fill()}
  g.globalAlpha=1;g.filter='saturate(1.22) contrast(1.05)';g.drawImage(r.domElement,0,0,W,H);
  // Light spills over from the bright spots.
  const copy=document.createElement('canvas');copy.width=W/4;copy.height=H/4;copy.getContext('2d').drawImage(out,0,0,W/4,H/4);g.filter='blur(14px)';g.globalCompositeOperation='soft-light';g.globalAlpha=.5;g.drawImage(copy,0,0,W,H);
  r.dispose();r.forceContextLoss();return out.toDataURL('image/webp',.84)
 };
 window.start=i=>whole(R.decode(R.packs[i].plan,{level:1}),840,600,{lawn:true,sky:true,reach:11,yaw:.62,pitch:.66,box:new T.Box3(new T.Vector3(-6.2,0,-4.6),new T.Vector3(6.2,1.6,5))});
 // A grand home as a player sees it from the garden, with the real sky.
 window.manor=async(id,hour)=>{
  const {nestScene}=await import('/nest-scene.js'),{manors}=await import('/nest-manors.js'),m=manors[id],W=720,H=480,box=document.createElement('canvas');
  box.style='position:fixed;left:0;top:0;width:1080px;height:720px';document.body.append(box);
  const s=nestScene(box),look=manorLooks[id];s.load(R.decode(m.plan,{level:m.level}),m.level);s.setAir({hour,sky:'nang',season:'ha'},{now:true,calm:false});s.set({f:0,out:true});s.frameAll({yaw:.42,pitch:.2,dist:look[0],y:look[1],z:look[2],now:true});
  await new Promise(done=>setTimeout(done,4500));
  const shot=s.photo(1.4),out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');g.imageSmoothingQuality='high';g.filter=hour==='toi'?'brightness(1.22) saturate(1.1)':'saturate(1.2) contrast(1.05)';g.drawImage(shot,0,0,W,H);
  s.dispose?.();box.remove();return out.toDataURL('image/webp',.84)
 };
 // How far the camera stands, how high and how far in front it looks.
 const manorLooks={kinh:[34,2.6,-.5],colau:[47,6,0],phale:[47,6,0],hoanggia:[56,6.4,0],nganha:[52,5.4,0],longcung:[62,8.4,0],thiencung:[66,8.6,0]};
 // The home on the button of Tổ Ấm: the finest one a player can build, a palace
 // on the clouds with golden domes. Each wing is a room of its own, so that it
 // gets a dome of its own.
 window.house=()=>{
  const W=600,H=500,lot=R.lotOf(10),r=make(W*2,H*2),env2=surroundings(r),s=stage(12,new T.Vector3(0,4,0),undefined,[-.55,1.2,1]);s.environment=env2.texture;r.toneMappingExposure=.98;
  const home=R.draft(({room,open,put,home})=>{
   for(const f of [0,1])room(-3,-3,3,3,11,27,40,f);
   for(const x of [-7,3])room(x,-2,x+4,2,11,27,40);
   for(const x of [-6,-5,4,5])open(x,2,0,13);
   for(const x of [-2,1])for(const f of [0,1])open(x,3,0,13,f);
   open(-1,3,0,17);open(0,3,0,17);open(-1,3,0,9,1);open(0,3,0,9,1);
   for(const z of [-1,0])open(7,z,1,13);for(const z of [-2,1])open(3,z,1,13,1);open(3,-1,1,9,1);open(3,0,1,9,1);
   home.roof=[10,3]
  });
  const all=[0,1].map(f=>R.roomsOf(home,f,lot));
  for(const f of [0,1]){
   const rooms=all[f];s.add(B.buildWalls(home,f,rooms,{tall:()=>true,paint,low:false}),B.buildFloor(home,f,{paint,low:false}));
   for(const q of rooms.list)if(q.inside)s.add(B.buildRoof(home,f,all.map((r,i)=>i===f?{...r,list:[q]}:r),{paint,low:false}))
  }
  const k=kit(12),white=[0xffffff,'cloth'],tau=Math.PI*2;
  const base=(y,h,w,c)=>k.at(0,y,1.1,{s:[1,1,.7]},()=>k.cyl(0,0,0,w,h,c,{s:72}));
  base(-.62,.5,8.3,[0xf3ead6,'satin']);base(-.16,.1,8.38,[0xf2bd48,'metal']);base(-.08,.08,8.2,[0x86cf74,'matte']);k.box(0,-.01,5,2.6,.03,3.4,[0xfbf3e2,'satin'],.01);
  for(let i=0;i<26;i++){const a=(i+.5)/26*tau,n=.62+.36*Math.abs(Math.sin(i*2.3)),x=Math.sin(a)*8.1,z=1.1+Math.cos(a)*5.7;k.crown(x,-.95,z,[[0,0,0,1.15*n],[.8,-.2,.2,.8*n],[-.8,-.25,.1,.85*n],[.2,.4*n,-.1,.7*n]],white,14)}
  for(let i=0;i<3;i++)k.box(0,-.02,3.5+i*.45,3.4+i*.5,.3-i*.09,.46,[0xfbf6ea,'satin'],.03);
  const b=bodyOf(k.finish(),key=>paint[key]);s.add(b);
  for(const [id,x,z,turn,size,c=0] of [['topiary',-2.7,4.2,0,1.35],['topiary',2.7,4.2,0,1.35],['fountain',0,5.4,0,.95],['flowerround',-4.9,3.7,0,1.3],['flowerround',4.9,3.7,0,1.3],['sakura',-7,2.7,0,1.1],['postlamp',-1.7,5.3,0,1],['postlamp',1.7,5.3,0,1],['sakura',7,2.7,0,.95]]){const q=body(id,c);q.position.set(x,.02,z);q.rotation.y=turn*Math.PI/180;q.scale.setScalar(size);s.add(q)}
  const cam=new T.PerspectiveCamera(20,W/H,.1,200);cover(cam,new T.Box3(new T.Vector3(-8.7,-1.7,1),new T.Vector3(9.3,11.3,3)),.34,.17);r.render(s,cam);
  const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');g.imageSmoothingQuality='high';g.filter='saturate(1.35) contrast(1.06)';g.drawImage(r.domElement,0,0,W,H);r.dispose();return out.toDataURL('image/webp',.9)
 }
});
const save=async(name,url)=>{await savePicture(name,url);console.log(name,Math.round((await readFile('public/art/'+name+'.webp')).length/1024)+' KB')};
const shelves=await page.evaluate(async()=>Object.keys((await import('/nest-view.js')).shelves)),want=process.argv.slice(2),all=!want.length;
// The groups in the sheet of all shelves, taken from the pictures of the shelves.
const picks=()=>page.evaluate(async()=>{
 const V=await import('/nest-view.js'),{items}=await import('/nest-data.js'),{sets}=await import('/nest-treasure.js'),side=128,out=document.createElement('canvas'),g=out.getContext('2d'),sheets=new Map();
 out.width=V.pickAcross*side;out.height=Math.ceil(V.pickCells.length/V.pickAcross)*side;g.imageSmoothingQuality='high';
 for(const [i,id] of V.pickCells.entries()){
  const {cat}=items[id],wide=sets.some(q=>q.id===cat)?V.rareAcross:V.across,n=V.shelves[cat].indexOf(id);
  if(!sheets.has(cat)){const img=new Image();img.src='/art/nest-'+cat+'.webp';await img.decode();sheets.set(cat,img)}
  const img=sheets.get(cat),s=img.width/wide;g.drawImage(img,n%wide*s,Math.floor(n/wide)*s,s,s,i%V.pickAcross*side,Math.floor(i/V.pickAcross)*side,side,side)
 }
 return out.toDataURL('image/webp',.88)
});
const collections=await page.evaluate(async()=>(await import('/nest-treasure.js')).setIds);
for(const cat of shelves)if(all||want.includes(cat))await save('nest-'+cat,await page.evaluate(c=>window.shelf(c),cat));
for(const id of collections)if(all||want.includes('set-'+id))await save('nest-set-'+id,await page.evaluate(k=>window.banner(k),id));
if(all||want.includes('skins'))await save('nest-skins',await page.evaluate(()=>window.finishes()));
if(all||want.includes('paths'))await save('nest-paths',await page.evaluate(()=>window.paths()));
if(all||want.includes('bridges'))await save('nest-bridges',await page.evaluate(()=>window.bridges()));
if(all||want.includes('build'))await save('nest-build',await page.evaluate(()=>window.build()));
for(const i of [0,1,2])if(all||want.includes('start'))await save('nest-start'+i,await page.evaluate(n=>window.start(n),i));
for(const id of ['kinh','colau','phale','hoanggia','nganha','longcung','thiencung'])if(all||want.includes('manor-'+id))for(const [hour,end] of [['sang',''],['toi','-toi']])await save('nest-manor-'+id+end,await page.evaluate(([k,h])=>window.manor(k,h),[id,hour]));
if(all||want.includes('picks')||want.some(k=>shelves.includes(k)))await save('nest-picks',await picks());
if(all||want.includes('house'))await save('nest-house',await page.evaluate(()=>window.house()))
},{webgl:true});
