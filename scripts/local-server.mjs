// The Worker's room API over a database in memory, for UI tests with several players.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {issueSession,siteKey} from '../worker/access.js';
import {room} from '../worker/index.js';
import {publicId} from '../worker/kick.js';
import {account,signIn} from './local-pages.mjs';

export async function gameServer(){
 const db=new DatabaseSync(':memory:');
 for(const name of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
 const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:async()=>s.get(...v),run:async()=>s.run(...v),all:async()=>({results:s.all(...v)}),now:()=>s.run(...v)}}}},
  async batch(list){db.exec('BEGIN');try{for(const q of list)q.now();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}};
 const cors={'Access-Control-Allow-Origin':'*'};
 let players=0;
 // One more account, without a page. ask() speaks to the server for it.
 async function add(data){
  const id=(++players).toString(16).repeat(64),session=await issueSession(await siteKey(DB),id);
  db.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(data),Date.now());
  const send=body=>room(new Request('https://example.invalid/api/room',{method:'POST',headers:{'content-type':'application/json','X-Game-Session':session},body}),DB);
  return {id:await publicId(id),send,ask:async body=>(await send(JSON.stringify({op:'plaza',...body}))).json()}
 }
 return {
  add,
  // Signs a new player in on this page and leaves them in the lobby.
  async join(page,data){
   const player=await add(data);
   await page.route('**/api/room',async route=>{
    const answer=await player.send(route.request().postData());
    return route.fulfill({status:answer.status,headers:cors,contentType:'application/json',body:await answer.text()})
   });
   await page.addInitScript(()=>{localStorage.setItem('anh3.welcomeFilm.v1','1');localStorage.setItem('anh3.installSeen','1')});
   await signIn(page,account(data));
   return player
  }
 }
}
