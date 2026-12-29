import test from 'node:test';
import assert from 'node:assert/strict';
import {NestStreet,openNest} from '../worker/nest-live.js';
import {issueSession,siteKey} from '../worker/access.js';
import {publicId} from '../worker/kick.js';
import {between,company} from '../public/nest-company.js';
import {Group} from '../public/three.module.min.js';
import {dances} from '../public/nest-dance.js';
import {studio} from '../public/models.js';

// A street with sockets that live in memory. `heard` is what a page was told.
function street(t){
 const list=[],{WebSocketPair,Response}=globalThis;
 class Socket{
  readyState=1;heard=[];
  serializeAttachment(v){this.kept=structuredClone(v)}
  deserializeAttachment(){return structuredClone(this.kept)}
  send(text){this.heard.push(JSON.parse(text))}
  close(code){this.readyState=2;this.code=code}
 }
 globalThis.WebSocketPair=class{constructor(){this[0]={};this[1]=new Socket()}};
 globalThis.Response=class{constructor(body,o){this.status=o.status}};
 t.after(()=>Object.assign(globalThis,{WebSocketPair,Response}));
 const ctx={acceptWebSocket:ws=>list.push(ws),getWebSockets:()=>list.filter(ws=>ws.readyState<3)};
 const o={ctx,nest:new NestStreet(ctx)};
 o.join=(id,name=id,more={})=>{
  o.nest.open({headers:new Headers({'X-Nest-Guest':encodeURIComponent(JSON.stringify({id,name,hero:0,look:[1,2],pet:null,...more}))})});
  const ws=list.at(-1);return Object.assign(ws,{say:d=>o.nest.message(ws,JSON.stringify(d)),take:()=>ws.heard.splice(0).filter(d=>!('locked' in d)||!ws.told.push([d.locked,d.at])),told:[]})
 };
 return o
}
const a='a'.repeat(10),b='b'.repeat(10),c='c'.repeat(10),stand=(x=0)=>[0,0,x,0,0,0];

test('Players in one home see each other, and each reads the name of a home from their own side',t=>{
 const s=street(t),ann=s.join(a,'Ân'),bo=s.join(b);
 ann.say({at:'',by:[],p:stand(1)});assert.deepEqual(ann.take(),[]);
 bo.say({at:a,by:[],p:stand(2)});
 assert.deepEqual(ann.take().map(d=>d.in?[d.in.id,d.in.at,d.in.p[2]]:d),[[b,'',2],{seen:1}]);
 assert.deepEqual(bo.take().map(d=>d.in?[d.in.name,d.in.at,d.in.p[2]]:d),[['Ân',a,1],{seen:1}]);
 bo.say({p:stand(3)});assert.deepEqual(ann.take(),[{id:b,p:stand(3)}]);assert.deepEqual(bo.take(),[]);
 bo.say({at:null,by:[]});assert.deepEqual(ann.take(),[{out:b},{seen:0}]);assert.deepEqual(bo.take(),[{out:a},{seen:0}])
});

test('Next door counts as in sight, a home further away does not, and a bridge changes only the home',t=>{
 const s=street(t),ann=s.join(a),bo=s.join(b),cy=s.join(c);
 ann.say({at:'',by:[b],p:stand()});bo.say({at:'',by:[a],p:stand()});cy.say({at:'',by:[],p:stand()});
 assert.deepEqual(ann.take().map(d=>d.in?.at??d),[b,{seen:1}]);assert.deepEqual(cy.take(),[]);bo.take();
 bo.say({at:a,by:[''],p:stand(9)});
 assert.deepEqual(ann.take().map(d=>d.in&&[d.in.id,d.in.at,d.in.p[2]]),[[b,'',9]]);
 // A closed page leaves everywhere at once.
 bo.readyState=2;s.nest.close(bo);assert.deepEqual(ann.take(),[{out:b},{seen:0}])
});

