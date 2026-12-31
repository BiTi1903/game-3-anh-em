// Plays the app on an emulator. A test build carries its steps with it (unity/tools/look.mjs) and says in the log when it
// wants a picture or a real finger; the app for players (`live`) only has to open and show its first screen.
// The pictures are of the whole screen and are printed at once, so that a run that stops half-way still shows them.
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {readFile,writeFile} from 'node:fs/promises';

const to=process.argv[2],live=process.argv[3]==='live',name=process.argv[4]?process.argv[4]+'-':'',adb=(...a)=>execFileSync('adb',a,{maxBuffer:1e8,timeout:60000}),wait=ms=>new Promise(done=>setTimeout(done,ms));
const shot=async n=>{
 try{await writeFile(to+'/'+n+'.png',adb('exec-out','screencap','-p'));execFileSync('python3',['-c',"import sys;from PIL import Image;Image.open(sys.argv[1]+'.png').convert('RGB').save(sys.argv[1]+'.jpg',quality=60)",to+'/'+n]);console.log('PICTURE emu-'+name+n+' '+(await readFile(to+'/'+n+'.jpg')).toString('base64'))}catch(e){console.log('No picture',n,String(e).slice(0,120))}
 console.log('  ',String(adb('shell','top','-b','-n1','-m4')).split('\n').slice(-5).map(l=>l.trim().slice(0,90)).join(' | '))
};
let server;if(!live){server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB_PATH:':memory:',PORT:'8137',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});await once(server.stdout,'data')}
// A line that says everything back.
if(!live){const {WebSocketServer}=await import('ws');new WebSocketServer({port:8138,handleProtocols:k=>[...k][0]}).on('connection',c=>c.on('message',(d,b)=>c.send(d,{binary:b})))}
const log=spawn('adb',['logcat','-v','raw','-s','Unity:*']),end=(ok,why)=>{console.log(why);log.kill();server?.kill();process.stdout.write('\n',()=>process.exit(ok?0:1))};let bad=0;
if(live){await wait(60000);await shot('0-mo');adb('shell','input','tap','270','600');await wait(5000);await shot('0-cham')}
setTimeout(()=>shot('het-gio').then(()=>{const on=!!String(adb('shell','pidof vn.biti1903.daobian.unity || true')).trim();end(live&&on,!live?'The steps took too long':on?'LIVE OK':'The app is gone')}),live?1000:2700000);
let turned='0';
for await(const line of createInterface({input:log.stdout})){
 if(line.trim())console.log('  ',line.slice(0,700));if(/Exception|GAME .*Error/.test(line)&&bad++>60)end(false,'Too many errors');
 let m=/^SHOT (\S+)/.exec(line);if(m)await shot(m[1]);
 if(m=/^HAND (\w+) (\d+) (\d+)/.exec(line)){
  if(m[1]==='tap')adb('shell','input','swipe',m[2],m[3],m[2],m[3],'90');else if(m[1]==='text')adb('shell','input','text',"'"+line.split(' ').slice(4).join('%s').replace(/[^\w%]/g,'')+"'");else if(m[1]==='back')adb('shell','input','keyevent','4');
  else if(m[1]==='turn'){turned=turned==='1'?'0':'1';adb('shell','settings','put','system','accelerometer_rotation','0');adb('shell','settings','put','system','user_rotation',turned);await wait(2500);
   console.log('  ',String(adb('shell','dumpsys window displays | grep -iE "mUserRotation|mCurrentRotation|LastOrientation|mCurrentAppOrientation|init=|cur=" | head -8')).replace(/\s+/g,' ').slice(0,500))}
 }
 if(line.startsWith('STEPS done')){console.log(String(adb('shell','dumpsys','meminfo','vn.biti1903.daobian.unity')).split('\n').filter(l=>/Native Heap|Graphics|GL mtrack|TOTAL|Java Heap|Unknown/.test(l)).map(l=>l.trim().slice(0,110)).join('\n'));
  // Out to the other apps and back.
  adb('shell','input','keyevent','3');await wait(6000);await shot('8-man-hinh-chinh');adb('shell','am','start','-n','vn.biti1903.daobian.unity/vn.game3anhem.anh3.GameActivity');await wait(12000);await shot('9-mo-lai');
  end(!!String(adb('shell','pidof vn.biti1903.daobian.unity || true')).trim(),'played')}
}
