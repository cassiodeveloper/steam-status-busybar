import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import fs from 'node:fs';
import vm from 'node:vm';

const steam = ts.transpile(fs.readFileSync(new URL('../shared/steam.ts', import.meta.url), 'utf8'), {target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS});
const core = ts.transpile(fs.readFileSync(new URL('../shared/controller.ts', import.meta.url), 'utf8'), {target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS});
function module(code, require = () => {}) { const exports = {}; vm.runInNewContext(code, {exports, require, console}); return exports; }
const model = module(steam);
const {controller} = module(core, () => model);
// Deliberately synthetic fixtures, never a real profile or API key.
const id = '00000000000000000', key = '0'.repeat(32);
const body = fields => ({response: {players: [{steamid: id, communityvisibilitystate: 3, ...fields}]}});
const deferred = () => {let resolve; const promise = new Promise(r => resolve = r); return {promise, resolve};};
const flush = async () => {for (let i=0;i<15;i++) await Promise.resolve();};
function harness(overrides = {}) {
  let time = 0, serial = 0, requests = 0, clears = 0, reports = 0;
  const timers = new Map(), frames = [];
  const d = {
    settings: async () => ({api_key: key, steam_id: id}),
    request: async () => {requests++; return {status:200, body:body({personastate:1})};},
    draw: async v => {frames.push({...v});}, clear: async () => {clears++;},
    later: (cb, ms) => {const n = ++serial; timers.set(n,{cb,ms}); return n;},
    cancel: n => timers.delete(n), now: () => time, report: () => {reports++;}, ...overrides,
  };
  return { app:controller(d), timers, frames, get requests(){return requests;}, get clears(){return clears;}, get reports(){return reports;},
    advance(ms){time+=ms; for(const [id,t] of [...timers]) if(t.ms<=ms){timers.delete(id);t.cb();}} };
}
test('empty configuration is usable and performs no remote requests', async () => {
  for (const settings of [null, {}, {api_key:'',steam_id:''}]) {
    const h=harness({settings:async()=>settings}); await h.app.start(); await flush();
    assert.equal(h.frames.at(-1).status,'Setup'); assert.equal(h.requests,0); assert.equal(h.timers.size,0);
  }
});
test('Back during pending query ignores late data and cancels all future polls', async () => {
  const query=deferred(); const h=harness({request:()=>query.promise}); const start=h.app.start(); await flush();
  let unbound=0; h.app.stop(()=>unbound++); const count=h.frames.length;
  h.advance(0); query.resolve({status:200,body:body({personastate:1,gameextrainfo:'Late game'})});
  await start; await flush(); h.app.refresh(); h.advance(900000); await flush();
  assert.equal(h.frames.length,count); assert.equal(h.timers.size,0); assert.equal(unbound,1); assert.equal(h.clears,1);
});
test('Back during drawing clears after pending draw and never redraws', async () => {
  const draw=deferred(), events=[]; const h=harness({draw:()=>{events.push('draw');return draw.promise;},clear:async()=>events.push('clear')});
  await h.app.start(); h.app.stop(()=>{}); h.advance(0); await flush(); assert.deepEqual(events,['draw']);
  draw.resolve(); await flush(); assert.deepEqual(events,['draw','clear']); assert.equal(h.timers.size,0);
});
test('coalesces updates while drawing and sends latest view', async () => {
  const draw=deferred(), frames=[]; let first=true;
  const h=harness({draw: v=>{frames.push({...v});if(first){first=false;return draw.promise;}return Promise.resolve();}});
  await h.app.start(); assert.equal(frames.length,1); draw.resolve(); await flush();
  assert.equal(frames.length,2); assert.equal(frames[1].status,'Online');
});
test('Back during settings prevents any query', async () => {
  const settings=deferred();const h=harness({settings:()=>settings.promise});const start=h.app.start();h.app.stop(()=>{});h.advance(0);
  settings.resolve({api_key:key,steam_id:id});await start;await flush();assert.equal(h.requests,0);assert.equal(h.timers.size,0);
});
test('network failures back off, manual refresh cannot bypass, Back still works', async () => {
  let calls=0;const h=harness({request:async()=>{calls++;throw Error('Network');}});await h.app.start();await flush();
  assert.equal(h.frames.at(-1).status,'No data');h.app.refresh();assert.equal(calls,1);
  h.advance(60000);await flush();assert.equal(calls,2);assert.equal([...h.timers.values()][0].ms,120000);
  h.app.stop(()=>{});h.advance(0);await flush();assert.equal(h.timers.size,0);
});
test('rate limit honors Retry-After and unauthorized stops polling', async () => {
  const h=harness({request:async()=>({status:429,retryMs:300000})});await h.app.start();
  assert.equal([...h.timers.values()][0].ms,300000);
  const bad=harness({request:async()=>({status:403})});await bad.app.start();await flush();
  assert.equal(bad.frames.at(-1).status,'Check key');assert.equal(bad.timers.size,0);
});
test('private, absent, malformed and unknown data never invent offline or not playing', () => {
  const privateView=model.summary(body({communityvisibilitystate:1,personastate:0,gameextrainfo:'Hidden'}),id);
  assert.equal(privateView.status,'Unavailable');assert.equal(privateView.game,'Profile hidden');
  assert.equal(model.summary({response:{players:[]}},id).status,'Unavailable');
  assert.equal(model.summary(body({}),id).status,'Unavailable');
  assert.equal(model.summary(body({personastate:1}),id).game,'Game unavailable');
  assert.equal(model.summary(body({personastate:0}),id).status,'Offline*');
  assert.throws(()=>model.summary({},id));
});
test('accented, non-Latin, control and long titles have explicit bounded ASCII fallback', () => {
  assert.equal(model.ascii('Pokémon Édition'),'Pokemon Edition');
  for(const name of ['日本語','Игpa','Game 🎮','Hello\nworld','A'.repeat(10000)]) {
    const text=model.summary(body({personastate:1,gameextrainfo:name}),id).game;
    assert.match(text,/^[\x20-\x7e]*$/);assert.ok(text.length<=256);
  }
});
test('draw rejection is handled and input remains usable', async () => {
  const h=harness({draw:async()=>{throw Error('Device');}});await h.app.start();await flush();assert.ok(h.reports>0);
  h.app.stop(()=>{});h.advance(0);await flush();assert.equal(h.timers.size,0);assert.equal(h.clears,1);
});
