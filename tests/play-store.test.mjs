// What Google Play asks for. Outside the fixed number of release cases, see scripts/test-core.mjs.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {player} from '../public/player.js';
import {sandbox} from './fixtures/admin-sandbox.mjs';

test('Reports show both names, count who reported, and stay out of reach of unapproved devices',async()=>{
 const {approve,sql,call}=await sandbox();
 assert.equal((await call('reports')).status,403);approve();
 const a='a'.repeat(64),b='b'.repeat(64),c='c'.repeat(64);
 const insert=sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)');
 for(const [id,name] of [[a,'Mây'],[b,'Ngọc']])insert.run(id,JSON.stringify(player({name,hero:1})),10);
 const add=sql.prepare('INSERT INTO player_reports(at,reporter,target,reason,place,said) VALUES(?,?,?,?,?,?)');
 add.run(1,a,b,0,'lobby','Lời khó nghe');add.run(2,c,b,3,'','');
 assert.equal((await call('home')).reports,2);
 const {reports}=await call('reports',{done:false});
 assert.deepEqual(reports.map(r=>[r.targetName,r.reporterName,r.reason,r.said,r.people]),
  [['Ngọc','Hồ sơ đã xóa','Tên không phù hợp','',2],['Ngọc','Mây','Quấy rối hoặc xúc phạm','Lời khó nghe',2]]);
 assert.equal((await call('closeReport',{id:reports[0].id,closed:true})).status,200);
 assert.deepEqual([(await call('home')).reports,(await call('reports',{done:true})).reports.length],[1,1]);
 assert.equal((await call('closeReport',{id:99,closed:true})).status,404);
 assert.equal((await call('reports',{before:'x'})).status,400)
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
