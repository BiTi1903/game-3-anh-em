// Test the published bundle without any production traffic.
import {chromium} from 'playwright-core';
import {existsSync,statSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {goals} from '../public/journey.js';

const executablePath=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium',chromium.executablePath()].find(p=>p&&existsSync(p));
// Most tests use the renderer without a graphics chip. Others give what the chip is to be.
export async function launchBrowser(chip=['--disable-webgl']){
 if(!executablePath)throw Error('Install Chromium or set CHROME_BIN to run UI tests.');
 return chromium.launch({executablePath,args:[...chip,'--disable-dev-shm-usage']})
}
export const origin='https://biti1903.github.io',site=origin+'/game-3-anh-em/',home=origin+'/dao-bi-an/',dir=resolve('dist/github');
export async function localRoutes(page,navigations=[],scripts=[]){
 await page.context().route('**/*',route=>{
  const url=new URL(route.request().url());
  if(route.request().resourceType()==='script')scripts.push(url.pathname);
  if(route.request().isNavigationRequest())navigations.push(url.pathname);
  if(url.origin===origin&&url.pathname==='/dao-bi-an/')return route.fulfill({path:resolve(dir,'dao-bi-an/index.html')});
  if(url.href===home+'dao-bi-an-3.5.1.apk')return route.fulfill({path:resolve(dir,'dao-bi-an/dao-bi-an-3.5.1.apk'),contentType:'application/vnd.android.package-archive'});
  if(!url.href.startsWith(site))return route.abort();
  const asset=url.pathname.slice(new URL(site).pathname.length);
  const path=resolve(dir,asset+(asset.endsWith('/')||!asset?'index.html':''));
  if(!path.startsWith(dir+sep)||!statSync(path,{throwIfNoEntry:false})?.isFile())return route.abort();
  return route.fulfill({path})
 });
 await page.routeWebSocket('**/*',ws=>ws.close());
}
// An account that lives in this test alone. `up=false` is a network that is
// gone, `taken` are the saves that arrived.
export const account=data=>({up:true,rev:1,data,taken:[]});
export async function signIn(page,server){
 // The map of doors greets a player once. A test of that map takes this note away.
 await page.addInitScript(()=>{const note='anh3.doorMap.v1.'+'a'.repeat(24);if(!window.showDoorMap)localStorage.setItem(note,'1')});
 await page.route('**/api/profile',route=>{
  if(!server.up)return route.abort('internetdisconnected');
  const {op,...sent}=route.request().postDataJSON(),session='a'.repeat(24)+'.test';
  if(op==='save'&&sent.rev!==server.rev)return route.fulfill({status:409,headers:{'Access-Control-Allow-Origin':'*'},json:{error:'Bản lưu đã cũ',rev:server.rev,now:Date.now()}});
  if(op==='save'){server.data=sent.data;server.taken.push(sent);server.rev++}
  return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{now:Date.now(),session,rev:server.rev,...op==='save'?{}:{data:server.data}}})
 });
 await page.goto(home);
 // A player who comes back is still signed in.
 await page.waitForSelector('#accountName,#map');
 if(await page.locator('#accountName').isVisible()){
  await page.fill('#accountName','be-may');await page.fill('#gamePass','246813');
  await page.locator('#gate form .sun').click()
 }
 await page.waitForSelector('#map');
 await page.waitForSelector('#islandLoad',{state:'detached'})
}
// The three islands share one page behind Đảo Kỳ Bí. Leaving an island returns there.
export async function openIsle(page,key){
 const isle=page.locator('#hobbies [data-act='+key+']');
 if(!await isle.isVisible())await page.locator('#isles').click();
 await isle.click()
}
// A new player with these goals left, at a level that has opened every door.
export const leftGoals=(...left)=>({xp:5600,levelGift:14,journey:{done:goals.map(g=>g.id).filter(id=>!left.includes(id))}});
