// Every picture that a part of the page shows now: its images and the backgrounds of its styles.
function picturesOf(root){
 const found=new Set();
 for(const e of [document.body,root,...root.querySelectorAll('*')]){
  if(e.closest('svg')||!e.checkVisibility?.())continue;
  if(e.localName==='img'){if(!e.complete)found.add(e.currentSrc||e.src);continue}
  for(const part of [null,'::before','::after'])
   for(const [,url] of getComputedStyle(e,part).backgroundImage.matchAll(/url\("([^"]+)"\)/g))
    if(!url.startsWith('data:'))found.add(url)
 }
 return found
}
// Settles once they are all here, or after `limit` milliseconds. A picture that fails is not waited for.
export async function picturesShown(root,limit){
 const loads=Array.from(picturesOf(root),url=>{const image=new Image();image.fetchPriority='high';image.src=url;return image.decode().catch(()=>{})});
 await Promise.race([Promise.all(loads),new Promise(done=>setTimeout(done,limit))])
}
