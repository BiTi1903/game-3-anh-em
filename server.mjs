import {adminAsset} from './worker/admin-shell.js';
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,statSync} from 'node:fs';
import path from 'node:path';
import game from './worker/index.js';

// Development always uses SQLite, never live cloud storage.
const local=true;
const dbPath=process.env.DB_PATH||'chibi-dev-d1.sqlite';
const sqlite=new DatabaseSync(dbPath);
sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;');
sqlite.exec(readFileSync('drizzle/0000_rooms.sql','utf8').replace('CREATE TABLE rooms','CREATE TABLE IF NOT EXISTS rooms'));
sqlite.exec(readFileSync('drizzle/0001_profiles.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0002_game_codes.sql','utf8'));
if(!sqlite.prepare("PRAGMA table_info(rooms)").all().some(c=>c.name==='p4'))sqlite.exec(readFileSync('drizzle/0003_maze.sql','utf8'));
if(!sqlite.prepare("PRAGMA table_info(player_saves)").all().some(c=>c.name==='verifier'))sqlite.exec(readFileSync('drizzle/0004_password.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0005_ranked.sql','utf8'));

const statements=new Map();
const DB={
 local,
 batch(queries){
  sqlite.exec('BEGIN IMMEDIATE');
  try{
   const rows=queries.map(q=>({results:q.all().results}));
   sqlite.exec('COMMIT');return rows
  }catch(e){sqlite.exec('ROLLBACK');throw e}
 },
 prepare(q){
  let s=statements.get(q);
  if(!s){
   s=sqlite.prepare(q);
   if(statements.size>=128)statements.delete(statements.keys().next().value);
   statements.set(q,s)
  }
  return {
   bind(...a){
    return {
     first:()=>s.get(...a),
     run:()=>s.run(...a),
     all:()=>({results:s.all(...a)})
    }
   }
  }
 }
};

if(!sqlite.prepare("PRAGMA table_info(player_saves)").all().some(c=>c.name==='receipt'))sqlite.exec(readFileSync('drizzle/0006_resilience.sql','utf8'));

sqlite.exec(readFileSync('drizzle/0007_scores.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0008_administration.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0009_topup.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0010_lobby_chat.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0011_game_mail.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0012_fame.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0013_nest_chat.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0014_nest_hearts.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0015_nest_links.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0016_player_safety.sql','utf8'));
const adminFiles={html:readFileSync('admin/index.html'),css:readFileSync('admin/style.css')};
// The garden tab needs a packed script. Without esbuild it shows plain numbers.
try{
 await (await import('./scripts/pack-admin.mjs')).packAdmin();
 adminFiles.js=readFileSync('admin/app.bundle.js');
 adminFiles.guard=readFileSync('admin/guard.bundle.js')
}catch(e){
 adminFiles.js??="document.getElementById('root').textContent='Chưa đóng gói được trang quản trị. Kiểm tra npm ci và chạy lại máy chủ.'";
 adminFiles.guard='export const missing=true';
 console.error('Chưa đóng gói được trang Vườn Hộ Vệ của Admin: '+e.message)
}
const types={
 json:'application/json',
 bin:'application/octet-stream',
 webmanifest:'application/manifest+json',
 apk:'application/vnd.android.package-archive',
 jpg:'image/jpeg',png:'image/png',
 html:'text/html; charset=utf-8',
 css:'text/css; charset=utf-8',
 js:'text/javascript; charset=utf-8',
 mp3:'audio/mpeg',mp4:'video/mp4',webp:'image/webp',
 woff2:'font/woff2',
 svg:'image/svg+xml'
};

const apiRoutes=new Set(['/api/config','/api/admin','/api/room','/api/profile','/api/duel','/api/topup','/api/topup/sepay']);
const pubDir=path.resolve('public');
const port=Number(process.env.PORT||8080);

const server=http.createServer(async(req,res)=>{
 try{
  const host=req.headers.host||'localhost';
  const url=new URL(req.url,'http://'+host);
  if(url.pathname==='/healthz'){
   res.writeHead(200,{'content-type':'text/plain'});res.end('ok');return
  }
  const consolePage=adminAsset(url.pathname,adminFiles);
  if(consolePage){
   res.writeHead(200,Object.fromEntries(consolePage.headers));
   res.end(Buffer.from(await consolePage.arrayBuffer()));return
  }
  if(apiRoutes.has(url.pathname)){
   const chunks=[];
   for await(const chunk of req)chunks.push(chunk);
   const body=Buffer.concat(chunks);
   const headers=new Headers();
   for(const [k,v] of Object.entries(req.headers)){
    if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(', '):v)
   }
   const fwd=(req.headers['x-forwarded-for']||'').toString().split(',')[0].trim();
   if(fwd&&!headers.has('cf-connecting-ip'))headers.set('cf-connecting-ip',fwd);
   const request=new Request(url.href,{
    method:req.method,
    headers,
    body:['GET','HEAD','OPTIONS'].includes(req.method)?undefined:body
   });
   const result=await game.fetch(request,{DB,D1_FRESH:true});
   res.writeHead(result.status,Object.fromEntries(result.headers));
   res.end(Buffer.from(await result.arrayBuffer()));
   return
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  const file=path.resolve(pubDir,'.'+(url.pathname==='/'?'/index.html':url.pathname.replaceAll('%20',' ')));
  if(!file.startsWith(pubDir+'/')||!statSync(file,{throwIfNoEntry:false})?.isFile()){
   res.writeHead(404);res.end('Not Found');return
  }
  const ext=file.endsWith('-shard1')?'bin':file.split('.').at(-1);
  res.writeHead(200,{'content-type':types[ext]||'application/octet-stream','cache-control':'no-store'});
  if(req.method==='HEAD'){res.end();return}
  res.end(readFileSync(file))
 }catch(e){
  console.error(e);
  if(!res.headersSent)res.writeHead(500,{'content-type':'application/json'});
  res.end(JSON.stringify({error:'Lỗi máy chủ.'}))
 }
});
server.listen(port,process.env.HOST||'0.0.0.0',()=>console.log('Đảo Bí Ẩn server listening on',server.address().port));
