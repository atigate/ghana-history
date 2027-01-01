(() => {
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.body.dataset.root||'';
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ɔ/g,'o').replace(/ɛ/g,'e').replace(/ŋ/g,'n');
// menu
const m=$('.menu'),nav=$('.nav');if(m)m.onclick=()=>{const o=nav.classList.toggle('open');m.setAttribute('aria-expanded',o)};
// search
function find(q){const w=fold(q).split(/\s+/).filter(Boolean);if(!w.length||!window.IDX)return[];
 return IDX.map(r=>{const t=fold(r[0]),all=t+' '+fold(r[1]+' '+r[3]);if(!w.every(x=>all.includes(x)))return null;return[r,(t===fold(q).trim()?-1:t.startsWith(w[0])?0:t.includes(w[0])?1:3)+(r[1]==='Assembly'?1:0)+t.length/200]}).filter(Boolean).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
$$('form.search').forEach(f=>{const i=$('input',f),b=$('.sug',f);let on=-1;if(!b)return;
 i.addEventListener('input',()=>{const r=find(i.value).slice(0,7);on=-1;b.replaceChildren(...r.map(x=>el('a',{href:root+x[2]},x[0],el('span',{textContent:x[1]}))));b.hidden=!r.length});
 i.addEventListener('keydown',e=>{const a=$$('a',b);if(b.hidden)return;if(e.key==='Escape')b.hidden=true;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();on=(on+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,n)=>x.classList.toggle('on',n===on))}if(e.key==='Enter'&&on>=0){e.preventDefault();location.href=a[on].href}});
 document.addEventListener('click',e=>{if(!f.contains(e.target))b.hidden=true})});
const res=$('#results');if(res){const q=new URLSearchParams(location.search).get('q')||'';const i=$('main form.search input');i.value=q;
 const run=()=>{const r=find(i.value);$('#count').textContent=i.value.trim()?`${r.length} result${r.length===1?'':'s'}`:'Type a place, person, festival, school or assembly.';res.replaceChildren(...r.slice(0,80).map(x=>el('li',{},el('a',{href:root+x[2]},x[0],el('span',{textContent:x[1]})))))};i.addEventListener('input',run);run()}
// filters: [data-f] items inside [data-filter]
$$('[data-filter]').forEach(box=>{const items=$$('[data-f]',box),btn=$$('.chips button',box),t=$('input[type=search]',box),sel=$$('select',box),c=$('.count',box);let v=btn.find(b=>b.getAttribute('aria-pressed')==='true')?.value||'';
 const h=decodeURIComponent(location.hash.slice(1));const hb=btn.find(b=>b.value&&b.value===h);if(hb)v=h;
 const go=()=>{let n=0;const q=fold(t?.value||'');items.forEach(i=>{const s=i.dataset.f.split(' ');const ok=(!v||s.includes(v))&&sel.every(x=>!x.value||s.includes(x.value))&&(!q||fold(i.dataset.q||i.textContent).includes(q));i.toggleAttribute('hidden',!ok);n+=ok});btn.forEach(b=>b.setAttribute('aria-pressed',b.value===v));if(c)c.textContent=`${n} shown`};
 btn.forEach(b=>b.onclick=()=>{v=b.value;go()});[t,...sel].forEach(x=>x&&x.addEventListener('input',go));go()});
