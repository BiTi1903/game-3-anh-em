// Regenerate after changing the clothing catalogue or model. All images come from the in-game rig.
import {atlasPage,savePicture} from './atlas-page.mjs';

await atlasPage(async page=>{
 for(const hero of [0,1]){
  const urls=await page.evaluate(async hero=>{
   const {stage}=await import('./doll.js');
   const {sheets,lookup,cropThumb}=await import('./wardrobe-thumbs.js');
   const {outfitSet}=await import('./outfit-sets.js');
   const {items,choose}=await import('./wardrobe.js');
   const user=(await import('./player.js')).player({hero});
   const mini=document.createElement('canvas'),thumb=stage(mini,true,true);
   const urls=sheets.map((_,sheet)=>{
    const {cells,rows}=lookup(hero,sheet),atlas=document.createElement('canvas');
    atlas.width=1000;atlas.height=rows*100;
    const ctx=atlas.getContext('2d');
    for(const [slot,group] of cells)for(const [id,index] of group){
     const look=slot?choose(user.look,slot,items(slot)[id]):outfitSet(user,id).look;
     const {frame,yaw}=cropThumb(slot,look);
     thumb.view(yaw,0,frame);thumb.dress(hero,look,frame);
     ctx.drawImage(mini,index%10*100,Math.floor(index/10)*100,100,100)
    }
    return atlas.toDataURL('image/webp',.89)
   });
   thumb.dispose();return urls
  },hero);
  for(const [i,url] of urls.entries())await savePicture('fitting-'+hero+'-'+i,url)
 }
});
