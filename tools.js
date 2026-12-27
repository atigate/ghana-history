(() => {
const T=window.TRAVEL,box=document.querySelector('.tools');
const A=Array.from({length:92},(_,i)=>String.fromCharCode(35+i)).filter(c=>c!=='\\'&&c!=='<').join('');
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
let R=null;
/* ---------- the sums (no page access, so they can be tested alone) ---------- */
const at=(i,j)=>{if(i<j)[i,j]=[j,i];return i*(i-1)/2+j};
const road=(i,j)=>{if(i===j)return{km:0,h:0};const p=at(i,j),v=A.indexOf(R.d[p*2])*90+A.indexOf(R.d[p*2+1]),km=v<4000?v/10:400+(v-4000)/4;return{km,h:km/A.indexOf(R.v[p])}};
const idx=n=>R.pts.findIndex(p=>p[0]===n);
// towns on the edge of Accra and Kumasi use those cities' coach stations
const hub=i=>{for(const[c,n,d]of[['Accra','Accra Central',35],['Kumasi','Kumasi',15]])if(road(i,idx(n)).km<d)return c;return R.pts[i][0]};
const trotro=km=>Math.max(3,2.5+.42*km),ride=km=>Math.max(9,4+3.9*km);
const coach=(i,j,km)=>{const a=hub(i),b=hub(j),f=T.coach[a]?.[b]||T.coach[b]?.[a];return f?{f,seen:true}:{f:[Math.round(45+.34*km),Math.round(55+.46*km)],seen:false}};
// airports sit outside town, so allow at least a 6 km ride
const access=(km,n)=>km<=60?ride(Math.max(6,km))*Math.ceil(n/4):trotro(km)*n;
const ports=()=>[['Accra International Airport','Accra'],...Object.keys(T.air).map(n=>[n,n])].map(([n,k])=>({i:idx(n),k}));
function flight(i,j,n){const P=ports(),near=x=>P.map(p=>({...p,km:road(x,p.i).km})).sort((a,b)=>a.km-b.km)[0],a=near(i),b=near(j),direct=road(i,j).km;
 if(a.i===b.i||direct<150||a.km+b.km>direct*.5)return null;
 const legs=[a,b].filter(p=>p.k!=='Accra').map(p=>T.air[p.k]),get=access(a.km,n)+access(b.km,n);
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
window.CALC={load:r=>R=r,road,idx,fares,trip,flight,coach};
if(!box)return;
/* ---------- the page ---------- */
const $=(s,r=box)=>r.querySelector(s),$$=(s,r=box)=>[...r.querySelectorAll(s)],root=document.body.dataset.root||'';
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const money=v=>'GH₵'+Math.round(v<100?v:v<1000?Math.round(v/5)*5:Math.round(v/10)*10).toLocaleString('en-GB');
const span=(a,b)=>money(a)===money(b)?money(a):`${money(a)} to ${money(b)}`;
const hrs=h=>{const m=Math.max(5,Math.round(h*60/5)*5);return m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`};
const kms=k=>k<10?k.toFixed(1):Math.round(k).toLocaleString('en-GB');
const cap=s=>s.replace(/(^|-)(\w)/g,(_,a,b)=>(a?' ':'')+b.toUpperCase());
let loading;const load=()=>loading||=new Promise((ok,no)=>{if(R)return ok();const s=el('script',{src:root+'roads.js?v=1kwtu0z'});s.onload=()=>{R=window.ROADS;ok()};s.onerror=()=>{loading=null;no()};document.head.append(s)});
const towns=()=>R.pts.map((p,i)=>({v:i,t:p[0],s:p[4]==='p'?'Place to visit':cap(p[3])}));
const lands=T.africa.map((c,i)=>({v:i,t:c.c,s:c.city}));
const alias={'circle':'Circle, Accra','kwame nkrumah circle':'Circle, Accra','accra':'Accra Central','airport':'Accra International Airport','kotoka':'Accra International Airport','takoradi':'Sekondi-Takoradi','sekondi':'Sekondi-Takoradi','ivory coast':"Côte d'Ivoire",'drc':'Congo, Democratic Republic','swaziland':'Eswatini','asankrangwa':'Asankragua'};
function search(list,q){const f=fold(q);if(!f)return list.slice(0,8);const al=Object.keys(alias).filter(k=>k.startsWith(f)).map(k=>fold(alias[k]));
 return list.map(x=>{const n=fold(x.t),h=n+' '+fold(x.s);const s=al.includes(n)?-1:n===f?-2:n.startsWith(f)?0:(' '+n).includes(' '+f)?1:f.split(' ').every(w=>h.includes(w))?2:9;return[s+n.length/100,x]}).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1])}
function picker(id,get,onpick){const i=$('#'+id),w=i.parentNode,b=el('div',{className:'opts',id:id+'-o',hidden:true});b.setAttribute('role','listbox');w.append(b);
 Object.entries({role:'combobox','aria-autocomplete':'list','aria-controls':b.id,'aria-expanded':'false'}).forEach(a=>i.setAttribute(...a));
 let cur=null,on=-1,hits=[];const shut=()=>{b.hidden=true;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant')};
 const set=(x,quiet)=>{cur=x;i.value=x?x.t:'';i.setCustomValidity('');shut();if(!quiet)onpick()};
 const mark=()=>{[...b.children].forEach((d,n)=>{d.classList.toggle('on',n===on);d.setAttribute('aria-selected',n===on)});if(on>=0){i.setAttribute('aria-activedescendant',`${id}-${on}`);b.children[on].scrollIntoView({block:'nearest'})}};
 const show=q=>{hits=search(get(),q);on=q&&hits.length?0:-1;b.replaceChildren(...(hits.length?hits.map((x,n)=>{const d=el('div',{id:`${id}-${n}`},x.t,el('span',{textContent:x.s}));d.setAttribute('role','option');d.onmousedown=e=>{e.preventDefault();set(x)};return d}):[el('div',{textContent:'Not in our list. Try the nearest town.'})]));b.hidden=false;i.setAttribute('aria-expanded','true');mark()};
 i.onfocus=()=>{i.select();load().then(()=>{if(document.activeElement===i)show('')}).catch(fail)};i.oninput=()=>load().then(()=>show(i.value)).catch(fail);
 i.onkeydown=e=>{if(e.key==='Escape')shut();if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(b.hidden)return show('');if(hits.length){on=(on+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;mark()}}if(e.key==='Enter'){e.preventDefault();if(!b.hidden&&on>=0&&hits[on])set(hits[on]);else settle()}};
 const settle=()=>{shut();if(!i.value.trim()){i.value=cur?cur.t:'';return}if(cur&&i.value===cur.t)return;const h=search(get(),i.value)[0];if(h)set(h);else{cur=null;onpick()}};i.onblur=settle;
 return{get v(){return cur?cur.v:null},set,get text(){return i.value},get item(){return cur}}}
const fail=()=>$$('.out').forEach(o=>o.replaceChildren(el('p',{className:'opt',textContent:'The road distances did not load. Check your connection and reload the page.'})));
const num=(id,lo,hi,d)=>{const e=$('#'+id),v=parseFloat(e.value);return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
const big=(head,b,p)=>el('div',{className:'big'},el('p',{textContent:head,style:'margin:0 0 6px'}),el('b',{textContent:b}),el('p',{textContent:p}));
const opt=(name,price,lines,tags=[],best)=>el('div',{className:'opt'+(best?' best':'')},el('h3',{},name,el('strong',{textContent:price})),...lines.map(t=>el('p',{textContent:t})),tags.length?el('p',{},...tags.flatMap(t=>[el('em',{textContent:t}),' '])):'');
const link=(t,href,c='btn line')=>el('a',{className:c,href,textContent:t});
const maps=(a,b)=>`https://www.google.com/maps/dir/?api=1&origin=${R.pts[a].slice(1,3)}&destination=${R.pts[b].slice(1,3)}`;
const svg=(a,b)=>{const p=R.pts[a],q=R.pts[b],X=n=>(n+3.35)*Math.cos(7.9*Math.PI/180)*100,Y=n=>(11.3-n)*100,x1=X(p[2]),y1=Y(p[1]),x2=X(q[2]),y2=Y(q[1]);const d=el('div');const span=Math.max(Math.abs(x1-x2),Math.abs(y1-y2)),z=span<60?Math.max(110,span*3.4):0,vb=z?`${(x1+x2)/2-z/2} ${(y1+y2)/2-z/2} ${z} ${z}`:'0 0 452 660',k=z?z/452:1;
 d.innerHTML=`<svg viewBox="${vb}" role="img" aria-label="Map showing the two ends of the trip"><path class="land" d="${T.land}" style="stroke-width:${2*k}"/><path class="wat" d="${T.lake}"/><path class="trk" style="stroke-width:${6*k};stroke-dasharray:${1*k} ${12*k}" d="M${x1} ${y1}L${x2} ${y2}"/><circle class="dot" style="stroke-width:${4*k}" cx="${x1}" cy="${y1}" r="${11*k}"/><circle class="dot" style="stroke-width:${4*k}" cx="${x2}" cy="${y2}" r="${11*k}"/></svg>`;return d.firstChild};
const missing=(o,...ps)=>{const p=ps.find(x=>x.v===null);if(!p)return false;o.replaceChildren(el('p',{className:'opt',textContent:p.text.trim()?`We do not have “${p.text.trim()}” in our list. Try the nearest town.`:'Choose both ends of the trip.'}));return true};
/* distance */
const dA=picker('d-from',towns,distance),dB=picker('d-to',towns,distance);
function distance(){const o=$('#d-out');if(missing(o,dA,dB))return;const a=dA.v,b=dB.v,{km,h}=road(a,b),p=R.pts[a],q=R.pts[b];
 if(a===b)return o.replaceChildren(el('p',{className:'opt',textContent:'Both ends are the same place. Choose a different one.'}));
 const off=[p,q].filter(x=>x[5]).map(x=>`${x[0]} is about ${x[5]} km beyond the nearest mapped road, so add that part.`);
 o.replaceChildren(el('div',{className:'two-up'},big(`${p[0]} to ${q[0]}`,`${kms(km)} km`,`About ${hrs(h*1.15)} to ${hrs(h*1.6)} by car, depending on traffic and the road.`),svg(a,b)),
  ...off.map(t=>el('p',{className:'opt',textContent:t})),el('p',{className:'hint',textContent:`By road. That is ${kms(km*2)} km there and back.`}),
  el('div',{className:'acts'},el('button',{className:'btn',type:'button',textContent:'What will it cost?',onclick:()=>{gA.set(dA.item,1);gB.set(dB.item,1);tab('fare',true);cost()}}),link('Directions on Google Maps',maps(a,b))));keep('distance',{from:p[0],to:q[0]})}
/* fares in Ghana */
const gA=picker('g-from',towns,cost),gB=picker('g-to',towns,cost);
function cost(){const o=$('#g-out');if(missing(o,gA,gB))return;const a=gA.v,b=gB.v;if(a===b)return o.replaceChildren(el('p',{className:'opt',textContent:'Both ends are the same place. Choose a different one.'}));
 const n=Math.round(num('g-n',1,50,1)),back=$('#g-back').value==='2',r=fares(a,b,{n,back,use:num('g-use',3,40,10),fuel:num('g-fuel',1,200,T.petrol)}),x=r.o[0],fast=[...r.o].sort((p,q)=>p.t[0]+p.t[1]-q.t[0]-q.t[1])[0];
 o.replaceChildren(big(`${R.pts[a][0]} to ${R.pts[b][0]}, ${n} ${n===1?'person':'people'}, ${back?'return':'one way'}`,`From ${money(x.lo)}`,`${kms(r.km)} km by road. Cheapest: ${x.name.toLowerCase().replace(/bolt|uber|yango/g,w=>w[0].toUpperCase()+w.slice(1))}.`),
  ...r.o.map((v,i)=>opt(v.name,span(v.lo,v.hi),[`${hrs(v.t[0])} to ${hrs(v.t[1])}${back?' each way':''}. ${v.note}`],[...(i?[]:['Cheapest']),...(v===fast?['Fastest']:[]),v.id==='car'?'Worked out from fuel price':v.seen?'From published fares':'Our estimate'],!i)),
  ...(r.km>=150&&!r.o.some(v=>v.id==='air')?[el('p',{className:'hint',textContent:'No sensible flight for this trip. Domestic flights serve Accra, Kumasi, Tamale, Takoradi and Sunyani.'})]:[]),
  el('div',{className:'acts'},link('Directions on Google Maps',maps(a,b)),...(r.o.some(v=>v.id==='air')?[link('Check flight prices',`https://www.google.com/travel/flights?q=${encodeURIComponent('Flights from '+hub(a)+' to '+hub(b)+' Ghana')}`)]:[])));keep('fare',{from:R.pts[a][0],to:R.pts[b][0]})}
/* africa */
const aT=picker('a-to',()=>lands,()=>{if(aT.v!==null){const c=T.africa[aT.v];$('#a-visa').value=c.vc;$('#a-by').value='air';$('#a-byl').hidden=!c.road}africa()}),aF=picker('a-from',towns,africa);
const vis={free:c=>`No visa needed for Ghanaian passports${c.days?` for up to ${c.days} days`:''}.`,arrival:()=>'Visa on arrival for Ghanaian passports.',either:()=>'Ghanaian passports can use an eVisa or get a visa on arrival.',visa:()=>'Ghanaian passports need a visa before travel. Apply at the embassy.',evisa:()=>'Ghanaian passports need an eVisa. Apply online before you book.',eta:()=>'Ghanaian passports need an electronic travel authorisation before travel.'};
function africa(){const o=$('#a-out');if(missing(o,aT,aF))return;const c=T.africa[aT.v],n=Math.round(num('a-n',1,50,1)),nights=Math.round(num('a-nights',0,365,7)),usd=num('a-usd',1,1000,T.usd),by=c.road?$('#a-by').value:'air';
 const s=aF.v,km=road(s,idx('Accra International Airport')).km,start=km<60?ride(km)/n*Math.ceil(n/4):coach(s,idx('Accra Central'),km).f[0];
 const r=trip(c,{n,nights,daily:num('a-day',0,5000,90),visa:num('a-visa',0,2000,c.vc),usd,by,start});const d=v=>'$'+(Math.round(v/5)*5).toLocaleString('en-GB'),two=(a,b)=>d(a)===d(b)?d(a):`${d(a)} to ${d(b)}`;
 const t=r.parts[0];
 o.replaceChildren(big(`Ghana to ${c.city}, ${c.c}. ${n} ${n===1?'person':'people'}, ${nights} night${nights===1?'':'s'}`,span(r.lo*usd,r.hi*usd),`About ${two(r.lo,r.hi)} in US dollars, for the whole trip.`),
  opt(t[0],span(t[1]*usd,t[2]*usd),[by==='road'?`About ${two(t[1],t[2])}. Based on a published one-way fare of ${c.road[0].toLocaleString('en-GB')} ${c.road[1]==='CFA'?'CFA francs':'naira'}. Border costs are extra.`:`About ${two(t[1],t[2])}. ${c.city} is ${c.km.toLocaleString('en-GB')} km from Accra by air.`],[by==='road'||c.seen?'From published fares':'Our estimate from distance']),
  ...r.parts.slice(1).map(p=>opt(p[0],p[2]?span(p[1]*usd,p[2]*usd):'Nothing',[p[0]==='Visa'?vis[c.v](c)+(c.v==='free'?'':' The fee shown is a placeholder: enter the real one.')+' Confirm with the embassy.':p[0][0]==='S'?`About ${two(p[1],p[2])}. Change the daily budget to match your style.`:`From ${R.pts[s][0]} to Accra, there and back.`])),
  ...(c.warn?[el('p',{className:'check',textContent:`Parts of ${c.c} are affected by conflict. Read current travel advice before you book.`})]:[]),
  el('p',{className:'hint',textContent:'You also need a passport with at least six months left, and a yellow fever card.'}),
  el('div',{className:'acts'},link('Check live flight prices',`https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ACC to ${c.a}`)}`,'btn')));keep('africa',{to:c.c,from:R.pts[s][0]})}
/* tabs, links in, start */
const tabs=$$('.tabs button'),onPage=!!document.querySelector('[data-tools-page]');let ready=false;
const keep=(t,o)=>{if(ready&&onPage)history.replaceState(null,'','?'+new URLSearchParams({t,...o}))};
function tab(t,focus){tabs.forEach(b=>{const on=b.dataset.t===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('#p-'+b.dataset.t).hidden=!on;if(on&&focus)b.focus()})}
tabs.forEach((b,i)=>{b.onclick=()=>{tab(b.dataset.t);load().then(run[b.dataset.t]).catch(fail)};b.onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){const x=tabs[(i+s+3)%3];x.focus();x.click()}}});
const run={distance,fare:cost,africa};
$$('.swap').forEach(b=>b.onclick=()=>{const[x,y,go]=b.dataset.s==='d'?[dA,dB,distance]:[gA,gB,cost];const p=x.item,q=y.item;x.set(q,1);y.set(p,1);go()});
$$('#p-fare .n').forEach(e=>e.oninput=cost);$$('#p-africa .n').forEach(e=>e.oninput=africa);
$$('form').forEach(f=>f.onsubmit=e=>e.preventDefault());
$('#a-style').onchange=e=>{if(e.target.value)$('#a-day').value=e.target.value;africa()};$('#a-day').addEventListener('input',()=>{$('#a-style').value=[...$('#a-style').options].some(o=>o.value===$('#a-day').value)?$('#a-day').value:''});
function start(){load().then(()=>{const q=new URLSearchParams(onPage?location.search:''),t=run[q.get('t')]?q.get('t'):'distance',L=towns(),g=(n,d)=>n&&(L.find(x=>fold(x.t)===fold(n))||L.find(x=>x.t===alias[fold(n)]))||L.find(x=>x.t===d);
 const f=q.get('from'),to=q.get('to');dA.set(g(t==='distance'&&f,'Circle, Accra'),1);dB.set(g(t==='distance'&&to,'Prampram'),1);gA.set(g(t==='fare'&&f,'Kumasi'),1);gB.set(g(t==='fare'&&to,'Accra Central'),1);aF.set(g(t==='africa'&&f,'Accra Central'),1);
 aT.set(t==='africa'&&to&&lands.find(x=>fold(x.t)===fold(to)||x.t===alias[fold(to)])||lands.find(x=>x.t==='Kenya'));tab(t);run[t]();ready=true}).catch(fail)}
if(onPage||!('IntersectionObserver'in window))start();else{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();start()}},{rootMargin:'500px'});o.observe(box)}
})();
