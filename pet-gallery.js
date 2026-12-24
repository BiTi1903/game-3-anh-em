import {stage} from './doll.js?v=8c39f1afaf41';
import {previewQueue} from './preview-queue.js?v=8c39f1afaf41';

// Two device pixels per CSS pixel on the largest card.
export const portraitSize=200;
export function gallery(page){
 let render;
 const scratch=document.createElement('canvas');
 const queue=previewQueue(page,'data-portrait',42,key=>{
  const [id,grade,mastery,lineage]=key.split('-').map(Number);
  render??=stage(scratch,true,portraitSize);
  const look=[];look[32]=id;look[51]=grade;
  render.dress(-1,look,false,false,mastery,lineage);
  const tile=document.createElement('canvas');
  tile.width=tile.height=portraitSize;
  tile.getContext('2d').drawImage(scratch,0,0,portraitSize,portraitSize);
  return tile
 });
 return {update:queue.update,reset:queue.reset,dispose(){queue.dispose();render?.dispose()}}
}
