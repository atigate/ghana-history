(() => {
const T=window.TRAVEL,box=document.querySelector('.tools');
const A=Array.from({length:92},(_,i)=>String.fromCharCode(35+i)).filter(c=>c!=='\\'&&c!=='<').join('');
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ɔ/g,'o').replace(/ɛ/g,'e').replace(/ŋ/g,'ng').replace(/[^a-z0-9]+/g,' ').trim();
let R=null,N=0;const exact={};
/* ---------- the sums (no page access, so they can be tested alone) ---------- */
const at=(i,j)=>{if(i<j)[i,j]=[j,i];return i*(i-1)/2+j};
// the first N places have measured distances. The others (data/more-places.json) are estimated from the nearest measured places until the real road is looked up
const crow=(i,j)=>{const p=R.pts[i],q=R.pts[j];return 111.2*Math.hypot(p[1]-q[1],(p[2]-q[2])*.99)};
const close={},anchors=i=>i<N?[[i,0]]:close[i]||=R.pts.slice(0,N).map((_,k)=>[k,crow(i,k)*1.35]).filter(x=>!R.pts[x[0]][5]).sort((a,b)=>a[1]-b[1]).slice(0,4);
const pair=(i,j)=>i<j?i+'-'+j:j+'-'+i;
function guess(i,j){const c=crow(i,j);let o={km:c*1.4,h:c*1.4/35};if(c>12){o=null;for(const[a,x]of anchors(i))for(const[b,y]of anchors(j)){const m=road(a,b),v={km:m.km+x+y,h:m.h+(x+y)/35};if(!o||v.km<o.km)o=v}o.km=Math.max(o.km,c*1.1)}return{...o,est:true}}
const road=(i,j)=>{if(i===j)return{km:0,h:0};if(i>=N||j>=N)return exact[pair(i,j)]||guess(i,j);const p=at(i,j),v=A.indexOf(R.d[p*2])*90+A.indexOf(R.d[p*2+1]),km=v<4000?v/10:400+(v-4000)/4;return{km,h:km/A.indexOf(R.v[p])}};
const idx=n=>R.pts.findIndex(p=>p[0]===n);
// towns on the edge of Accra and Kumasi use those cities' coach stations
const hub=i=>{for(const[c,n,d]of[['Accra','Accra Central',35],['Kumasi','Kumasi',15]])if(road(i,idx(n)).km<d)return c;if(i>=N){const t=anchors(i).find(([k,d])=>d<14&&R.pts[k][4]==='t');if(t)return R.pts[t[0]][0]}return R.pts[i][0]};
const trotro=km=>Math.max(3,2.5+.42*km),ride=km=>Math.max(9,4+3.9*km);
const coach=(i,j,km)=>{const a=hub(i),b=hub(j),f=T.coach[a]?.[b]||T.coach[b]?.[a];return f?{f,seen:true}:{f:[Math.round(45+.34*km),Math.round(55+.46*km)],seen:false}};
// airports sit outside town, so allow at least a 6 km ride
const access=(km,n)=>km<=60?ride(Math.max(6,km))*Math.ceil(n/4):trotro(km)*n;
/* flights: every airport is Accra, a town in Ghana, or an African country's main city */
const HOME=[['Accra','ACC'],['Kumasi','KMS'],['Tamale','TML'],['Takoradi','TKD'],['Sunyani','NYI']];
const AIR=[...HOME.map(([t,c])=>({t,c,s:'Ghana',gh:true})),...T.africa.map(c=>({t:c.city,c:c.a,s:c.c,k:c}))];
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
// typical price in dollars for one leg to or from Accra; months is [out] or [out, back]
function leg(p,months,back){const f=T.fly[p.c]||{},base=f.r||p.k?.f,avg=f.m&&mean(f.m),med=f.m?mean(months.map(i=>f.m[i])):mean(base),k=f.m?med/avg:1,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
 const mid=avg||med,ret=[med*(base?cl(base[0]/mid,.8,.98):.88),med*(base?cl(base[1]/mid,1.04,1.35):1.2)];
 const v=back?ret:f.o?[f.o[0]*k,Math.min(f.o[1]*k,ret[1])]:[ret[0]*.55,ret[1]*.7];return{lo:v[0],hi:v[1],seen:!!(f.m||f.r||p.k?.seen),guess:!back&&!f.o,f}}
function quote(a,b,{out=0,ret=out,back=true,n=1}={}){if(a.c===b.c)return{err:'Both ends are the same airport. Choose a different one.'};if(!a.gh&&!b.gh)return{err:'One end of the trip must be in Ghana.'};
 const ends=[a,b].filter(p=>p.c!=='ACC'),ms=back?[out,ret]:[out],legs=ends.map(p=>({p,...leg(p,ms,back)}));
 const tot=(m)=>ends.map(p=>leg(p,m,back)).reduce((s,l)=>[s[0]+l.lo,s[1]+l.hi],[0,0]);
 return{legs,via:ends.length>1,lo:legs.reduce((s,l)=>s+l.lo,0)*n,hi:legs.reduce((s,l)=>s+l.hi,0)*n,seen:legs.every(l=>l.seen),months:legs.every(l=>l.f.m)?Array.from({length:12},(_,i)=>mean(tot(back?[i,i]:[i]))):null}}
// towns the road passes: going through a stop must add nothing to the distance or the time, and all stops must agree with each other
function along(i,j){const{km:D,h:H}=road(i,j),near=(x,y,t)=>Math.abs(x-y)<=t;
 if(i>=N||j>=N)return exact[pair(i,j)]?.way?.(i)||[];
 const c=R.pts.slice(0,N).map((p,k)=>{const a=road(i,k),b=road(k,j);return{k,t:p[0],a:a.km,x:Math.abs(a.km+b.km-D),y:Math.abs(a.h+b.h-H),b:b.km,ok:p[4]==='t'&&!p[5]}}).filter(x=>x.ok&&x.k!==i&&x.k!==j&&x.a>D*.03&&x.b>D*.03&&x.x<=.5+D*.004&&x.y<=.05+H*.05).sort((x,y)=>x.x/D+x.y/H-y.x/D-y.y/H);
 const o=[];for(const x of c)if(o.every(y=>{const g=Math.abs(x.a-y.a);return g>1&&near(road(x.k,y.k).km,g,.6+g*.01)}))o.push(x);return o.sort((x,y)=>x.a-y.a)}
const ports=()=>[['Accra International Airport','Accra'],['Kumasi','Kumasi'],['Tamale','Tamale'],['Sekondi-Takoradi','Takoradi'],['Sunyani','Sunyani']].map(([n,k])=>({i:idx(n),k}));
function flight(i,j,n){const P=ports(),near=x=>P.map(p=>({...p,km:road(x,p.i).km})).sort((a,b)=>a.km-b.km)[0],a=near(i),b=near(j),direct=road(i,j).km;
 if(a.i===b.i||direct<150||a.km+b.km>direct*.5)return null;
 const legs=[a,b].filter(p=>p.k!=='Accra').map(p=>{const l=leg(AIR.find(x=>x.t===p.k),[new Date().getMonth()],false);return{f:[l.lo*T.usd,l.hi*T.usd],seen:!l.guess}}),get=access(a.km,n)+access(b.km,n);
 return{from:a.k,to:b.k,via:legs.length>1,seen:legs.every(l=>l.seen),f:[0,1].map(z=>legs.reduce((s,l)=>s+l.f[z],0)),get,akm:a.km+b.km,h:[2.5*1+legs.length+(a.km+b.km)/45,3.5+legs.length*1.5+(a.km+b.km)/28]}}
function fares(i,j,{n=1,back=false,use=10,fuel=T.petrol}={}){const{km,h}=road(i,j),m=back?2:1,o=[],add=(id,name,lo,hi,t,seen,note)=>o.push({id,name,lo:lo*m,hi:hi*m,t,seen,note});
 const cars=Math.ceil(n/5),c=km*use/100*fuel*cars;
 add('car','Your own car',c,c*1.12,[h*1.15,h*1.6],true,`${(km*use/100*cars*m).toFixed(1)} litres of fuel${cars>1?` in ${cars} cars`:''}, up to 5 people a car. Fuel only.`);
 if(km<=400)add('trotro','Trotro or shared car',trotro(km)*.85*n,trotro(km)*1.2*n,[h*1.4,h*2.1],false,km>60?'From the main lorry station. You may need to change along the way.':'You may need to change cars along the way.');
 if(km<=70)add('ride','Bolt, Uber or Yango',ride(km)*.85*Math.ceil(n/4),ride(km)*1.5*Math.ceil(n/4),[h*1.15,h*1.6],false,'Higher in traffic, rain and at night. Up to 4 people a car.');
 if(km>=100){const k=coach(i,j,km);add('coach','Coach (STC, VIP or similar)',k.f[0]*n,k.f[1]*n,[h*1.3,h*1.7],k.seen,k.seen?`Published fares between ${hub(i)} and ${hub(j)}, from standard to executive.`:'No published fare found for this pair. Check that a direct coach runs.')}
 const f=flight(i,j,n);if(f)add('air','Flight',f.f[0]*n+f.get,f.f[1]*n+f.get*1.4,f.h,f.seen,`${f.from} to ${f.to}${f.via?', with a change in Accra':''}. Includes about GH₵${Math.round(f.get*m).toLocaleString('en-GB')} to reach the airports.`);
 return{km,h,o:o.sort((a,b)=>(a.lo+a.hi)-(b.lo+b.hi))}}
function trip(c,{n=1,nights=7,daily=90,visa=c.vc,usd=T.usd,by='air',start=0}={}){
 const inUsd=c.road?c.road[0]/(c.road[1]==='CFA'?T.cfa:T.ngn):0,t=by==='road'?[inUsd*2,inUsd*2*1.35]:c.f;
 const get=start*2*n/usd,parts=[[by==='road'?'Return coach':'Return flight',t[0]*n,t[1]*n],['Stay, food and local transport',daily*nights*n*.85,daily*nights*n*1.15],['Visa',visa*n,visa*n]];
 if(get)parts.push(['Getting to the airport or station and back',get*.85,get*1.2]);
 return{parts,lo:parts.reduce((s,p)=>s+p[1],0),hi:parts.reduce((s,p)=>s+p[2],0)}}
// measured towns within 1.5 km of a road line, in the order the road meets them
function beside(line,D){const at=[0];for(let k=1;k<line.length;k++)at.push(at[k-1]+111.2*Math.hypot(line[k][0]-line[k-1][0],(line[k][1]-line[k-1][1])*.99));const f=D/(at.at(-1)||1),o=[];
 for(let k=0;k<N;k++){const p=R.pts[k];if(p[4]!=='t'||p[5])continue;let m=1.5,a=-1;for(let n=0;n<line.length;n++){const y=line[n][0]-p[1],x=line[n][1]-p[2];if(y>.02||y<-.02||x>.02||x<-.02)continue;const d=111.2*Math.hypot(y,x*.99);if(d<m){m=d;a=at[n]*f}}if(a>D*.03&&a<D*.97)o.push({k,t:p[0],a,b:D-a})}return o.sort((x,y)=>x.a-y.a)}
const KIND=['','Town','Suburb','Village','Small settlement','Landmark'];
function more(m){for(const l of m.rows.split('\n')){const[t,a,b,k,n,alt]=l.split('|');R.pts.push([t,a/1000,b/1000,m.near[n],'m',0,+k,alt||''])}for(const p of R.pts.slice(0,N))if(m.alt[p[0]])p[7]=m.alt[p[0]]}
const took=r=>{R=r;N=r.pts.length};
window.CALC={load:took,more,exact,pair,beside,size:()=>N,quote,along,AIR,road,idx,fares,trip,flight,coach};
if(!box)return;
/* ---------- the page ---------- */
const $=(s,r=box)=>r.querySelector(s),$$=(s,r=box)=>[...r.querySelectorAll(s)],root=document.body.dataset.root||'';
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const money=v=>'GH₵'+Math.round(v<100?v:v<1000?Math.round(v/5)*5:Math.round(v/10)*10).toLocaleString('en-GB');
const span=(a,b)=>money(a)===money(b)?money(a):`${money(a)} to ${money(b)}`;
const hrs=h=>{const m=Math.max(5,Math.round(h*60/5)*5);return m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`};
const hspan=(a,b)=>hrs(a)===hrs(b)?hrs(a):`${hrs(a)} to ${hrs(b)}`;
const kms=k=>k<10?k.toFixed(1):Math.round(k).toLocaleString('en-GB');
const cap=s=>s.replace(/(^|-)(\w)/g,(_,a,b)=>(a?' ':'')+b.toUpperCase());
let loading;const load=()=>loading||=new Promise((ok,no)=>{if(R)return ok();const s=el('script',{src:root+'roads.js?v=1kwtu0z'});s.onload=()=>{took(window.ROADS);ok()};s.onerror=()=>{loading=null;no()};document.head.append(s)});
let moreLoad;const loadMore=()=>moreLoad||=load().then(()=>new Promise((ok,no)=>{const s=el('script',{src:root+'more-places.js?v=6i5ncb'});s.onload=()=>{more(window.MORE);ok()};s.onerror=()=>{moreLoad=null;no()};document.head.append(s)}));
let townList=[];const towns=()=>townList.length===R.pts.length&&townList.full===!!R.pts[N]?townList:(townList=R.pts.map((p,i)=>{const x={v:i,t:p[0],s:p[4]==='p'?'Place to visit':i<N?cap(p[3]):`${KIND[p[6]]} near ${p[3]}`,k:i<N?0:p[6],f:fold(p[0]),a:(p[7]||'').split(';').map(fold).filter(Boolean)};x.h=x.f+' '+fold(x.s);x.b=p[0].includes(',')?fold(p[0].split(',')[0]):x.f;return x}),townList.full=!!R.pts[N],townList);
const lands=T.africa.map((c,i)=>({v:i,t:c.c,s:c.city}));
const alias={'circle':'Circle, Accra','kwame nkrumah circle':'Circle, Accra','accra':'Accra Central','airport':'Accra International Airport','kotoka':'Accra International Airport','takoradi':'Sekondi-Takoradi','sekondi':'Sekondi-Takoradi','ivory coast':"Côte d'Ivoire",'drc':'Congo, Democratic Republic','swaziland':'Eswatini','asankrangwa':'Asankragua','asofua':'Asuofia','asuofua':'Asuofia','tech junction':'Kwame Nkrumah University of Science & Technology'};
function search(list,q){const f=fold(q);if(!f)return list.slice(0,8);const al=Object.keys(alias).filter(k=>k.startsWith(f)).map(k=>fold(alias[k]));
 const W=f.split(' '),hit=list.map(x=>{const n=x.f??fold(x.t),h=x.h??n+' '+fold(x.s),a=x.a||[];const s=al.includes(n)||!x.f&&al.includes(fold(x.s))?-1:n===f?-2:n.split(' ')[0]===f&&x.t.includes(',')?-1.9:a.includes(f)?-.8:n.startsWith(f)?0:(' '+n).includes(' '+f)?1:a.some(y=>y.startsWith(f))?1.2:W.every(w=>h.includes(w))?2:9;return[s+(x.k||0)*.12+n.length/100,x]}).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,12).map(x=>x[1]);
 if(hit.length>5||f.length<4)return hit;const o=alike(list,f).filter(x=>!hit.includes(x));if(!hit.length)o.alike=true;return hit.length?[...hit,...o.slice(0,6-hit.length)]:o}
// nothing matched: offer names with a similar spelling
function alike(list,f){const max=f.length<6?1:2,gap=(a,b)=>{if(Math.abs(a.length-b.length)>max)return 9;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];let m=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(q[j]<m)m=q[j]}if(m>max)return 9;p=q}return p[b.length]};
 const o=list.map(x=>[Math.min(...(x.f?[x.b,...x.a]:[fold(x.t),fold(x.t.split(',')[0])]).map(n=>gap(f,n)))+(x.k||0)*.12,x]).filter(x=>x[0]<max+1).sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1]);return o}
function picker(id,get,onpick){const i=$('#'+id),w=i.parentNode,b=el('div',{className:'opts',id:id+'-o',hidden:true});b.setAttribute('role','listbox');w.append(b);
 Object.entries({role:'combobox','aria-autocomplete':'list','aria-controls':b.id,'aria-expanded':'false'}).forEach(a=>i.setAttribute(...a));
 let cur=null,on=-1,hits=[];const shut=()=>{b.hidden=true;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant')};
 const set=(x,quiet)=>{cur=x;i.value=x?x.t:'';i.setCustomValidity('');shut();if(!quiet)onpick()};
 const mark=()=>{[...b.querySelectorAll('[role=option]')].forEach((d,n)=>{d.classList.toggle('on',n===on);d.setAttribute('aria-selected',n===on)});if(on>=0){i.setAttribute('aria-activedescendant',`${id}-${on}`);b.querySelector('.on').scrollIntoView({block:'nearest'})}};
 const show=q=>{hits=search(get(),q);const part=q&&get===towns&&!R.pts[N];if(part&&hits.alike)hits=[];on=q&&hits.length?0:-1;b.replaceChildren(...(hits.alike&&hits.length?[el('p',{textContent:'No exact match. Did you mean:'})]:[]),...(hits.length?hits.map((x,n)=>{const d=el('div',{id:`${id}-${n}`},x.t,el('span',{textContent:x.s}));d.setAttribute('role','option');d.onmousedown=e=>{e.preventDefault();set(x)};return d}):[el('div',{textContent:part&&!gone?'Loading more places…':part?'The full list could not load. Check your connection.':'Not in our list. Try another name nearby.'})]));b.hidden=false;i.setAttribute('aria-expanded','true');mark()};
 let wait=false,gone=false;const grow=()=>{if(get!==towns||R.pts[N]||wait)return;wait=true;const end=ok=>{wait=false;gone=!ok;if(!b.hidden&&i.value!==cur?.t)show(i.value)};loadMore().then(()=>end(true),()=>end(false))};
 i.onfocus=()=>{i.select();load().then(()=>{if(document.activeElement===i)show('');grow()}).catch(fail)};i.oninput=()=>load().then(()=>{show(i.value);grow()}).catch(fail);
 i.onkeydown=e=>{if(e.key==='Escape')shut();if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(b.hidden)return show('');if(hits.length){on=(on+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;mark()}}if(e.key==='Enter'){e.preventDefault();if(!b.hidden&&on>=0&&hits[on])set(hits[on]);else settle()}};
 const settle=()=>{shut();if(!i.value.trim()){i.value=cur?cur.t:'';return}if(cur&&i.value===cur.t)return;const go=()=>{const h=search(get(),i.value);if(h.length&&!h.alike)set(h[0]);else{cur=null;onpick()}};if(get===towns&&!R?.pts[N]){const v=i.value;loadMore().catch(()=>{}).then(()=>{if(i.value===v)go()})}else go()};i.onblur=settle;
 return{get v(){return cur?cur.v:null},set,get text(){return i.value},get item(){return cur}}}
const fail=()=>$$('.out').forEach(o=>o.replaceChildren(el('p',{className:'opt',textContent:'The road distances did not load. Check your connection and reload the page.'})));
const num=(id,lo,hi,d)=>{const e=$('#'+id),v=parseFloat(e.value);return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
const big=(head,b,p)=>el('div',{className:'big'},el('p',{textContent:head,style:'margin:0 0 6px'}),el('b',{textContent:b}),el('p',{textContent:p}));
const opt=(name,price,lines,tags=[],best)=>el('div',{className:'opt'+(best?' best':'')},el('h3',{},name,el('strong',{textContent:price})),...lines.map(t=>el('p',{textContent:t})),tags.length?el('p',{},...tags.flatMap(t=>[el('em',{textContent:t}),' '])):'');
const act=(t,onclick,c='btn line')=>el('button',{className:c,type:'button',textContent:t,onclick});
const svg=(a,b,way=[])=>{const p=R.pts[a],q=R.pts[b],X=n=>(n+3.35)*Math.cos(7.9*Math.PI/180)*100,Y=n=>(11.3-n)*100,x1=X(p[2]),y1=Y(p[1]),x2=X(q[2]),y2=Y(q[1]);const d=el('div');const span=Math.max(Math.abs(x1-x2),Math.abs(y1-y2)),z=span<60?Math.max(110,span*3.4):0,vb=z?`${(x1+x2)/2-z/2} ${(y1+y2)/2-z/2} ${z} ${z}`:'0 0 452 660',k=z?z/452:1;
 d.innerHTML=`<svg viewBox="${vb}" role="img" aria-label="Map showing the two ends of the trip"><path class="land" d="${T.land}" style="stroke-width:${2*k}"/><path class="wat" d="${T.lake}"/><path class="trk" style="stroke-width:${6*k};stroke-dasharray:${1*k} ${12*k}" d="M${x1} ${y1}${way.map(w=>`L${X(R.pts[w.k][2]).toFixed(1)} ${Y(R.pts[w.k][1]).toFixed(1)}`).join('')}L${x2} ${y2}"/><circle class="dot" style="stroke-width:${4*k}" cx="${x1}" cy="${y1}" r="${11*k}"/><circle class="dot" style="stroke-width:${4*k}" cx="${x2}" cy="${y2}" r="${11*k}"/></svg>`;return d.firstChild};
const missing=(o,...ps)=>{const p=ps.find(x=>x.v===null);if(!p)return false;o.replaceChildren(el('p',{className:'opt',textContent:p.text.trim()?`We do not have “${p.text.trim()}” in our list. ${[aT,fA,fB].includes(p)?'This covers Ghana and the other African countries. Try the country name.':'Try the nearest town.'}`:'Choose both ends of the trip.'}));return true};
const picks=(km,way)=>{const gap=km/9,pick=[];for(const x of way)if(x.a>=(pick.length?pick.at(-1).a:0)+gap&&x.a<=km-gap*.6)pick.push(x);return pick};
const stops=(from,to,km,way)=>{const pick=picks(km,way);if(!pick.length)return'';
 return el('div',{className:'opt'},el('h3',{textContent:'The way there'}),el('ol',{className:'way'},...[[from,0],...pick.map(x=>[x.t,x.a]),[to,km]].map(([t,k])=>el('li',{},el('b',{textContent:t}),el('span',{textContent:k?`${kms(k)} km`:'Start'})))))};
/* live map: Leaflet is served from this site, map pictures come from OpenStreetMap and the road line from OSRM. If either is unreachable the simple drawing or a dashed line takes over. */
let leaf;const leaflet=()=>leaf||=new Promise((ok,no)=>{const c=el('link',{rel:'stylesheet',href:root+'leaflet/leaflet.css'}),s=el('script',{src:root+'leaflet/leaflet.js'});let n=0;const f=()=>++n===2&&ok(window.L);c.onload=s.onload=f;c.onerror=s.onerror=()=>{leaf=null;no()};document.head.append(c,s)});
const unpack=t=>{const o=[];let i=0,a=0,b=0;const next=()=>{let c,k=0,v=0;do{c=t.charCodeAt(i++)-63;v|=(c&31)<<k;k+=5}while(c>=32);return v&1?~(v>>1):v>>1};while(i<t.length){a+=next();b+=next();o.push([a/1e5,b/1e5])}return o};
const roadLine={};const getLine=(p,q)=>{const k=[p[2],p[1]]+';'+[q[2],q[1]];return roadLine[k]||=fetch(`https://router.project-osrm.org/route/v1/driving/${k}?overview=full&geometries=polyline`,{signal:AbortSignal.timeout(12000)}).then(x=>x.json()).then(x=>{if(x.code!=='Ok')throw 0;const l=unpack(x.routes[0].geometry);l.km=x.routes[0].distance/1000;l.h=x.routes[0].duration/3600;l.off=x.waypoints.map(w=>w.distance/1000);return l}).catch(e=>{delete roadLine[k];throw e})};
// ask for the measured road when either place has only an estimate, then run the sums again
const tried={};function measure(a,b,again){const k=pair(a,b);if(!road(a,b).est||tried[k])return tried[k]==='busy';tried[k]='busy';
 getLine(R.pts[a],R.pts[b]).then(l=>{[a,b].forEach((i,n)=>{if(i>=N&&l.off[n]>=1)R.pts[i][5]=Math.round(l.off[n]*10)/10});const w=beside(l,l.km);if(l.km<.05)throw 0;exact[k]={km:l.km,h:l.h,way:i=>i===a?w:[...w].reverse().map(x=>({...x,a:x.b,b:x.a}))};tried[k]='done'},()=>{throw 0}).catch(()=>{tried[k]='failed';setTimeout(()=>delete tried[k],60000)}).then(again);return true}
const estNote=(a,b)=>road(a,b).est?[el('p',{className:'check',textContent:tried[pair(a,b)]==='busy'?'This is a first estimate. Measuring the exact road…':'This is our estimate. The exact road could not be measured just now.'})]:[];
const live={box:null,map:null,layer:null,turn:0,all:null};
const fit=()=>live.map&&live.all&&live.map.fitBounds(live.all,{paddingTopLeft:[46,62],paddingBottomRight:[46,72],maxZoom:15,animate:false});
function liveMap(a,b,way,km){const t=++live.turn,p=R.pts[a],q=R.pts[b];
 if(!live.box){live.box=el('div',{className:'live'});live.view=el('div',{className:'livemap'});live.note=el('p',{className:'hint'});live.box.append(live.view,el('div',{className:'livebar'},live.note,el('button',{type:'button',className:'swap',textContent:'Show whole trip',onclick:fit})));live.box.setAttribute('aria-live','off')}
 live.view.setAttribute('role','region');live.view.setAttribute('aria-label',`Map from ${p[0]} to ${q[0]}`);live.note.textContent='Loading the map…';
 const plain=()=>{if(t!==live.turn)return;live.map?.remove();live.map=null;live.view.replaceChildren(svg(a,b,way));live.note.textContent='The live map could not load, so this is a simple drawing. Check your connection.'};
 leaflet().then(L=>{if(t!==live.turn)return;
  if(!live.map){live.view.replaceChildren();const m=live.map=L.map(live.view,{scrollWheelZoom:false});m.attributionControl.setPrefix(false);
   let good=0,bad=0;L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, route by OSRM'}).on('tileload',()=>good++).on('tileerror',()=>{if(++bad>=4&&!good)live.fail?.()}).addTo(m);
   L.control.scale({imperial:false}).addTo(m);m.on('click focus',()=>m.scrollWheelZoom.enable());m.on('blur mouseout',()=>m.scrollWheelZoom.disable());live.layer=L.layerGroup().addTo(m);
   new ResizeObserver(()=>{if(live.map===m&&live.view.offsetWidth){m.invalidateSize();if(live.fresh)fit()}}).observe(live.view);m.on('dragstart zoomstart',e=>{if(e.type==='dragstart')live.fresh=false})}
  live.fail=plain;live.fresh=true;const G=live.layer;G.clearLayers();const A=[p[1],p[2]],B=[q[1],q[2]],mid=picks(km,way);
  const pin=(at,k,name,side)=>L.marker(at,{icon:L.divIcon({className:'pin '+k,iconSize:[22,22]}),title:name,alt:name,keyboard:false,zIndexOffset:500}).bindTooltip(el('span',{},el('b',{textContent:k==='from'?'From ':'To '}),name),{permanent:true,direction:side,offset:[0,side==='top'?-12:12],className:'pintip'}).addTo(G);
  const north=A[0]>=B[0];pin(A,'from',p[0],north?'top':'bottom');pin(B,'to',q[0],north?'bottom':'top');
  for(const w of mid){const x=R.pts[w.k];L.circleMarker([x[1],x[2]],{radius:6,color:'#fff',weight:2,fillColor:'#0a5d49',fillOpacity:1}).bindTooltip(`${x[0]}, ${kms(w.a)} km`).addTo(G)}
  const guess=L.polyline([A,...mid.map(w=>R.pts[w.k].slice(1,3)),B],{color:'#c93a1c',weight:4,dashArray:'2 10'}).addTo(G);live.all=L.latLngBounds([A,B]);live.map.invalidateSize();fit();live.note.textContent='Finding the road…';
  getLine(p,q).then(line=>{if(t!==live.turn||!live.map)return;guess.remove();L.polyline(line,{color:'#fff',weight:9,opacity:.9}).addTo(G).bringToBack();const l=L.polyline(line,{color:'#c93a1c',weight:5}).addTo(G);
   for(const[e,f]of[[A,line[0]],[line.at(-1),B]])L.polyline([e,f],{color:'#c93a1c',weight:4,dashArray:'2 9'}).addTo(G);G.eachLayer(x=>x.options.radius&&x.bringToFront());live.all=l.getBounds().extend(A).extend(B);if(live.fresh)fit();live.note.textContent='Drag to move. Use + and − to zoom.'},
   ()=>{if(t===live.turn&&live.map)live.note.textContent='The exact road could not load, so the dashed line only joins the places. Drag to move, + and − to zoom.'})
 }).catch(plain);return live.box}
/* distance */
const dA=picker('d-from',towns,distance),dB=picker('d-to',towns,distance);
function distance(){const o=$('#d-out');if(missing(o,dA,dB))return;const a=dA.v,b=dB.v,{km,h}=road(a,b),p=R.pts[a],q=R.pts[b];
 if(a===b)return o.replaceChildren(el('p',{className:'opt',textContent:'Both ends are the same place. Choose a different one.'}));
 measure(a,b,()=>{if(dA.v===a&&dB.v===b)distance()});const way=along(a,b),off=[p,q].filter(x=>x[5]).map(x=>`${x[0]} is about ${x[5]} km beyond the nearest mapped road, so add that part.`);
 o.replaceChildren(big(`${p[0]} to ${q[0]}`,`${road(a,b).est?'About ':''}${kms(km)} km`,`About ${hspan(h*1.15,h*1.6)} by car, depending on traffic and the road.`),...estNote(a,b),liveMap(a,b,way,km),
  ...off.map(t=>el('p',{className:'opt',textContent:t})),stops(p[0],q[0],km,way),el('p',{className:'hint',textContent:`By road. That is ${kms(km*2)} km there and back.`}),
  el('div',{className:'acts'},act('What will it cost?',()=>{gA.set(dA.item,1);gB.set(dB.item,1);tab('fare',true);cost()},'btn')));keep('distance',{from:p[0],to:q[0]})}
/* fares in Ghana */
const gA=picker('g-from',towns,cost),gB=picker('g-to',towns,cost);
function cost(){const o=$('#g-out');if(missing(o,gA,gB))return;const a=gA.v,b=gB.v;if(a===b)return o.replaceChildren(el('p',{className:'opt',textContent:'Both ends are the same place. Choose a different one.'}));
 measure(a,b,()=>{if(gA.v===a&&gB.v===b)cost()});const n=Math.round(num('g-n',1,50,1)),back=$('#g-back').value==='2',r=fares(a,b,{n,back,use:num('g-use',3,40,10),fuel:num('g-fuel',1,200,T.petrol)}),x=r.o[0],fast=[...r.o].sort((p,q)=>p.t[0]+p.t[1]-q.t[0]-q.t[1])[0];
 o.replaceChildren(big(`${R.pts[a][0]} to ${R.pts[b][0]}, ${n} ${n===1?'person':'people'}, ${back?'return':'one way'}`,`From ${money(x.lo)}`,`${kms(r.km)} km by road. Cheapest: ${x.name.toLowerCase().replace(/bolt|uber|yango/g,w=>w[0].toUpperCase()+w.slice(1))}.`),...estNote(a,b),
  ...r.o.map((v,i)=>opt(v.name,span(v.lo,v.hi),[`${hspan(v.t[0],v.t[1])}${back?' each way':''}. ${v.note}`],[...(i?[]:['Cheapest']),...(v===fast?['Fastest']:[]),v.id==='car'?'Worked out from fuel price':v.seen?'From published fares':'Our estimate'],!i)),
  ...(r.km>=150&&!r.o.some(v=>v.id==='air')?[el('p',{className:'hint',textContent:'No sensible flight for this trip. Domestic flights serve Accra, Kumasi, Tamale, Takoradi and Sunyani.'})]:[]),
  el('div',{className:'acts'},act('Show the route',()=>{dA.set(gA.item,1);dB.set(gB.item,1);tab('distance',true);distance()}),...(r.o.some(v=>v.id==='air')?[act('Compare flights',()=>{const f=flight(a,b,1);fA.set(air(f.from),1);fB.set(air(f.to),1);$('#f-back').value=back?'2':'1';$('#f-n').value=n;tab('flights',true);flights()},'btn')]:[])));keep('fare',{from:R.pts[a][0],to:R.pts[b][0]})}
/* africa */
const aT=picker('a-to',()=>lands,()=>{if(aT.v!==null){const c=T.africa[aT.v];$('#a-visa').value=c.vc;$('#a-by').value='air';$('#a-byl').hidden=!c.road}africa()}),aF=picker('a-from',towns,africa);
const vis={free:c=>`No visa needed for Ghanaian passports${c.days?` for up to ${c.days} days`:''}.`,arrival:()=>'Visa on arrival for Ghanaian passports.',either:()=>'Ghanaian passports can use an eVisa or get a visa on arrival.',visa:()=>'Ghanaian passports need a visa before travel. Apply at the embassy.',evisa:()=>'Ghanaian passports need an eVisa. Apply online before you book.',eta:()=>'Ghanaian passports need an electronic travel authorisation before travel.'};
function africa(){const o=$('#a-out');if(missing(o,aT,aF))return;const c=T.africa[aT.v],n=Math.round(num('a-n',1,50,1)),nights=Math.round(num('a-nights',0,365,7)),usd=num('a-usd',1,1000,T.usd),by=c.road?$('#a-by').value:'air';
 const s=aF.v;measure(s,idx('Accra International Airport'),()=>{if(aF.v===s)africa()});const km=road(s,idx('Accra International Airport')).km,start=km<60?ride(km)/n*Math.ceil(n/4):coach(s,idx('Accra Central'),km).f[0];
 const r=trip(c,{n,nights,daily:num('a-day',0,5000,90),visa:num('a-visa',0,2000,c.vc),usd,by,start});const d=v=>'$'+(Math.round(v/5)*5).toLocaleString('en-GB'),two=(a,b)=>d(a)===d(b)?d(a):`${d(a)} to ${d(b)}`;
 const t=r.parts[0];
 o.replaceChildren(big(`Ghana to ${c.city}, ${c.c}. ${n} ${n===1?'person':'people'}, ${nights} night${nights===1?'':'s'}`,span(r.lo*usd,r.hi*usd),`About ${two(r.lo,r.hi)} in US dollars, for the whole trip.`),
  opt(t[0],span(t[1]*usd,t[2]*usd),[by==='road'?`About ${two(t[1],t[2])}. Based on a published one-way fare of ${c.road[0].toLocaleString('en-GB')} ${c.road[1]==='CFA'?'CFA francs':'naira'}. Border costs are extra.`:`About ${two(t[1],t[2])}. ${c.city} is ${c.km.toLocaleString('en-GB')} km from Accra by air.`],[by==='road'||c.seen?'From published fares':'Our estimate from distance']),
  ...r.parts.slice(1).map(p=>opt(p[0],p[2]?span(p[1]*usd,p[2]*usd):'Nothing',[p[0]==='Visa'?vis[c.v](c)+(c.v==='free'?'':' The fee shown is a placeholder: enter the real one.')+' Confirm with the embassy.':p[0][0]==='S'?`About ${two(p[1],p[2])}. Change the daily budget to match your style.`:`From ${R.pts[s][0]} to Accra, there and back.`])),
  ...(c.warn?[el('p',{className:'check',textContent:`Parts of ${c.c} are affected by conflict. Read current travel advice before you book.`})]:[]),
  el('p',{className:'hint',textContent:'You also need a passport with at least six months left, and a yellow fever card.'}),
  el('div',{className:'acts'},act('Compare flights by month and airline',()=>{fA.set(air('Accra'),1);fB.set(lairs().find(x=>AIR[x.v].k===c),1);$('#f-back').value='2';$('#f-n').value=n;setOut(null,nights);tab('flights',true);flights()},'btn')));keep('africa',{to:c.c,from:R.pts[s][0]})}
/* flights */
const lairs=()=>AIR.map((a,v)=>({v,t:a.t,s:a.s})),air=t=>lairs().find(x=>x.t===t),fA=picker('f-from',lairs,flights),fB=picker('f-to',lairs,flights);
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'],DAY=864e5;
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,day=v=>{const[y,m,d]=(v||'').split('-').map(Number);return d?new Date(y,m-1,d,12):null},now=()=>{const d=new Date();d.setHours(12,0,0,0);return d};
function setOut(d,stay){const o=d||day($('#f-out').value)||new Date(+now()+30*DAY),s=stay??Math.max(1,Math.round((day($('#f-ret').value)-day($('#f-out').value))/DAY)||7);$('#f-out').value=iso(o);$('#f-ret').value=iso(new Date(+o+s*DAY));$('#f-out').min=iso(now());$('#f-ret').min=$('#f-out').value}
function flights(){const o=$('#f-out-box'),back=$('#f-back').value==='2';$('#f-retl').hidden=!back;if(missing(o,fA,fB))return;
 const a=AIR[fA.v],b=AIR[fB.v],out=day($('#f-out').value),ret=day($('#f-ret').value),bad=!out||out<now()&&iso(out)!==iso(now())?'Choose a leaving date from today onwards.':back&&(!ret||ret<out)?'The return date is before the leaving date.':'';
 const n=Math.round(num('f-n',1,50,1)),q=quote(a,b,{out:out?.getMonth()||0,ret:(ret||out)?.getMonth()||0,back,n});if(bad||q.err)return o.replaceChildren(el('p',{className:'opt',textContent:bad||q.err}));
 const u=T.usd,one=q.legs.length===1,x=q.legs[0],mo=out.getMonth(),low=q.months&&q.months.indexOf(Math.min(...q.months)),days=Math.round((out-now())/DAY);
 const usd=(p,c)=>{const d=v=>'$'+(Math.round(v/5)*5).toLocaleString('en-GB');return d(p)===d(c)?d(p):`${d(p)} to ${d(c)}`};
 const bars=q.months&&el('div',{className:'opt'},el('h3',{textContent:`Typical ${back?'return':'one-way'} price by month, each`}),el('div',{className:'bars12'},...q.months.map((v,i)=>{const e=el('button',{type:'button',className:(i===mo?'on ':'')+(i===low?'low':''),title:`${MON[i]}: ${money(v*u)}`,onclick:()=>{const y=now().getFullYear(),d=new Date(y,i,15,12);setOut(d<now()?new Date(y+1,i,15,12):d);flights();$$('.bars12 button')[i]?.focus()}},el('i',{style:`height:calc((100% - 26px)*${(v/Math.max(...q.months)).toFixed(3)})`}),el('span',{textContent:MON[i].slice(0,3)}));e.setAttribute('aria-label',`${MON[i]}, ${money(v*u)}${i===low?', cheapest':''}`);e.setAttribute('aria-pressed',i===mo);return e})),el('p',{textContent:`Cheapest: ${MON[low]}, about ${money(q.months[low]*u)}. Dearest: ${MON[q.months.indexOf(Math.max(...q.months))]}, about ${money(Math.max(...q.months)*u)}. Choose a month to see it.`}));
 const lines=q.legs.flatMap(l=>{const A=[...(l.f.a||[])].sort((p,c)=>(p.p??1e9)-(c.p??1e9)||(c.w||0)-(p.w||0)),best=A[0]?.p,name=`Accra and ${l.p.t}`;
  return[el('h3',{className:'legh',textContent:one?'Compare airlines':`Airlines between ${name}`}),...(A.length?A.map(v=>opt(v.n,v.p?`${money(v.p*u)} return`:'No recent fare',[v.w?`Flies direct about ${v.w} time${v.w===1?'':'s'} a week${l.f.t?`, ${hrs(l.f.t/60)} in the air`:''}.`:'We have no confirmed direct service for this airline, so check for a change of plane.'],[...(v.p&&v.p===best?['Lowest found']:[]),...(v.w?['Direct']:[])],v.p&&v.p===best)):[el('p',{className:'opt',textContent:l.f.v?`No airline fares were listed. The quickest trips change in ${l.f.v[0]} and take about ${hrs(l.f.v[1]/60)}.`:`No airline fares were listed for ${l.p.t}. Expect at least one change of plane.`})])]});
 const tips=[];if(one&&x.f.b)tips.push(`Fares here are usually lowest about ${x.f.b} weeks ahead.`);q.legs.forEach(l=>{if(l.f.v&&l.f.a?.length)tips.push(`Quickest one-stop trips to ${l.p.t} change in ${l.f.v[0]}, about ${hrs(l.f.v[1]/60)} in all.`)});if(days<14)tips.push(one&&x.f.l?`You leave within two weeks. Late fares run about ${x.f.l}% higher than usual, so expect the top of the range.`:'You leave within two weeks, so expect the top of the range or more.');if(mo===11&&out.getDate()>=15&&q.legs.some(l=>l.p.gh))tips.push('Domestic seats in Christmas week have sold for about GH₵1,690 to GH₵2,590 one way.');
 const alt=[];if(one&&x.p.gh){const i=idx(x.p.t==='Takoradi'?'Sekondi-Takoradi':x.p.t),j=idx('Accra Central'),k=coach(i,j,road(i,j).km),m=n*(back?2:1);alt.push(opt('By coach instead',span(k.f[0]*m,k.f[1]*m),[`${kms(road(i,j).km)} km by road, about ${hrs(road(i,j).h*1.3)} to ${hrs(road(i,j).h*1.7)} each way.`]))}
 else if(one&&x.p.k.road){const c=x.p.k,v=c.road[0]/(c.road[1]==='CFA'?T.cfa:T.ngn)*u*n*(back?2:1);alt.push(opt('By coach instead',span(v,v*1.35),['From a published fare. Border costs are extra.']))}
 o.replaceChildren(big(`${a.t} to ${b.t}, ${n} ${n===1?'person':'people'}, ${back?'return':'one way'}, ${MON[mo]}${back&&ret.getMonth()!==mo?' to '+MON[ret.getMonth()]:''}`,span(q.lo*u,q.hi*u),`About ${usd(q.lo,q.hi)} in US dollars${n>1?', for everyone':''}.${q.via?' Change planes in Accra.':''}`),
  el('p',{},...[q.seen?'From published fares':'Our estimate from distance',...(q.legs.some(l=>l.guess)?['One-way price estimated']:[])].flatMap(t=>[el('em',{className:'tagx',textContent:t}),' '])),
  bars||'',tips.length?el('div',{className:'check'},...tips.map(t=>el('p',{textContent:t}))):'',...lines,...alt,el('p',{className:'hint',textContent:`Typical prices collected ${T.checked}, not live seats. The airline fares are the lowest found that week for any date.`}));
 keep('flights',{from:a.t,to:b.t,out:$('#f-out').value,...(back?{ret:$('#f-ret').value}:{})})}
/* tabs, links in, start */
const tabs=$$('.tabs button'),onPage=!!document.querySelector('[data-tools-page]');let ready=false;
const keep=(t,o)=>{if(ready&&onPage)history.replaceState(null,'','?'+new URLSearchParams({t,...o}))};
function tab(t,focus){tabs.forEach(b=>{const on=b.dataset.t===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('#p-'+b.dataset.t).hidden=!on;if(on&&focus)b.focus()})}
tabs.forEach((b,i)=>{b.onclick=()=>{tab(b.dataset.t);load().then(run[b.dataset.t]).catch(fail)};b.onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){const x=tabs[(i+s+tabs.length)%tabs.length];x.focus();x.click()}}});
const run={distance,fare:cost,flights,africa};
$$('.swap').forEach(b=>b.onclick=()=>{const[x,y,go]={d:[dA,dB,distance],g:[gA,gB,cost],f:[fA,fB,flights]}[b.dataset.s];const p=x.item,q=y.item;x.set(q,1);y.set(p,1);go()});
$$('#p-fare .n').forEach(e=>e.oninput=cost);$$('#p-africa .n').forEach(e=>e.oninput=africa);$$('#p-flights .n').forEach(e=>e.oninput=flights);$('#f-out').oninput=()=>{const o=day($('#f-out').value),b=day($('#f-ret').value);if(o){$('#f-ret').min=$('#f-out').value;if(!b||b<o)$('#f-ret').value=iso(new Date(+o+7*DAY))}flights()};
$$('form').forEach(f=>f.onsubmit=e=>e.preventDefault());
$('#a-style').onchange=e=>{if(e.target.value)$('#a-day').value=e.target.value;africa()};$('#a-day').addEventListener('input',()=>{$('#a-style').value=[...$('#a-style').options].some(o=>o.value===$('#a-day').value)?$('#a-day').value:''});
function start(){load().then(()=>{const q=new URLSearchParams(onPage?location.search:''),has=n=>!n||towns().some(x=>x.f===fold(n))||alias[fold(n)];if(!R.pts[N]&&q.get('t')!=='flights'&&!(has(q.get('from'))&&(q.get('t')==='africa'||has(q.get('to')))))return loadMore().catch(()=>{})}).then(()=>{const q=new URLSearchParams(onPage?location.search:''),t=run[q.get('t')]?q.get('t'):'distance',L=towns(),g=(n,d)=>n&&(L.find(x=>fold(x.t)===fold(n))||L.find(x=>x.t===alias[fold(n)]))||L.find(x=>x.t===d);
 const f=q.get('from'),to=q.get('to');dA.set(g(t==='distance'&&f,'Circle, Accra'),1);dB.set(g(t==='distance'&&to,'Prampram'),1);gA.set(g(t==='fare'&&f,'Kumasi'),1);gB.set(g(t==='fare'&&to,'Accra Central'),1);aF.set(g(t==='africa'&&f,'Accra Central'),1);
 aT.set(t==='africa'&&to&&lands.find(x=>fold(x.t)===fold(to)||x.t===alias[fold(to)])||lands.find(x=>x.t==='Kenya'));
 const fl=t==='flights',h=n=>n&&(lairs().find(x=>fold(x.t)===fold(n))||lairs().find(x=>fold(x.s)===fold(n)&&x.s!=='Ghana'));fA.set(fl&&h(f)||air('Accra'),1);fB.set(fl&&h(to)||air('Kumasi'),1);setOut(null,7);if(fl&&day(q.get('out'))>=now()){$('#f-out').value=q.get('out');if(day(q.get('ret')))$('#f-ret').value=q.get('ret');else $('#f-back').value='1'}
 tab(t);run[t]();ready=true}).catch(fail)}
if(onPage||!('IntersectionObserver'in window))start();else{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();start()}},{rootMargin:'500px'});o.observe(box)}
})();