test('One account stands in one place, also after the object has rested',t=>{
 const s=street(t),ann=s.join(a),bo=s.join(b);ann.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});ann.take();
 s.nest=new NestStreet(s.ctx);bo.say=d=>s.nest.message(bo,JSON.stringify(d));bo.say({p:stand(4)});assert.deepEqual(ann.take(),[{id:b,p:stand(4)}]);
 const again=s.join(b);assert.equal(bo.code,4000);assert.deepEqual(ann.take(),[{out:b},{seen:0}]);
 s.nest.close(bo);assert.deepEqual(ann.take(),[]);
 s.nest.message(again,JSON.stringify({at:a,by:[],p:stand(5)}));assert.equal(ann.take()[0].in.p[2],5)
});

test('A pose that makes no sense and a flood of messages go no further',t=>{
 const s=street(t),ann=s.join(a),bo=s.join(b);ann.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});ann.take();
 for(const p of [[0,0,1,2,3],[0,0,999,0,0,0],[7,0,0,0,0,0],[0,0,'1',0,0,0],Array(40).fill(0),'x'])bo.say({p});
 bo.say({p:stand(),it:['<b>',0,100,0,0]});assert.deepEqual(ann.take(),[]);
 for(let i=0;i<200;i++)bo.say({p:stand(i/10)});assert.ok(ann.take().length<30);
 s.nest.message(ann,'{');assert.equal(ann.code,1008)
});

test('Only a signed-in account gets in, and its name and clothes come from the save',async()=>{
 const uid='d'.repeat(64),save={hero:1,look:'[1,2,3]',hatched:'[4,7]',awakened:'[7]',pets:1,name:'<Mây>'};
 const DB={prepare:sql=>({bind:()=>({first:()=>sql.includes('game_settings')?{secret:'fixture'}:save})})};
 const auth=await issueSession(await siteKey(DB),uid);let guest;
 const env={DB,ARENAS:{getByName:name=>({fetch:(url,{headers})=>{guest={name,...JSON.parse(decodeURIComponent(headers['X-Nest-Guest']))};guest.room=name;return 'in'}})}};
 const ask=p=>openNest(new Request('https://test.invalid',{headers:{'Sec-WebSocket-Protocol':p}}),env);
 assert.equal((await ask('nest-v1')).status,401);assert.equal((await ask('nest-v1, s'+auth.slice(0,-1)+(auth.endsWith('0')?'1':'0'))).status,401);
 assert.equal(await ask('nest-v1, s'+auth),'in');
 assert.deepEqual([guest.room,guest.id,guest.name,guest.hero,guest.pet],['nest-street',await publicId(uid),'Mây',1,null]);assert.ok(guest.look.length>40);
 const look=guest.look;look[32]=7;save.look=JSON.stringify(look);
 await ask('nest-v1, s'+auth);assert.deepEqual(guest.pet,[7,10]);
 look[32]=4;
 Object.assign(save,{look:JSON.stringify(look),fed:'{"4":888}',mastery:'{"4":3}'});
 await ask('nest-v1, s'+auth);assert.deepEqual(guest.pet,[4,9,3]);
 save.pets=0;await ask('nest-v1, s'+auth);assert.equal(guest.pet,null)
});

test('Between two messages a player moves evenly and turns the short way',()=>{
 const half=between([0,0,0,0,0,3],[0,0,2,0,4,-3],.5);assert.deepEqual(half.slice(0,5),[0,0,1,0,2]);assert.ok(Math.abs(Math.abs(half[5])-Math.PI)<1e-9);
 // Another way to stand begins at once.
 assert.deepEqual(between([0,0,0,0,0,0],[1,0,2,0,4,1],.5),[1,0,2,0,4,1]);
 const busy=q=>[3,0,0,0,0,0,...q,...Array(16).fill(0)],turned=between(busy([0,0,0,1]),busy([0,0,0,-1]),.5);assert.ok(Math.abs(Math.hypot(...turned.slice(6,10))-1)<1e-9)
});

