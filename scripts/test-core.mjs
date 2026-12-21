// New test files join the release suite automatically. Run test:all to include
// the additional game variants, content catalogues and extended scenarios.
import {readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

const extended=new Set(`
arcade bloom cloud-journey combat detail discoveries ecosystem fashion-scenes
firestore first-steps game-chat garden island-life island-paths island3d kitchen-style
outfit-sets pet-islands pixel-ui player ranked scene-upgrades scene sculpt shop
side-games voice
`.trim().split(/\s+/));
const files=readdirSync('tests').filter(f=>f.endsWith('.test.mjs')&&!extended.has(f.slice(0,-9)));
if(!files.length)throw new Error('Missing release tests');
const result=spawnSync(process.execPath,['--test',...files.map(f=>'tests/'+f)],{stdio:'inherit'});
if(result.error)throw result.error;
process.exitCode=result.status??1;
