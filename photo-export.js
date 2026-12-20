// Android WebView's document picker accepts a data URL up to 16,000,000
// characters. On the web keep the image binary and release it after use.
export async function photoURL(canvas,agent=navigator.userAgent){
 const android=/\bAnh3Android\//.test(agent);
 let source=canvas;
 for(;;){
  const blob=await new Promise(resolve=>source.toBlob(resolve,'image/png'));
  if(!blob?.size)throw Error('Ảnh chưa sẵn sàng.');
  if(!android)return URL.createObjectURL(blob);
  if(blob.size<=11999970){
   return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob)
   })
  }
  if(source.width<2||source.height<2)throw Error('Ảnh quá lớn.');
  const small=document.createElement('canvas');
  small.width=Math.floor(source.width*.75);small.height=Math.floor(source.height*.75);
  small.getContext('2d').drawImage(source,0,0,small.width,small.height);
  source=small
 }
}
export function releasePhoto(url){
 if(url?.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(url),30000)
}

// Start encoding in the same task as the WebGL draw. The drawing buffer
// can be discarded as soon as the browser presents the frame.
export async function photoLink(dialog,canvas,link,preview){
 const title=link.textContent;
 link.setAttribute('aria-busy','true');link.textContent='Đang lưu…';
 try{
  const url=await photoURL(canvas);
  if(!link.isConnected||!dialog.open){releasePhoto(url);return}
  link.href=url;link.textContent=title;
  if(preview)preview.src=url;
  dialog.addEventListener('close',()=>releasePhoto(url),{once:true})
 }catch{link.textContent='Không thể lưu ảnh'}
 finally{link.removeAttribute('aria-busy')}
}
