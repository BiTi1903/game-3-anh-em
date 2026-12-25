// Figures for the owner. A day runs on Vietnamese time, like the daily gifts.
export const dayKey=t=>new Date(t+7*3600000).toISOString().slice(0,10);
// One row for each day. The first save of the day counts the player once, so the
// table grows by a line or two a day and the saves need no extra column.
// The first player of a day also notes how much gold everyone holds.
export async function countDay(db,kind,now){
 const day=dayKey(now);
 const row=await db.prepare("INSERT INTO game_settings(key_name,secret) VALUES(?,'1') ON CONFLICT(key_name) DO UPDATE SET secret=CAST(CAST(secret AS INTEGER)+1 AS TEXT) RETURNING secret")
  .bind(kind+':'+day).first();
 if(kind==='active'&&row?.secret==='1')await db.prepare("INSERT OR IGNORE INTO game_settings(key_name,secret) SELECT ?,CAST(coalesce(sum(json_extract(data,'$.coins')),0) AS TEXT) FROM player_saves").bind('gold:'+day).run()
}

const has=path=>"coalesce(json_extract(data,'$."+path+"'),0)>0",listed=path=>"coalesce(json_array_length(data,'$."+path+"'),0)>0";
// Who has played what, read from the marks each game leaves in a save.
const marks={
 farm:has('farm.harvests'),pets:listed('farm.hatched'),fish:"coalesce(json_array_length(data,'$.aquarium.fish'),0)>1",
 nest:"json_type(data,'$.nest')='object'",guard:listed('guard.wins'),maze:has('mazeStages'),colorFind:has('colorBest'),
 kitchen:"json_extract(data,'$.lastKitchen') IS NOT NULL",map:has('rounds')
};
const matchNames={arena:'map',caro:'caro',pool:'pool',maze:'maze',bloom:'bloom',tienlen:'cards'};
export async function stats(db,now=Date.now()){
 const from=dayKey(now-13*86400000);
 const [totals,days,matches]=await Promise.all([
  db.prepare(`SELECT count(*) AS total,coalesce(sum(coins),0) AS coins,coalesce(max(coins),0) AS richest,coalesce(sum(gems),0) AS gems,
   sum(updated>=?) AS week,sum(updated>=?) AS month,${Object.keys(marks).map(k=>'sum('+k+') AS '+k).join(',')} FROM
   (SELECT updated,json_extract(data,'$.coins') AS coins,coalesce(json_extract(data,'$.gems'),30) AS gems,
    ${Object.entries(marks).map(([k,test])=>'coalesce('+test+',0) AS '+k).join(',')} FROM player_saves)`)
   .bind(now-7*86400000,now-30*86400000).first(),
  db.prepare("SELECT key_name AS name,CAST(secret AS INTEGER) AS n FROM game_settings WHERE key_name>=? AND key_name<'active;' OR key_name>=? AND key_name<'joined;' OR key_name>=? AND key_name<'gold;'").bind('active:'+from,'joined:'+from,'gold:'+from).all(),
  db.prepare('SELECT kind,count(DISTINCT match_id) AS matches,count(DISTINCT player) AS players FROM match_points GROUP BY kind').bind().all()
 ]);
 const counted=new Map(days.results.map(r=>[r.name,r.n]));
 const games=Object.fromEntries(Object.keys(marks).map(k=>[k,{players:totals[k]||0}]));
 for(const {kind,matches:n,players} of matches.results){
  const k=matchNames[kind];
  if(k)games[k]={players:Math.max(players,games[k]?.players||0),matches:n}
 }
 return {total:totals.total,week:totals.week||0,month:totals.month||0,coins:totals.coins,gems:totals.gems,richest:totals.richest,games,
  days:Array.from({length:14},(_,i)=>{const day=dayKey(now-i*86400000);return {day,active:counted.get('active:'+day)||0,joined:counted.get('joined:'+day)||0,gold:counted.get('gold:'+day)??null}})}
}
