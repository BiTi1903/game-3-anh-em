import {adminAsset} from './admin-shell.js';
import html from '../admin/index.html';
import css from '../admin/style.css';
import js from '../admin/app.bundle.js';
import guard from '../admin/guard.bundle.js';
import administration from '../drizzle/0008_administration.sql';
import topup from '../drizzle/0009_topup.sql';
import mail from '../drizzle/0011_game_mail.sql';
import lobbyChat from '../drizzle/0010_lobby_chat.sql';
import fame from '../drizzle/0012_fame.sql';
import nestChat from '../drizzle/0013_nest_chat.sql';
import nestHearts from '../drizzle/0014_nest_hearts.sql';
import nestLinks from '../drizzle/0015_nest_links.sql';
import playerSafety from '../drizzle/0016_player_safety.sql';
import {openVoice} from './voice.js';
import {publicId} from './kick.js';
import {openNest} from './nest-live.js';
export {RoomVoice} from './voice.js';
export {ArenaLive} from './live.js';
import game from './index.js';
import {ready} from './bootstrap.js';
import rooms from '../drizzle/0000_rooms.sql';
import profiles from '../drizzle/0001_profiles.sql';
import codes from '../drizzle/0002_game_codes.sql';
import maze from '../drizzle/0003_maze.sql';
import password from '../drizzle/0004_password.sql';
import ranked from '../drizzle/0005_ranked.sql';

import resilience from '../drizzle/0006_resilience.sql';
import scores from '../drizzle/0007_scores.sql';
const schema = [
  ['0000_rooms.sql', rooms], ['0001_profiles.sql', profiles],
  ['0002_game_codes.sql', codes], ['0003_maze.sql', maze],
  ['0004_password.sql', password], ['0005_ranked.sql', ranked], ['0006_resilience.sql', resilience], ['0007_scores.sql', scores], ['0008_administration.sql', administration], ['0009_topup.sql', topup], ['0010_lobby_chat.sql', lobbyChat], ['0011_game_mail.sql', mail], ['0012_fame.sql', fame], ['0013_nest_chat.sql', nestChat], ['0014_nest_hearts.sql', nestHearts], ['0015_nest_links.sql', nestLinks], ['0016_player_safety.sql', playerSafety]
];
const routes = new Set(['/api/config', '/api/admin', '/api/profile', '/api/duel', '/api/room', '/api/topup', '/api/topup/sepay']);
export default {
  async fetch(request, env, ctx) {
    const url=new URL(request.url),path=url.pathname;
    if(path.startsWith('/admin')){
      const page=adminAsset(path,{html,css,js,guard});
      if(page)return page
    }
    const voice=/^\/api\/voice\/(arena|kitchen|caro|pool|tienlen)\/([A-Z0-9]{6})$/.exec(path);
    if (voice||path==='/api/live/nest'||/^\/api\/live\/[A-Z0-9]{6}$/.test(path)) {
      const origin=request.headers.get('Origin');
      const local=url.hostname==='127.0.0.1'&&origin===url.origin;
      if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket'||!local&&origin!=='https://biti1903.github.io')
        return new Response(null,{status:403});
      if(path==='/api/live/nest')return openNest(request,env);
      if(voice)return openVoice(request,env,voice[1],voice[2]);
      return env.ARENAS.getByName(path.slice(-6)).fetch(request)
    }
    if (!routes.has(path)) {
      return new Response(null, {status:404});
    }
    if (request.method === 'OPTIONS') return game.fetch(request, env);
    if (request.method !== 'POST') return new Response(null, {status:405, headers:{Allow:'POST, OPTIONS'}});
    try {
      await ready(env.DB, schema);
    } catch {
      return Response.json({error:'Chưa kết nối được dữ liệu game.'},
        {status:503, headers:{'cache-control':'no-store'}});
    }
    // Notify after D1 committed, even if the owner has already left Tổ Ấm.
    // A failed notification must never change the result of a save.
    const onHome=(uid,galas=[])=>ctx?.waitUntil(publicId(uid).then(id=>
      env.ARENAS.getByName('nest-street').fetch('https://nest.invalid/changed',{method:'POST',body:id,headers:{'X-Nest-Galas':galas.join()}})
    ).catch(()=>console.warn('Could not notify home visitors')));
    const response=await game.fetch(request,{onHome,DB:env.DB,ARENAS:env.ARENAS,D1_FRESH:true,CHIBI_RELEASE:env.CHIBI_RELEASE});
    response.headers.set('X-Chibi-Release',env.CHIBI_RELEASE||'local');
    return response;
  }
};
