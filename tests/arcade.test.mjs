import test from 'node:test';
import assert from 'node:assert/strict';
import {shotY,unit,arenaMaps,themes,seas} from '../public/arena-config.js';
globalThis.Image=class {};
const {arcadeCamera}=await import('../public/arcade.js');
const {deviceFields}=await import('../public/preferences.js');
const {settingFields}=await import('../public/account-settings.js');

test('Obsolete 3D and aim assist settings are not restored on this device',()=>{
 for(const fields of [deviceFields,settingFields]){
  assert.ok(!fields.includes('gunView'));
  assert.ok(!fields.includes('assist'))
 }
 for(const table of [themes,seas])assert.deepEqual(Object.keys(table).map(Number),arenaMaps)
});

test('The new reticle matches the simulation for horizontal and elevated shots',()=>{
 const cam=arcadeCamera(),local={x:460,y:350};
 for(const [w,h] of [[320,568],[844,390],[1440,900]]){
  for(const yaw of [0,Math.PI/2,-.77,Math.PI]){
   for(const pitch of [-1,-.08,0,.46,1]){
    cam.set(w,h,local,yaw,pitch,true);
    const x=200*Math.cos(yaw),y=200*Math.sin(yaw),rise=Math.tan(pitch)*200*unit;
    const hit=cam.project(local.x+x,local.y+y,shotY+rise);
    assert.ok(Math.abs(hit.x-w/2)<1e-7&&Math.abs(hit.y-h/2)<1e-7);
    assert.equal(cam.project(local.x-x,local.y-y,shotY-rise),null)
   }
  }
 }
});

test('Cover is clipped cleanly as the camera turns past a corner',()=>{
 const cam=arcadeCamera(),vertices=[];
 const g={beginPath(){},lineTo(x,y){vertices.push([x,y])},closePath(){},fill(){}};
 cam.set(844,390,{x:0,y:0},0,0,false);
 cam.quad(g,[-100,25,0,100,25,0,100,25,2.5,-100,25,2.5],'red');
 assert.equal(vertices.length,4);
 assert.ok(vertices.flat().every(Number.isFinite));
 vertices.length=0;
 cam.quad(g,[-120,0,0,-80,0,0,-80,0,2,-120,0,2],'blue');
 assert.equal(vertices.length,0)
});
