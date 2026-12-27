import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {cpSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {player} from '../public/player.js';
import {gardenState} from '../public/farm.js';
import {aquarium} from '../public/aquarium.js';
import {origin,sandbox} from './fixtures/admin-sandbox.mjs';

test('Undo takes back one change only, or the whole save when asked',async()=>{
 const {approve,sql,call}=await sandbox();approve();
 const id='e'.repeat(64),user=player({hero:1,name:'Mận',coins:500,farm:gardenState(),aquarium:aquarium()});
 user.nest={start:0,level:2,own:{},skins:[],shine:{},jobs:{},plan:null,saves:[],day:'',order:'',look:{}};
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(user),Date.now());
 const saved=()=>JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data);
 const rev=()=>sql.prepare('SELECT rev FROM player_saves WHERE id=?').get(id).rev;
 const {catalog,limits,nestCatalog,petCatalog}=await call('home'),item=catalog.find(i=>i.heroes.includes(1)).key,thing=nestCatalog[0].id;
 assert.equal(petCatalog.length,42);assert.ok(limits['farm.harvests']>999999);
 const edit=patch=>call('edit',{id,rev:rev(),patch,reason:'Thử'}),last=async()=>(await call('history',{scope:id,before:Number.MAX_SAFE_INTEGER})).events[0];
 const {player:after}=await edit({coins:900,'nest.level':3,'guard.wins':5,grant:[item],grantPets:[7],grantFish:[2],grantNest:[[thing,2]]});
 assert.equal(after.values['guard.wins'],5);assert.equal(after.values['nest.level'],3);assert.ok(after.ownedPets.includes(7));
 assert.equal((await edit({grantNest:[['nope',1]]})).status,400);
 assert.equal((await edit({'nest.level':0})).status,400);
 const change=await last();
 assert.deepEqual([change.single,change.whole],[1,1]);
 // The player earns 50 gold and a pet before the owner changes their mind.
 const played=saved(),things=played.nest.own[thing];
 played.coins+=50;played.farm.hatched.push(9);played.aquarium.fish[0].meals=3;
 sql.prepare('UPDATE player_saves SET data=?,rev=rev+1 WHERE id=?').run(JSON.stringify(played),id);
 const {player:undone}=await call('undoPlayer',{id,rev:rev(),seq:change.seq,reason:'Nhầm'});
 assert.equal(undone.values.coins,550);assert.equal(undone.values['guard.wins'],0);assert.equal(undone.values['nest.level'],2);
 assert.deepEqual(undone.items,[]);assert.ok(!undone.ownedPets.includes(7)&&undone.ownedPets.includes(9));
 assert.equal(saved().nest.own[thing],things-2);assert.equal(saved().aquarium.fish[0].meals,3);
 assert.equal((await last()).single,0,'an undo itself can only be rolled back as a whole');
 const audit=await call('history',{scope:'attention',before:Number.MAX_SAFE_INTEGER});
 assert.ok(audit.events.some(e=>e.target===id&&e.attention));
 assert.equal((await call('undoPlayer',{id,rev:rev(),seq:(await last()).seq,reason:'x'})).status,409);
 const {player:whole}=await call('undoPlayer',{id,rev:rev(),seq:change.seq,whole:true,reason:'Về như cũ'});
 assert.equal(whole.values.coins,500);assert.ok(!whole.ownedPets.includes(9))
});

test('One gift reaches every open account once and says so in the history',async()=>{
 const {approve,sql,call,post,signed}=await sandbox();approve();
 const day=86400000,add=sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)'),now=Date.now();
 const ids=['a','b','c'].map(c=>c.repeat(64));
 ids.forEach((id,i)=>add.run(id,JSON.stringify(player({name:'P'+i,coins:100})),now-i*5*day));
 sql.prepare("INSERT INTO game_settings VALUES(?,'locked')").run('block:'+ids[1]);
 const coins=()=>ids.map(id=>JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data).coins);
 assert.equal((await call('gift',{days:0,count:true})).total,2);
 assert.equal((await call('gift',{days:3,count:true})).total,1);
 for(const bad of [{days:0,reason:'x'},{days:0,coins:-5,reason:'x'},{days:0,coins:1e9,reason:'x'},{days:0,coins:5}])assert.equal((await call('gift',bad)).status,400);
 const request=await signed({op:'gift',days:0,coins:250,gems:5,reason:'Mừng Giáng sinh'});
 assert.equal((await post(request)).total,2);assert.equal((await post(request)).status,409);
 assert.deepEqual(coins(),[350,100,350]);
 const row=sql.prepare('SELECT data,rev FROM player_saves WHERE id=?').get(ids[0]),{battleReceipt,gems}=JSON.parse(row.data);
 assert.deepEqual(battleReceipt.delta,{coins:250,gems:5});assert.equal(battleReceipt.rev,row.rev);assert.equal(gems,player({}).gems+5);
 const [entry]=(await call('history',{before:999})).events;
 assert.equal(entry.target,'gift');assert.match(entry.summary,/250 vàng, \+5 kim cương cho 2 người/);assert.equal(entry.canUndo,0)
});

