// The release budget includes lint, both web builds and a Worker dry run.
// Keep other suites available via test:all and test:ui:all.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

const files=['admin','mobile','pages','release','reef-life','pets','save-retry'].map(name=>'tests/'+name+'.test.mjs');
const ui=['scripts/check-release-ui.mjs'];
// Release files declare one top-level test() per case, without generated cases.
function checkCount(group,expected){
 const n=group.reduce((sum,file)=>sum+[...readFileSync(file,'utf8').matchAll(/^\s*test\s*\(/gm)].length,0);
 if(n!==expected)throw Error('Release budget requires '+expected+' cases, found '+n+' in '+group.join(', '))
}
checkCount(files,41);
checkCount(ui,11);
const result=spawnSync(process.execPath,['--test',...files],{stdio:'inherit'});
if(result.error)throw result.error;
process.exitCode=result.status??1;