test('Somebody next door is dressed, walks over the bridge without a jump and leaves nothing behind',t=>{
 const {document,Image}=globalThis,ctx=new Proxy({},{get:()=>()=>ctx});t.after(()=>Object.assign(globalThis,{document,Image}));
 globalThis.document={createElement:()=>({getContext:()=>ctx})};globalThis.Image=class{};
 const world=new Group(),lane={list:[{id:b,x:30,dz:2}]},kit=studio({compact:true});
 const crowd=company({world,extras:new Group(),low:true,cpu:true,paint:{},bodies:new Map(),lane,kit:()=>kit,home:()=>({items:[]}),shown:f=>f===0,repose(){},ridden(){},changed(){},parked(){}});
 const run=n=>{for(let i=0;i<n;i++)crowd.frame(.05,i*.05)},at=()=>world.children[0].children[0].position;
 crowd.settle('');crowd.show(true);crowd.enter({id:b,name:'Bo',hero:1,look:[],pet:null,at:b,p:stand(-20),it:null});run(30);
 assert.ok(world.children[0].visible);assert.deepEqual([at().x,at().z],[10,2]);assert.deepEqual(crowd.guests(),[]);
 // The same spot has other numbers in the home on this side.
 crowd.enter({id:b,name:'Bo',hero:1,look:[],pet:null,at:'',p:[0,0,9,0,2,0],it:null});crowd.frame(.01,2);assert.ok(Math.abs(at().x-10)<.2);
 run(10);assert.equal(at().x,9);assert.equal(crowd.guests().length,1);
 // Upstairs is out of sight, and so is everybody while the owner builds.
 crowd.move(b,[0,1,9,3,2,0]);run(3);assert.equal(world.children[0].visible,false);crowd.move(b,stand(9));run(3);assert.ok(world.children[0].visible);
 crowd.show(false);assert.equal(world.children[0].visible,false);assert.deepEqual(crowd.guests(),[]);
 crowd.leave(b);assert.equal(world.children.length,0);
 // Two earlier guests on another floor cannot starve a driver and a sleeper.
 crowd.show(true);
 const enter=(id,p,it)=>crowd.enter({id,name:'Mây',hero:1,look:[],pet:null,at:'',p,it});
 for(const id of [a,b])enter(id,stand(2),null);run(60);
 for(const id of [a,b])crowd.move(id,[0,1,2,3,1,0]);
 const jeep={id:'jeep',f:0,x:1,z:2};
 const ride=Array(36).fill(0);ride[0]=3;ride[9]=1;ride[26]=4;ride[28]=2;
 enter(c,ride,['jeep',0,100,1,2,0]);
 assert.equal(crowd.lift(jeep).position.x,4);
 enter('nap',[2,0,-2,.7,1,0],['bunk',0,100,-2,1,0]);run(80);
 assert.equal(crowd.guests().length,2);assert.equal(crowd.occupied(jeep),1);
 crowd.clear();assert.equal(world.children.length,0)
});

test('The owner decides who may use the things at home, and guests hear it at once',t=>{
 const s=street(t),ann=s.join(a,'Ân',{share:'friends',friends:[b]}),bo=s.join(b),cy=s.join(c);
 const told=ws=>{ws.take();return ws.told.splice(0)};
 ann.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});cy.say({at:a,by:[],p:stand()});
 assert.deepEqual([told(ann),told(bo),told(cy)],[[],[['',a]],[['friends',a]]]);
 ann.say({share:'all'});assert.deepEqual([told(ann),told(bo),told(cy)],[[],[['',a]],[['',a]]]);
 ann.say({share:'none'});assert.deepEqual([told(bo),told(cy)],[[['none',a]],[['none',a]]]);
 // The same choice again, one that does not exist and one from a guest change nothing.
 for(const [who,share] of [[ann,'none'],[ann,'toString'],[ann,1],[bo,'all']])who.say({share});
 assert.deepEqual([told(ann),told(bo),told(cy)],[[],[],[]]);
 // Calling on somebody makes them a friend, also while they wait in the owner's home.
 ann.say({share:'friends'});assert.deepEqual(told(cy),[['friends',a]]);
 ann.say({at:c,by:[],p:stand()});assert.deepEqual(told(cy),[['',a]])
});

