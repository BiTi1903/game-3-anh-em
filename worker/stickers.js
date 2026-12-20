import {animalFor,stickerProgress} from '../public/sticker-book.js';

// Ordinary messages, room polling and the four starter faces need no query.
export async function lockedSticker(db,uid,keys){
 const pets=keys.map(animalFor).filter(Boolean);
 if(!pets.length)return '';
 const row=db.storage?await db.storage.readPlayer(uid):await db.prepare('SELECT data FROM player_saves WHERE id=?').bind(uid).first();
 const saved=row?JSON.parse(row.data):{};
 for(const a of pets){
  const {open,label}=stickerProgress(saved,a);
  if(!open)return a.name+' · '+label
 }
 return ''
}
