import {skinPaint,starterChoices} from './closet.js?v=910b745ba74e';
// Loaded only after a player explicitly chooses a picture. Neither the image
// nor landmarks leave this tab. Only indices of available character parts persist.
let net;
async function detector(){
 const api=await import('./vendor/face/face-api.esm.js');
 await api.tf.setBackend('cpu');await api.tf.ready();
 const path=new URL('./vendor/face/',import.meta.url).href;
 await Promise.all([api.nets.tinyFaceDetector.loadFromUri(path),api.nets.faceLandmark68TinyNet.loadFromUri(path)]);
 return api
}
function paletteIndex(rgb){
 const error=color=>rgb.reduce((e,c,i)=>e+(c-((color>>((2-i)*8))&255))**2,0);
 return skinPaint.reduce((best,c,i)=>error(c)<error(skinPaint[best])?i:best,0)
}
export async function suggest(file,hero){
 if(!file.type.startsWith('image/')||file.size>12000000)throw Error('Chọn ảnh chân dung dưới 12 MB.');
 const bitmap=await createImageBitmap(file);
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true});
 const scale=Math.min(1,640/Math.max(bitmap.width,bitmap.height));
 canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
 try{
  g.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const api=await (net??=detector().catch(e=>{net=null;throw e}));
  const result=await api.detectAllFaces(canvas,new api.TinyFaceDetectorOptions({inputSize:416,scoreThreshold:.43})).withFaceLandmarks(true);
  if(result.length!==1)throw Error('Chọn ảnh chụp rõ một khuôn mặt, nhìn thẳng và đủ sáng.');
  const p=result[0].landmarks.positions;
  const span=(a,b)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y);
  const samples=[2,14,31,35,30].map(i=>{
   const x=Math.round(.72*p[i].x+.28*p[30].x),y=Math.round(.8*p[i].y+.2*p[28].y);
   return g.getImageData(x-2,y-2,5,5).data
  });
  const tone=[0,1,2].map(k=>samples.flatMap(arr=>Array.from({length:25},(_,i)=>arr[i*4+k])).sort((a,b)=>a-b)[62]);
  const choose=(slot,flag)=>starterChoices(hero,slot)[+flag]??0;
  return {15:paletteIndex(tone),12:choose(12,span(0,16)/span(27,8)>1.43),
   10:choose(10,span(37,41)/span(36,39)>.34),13:choose(13,span(31,35)/span(0,16)>.25)}
 }finally{bitmap.close();canvas.width=canvas.height=0}
}