test('Tele resolves the current home, excludes private rooms, and shows only owned effects to people there',t=>{
 const s=street(t),ann=s.join(a,'Ân'),bo=s.join(b),cy=s.join(c);
 ann.say({at:b,by:[],p:stand(3)});bo.say({at:'',by:[],p:stand()});cy.say({at:null,p:stand()});
 assert.deepEqual(s.nest.locate({me:b,ids:[a,b,c]}),{inside:[a]});
 assert.deepEqual(s.nest.locate({me:b,target:a}),{at:'',f:0,x:3,z:0,name:'Ân'});
 assert.deepEqual(s.nest.locate({me:c,target:a}),{at:b,f:0,x:3,z:0,name:'Ân'});
 assert.equal(s.nest.locate({me:a,target:c}),null);
 cy.say({at:'',by:[b],p:stand()});
 ann.take();bo.take();cy.take();ann.say({flash:'nova'});
 assert.deepEqual(bo.take(),[{flash:'mist',at:'',p:stand(3).slice(0,5)}]);assert.deepEqual(cy.take(),[]);
 s.nest.locate({me:b,target:a,portals:['prism']});bo.say({flash:'prism'});bo.say({flash:'prism'});
 assert.deepEqual(ann.take(),[{flash:'prism',at:b,p:stand().slice(0,5)}]);assert.deepEqual(cy.take(),[]);
 ann.say({at:null});assert.equal(s.nest.locate({me:b,target:a}),null);
 bo.readyState=2;s.nest.close(bo);assert.equal(s.nest.locate({me:a,target:b}),null)
});

test('Simultaneous riders pick separate places, respect the floor and release the seat on leaving',t=>{
 const s=street(t),one=s.join(a),two=s.join(b),three=s.join(c);
 for(const p of [one,two,three])p.say({at:a,by:[],p:stand()});
 const take=(who,seat,f=0)=>who.say({p:[2,f,0,0,0,0],it:['bunk',0,100,1,2,seat]});
 take(one,0);two.take();take(two,0);assert.equal(two.take().at(-1).seat,1);
 take(two,1);three.take();take(three,0);assert.equal(three.take().at(-1).seat,-1);
 take(three,0,1);assert.deepEqual(three.take(),[]);
 one.say({p:stand()});three.take();take(three,0);assert.deepEqual(three.take(),[]);
 three.take();two.say({p:stand(),it:['swing',0,100,3,1,2]});assert.deepEqual(three.take(),[])
});

test('A horn follows a driver across the bridge, without echo, replay, passengers or private rooms',t=>{
 const s=street(t),an=s.join(a),bo=s.join(b),cy=s.join(c);
 const p=[3,...Array(35).fill(0)],it=['jeep',0,100,0,0,0];
 an.say({at:'',by:[b],p,it});bo.say({at:a,by:[],p,it:[...it.slice(0,5),1]});cy.say({at:'',by:[],p:stand()});
 an.take();bo.take();cy.take();
 an.say({engine:true});assert.deepEqual(bo.take(),[{engine:'jeep',at:a}]);
 bo.say({horn:true});an.say({horn:true});an.say({horn:true});
 assert.deepEqual(bo.take(),[{horn:'jeep',at:a}]);assert.deepEqual(an.take(),[]);assert.deepEqual(cy.take(),[]);
 cy.say({at:'',by:[a],p:stand()});assert.ok(!cy.take().some(m=>m.horn));
 bo.say({at:'',by:[],p,it:['police',0,100,2,3,0]});an.take();bo.take();cy.take();
 bo.say({horn:true});assert.deepEqual(an.take(),[{horn:'police',at:b}]);assert.deepEqual(cy.take(),[]);
 cy.say({at:null,by:[],p,it});an.take();cy.say({horn:true});assert.deepEqual(an.take(),[])
});

