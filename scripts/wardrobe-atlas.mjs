// Regenerate after changing the clothing catalogue or model. All images come from the in-game rig.
import {chromium} from 'playwright-core';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-webgl',...(process.getuid?.()===0?['--no-sandbox']:[])]});
try{
 const page=await browser.newPage();
 const origin='http://127.0.0.1:3118/',dir=resolve('public');
 await page.route('**/*',async r=>{
  const url=r.request().url(),file=resolve(dir,url.slice(origin.length));
  if(url===origin)return r.fulfill({contentType:'text/html',body:'<body></body>'});
  if(!url.startsWith(origin)||!file.startsWith(dir+sep)||!file.endsWith('.js'))return r.abort();
  return r.fulfill({contentType:'application/javascript',body:await readFile(file)})
 });
 await page.goto(origin);
 for(const hero of [0,1]){
  const urls=await page.evaluate(async hero=>{
   const {stage}=await import('./doll.js');
   const {sheets,lookup,cropThumb}=await import('./wardrobe-thumbs.js');
   const {outfitSet}=await import('./outfit-sets.js');
   const {items,choose}=await import('./wardrobe.js');
   const user=(await import('./player.js')).player({hero});
   const mini=document.createElement('canvas'),thumb=stage(mini,true,true);
   const urls=sheets.map((_,sheet)=>{
    const {cells,rows}=lookup(hero,sheet),atlas=document.createElement('canvas');
    atlas.width=1000;atlas.height=rows*100;
    const ctx=atlas.getContext('2d');
    for(const [slot,group] of cells)for(const [id,index] of group){
     const look=slot?choose(user.look,slot,items(slot)[id]):outfitSet(user,id).look;
     const {frame,yaw}=cropThumb(slot,look);
     thumb.view(yaw,0,frame);thumb.dress(hero,look,frame);
     ctx.drawImage(mini,index%10*100,Math.floor(index/10)*100,100,100)
    }
    return atlas.toDataURL('image/webp',.89)
   });
   thumb.dispose();return urls
  },hero);
  for(const [i,url] of urls.entries())await writeFile('public/art/fitting-'+hero+'-'+i+'.webp',Buffer.from(url.split(',')[1],'base64'))
 }
}finally{await browser.close()}
