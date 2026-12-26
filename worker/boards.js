import {levels} from '../public/farm.js';
import {oldScores,scoreRule} from '../public/farm-catalog.js';

// Progress on each island comes from the save the server has already replayed.
// Ties on the score fall back to the second value. Reads scan the saves on
// purpose: an index here would add row writes to every autosave.
export const saved=path=>"CAST(coalesce(json_extract(data,'$."+path+"'),0) AS INTEGER)";
const listed=path=>"coalesce(json_array_length(data,'$."+path+"'),0)";
// A save its owner has not opened since the points changed is shown on today's scale.
const oldScore=oldScores.toReversed().map(([from,points,each])=>'WHEN '+saved('farm.harvests')+'>='+from+' THEN '+points+'+('+saved('farm.harvests')+'-'+from+')*'+each).join(' ');
export const islandBoards={
 farm:{score:'(CASE WHEN '+saved('farm.scoreRule')+'='+scoreRule+' THEN '+saved('farm.harvests')+' '+oldScore+' ELSE 0 END)',extra:saved('farm.delivered')},
 // Every pet starts at level 1 and gains one for each threshold its meals reach.
 pets:{score:listed('farm.hatched'),extra:listed('farm.hatched')+"+coalesce((SELECT SUM("+
  levels.slice(1).map(n=>'(value>='+n+')').join('+')+") FROM json_each(data,'$.farm.fed')),0)"},
 // Count species the way the tank does: those met before plus those kept now.
 fish:{score:"(SELECT count(*) FROM (SELECT value FROM json_each(data,'$.aquarium.seen') UNION "+
  ['fish','reserve'].map(list=>"SELECT json_extract(value,'$.id') FROM json_each(data,'$.aquarium."+list+"')").join(' UNION ')+'))',
  extra:saved('aquarium.rank')+'+1'}
};
