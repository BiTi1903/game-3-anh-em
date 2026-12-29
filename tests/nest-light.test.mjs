import test from 'node:test';
import assert from 'node:assert/strict';
import {dayPicture} from '../public/nest-build.js';
import {decode,lotOf,packs,roomsOf} from '../public/nest-rules.js';
import {manors} from '../public/nest-manors.js';

const look=(home,level)=>{
 const rows=home.floors.filter((f,i)=>!i||f.walls.size).length,box={x:-20,z:-20,w:40,d:40},t=dayPicture(home,rows,box,home.floors.map((_,f)=>roomsOf(home,f,lotOf(level)))),{width:W,height:H,data}=t.image;
 return (x,z,f=0)=>data[((f*H/rows+Math.floor((z-box.z)/box.d*H/rows))*W+Math.floor((x-box.x)/box.w*W))*4+3]
};
test('Rooms are bright by the window, dimmer away from it, and the yard has the full day',()=>{
 const home=decode(packs[0].plan,{level:1}),at=look(home,1);assert.equal(at(0,8),255);
 const w=[...home.floors[0].walls.values()].find(w=>w.o&&w.d&&w.x===-5);assert.ok(w);
 const near=at(-4.4,w.z+.5),far=at(-.5,w.z+.5);assert.ok(near>120&&near>far+60,`${near} ${far}`)
});
test('Glass walls let more of the day in than stone ones',()=>{
 const mean=id=>{const m=manors[id],home=decode(m.plan,{level:m.level,own:m.own,paid:m.skins,counts:m.counts}),at=look(home,m.level);let sum=0,n=0;for(let x=-3;x<4;x+=.5)for(let z=-3;z<4;z+=.5){const v=at(x,z);if(v<255){sum+=v;n++}}return n?sum/n:255};
 assert.ok(mean('kinh')>mean('colau'))
});
