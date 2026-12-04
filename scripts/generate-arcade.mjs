import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {png} from './png.mjs';

// Original 16x16 cabinet: shaded purple shell, cyan CRT, joystick and amber buttons.
export function arcadeFrame(frame = 0, quiet = false) {
  const rgba = Buffer.alloc(16 * 16 * 4);
  for (let i = 3; i < rgba.length; i += 4) rgba[i] = 255;
  const colors = quiet ? {
    shell:[82,92,122], shadow:[38,48,69], edge:[145,168,190], light:[191,218,230],
    glass:[9,24,33], glow:[78,130,148], accent:[150,145,111], red:[124,107,116],
  } : {
    shell:[114,75,171], shadow:[45,36,81], edge:[170,121,221], light:[143,237,255],
    glass:[5,27,42], glow:[72,210,234], accent:[255,191,85], red:[255,102,124],
  };
  const rect = (x,y,w,h,key) => {
    const color=colors[key];
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++) {
      const at=(j*16+i)*4;rgba[at]=color[0];rgba[at+1]=color[1];rgba[at+2]=color[2];
    }
  };
  rect(3,0,10,2,'shell');rect(4,0,8,1,'light');rect(12,1,1,1,'edge');
  rect(2,2,12,8,'shell');rect(2,2,1,8,'shadow');rect(13,2,1,8,'edge');
  rect(4,2,8,7,'shadow');rect(5,3,7,1,'edge');rect(5,4,6,4,'glass');
  // A decorative CRT scene, not telemetry, progress or a claim that a game is running.
  const travel=[0,0,1,1,2,2,3,3,4,4,3,3,2,2,1,1,0,0,1,1,0,0,0,0];
  const x=quiet?7:5+travel[frame%travel.length];
  rect(x,5,1,1,'light');rect(6,7,4,1,'glow');
  rect(1,10,14,1,'edge');rect(2,11,12,1,'shell');rect(3,12,10,3,'shell');
  rect(3,12,2,3,'shadow');rect(12,12,1,3,'edge');rect(2,15,12,1,'shadow');
  rect(5,9,1,2,'light');rect(4,9,2,1,'red');rect(10,10,2,1,'accent');
  rect(7,12,3,2,'shadow');rect(8,12,1,1,'accent');rect(6,14,5,1,'edge');
  return rgba;
}

export function encodeAnimation(frames) {
  // Firmware 1.5.1's packed bicycle1 format. Raw full-frame BGR avoids codec dependencies.
  const header = Buffer.alloc(34);
  header.write('bicycle1');header[9]=16;header[10]=16;header[11]=0;
  header.writeUInt16LE(0,12);header.writeUInt16LE(16*16*3,14);header[16]=8;
  const ranges=[['default',0,frames.length-1]];
  const sectionSize=ranges.reduce((n,[name])=>n+12+Buffer.byteLength(name)+1,0);
  const frameSize=5+16*16*3;
  header.writeUInt32LE(sectionSize,18);header.writeUInt32LE(frameSize*frames.length,22);
  header.writeUInt32LE(ranges.length,26);header.writeUInt32LE(frames.length,30);
  const sections=ranges.map(([name,start,end])=>{
    const b=Buffer.alloc(12+name.length+1);b.writeUInt32LE(start,0);b.writeUInt32LE(end,4);
    b.writeUInt32LE(34+sectionSize+start*frameSize,8);b.write(name,12);return b;
  });
  const pixels=frames.map(rgba=>{
    const b=Buffer.alloc(frameSize);b[0]=0x10; // Fully white mask, raw pixels.
    b.writeUInt16LE(16*16*3,3);
    for(let i=0;i<256;i++){b[5+i*3]=rgba[i*4+2];b[6+i*3]=rgba[i*4+1];b[7+i*3]=rgba[i*4];}
    return b;
  });
  return Buffer.concat([header,...sections,...pixels]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.mkdirSync('src/animations',{recursive:true});
  const frames=Array.from({length:24},(_,i)=>arcadeFrame(i));frames.push(arcadeFrame(0,true));
  fs.writeFileSync('src/animations/arcade-live.anim',encodeAnimation(frames.slice(0,24)));
  fs.writeFileSync('src/animations/arcade-quiet.anim',encodeAnimation(frames.slice(24)));
  fs.mkdirSync('artifacts/arcade-source',{recursive:true});
  for(let i=0;i<frames.length;i++)fs.writeFileSync(`artifacts/arcade-source/frame-${String(i).padStart(2,'0')}.png`,png(16,16,frames[i]));
  console.log('Generated original 16x16 arcade: 24 live frames at 8 fps and one quiet frame.');
}
