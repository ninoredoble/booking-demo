// Runs every test file at the same time, each with its own browser and port, and prints what each one said.
import {spawn} from 'node:child_process';
const run=f=>new Promise(r=>{let out='';const c=spawn(process.execPath,[`test/${f}.mjs`]);for(const s of [c.stdout,c.stderr])s.on('data',d=>out+=d);c.on('close',code=>{const n=(out.match(/^pass/gm)||[]).length;console.log(`${f}: ${n} passed${code?', FAILED\n'+out.split('\n').filter(l=>!l.startsWith('pass')).join('\n'):''}`);r(code)})});
const codes=await Promise.all(['guest','rooms','form','owner','no-signal'].map(run));process.exitCode=codes.some(Boolean)?1:0;
