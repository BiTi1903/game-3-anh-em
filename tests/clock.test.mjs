import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serverNow,followServer,resetClock,gameDate} from '../public/clock.js';
import {player} from '../public/player.js';
import {tend,sweep} from '../public/farm.js';
import {fishAction} from '../public/world.js';
import {resetDaily} from '../public/growth.js';
import {validWorld} from '../worker/world.js';
import {validEconomy,xpAllowance} from '../worker/economy.js';
import {roomCadence,quickPolls} from '../public/room-sync.js';

function device(t){
 const time={date:1800000000000,mono:5000};
 t.mock.method(Date,'now',()=>time.date);
 t.mock.method(performance,'now',()=>time.mono);
 t.after(resetClock);
 return time
}
test('Garden time follows the server through a wrong clock, sleep and a clock moved back',t=>{
 const time=device(t);
 assert.equal(serverNow(),time.date);
 const real=time.date-3*3600000;
 followServer(real,time.mono);
 assert.equal(serverNow(),real);
 time.date+=1000;time.mono+=1000;assert.equal(serverNow(),real+1000);
 // Asleep: only Date advances. Corrected clock: only the monotonic one does.
 time.date+=600000;assert.equal(serverNow(),real+601000);
 time.mono+=602000;time.date-=3*3600000;assert.equal(serverNow(),real+603000);
 // Network jitter does not move countdowns, a missing time is ignored.
 followServer(real+603100,time.mono-400);assert.equal(serverNow(),real+603000);
 followServer(undefined,time.mono);assert.equal(serverNow(),real+603000)
});
test('Actions never go back before the last saved one, so the server accepts them',async t=>{
 const time=device(t),now=time.date;
 const base=player({islandSeason:2,worldSeq:4,worldAt:now+40000,farm:{nursery:2,hatched:[1],helper:1,harvests:20,stock:[9,9,9]}});
 const user={...structuredClone(base),_steps:[]};
 assert.ok(tend(user,1,'mill',0));
 assert.ok(sweep(user,1,0,2,0));
 assert.ok(fishAction(user,'feed',0));
 assert.ok(user._steps.every(([at])=>at===now+40000));
 const {_steps,...next}=user;
 assert.ok(await validWorld(null,'test',base,next,_steps,now,now));
 // Replays and offline games keep the exact time they are given.
 const solo=player({farm:{nursery:2,hatched:[1],harvests:20}});solo.worldAt=now+40000;
 assert.ok(tend(solo,1,'plot',0,0,now));assert.equal(solo.farm.plots[0].start,now)
});
test('Daily missions change at midnight in Vietnam on every device',()=>{
 const midnight=Date.UTC(2026,11,21,17);
 assert.equal(gameDate(midnight-1),'2026-12-21');assert.equal(gameDate(midnight),'2026-12-22');
 const user=player();
 assert.equal(resetDaily(user).date,gameDate())
});
test('Saving often does not raise the XP limit, a long offline session keeps its XP',()=>{
 const base=player({hero:0});base.xp=0;
 const gain=(xp,elapsed,earn)=>validEconomy({...structuredClone(base),xp},{...base,...(earn?{earn}:{})},elapsed);
 assert.ok(gain(3000,0));assert.ok(!gain(3001,0));
 assert.ok(!gain(51,10000,{left:0,at:1}));assert.ok(gain(50,10000,{left:0,at:1}));
 assert.ok(gain(18000,3600000,{left:0,at:1}));
 assert.equal(xpAllowance({earn:{left:0}},7*86400000),20000)
});
test('A lasting HTTP fallback slows down until the socket returns',()=>{
 const delay=roomCadence(),frame=()=>({playing:true,payload:{ctrl:[1,0,1,0,0,0]},elapsed:0});
 for(let i=0;i<quickPolls;i++)assert.equal(delay(frame()),155);
 assert.equal(delay(frame()),400);assert.equal(delay.tapGap(),300);
 delay({...frame(),socket:true});
 assert.equal(delay(frame()),155);assert.equal(delay.tapGap(),90)
});
