import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const code=fs.readFileSync('dist/app.cassio.steamstatus/scripts/main.js','utf8');
const flush=async()=>{for(let i=0;i<200;i++)await Promise.resolve();};
// Build-level smoke test with synthetic data. This is not a firmware emulator.
for(const {delayedWifi,title,scroll,persona=1} of [
  {delayedWifi:false,title:'Portal',scroll:0},
  {delayedWifi:false,title:'A very long game title with more words',scroll:600},
  {delayedWifi:false,title:'Game unavailable',scroll:0},
  {delayedWifi:false,title:'Game unavailable',scroll:0,persona:0},
  {delayedWifi:true,title:'Portal',scroll:0},
]) {
  const draws=[],timers=new Map();let input,serial=0,remote=0,cleared=0,finishWifi;
  const settings={version:1,values:{api_key:'0'.repeat(32),steam_id:'00000000000000000'}};
  const sandbox={Request,Response,Headers,URL,FormData,Blob,AbortController,AbortSignal,DOMException,
    console:{error:()=>{},log:()=>{}},
    setTimeout:(cb,ms)=>{const n=++serial;timers.set(n,{cb,ms});return n;},clearTimeout:n=>timers.delete(n),
    listen:(_,cb)=>{input=cb;return()=>{input=undefined;};},
    fetch:async(req,init)=>{
      const request=req instanceof Request?req:new Request(req,init);
      const url=new URL(request.url);let body={result:'OK'};
      if(url.hostname==='api.steampowered.com') {
        remote++;assert.equal(request.headers.get('x-webapi-key'),'0'.repeat(32));assert.equal(url.searchParams.get('key'),null);
        body={response:{players:[{steamid:'00000000000000000',communityvisibilitystate:3,personastate:persona,gameextrainfo:title}]}};
      } else if(url.pathname==='/api/version') body={api_semver:'27.16.0'};
      else if(url.pathname==='/api/apps/settings') body=settings;
      else if(url.pathname==='/api/wifi/status') {
        if(delayedWifi) await new Promise(resolve=>finishWifi=resolve);
        body={state:'connected'};
      } else if(url.pathname==='/api/display/draw') {
        if(request.method==='DELETE') cleared++;
        else draws.push(JSON.parse(await request.text()));
      }
      return Response.json(body);
    }};
  vm.runInNewContext(code,sandbox);await flush();
  if(!delayedWifi) {
    assert.equal(remote,1);assert.ok(draws.some(d=>d.elements.some(e=>e.id==='back_presence'&&e.text===(persona===0?'OFFLINE*':'ONLINE'))));
    const expectedTitle=title==='Game unavailable'?'NO DATA':title.toUpperCase();
    const game=draws.flatMap(d=>d.elements).find(e=>e.id==='game'&&e.text===expectedTitle);
    assert.ok(game,'The complete game title must reach the firmware');
    assert.equal(game.x,20);assert.equal(game.width,51);assert.equal(game.font,'small');assert.equal(game.scroll_rate,scroll);
    assert.equal(game.scroll_start_delay,1500);assert.equal(game.scroll_repeat_delay,2000);
    const rearPresence=draws.flatMap(d=>d.elements).find(e=>e.id==='back_presence');
    assert.equal(rearPresence.x,144,'Rear text must not overlap the firmware status rail');
    const art=draws.flatMap(d=>d.elements).filter(e=>e.id==='arcade').at(-1);
    assert.equal(art.type,'animation');assert.equal(art.path,persona===0?'animations/arcade-quiet.anim':'animations/arcade-live.anim');
    assert.equal(art.section,'default');assert.equal(art.loop,persona!==0);
    assert.equal(draws.flatMap(d=>d.elements).filter(e=>e.id==='arcade').length,persona===0?1:2,
      'Animation is sent only for the initial quiet state and an actual section transition');
    assert.equal(timers.size,1,'Only the remote polling timer remains; animation uses no JS timer');
  }
  input({key:'back',action:'short'});const count=draws.length;
  if(delayedWifi) {assert.equal(typeof finishWifi,'function');finishWifi();}
  await flush();
  for(const [id,t]of [...timers])if(t.ms===0){timers.delete(id);t.cb();}
  await flush();assert.equal(input,undefined);assert.equal(draws.length,count);assert.equal(cleared,1);
  assert.equal(timers.size,0);if(delayedWifi)assert.equal(remote,0);
}
console.log('Built bundle passed: full titles, native scrolling only on overflow, header authentication and exit cleanup.');
