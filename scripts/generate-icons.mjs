import fs from 'node:fs';
import {png} from './png.mjs';
// Original arcade cabinet silhouettes. No stock themes, logos or game art are copied.
for (const [size,rows] of [[8,[
  '..hhhh..','.beeeeb.','.bsggsb.','.bsglsb.','bbbabbbb','.bssbbb.','.bssabb.','.bbbbbb.',
]], [11,[
  '..hhhhhhh..','.beeeeeeeb.','.bsgggggsb.','.bsgglggsb.','.bsgggggsb.','.bsssssssb.',
  'bbbbbabbbbb','.bsbbbbbab.','.bssbbbbsb.','.bssbasbsb.','.bbbbbbbbb.',
]]]) {
  const colors = {b:[114,75,171,255],e:[170,121,221,255],h:[143,237,255,255],s:[45,36,81,255],
    g:[5,27,42,255],l:[72,210,234,255],a:[255,191,85,255],'.':[0,0,0,0]};
  if(rows.length!==size||rows.some(row=>row.length!==size))throw Error('Invalid icon dimensions');
  const pixels=rows.join('').split('').flatMap(c=>{
    const color=colors[c];if(size===8||c==='.')return color;
    const gray=Math.round(color[0]*0.3+color[1]*0.59+color[2]*0.11);return[gray,gray,gray,255];
  });
  fs.writeFileSync(`src/appmeta/icon_${size===8?'front_8x8':'back_11x11'}.png`,png(size,size,Buffer.from(pixels)));
}
