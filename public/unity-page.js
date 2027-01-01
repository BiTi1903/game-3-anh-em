// The page of the game in the Unity app. Unity draws under the page, so whatever the page
// has painted behind a 3D view has to become clear there. What was painted, a sky or the
// stage of the mirror, is copied into one picture first and Unity lays it under the scene.
const kinds=['backgroundColor','backgroundImage','backgroundSize','backgroundPosition','backgroundRepeat','backgroundOrigin','backgroundClip','borderRadius','opacity','filter'];
const dash=k=>k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
const files=new Map();
// Pictures inside a picture must be carried along.
const carried=url=>{let had=files.get(url);if(!had){had=fetch(url).then(r=>r.blob()).then(b=>new Promise((done,no)=>{const f=new FileReader();f.onload=()=>done(f.result);f.onerror=no;f.readAsDataURL(b)})).catch(()=>'');files.set(url,had)}return had};
const painted=s=>s.backgroundImage!=='none'||!/rgba\(.*, 0\)|transparent/.test(s.backgroundColor);
const solid=s=>/^rgb\(/.test(s.backgroundColor)&&s.opacity==='1';

export function behind(canvas,alpha){
 const root=document.documentElement;let was='',busy=false,ended=false,seen=[];
 root.classList.add('unityLive');
 // From the canvas up to the first thing that nothing shines through. Read without the
 // class that makes them clear.
 function layers(){
  const list=[],mine=[];for(const e of seen)e.classList.remove('unityHole');
  for(let e=canvas.parentElement;e;e=e.parentElement){
   const s=getComputedStyle(e),r=e.getBoundingClientRect(),under=getComputedStyle(e,'::before');
   const take=(s,x,y,w,h)=>list.unshift({x,y,w,h,css:[...kinds,...s===under?['translate','transform']:[]].map(k=>dash(k)+':'+s[k]).join(';')});
   if(under.content!=='none'&&painted(under)&&under.position==='absolute')take(under,r.left+parseFloat(under.left)+(parseFloat(under.marginLeft)||0),r.top+parseFloat(under.top)+(parseFloat(under.marginTop)||0),parseFloat(under.width),parseFloat(under.height));
   if(painted(s)||under.content!=='none')mine.push(e);
   // The ground the character stands on lies beside its picture, not around it.
   for(const q of e.querySelectorAll(':scope>[data-under]')){const a=getComputedStyle(q),b=q.getBoundingClientRect();if(painted(a)&&b.width){const z=getComputedStyle(q,'::after');if(z.content!=='none'&&painted(z))take(z,b.left+parseFloat(z.left),b.top+parseFloat(z.top),parseFloat(z.width),parseFloat(z.height));take(a,b.left,b.top,b.width,b.height);mine.push(q)}}
   if(painted(s)){take(s,r.left,r.top,r.width,r.height);if(solid(s)&&r.left<1&&r.top<1&&r.right>innerWidth-1&&r.bottom>innerHeight-1)break}
  }
  for(const e of seen)if(!mine.includes(e))e.classList.remove('unityHole');
  for(const e of mine)e.classList.add('unityHole');seen=mine;return list
 }
 async function paint(list){
  const W=innerWidth,H=innerHeight,k=Math.min(2,1440/Math.min(W,H),2560/Math.max(W,H));
  let html='';
  for(const q of list){
   let css=q.css;for(const [all,url] of css.matchAll(/url\("([^"]+)"\)/g))css=css.replace(all,'url('+await carried(url)+')');
   html+='<div style="position:absolute;box-sizing:border-box;left:'+q.x+'px;top:'+q.y+'px;width:'+q.w+'px;height:'+q.h+'px;'+css.replaceAll('"',"'")+'"></div>'
  }
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(W*k)+'" height="'+Math.round(H*k)+'" viewBox="0 0 '+W+' '+H+'"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:'+W+'px;height:'+H+'px;overflow:hidden">'+html+'</div></foreignObject></svg>');
  await img.decode();
  const to=document.createElement('canvas');to.width=Math.round(W*k);to.height=Math.round(H*k);to.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0);return to
 }
 let ready=null;
 return {
  texture:null,
  look(turn,send){
   if(ready){send(ready);ready=null}
   // A window that is still opening is not where it will be.
   if(busy||turn%30!==1&&was||canvas.closest('dialog')?.getAnimations().length)return;
   if(!alpha){if(!was){was='clear';layers()}return}
   const list=layers(),now=innerWidth+'x'+innerHeight+JSON.stringify(list);if(now===was)return;
   was=now;busy=true;paint(list).then(c=>{if(!ended)ready=c},()=>{}).finally(()=>{busy=false})
  },
  end(){ended=true;this.texture?.dispose();for(const e of seen)e.classList.remove('unityHole');seen=[]}
 }
}