test('Only guests and neighbours see the changed home id, even when its owner has left',t=>{
 const s=street(t),an=s.join(a),bo=s.join(b),cy=s.join(c);
 an.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});cy.say({at:'',by:[a],p:stand()});
 an.take();bo.take();cy.take();s.nest.changed(a);
 assert.deepEqual(an.take(),[]);assert.deepEqual(bo.take(),[{changed:a}]);assert.deepEqual(cy.take(),[{changed:a}]);
 an.readyState=2;s.nest.close(an);cy.say({at:'',by:[],p:stand()});bo.take();cy.take();
 s.nest.changed(a);assert.deepEqual(bo.take(),[{changed:a}]);assert.deepEqual(cy.take(),[])
});

test('A party is told to guests and neighbours, opens the things for all, and ends',t=>{
 const s=street(t),ann=s.join(a,'Ân',{share:'none'}),bo=s.join(b),cy=s.join(c),word=ws=>ws.take().filter(d=>'party' in d||'works' in d);
 ann.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});
 bo.take();assert.notEqual(bo.told.at(-1)[0],'');
 // No rocket without a party, and no party longer than an hour.
 bo.say({works:5});ann.say({party:99999});assert.deepEqual([...word(ann),...word(bo)],[]);
 ann.say({party:600});const [d]=word(bo);assert.equal(d.at,a);assert.ok(d.party>599000&&d.party<=600000);assert.equal(bo.told.at(-1)[0],'');
 assert.equal(s.nest.feasting(a),true);assert.equal(s.nest.feasting(b),false);
 // Whoever comes later, or lives next door, hears of it once.
 cy.say({at:'',by:[a],p:stand()});assert.equal(word(cy).length,1);cy.say({at:a,by:[''],p:stand()});assert.equal(word(cy).length,0);
 bo.say({works:7});bo.say({works:8});assert.deepEqual(word(ann),[{works:7,at:''}]);assert.deepEqual(word(cy),[{works:7,at:a}]);
 ann.say({party:0});assert.deepEqual(word(bo),[{party:0,at:a,heat:0}]);bo.take();assert.notEqual(bo.told.at(-1)[0],'');assert.equal(s.nest.feasting(a),false)
});

test('A party of a rank needs to be owned, and begins with it once the purchase is saved',t=>{
 const s=street(t),ann=s.join(a,'Ân'),bo=s.join(b),party=ws=>ws.take().filter(d=>'party' in d);
 ann.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});bo.take();
 ann.say({party:600,kind:'toString'});assert.equal(party(bo).length,0);
 ann.say({party:600,kind:'neon'});assert.equal(party(bo)[0].kind,'home','not hers yet');
 s.nest.changed(a,'neon');const [d]=party(bo);assert.equal(d.kind,'neon');assert.equal(d.at,a);assert.ok(d.party>590000);
 s.nest.changed(a,'neon,royal');assert.equal(party(bo).length,0);
 const cy=s.join(c);cy.say({at:a,by:[],p:stand()});assert.equal(party(cy)[0].kind,'neon')
});

