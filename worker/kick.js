import {hashText} from './access.js';

// Someone the host removed cannot come back with the code. Only a new invitation
// from the host opens the room for them again. Public ids are stored, never accounts.
const publicIds=new Map();
export async function publicId(id){
 if(publicIds.has(id))return publicIds.get(id);
 const fid=(await hashText(id)).slice(0,10);
 if(publicIds.size>=4096)publicIds.delete(publicIds.keys().next().value);
 publicIds.set(id,fid);
 return fid
}
export const kickedOut='Chủ phòng đã kick bạn khỏi phòng. Chờ chủ phòng mời lại nhé.';
export const kickLater='Đợi xong ván rồi kick nhé.';
export const kickGone='Người này vừa rời phòng.';
export const addKicked=(list,entry)=>[...(Array.isArray(list)?list:[]).filter(k=>(k.id||k)!==(entry.id||entry)),entry].slice(-24);
export const isKicked=async(list,uid)=>Array.isArray(list)&&list.length>0&&list.includes(await publicId(uid));

const without=(column,item)=>"json_set("+column+",'$.kicked',(SELECT json_group_array("+(item==='value'?'value':'json(value)')+") FROM json_each("+column+",'$.kicked') WHERE "+item+"<>?))";
export async function forgive(db,kind,code,host,guest){
 if(['caro','pool','tienlen'].includes(kind))
  return db.prepare("UPDATE duels SET state="+without('state','value')+" WHERE code=? AND a=? AND json_array_length(state,'$.kicked')>0").bind(guest,code,host).run();
 if(kind==='kitchen')
  return db.prepare("UPDATE rooms SET p4="+without('p4','value')+" WHERE code=? AND phase='kitchen' AND host=? AND json_array_length(p4,'$.kicked')>0").bind(guest,code,host).run();
 return db.prepare("UPDATE rooms SET p0="+without('p0',"json_extract(value,'$.id')")+" WHERE code=? AND phase NOT IN ('kitchen','plaza','chat') AND json_extract(p0,'$.uid')=? AND json_array_length(p0,'$.kicked')>0").bind(guest,code,host).run()
}
