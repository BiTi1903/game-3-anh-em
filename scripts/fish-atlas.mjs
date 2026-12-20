// Regenerate after changing a base species. All images come from the in-game rig.
import {chromium} from 'playwright-core';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-webgl']});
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
 const url=await page.evaluate(async()=>{
  const {specimenStudio}=await import('./fish-guide.js');
  const {species}=await import('./aquarium.js');
  const studio=specimenStudio(),sheet=document.createElement('canvas');
  sheet.width=5*280;sheet.height=Math.ceil(species.length/5)*176;
  const ctx=sheet.getContext('2d');
  species.forEach((_,i)=>ctx.drawImage(studio.picture(i+'-0-0-0'),i%5*280,Math.floor(i/5)*176));
  studio.dispose();
  return sheet.toDataURL('image/webp',.93)
 });
 await writeFile('public/art/reef-book.webp',Buffer.from(url.split(',')[1],'base64'))
}finally{await browser.close()}
