/* Loader. A deck page is: <script src="deck.js"> then <script src="../engine/boot.js">.
   This file builds the page frame, then loads, in order: the libraries, the drawing kit (draw.js), the deck's refs.js,
   its slides (slides/<id>.js, in DECK.slides order), the engine (engine.js) and, if the deck has one, the guided tour (tour.js).
   A slide file that is missing or broken becomes an error card in its own place; the other slides are not affected. */
const BASE=document.currentScript.src.replace(/[^/]*$/,'');
/* ?shot=<slide id>: the page shows only that slide, at full height, with its animation played to the end, so that
   a screenshot tool can take one picture of it. Animation frames get a clock that jumps 250 ms a call. */
const SHOT=(location.search.match(/[?&]shot=([^&]+)/)||[])[1];
if(SHOT){if(!DECK.slides.includes(decodeURIComponent(SHOT)))DECK.slides.push(decodeURIComponent(SHOT));document.documentElement.classList.add('shot');if(/[?&]pic\b/.test(location.search))document.documentElement.classList.add('shotpic');  // ?shot=<id>&pic: the drawing alone (tools/xthumbs.py)
    // every slide is loaded (thumbnails copy other slides' drawings); the others are hidden once drawn
  let clock=0,calls=0;window.requestAnimationFrame=cb=>setTimeout(()=>{if(calls++<4000)cb(clock+=250)},0);
  // how many lines the slide's title takes at this width, for a screenshot tool
  setTimeout(()=>{const id=decodeURIComponent(SHOT),i=SLIDES.findIndex(x=>x.id===id),h=i>=0&&document.querySelector('#s'+i+' h2');if(h){const lh=parseFloat(getComputedStyle(h).lineHeight),rg=document.createRange();rg.selectNodeContents(h);const tops=[...rg.getClientRects()].filter(r=>r.width>0&&r.height>0).map(r=>r.top).sort((x,y)=>x-y);let n=0,cur=-1e9;for(const t of tops)if(t>cur+.6*lh){n++;cur=t}document.documentElement.dataset.titlelines=n}},3000)}
const $=s=>document.querySelector(s);
const SLIDES=[];
document.title=DECK.title;
document.body.insertAdjacentHTML('afterbegin',`<header>
  <button class="home" type="button" hidden title="The shelf: all readings (opens over this page)">☰ Shelf</button>
  <b>${DECK.header}</b>
  <span class="src">${DECK.sub} · left: the paper · right: slides. Click a number on the right to see where it comes from on the left</span>
</header>
<main>
<section id="left">
  <div id="shelf"></div>
  <div class="nav"><button class="btn" id="prev">◀</button><b id="pg">Page 1 / ${DECK.docs[DECK.main||Object.keys(DECK.docs)[0]].n}</b><button class="btn" id="next">▶</button><span class="dname" id="dname"></span>
    <span class="zoom" style="margin-left:auto"><button class="btn" id="zout" title="Zoom out">−</button><span id="zl">100%</span><button class="btn" id="zin" title="Zoom in">+</button><button class="btn" id="zfit" title="Fit width">Fit</button></span></div>
  <div id="view"></div>
  <div id="split" hidden></div>
</section>
<aside id="right">
  <div class="nav"><button class="btn" id="sprev">◀</button><b id="sn">Slide 1 / 1</b><button class="btn" id="snext">▶</button></div>
  <div id="slot"></div>
</aside>
</main>`);
(async()=>{
  // our own files are always fetched fresh (a browser may keep an old copy of a file edited a minute ago); the libraries may be cached
  const NOW='?t='+Date.now();
  const css=href=>new Promise(done=>{const l=document.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=done;document.head.appendChild(l)});
  const js=src=>new Promise(done=>{const s=document.createElement('script');s.src=src;s.onload=()=>done(true);s.onerror=()=>done(false);document.body.appendChild(s)});
  let err='';addEventListener('error',e=>{err=e.message+(e.filename?` (${e.filename.split('/').pop().split('?')[0]}:${e.lineno})`:'')});
  await Promise.all([css(BASE+'engine.css'+NOW),css(BASE+'vendor/katex/katex.min.css')]);
  for(const f of ['vendor/pdfjs/pdf.min.js','vendor/katex/katex.min.js'])await js(BASE+f);
  await js(BASE+'draw.js'+NOW);
  await js('refs.js'+NOW);
  if(DECK.defs)await js('../basic-words.js'+NOW);   // the shelf's basic words: upright symbols, units, common abbreviations (engine DEF)
  for(const id of DECK.slides){const n=SLIDES.length;err='';const found=await js(`slides/${id}.js`+NOW);
    if(SLIDES.length!==n+1){SLIDES.length=n;SLIDES.push({title:id,facts:[],svg:()=>'',foot:'',error:found?(err||'the file did not add a slide'):`slides/${id}.js was not found`})}
    SLIDES[n].id=id}
  await js(BASE+'engine.js'+NOW);
  if(SHOT){const keep='s'+DECK.slides.indexOf(decodeURIComponent(SHOT));document.querySelectorAll('#slot>.slide').forEach(e=>{if(e.id!==keep)e.style.display='none'})}
  if(DECK.tour&&!SHOT)await js(BASE+'tour.js'+NOW);   // a screenshot never shows the tour's welcome
  // a deck that sits on a shelf (a projects.js next to the deck folders) gets a link back to it
  // the shelf opens as a layer over this page and closes again without reloading it; #shelf in the address opens it at once
  fetch('../projects.js',{method:'HEAD'}).then(r=>{if(!r.ok||/[?&]embed\b/.test(location.search))return;  // embedded in another reading's layer: no shelf button
    const b=$('header .home');b.hidden=false;
    let ready=null;const shelf=()=>ready||(ready=js(BASE+'shelf.js'+NOW));
    b.addEventListener('pointerenter',shelf,{once:true});setTimeout(shelf,1500);/* load the shelf in the background once the page is up */b.onclick=()=>shelf().then(()=>Shelf.open());
    if(location.hash==='#shelf'){history.replaceState(null,'',location.pathname+location.search);shelf().then(()=>Shelf.open())}},()=>{});
})();
