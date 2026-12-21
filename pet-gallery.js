import {stage} from './doll.js?v=49e8bc9ebeeb';
import {previewQueue} from './preview-queue.js?v=49e8bc9ebeeb';

export function gallery(page){
 let render;
 const scratch=document.createElement('canvas');
 const queue=previewQueue(page,'data-portrait',42,key=>{
  const [id,grade,mastery,lineage]=key.split('-').map(Number);
  render??=stage(scratch,true,true);
  const look=[];look[32]=id;look[51]=grade;
  render.dress(-1,look,false,false,mastery,lineage);
  const tile=document.createElement('canvas');
  tile.width=tile.height=100;
  tile.getContext('2d').drawImage(scratch,0,0,100,100);
  return tile
 });
 return {update:queue.update,reset:queue.reset,dispose(){queue.dispose();render?.dispose()}}
}
