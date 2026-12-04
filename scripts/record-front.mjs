import fs from 'node:fs';
import {png} from './png.mjs';
import {arcadeFrame} from './generate-arcade.mjs';

const address=process.argv[2];
const output=process.argv[3]||'artifacts/front-recording';
if(!address||!process.env.BUSY_BAR_TOKEN)throw Error('Provide device URL and BUSY_BAR_TOKEN');
const artKeys=new Set(Array.from({length:25},(_,f)=>{
  const rgba=arcadeFrame(f,f===24),bgr=Buffer.alloc(768);
  for(let i=0;i<256;i++){bgr[i*3]=rgba[i*4+2];bgr[i*3+1]=rgba[i*4+1];bgr[i*3+2]=rgba[i*4];}
  return bgr.toString('hex');
}));
fs.mkdirSync(output,{recursive:true});
const samples=[];
for(let frame=0;frame<24;frame++){
  const r=await fetch(new URL('/api/screen?display=0',address),{
    headers:{'X-API-Token':process.env.BUSY_BAR_TOKEN},signal:AbortSignal.timeout(8000),
  });
  if(!r.ok)throw Error('Capture HTTP '+r.status);
  const time=Date.now(),bgr=Buffer.from((await r.text()).trim(),'base64');
  if(bgr.length!==3456)throw Error('Unexpected framebuffer size');
  const art=Buffer.alloc(768);
  for(let y=0;y<16;y++)bgr.copy(art,y*48,y*216,y*216+48);
  if(!artKeys.has(art.toString('hex')))throw Error('SteamStatus arcade is not visible; capture rejected');
  const rgba=Buffer.alloc(4608);
  for(let i=0;i<1152;i++){rgba[i*4]=bgr[i*3+2];rgba[i*4+1]=bgr[i*3+1];rgba[i*4+2]=bgr[i*3];rgba[i*4+3]=255;}
  const file='frame-'+String(frame).padStart(2,'0')+'.png';
  fs.writeFileSync(output+'/'+file,png(72,16,rgba));samples.push({file,time,art:art.toString('hex')});
  if(frame<23)await new Promise(resolve=>setTimeout(resolve,150));
}
const changed=new Set(samples.map(s=>s.art)).size;
fs.writeFileSync(output+'/timing.json',JSON.stringify(samples.map(({file,time})=>({file,time})),null,2));
console.log(`Captured ${samples.length} real front frames; ${changed} distinct native arcade positions.`);
if(changed<2)throw Error('No arcade motion observed; recording is not evidence of live playback');
