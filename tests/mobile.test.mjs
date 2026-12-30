import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const asset=path=>readFileSync(new URL('../public'+path,import.meta.url));
test('Đảo Bí Ẩn launches standalone at the game root with valid iPhone and Android icons',()=>{
 const app=JSON.parse(asset('/manifest.webmanifest'));
 assert.equal(app.start_url,'/');
 assert.equal(app.display,'standalone');
 assert.ok(app.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable'));
 for(const i of [...app.icons,{src:'/app/anh3-180.png',sizes:'180x180'}]){
  const data=asset(i.src);
  assert.equal(data.subarray(1,4).toString(),'PNG');
  assert.equal(data.readUInt32BE(16)+'x'+data.readUInt32BE(20),i.sizes)
 }
 assert.match(asset('/index.html').toString(),/apple-touch-icon[^>]*anh3-180.png/)
});
test('Android distributes the signed Pixel APK, bundled game and parameterized host',()=>{
 const apk=asset('/anh-3.apk');
 assert.equal(apk.readUInt32LE(0),0x04034b50);
 for(const part of ['AndroidManifest.xml','classes.dex','APK Sig Block 42','assets/index.html','assets/pixel.js','assets/duels.js','assets/collection.js','assets/quick-cook.js'])assert.ok(apk.includes(part));
 assert.equal(apk.includes('assets/check-local.html'),false);
 assert.match(readFileSync('android/src/vn/game3anhem/anh3/GameActivity.java','utf8'),/shouldInterceptRequest/);
 assert.match(readFileSync('android/build.sh','utf8'),/ANH3_HOST/);
 assert.match(asset('/mobile.js').toString(),/method:'HEAD'/);
 assert.match(asset('/_headers').toString(),/Content-Type: application\/vnd.android.package-archive/)
});
test('Offline fallback handles redirects and leaves account and room requests alone',async()=>{
 const handlers={},origin='https://game3anhem.example';
 runInNewContext(asset('/sw.js').toString(),{
  URL,Response,location:{origin},self:{addEventListener:(k,v)=>{handlers[k]=v}},
  caches:{match:async()=>({redirected:true,text:async()=>asset('/app/offline.html').toString()})},
  fetch:async()=>{throw new Error('offline')}
 });
 function send(path,method='GET'){
  let outgoing;
  handlers.fetch({request:{method,url:new URL(path,origin).href,mode:'navigate'},respondWith:p=>outgoing=p});
  return outgoing
 }
 for(const path of ['/api/profile','/api/room','/main.js','/anh-3.apk','https://example.com/']){
  assert.equal(send(path),undefined);assert.equal(send(path,'POST'),undefined)
 }
 const offline=await send('/?phong=ABC123');
 assert.equal(offline.redirected,false);
 assert.match(await offline.text(),/Thử lại/)
});

test('Đảo Bí Ẩn exposes an absolute JPG for social previews and a matching app download',()=>{
 const page=asset('/index.html').toString();
 const home='https://biti1903.github.io/dao-bi-an/';
 const tags=Object.fromEntries([...page.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g)].map(([,key,value])=>[key,value]));
 assert.equal(tags['og:url'],home);
 assert.equal(tags['og:title'],'Đảo Bí Ẩn');
 for(const key of ['twitter:title','og:site_name','apple-mobile-web-app-title','application-name'])assert.equal(tags[key],tags['og:title']);
 assert.match(page,/<title>Đảo Bí Ẩn<\/title>/);
 assert.doesNotMatch(page,/3 anh em|>anh em<|>3<\/text>/i);
 assert.equal(tags['og:image'],'https://biti1903.github.io/game-3-anh-em/art/3-anh-em.jpg?v=daobian1');
 assert.equal(tags['og:image:secure_url'],tags['og:image']);
 assert.equal(tags['og:image:type'],'image/jpeg');
 assert.equal(tags['twitter:card'],'summary_large_image');
 assert.equal(tags['twitter:image'],tags['og:image']);
 const jpg=asset('/art/3-anh-em.jpg');
 assert.equal(jpg.readUInt16BE(0),0xffd8);
 const frame=jpg.indexOf(Buffer.from([0xff,0xc0]));
 assert.ok(frame>0);
 assert.equal(jpg.readUInt16BE(frame+5),+tags['og:image:height']);
 assert.equal(jpg.readUInt16BE(frame+7),+tags['og:image:width']);
 const apk=asset('/3%20Anh%20Em.apk');
 assert.ok(apk.includes('APK Sig Block 42'));
 const android=readFileSync('android/AndroidManifest.xml','utf8');
 assert.match(android,/android:label="Đảo Bí Ẩn"/);
 assert.match(android,/package="vn.game3anhem.game"/);
 const install=asset('/mobile.js').toString();
 assert.ok(install.includes('download="dao-bi-an-3.5.1.apk"'));
 assert.ok(install.includes('Tải Đảo Bí Ẩn · 3.5.1'));
 assert.doesNotMatch(install + asset('/voice.js').toString(),/Đảo Bí Ẩn Mic|3-anh-em-mic/i);
 assert.equal(JSON.parse(asset('/manifest.webmanifest')).name,'Đảo Bí Ẩn')
})


