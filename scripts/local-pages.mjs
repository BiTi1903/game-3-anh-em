// Test the published bundle without any production traffic.
import {chromium} from 'playwright-core';
import {existsSync,statSync} from 'node:fs';
import {resolve,sep} from 'node:path';

const executablePath=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium',chromium.executablePath()].find(p=>p&&existsSync(p));
export async function launchBrowser(){
 if(!executablePath)throw Error('Install Chromium or set CHROME_BIN to run UI tests.');
 return chromium.launch({executablePath,args:['--disable-webgl','--disable-dev-shm-usage']})
}
export const origin='https://biti1903.github.io',site=origin+'/game-3-anh-em/',home=origin+'/dao-bi-an/',dir=resolve('dist/github');
export async function localRoutes(page,navigations=[],scripts=[]){
 await page.context().route('**/*',route=>{
  const url=new URL(route.request().url());
  if(route.request().resourceType()==='script')scripts.push(url.pathname);
  if(route.request().isNavigationRequest())navigations.push(url.pathname);
  if(url.origin===origin&&url.pathname==='/dao-bi-an/')return route.fulfill({path:resolve(dir,'dao-bi-an/index.html')});
  if(url.href===home+'dao-bi-an-3.5.0.apk')return route.fulfill({path:resolve(dir,'dao-bi-an/dao-bi-an-3.5.0.apk'),contentType:'application/vnd.android.package-archive'});
  if(!url.href.startsWith(site))return route.abort();
  const asset=url.pathname.slice(new URL(site).pathname.length);
  const path=resolve(dir,asset+(asset.endsWith('/')||!asset?'index.html':''));
  if(!path.startsWith(dir+sep)||!statSync(path,{throwIfNoEntry:false})?.isFile())return route.abort();
  return route.fulfill({path})
 });
 await page.routeWebSocket('**/*',ws=>ws.close());
}
// The three islands share one page behind Đảo Kỳ Bí. Leaving an island returns there.
export async function openIsle(page,key){
 const isle=page.locator('#hobbies [data-act='+key+']');
 if(!await isle.isVisible())await page.locator('#isles').click();
 await isle.click()
}
