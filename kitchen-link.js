// A stale reservation is released by its private visit ID, never by room code alone.
export function reservation(modal,request){
 const form=modal.querySelector('.pan3');
 return ticket=>{
  if(!modal.open||!form?.isConnected||form!==modal.querySelector('.pan3')){
   if(ticket?.visit)request({action:'leave',code:ticket.code,visit:ticket.visit}).catch(()=>{});
   return false
  }
  return true
 }
}
export function kitchenLink({code,me,visit,position,move,refresh}){
 let ws,next=0,last='',lastMove=0,activity=Date.now(),timer,changeTimer,closed=false;
 const latest=new Map();
 const active=()=>ws?.readyState===1;
 function send(data){
  if(!active()||ws.bufferedAmount>1024)return;
  try{ws.send(data)}catch{ws.close()}
 }
 function tick(){
  if(closed||document.hidden)return;
  const now=Date.now();
  if(!ws&&visit&&now>=next&&typeof WebSocket!=='undefined'){
   next=now+30000;
   const url=new URL('/api/live/'+code,'https://chibi-blast-dao-may.lebaothien19032003.workers.dev');
   url.protocol=url.protocol==='https:'?'wss:':'ws:';
   try{
    const socket=new WebSocket(url,['kitchen-v1','k'+me+'t'+visit]);ws=socket;
    socket.onclose=()=>{
     if(ws!==socket)return;
     ws=null;latest.clear();activity=Date.now();
     if(!closed)refresh()
    };
    socket.onopen=()=>{if(!closed&&ws===socket){last='';refresh()}};
    socket.onmessage=e=>{
     if(closed||ws!==socket)return;
     try{
      const msg=JSON.parse(e.data);
      if(msg.refresh){activity=Date.now();refresh()}
      else if(msg.at){latest.set(msg.id,{at:msg.at,time:Date.now()});move(msg.id,msg.at)}
     }catch{socket.close()}
    }
   }catch{ws=null}
  }
  const {x,z,yaw}=position();
  const data=JSON.stringify([x,z,yaw].map(v=>Math.round(v*100)/100));
  if(data!==last){last=data;activity=now;lastMove=now;send(data)}
  else if(active()&&now-lastMove>12500){lastMove=now;send(data)}
 }
 timer=setInterval(tick,115);
 return {
  // A heartbeat can carry older D1 coordinates than the live stream.
  reapply(players){
   const now=Date.now();
   for(const [id,packet] of latest){
    if(now-packet.time>14000||!players.some(p=>p.id===id))latest.delete(id);
    else move(id,packet.at)
   }
  },
  changed(){
   activity=Date.now();
   if(!changeTimer)changeTimer=setTimeout(()=>{changeTimer=null;send('change')},185)
  },
  delay(count){
   if(document.hidden)return 14000;
   if(active())return count>1?10500:13500;
   if(count<=1)return 4200;
   return Date.now()-activity<2000?480:2600
  },
  stop(){closed=true;clearTimeout(changeTimer);clearInterval(timer);ws?.close();ws=null}
 }
}
