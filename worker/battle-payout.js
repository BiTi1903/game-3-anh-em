import {battleReward} from '../public/battle-rewards.js';

// D1 serializes the batch. Each update is guarded by the same unique key
// as the points insert, so replays and concurrent finish calls pay once.
export async function settleBattle(db,mid,kind,members,winner,frame){
 const jobs=[];
 for(const seat of members){
  if(!seat.payout)continue;
  const delta=battleReward(kind,frame.p.find(p=>p.id===seat.id),winner);
  const fields=Object.keys(delta).map(k=>"'$."+k+"',coalesce(json_extract(data,'$."+k+"'),0)+?");
  const query="UPDATE player_saves SET data=json_set(data,"+fields.join(',')+
   ",'$.battleReceipt',json_object('base',rev,'rev',rev+1,'match',?,'delta',json(?))),updated=?,rev=rev+1 "+
   "WHERE id=? AND NOT EXISTS(SELECT 1 FROM match_points WHERE match_id=? AND player=?)";
  jobs.push(db.prepare(query).bind(...Object.values(delta),mid,JSON.stringify(delta),Date.now(),seat.uid,mid,seat.uid))
 }
 const args=members.flatMap(m=>[mid,m.uid,kind,winner===-1?1:m.id===winner?3:0]);
 jobs.push(db.prepare('INSERT OR IGNORE INTO match_points(match_id,player,kind,points) VALUES '+members.map(()=>'(?,?,?,?)').join(',')).bind(...args));
 await db.batch(jobs)
}
