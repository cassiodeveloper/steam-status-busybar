import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const m=JSON.parse(fs.readFileSync('src/appmeta/manifest.json'));
assert.match(m.id,/^[a-z0-9_-]+(?:\.[a-z0-9_-]+){2,}$/);assert.ok(m.id.length<=32);
assert.ok(Buffer.byteLength(JSON.stringify(m))<=512);assert.ok(!m.id.startsWith('app.busy.'));
assert.equal(m.version,JSON.parse(fs.readFileSync('package.json')).version);
for (const [file,w,h] of [['screenshots/front-1.png',72,16],['screenshots/back-1.png',160,80],
  ['screenshots/setup-front.png',72,16],['screenshots/setup-back.png',160,80],
  ['src/appmeta/icon_front_8x8.png',8,8],['src/appmeta/icon_back_11x11.png',11,11]]) {
  const b=fs.readFileSync(file);assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);assert.equal(b[24],8);
}
const settings=JSON.parse(fs.readFileSync('src/appmeta/settings.json'));
assert.equal(settings.fields.api_key.default,'');assert.equal(settings.fields.steam_id.default,'');
const code=fs.readFileSync(`dist/${m.id}/scripts/main.js`,'utf8');
assert.ok(code.includes('localhost'));assert.ok(!code.includes('192.168.18.'));
assert.ok(Buffer.byteLength(code)<=256000);assert.ok(code.includes('x-webapi-key'));
const listing=execFileSync('tar',['-tzf',`dist/${m.id}.tgz`],{encoding:'utf8'});
assert.ok(listing.includes(`${m.id}/scripts/main.js`));
for(const name of ['arcade-live.anim','arcade-quiet.anim']) {
  assert.ok(listing.includes(`${m.id}/animations/${name}`));
  const asset=fs.readFileSync(`dist/${m.id}/animations/${name}`);
  assert.equal(asset.toString('ascii',0,8),'bicycle1');assert.equal(asset[9],16);assert.equal(asset[10],16);
}
assert.ok(!/node_modules|\.enc|\.local\.|\.env/.test(listing));
console.log('Package metadata, source defaults, native PNG dimensions, bit depth and archive structure passed.');
console.log('Catalog manifest, remote source and pipeline results are validated separately.');
