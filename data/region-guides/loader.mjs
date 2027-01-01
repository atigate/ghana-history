// Reads the region guides (1-south.txt, 2-middle.txt, 3-north.txt). One fact per line, fields split by |:
// # slug, seo| (title for search engines and the browser tab; the page itself shows the region name), hook|, intro| (things-to-do page), story|Heading|text then +|next paragraph, do|Place from places.txt|extra text,
// new|Name|Town|photo key or -|text|tip, plan|Title|text, when|, go|, before|, q|Question|Answer
import fs from 'node:fs';
const at=f=>new URL(f,import.meta.url);
export const photos=JSON.parse(fs.readFileSync(at('photos.json'),'utf8'));
export const guides={};let g;
for(const f of fs.readdirSync(new URL('.',import.meta.url)).filter(f=>f.endsWith('.txt')).sort())for(const l of fs.readFileSync(at(f),'utf8').split(/\r?\n/)){
 if(!l)continue;if(l[0]==='#'){g=guides[l.slice(2).trim()]={intro:[],story:[],things:[],plan:[],before:[],q:[]};continue}
 const[k,...a]=l.split('|');
 if(k==='intro'||k==='before')g[k].push(a[0]);else if(k==='story')g.story.push([a[0],a[1]]);else if(k==='+')g.story.at(-1).push(a[0]);
 else if(k==='do')g.things.push({place:a[0],more:a[1]});else if(k==='new')g.things.push({name:a[0],town:a[1],photo:a[2],text:a[3],tip:a[4]});
 else if(k==='plan'||k==='q')g[k].push(a);else if(k==='seo'||k==='hook'||k==='when'||k==='go')g[k]=a[0];else throw Error('region guide line: '+l.slice(0,60))}
