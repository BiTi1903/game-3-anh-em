// Rebuild the map thumbnails of the four islands at their five ranks and the five garden terraces with
// node scripts/island-atlas.mjs after changing public/pet-islands.js, island-*.js or
// public/clay*.js. The map then shows the island you land on.
import {atlasPage,savePicture} from './atlas-page.mjs';

await atlasPage(async page=>{
 const pictures=await page.evaluate(async()=>{
  const T=await import('./three.module.min.js'),{studio}=await import('./models.js');
  const {buildIsland,islandSpan,wobble}=await import('./pet-islands.js'),{islandEffects}=await import('./island-fx.js'),{castLight}=await import('./clay-looks.js');
  const canvas=document.createElement('canvas'),sheet=document.createElement('canvas'),out=document.createElement('canvas');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  // Leave out the offshore islets and the boat.
  renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,0,1),5.5),new T.Plane(new T.Vector3(0,0,-1),6.2)];
  const atlas=new Image();atlas.src='art/island-turf.webp';await atlas.decode();
  // Small pictures keep their full colour, so there is no film curve here.
  const sunlight=scene=>{
   const key=new T.DirectionalLight(0xffebcb,1.7),rim=new T.DirectionalLight(0xbfeaff,.7);
   key.position.set(4,7,5);rim.position.set(-4,3,-7);
   scene.add(key,rim,new T.HemisphereLight(0xfff9f2,0xd9c9e6,1.85))
  };
  // The upright picture is the map thumbnail and also stands in for a loading
  // island on phones. The wide one does the same on landscape screens. Both are
  // framed by islandShots, which the game reads to lay them over the live view.
  const {islandShots,defaultIslandPitch:angle}=await import('./terrain-view.js');
  const kit=studio(),pictures={},terraces=[];
  for(const shot of [islandShots.tall,islandShots.wide])for(let i=0;i<4;i++)for(let rank=1;rank<=5;rank++){
   // A higher rank is a wider island seen from further away, as in the game.
   const grow=islandSpan(rank).depth/islandSpan(1).depth,W=shot.width*2,H=shot.height*2;
   const [rx,rz,half,tall,up]=[shot.rx,shot.rz,shot.x,shot.y,shot.up].map(v=>v*grow);
   renderer.setSize(W,H);
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-half,half,tall+up,up-tall,.1,60);
   cam.position.set(0,20*Math.sin(angle),20*Math.cos(angle));cam.lookAt(0,0,0);
   sunlight(scene);
   const land=buildIsland(scene,kit,i,rx,rz,rank,atlas,false,undefined,{share:1,stops:[]});land.animate(1);
   land.island.traverse(m=>{if(m.isMesh&&m.scale.x>rx*3)m.visible=false});
   const effects=islandEffects(i,rank,rx,rz,false,false);
   if(effects){scene.add(effects.root);effects.animate(rank>4?[5.2,5.35,9.1,5.1][i]:3.4+i*.6,H/(2*tall))}
   const cast=castLight(renderer,[land.island],rx,rz,2048,0,i);
   renderer.render(scene,cam);effects?.dispose();cast?.dispose();
   sheet.width=W;sheet.height=H;
   const g=sheet.getContext('2d'),scale=W/(2*half),cy=H/2+up*scale;
   g.filter='blur(2px)';
   // A floating island has no shallows around it.
   if(rank<5)for(const [size,color] of [[1.24,i===3?'#9db6ff4d':'#a2fff14d'],[1.17,i===3?'#c4d2ffa0':'#d5fff5a6']]){
    g.beginPath();
    for(let k=0;k<=120;k++){
     const a=k*Math.PI/60,r=size*wobble(a);
     g.lineTo(W/2+r*rx*Math.sin(a)*scale,cy+(r*rz*Math.cos(a)*Math.sin(angle)+.54*Math.cos(angle))*scale)
    }
    g.fillStyle=color;g.fill()
   }
   g.filter='none';g.drawImage(canvas,0,0);
   out.width=shot.width;out.height=shot.height;
   const small=out.getContext('2d');small.imageSmoothingQuality='high';small.drawImage(sheet,0,0,out.width,out.height);
   // The clouds and falls under a floating island run out of the frame, so
   // they fade there instead of ending in a straight line.
   if(rank>4)for(const [x,y] of [[.06,0],[-.06,0],[0,-.1]]){
    const w=out.width,h=out.height,wash=x?small.createLinearGradient(x>0?0:w,0,x>0?w*x:w+w*x,0):small.createLinearGradient(0,h,0,h+h*y);
    wash.addColorStop(0,'#0000');wash.addColorStop(1,'#000');small.globalCompositeOperation='destination-in';small.fillStyle=wash;small.fillRect(0,0,w,h)
   }
   small.globalCompositeOperation='source-over';
   pictures[shot.name+i+'-'+rank]=out.toDataURL('image/webp',.82);kit.clear(scene)
  }
  // The garden terraces use the same trees, grass and light.
  const {clay,grade,place}=await import('./clay.js');
  const beds=[
   {grass:[0x3f9a37,0xc0ea62],top:0x9bd84f,earth:[0x6d3f2c,0xb87a4c],crown:[0x2f8a34,0xa4dc3f],bloom:[0xff8fc0,0xfff6e2,0xffc648]},
   {grass:[0xc95f86,0xffc3d4],top:0xffb3c6,earth:[0x7a3550,0xc97a8c],crown:[0xd9567f,0xffc4d6],bloom:[0xfff6e2,0xff7fae,0xffd668]},
   {grass:[0xc4661f,0xffcb58],top:0xffc155,earth:[0x6a2f22,0xb4623a],crown:[0xb93618,0xffa53a],bloom:[0xfff0cf,0xe2482f,0xffe07a]},
   {grass:[0x4aa0cf,0xe2fbff],top:0xdaf6fb,earth:[0x2f6d9c,0x86c6e4],crown:[0x3f9cc0,0xeafcff],bloom:[0xffffff,0x9fd8ff,0xffe59a],fir:true},
   {grass:[0x5a48ae,0xcbbcff],top:0xb4a2f5,earth:[0x2c2468,0x6a58b8],crown:[0x4a3a9c,0xb59aff],bloom:[0xffe79a,0xf0c0ff,0x9df0ff],fir:true}
  ];
  const w=1536,h=632;renderer.setSize(w,h);renderer.clippingPlanes=[];
  for(const [n,bed] of beds.entries()){
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-3.84,3.84,1.58,-1.58,.1,60),lump=clay(1.4),tau=Math.PI*2;
   cam.position.set(0,20*Math.sin(.22)-.2,20*Math.cos(.22));cam.lookAt(0,-.2,0);
   sunlight(scene);
   let seed=5+n;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   const ring=(outline,color,hem=0)=>lump.surface(150,outline.length-1,(u,v,p)=>{
    const a=u*tau,[r,y,drop=0]=outline[Math.round(v*(outline.length-1))],k=r*(1+.008*Math.sin(5*a+n)+.006*Math.sin(9*a));
    p.set(3.42*k*Math.sin(a),y-drop*hem*(.35+.75*Math.max(0,Math.sin(a*13+n))*Math.max(0,Math.cos(a))),1.5*k*Math.cos(a))
   },color);
   ring([[.97,.0],[.8,.008],[.5,.012],[.001,.012]],(p,u,v)=>new T.Color(bed.top).lerp(new T.Color(bed.grass[1]),.75*v));
   ring([[.99,-.24,1],[1.02,-.2,1],[1.045,-.09],[1.03,0],[.985,.045],[.95,.005]],grade(bed.grass[0],bed.grass[1],-.34,.03),.24);
   ring([[.001,-1.02],[.5,-.98],[.74,-.82],[.88,-.55],[.96,-.12]],(p,u,v)=>grade(bed.earth[0],bed.earth[1],-.95,-.15)(p,u,v).offsetHSL(0,0,.022*Math.sin(p.y*21+Math.sin(u*40))));
   // The terrace floats on a bank of cloud.
   const puffs=[];
   for(let i=0;i<13;i++){const x=(i-6)*.44;puffs.push([x,-1.02+.05*Math.sin(i*2.3)+.032*x*x,.75-.03*x*x,.3+.07*Math.sin(i*1.7+n)-.012*x*x],[x+.2,-.86+.034*x*x,.98-.05*x*x,.17+.04*Math.sin(i*3.1)])}
   lump.crown(puffs,n===4?0xa39be6:0xa9cdf0,0xffffff,null,14);
   for(const s of [-1,1]){
    const m=place(s*2.72,0,-.78,s,1);
    if(bed.fir)for(const [x,z,k] of [[0,0,1],[s*.42,.22,.7]])for(let i=0;i<4;i++)lump.skirt(.08+i*.2*k,.34*k,(.36-.075*i)*k,.015,grade(bed.crown[0],bed.crown[1],i*.18*k-.06,.46*k+.2*i*k),place(s*2.72+x,0,-.78+z),7,.13);
    else{
     lump.tube([[0,0,0],[.02,.22,0],[0,.45,0]],v=>.085-.03*v,grade(0x7d4429,0xc27a45,0,.4),m,9,4);
     lump.crown([[0,.68,0,.3],[.25,.56,.06,.21],[-.25,.57,.05,.21],[.06,.52,.22,.2],[.1,.82,0,.17]],bed.crown[0],bed.crown[1],m,14)
    }
    lump.crown([[s*3.02,.08,.12,.17],[s*2.82,.07,.34,.14],[s*3.12,.05,-.12,.13]],bed.grass[0],bed.grass[1],null,12)
   }
   for(let i=0;i<22;i++){
    const a=-1.35+i*.1286+rand()*.05,x=3.47*Math.sin(a),z=1.53*Math.cos(a),y=-.05-.12*(i%2)-rand()*.03,c=bed.bloom[i%3],r=.043+rand()*.014;
    for(let k=0;k<5;k++)lump.ball(x+r*1.25*Math.cos(k*1.257),y+r*1.25*Math.sin(k*1.257),z+.06,r,r,r*.6,c,null,8);
    lump.ball(x,y,z+.1,r*.8,r*.8,r*.5,i%3===2?0xe8743c:0xffbd3f,null,8)
   }
   lump.mesh(scene);renderer.render(scene,cam);
   out.width=768;out.height=316;
   const small=out.getContext('2d');small.imageSmoothingQuality='high';small.drawImage(canvas,0,0,768,316);
   terraces.push(out.toDataURL('image/webp',.88));kit.clear(scene)
  }
  terraces.forEach((url,i)=>{pictures['grove-'+i]=url});
  return pictures
 });
 for(const [name,url] of Object.entries(pictures))await savePicture(name,url)
},{webgl:true});
