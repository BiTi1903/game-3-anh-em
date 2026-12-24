// Keep one audio graph per call. The room relays short mono packets without storage.
const spkOnIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5.5a9.5 9.5 0 0 1 0 13"/></svg>';
const spkOffIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6m0-6 6 6"/></svg>';
const micIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg>';
const micOffIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 20 20"/><path d="M15 9.3V5a3 3 0 0 0-5.7-1.3M9 9v3a3 3 0 0 0 5.1 2.1M5 10v2a7 7 0 0 0 12 4.9M12 19v3"/></svg>';

export function voiceChat({currentRoom,session,toast}){
 let speaker=true;
 try{speaker=localStorage.getItem('anh3.voiceSpk')!=='0'}catch{}
 const bar=document.createElement('div');
 bar.id='voiceBar';bar.hidden=true;
 bar.innerHTML='<button type="button" class="vbSpk" aria-pressed="true"></button><button type="button" class="vbMic" aria-pressed="false"></button>';
 document.body.append(bar);
 const [spkBtn,micBtn]=bar.children;
 const logo=document.querySelector('#brand'),modal=document.querySelector('#modal');
 function position(){
  const lobby=!document.querySelector('#lobby').hidden;
  // The in-game Chat header already contains both live switches.
  bar.classList.toggle('folded',!lobby||!!modal?.open);
  const parent=lobby&&logo?logo:document.body;
  if(bar.parentElement!==parent)parent.append(bar)
 }
 const spkSwitches=[],micSwitches=[];
 for(const head of document.querySelectorAll('.gcHead,.plazaPanelHead')){
  const sb=document.createElement('button');
  sb.type='button';sb.className='roomSpk';sb.hidden=true;
  sb.onclick=()=>toggleSpeaker();
  const mb=document.createElement('button');
  mb.type='button';mb.className='roomMic';mb.hidden=true;
  mb.onclick=()=>toggleMic();
  head.firstChild.after(sb,mb);
  spkSwitches.push(sb);micSwitches.push(mb)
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
 function ensureCtx(c){
  if(c.ctx)return c.ctx;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return null;
  try{
   c.ctx=new AC({sampleRate:16000,latencyHint:'interactive'});
   c.ctx.onstatechange=()=>{if(call===c&&c.ctx.state==='suspended'&&!document.hidden&&(speaker||c.micOn))c.ctx.resume().catch(()=>{})};
  }catch{return null}
  return c.ctx
 }
 function update(){
  const inRoom=!!channel();
  const micOn=!!call?.micOn,live=call?.socket?.readyState===1;
  bar.hidden=!inRoom;
  if(inRoom)document.body.dataset.roomVoice=micOn?'mic':speaker?'listen':'off';
  else delete document.body.dataset.roomVoice;
  bar.classList.toggle('reconnecting',!!call?.reconnecting);
  if(inRoom)position();
  spkBtn.innerHTML=(speaker?spkOnIcon:spkOffIcon)+'<span>'+(speaker?'Loa':'Tắt loa')+'</span>';
  spkBtn.setAttribute('aria-pressed',String(speaker));
  spkBtn.setAttribute('aria-label',speaker?'Tắt loa phòng':'Bật loa phòng');
  micBtn.disabled=!!call?.micBusy;
  const micLabel=call?.micBusy?'Đang mở…':
   call?.reconnecting?'Nối lại…':
   micOn?(live?'Mic bật · '+call.count:'Đang nối…'):
   (live&&speaker?'Mic tắt · '+call.count:'Mic tắt');
  micBtn.innerHTML=(micOn?micIcon:micOffIcon)+'<span>'+micLabel+'</span>';
  micBtn.setAttribute('aria-pressed',String(micOn));
  micBtn.setAttribute('aria-label',micOn?'Tắt mic':'Bật mic');
  for(const b of spkSwitches){
   b.hidden=!inRoom;
   b.innerHTML=speaker?spkOnIcon:spkOffIcon;
   b.title=speaker?'Tắt loa phòng':'Bật loa phòng';
   b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(speaker))
  }
  for(const b of micSwitches){
   b.disabled=!!call?.micBusy;
   b.hidden=!inRoom;
   b.innerHTML=micOn?micIcon:micOffIcon;
   b.title=micOn?'Tắt mic':'Bật mic phòng';
   b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(micOn))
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
 function play(c,packet){
  if(!speaker||packet.byteLength!==1281)return;
  const ctx=ensureCtx(c);
  if(!ctx)return;
  if(ctx.state!=='running'){ctx.resume().catch(()=>{});return}
  const data=new Uint8Array(packet),index=data[0],now=ctx.currentTime;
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
   if(!fatal&&c.retries<4&&(speaker||c.micOn)){
    const wait=[700,1500,2500,4000][c.retries++];
    c.reconnecting=true;update();
    c.retryTimer=setTimeout(()=>connect(c),wait);
    return
   }
   const notifyMic=c.micOn;
   leave(notifyMic?(e.code===1008?'Bạn đã rời phòng.':'Đã ngắt thoại phòng.'):undefined)
  };
  socket.onmessage=({data})=>{
   if(call!==c||c.socket!==socket)return;
   if(typeof data==='string'){
    const n=Number(data);
    if(Number.isFinite(n)&&n>=1){c.count=n;update()}
   }else play(c,data)
  }
 }
 function join(key){
  if(!key||call)return call;
  const c=call={key,count:1,next:[],retries:0,reconnecting:false,micOn:false,micBusy:false};
  update();
  connect(c);
  return c
 }
 async function startMic(c){
  if(/Anh3Android\/3\.2\b/.test(navigator.userAgent)){
   toast('Để dùng mic, mở link game bằng Chrome và tải bản Đảo Bí Ẩn mới nhất.');return
  }
  if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode){
   toast(/Anh3Android\//.test(navigator.userAgent)?'Hãy cập nhật Android System WebView để dùng mic.':'Mở game bằng Chrome hoặc Safari để dùng mic.');return
  }
  c.micBusy=true;update();
  try{
   const ctx=ensureCtx(c);
   if(!ctx)throw new Error('audio');
   await ctx.resume();
   if(call!==c)return;
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
   if(call!==c||channel()!==c.key){stream.getTracks().forEach(t=>t.stop());if(call===c&&!speaker)leave();return}
   c.stream=stream;c.track=stream.getAudioTracks()[0];
   c.track.onended=()=>{if(call===c){c.micOn=false;c.track=null;if(!speaker)leave();else update()}};
   await ctx.audioWorklet.addModule(new URL('./voice-processor.js?v=073d7c21d2a8',import.meta.url));
   if(call!==c)return;
   c.node=new AudioWorkletNode(ctx,'room-audio',{channelCount:1,channelCountMode:'explicit'});
   c.sink=ctx.createGain();c.sink.gain.value=0;
   ctx.createMediaStreamSource(stream).connect(c.node).connect(c.sink).connect(ctx.destination);
   c.node.port.onmessage=({data})=>{
    const s=c.socket;
    if(c.micOn&&c.track?.enabled&&c.count>1&&s?.readyState===1&&s.bufferedAmount<10248){s.send(data);pulse()}
   };
   c.micOn=true;c.micBusy=false;
   if(!c.socket||c.socket.readyState>1)connect(c);
   update()
  }catch(e){
   if(call===c){
    c.micOn=false;c.micBusy=false;
    if(!speaker)leave();else update()
   }
   toast(e.name==='NotAllowedError'?'Cho phép mic để trò chuyện.':'Không mở được mic.')
  }
 }
 function toggleSpeaker(){
  speaker=!speaker;
  try{localStorage.setItem('anh3.voiceSpk',speaker?'1':'0')}catch{}
  const key=channel();
  if(speaker){
   if(key){
    const c=call||join(key);
    ensureCtx(c)?.resume().catch(()=>{});
    if(c.socket&&c.socket.readyState>1&&!c.reconnecting)connect(c)
   }
  }else if(call&&!call.micOn){
   leave();return
  }
  update()
 }
 function toggleMic(){
  const key=channel();if(!key||call?.micBusy)return;
  if(call?.micOn){
   call.micOn=false;
   if(call.track)call.track.enabled=false;
   if(!speaker)leave();else update();
   return
  }
  const c=call||join(key);
  if(c.track){
   c.micOn=true;c.track.enabled=true;
   ensureCtx(c)?.resume().catch(()=>{});
   if(!c.socket||c.socket.readyState>1)connect(c);
   update();return
  }
  startMic(c)
 }
 spkBtn.onclick=()=>toggleSpeaker();
 micBtn.onclick=()=>toggleMic();
 const unlock=()=>{
  if(call&&speaker){
   const ctx=ensureCtx(call);
   if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
 };
 window.addEventListener('pointerdown',unlock,{passive:true});
 window.addEventListener('keydown',unlock,{passive:true});
 const sync=()=>{
  const key=channel();
  if(!key){if(call)leave();else update();return}
  if(call&&call.key!==key)leave();
  if(!call&&speaker&&!document.hidden)join(key);
  else update()
 };
 const watch=new MutationObserver(position);
 watch.observe(document.querySelector('#lobby'),{attributes:true,attributeFilter:['hidden']});
 if(modal)watch.observe(modal,{attributes:true,attributeFilter:['open']});
 window.addEventListener('pagehide',()=>leave());
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   if(!call)return;
   clearTimeout(call.away);
   const c=call;
   c.away=setTimeout(()=>{if(call===c&&document.hidden)leave()},15000)
  }else{
   if(call){
    clearTimeout(call.away);
    call.ctx?.resume().catch(()=>{});
    if(call.socket&&call.socket.readyState>1&&!call.reconnecting)connect(call)
   }else sync()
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
