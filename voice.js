// Keep one audio graph per call. The room relays short mono packets without storage.
export function voiceChat({currentRoom,session,toast}){
 const bar=document.createElement('div');
 bar.id='voiceBar';bar.hidden=true;
 bar.innerHTML='<button type="button" aria-pressed="false"></button><button type="button" aria-label="Rời thoại">×</button>';
 document.body.append(bar);
 const [mute,exit]=bar.children;
 const logo=document.querySelector('#brand'),modal=document.querySelector('#modal');
 function position(){
  const lobby=!document.querySelector('#lobby').hidden;
  const parent=modal?.open?modal:lobby&&logo?logo:document.body;
  if(bar.parentElement!==parent)parent.append(bar)
 }
 const switches=[];
 for(const head of document.querySelectorAll('.gcHead,.plazaPanelHead')){
  const b=document.createElement('button');
  b.type='button';b.className='roomMic';b.hidden=true;
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg>';
  b.onclick=()=>call?leave():start();
  head.firstChild.after(b);switches.push(b)
 }
 function channel(){
  const r=currentRoom();
  if(r)return (['kitchen','caro','pool','tienlen'].includes(r.kind)?r.kind:'arena')+'/'+r.code
 }
 let call,speakTimer;
 function pulse(){
  bar.classList.add('speaking');
  clearTimeout(speakTimer);
  speakTimer=setTimeout(()=>bar.classList.remove('speaking'),360)
 }
 function update(){
  const enabled=call?.track?.enabled,live=call?.socket?.readyState===1;
  bar.hidden=!call;
  bar.classList.toggle('reconnecting',!!call?.reconnecting);
  position();
  mute.disabled=!call?.track;
  mute.textContent=!call?.track||!live&&!call?.reconnecting?'Đang kết nối…':
   call.reconnecting?'Đang nối lại…':(enabled?'Mic bật':'Mic tắt')+' · '+call.count;
  mute.setAttribute('aria-pressed',String(!!enabled&&live));
  mute.setAttribute('aria-label',enabled?'Tắt mic':'Bật mic');
  for(const b of switches){
   b.hidden=!channel();
   b.title=call?'Rời thoại':'Bật mic phòng';
   b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(!!call))
  }
 }
 function leave(msg){
  const c=call;call=null;
  clearTimeout(speakTimer);bar.classList.remove('speaking','reconnecting');
  if(c){
   clearInterval(c.timer);clearTimeout(c.timeout);clearTimeout(c.retryTimer);clearTimeout(c.away);
   c.socket?.close(1000,'bye');c.track?.stop();c.node?.disconnect();c.sink?.disconnect();c.ctx?.close().catch(()=>{})
  }
  update();
  if(typeof msg==='string')toast(msg)
 }
 exit.onclick=()=>leave();
 mute.onclick=()=>{
  if(!call?.track)return;
  call.track.enabled=!call.track.enabled;
  call.ctx.resume().catch(()=>{});
  update()
 };
 const sync=()=>{
  if(call&&call.key!==channel())leave();
  else update()
 };
 function play(c,packet){
  if(packet.byteLength!==1281)return;
  if(c.ctx.state!=='running'){c.ctx.resume().catch(()=>{});return}
  const data=new Uint8Array(packet),index=data[0],ctx=c.ctx,now=ctx.currentTime;
  const fresh=!c.next[index]||c.next[index]<=now+.008;
  const at=fresh?now+.08:c.next[index];
  if(at-now>.42)return; // prefer fresh speech over a growing queue on slow networks
  const buffer=ctx.createBuffer(1,1280,16000),out=buffer.getChannelData(0);
  for(let i=0;i<out.length;i++)out[i]=decode[data[i+1]];
  if(fresh)for(let i=0;i<40;i++)out[i]*=i/40;
  const src=ctx.createBufferSource();
  src.buffer=buffer;src.connect(ctx.destination);src.start(at);
  c.next[index]=at+buffer.duration;
  pulse()
 }
 function connect(c){
  if(call!==c||channel()!==c.key)return;
  clearInterval(c.timer);clearTimeout(c.timeout);clearTimeout(c.retryTimer);
  const key=c.key;
  const url=new URL('/api/voice/'+key,'https://chibi-blast-dao-may.lebaothien19032003.workers.dev');
  url.protocol=url.protocol==='https:'?'wss:':'ws:';
  const socket=c.socket=new WebSocket(url,['voice-v1','s'+session()]);
  socket.binaryType='arraybuffer';
  c.timeout=setTimeout(()=>{
   if(call===c&&c.socket===socket&&socket.readyState!==1)socket.close()
  },10000);
  socket.onopen=()=>{
   if(call!==c||c.socket!==socket)return;
   clearTimeout(c.timeout);
   c.retries=0;c.reconnecting=false;c.next=[];
   update();
   c.timer=setInterval(()=>{
    if(call!==c||c.socket!==socket)return;
    if(channel()!==key)return leave();
    if(socket.readyState===1)socket.send('ping')
   },9000)
  };
  socket.onclose=e=>{
   if(call!==c||c.socket!==socket)return;
   clearInterval(c.timer);clearTimeout(c.timeout);
   const fatal=e.code===1000||e.code===1008||channel()!==key;
   if(!fatal&&c.retries<4){
    const wait=[700,1500,2500,4000][c.retries++];
    c.reconnecting=true;update();
    c.retryTimer=setTimeout(()=>connect(c),wait);
    return
   }
   leave(e.code===1008?'Bạn đã rời phòng.':'Đã ngắt thoại phòng.')
  };
  socket.onmessage=({data})=>{
   if(call!==c||c.socket!==socket)return;
   if(typeof data==='string'){
    const n=Number(data);
    if(Number.isFinite(n)&&n>=1){c.count=n;update()}
   }else play(c,data)
  }
 }
 async function start(){
  const key=channel();if(!key||call)return;
  if(/Anh3Android\/3\.2\b/.test(navigator.userAgent)){
   toast('Để dùng mic, mở link game bằng Chrome và tải bản Đảo Bí Ẩn mới nhất.');return
  }
  if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode){
   toast(/Anh3Android\//.test(navigator.userAgent)?'Hãy cập nhật Android System WebView để dùng mic.':'Mở game bằng Chrome hoặc Safari để dùng mic.');return
  }
  const c=call={key,count:1,next:[],retries:0,reconnecting:false};update();
  try{
   c.ctx=new AudioContext({sampleRate:16000,latencyHint:'interactive'});
   c.ctx.onstatechange=()=>{if(call===c&&c.ctx.state==='suspended'&&!document.hidden)c.ctx.resume().catch(()=>{})};
   await c.ctx.resume();
   if(call!==c)return;
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
   if(call!==c||channel()!==key){stream.getTracks().forEach(t=>t.stop());if(call===c)leave();return}
   c.stream=stream;c.track=stream.getAudioTracks()[0];c.track.onended=()=>{if(call===c)leave()};
   await c.ctx.audioWorklet.addModule(new URL('./voice-processor.js?v=1c4e2c333fd6',import.meta.url));
   if(call!==c)return;
   c.node=new AudioWorkletNode(c.ctx,'room-audio',{channelCount:1,channelCountMode:'explicit'});
   c.sink=c.ctx.createGain();c.sink.gain.value=0;
   c.ctx.createMediaStreamSource(stream).connect(c.node).connect(c.sink).connect(c.ctx.destination);
   c.node.port.onmessage=({data})=>{
    const s=c.socket;
    if(c.track.enabled&&c.count>1&&s?.readyState===1&&s.bufferedAmount<10248){s.send(data);pulse()}
   };
   update();
   connect(c)
  }catch(e){
   if(call===c)leave(e.name==='NotAllowedError'?'Cho phép mic để trò chuyện.':'Không mở được mic.')
  }
 }
 const watch=new MutationObserver(position);
 watch.observe(document.querySelector('#lobby'),{attributes:true,attributeFilter:['hidden']});
 if(modal)watch.observe(modal,{attributes:true,attributeFilter:['open']});
 window.addEventListener('pagehide',()=>leave());
 document.addEventListener('visibilitychange',()=>{
  if(!call)return;
  if(document.hidden){
   clearTimeout(call.away);
   const c=call;
   c.away=setTimeout(()=>{if(call===c&&document.hidden)leave()},15000)
  }else{
   clearTimeout(call.away);
   call.ctx?.resume().catch(()=>{});
   if(call.socket&&call.socket.readyState>1&&!call.reconnecting)connect(call)
  }
 });
 sync();
 return {sync,leave}
}
// Inverse of the worklet's logarithmic companding curve.
const decode=Float32Array.from({length:256},(_,i)=>{
 const n=i-128;
 return Math.sign(n)*(256**(Math.abs(n)/127)-1)/255
});
