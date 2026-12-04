import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {arcadeFrame,encodeAnimation} from '../scripts/generate-arcade.mjs';

test('native cabinet assets match deterministic source and firmware 1.5.1 bicycle1 layout',()=>{
  for(const [name,frames]of[
    ['live',Array.from({length:24},(_,i)=>arcadeFrame(i))],['quiet',[arcadeFrame(0,true)]],
  ]) {
    const b=fs.readFileSync(new URL(`../src/animations/arcade-${name}.anim`,import.meta.url));
    assert.deepEqual(b,encodeAnimation(frames));assert.equal(b.toString('ascii',0,8),'bicycle1');
    assert.equal(b[9],16);assert.equal(b[10],16);assert.equal(b[11],0);assert.equal(b[16],8);
    const sections=b.readUInt32LE(18),length=b.readUInt32LE(22);
    assert.equal(b.length,34+sections+length);assert.equal(b.readUInt32LE(26),1);
    assert.equal(b.readUInt32LE(30),frames.length);assert.equal(b.readUInt32LE(34),0);
    assert.equal(b.readUInt32LE(38),frames.length-1);assert.equal(b.readUInt32LE(42),34+sections);
    let at=34+sections;
    for(const frame of frames){
      assert.equal(b[at],0x10);assert.equal(b.readUInt16LE(at+1),0);assert.equal(b.readUInt16LE(at+3),768);
      for(let i=0;i<256;i++)assert.deepEqual([...b.subarray(at+5+i*3,at+8+i*3)],[frame[i*4+2],frame[i*4+1],frame[i*4]]);
      at+=773;
    }
    assert.equal(at,b.length);
  }
});

test('native live cycle has motion and a seamless loop; quiet artwork is static',()=>{
  assert.notDeepEqual(arcadeFrame(0),arcadeFrame(8));
  assert.deepEqual(arcadeFrame(23),arcadeFrame(0));
  assert.deepEqual(arcadeFrame(0,true),arcadeFrame(17,true));
});
