// Reads the assembly pages, one file per region (bono-east.txt). One fact per line, fields split by |:
// # Name as in districts.json, lead|, pop|males|females (2021 census), area| km2, made|, near|, towns|, p|Heading|text, visit|, things|name;name (from the region guide),
// school|name|phone, health|name|phone, stay|name|phone, src|label|url, gd|page number on ghanadistricts.com
import fs from 'node:fs';
export const assemblies={};
for(const f of fs.readdirSync(new URL('.',import.meta.url)).filter(f=>f.endsWith('.txt'))){const R=assemblies[f.slice(0,-4)]={};let a;
 for(const l of fs.readFileSync(new URL(f,import.meta.url),'utf8').split(/\r?\n/)){if(!l)continue;if(l[0]==='#'){a=R[l.slice(2).trim()]={p:[],school:[],health:[],stay:[],src:[],things:[]};continue}
  const[k,...v]=l.split('|');if(['p','school','health','stay','src'].includes(k))a[k].push(v);else if(k==='things')a.things=v[0].split(';');else if(k==='pop')a.pop=v.map(Number);else if(['lead','area','made','near','towns','visit','gd'].includes(k))a[k]=v[0];else throw Error('assembly line: '+l.slice(0,60))}}
