// Checks every internal link, anchor, duplicate id and leftover "undefined" in dist/
import fs from 'node:fs';import path from 'node:path';
const files=fs.readdirSync('dist',{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>f.endsWith('.html'));
const doc=Object.fromEntries(files.map(f=>[f,fs.readFileSync('dist/'+f,'utf8')]));const ids={};let bad=0;const say=(...a)=>{bad++;console.log(...a)};
for(const f of files){const l=[...doc[f].matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);ids[f]=new Set(l);const d=l.filter((x,i)=>l.indexOf(x)!==i);if(d.length)say('duplicate id',f,[...new Set(d)].join(','));if(/undefined|NaN|\[object/.test(doc[f]))say('bad text',f)}
const test=(from,h)=>{const[u,a]=h.split('#');const t=u?path.posix.normalize(path.posix.join(path.posix.dirname(from),u)).split('?')[0]:from;if(!fs.existsSync('dist/'+t))return say('missing',from,h);if(a&&ids[t]&&!ids[t].has(a)&&!(t==='map.html'||t==='people.html'&&a==='music'))say('no anchor',from,h)};
for(const f of files)for(const m of doc[f].matchAll(/(?:href|src)="([^"]+)"/g))if(!/^(https?:|mailto:|tel:|data:)/.test(m[1]))test(f,m[1]);
for(const f of files)for(const m of doc[f].matchAll(/srcset="([^"]+)"/g))for(const u of m[1].split(', '))if(!/^https?:/.test(u))test(f,u.split(' ')[0]);
for(const f of files){if((doc[f].match(/class="kente"/g)||[]).length!==1)say('kente strip should appear once, above the footer',f);if(/^(government|security|presidents|people)\.html$|^(presidents|people|government)\//.test(f)&&!doc[f].includes('class="kente-v"'))say('upright kente missing',f)}
for(const f of['kente.svg','kente-v.svg'])if(!fs.existsSync('dist/'+f))say('missing',f);
globalThis.window={};eval(fs.readFileSync('dist/search-index.js','utf8'));for(const x of window.IDX)test('index.html',x[2]);
console.log(files.length+' pages checked, '+bad+' problems');process.exitCode=bad?1:0;
