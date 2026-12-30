// Reads the people articles (one .md file for each group on the People page).
// "# slug | Name", then key: value lines, "---", the introduction, then "## " sections.
// fig: photo | caption    figs: photo | caption || photo | caption    [^12,34] cites sources s12 and s34
import fs from 'node:fs';
import {sources,read} from './sources.mjs';
export {sources,read};
const at=f=>new URL('./'+f,import.meta.url),cite=t=>t.replace(/\[\^([\d,]+)\]/g,(_,n)=>'[^'+n.split(',').map(x=>'s'+x).join(',')+']');
export const photos=JSON.parse(fs.readFileSync(at('photos.json'),'utf8'));
const pair=t=>{const i=t.indexOf('|');return[t.slice(0,i).trim(),t.slice(i+1).trim()]};
export function parse(text){
 const[top,...rest]=text.trim().split(/\n---\n/),lines=top.split('\n'),[slug,name]=pair(lines[0].replace(/^# /,'')),a={slug,name,facts:[],lead:[],sections:[]};
 for(const l of lines.slice(1).filter(Boolean)){const m=l.match(/^(full|alt|photo|face|cap|note|fact): (.+)$/);if(!m)throw Error(slug+': cannot read "'+l+'"');
  if(m[1]==='fact')a.facts.push(pair(m[2]));else a[m[1]==='photo'?'portrait':m[1]]=m[2].trim()}
 let s=null;
 for(const l of rest.join('\n---\n').split('\n').map(x=>x.trim()).filter(Boolean)){
  if(l.startsWith('## ')){a.sections.push(s={h:l.slice(3),p:[],ul:[],after:[]});continue}
  if(!s){a.lead.push(cite(l));continue}
  if(/^figs?: /.test(l)){if(s.fig)throw Error(slug+': two photo lines in '+s.h);const f=l.replace(/^figs?: /,'').split('||').map(pair);s.fig=l.startsWith('figs')?f:f[0]}
  else if(l.startsWith('- '))s.ul.push(cite(l.slice(2)));
  else(s.ul.length?s.after:s.p).push(cite(l))}
 return a}
export const articles=['leaders','science','writers','arts','music','sport','film','diaspora'].flatMap(f=>fs.readFileSync(at(f+'.md'),'utf8').replace(/\r/g,'').split(/\n(?=# )/).map(parse));