test('Guests cheer, the host alone gives cues, and all together set off the big show',t=>{
 const s=street(t),ann=s.join(a,'Ân',{galas:['royal']}),bo=s.join(b),cy=s.join(c),of=(ws,key)=>ws.take().filter(d=>key in d);
 let now=Date.now();t.mock.method(Date,'now',()=>now);
 ann.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});cy.say({at:'',by:[a],p:stand()});
 bo.say({cheer:0});assert.equal(of(ann,'cheer').length,0,'no party yet');
 ann.say({party:600,kind:'royal',need:2});for(const p of [ann,bo,cy])p.take();
 bo.say({cheer:0});bo.say({cheer:1});assert.deepEqual(ann.take(),[{cheer:0,by:b,at:''},{heat:25,at:''}]);assert.deepEqual(cy.take(),[],'next door hears nothing');
 now+=1000;for(const d of [{cheer:99},{cheer:-1},{cheer:'0'},{cue:'jets',v:1}])bo.say(d);assert.deepEqual(ann.take(),[]);
 for(const d of [{cue:'boom',v:1},{cue:'shell',v:9},{cue:'shell',v:-1},{cue:'tint'}])ann.say(d);bo.take();assert.deepEqual(cy.take(),[]);
 ann.say({cue:'shell',v:13});assert.deepEqual(bo.take(),[{cue:'shell',v:13,at:a},{heat:50,at:a}]);assert.deepEqual(cy.take(),[{cue:'shell',v:13,at:a}]);
 now+=1000;bo.say({cheer:2});now+=1000;bo.say({cheer:2});
 const show=bo.take().at(-1);assert.equal(show.heat,0);assert.ok(Number.isInteger(show.show));assert.deepEqual(cy.take(),[{...show}]);
 now+=1000;bo.say({cheer:2});assert.equal(bo.take().at(-1).heat,25,'and from the start again')
});

test('A party goes on while its owner is out, also after the object has rested, and is told when they are back',async t=>{
 const s=street(t),kept=new Map(),word=ws=>ws.take().filter(d=>'party' in d||'works' in d);
 s.ctx.storage={get:async k=>structuredClone(kept.get(k)),put:(k,v)=>kept.set(k,structuredClone(v))};let ready;s.ctx.blockConcurrencyWhile=run=>{ready=run()};
 s.nest=new NestStreet(s.ctx);await ready;
 const ann=s.join(a,'Ân',{share:'none'}),bo=s.join(b);ann.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});ann.say({party:600});word(bo);
 ann.readyState=3;s.nest.close(ann);assert.equal(word(bo).length,0);
 s.nest=new NestStreet(s.ctx);await ready;assert.equal(s.nest.feasting(a),true);
 // A guest who comes now may use the things and hears of the party. Rockets reach the others.
 const cy=s.join(c);cy.say({at:a,by:[],p:stand()});assert.equal(word(cy).length,1);assert.equal(cy.told.at(-1)[0],'');
 bo.say=d=>s.nest.message(bo,JSON.stringify(d));bo.say({works:7});assert.deepEqual(word(cy),[{works:7,at:a}]);
 const back=s.join(a,'Ân',{share:'none'});back.say({at:'',by:[],p:stand()});const [d]=word(back);assert.equal(d.at,'');assert.ok(d.party>590000);
 back.say({party:0});assert.equal(s.nest.feasting(a),false);assert.deepEqual(kept.get('parties'),[])
});

test('An owner lets one guest in by name, and a look at a home of the board makes no friend',t=>{
 const s=street(t),ann=s.join(a,'Ân',{share:'none',allow:[]}),bo=s.join(b,'Bo',{share:'friends',friends:[]}),last=ws=>{ws.take();return ws.told.at(-1)?.[0]};
 ann.say({at:'',by:[],p:stand()});bo.say({at:a,tour:true,by:[],p:stand()});assert.equal(last(bo),'none');
 ann.say({share:'none',allow:[b]});assert.equal(last(bo),'');ann.say({share:'none',allow:[]});assert.equal(last(bo),'none');
 bo.say({at:'',by:[],p:stand()});ann.say({at:b,by:[],p:stand()});assert.equal(last(ann),'friends','a tour is no friendship');
 ann.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});bo.say({at:'',by:[],p:stand()});ann.say({at:b,by:[],p:stand()});assert.equal(last(ann),'')
});