test('Figures count each player once a day and read play from the saves',async()=>{
 const {approve,sql,post,call}=await sandbox();approve();
 const made=await post({op:'new',account:'bong',password:'123456',data:player({name:'Bống',coins:0})},'profile');
 assert.equal(made.status,200);
 const id=made.session.split('.')[0];
 sql.prepare('UPDATE player_saves SET updated=updated-? WHERE id=?').run(86400000,id);
 for(let rev=1;rev<4;rev++)assert.equal((await post({op:'save',rev,data:{...made.data,name:'Bống '+rev},steps:[]},'profile',origin,made.session)).status,200);
 sql.prepare("INSERT INTO match_points(match_id,player,kind,points) VALUES('m1',?,'caro',3),('m1','x','caro',0),('m2',?,'caro',1)").run(id,id);
 const info=await call('stats');
 assert.equal(info.status,200);assert.equal(info.total,1);assert.equal(info.week,1);
 assert.equal(info.days.length,14);assert.deepEqual([info.days[0].active,info.days[0].joined],[2,1],'the day of joining and one later save');assert.equal(info.days[0].gold,0);assert.equal(info.days[1].gold,null);
 assert.deepEqual(info.games.caro,{players:2,matches:2});assert.equal(info.games.nest.players,0)
});
test('Approving a device needs no installed package',()=>{
 // The Admin devices workflow holds the production token and installs nothing.
 const folder=mkdtempSync(join(tmpdir(),'anh3-device-'));
 try{
  for(const file of ['scripts/admin-device.mjs','scripts/deploy-cloudflare.mjs','scripts/pack-admin.mjs','production.json','wrangler.json'])cpSync(file,join(folder,file));
  const run=spawnSync(process.execPath,['--input-type=module','-e','await import('+JSON.stringify(pathToFileURL(join(folder,'scripts/admin-device.mjs')).href)+')'],{cwd:folder,encoding:'utf8'});
  assert.equal(run.status,0,run.stderr)
 }finally{rmSync(folder,{recursive:true,force:true})}
});

test('Checkpoint preview is read-only, rejects stale restores, and single undo cannot charge twice',async()=>{
 const {approve,sql,call}=await sandbox();approve();
 const id='8bcd1234'+'e'.repeat(56),user=player({name:'Mây',coins:240});
 user.nest={start:0,own:{},level:2};
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(user),Date.now());
 const person=async()=>(await call('player',{id})).player;
 const {rev,ownedNest}=await person(),reason='Ngày hội';
 assert.equal((await call('players',{offset:0,query:id.slice(0,8)})).players[0].id,id);
 const {seq}=await call('checkpoint',{id,rev,reason});
 assert.ok(seq);
 assert.equal((await call('checkpoint',{id,rev,reason})).status,409);
 const item=ownedNest[0].id;
 const patch=patch=>call('edit',{id,rev,reason,patch});
 assert.equal((await patch({revokeNest:[[item,1]]})).status,400);
 assert.equal((await patch({grantNest:[[item,999]]})).status,400);
 assert.equal((await patch({grantNest:[[item,2]],coins:300})).status,200);
 const without=await call('edit',{id,rev:rev+1,reason,patch:{revokeNest:[[item,1]],coins:360}});
 assert.equal(without.player.ownedNest.find(i=>i.id===item).free,1);
 const entries=(await call('history',{scope:id,query:'ngay hoi',before:100})).events;
 assert.equal(entries.length,3);
 const undo={id,rev:rev+2,seq:entries[0].seq,reason};
 const {after}=await call('previewUndo',undo);
 assert.equal(after.values.coins,300);assert.equal(after.ownedNest.find(i=>i.id===item).free,2);
 assert.equal((await person()).values.coins,360);
 assert.equal((await call('undoPlayer',undo)).status,200);
 assert.equal((await call('undoPlayer',{...undo,rev:rev+3})).status,409);
 assert.equal((await call('undoPlayer',{...undo,seq,whole:true})).status,409);
 const restore={...undo,seq,whole:true,rev:rev+3};
 assert.equal((await call('previewUndo',restore)).after.values.coins,240);
 assert.equal((await call('undoPlayer',restore)).player.values.coins,240)
});

