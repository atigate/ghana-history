// Makes data/restaurants.json: every mapped place to eat in Ghana, sorted into the 261 assemblies.
// Usage: node tools/restaurants.mjs <folder with the downloads>
//   food.json        OpenStreetMap (Overpass): amenity restaurant|fast_food|cafe|food_court with a name
//   adm.json         the 261 assemblies (admin_level 6), cen.json their centres
//   assign.json      for each assembly: foreach(out ids; map_to_area; the places above inside it; out ids)
//   pl*.json         place names, used for "where"
import fs from 'node:fs';
const dir=process.argv[2],J=f=>JSON.parse(fs.readFileSync(f,'utf8')),files=p=>fs.readdirSync(dir).filter(f=>p.test(f)).map(f=>dir+'/'+f);
const districts=J('data/districts.json'),norm=s=>s.toLowerCase().replace(/metropolitan|municipal|district|assembly/g,'').replace(/[^a-z]/g,'');
const SAME={tatalesangule:'tatalesanguli',bunkpurugunakpanduri:'bunkpurugunyankpanduri'};
const mine={};for(const[r,L]of Object.entries(districts))for(const x of L)mine[norm(x[0])]=[r,x[0]];
// assign.json lists each assembly followed by the places inside it (sorted by the map server itself)
const adm=Object.fromEntries(J(dir+'/adm.json').elements.map(e=>[e.id,e.tags.name])),areas=[],inArea={};let cur;
for(const e of J(dir+'/assign.json').elements){if(e.type==='relation'&&adm[e.id]){let k=norm(adm[e.id]);k=SAME[k]||k;if(!mine[k])throw Error('no assembly '+adm[e.id]);areas.push(cur={id:e.id,at:mine[k]})}else inArea[e.type+e.id]||=cur}
for(const e of J(dir+'/cen.json').elements)areas.find(a=>a.id===e.id).mid=[e.center.lat,e.center.lon];
if(areas.length!==261||areas.some(a=>!a.mid))throw Error('assemblies '+areas.length);
const km=(a,b,c,d)=>111.2*Math.hypot(a-c,(b-d)*.99);
const towns=[...new Map(files(/^pl\d+\.json$/).flatMap(f=>J(f).elements).map(e=>[e.id,e])).values()].map(e=>({n:(e.tags['name:en']||e.tags.name).trim(),k:e.tags.place,la:e.lat,lo:e.lon})).filter(t=>/^[\p{L}\d .,'’()\/-]{2,40}$/u.test(t.n)&&!/^\d/.test(t.n));
const grid={};for(const t of towns)(grid[Math.round(t.la*10)+','+Math.round(t.lo*10)]||=[]).push(t);
const near=(la,lo,kinds,max)=>{let b=null,bd=max;const y=Math.round(la*10),x=Math.round(lo*10);for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(const t of grid[(y+i)+','+(x+j)]||[])if(kinds.includes(t.k)){const d=km(la,lo,t.la,t.lo);if(d<bd){bd=d;b=t}}return b};
const where=(la,lo,street)=>{const s=near(la,lo,['suburb','neighbourhood','quarter','village','hamlet'],3),c=near(la,lo,['city','town'],12);const L=[street,s?.n,c?.n].filter(Boolean);return L.filter((x,i)=>L.findIndex(y=>y.toLowerCase()===x.toLowerCase())===i).join(', ')};
const phone=p=>{let d=String(p||'').split(/[;,/]/)[0].replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('2330'))d='233'+d.slice(4);if(d.startsWith('233'))d='0'+d.slice(3);if(/^[235]\d{8}$/.test(d))d='0'+d;return/^0[235]\d{8}$/.test(d)?d.slice(0,3)+' '+d.slice(3,6)+' '+d.slice(6):''};
const web=w=>{w=String(w||'').split(';')[0].trim();if(!w)return'';if(!/^https?:/.test(w))w='https://'+w;try{const u=new URL(w);return/\.[a-z]{2,}$/i.test(u.hostname)?u.href:''}catch{return''}};
const KIND=[[/pizza/,'Pizza'],[/chinese/,'Chinese'],[/indian/,'Indian'],[/lebanese|middle_eastern|arab|kebab|shawarma|turkish/,'Middle Eastern'],[/italian/,'Italian'],[/japanese|sushi/,'Japanese'],[/korean/,'Korean'],[/thai|vietnam/,'Thai and Asian'],[/french/,'French'],[/seafood|fish/,'Seafood'],[/burger/,'Burgers'],[/chicken/,'Chicken'],[/ice_cream/,'Ice cream'],[/barbecue|grill|steak/,'Grills'],[/vegetarian|vegan/,'Vegetarian'],[/breakfast|brunch/,'Breakfast'],[/bakery/,'Bakery and food'],[/coffee|cafe|tea_room/,'Café'],[/ghana|regional|african|\blocal\b|waakye|banku|fufu|kenkey|chop ?bar|omo ?tuo|\bkoko\b/,'Ghanaian and African'],[/asian/,'Asian'],[/european|american|international|mediterranean|mexican/,'International'],[/food_court/,'Food court'],[/fast_food|food_stand|sandwich|food_truck/,'Fast food']];
const kind=s=>KIND.find(k=>k[0].test(s.toLowerCase()))?.[1]||'Restaurant';
const tidy=n=>n.replace(/\s+/g,' ').replace(/^["'\s.-]+|["\s.-]+$/g,'').trim(),okName=n=>n.length>1&&n.length<61&&/\p{L}{2}/u.test(n)&&!/https?:|@|\d{7}/.test(n)&&!/[^\p{Script=Latin}\p{N}\p{P}\p{S}\p{Z}]/u.test(n);
const key=n=>n.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'').replace(/\b(restaurants?|resturant|fast ?food|food|joint|chop ?bar|cafe|eatery|kitchen|ltd|limited|company|enterprise|and|the|ghana|gh|catering|services?|spot|bar|grill)\b/g,'').replace(/ /g,'')||n.toLowerCase().replace(/[^a-z0-9]/g,'');
const out=[];let dup=0;const add=x=>{x.name=tidy(x.name);if(!okName(x.name))return;const a=x.area;if(!a)return;x.at=a.at;x.key=key(x.name);
 const o=out.find(o=>o.at[1]===a.at[1]&&km(o.la,o.lo,x.la,x.lo)<(o.key===x.key?.6:.15)&&(o.key===x.key||(Math.min(o.key.length,x.key.length)>4&&(o.key.includes(x.key)||x.key.includes(o.key)))));
 if(o){dup++;o.tel||=x.tel;o.web||=x.web;if(o.kind==='Restaurant')o.kind=x.kind;return}out.push(x)};
