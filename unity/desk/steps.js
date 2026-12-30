// What a test can do with the app: wait, press, drag, type, look. Runs before the game.
Object.assign(globalThis,(()=>{
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),tell=(kind,id,words='')=>__copy(`desk-tell|${kind}|${id}|${words}`);
  const until=async(f,ms=20000,what=String(f))=>{const end=__now()+ms;for(;;){let v;try{v=f();}catch{}if(v)return v;if(__now()>end)throw new Error('waited in vain: '+what);await wait(30);}};
  const find=q=>typeof q==='string'?document.querySelector(q):q,shows=el=>{const r=el&&el.getBoundingClientRect();return !!r&&r.width>0&&r.height>0;};
  const middle=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];};
  const send=(what,x,y,id=1)=>tell(6,id,[what,x.toFixed(1),y.toFixed(1),performance.now().toFixed(1),'touch',20].join());
  const at=async(x,y)=>{send(1,x,y);await wait(40);send(3,x,y);await wait(60);};
  const tap=async(q,ms)=>{const el=await until(()=>{const e=find(q);return shows(e)&&e;},ms,'tap '+q);let [x,y]=middle(el);if(x<0||y<0||x>innerWidth||y>innerHeight){el.scrollIntoView({block:'center',inline:'center'});await wait(120);[x,y]=middle(el);}const top=document.elementFromPoint(x,y);if(top&&!el.contains(top)&&!top.contains(el))print('covered '+q+' by '+top.localName+'.'+top.className);await at(x,y);return el;};
  const drag=async(a,b,ms=200,hold=0)=>{const n=Math.max(2,Math.round(ms/16));send(1,...a);if(hold)await wait(hold);for(let i=1;i<=n;i++){await wait(16);send(2,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);}send(3,...b);await wait(50);};
  const type=async(q,text)=>{await tap(q);await wait(80);tell(10,0,`${text.length}|${text.length}|${text}`);await wait(60);};
  const shot=async name=>{await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));await wait(20);__copy('desk-shot|'+name);};
  const size=async(w,h,r=2)=>{__copy(`desk-size|${w}|${h}|${r}`);await wait(150);};
  return {wait,until,find,tap,at,drag,type,shot,size,tell,middle,shows};
})());