// map pin labels
const pl=$('#pin');if(pl)$$('.pin').forEach(p=>{const s=()=>{pl.textContent=p.dataset.n;$$('.pin.on').forEach(x=>x.classList.remove('on'));p.classList.add('on')};p.addEventListener('mouseenter',s);p.parentNode.addEventListener('focus',s)});
$$('.reglist a[data-r]').forEach(a=>{const p=$('#r-'+a.dataset.r);if(!p)return;a.onmouseenter=()=>p.classList.add('on');a.onmouseleave=()=>p.classList.remove('on')});
// day names
const D=[['Kwasi','Akosua'],['Kwadwo (Kojo)','Adwoa'],['Kwabena','Abena'],['Kwaku','Akua'],['Yaw','Yaa'],['Kofi','Afua (Efua)'],['Kwame','Ama']],W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const df=$('#dayform');if(df){const go=()=>{const v=$('#dob').value;if(!v)return;const[y,mo,d]=v.split('-').map(Number),x=new Date(2000,mo-1,d);x.setFullYear(y);const n=x.getDay();$('#dayout').textContent=`${W[n]}: ${D[n][0]} for a boy, ${D[n][1]} for a girl`};df.onsubmit=e=>{e.preventDefault();go()};$('#dob').oninput=go}
// Akwasidae: 42-day cycle anchored on Sunday 15 March 2026 (Ghana Tourism Authority calendar)
const ak=$$('.akw');if(ak.length){const now=new Date(),today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()),A=Date.UTC(2026,2,15),S=42*864e5;let n=Math.max(0,Math.ceil((today-A)/S));const f=k=>new Date(A+k*S).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});ak.forEach(e=>{const c=+e.dataset.n||1;c===1?e.textContent=f(n):e.replaceChildren(...Array.from({length:c},(_,i)=>el('li',{textContent:f(n+i)})))})}
// next festivals on the home page
const nf=$('#nextfest');if(nf){const mo=new Date().getMonth()+1,L=$$('.card',nf).sort((a,b)=>((a.dataset.m-mo+12)%12)-((b.dataset.m-mo+12)%12));L.forEach((x,i)=>{nf.append(x);x.hidden=i>3})}
// my trip
const K='gh-trip',get=()=>{try{return JSON.parse(localStorage.getItem(K))||[]}catch{return[]}},put=a=>{try{localStorage.setItem(K,JSON.stringify(a))}catch{}};
const sv=$('#save');if(sv){const me=[sv.dataset.t,sv.dataset.u,sv.dataset.m];const dr=()=>{const on=get().some(x=>x[1]===me[1]);sv.textContent=on?'Saved to my trip. Remove?':'Save to my trip';sv.setAttribute('aria-pressed',on)};sv.onclick=()=>{const a=get();put(a.some(x=>x[1]===me[1])?a.filter(x=>x[1]!==me[1]):[...a,me]);dr()};dr()}
const tr=$('#trip');if(tr){const dr=()=>{const a=get();$('#tripempty').hidden=!!a.length;$('#tripact').hidden=!a.length;tr.replaceChildren(...a.map(x=>{const b=el('button',{className:'btn line',textContent:'Remove'});b.onclick=()=>{put(get().filter(y=>y[1]!==x[1]));dr()};return el('li',{},el('b',{},el('a',{href:root+x[1],textContent:x[0]})),el('span',{textContent:x[2]}),el('span'),b)}))};dr();$('#tripcopy').onclick=async e=>{await navigator.clipboard.writeText(get().map(x=>`${x[0]}, ${x[2]}`).join('\n'));e.target.textContent='Copied'};$('#tripprint').onclick=()=>print()}
// add a listing
const af=$('#addform');if(af){af.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(af)),t=Object.entries(d).filter(x=>x[1]).map(([k,v])=>`${k}: ${v}`).join('\n'),o=$('#addout'),{endpoint:ep,email:em}=af.dataset;
 try{if(ep){const r=await fetch(ep,{method:'POST',headers:{Accept:'application/json'},body:new FormData(af)});if(!r.ok)throw 0;o.textContent='Thank you. Your listing was sent for review.';af.reset()}
 else if(em){location.href=`mailto:${em}?subject=${encodeURIComponent('New listing: '+d.name)}&body=${encodeURIComponent(t)}`;o.textContent='Your email app should open with the listing filled in. Press send there.'}
 else{let c=false;try{await navigator.clipboard.writeText(t);c=true}catch{}o.textContent='Online submission is not open yet, so nothing was sent.'+(c?' Your listing was copied so you can keep it.':' Please keep a copy of your listing.')}}catch{o.textContent='That did not go through. Please check your connection and try again.'}}}
})();

// buttons that open a panel: [data-open] shows or hides one, [data-one] shows one of a group at a time
{const panel=b=>document.getElementById(b.dataset.open||b.dataset.one),set=(b,on)=>{panel(b).hidden=!on;b.setAttribute('aria-expanded',on)};
 const open=[...document.querySelectorAll('[data-open]')],one=[...document.querySelectorAll('[data-one]')];
 open.forEach(b=>b.onclick=()=>{const on=panel(b).hidden;set(b,on);if(!on)one.filter(x=>panel(b).contains(x)).forEach(x=>set(x,false))});
 one.forEach(b=>b.onclick=()=>{const on=panel(b).hidden;one.filter(x=>x.parentNode===b.parentNode).forEach(x=>set(x,false));set(b,on);if(on&&b.parentNode.classList.contains('eat'))panel(b).scrollIntoView({behavior:'smooth'})});
 const go=()=>{const t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(!t)return;const need=[...open,...one].filter(b=>panel(b).contains(t)&&panel(b).hidden);need.forEach(b=>b.click());if(need.length)t.scrollIntoView({block:t.matches('.seclist')?'start':'center',behavior:'instant'})};
 if(open.length||one.length){go();addEventListener('hashchange',go)}}
