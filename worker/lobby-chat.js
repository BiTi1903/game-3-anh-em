import {inviteLife,lobbyChatLife,lobbyPage} from '../public/chat.js';
import {reader} from './responses.js';

// The lobby and Tổ Ấm each have a conversation of their own, in a table of their
// own, with the same rules. Nothing said in one is ever read from the other.
const tables={lobby:'lobby_chat',nest:'nest_chat'};
// Messages, one row each. The id is the time of the message in
// milliseconds, moved on by one when two arrive together, so the primary key
// alone answers "what is new" and "what is older than twelve hours".
// Whoever the reader blocked is left out here, so the pages stay full.
const visible="(emote<>'invite' OR (id>? AND (target='' OR target=? OR sender=?))) AND sender NOT IN (SELECT other FROM player_blocks WHERE owner=?)";
const unpack=rows=>rows.map(({id,sender,target,emote,body})=>({id,from:sender,target,emote,...JSON.parse(body)})).reverse();
async function newest(db,place,me,now,{above,below=Number.MAX_SAFE_INTEGER,count=lobbyPage}){
 const {results}=await db.prepare('SELECT id,sender,target,emote,body FROM '+tables[place]+' WHERE id>? AND id<? AND '+visible+' ORDER BY id DESC LIMIT '+(count+1))
  .bind(above,below,now-inviteLife,me,me,me).all();
 return {chat:unpack(results.slice(0,count)),more:results.length>count}
}
// What a page is missing. `reset` tells it that more has been said than one
// page holds, so it starts again from these messages instead of leaving a gap.
export async function lobbyChat(db,me,now,after,place='lobby'){
 const start=now-lobbyChatLife;
 if(after===undefined)return {chat:(await newest(db,place,me,now,{above:start,count:24})).chat};
 const from=Number.isSafeInteger(after)&&after>start?after:0;
 const page=await newest(db,place,me,now,{above:Math.max(start,from)});
 return from&&!page.more?{chat:page.chat}:{...page,reset:true}
}
export const olderChat=(db,me,now,before,place='lobby')=>newest(db,place,me,now,{above:now-lobbyChatLife,below:before});
export async function sayInLobby(db,now,{from,target='',emote='',...body},place='lobby'){
 const table=tables[place];
 const row=await reader(db)(`INSERT INTO ${table}(id,sender,target,emote,body)
  VALUES(max(?,coalesce((SELECT max(id) FROM ${table}),0)+1),?,?,?,?) RETURNING id`,now,from,target,emote,JSON.stringify({...body,at:now}));
 await db.prepare('DELETE FROM '+table+' WHERE id<?').bind(now-lobbyChatLife).run();
 return row.id
}
export const invitedLately=(db,now,{from,target,roomCode})=>reader(db)(
 "SELECT 1 AS yes FROM lobby_chat WHERE id>? AND sender=? AND target=? AND emote='invite' AND json_extract(body,'$.roomCode')=?",now-5000,from,target,roomCode);
