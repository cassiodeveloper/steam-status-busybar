import fs from 'node:fs';
import path from 'node:path';
const sha=process.argv[2],output=process.argv[3]||'artifacts/catalog/manifest.yml';
if(!/^[a-f0-9]{40}$/.test(sha||'')||/^0{40}$/.test(sha))throw Error('Provide the full published source commit SHA');
const text=fs.readFileSync('catalog/manifest.yml.template','utf8').replace('REPLACE_WITH_FULL_40_CHARACTER_COMMIT_SHA',sha);
if(text.includes('REPLACE_'))throw Error('Unresolved catalog placeholder');
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,text);
console.log('Prepared '+output+' for source '+sha);
