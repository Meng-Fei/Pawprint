/* The shelf: every reading as a tab of a quest book, opened as a layer over the reading page that is open now.
   Loaded by boot.js when the reader presses "☰ Shelf"; the list of readings is projects.js in the folder above the decks.
   Left: one tab per reading. The open tab shows that reading's outline on the left page (parts and chapters as headings, every slide
   as a card with its title and a thumbnail of its main drawing, taken from its deck.js, slides/ and thumbs/) and its sources on the right page. A slide of this reading scrolls to it in place; a slide of another
   reading opens that reading there. A click outside the book, ✕ or Esc closes the shelf; the page underneath is never reloaded.
   Nothing here is copied from a reading: change a deck and the shelf follows. */
(()=>{
const BASE=document.currentScript.src.replace(/[^/]*$/,'').replace(/\?.*$/,'');
const ROOT='../',HERE=location.pathname.replace(/\/[^/]*$/,'').split('/').pop();   // decks sit side by side under ROOT
const NOW='?t='+Date.now();
const q=s=>document.querySelector(s);
const esc=t=>String(t).replace(/&(?!\w+;)/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const ICONS={
 wave:'<path d="M1 8c2-5 4-5 6 0s4 5 6 0" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 lens:'<ellipse cx="8" cy="8" rx="2.6" ry="6.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M0.5 5h4M0.5 11h4M11.5 8h4" stroke="currentColor" stroke-width="1.3"/>',
 grid:'<g fill="currentColor"><circle cx="3" cy="3" r="1.6"/><circle cx="8" cy="3" r="1.6"/><circle cx="13" cy="3" r="1.6"/><circle cx="3" cy="8" r="1.6"/><circle cx="8" cy="8" r="1.6"/><circle cx="13" cy="8" r="1.6"/><circle cx="3" cy="13" r="1.6"/><circle cx="8" cy="13" r="1.6"/><circle cx="13" cy="13" r="1.6"/></g>',
 book:'<path d="M8 3.5C6 2.3 3.5 2 1 2.4v10.4c2.5-.4 5 0 7 1.2 2-1.2 4.5-1.6 7-1.2V2.4C12.5 2 10 2.3 8 3.5zM8 3.5v10.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
};
const TAB_KEY='shelf-tab';
const css=href=>new Promise(done=>{const l=document.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=done;document.head.appendChild(l)});
const js=src=>new Promise(done=>{const s=document.createElement('script');s.src=src;s.onload=s.onerror=done;document.body.appendChild(s)});
const ready=Promise.all([css(BASE+'shelf.css'+NOW),typeof PROJECTS==='undefined'?js(ROOT+'projects.js'+NOW):0]);

/* a reading = its deck.js (evaluated on its own, so it never clashes with the deck on this page) + the title of every slide */
const cache={};
function load(p){return cache[p.dir]||(cache[p.dir]=(async()=>{
  const r=await fetch(`${ROOT}${p.dir}/deck.js${NOW}`);if(!r.ok)throw new Error(`${p.dir}/deck.js was not found`);
  const D=new Function(await r.text()+'\n;return DECK')();
  const titles=await Promise.all(D.slides.map(id=>fetch(`${ROOT}${p.dir}/slides/${id}.js${NOW}`).then(r=>r.ok?r.text():'').then(t=>{
    const m=t.match(/title:\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/);return m?m[2].replace(/\\(.)/g,'$1'):id},()=>id)));
  return {DECK:D,titles};
})())}
const lastOf=(p,D)=>{if(p.dir===HERE&&typeof SLIDES!=='undefined'&&SLIDES[si])return {s:SLIDES[si].id,at:Date.now()};   // this reading: where it is now
  try{return JSON.parse(localStorage.getItem(D.key||'reading-view')||'null')}catch(e){return null}};

const TEX={};const tex=t=>TEX[t]||(TEX[t]=texNow(t));
const texNow=t=>esc(t).replace(/\$([^$]+)\$/g,(m,x)=>{try{return katex.renderToString(x.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'),{throwOnError:false})}catch(e){return m}});
const plain=t=>t.replace(/\$([^$]*)\$/g,'$1').replace(/\\[a-zA-Z]+/g,'').replace(/[{}^_]/g,'');

/* the outline: the same three levels as the Contents bubble inside a reading (part, chapter, slide) */
function outline(D,titles){
  const n=D.slides.length;
  const H=(D.chapters||[]).map((c,k)=>({...c,h:c.h||2,i:D.slides.indexOf(c.at),k})).filter(c=>c.i>=0).sort((a,b)=>a.i-b.i||a.h-b.h||a.k-b.k);
  let p=0,c=0;H.forEach((x,k)=>{const nx=H.slice(k+1).find(y=>y.h<=x.h);x.j=(nx?nx.i:n)-1;
    if(x.h===1){p++;c=0;x.num=`${p}`}else{c++;x.num=p?`${p}.${c}`:`${c}`}});
  const rows=[];
  if(H.length&&H[0].i>0)for(let i=0;i<H[0].i;i++)rows.push({lvl:3,i,title:titles[i]});
  H.forEach((x,k)=>{rows.push({lvl:x.h,i:x.i,j:x.j,num:x.num,title:x.title});const nx=H[k+1],stop=nx?nx.i:n;
    for(let i=(nx&&nx.i===x.i?stop:x.i);i<stop;i++)rows.push({lvl:3,i,title:titles[i]})});
  if(!H.length)for(let i=0;i<n;i++)rows.push({lvl:3,i,title:titles[i]});
  return rows;
}
const when=t=>{if(!t)return '';const d=(Date.now()-t)/864e5;
  return d<1/24?'just now':d<1?`${Math.round(d*24)} h ago`:d<2?'yesterday':d<30?`${Math.round(d)} days ago`:new Date(t).toISOString().slice(0,10)};

let built=false,cur=0,isOpen=false;
function build(){built=true;
  document.body.insertAdjacentHTML('beforeend',`<div id="shelfLayer" hidden><div id="shelfBg"></div>
<div id="qbook">
  <nav id="qtabs"><div class="brand">ReadingOS</div></nav>
  <section class="qbody">
    <div class="qhd"><h1 id="qtitle"></h1><span class="qpill" id="qsub"></span>
      <input id="qfind" placeholder="Find a slide or chapter…" autocomplete="off">
      <a class="qgo" id="qgo" href="#">Continue ▸</a><button class="qx0" id="qclose" type="button" title="Close (Esc)">✕</button></div>
    <div class="qpages">
      <div class="qpage" id="qlist"></div>
      <div class="qpage" id="qinfo"></div>
    </div>
  </section>
</div></div>`);
  const tabs=q('#qtabs');
  PROJECTS.forEach((p,k)=>tabs.insertAdjacentHTML('beforeend',`<div class="qtab" data-k="${k}" title="${esc(p.dir)}/">
  <span class="qico"><svg viewBox="0 0 16 16">${ICONS[p.icon]||ICONS.book}</svg></span>
  <span class="qtxt"><span class="qtt">${esc(p.tab||p.dir)}${p.dir===HERE?' <i class="qnow">open</i>':''}</span><span class="qct" id="qct${k}">…</span></span></div>`));
  tabs.addEventListener('click',e=>{const t=e.target.closest('.qtab');if(t)show(+t.dataset.k)});
  // a click anywhere outside the book (the dimmed page, the empty space beside the tabs) closes the shelf
  q('#shelfLayer').addEventListener('click',e=>{if(!e.target.closest('.qbody,.qtab,.brand'))close()});
  q('#qclose').onclick=close;
  // the page under the shelf does not scroll while it is open (blocked here instead of hiding the page's scrollbar, which would re-lay-out a long deck)
  q('#shelfBg').addEventListener('wheel',e=>e.preventDefault(),{passive:false});
  q('#qtabs').addEventListener('wheel',e=>{if(e.target===q('#qtabs')||!e.target.closest('.qtab'))e.preventDefault()},{passive:false});
  // inside this reading a slide link scrolls in place, without reloading the page
  q('#qbook').addEventListener('click',e=>{const a=e.target.closest('a[data-here]');if(!a)return;e.preventDefault();
    const i=+a.dataset.here;close();if(i>=0&&typeof jumpTo==='function')jumpTo(i);else if(i>=0&&typeof goSlide==='function')goSlide(i)});
  q('#qfind').addEventListener('input',e=>{const s=e.target.value.trim().toLowerCase();
    document.querySelectorAll('#qlist .qrow').forEach(r=>r.hidden=!!s&&!r.dataset.s.includes(s))});
  q('#qfind').addEventListener('keydown',e=>{if(e.key==='Enter'){const r=[...document.querySelectorAll('#qlist .qrow')].find(r=>!r.hidden);if(r)r.click()}});
  addEventListener('keydown',e=>{if(!isOpen)return;
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.target.tagName==='INPUT')return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();show((cur+(e.key==='ArrowDown'?1:PROJECTS.length-1))%PROJECTS.length)}
    else if(e.key==='Enter')q('#qgo').click()},true);
}

async function show(k){
  cur=k;try{localStorage.setItem(TAB_KEY,PROJECTS[k].dir)}catch(e){}
  document.querySelectorAll('.qtab').forEach(t=>t.classList.toggle('on',+t.dataset.k===k));
  const p=PROJECTS[k],here=p.dir===HERE;q('#qfind').value='';
  let R;try{R=await load(p)}catch(e){if(cur===k){q('#qtitle').textContent=p.tab||p.dir;q('#qlist').innerHTML=`<p class="qerr">This reading could not be opened: ${esc(e.message)}</p>`}return}
  if(cur!==k)return;
  const {DECK:D,titles}=R,last=lastOf(p,D),n=D.slides.length,at=last&&last.s?D.slides.indexOf(last.s):-1;
  const link=i=>here?`href="#" data-here="${i}"`:`href="${ROOT}${p.dir}/#go=${encodeURIComponent(D.slides[i])}"`;
  q('#qtitle').textContent=D.title;q('#qsub').innerHTML=D.sub;
  const go=q('#qgo');
  if(here){go.setAttribute('href','#');go.dataset.here=-1;go.textContent=`Back to slide ${at+1} ▸`}
  else{delete go.dataset.here;go.href=`${ROOT}${p.dir}/`;go.textContent=at>=0?`Continue at slide ${at+1} ▸`:last?'Continue ▸':'Start reading ▸'}
  // part and chapter headings as rows; the slides under each heading as cards: the slide's main drawing (thumbs/<id>.webp, made by
  // engine/tools/thumbs.py: the drawing only, without title, facts and notes) above its number and title. No picture yet: the title alone.
  const card=r=>`<a class="qcard qrow${r.i===at?' here':''}" ${link(r.i)} data-s="${esc(plain(r.title)+' '+D.slides[r.i]).toLowerCase()}" title="${esc(plain(r.title))}">
    <span class="qpic"><img loading="lazy" alt="" src="${ROOT}${p.dir}/thumbs/${encodeURIComponent(D.slides[r.i])}.webp${NOW}" onerror="this.parentNode.classList.add('none')"></span>
    <span class="qcap"><span class="qn">${r.i+1}</span><span class="qx">${tex(r.title)}</span></span>${r.i===at?`<span class="qhere">${here?'you are here':'last read'}</span>`:''}</a>`;
  let html='',grid=[];const flush=()=>{if(grid.length)html+=`<div class="qgrid">${grid.join('')}</div>`;grid=[]};
  outline(D,titles).forEach(r=>{if(r.lvl===3){grid.push(card(r));return}flush();
    html+=`<a class="qrow h${r.lvl}" ${link(r.i)} data-s="${esc(plain(r.title)).toLowerCase()}"><span class="qn">${r.num}</span><span class="qx">${tex(r.title)}</span><span class="qr">${r.i===r.j?r.i+1:`${r.i+1}–${r.j+1}`}</span></a>`});flush();
  q('#qlist').innerHTML=`<h5>Contents · ${n} slides${D.chapters?` · ${D.chapters.filter(c=>(c.h||2)===2).length} chapters`:''}</h5>`+html;
  const hr=q('#qlist .here');q('#qlist').scrollTop=hr?Math.max(0,hr.offsetTop-q('#qlist').clientHeight/2+hr.offsetHeight/2):0;
  const docs=Object.entries(D.docs),main=D.main||docs[0][0];
  q('#qinfo').innerHTML=`<h5>The reading</h5><p class="qhead">${D.header}</p><p class="qmute">${D.sub}</p>
    <h5>${here?'You are at':'Where you left off'}</h5>${at>=0?`<a class="qlast" ${link(at)}><span class="qn">${at+1}</span><span class="qx">${tex(titles[at])}</span><span class="qr">${here?'now':when(last.at)}</span></a>`:`<p class="qmute">${last?'Opened before; the slide is not recorded yet.':'Not opened in this browser yet.'}</p>`}
    <h5>Sources · ${docs.length}</h5><ol class="qdocs">${docs.map(([key,d])=>`<li${key===main?' class="main"':''}><div><b>${esc(d.short)}</b>${key===main?' <span class="qtag">main</span>':''}</div><span>${esc(d.title)}</span><i>${d.n} pages</i></li>`).join('')}</ol>
    <p class="qmute qfoot">Slides by ${esc(D.aiModel||'AI')} · folder ${esc(p.dir)}/</p>`;
}

/* open and close: the layer fades in over the page while the book rises into place, and the other way round on close */
let hideT=0;
async function open(){
  await ready;if(!built)build();
  clearTimeout(hideT);const L=q('#shelfLayer');L.hidden=false;isOpen=true;
  const k=PROJECTS.findIndex(p=>p.dir===HERE);
  await show(k>=0?k:cur);if(!isOpen)return;   // fill the book before it moves, so nothing is built while it animates
  await new Promise(r=>{requestAnimationFrame(()=>requestAnimationFrame(r));setTimeout(r,60)});if(!isOpen)return;
  PROJECTS.forEach((p,j)=>load(p).then(({DECK:D})=>{const l=lastOf(p,D),at=l&&l.s?D.slides.indexOf(l.s):-1;
    q('#qct'+j).textContent=`${D.slides.length} slides`+(at>=0?` · at ${at+1}`:'')},()=>{q('#qct'+j).textContent='not found'}));
  void L.offsetWidth;L.classList.add('show');
}
function close(){if(!isOpen)return;isOpen=false;const L=q('#shelfLayer');L.classList.remove('show');
  hideT=setTimeout(()=>{L.hidden=true},680)}
window.Shelf={open,close};
ready.then(()=>{PROJECTS.forEach(load);if(!built)build();const k=PROJECTS.findIndex(p=>p.dir===HERE);if(k>=0)show(k)});   // also lay out this reading's page once, hidden, so the first open is quick   // fetch every reading in the background, so opening the shelf does not wait
})();
