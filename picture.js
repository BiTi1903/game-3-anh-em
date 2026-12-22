// Fetch and decode an illustration off the main thread. An <img> that is only
// loaded gets decoded when a canvas or texture first reads it, which freezes the
// screen for up to 200 ms on a slow phone. A bitmap is ready to copy.
// Resolves to null when the picture cannot be loaded.
export async function picture(url,resizeWidth){
 try{
  const response=await fetch(url);
  if(!response.ok)return null;
  const blob=await response.blob();
  return await createImageBitmap(blob,resizeWidth?{resizeWidth,resizeQuality:'high'}:{})
 }catch{
  try{
   const image=new Image();
   image.src=url;await image.decode();
   return image
  }catch{return null}
 }
}