for(const e of J(dir+'/food.json').elements){const t=e.tags,c=e.center||e;if(t.disused||t.opening_hours==='closed')continue;add({area:inArea[e.type+e.id],name:t['name:en']||t.name,la:c.lat,lo:c.lon,kind:kind([t.cuisine,t.amenity==='restaurant'?t.name:t.amenity,t.name].join(' ')),street:t['addr:street'],tel:phone(t.phone||t['contact:phone']||t.mobile),web:web(t.website||t['contact:website'])})}
console.log('OpenStreetMap',out.length);
const list={},res=Object.entries(districts);for(const[r,L]of res){list[r]={};for(const x of L){const a=areas.find(a=>a.at[1]===x[0]&&a.at[0]===r),mid=a.mid;
 const row=o=>[o.name,o.kind,where(o.la,o.lo,o.street),o.tel,o.web],own=out.filter(o=>o.at===a.at).sort((p,q)=>p.name.localeCompare(q.name));
 list[r][x[0]]=own.length?{list:own.map(row)}:{near:[...out].map(o=>[km(...mid,o.la,o.lo),o]).sort((p,q)=>p[0]-q[0]).slice(0,3).map(([d,o])=>[o.name,o.at[1],o.at[0],Math.round(d)])}}}
fs.writeFileSync('data/restaurants.json',JSON.stringify({read:process.argv[3]||'',list}).replace(/\],\[/g,'],\n['));
const all=Object.values(list).flatMap(Object.values);console.log('total',out.length,'merged',dup,'empty assemblies',all.filter(x=>!x.list).length,'phones',out.filter(o=>o.tel).length,'no place name',out.filter(o=>!where(o.la,o.lo,o.street)).length);
console.log(res.map(([r])=>r+' '+Object.values(list[r]).reduce((n,x)=>n+(x.list?.length||0),0)).join(', '));
