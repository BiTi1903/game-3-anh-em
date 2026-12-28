import {hearts,medals,weekOf,daysLeft} from '../public/nest-hearts.js';
import {farmDay} from '../public/farm.js';
import {publicId} from './kick.js';
import {answer,error} from './responses.js';
import {cleanName,nameSql} from './names.js';

// Nhà đẹp: one heart from each guest to each home in a week, and the homes with
// the most. A blocked account, or one without a home, neither ranks nor gives.
const home="json_type(data,'$.nest')='object' AND NOT EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked')";
const count=`SELECT target,count(*) AS n,max(at) AS last FROM nest_hearts JOIN player_saves ON id=target WHERE week=? AND ${home} GROUP BY target`;
const keptWeeks=8;

export async function heartVisit(db,d,uid,ownerOf){
 const now=Date.now(),week=weekOf(now),day=farmDay(now);
 const one=(sql,...v)=>db.prepare(sql).bind(...v).first();
 const standing=(at,who)=>one(`WITH c AS (${count}) SELECT m.n,(SELECT count(*) FROM c WHERE c.n>m.n OR c.n=m.n AND (c.last<m.last OR c.last=m.last AND c.target<m.target))+1 AS rank FROM c m WHERE m.target=?`,at,who);
 // The cup from last week, or nothing.
 const cup=async who=>{const q=await standing(week-1,who);return q?.rank<=medals?{medal:q.rank}:{}};
 if(d.garden==='medal')return answer(await cup(uid));
 if(d.garden==='beauty'){
  const at=week-(d.last?1:0);
  const [{results},mine]=await Promise.all([
   // Who reached the same number first stands higher.
   db.prepare(`SELECT c.*,${nameSql} AS name,json_extract(data,'$.hero') AS hero,json_extract(data,'$.nest.level') AS level,EXISTS(SELECT 1 FROM nest_hearts WHERE week=? AND target=c.target AND giver=?) AS given
    FROM (${count}) c JOIN player_saves ON id=c.target ORDER BY n DESC,last,c.target LIMIT ?`).bind(at,uid,at,hearts.listed).all(),
   standing(at,uid)
  ]);
  const homes=await Promise.all(results.map(async r=>({id:await publicId(r.target),name:cleanName(r.name,'Tân binh'),hero:r.hero===1?1:0,level:Number.isSafeInteger(r.level)?r.level:1,n:r.n,given:!!r.given,me:r.target===uid})));
  return answer({homes,mine:mine?{n:mine.n,rank:mine.rank}:null,days:daysLeft(now)})
 }
 const owner=await ownerOf(d.target);
 if(!owner||owner===uid||!await one('SELECT 1 AS ok FROM player_saves WHERE id=? AND '+home,owner))return error('Nhà này tạm vắng. Mở lại danh sách nhé.',404);
 if(d.garden==='heart'){
  if(!await one('SELECT 1 AS ok FROM player_saves WHERE id=? AND '+home,uid))return error('Dựng nhà của bạn trước rồi thả tim nhé.',409);
  // One statement, so two taps at once cannot pass the daily limit.
  await db.prepare('INSERT OR IGNORE INTO nest_hearts(week,target,giver,day,at) SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM nest_hearts WHERE giver=? AND day=?)<?').bind(week,owner,uid,day,now,uid,day,hearts.daily).run();
 }
 const [{n,given},{used}]=await Promise.all([
  one('SELECT count(*) AS n,coalesce(sum(giver=?),0) AS given FROM nest_hearts WHERE week=? AND target=?',uid,week,owner),
  one('SELECT count(*) AS used FROM nest_hearts WHERE giver=? AND day=?',uid,day)
 ]);
 if(d.garden==='heart'){
  if(!given)return error(hearts.daily?'Hôm nay bạn đã thả hết tim. Mai quay lại nhé!':'Thả tim đang tạm đóng.',409);
  if(used===1)await db.prepare('DELETE FROM nest_hearts WHERE week<?').bind(week-keptWeeks).run()
 }
 return answer({n,given:!!given,left:Math.max(0,hearts.daily-used),...await cup(owner)})
}