test('Every dance keeps the beat, stays near the ground and can be sent',()=>{
 for(const [name,move] of dances)for(let b=0;b<8;b+=.125){
  const p=move(b);for(const v of Object.values(p).flat())assert.ok(Number.isFinite(v)&&Math.abs(v)<7,name);
  assert.ok((p.low||0)>-.3&&(p.low||0)<.1,name);
  // Two bars later everybody stands the same way again.
  const q=move(b+8);for(const k of ['hip','knee','arm'])p[k].forEach((v,i)=>assert.ok(Math.abs(v-q[k][i])<1e-6,name+' '+k))
 }
});

test('What somebody plays is heard by the others in the same home, and nothing else gets through',t=>{
 const s=street(t),an=s.join(a),bo=s.join(b),cy=s.join(c),p=stand(),it=['mroyal',0,100,0,0],notes=[[0,60,4,9],[120,64,4,8]];
 an.say({at:'',by:[b],p,it});bo.say({at:a,by:[],p});cy.say({at:'',by:[a],p});an.take();bo.take();cy.take();
 an.say({t:5000,notes:[],song:'elise'});assert.deepEqual(bo.take(),[{tune:[],t:5000,song:'elise',by:a,on:'mroyal'}]);
 an.say({t:5100,notes});assert.deepEqual(bo.take(),[{tune:notes,t:5100,by:a,on:'mroyal'}]);assert.deepEqual(an.take(),[]);assert.deepEqual(cy.take(),[],'next door stays quiet');
 for(const bad of [{t:1,notes:[[0,200,4,9]]},{t:1,notes:[[0,60,4]]},{t:1,notes:'x'},{t:-1,notes},{t:1,notes:Array(25).fill(notes[0])},{t:1,notes,song:'<b>'},{notes}])an.say(bad);
 assert.deepEqual(bo.take(),[]);
 bo.say({t:1,notes});assert.deepEqual(an.take(),[],'nobody plays without an instrument');
 an.say({p});bo.take();an.say({t:1,notes});assert.deepEqual(bo.take(),[])
});

test('Guests move a parked vehicle at once, and one that is out with its owner cannot be driven at home',t=>{
 const s=street(t),an=s.join(a),bo=s.join(b),cy=s.join(c),p=[3,...Array(35).fill(0)],spot=['tide',1,2,5,6,90,0,0];
 an.say({at:'',by:[b],p:stand()});bo.say({at:a,by:[''],p:stand()});cy.say({at:'',by:[],p:stand()});
 an.take();bo.take();cy.take();
 an.say({parked:spot});assert.deepEqual(bo.take(),[{parked:spot,at:a}]);assert.deepEqual([...an.take(),...cy.take()],[]);
 // Only the owner, at home, and only a vehicle.
 bo.say({parked:spot});an.say({parked:['sofa2',...spot.slice(1)]});an.say({parked:spot.slice(0,4)});assert.deepEqual([...an.take(),...bo.take()],[]);
 // Its stars go along with the pose.
 an.say({p,it:['tide',0,100,5,6,0,2]});assert.deepEqual(bo.take()[0].it,['tide',0,100,5,6,0,2]);
 an.say({p,it:['tide',0,100,5,6,0,3]});assert.deepEqual(bo.take(),[]);
 // Over the bridge with it: the place at home is empty for everybody who sees it.
 an.say({away:['tide',5,6]});assert.deepEqual(bo.take(),[{away:['tide',5,6],at:a}]);
 an.say({at:b,by:[''],p,it:['tide',0,100,999,999,0,2]});bo.take();
 cy.say({at:a,by:[],p:stand()});assert.ok(cy.take().some(d=>d.away?.[0]==='tide'&&d.at===a),'also for whoever comes later');
 cy.say({p,it:['tide',0,100,5,6,0,2]});assert.equal(cy.take().at(-1).seat,-1);
 cy.say({p,it:['tide',0,100,1,1,0,2]});assert.deepEqual(cy.take(),[],'another one is free');
 an.say({away:null});assert.ok(cy.take().some(d=>d.away===null&&d.at===a));cy.say({p,it:['tide',0,100,5,6,0,2]});assert.deepEqual(cy.take(),[]);
 // Whoever loses the network has left it at home.
 an.say({away:['tide',5,6]});cy.take();an.readyState=3;s.nest.close(an);assert.ok(cy.take().some(d=>d.away===null&&d.at===a))
});

