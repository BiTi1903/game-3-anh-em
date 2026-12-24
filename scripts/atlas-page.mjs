// A blank page that can import the game's own modules. The picture scripts
// (*-atlas.mjs) draw with the in-game models and save what draw() returns.
import {chromium} from 'playwright-core';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';

// Without `webgl` the game falls back to its own software renderer and draws
// plain colours, so it gets no pictures either.
export async function atlasPage(draw,{webgl=false}={}){
 const args=webgl?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--disable-webgl'];
 if(process.getuid?.()===0)args.push('--no-sandbox');
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args});
 try{
  const page=await browser.newPage();
  const origin='http://127.0.0.1:3118/',dir=resolve('public');
  await page.route('**/*',async r=>{
   const url=r.request().url(),file=resolve(dir,url.slice(origin.length));
   if(url===origin)return r.fulfill({contentType:'text/html',body:'<body></body>'});
   if(!url.startsWith(origin)||!file.startsWith(dir+sep)||!(webgl?/\.(js|webp|bin)$/:/\.js$/).test(file))return r.abort();
   return r.fulfill({contentType:file.endsWith('.js')?'application/javascript':'image/webp',body:await readFile(file)})
  });
  await page.goto(origin);
  await draw(page)
 }finally{await browser.close()}
}
export const savePicture=(name,url)=>writeFile('public/art/'+name+'.webp',Buffer.from(url.split(',')[1],'base64'));
