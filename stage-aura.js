// The light around the player: small lights that rise past the clothes and, in the fitting
// room, a turning ring of signs on the floor. The lobby has its ring in the picture, and its
// canvas ends right under the feet and would cut a second one. Two draw calls at most. The
// graphics chip does the work, nothing on the page is painted again for it.
import * as T from './three.module.min.js?v=76dbd94e63f7';

const count=30,tones=[0xffe6a3,0xffd0ea,0xbdf3ff,0xffffff];
let ringPicture,moteShape;
function picture(){
 if(ringPicture)return ringPicture;
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d');g.translate(128,128);
 const glow=g.createRadialGradient(0,0,40,0,0,126);
 glow.addColorStop(0,'rgba(255,214,140,0)');glow.addColorStop(.72,'rgba(255,206,130,.3)');glow.addColorStop(.86,'rgba(150,226,255,.26)');glow.addColorStop(1,'rgba(150,226,255,0)');
 g.fillStyle=glow;g.beginPath();g.arc(0,0,126,0,7);g.fill();
 g.strokeStyle='#ffe9b0';g.lineWidth=2.5;g.beginPath();g.arc(0,0,108,0,7);g.stroke();
 g.strokeStyle='#bdf3ff';g.lineWidth=1.5;g.beginPath();g.arc(0,0,88,0,7);g.stroke();
 for(let i=0;i<12;i++){
  g.save();g.rotate(i*Math.PI/6);g.translate(0,-98);
  const r=i%3?5:9;g.fillStyle=i%3?'#d9f8ff':'#fff3c4';
  g.beginPath();g.moveTo(0,-r);g.lineTo(r*.3,-r*.3);g.lineTo(r,0);g.lineTo(r*.3,r*.3);g.lineTo(0,r);g.lineTo(-r*.3,r*.3);g.lineTo(-r,0);g.lineTo(-r*.3,-r*.3);g.fill();
  g.restore()
 }
 ringPicture=new T.CanvasTexture(c);ringPicture.colorSpace=T.SRGBColorSpace;
 return ringPicture
}
// Every light is a four-pointed star that faces the camera, all of them one mesh.
function shape(){
 if(moteShape)return moteShape;
 const corner=[[0,1],[.2,.2],[1,0],[.2,-.2],[0,-1],[-.2,-.2],[-1,0],[-.2,.2]],index=[1,5,3,1,7,5,0,7,1,2,1,3,4,3,5,6,5,7];
 return moteShape={corner,index}
}
export function stageAura(floor=true){
 const group=new T.Group();group.name='aura';
 // The floor of the picture is seen from above, the player from the front.
 const tilt=new T.Group();tilt.rotation.x=-Math.PI/2+.33;
 const ring=new T.Mesh(new T.PlaneGeometry(2.3,2.3),new T.MeshBasicMaterial({map:picture(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 tilt.add(ring);tilt.visible=floor;group.add(tilt);
 const {corner,index}=shape(),position=new Float32Array(count*24),color=new Float32Array(count*24),order=new Uint16Array(count*index.length),tone=new T.Color();
 const motes=Array.from({length:count},(_,i)=>{
  tone.set(tones[i%tones.length]);
  for(let k=0;k<8;k++)color.set([tone.r,tone.g,tone.b],(i*8+k)*3);
  for(let k=0;k<index.length;k++)order[i*index.length+k]=i*8+index[k];
  const near=i%3===0,turn=i*2.4;
  return {turn,reach:.62+.55*((i*.618)%1),depth:near?.9:-.7,start:(i*.381)%1,speed:.035+.03*((i*.733)%1),size:(near?.02:.026)+.014*((i*.271)%1)}
 });
 const geometry=new T.BufferGeometry(),at=new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',at);geometry.setAttribute('color',new T.BufferAttribute(color,3));geometry.setIndex(new T.BufferAttribute(order,1));
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false}));
 mesh.frustumCulled=false;group.add(mesh);
 let ringSize=1;
 return {
  group,
  /** Puts the ring under the feet, small enough for the canvas not to cut it, and lets the lights rise as high as the player. */
  fit(low,high,wide){group.position.y=low;ringSize=Math.min(1.5,Math.max(1,wide));tilt.scale.setScalar(ringSize*.54);mesh.scale.set(ringSize,Math.max(1.6,high-low),1)},
  tick(ms){
   const s=ms/1000,flat=1/mesh.scale.y,thin=1/mesh.scale.x;
   ring.rotation.z=s*.16;ring.material.opacity=.66+.16*Math.sin(s*1.1);
   for(const [i,m] of motes.entries()){
    const life=(m.start+s*m.speed)%1,x=Math.cos(m.turn+s*.12)*m.reach,r=m.size*Math.sin(Math.PI*life)*(.7+.3*Math.sin(s*2.2+i*1.7));
    for(let k=0;k<8;k++){
     const p=(i*8+k)*3;
     position[p]=x+corner[k][0]*r*thin;position[p+1]=life+corner[k][1]*r*1.25*flat;position[p+2]=m.depth
    }
   }
   at.needsUpdate=true
  },
  dispose(){ring.geometry.dispose();ring.material.dispose();geometry.dispose();mesh.material.dispose()}
 }
}