test('A vehicle is there once: the parked one follows its owner, wears its stars and is gone while they are out',t=>{
 const {document,Image}=globalThis,ctx=new Proxy({},{get:()=>()=>ctx});t.after(()=>Object.assign(globalThis,{document,Image}));
 globalThis.document={createElement:()=>({getContext:()=>ctx})};globalThis.Image=class{};
 const car={n:1,id:'jeep',c:0,s:100,f:0,x:1,z:2,y:0,r:0},other={...car,n:2,x:-8},items=[car,other],bodies=new Map(items.map(it=>[it.n,new Group()])),world=new Group(),kit=studio({compact:true});
 const crowd=company({world,extras:new Group(),low:true,cpu:true,paint:{},bodies,lane:{list:[]},kit:()=>kit,home:()=>({items}),shown:f=>f===0,ridden(){},changed(){},parked(){}});
 const run=()=>{for(let i=0;i<40;i++)crowd.frame(.05,i*.05)},ride=Array(36).fill(0);ride[0]=3;ride[9]=1;ride[26]=4;ride[28]=2;
 crowd.settle(a);crowd.show(true);crowd.enter({id:a,name:'An',hero:1,look:[],pet:null,at:a,p:ride,it:['jeep',0,100,1,2,0,2]});run();
 assert.ok(crowd.takes(bodies.get(1)));assert.equal(crowd.takes(bodies.get(2)),false);
 const vertices=()=>{let n=0;for(const o of crowd.loose())if(o.position.x===4)o.traverse(m=>{n+=m.geometry?.attributes.position.count||0});return n},starred=vertices();
 crowd.move(a,ride,['jeep',0,100,1,2,0,0]);run();assert.ok(starred>vertices()&&vertices()>0,'three stars look like three stars');
 // Off again: no place is made up here.
 crowd.move(a,stand(4),null);run();assert.deepEqual([car.x,car.z],[1,2]);assert.equal(crowd.takes(bodies.get(1)),false);
 // This copy is behind. The owner takes the car from another place, and it is still the same one.
 crowd.move(a,ride,['jeep',0,100,3,2.5,0,0]);run();
 assert.ok(crowd.takes(bodies.get(1)));assert.deepEqual([car.x,car.z],[3,2.5]);assert.equal(crowd.occupied(car),1);assert.equal(other.x,-8);
 assert.deepEqual(crowd.outOf(a),[['jeep',3,2.5]]);
 // Out over the bridge.
 crowd.leave(a);crowd.away(a,['jeep',3,2.5]);assert.ok(crowd.gone(car));assert.equal(crowd.gone(other),false);assert.deepEqual(crowd.outOf(a),[['jeep',3,2.5]]);
 crowd.away(a,null);assert.equal(crowd.gone(car),false);crowd.clear()
});

test('A pet that rests leaves the picture of the others too, and comes back',t=>{
 const dog=[3,2],s=street(t),an=s.join(a,'Ân',{pet:dog,dog}),bo=s.join(b);
 an.say({at:'',by:[],p:stand()});bo.say({at:a,by:[],p:stand()});an.take();bo.take();
 an.say({pets:true});assert.deepEqual(bo.take(),[]);
 an.say({pets:false});assert.deepEqual(bo.take().map(d=>[d.in.id,d.in.pet]),[[a,null]]);
 an.say({pets:true});assert.deepEqual(bo.take().map(d=>d.in.pet),[dog]);assert.deepEqual(an.take(),[]);
 bo.say({pets:true});assert.deepEqual(an.take(),[],'nobody gets a pet that way')
});
