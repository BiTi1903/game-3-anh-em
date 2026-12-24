import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import game from '../worker/index.js';
import {player} from '../public/player.js';
import {hashText} from '../worker/access.js';

const hex=buf=>Buffer.from(buf).toString('hex');
const origin='https://example.test';
// One owner device, one database and any number of players, all in memory.
async function sandbox(){
 const sql=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
 const db={
  prepare(query){
   const p=sql.prepare(query);
   return {bind(...args){return {first:()=>p.get(...args),run:()=>p.run(...args),all:()=>({results:p.all(...args)})}}}
  },
  batch(queries){
   sql.exec('BEGIN');
   try{const rows=queries.map(q=>q.all());sql.exec('COMMIT');return rows}
   catch(e){sql.exec('ROLLBACK');throw e}
  }
 };
 let visits=0;
 async function post(path,body,session=''){
  const headers={Origin:origin,'Content-Type':'application/json','X-Game-Session':session,'cf-connecting-ip':'10.0.0.'+(++visits)};
  const r=await game.fetch(new Request(origin+'/api/'+path,{method:'POST',headers,body:JSON.stringify(body)}),{DB:db,D1_FRESH:true});
  return {status:r.status,...await r.json()}
 }
 const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
 const key=hex(await crypto.subtle.exportKey('raw',pair.publicKey)),device=await hashText(key);
 const approve=()=>sql.prepare('INSERT INTO admin_devices VALUES(?,?)').run(device,Date.now());
 async function owner(op,args={}){
  const message=JSON.stringify({at:Date.now(),op,...args});
  const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode('3anh-admin-v1:'+message)));
  return post('admin',{key,message,signature})
 }
 const play=(op,account,password,more={},session)=>post('profile',{op,account,password,...more},session);
 async function join(account,password){
  const made=await play('new',account,password,{data:player({name:'Mây',rounds:23})});
  assert.equal(made.status,200);
  return {...made,id:made.session.split('.')[0]}
 }
 // Find the profile by login name, as the owner does, then ask for a code.
 async function issue(account,patch={}){
  const {players}=await owner('players',{query:account,offset:0});
  return owner('resetCode',{id:players[0].id,rev:players[0].rev,account,reason:'Nhắn từ số quen',...patch})
 }
 return {sql,owner,approve,play,join,issue}
}

test('A code from the owner lets a player choose a new password and keeps the progress',async()=>{
 const {sql,approve,owner,play,join,issue}=await sandbox();approve();
 const {id,session,data}=await join('Hoa lam','012345');
 assert.equal((await play('recover','Hoa lam','999999')).status,401);
 const issued=await issue('  HOA LAM ');
 assert.equal(issued.status,200);assert.match(issued.code,/^[A-HJ-NP-Z2-9]{12}$/);
 assert.ok(issued.player.codeUntil>Date.now()+23*3600000&&issued.player.codeUntil<=Date.now()+24*3600000);
 // Neither the history nor the database can reveal a code that is still valid.
 for(const table of ['game_settings','admin_events','player_saves'])
  assert.equal(JSON.stringify(sql.prepare('SELECT * FROM '+table).all()).includes(issued.code),false);
 const [entry]=(await owner('history',{before:999,scope:id})).events;
 assert.equal(entry.summary,'Cấp mã đặt lại mật khẩu · Nhắn từ số quen');assert.equal(entry.canUndo,0);
 // Issuing a code changes nothing for the player until the code is used.
 assert.equal((await play('latest','','',{rev:1},session)).status,200);
 const code=issued.code.toLowerCase().match(/.{4}/g).join('-');
 assert.equal((await play('recover','hoa lam','063519',{code})).status,200);
 assert.equal((await play('recover','hoa lam','111111',{code})).status,401);
 assert.equal((await play('latest','','',{rev:1},session)).status,401);
 assert.equal((await play('load','hoa lam','012345')).status,401);
 const back=await play('load','hoa lam','063519');
 assert.equal(back.status,200);assert.deepEqual(back.data,data);
 const {player:after}=await owner('player',{id});
 assert.equal(after.codeUntil,0);assert.ok(after.resetAt>0);
 assert.equal((await play('save','','',{rev:back.rev,data:back.data,steps:[]},back.session)).status,200)
});

test('Only an approved device can issue a code, and only for the login name it was given',async()=>{
 const {sql,approve,owner,join,issue}=await sandbox();
 const {id}=await join('hoa','012345');await join('nam','012345');
 const ask=(patch={})=>owner('resetCode',{id,rev:1,account:'hoa',reason:'Hỗ trợ',...patch});
 assert.equal((await ask()).status,403);approve();
 for(const bad of [{account:'nam'},{account:'Mây'},{account:undefined},{reason:' '},{reason:'<b>'},{id:'hoa'}]){
  const r=await ask(bad);assert.equal(r.status,400);assert.equal(r.code,undefined)
 }
 assert.equal((await ask({rev:7})).status,409);
 assert.equal((await ask({id:'a'.repeat(64)})).status,404);
 assert.equal(sql.prepare("SELECT count(*) AS n FROM game_settings WHERE key_name GLOB 'code:*'").get().n,0);
 assert.equal(sql.prepare('SELECT count(*) AS n FROM admin_events').get().n,0);
 // An edit after a code takes the next revision. The two never collide.
 assert.equal((await issue('hoa')).player.rev,2);
 assert.equal((await owner('edit',{id,rev:2,patch:{coins:5},reason:'Hỗ trợ'})).player.rev,3)
});

test('A code dies when it expires, is replaced, belongs to someone else or the password changes',async()=>{
 const {sql,approve,play,join,issue}=await sandbox();approve();
 const {session}=await join('hoa','012345');await join('nam','012345');
 const {code:saved}=await play('backup','hoa','012345',{},session);
 const first=await issue('hoa'),second=await issue('hoa');
 const use=(code,account='hoa')=>play('recover',account,'063519',{code});
 assert.equal((await use(first.code)).status,401);
 assert.equal((await use(second.code,'nam')).status,401);
 assert.equal((await use(second.code.slice(1)+'A')).status,401);
 const key='code:'+second.player.id,read=()=>sql.prepare('SELECT secret FROM game_settings WHERE key_name=?').get(key);
 const write=secret=>sql.prepare('UPDATE game_settings SET secret=? WHERE key_name=?').run(secret,key);
 const {secret}=read();
 write(Date.now()-1+'.'+secret.split('.')[1]);
 assert.equal((await use(second.code)).status,410);
 assert.equal((await play('load','hoa','012345')).status,200);
 // A code saved long ago still works, and using it cancels the one from the owner.
 write(secret);
 assert.equal((await use(saved)).status,200);assert.equal(read(),undefined);
 sql.prepare('INSERT INTO game_settings VALUES(?,?)').run(key,secret);
 assert.equal((await use(second.code)).status,401);
 assert.equal((await play('load','hoa','063519')).status,200)
});

test('The owner can publish how to ask for a code',async()=>{
 const {approve,owner}=await sandbox();approve();
 const {settings}=await owner('home');
 const publish=help=>owner('publish',{rev:0,settings:{...settings,text:{help}}});
 assert.equal((await publish('x'.repeat(121))).status,400);
 assert.equal((await publish('<a>')).status,400);
 assert.equal((await publish('Zalo nhóm Đảo Bí Ẩn')).settings.text.help,'Zalo nhóm Đảo Bí Ẩn')
});