test('Letters and notices are scoped to the session, idempotent and retractable',async()=>{
 const {approve,post,call,sql}=await sandbox();
 const create=async account=>(await post({op:'new',account,password:'351792',data:player({name:account})},'profile')).session;
 const a=await create('apple12'),b=await create('berry12');
 assert.ok(a&&b);
 const inbox=(session,op='inbox',p={})=>post({op,...p},'profile',origin,session);
 const stamp=async session=>(await post({op:'plaza',directory:false},'room',origin,session)).mailStamp;
 const emptyStamp=await stamp(b);
 assert.ok(emptyStamp);
 const letter={kind:'letter',sendId:crypto.randomUUID(),title:'Xin chào',body:'Chúc mừng!\nChúc bạn chơi vui.'};
 assert.equal((await call('sendMail',{...letter,id:'all'})).status,403);
 approve();
 const id=(await call('players',{query:'apple12',offset:0})).players[0].id;
 assert.equal((await call('sendMail',{...letter,id,body:' '})).status,400);
 assert.equal((await call('sendMail',{...letter,id:'a'.repeat(64)})).status,409);
 const {seq}=await call('sendMail',{...letter,id});
 assert.ok(seq);
 const personal=await stamp(a);
 assert.notEqual(personal,emptyStamp);
 assert.equal(personal,(await inbox(a,'mailBadge')).mailStamp);
 assert.equal(await stamp(b),emptyStamp);
 assert.equal((await call('sendMail',{...letter,id})).status,409);
 assert.equal((await inbox('')).status,401);
 assert.equal((await inbox(b,'inbox',{id})).messages.length,0);
 assert.equal((await inbox(b,'readMail',{seq})).status,404);
 assert.equal((await inbox(a)).messages[0].body,letter.body);
 const note=await call('sendMail',{...letter,id:'all',kind:'notice',sendId:crypto.randomUUID()});
 assert.equal((await inbox(a,'mailBadge')).count,1);
 const badge=await inbox(b,'mailBadge');
 assert.equal(badge.count,0);
 assert.notEqual(badge.mailStamp,emptyStamp);
 assert.equal(await stamp(b),badge.mailStamp);
 assert.notEqual(await stamp(a),personal);
 assert.equal(badge.notices[0].seq,note.seq);
 assert.equal((await inbox(b,'mailBadge',{after:note.seq})).notices.length,0);
 assert.equal((await inbox(b)).messages.length,0);
 assert.equal((await inbox(b,'readMail',{seq:note.seq})).status,404);
 assert.equal((await inbox(a,'inbox',{unread:true})).messages[0].seq,seq);
 for(let i=0;i<2;i++)assert.equal((await inbox(a,'readMail',{seq})).status,200);
 assert.equal((await inbox(a,'mailBadge')).count,0);
 assert.equal((await inbox(a,'inbox',{unread:true})).messages.length,0);
 assert.equal((await inbox(a)).messages[0].unread,0);
 sql.prepare('UPDATE game_mail SET sent=0 WHERE seq=?').run(note.seq);
 assert.equal((await inbox(b,'mailBadge')).notices.length,0);
 sql.prepare('UPDATE game_mail SET sent=? WHERE seq=?').run(Date.now(),note.seq);
 assert.equal((await call('withdrawMail',{seq:note.seq})).status,200);
 assert.equal(await stamp(b),emptyStamp);
 assert.equal(await stamp(a),personal);
 assert.equal((await call('withdrawMail',{seq:note.seq})).status,409);
 assert.deepEqual((await inbox(b,'mailBadge')).notices,[]);
 assert.equal((await inbox(b)).messages.length,0);
 assert.equal((await call('sentMail')).messages.length,2);
 assert.equal(sql.prepare("SELECT count(*) AS n FROM admin_events WHERE target='mail'").get().n,3);
 const privateNotice=await call('sendMail',{...letter,id,kind:'notice',sendId:crypto.randomUUID()});
 assert.equal((await inbox(a,'mailBadge')).notices[0].seq,privateNotice.seq);
 assert.deepEqual((await inbox(b,'mailBadge')).notices,[]);
 assert.equal((await inbox(a)).messages.length,1);
 assert.equal(sql.prepare('SELECT count(*) AS n FROM mail_reads').get().n,1)
});
