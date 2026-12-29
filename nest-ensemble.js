// Music that reaches the others at home. What somebody plays leaves in small
// parcels, and every page strikes the same keys on the same instrument a moment
// later. Nobody needs a recording: a note is four small numbers.
import {canPlay,freeOnly,near,packNote,parcel,unpackNote,voices} from './nest-music.js?v=807f7f670ecd';
import {songOf} from './nest-songs.js?v=807f7f670ecd';
const most=3,quiet=30000,cushion=150,sayAgain=20000;
export function nestEnsemble(app){
 const {ui,keys,toast}=app;
 let out=null,timer=0;const players=new Map(),said=new Map();
 function send(){
  clearTimeout(timer);timer=0;if(!out)return;const {t,notes}=out;out=null;
  app.sendNotes({t:Math.round(t),notes})
 }
 // The player struck a key, or is about to in `at` seconds.
 function share(key,{at=0,loud=1,long=.5}={}){
  const now=performance.now();out??={t:now,notes:[]};
  out.notes.push(packNote(now-out.t+at*1000,key,long,loud));
  if(out.notes.length>=parcel.most)send();else timer||=setTimeout(send,parcel.every)
 }
 // Before the first note, so that the others can fetch the instrument.
 const opening=song=>{send();app.sendNotes({t:Math.round(performance.now()),notes:[],song:song||''})};
 function leaveBand(by){const q=players.get(by);if(!q)return;clearTimeout(q.end);q.keys.drop();players.delete(by)}
 function overhear({by,on,t,tune,song}){
  if(!canPlay(on)||!ui.scene)return;
  const now=performance.now(),who=ui.scene.crowd.spot(by),kind=voices[on];
  if(song!==undefined&&who&&!ui.sheetName&&!ui.recital&&!ui.guide?.on&&now-(said.get(by+song)??-1e9)>sayAgain){
   said.set(by+song,now);toast(who.name+(songOf(song)?' đang đàn '+songOf(song).name+'.':freeOnly(on)?' đang đánh trống.':' đang đàn.'))
  }
  if(!app.user.sound||document.hidden)return;
  let q=players.get(by);
  if(q?.kind!==kind){
   leaveBand(by);if(players.size>=most)leaveBand(players.keys().next().value);
   q={kind,keys:keys.another(),ready:false,ahead:0,last:-1e9,end:0};players.set(by,q);
   const mine=q;q.keys.ready(kind).then(()=>{mine.ready=true},()=>{if(players.get(by)===mine)leaveBand(by)})
  }
  clearTimeout(q.end);q.end=setTimeout(()=>leaveBand(by),quiet);
  // Their clock against this one. A parcel that is late moves the rest of the music back.
  const gap=now-t;if(now-q.last>1500||gap+20>q.ahead)q.ahead=gap+cushion;q.last=now;
  if(!q.ready)return;
  const loud=near(who,ui.scene.hero)*(ui.recital?.6:1);
  for(const n of tune){const {after,key,long,loud:hard}=unpackNote(n);q.keys.strike(key,{at:(t+after+q.ahead-now)/1000,long,loud:hard*loud})}
 }
 function partBand(){clearTimeout(timer);timer=0;out=null;for(const by of [...players.keys()])leaveBand(by)}
 return {share,opening,overhear,partBand};
}
