// The name a player goes by, always read from the save on the server. A room or
// a chat never takes the name the page sends, so nobody can speak as someone else.
const tidy=v=>String(v??'').replace(/[<>&\x00-\x1f]/g,'').trim().slice(0,14);
export const cleanName=(v,fallback='Bạn chơi')=>tidy(v)||fallback;
export const shownName=user=>String(user.followName?user.heroNames?.[user.hero]||user.name:user.name||'').slice(0,14);
// The same choice in SQL. Old saves hold heroNames as an array, newer ones as an object.
export const nameSql=`coalesce(CASE WHEN json_extract(data,'$.followName') AND json_extract(data,'$.hero') IN (0,1) THEN
 nullif(json_extract(data,CASE json_type(data,'$.heroNames') WHEN 'array' THEN '$.heroNames['||json_extract(data,'$.hero')||']'
  ELSE '$.heroNames.'||json_extract(data,'$.hero') END),'') END,json_extract(data,'$.name'),'')`;
export async function nameOf(db,id){
 if(db.storage){
  const row=await db.storage.readPlayer(id);
  return row?cleanName(shownName(JSON.parse(row.data))):null
 }
 const row=await db.prepare('SELECT '+nameSql+' AS name FROM player_saves WHERE id=?').bind(id).first();
 return row?cleanName(row.name):null
}
// SQLite lower() only handles ASCII. Expand Vietnamese characters into
// literal GLOB sets and bind the pattern like any other query value.
const accents=new Map();
for(const family of ['aàáảãạăằắẳẵặâầấẩẫậ','eèéẻẽẹêềếểễệ','iìíỉĩị','oòóỏõọôồốổỗộơờớởỡợ','uùúủũụưừứửữự','yỳýỷỹỵ','dđ']){
 for(const c of family)accents.set(c,'['+family+family.toUpperCase()+']')
}
const letter=c=>{
 const low=c.toLowerCase(),up=c.toUpperCase();
 return accents.get(low)||('*?['.includes(c)?'['+c+']':low===up||low.length>1||up.length>1?c:'['+low+up+']')
};
export const namePattern=q=>'*'+Array.from(q.toLowerCase(),letter).join('')+'*';
