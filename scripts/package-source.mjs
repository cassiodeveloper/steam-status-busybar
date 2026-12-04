import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
// Explicit allowlist: local configuration and dependency folders cannot enter the archive.
const entries = ['src','shared','types','test','scripts','docs','catalog','screenshots','.github',
  'AGENTS.md','README.md','LICENSE','.gitignore','.nvmrc','package.json','package-lock.json','tsconfig.json'];
for (const entry of entries) if (!fs.existsSync(entry)) throw Error('Missing source: '+entry);
fs.mkdirSync('artifacts',{recursive:true});
const {version}=JSON.parse(fs.readFileSync('src/appmeta/manifest.json','utf8'));
const archive=`artifacts/steamstatus-${version}-source.tgz`;
execFileSync('tar',['-czf',archive,...entries],{stdio:'inherit'});
console.log('Created '+archive);