test('Đảo Bí Ẩn distributes the verified 3.5.1 APK separately from the 3.2 package',()=>{
 const file='dao-bi-an-3.5.1.apk';
 const apk=asset('/'+file);
 // SHA-256 recorded after apksigner, zipalign and Android manifest verification.
 assert.equal(createHash('sha256').update(apk).digest('hex'),'68debc81c9daf7c79fa3bb75b8a2ce10ea717fb854b59ddeff7b93ddbf7f58fc');
 assert.equal(createHash('sha256').update(asset('/dao-bi-an-3.5.0.apk')).digest('hex'),'136862993b37ddb77c8d91f785e28515e6b766c9ec5f934e08d2a5bfd45e9c6d');
 assert.deepEqual(readFileSync('android/res/drawable-nodpi/icon.png'),asset('/app/anh3-512.png'));
 assert.ok(readFileSync('android/AndroidManifest.xml','utf8').includes('android:versionCode="12" android:versionName="3.5.1"'));
 assert.ok(apk.includes('APK Sig Block 42'));
 assert.notDeepEqual(apk,asset('/3%20Anh%20Em.apk'));
 assert.equal(createHash('sha256').update(asset('/dao-bi-an-3.4.0.apk')).digest('hex'),'fbfb28965e45b3cef31face3fef58a82a80cd069f558001f6b5c957626746e3d');
 const build=readFileSync('android/build.sh','utf8');
 assert.ok(build.includes('package=vn.biti1903.daobian'));
 assert.ok(build.includes('ANH3_PATH=/dao-bi-an/'));
 assert.ok(!build.includes('/game-3-anh-em/'));
 assert.ok(asset('/mobile.js').toString().includes("new URL('"+file+"',location.href)"));
 const java=readFileSync('android/src/vn/game3anhem/anh3/GameActivity.java','utf8');
 assert.match(java,/Anh3Android\/3\.5\.1/);
 assert.ok(java.includes('resources.length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resources[0])'));
 assert.ok(java.includes('requestPermissions(new String[]{MIC}, VOICE)'));
 assert.ok(java.includes('canUseMic(r) && checkSelfPermission(MIC)'));
 assert.ok(!java.includes('RESOURCE_VIDEO_CAPTURE'))
});

test('Character creation uses manual customization only and Android still exports game photos',()=>{
 const creator=asset('/creator.js').toString();
 const java=readFileSync('android/src/vn/game3anhem/anh3/GameActivity.java','utf8');
 assert.doesNotMatch(creator,/type="file"|portrait-ai|faceImport/);
 assert.match(creator,/id="gender"/);
 assert.match(creator,/id="choosePin"/);
 assert.doesNotMatch(java,/onShowFileChooser|ACTION_OPEN_DOCUMENT/);
 assert.match(java,/Intent\.ACTION_CREATE_DOCUMENT/);
 assert.match(java,/getContentResolver\(\)\.openOutputStream/)
});

test('The Google Play build keeps payments outside the store and playing cards away, and only that build does',async()=>{
 const build=readFileSync('android/build.sh','utf8');
 assert.ok(build.includes('extra=" Anh3Play/$version"')&&build.includes('targetSdkVersion="36"'));
 const run=agent=>{
  const code="Object.defineProperty(globalThis,'navigator',{value:{userAgent:"+JSON.stringify(agent)+"},configurable:true});"+
   "globalThis.fetch=async()=>Response.json({rev:1,topup:true,settings:{closed:['pool'],numbers:{},colors:{id:'galaxy'},prices:{},labels:{},text:{}}});"+
   "const {site,loadSettings}=await import('./public/site.js');const {gameMenu}=await import('./public/game-menu.js');const {steps}=await import('./public/journey.js');"+
   "await loadSettings();const menu=gameMenu((action,html)=>'['+action+']',[],false);"+
   "console.log(JSON.stringify([site.topup,site.closed,menu.includes('[cards]'),menu.includes('[caro]'),steps().some(([,k])=>k.includes('cards'))]))";
  return JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',code],{encoding:'utf8'}))
 };
 assert.deepEqual(run('Android wv Anh3Android/3.5.1 Anh3Play/3.6.0'),[false,['pool','cards'],false,true,false]);
 assert.deepEqual(run('Android wv Anh3Android/3.5.1'),[true,['pool'],true,true,true])
});
