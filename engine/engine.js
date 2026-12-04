/* ---- left side: several documents; the open one scrolls and zooms, the others wait on the shelf ---- */
const DOCS=DECK.docs, MAIN=DECK.main||Object.keys(DOCS)[0], AI_MODEL=DECK.aiModel||'AI';
/* PDF.js: each page is drawn on a canvas at the size it is shown (× screen density), only when it comes near the view */
pdfjsLib.GlobalWorkerOptions.workerSrc=BASE+'vendor/pdfjs/pdf.worker.min.js';
const pdfOf=k=>DOCS[k].doc||(DOCS[k].doc=pdfjsLib.getDocument(DOCS[k].pdf).promise.then(async pdf=>{
  // the page shape comes from the PDF itself (page 1), so the boxes in REFS (page fractions) land where they should
  const v=(await pdf.getPage(1)).getViewport({scale:1});DOCS[k].ar=`${v.width}/${v.height}`;
  document.querySelectorAll(`.pstage[data-doc="${k}"]`).forEach(ps=>ps.style.aspectRatio=DOCS[k].ar);return pdf}).catch(e=>{missingDoc(k);throw e}));
// a PDF that is not in the folder (sources are not shipped with a deck): say where to get it and where to put it
function missingDoc(k){const d=DOCS[k],el=$('#doc-'+k);if(!el||el.querySelector('.nopdf'))return;
  el.insertAdjacentHTML('afterbegin',`<div class="nopdf"><b>${d.short}: this PDF is not in the folder yet.</b> ${d.url?`Download it from <a href="${d.url}" target="_blank" rel="noopener">${d.url}</a> and save it as`:'Put it at'} <code>${d.pdf}</code>, then reload the page.</div>`)}
async function drawStage(ps){
  const k=ps.dataset.doc,p=+ps.dataset.page,W=Math.round(ps.clientWidth*(window.devicePixelRatio||1));
  if(!W||ps.hidden||Math.abs((+ps.dataset.w||0)-W)<8)return;
  if(ps._busy){ps._again=true;return}ps._busy=true;ps.dataset.w=W;
  try{const pg=await (await pdfOf(k)).getPage(p),v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:W/v0.width});
    const c=document.createElement('canvas');c.width=W;c.height=Math.round(vp.height);
    await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
    const old=ps.querySelector('canvas');if(ps._near===false){old?.remove();ps.dataset.w=0}else old?old.replaceWith(c):ps.prepend(c)}
  catch(e){console.error(k,p,e)}
  ps._busy=false;if(ps._again){ps._again=false;ps.dataset.w=0;drawStage(ps)}
}
// pages far from the view give their canvas back (a 600-page book would otherwise keep hundreds in memory)
const seen=new IntersectionObserver(es=>es.forEach(e=>{const ps=e.target;ps._near=e.isIntersecting;
  if(e.isIntersecting)drawStage(ps);else if(!ps._busy){ps.querySelector('canvas')?.remove();ps.dataset.w=0}}),{rootMargin:'1500px 0px'});
let redrawT=0;const redrawNear=()=>{clearTimeout(redrawT);redrawT=setTimeout(()=>document.querySelectorAll('#view .pstage').forEach(ps=>ps._near&&drawStage(ps)),180)};
async function thumbOf(k){const d=DOCS[k];if(d.thumb)return d.thumb;
  const pg=await (await pdfOf(k)).getPage(1),v=pg.getViewport({scale:1}),vp=pg.getViewport({scale:120/v.height}),c=document.createElement('canvas');
  c.width=Math.round(vp.width);c.height=Math.round(vp.height);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
  return d.thumb=c.toDataURL()}

let doc=MAIN, cur=1, si=0, active=null;
for(const [k,d] of Object.entries(DOCS)){d.zoom=1;d.top=0;d.left=0;d.cur=1;
  const el=document.createElement('div');el.className='doc';el.id='doc-'+k;el.hidden=k!==doc;
  for(let p=1;p<=d.n;p++)el.insertAdjacentHTML('beforeend',`<div class="pstage" id="${k}-p${p}" data-doc="${k}" data-page="${p}" style="aspect-ratio:${d.ar}"></div>`);
  el.querySelectorAll('.pstage').forEach(ps=>seen.observe(ps));
  $('#view').appendChild(el)}
const pageEl=(k,p)=>$(`#${k}-p${p}`);
// only facts with a source get a number (numbers link to the marks on the left); facts without one are tagged AI
function factList(){let k=0;return SLIDES[si].facts.map(f=>({...f,n:f.q?'?':f.src&&!f.src.length?'AI':++k}))}  // q: open question, the paper does not say
// LaTeX: $$…$$ display, $…$ inline, rendered by KaTeX after the slides are drawn
const renderTex=root=>{root.querySelectorAll('.tex:not([data-k])').forEach(e=>{e.dataset.k=1;const src=e.textContent;e.dataset.tex=src;  // the TeX as written, kept for the definition check (DEF)
    const o={displayMode:e.classList.contains('d'),throwOnError:false,strict:false,trust:c=>c.command==='\\htmlClass'||c.command==='\\htmlData',macros:{'\\uppi':'\\text{π}'}};
    katex.render(typeof DEF!=='undefined'&&DEF.on?DEF.wrapTex(src):src,e,o)});
  if(root.querySelector&&root.querySelector('.eqline')){fitEq(root);requestAnimationFrame(()=>fitEq(root))}};
// leader lines of D.eq: measured after KaTeX has laid the formula out, so every line ends on its term (draw.js, D.eq)
const fitEq=root=>{const rr=(el,M,words)=>{const q=words?txtBox(el):el.getBoundingClientRect();if(!q||q.width<.5)return null;
    const p=[[q.left,q.top],[q.right,q.bottom]].map(([x,y])=>{const v=new DOMPoint(x,y).matrixTransform(M);return [v.x,v.y]});return {l:p[0][0],t:p[0][1],r:p[1][0],b:p[1][1]}};
  root.querySelectorAll('.eqline').forEach(ln=>{if(ln.closest('.thumbpic'))return;const svg=ln.ownerSVGElement,k=ln.dataset.k,term=svg&&svg.querySelector(`.eqk-${k}`),lab=ln.nextElementSibling;
    if(!term||!lab||!ln.parentNode.getScreenCTM)return;const M=ln.parentNode.getScreenCTM().inverse(),T=rr(term,M,false),L=rr(lab,M,true);if(!T||!L)return;
    // a term of more than one symbol (e.g. d sin θ) gets a bracket along its side facing the label, and the arrow points at the bracket;
    // a single symbol gets the arrow itself. ln.dataset.span = '1' / '0' forces either (D.note option span).
    const glyphs=term.closest('.katex')?[...term.querySelectorAll('.mord,.mop')].filter(e=>!e.querySelector('.mord,.mop')&&e.textContent.trim()).length:1;
    const span=ln.dataset.span?ln.dataset.span==='1':glyphs>1;
    const cx=(a,b,c)=>Math.max(b,Math.min(c,a)),tm=(T.l+T.r)/2,g=3,B=5,K=4;let x1,y1,x2,y2,br='';
    if(L.b<=T.t){x2=tm;y2=T.t-g;if(span){const y=T.t-g;br=`M${T.l} ${y}V${y-B}H${T.r}V${y}M${tm} ${y-B}V${y-B-K}`;y2=y-B-K-1}x1=cx(tm,L.l,L.r);y1=L.b+g}        // label above the term
    else if(L.t>=T.b||span){x2=tm;y2=T.b+g;if(span){const y=T.b+g;br=`M${T.l} ${y}V${y+B}H${T.r}V${y}M${tm} ${y+B}V${y+B+K}`;y2=y+B+K+1}   // label below (a bracket always opens towards the label from below when the label is beside)
      if(L.t>=T.b){x1=cx(tm,L.l,L.r);y1=L.t-g}else{x1=L.r<=T.l?L.r+g:L.l-g;y1=(L.t+L.b)/2}}
    else if(L.r<=T.l){y2=(T.t+T.b)/2;x2=T.l-g;x1=L.r+g;y1=(L.t+L.b)/2}     // label to the left
    else{y2=(T.t+T.b)/2;x2=T.r+g;x1=L.l-g;y1=(L.t+L.b)/2}                   // label to the right
    // arrowhead at the term end: two short strokes back along the line
    const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,H=6,W2=3.2,f=v=>v.toFixed(1);
    const ah=`M${f(x2-H*ux+W2*uy)} ${f(y2-H*uy-W2*ux)}L${f(x2)} ${f(y2)}L${f(x2-H*ux-W2*uy)} ${f(y2-H*uy+W2*ux)}`;
    ln.setAttribute('d',`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`+ah+br.replace(/-?\d+\.\d{2,}/g,v=>(+v).toFixed(1)));ln.dataset.ok=1})};   // the arrow comes first: the rule check reads its first two points
// the box of an element's words (a foreignObject label is as wide as the drawing; its words are not)
const txtBox=el=>{if(el.tagName==='text')return el.getBoundingClientRect();let l=1e9,t=1e9,r=-1e9,b=-1e9;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),g=document.createRange();let n;
  while(n=w.nextNode()){if(!n.textContent.trim()||n.parentElement.closest('.katex-mathml'))continue;g.selectNodeContents(n);for(const q of g.getClientRects()){if(q.width<.5||q.height<.5)continue;l=Math.min(l,q.left);t=Math.min(t,q.top);r=Math.max(r,q.right);b=Math.max(b,q.bottom)}}
  return r<l?el.getBoundingClientRect():{left:l,top:t,right:r,bottom:b,width:r-l,height:b-t}};
/* referring words (it, the beam, each …) are marked so the reader sees what they point at:
   [[phrase|>name]]  leader line, on hover, to the drawn element(s) tagged D.tag('name', …) on the same slide
   [[phrase|=words]] the phrase followed by "(words)", spelling out what it means
   [[phrase|#reason]] no line or spelling possible; the reason stays in the source, for whoever edits the deck, and is not shown */
const refmark=h=>h.replace(/\[\[([^\]|]+)\|([>=#])([^\]]*)\]\]/g,(m,p,k,v)=>k==='>'?`<span class="pr" data-to="${v.trim()}">${p}</span>`
  :k==='='?`<span class="pr px">${p}</span> <span class="prx">(${v})</span>`:`<span class="pr pw" data-why="${v.replace(/"/g,'&quot;')}">${p}</span>`);
const texify=h=>refmark(h).replace(/\$\$([^$]+)\$\$/g,'<span class="tex d">$1</span>').replace(/\$([^$]+)\$/g,'<span class="tex">$1</span>');
// rule check (?check): every knob test redraws one slide and then measures it; with layout containment the browser re-lays out
// only that slide instead of the whole deck, which is what made the check slow (readers do not get this style)
if(/[?&]check/.test(location.search)){const st=document.createElement('style');st.textContent='.slide{contain:layout style}';document.head.appendChild(st)}
// hover (or tap) on a marked phrase: draw a line from the phrase to every element it names, and outline them
{const ov=document.createElementNS('http://www.w3.org/2000/svg','svg');ov.id='prlines';ov.setAttribute('style','position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:50;overflow:visible');
 let pinned=null;const clear=()=>{ov.innerHTML=''};
 const show=sp=>{clear();const sl=sp.closest('.slide');if(!sl)return;const a=sp.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.bottom;
   sl.querySelectorAll(`.eqk-${CSS.escape(sp.dataset.to)}`).forEach(t=>{const b=t.getBoundingClientRect();if(!b.width&&!b.height)return;
     const bx=Math.max(b.left,Math.min(ax,b.right)),by=ay<b.top?b.top:ay>b.bottom?b.bottom:b.top;
     ov.insertAdjacentHTML('beforeend',`<rect x="${b.left-4}" y="${b.top-4}" width="${b.width+8}" height="${b.height+8}" rx="6" fill="none" stroke="#e8590c" stroke-width="2.4"/><path d="M${ax} ${ay}L${bx} ${by}" stroke="#e8590c" stroke-width="2" stroke-dasharray="5 3"/><circle cx="${ax}" cy="${ay}" r="3" fill="#e8590c"/>`)})};
 const attach=()=>{if(!ov.isConnected)document.body.appendChild(ov)};if(document.body)attach();else document.addEventListener('DOMContentLoaded',attach);
 document.addEventListener('mouseover',ev=>{const sp=ev.target.closest&&ev.target.closest('.pr[data-to]');if(sp)show(sp);else if(!pinned)clear()});
 document.addEventListener('click',ev=>{const sp=ev.target.closest&&ev.target.closest('.pr[data-to]');if(sp){pinned=pinned===sp?null:sp;if(pinned)show(sp);else clear()}});
 addEventListener('scroll',()=>{if(pinned)show(pinned);else clear()},true)}
// cite(id, text): a number taken from a source, click → its place on the left; ai(text): a number the AI chose or worked out
const cite=(id,t)=>`<span class="cite" data-ref="${id}">${t}</span>`,ai=t=>`<span class="aiv">${t} <span class="aitg">(AI)</span></span>`;
// a fact's sources: its src list, or the fact id itself when that is a place (titles)
const srcOf=id=>{const f=SLIDES[si].facts.find(f=>f.ref===id);return f?(f.src||[f.ref]):[id]};
function sourceUse(){const m=new Map(),add=(id,n)=>{if(!m.has(id))m.set(id,[]);if(!m.get(id).includes(n))m.get(id).push(n)};
  factList().forEach(f=>(f.src||[f.ref]).forEach(id=>add(id,f.n)));return m}
function paintMarks(el,k,p){
  const use=sourceUse(),act=active?srcOf(active):[];act.forEach(id=>{if(!use.has(id))use.set(id,['·'])});
  for(const [id,ns] of use){const r=REFS[id];if((r.doc||MAIN)!==k||r.page!==p)continue;
    const on=act.includes(id),o=document.createElement('div');o.className='mk'+(on?' on':'');o.dataset.src=id;
    o.style.cssText=`left:${r.x*100}%;top:${r.y*100}%;width:${r.w*100}%;height:${r.h*100}%`;
    o.innerHTML=`<span>${ns.join('·')}</span>`;o.title='Click: show on the slide';
    o.onclick=()=>{const f=factList().find(f=>(f.src||[f.ref]).includes(id));pick(f?f.ref:id,'paper')};el.appendChild(o);
    if(on)(r.keys||[]).forEach(([x,y,w,h])=>{const q=document.createElement('div');q.className='key';
      q.style.cssText=`left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%`;el.appendChild(q)})}
}
function showPage(){  // redraw frames and key marks on every page, in the main view and in split panels
  document.querySelectorAll('.mk,.key').forEach(o=>o.remove());
  for(const [k,d] of Object.entries(DOCS))for(let p=1;p<=d.n;p++)paintMarks(pageEl(k,p),k,p);
  document.querySelectorAll('#split .pstage').forEach(ps=>paintMarks(ps,ps.dataset.doc,+ps.dataset.page));
}

/* split view: places close together on one page share a panel; every other place gets its own */
function groupSources(ids){const g=[];
  for(const id of ids){const r=REFS[id],k=r.doc||MAIN;
    const hit=g.find(x=>x.k===k&&x.p===r.page&&Math.abs((x.y0+x.y1)/2-(r.y+r.h/2))<.18);
    if(hit){hit.ids.push(id);hit.x0=Math.min(hit.x0,r.x);hit.x1=Math.max(hit.x1,r.x+r.w);hit.y0=Math.min(hit.y0,r.y);hit.y1=Math.max(hit.y1,r.y+r.h)}
    else g.push({k,p:r.page,ids:[id],x0:r.x,x1:r.x+r.w,y0:r.y,y1:r.y+r.h})}
  return g}
let splitOn=false;
let pdfQuiet=false;   // set by the rule check: lay the pages out to count them, but do not load or draw any PDF
function openSplit(groups,n){
  const S=$('#split');S.style.top=$('#view').offsetTop+'px';
  S.innerHTML=groups.map((g,i)=>{const d=DOCS[g.k];
    return `<div class="pane"><div class="phead"><b>Source ${i+1} of ${groups.length}</b> ${d.short} p.${d.pl?d.pl(g.p):g.p} <span style="color:var(--mute)">· scroll for all ${d.n} pages</span><span class="pzoom"><button class="btn pz" data-f="0.8" title="Smaller text">A−</button><button class="btn pz" data-f="1.25" title="Larger text">A+</button></span>${i===0?`<button class="btn" id="unsplit" title="Back to one document">✕ close</button>`:''}</div>
      <div class="pbody">${Array.from({length:d.n},(_,j)=>`<div class="pstage" data-doc="${g.k}" data-page="${j+1}" style="aspect-ratio:${d.ar};margin-bottom:8px"></div>`).join('')}</div></div>`}).join('');  // the whole PDF, opened at the cited page
  const fresh=!splitOn;S.hidden=false;splitOn=true;$('#view').style.visibility='hidden';showPage();
  S.querySelectorAll('.pane').forEach((pane,i)=>{const g=groups[i],b=pane.querySelector('.pbody'),ps=pane.querySelector(`.pstage[data-page="${g.p}"]`);
    // zoom so the sources fill the panel's width, but still fit its height
    const [aw,ah]=DOCS[g.k].ar.split('/').map(Number),pageH=b.clientWidth*ah/aw;
    // default: at most 1.6× (a full column of a two-column page plus margin stays in view); each window's A−/A+ then changes only that window
    const zf=Math.max(.6,Math.min(1.6,.92/(g.x1-g.x0),.85*b.clientHeight/((g.y1-g.y0)*pageH)));pane._zf=zf;
    pane.querySelectorAll('.pstage').forEach(q=>{q.style.width=zf*100+'%';if(!pdfQuiet)seen.observe(q)});if(!pdfQuiet)drawStage(ps);
    b.scrollTop=ps.offsetTop+(g.y0+g.y1)/2*ps.offsetHeight-b.clientHeight/2;b.scrollLeft=g.x0*ps.offsetWidth-70;  // keep the margin bar and badge in view
    if(!pdfQuiet)pane.animate([{opacity:0,transform:`translateY(${fresh?24:10}px) scale(.96)`},{opacity:1,transform:'none'}],
      {duration:560,delay:i*110,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})});
  $('#unsplit').onclick=closeSplit;
  S.querySelectorAll('.pz').forEach(btn=>btn.onclick=()=>{const f=+btn.dataset.f,pane=btn.closest('.pane');
    {const b=pane.querySelector('.pbody'),cx=(b.scrollLeft+b.clientWidth/2)/b.scrollWidth,cy=(b.scrollTop+b.clientHeight/2)/b.scrollHeight;
      pane._zf*=f;pane.querySelectorAll('.pstage').forEach(q=>{q.style.width=pane._zf*100+'%';q.dataset.w=0});
      b.scrollLeft=cx*b.scrollWidth-b.clientWidth/2;b.scrollTop=cy*b.scrollHeight-b.clientHeight/2;  // keep the same spot in the middle
      pane.querySelectorAll('.pstage').forEach(q=>q._near&&drawStage(q))}});
}
function closeSplit(){
  if(!splitOn)return;splitOn=false;const S=$('#split'),V=$('#view');
  S.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.97)'}],{duration:320,easing:'ease-in'});
  setTimeout(()=>{if(!splitOn){S.hidden=true;S.innerHTML=''}},330);  // timer, not .finished: hidden tabs pause animations
  V.style.visibility='';V.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'});
}
function renderShelf(){
  $('#shelf').innerHTML=Object.entries(DOCS).map(([k,d])=>
    `<div class="thumb${k===doc?' on':''}" data-doc="${k}" title="Open: ${d.title}"><img data-thumb="${k}" src="${d.thumb||''}" alt=""><span>${d.short}</span></div>`).join('');
  document.querySelectorAll('img[data-thumb]').forEach(im=>{if(!im.getAttribute('src'))thumbOf(im.dataset.thumb).then(u=>im.src=u,()=>{})});
  $('#dname').textContent=DOCS[doc].title;
}
$('#shelf').addEventListener('click',e=>{const t=e.target.closest('.thumb');if(t){closeSplit();switchDoc(t.dataset.doc)}});

/* switching documents, animated like macOS Stage Manager:
   the new document grows out of its thumbnail into the view, the old one shrinks into its new thumbnail */
function switchDoc(k){
  if(k===doc)return Promise.resolve();
  const V=$('#view'),from=document.querySelector(`.thumb[data-doc="${k}"]`)?.getBoundingClientRect(),vr=V.getBoundingClientRect();
  const old=DOCS[doc];old.top=V.scrollTop;old.left=V.scrollLeft;old.cur=cur;
  $('#doc-'+doc).hidden=true;const prev=doc;doc=k;const d=DOCS[k];$('#doc-'+k).hidden=false;
  $('#zl').textContent=Math.round(d.zoom*100)+'%';V.scrollTop=d.top;V.scrollLeft=d.left;cur=d.cur;
  renderShelf();trackPage();
  const anims=[];
  if(from&&V.animate){
    const sc=from.height/vr.height;
    anims.push(V.animate([{transform:`translate(${from.left-vr.left}px,${from.top-vr.top}px) scale(${sc})`,opacity:.4,borderRadius:'8px'},
      {transform:'none',opacity:1,borderRadius:'0'}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'}).finished);
    const t=document.querySelector(`.thumb[data-doc="${prev}"]`);
    if(t){const tr=t.getBoundingClientRect();
      anims.push(t.animate([{transform:`translate(${vr.left-tr.left}px,${vr.top-tr.top}px) scale(${vr.height/tr.height})`,opacity:0},
        {transform:'none',opacity:.85}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'}).finished)}
  }
  return Promise.all(anims);
}
function go(p){const far=Math.abs(p-cur)>3;cur=Math.max(1,Math.min(DOCS[doc].n,p));pageEl(doc,cur).scrollIntoView({block:'start',behavior:far?'auto':'smooth'})}  // long jumps skip the scroll animation so the pages in between are not drawn
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
// page counter follows the page under the top third of the view
function trackPage(){const y=$("#view").getBoundingClientRect().top+$("#view").clientHeight/2;let p=1;
  for(let i=1;i<=DOCS[doc].n;i++)if(pageEl(doc,i).getBoundingClientRect().top<=y)p=i;
  cur=p;const d=DOCS[doc];$('#pg').textContent='Page '+cur+' / '+d.n+(d.pl?` (p.${d.pl(cur)})`:'')}
$('#view').addEventListener('scroll',trackPage,{passive:true});
$('#left').addEventListener('scroll',e=>{const L=e.target;if(L===e.currentTarget&&(L.scrollLeft||L.scrollTop)){L.scrollLeft=0;L.scrollTop=0}},{passive:true});  // #left has overflow:hidden and no scrollbar: whatever scrolls it (a browser scrollIntoView), put it back

/* zoom (per document): buttons, or ctrl/⌘ + wheel and trackpad pinch; keeps the point under the cursor in place */
function setZoom(z,cx,cy){
  const V=$('#view'),P=$('#doc-'+doc),d=DOCS[doc],r=P.getBoundingClientRect(),vr=V.getBoundingClientRect();
  z=Math.max(.5,Math.min(4,z));if(z===d.zoom)return;
  const ax=cx??V.clientWidth/2,ay=cy??V.clientHeight/2;
  const fx=(ax-(r.left-vr.left))/r.width,fy=(ay-(r.top-vr.top))/r.height;
  d.zoom=z;P.style.width=(z*100)+'%';redrawNear();$('#zl').textContent=Math.round(z*100)+'%';
  const r2=P.getBoundingClientRect();
  V.scrollLeft+=(r2.left-vr.left)+fx*r2.width-ax;V.scrollTop+=(r2.top-vr.top)+fy*r2.height-ay;trackPage();
}
const zoom=()=>DOCS[doc].zoom;
$('#zin').onclick=()=>setZoom(zoom()*1.25);$('#zout').onclick=()=>setZoom(zoom()/1.25);$('#zfit').onclick=()=>setZoom(1);
$('#view').addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();
  const vr=$('#view').getBoundingClientRect();setZoom(zoom()*Math.exp(-Math.max(-100,Math.min(100,e.deltaY))*.004),e.clientX-vr.left,e.clientY-vr.top)},{passive:false});
let gz=1;  // Safari trackpad pinch
$('#view').addEventListener('gesturestart',e=>{e.preventDefault();gz=zoom()});
$('#view').addEventListener('gesturechange',e=>{e.preventDefault();setZoom(gz*e.scale)});
renderShelf();

/* the matching label in the slide drawing lights up too (default for every fact) */
// the box around what a group of a drawing really shows. getBBox would take a LaTeX label at the full width of its
// holder (600 units, see D.t), so labels are measured by their text and everything else by its own shape
function tightBox(g){const m=g.getScreenCTM().inverse();  // in g's own coordinates: the box is drawn inside g, which may sit in a moved panel (translate)
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  const add=r=>{if(!r.width&&!r.height)return;for(const [x,y] of [[r.left,r.top],[r.right,r.bottom]]){const p=new DOMPoint(x,y).matrixTransform(m);x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)}};
  g.querySelectorAll('*').forEach(e=>{const t=e.tagName.toLowerCase();
    if(t==='foreignobject'){const rg=document.createRange();rg.selectNodeContents(e.firstElementChild||e);for(const r of rg.getClientRects())add(r)}  // the label's text, not its 600-wide block
    else if(!e.closest('foreignObject')&&t!=='g'&&!e.classList.contains('hlbox'))add(e.getBoundingClientRect())});
  return x1<x0?g.getBBox():{x:x0,y:y0,width:x1-x0,height:y1-y0}}
function markDrawing(ref){
  document.querySelectorAll('svg .hlbox').forEach(r=>r.remove());
  if(!ref)return;
  document.querySelectorAll(`#s${si} svg .ref[data-ref="${ref}"]`).forEach(g=>{
    const b=tightBox(g),r=document.createElementNS('http://www.w3.org/2000/svg','rect');
    r.setAttribute('class','hlbox');r.setAttribute('rx',4);
    for(const [k,v] of Object.entries({x:b.x-4,y:b.y-3,width:b.width+8,height:b.height+6}))r.setAttribute(k,v);
    g.insertBefore(r,g.firstChild)});
}
/* clicking a fact (either side) highlights it on both sides */
async function pick(ref,from){
  active=ref;const groups=groupSources(srcOf(ref));
  if(from!=='paper'){
    if(groups.length>1)openSplit(groups);
    else{closeSplit();if(groups[0]&&groups[0].k!==doc)await switchDoc(groups[0].k)}  // facts with no source (generic schematics) keep the current page
  }
  showPage();
  document.querySelectorAll('ol.facts li').forEach(li=>{const on=li.dataset.ref===ref&&li.closest('.slide').id==='s'+si;
    li.classList.toggle('on',on);li.classList.toggle('showai',on);  // the clicked fact opens its working, others fold
    const h=li.querySelector('.how');if(h)h.textContent=on?'hide':'how?'});
  markDrawing(ref);
  if(from!=='paper'){if(groups.length===1){const m=document.querySelector('#view .mk.on');if(m){const V=$('#view'),vr=V.getBoundingClientRect(),r=m.getBoundingClientRect();V.scrollTo({left:V.scrollLeft+r.left-vr.left+r.width/2-V.clientWidth/2,top:V.scrollTop+r.top-vr.top+r.height/2-V.clientHeight/2,behavior:'smooth'})}}}  // scroll only the PDF view: scrollIntoView also scrolled #left (overflow hidden), cutting the page off with no way back
  else{const li=document.querySelector(`#s${si} ol.facts li[data-ref="${ref}"]`);li&&li.scrollIntoView({block:'nearest',behavior:'smooth'})}
}

/* ---- slide side: all slides in one scrolling column ---- */
/* A slide that fails (a broken file, a fact citing a place that is not in refs.js, an error while drawing) becomes an error card
   in its own place; the other slides render as usual. The rule check reports every failed slide. */
const slideErrors=[];
function failSlide(i,e){const s=SLIDES[i],msg=String(e&&e.message||e);slideErrors.push(`slide ${i+1} (${s.id||s.title}): ${msg}`);console.error('slide '+(i+1),e);
  SLIDES[i]={id:s.id,title:s.title||s.id||'',facts:[],svg:()=>'',foot:'',error:msg};
  return `<div class="bar">Slide ${i+1}</div><div class="slide" id="s${i}" data-i="${i}"><h2></h2><div class="slerr"><b>This slide could not be shown</b> (${s.id?'slides/'+s.id+'.js':'slide '+(i+1)})<pre></pre></div></div>`}
function slideHTML(s,i){si=i;  // D.ref numbers badges from SLIDES[si]
  if(s.error)throw new Error(s.error);
  for(const f of s.facts)for(const id of (f.src||[f.ref]))if(!REFS[id])throw new Error(`fact "${f.ref}" cites "${id}", which is not in refs.js`);
  const prop=typeof s.prop==='function'?s.prop():s.prop;
  return `<div class="bar">Slide ${i+1}<span class="aitag">AI-made · ${AI_MODEL}</span></div><div class="slide${s.wide?" wide":""}" id="s${i}" data-i="${i}"><div class="shead"><h2>${texify(s.title)}</h2>${prop?`<div class="propw"><button class="propbtn" type="button" aria-label="Message of this slide">Message</button><div class="sprop"><button class="pin" type="button" title="Pin: keep the message of every slide shown" aria-label="pin"></button>${texify(prop)}</div></div>`:''}</div>
   <div class="sbody"><div class="dgm">${s.svg()}</div>
   <ol class="facts">${factList().map(f=>`${f.group?`<li class="grp">${f.group}</li>`:''}<li data-ref="${f.ref}"><span class="n${f.n==='AI'||f.n==='?'?' nai':''}">${f.n}</span><span>${texify(f.html)}${f.xr?' '+xr(f.xr,''):''} ${f.html.includes('class="ai"')?'<button class="how" title="Show how this was worked out">how?</button>':''} <span class="pg">${[...new Set((f.src||[f.ref]).map(id=>{const r=REFS[id];return (d=>d.short+' p.'+(d.pl?d.pl(r.page):r.page))(DOCS[r.doc||MAIN])}))].join(', ')}</span></span></li>`).join('')}</ol></div>
   <div class="sfoot">${texify(s.foot)}</div></div>`}
/* Message of this slide: hidden by default (the drawing must be clear without it). Hovering the Message button under the title shows it
   as a bubble over the slide, without moving anything; the pin keeps the message of every slide shown in place (pushing the content
   down) until the pin is clicked again; every visit starts with the messages hidden. */
function setPropPin(on){document.documentElement.classList.toggle('proppin',on)}
document.addEventListener('click',ev=>{const b=ev.target.closest('.sprop .pin');if(b){ev.stopPropagation();setPropPin(!document.documentElement.classList.contains('proppin'))}});
/* Slide numbers in text are written as the slide's id in double braces, "slide {{b-path}}"; the engine puts in the slide's current
   number when the deck is shown, so inserting, deleting or moving slides never needs an edit of other slides. An id that is not a slide of this deck is reported by the check. */
const SNUM=/\{\{([a-z0-9]+(?:-[a-z0-9]+)+)\}\}/g;
function slideNums(t){return typeof t!=='string'||!t.includes('{{')?t:t.replace(SNUM,(m,id)=>{const k=SLIDES.findIndex(s=>s.id===id);
  if(k<0){slideErrors.push(`slide number: "{{${id}}}" is not a slide of this deck`);return m}return String(k+1)})}
function renderSlides(){
  SLIDES.forEach(s=>{['title','prop','foot'].forEach(k=>{s[k]=slideNums(s[k])});(s.facts||[]).forEach(f=>{f.html=slideNums(f.html)})});
  $('#slot').innerHTML=SLIDES.map((s,i)=>{try{return slideHTML(s,i)}catch(e){return failSlide(i,e)}}).join('');
  SLIDES.forEach((s,i)=>{si=i;if(s.error){const el=$('#s'+i);el.querySelector('h2').textContent=s.title;el.querySelector('pre').textContent=s.error;return}
    try{s.init&&s.init($('#s'+i))}catch(e){$('#s'+i).outerHTML=failSlide(i,e).replace(/^<div class="bar">.*?<\/div>/,'');const el=$('#s'+i);el.querySelector('h2').textContent=SLIDES[i].title;el.querySelector('pre').textContent=SLIDES[i].error}});  // interactive slides wire up their drag handles
  renderTex($('#slot'));placeKnobs(window.KNOBS||[]);window.KNOBS_PLACE=true;fillThumbs();   // knob rows under each drawing: one pass while every slide is awake
  si=0;setSlide(0);
  if(!/[?&]check/.test(location.search))setTimeout(sleepFar,800);
}
/* Slides far from the screen sleep: their height is kept, their content leaves the layout (display:none). Every change on the
   page (a knob, an animation frame, a message bubble) makes the browser lay the page out again, and with all slides awake that
   meant all of them: in a 139-slide reading about 25 ms a time, now only the few slides near the screen. A slide wakes up
   before it scrolls into view, and its formula leader lines are measured again. The rule check (?check) keeps every slide awake. */
function sleepFar(){if(!('IntersectionObserver' in window))return;
  let sc=$('#slot');while(sc&&sc!==document.body&&!/(auto|scroll)/.test(getComputedStyle(sc).overflowY))sc=sc.parentElement;
  const io=new IntersectionObserver(es=>{for(const e of es){const sl=e.target;
    if(e.isIntersecting){if(sl.classList.contains('asleep')){sl.classList.remove('asleep');sl.style.height='';fitEq(sl);placeKnobs((window.KNOBS||[]).filter(k=>sl.contains(k.svg)))}}
    else if(!sl.classList.contains('asleep')){sl.style.height=sl.offsetHeight+'px';sl.classList.add('asleep')}}},{root:sc&&sc!==document.body?sc:null,rootMargin:'200% 0px'});
  document.querySelectorAll('#slot .slide').forEach(sl=>io.observe(sl))}
// D.thumb frames: copy the finished drawing of the slide each one points to (without its knobs and source links)
function fillThumbs(){document.querySelectorAll('#slot .thumb').forEach(g=>{const k=DECK.slides.indexOf(g.dataset.go),here=g.closest('.slide'),pic=g.querySelector('.thumbpic');
  const src=k>=0&&document.querySelector(`#s${k} .dgm svg`);
  if(!src||src.closest('.slide')===here){slideErrors.push(`slide ${+here.dataset.i+1} (${SLIDES[+here.dataset.i].id}): thumbnail of "${g.dataset.go}", which is not a drawn slide of this deck`);pic.innerHTML='';return}
  const c=src.cloneNode(true);c.querySelectorAll('.knobs,.thumbpic > *').forEach(e=>e.remove());c.querySelectorAll('[data-ref]').forEach(e=>{e.removeAttribute('data-ref');e.classList.remove('ref')});
  pic.setAttribute('viewBox',src.getAttribute('viewBox'));pic.innerHTML=c.innerHTML;
  g.querySelector('title').textContent=`Open slide ${k+1}: ${SLIDES[k].title.replace(/\$/g,'')}`})}
// the slide under the top third of the view decides which frames the paper shows
function setSlide(i){
  if(i!==si){si=i;active=null;document.querySelectorAll('ol.facts li.on').forEach(li=>li.classList.remove('on'));markDrawing(null);closeSplit()}
  $('#sn').textContent=`Slide ${si+1} / ${SLIDES.length}`;
  $('#sprev').disabled=si===0;$('#snext').disabled=si===SLIDES.length-1;showPage();
  if(trail)trail.seen(si);
}
function trackSlide(){const y=innerHeight/3;let i=0;
  SLIDES.forEach((_,k)=>{if($('#s'+k).getBoundingClientRect().top<=y)i=k});if(i!==si)setSlide(i)}
$('#right').addEventListener('scroll',trackSlide,{passive:true});addEventListener('scroll',trackSlide,{passive:true});
/* moves: a thumbnail (D.thumb), a definition link, a line of the Contents bubble or the shelf scrolls quickly to the slide meant */
// the move is a fast scroll of the slide column to that slide (0.9 s whatever the distance), so the reader sees where it lies; on arrival its frame lights up briefly
const scroller=()=>{const r=$('#right');return r.scrollHeight>r.clientHeight+2?r:document.scrollingElement};
let moving=0;
const openSlide=(k,cls)=>{const t=$('#s'+k),sc=scroller(),from=sc.scrollTop;(t.previousElementSibling||t).scrollIntoView({block:'start'});const to=sc.scrollTop;sc.scrollTop=from;
  const id=++moving,t0=performance.now(),T=900,ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  const done=()=>{sc.scrollTop=to;setSlide(k);t.classList.remove('arrive');void t.offsetWidth;t.classList.add('arrive')};
  if(Math.abs(to-from)<2||/[?&]check/.test(location.search)){done();return}
  const step=now=>{if(id!==moving)return;const u=Math.min(1,(now-t0)/T);sc.scrollTop=from+(to-from)*ease(u);u<1?requestAnimationFrame(step):done()};requestAnimationFrame(step)};
/* ---- the reading trail: "↩ Back" and "Forward ↪" between the places the reader stayed at ----
   A place is a slide the reader stayed on for SETTLE ms (or left by a deliberate jump: a thumbnail, a definition link, Contents,
   the shelf). Reading on slide by slide moves the place along with the reader (a slide next to it, after STEP ms), so reading
   straight through never shows a button. Flipping quickly away (two or more slides) shows "↩ Back to slide n", the place left;
   after going back, "Forward to slide m ↪" returns to where the reader had got to, and so on, like a browser's history.
   Kept per tab and reading (sessionStorage). Esc = Back. */
var trail=(()=>{const SETTLE=15000,STEP=1500,MAX=40,K='trail:'+(DECK.key||location.pathname);
  let H=[],k=-1,tm=0,seenAt=-1,glow=null,hop=-1,hopF=-1;   // H: places (slide numbers), k: the place the reader belongs to; glow: {i,go} a thumbnail to light on return
  // hop: the slide a deliberate jump landed on; hopF: the slide that Back from such a jump returned to. While the reader is on it, Back (or Forward)
  // shows even when the two slides are neighbours: every jump by a click leaves a way back.
  try{const s=JSON.parse(sessionStorage.getItem(K)||'null');if(s&&Array.isArray(s.H)){H=s.H.filter(i=>i>=0&&i<SLIDES.length);k=Math.min(s.k,H.length-1)}}catch(e){}
  const far=(a,b)=>Math.abs(a-b)>1,save=()=>{try{sessionStorage.setItem(K,JSON.stringify({H,k}))}catch(e){}};
  const bar=$('#sn').parentElement,mk=id=>{const b=document.createElement('button');b.id=id;b.hidden=true;bar.appendChild(b);return b};
  const bb=mk('sback'),fb=mk('sfwd');
  const name=i=>`slide ${i+1}: ${SLIDES[i].title.replace(/\$/g,'')}`;
  const settle=i=>{if(k<0){H=[i];k=0}else if(!far(i,H[k]))H[k]=i;else{H=H.slice(0,k+1);H.push(i);k++;if(H.length>MAX){H.shift();k--}}save()};
  const backTo=()=>k<0?-1:far(si,H[k])?H[k]:k>0?H[k-1]:-1,fwdTo=()=>k>=0&&k<H.length-1?H[k+1]:-1;
  const paint=()=>{const b=backTo(),f=fwdTo();
    const sb=b>=0&&b!==si&&(far(b,si)||si===hop),sf=f>=0&&f!==si&&(far(f,si)||si===hopF);
    if(sb){const s=`↩ Back to slide ${b+1}`;if(bb.hidden||bb.textContent!==s){bb.textContent=s;bb.hidden=false}bb.title=`Back to ${name(b)} (Esc)`}else bb.hidden=true;
    if(sf){const s=`Forward to slide ${f+1} ↪`;if(fb.hidden||fb.textContent!==s){fb.textContent=s;fb.hidden=false}fb.title=`Forward to ${name(f)}`}else fb.hidden=true};
  const seen=i=>{if(i===seenAt){paint();return}seenAt=i;clearTimeout(tm);if(i!==hop)hop=-1;if(i!==hopF)hopF=-1;
    if(k<0)tm=setTimeout(()=>{settle(si);paint()},1500);   // first visit: where the page opens is the first place
    else tm=setTimeout(()=>{settle(si);paint()},far(i,H[k])?SETTLE:STEP);
    paint()};
  const lightThumb=i=>{if(!glow||glow.i!==i)return;const th=document.querySelector(`#s${i} .thumb[data-go="${glow.go}"]`);glow=null;
    if(th){th.classList.remove('thumbback');void th.getBoundingClientRect();th.classList.add('thumbback')}};
  const go=i=>{clearTimeout(tm);seenAt=i;openSlide(i);setTimeout(()=>lightThumb(i),950)};
  bb.onclick=()=>{if(si===hop&&k>0){k--;hopF=H[k];hop=-1;save();go(H[k]);return}
    const b=backTo();if(b<0)return;
    if(far(si,H[k])){H=H.slice(0,k+1);H.push(si)}else k--;   // left the place without settling: where the reader got to becomes "Forward"
    save();go(b)};
  fb.onclick=()=>{const f=fwdTo();if(f<0)return;if(si===hopF){hop=f;hopF=-1}k++;save();go(f)};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!bb.hidden&&!document.querySelector('#shelfLayer:not([hidden]),#xlayer.open'))bb.click()});
  // a deliberate jump: the slide the reader is on counts as a place at once
  const jump=(to,go_)=>{clearTimeout(tm);settle(si);glow=go_?{i:si,go:go_}:null;
    if(to!==H[k]){H=H.slice(0,k+1);H.push(to);k++;if(H.length>MAX){H.shift();k--}save()}hop=to;hopF=-1;   // the landing slide is a place of its own
    seenAt=to;openSlide(to);setTimeout(paint,950)};
  return {seen,jump}})();
const jumpTo=i=>trail.jump(Math.max(0,Math.min(SLIDES.length-1,i)));
$('#slot').addEventListener('click',e=>{const th=e.target.closest('.thumb');
  if(th){const k=DECK.slides.indexOf(th.dataset.go);if(k<0)return;const i=+th.closest('.slide').dataset.i;if(i!==si)setSlide(i);trail.jump(k,th.dataset.go);return}
  const h=e.target.closest('.how');
  if(h){const li=h.closest('li');li.classList.toggle('showai');h.textContent=li.classList.contains('showai')?'hide':'how?';return}
  const t=e.target.closest('[data-ref]');if(!t)return;
  const i=+t.closest('.slide').dataset.i;if(i!==si)setSlide(i);pick(t.dataset.ref,'slide')});
const goSlide=i=>$('#s'+Math.max(0,Math.min(SLIDES.length-1,i))).scrollIntoView({block:'start',behavior:'smooth'});
$('#sprev').onclick=()=>goSlide(si-1);$('#snext').onclick=()=>goSlide(si+1);
/* outline: DECK.chapters=[{h,title,at:'<slide id>'}], h:1 = part, h:2 = chapter (default), like markdown headings; the slides are the third level.
   A heading runs until the next heading of the same or a higher level. Hovering "Contents" at the top right of the slide bar fades in a bubble
   with the three-level outline; it floats over the page (absolute, inside the sticky bar), so the two panels keep their layout. */
(()=>{const H=(DECK.chapters||[]).map((c,k)=>({...c,h:c.h||2,i:DECK.slides.indexOf(c.at),k})).filter(c=>c.i>=0).sort((a,b)=>a.i-b.i||a.h-b.h||a.k-b.k);if(!H.length)return;
  let p=0,c=0;H.forEach((x,k)=>{const nx=H.slice(k+1).find(y=>y.h<=x.h);x.j=(nx?nx.i:SLIDES.length)-1;
    if(x.h===1){p++;c=0;x.num=`${p}`}else{c++;x.num=p?`${p}.${c}`:`${c}`}});
  const strip=t=>t.replace(/\$([^$]*)\$/g,'$1').replace(/\\[a-zA-Z]+/g,'').replace(/[{}^_]/g,'');
  const rows=[];H.forEach((x,k)=>{rows.push({...x,lvl:x.h});const nx=H[k+1],stop=nx?nx.i:SLIDES.length;
    for(let i=(nx&&nx.i===x.i?stop:x.i);i<stop;i++)rows.push({lvl:3,i,j:i,title:SLIDES[i].title})});
  const rng=r=>r.i===r.j?`${r.i+1}`:`${r.i+1}–${r.j+1}`;
  const nav=$('#sn').parentElement,w=document.createElement('div');w.className='toc';
  w.innerHTML=`<span class="toc-t">☰ Contents</span><div class="toc-b"><div class="toc-l">${rows.map(r=>`<div class="toc-r h${r.lvl}" data-i="${r.i}" data-j="${r.j}"${r.lvl===3?` title="${strip(r.title).replace(/"/g,'&quot;')}"`:''}><span class="toc-n">${r.lvl<3?r.num:''}</span><span class="toc-x">${texify(r.title)}</span><span class="toc-p">${rng(r)}</span></div>`).join('')}</div></div>`;
  nav.appendChild(w);renderTex(w);const b=w.querySelector('.toc-b'),L=w.querySelector('.toc-l');let tm=0;
  const mark=()=>w.querySelectorAll('.toc-r').forEach(e=>{const i=+e.dataset.i,j=+e.dataset.j;e.classList.toggle('on',e.classList.contains('h3')&&i===si);e.classList.toggle('cur',!e.classList.contains('h3')&&si>=i&&si<=j)});
  const fit=()=>{L.style.height=Math.max(160,innerHeight-w.getBoundingClientRect().bottom-34)+'px'};
  const open=()=>{clearTimeout(tm);mark();fit();w.classList.add('open');const on=L.querySelector('.toc-r.on');if(on&&!w.dataset.seen){L.scrollTop=Math.max(0,on.offsetTop-L.clientHeight/2);w.dataset.seen=1}};
  const shut=()=>{w.classList.remove('open');delete w.dataset.seen};
  addEventListener('resize',()=>{if(w.classList.contains('open'))fit()});
  w.querySelector('.toc-t').addEventListener('mouseenter',open);w.addEventListener('mouseleave',()=>{clearTimeout(tm);tm=setTimeout(shut,180)});b.addEventListener('mouseenter',()=>clearTimeout(tm));
  b.addEventListener('click',e=>{const r=e.target.closest('.toc-r');if(!r)return;jumpTo(+r.dataset.i);shut()});
})();
/* ---- definitions ----
   A deck with DECK.defs:true registers on each slide what that slide first defines: concept:'…', terms:[{name, forms:[…], mean}],
   symbols:[{tex, mean, orig:{<doc>:'<TeX in that paper>'}}], recaps:['<reading>/<slide id>'] (recap slides). The engine then
   (1) hangs a hover bubble on every registered symbol and term on the slides: what it means, where it is defined (click: go there,
       "Back" returns), how each source paper writes it, and for a recap slide the other reading that explains the mechanism;
   (2) adds "Smith 2020: δ → d" to a fact's source label when that fact uses a symbol the cited paper writes differently;
   (3) under ?check reports: a symbol in a formula that is neither registered on this or an earlier slide nor upright in
       basic-words.js; an all-capital abbreviation that is neither a registered term form nor in basic-words.js; a registered
       term used before its slide (unless that slide lists the term's name in ahead:[…], i.e. only names it and points ahead to the
       definition slide); a symbol or term form registered twice. Upright symbols come from basic-words.js;
       every italic symbol must be registered by this deck. Other readings define nothing here. */
var DEF=(()=>{const on=!!DECK.defs,B=typeof BASIC_WORDS!=='undefined'?BASIC_WORDS:{units:[],functions:[],constants:[],acronyms:[]};
  const norm=s=>String(s).replace(/\s+/g,'').replace(/_\{([^{}\\])\}/g,'_$1');
  const GREEK=new Set('alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi varpi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega hbar ell uppi'.split(' '));
  const FUNCS=new Set('sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh exp log ln lg max min sup inf lim det dim ker arg deg gcd Pr'.split(' '));
  const ACC=new Set('mathbf mathit boldsymbol bm vec hat bar tilde dot ddot widehat widetilde overline mathcal mathbb mathsf mathfrak'.split(' '));
  // scan one TeX string into symbol tokens {s,e,t}: a letter, a Greek letter, \mathrm{x}, \hat{x}… with its subscript; also function names and upright words
  const scan=tex=>{const out=[],n=tex.length;
    const grp=j=>{let d=0;for(let k=j;k<n;k++){if(tex[k]==='\\'){k++;continue}if(tex[k]==='{')d++;else if(tex[k]==='}'){d--;if(!d)return k+1}}return n};
    const cmd=j=>{const m=/^\\([a-zA-Z]+|.)/.exec(tex.slice(j));return m?m[1]:''};
    const sp=j=>{while(tex[j]===' ')j++;return j};
    const sub=j=>{let k=sp(j);if(tex[k]!=='_')return j;k=sp(k+1);if(tex[k]==='{')return grp(k);
      if(tex[k]==='\\'){const c=cmd(k);let e=k+1+c.length;if(/^(mathrm|text|rm|mathit|mathbf)$/.test(c)){e=sp(e);if(tex[e]==='{')e=grp(e)}return e}return k+1};
    let i=0;while(i<n){const ch=tex[i];
      if(ch==='\\'){const c=cmd(i);let e=i+1+c.length;
        if(/^html(Class|Data|Id|Style)$/.test(c)){e=sp(e);if(tex[e]==='{')e=grp(e);i=e;continue}             // skip the attribute argument
        if(/^(begin|end|color|textcolor|colorbox|hspace|vspace|kern|mkern|rule)$/.test(c)){e=sp(e);if(tex[e]==='{')e=grp(e);i=e;continue}   // environment names, colours, spaces: not symbols
        if(/^(text|textrm|textit|textbf|mbox)$/.test(c)){e=sp(e);if(tex[e]==='{'){const g=grp(e);if(tex.slice(e+1,g-1).trim()==='π')out.push({s:i,e:g,t:'\\uppi'});e=g}i=e;continue}
        if(c==='mathrm'||c==='operatorname'){e=sp(e);if(tex[e]==='{'){const g=grp(e),inner=tex.slice(e+1,g-1).trim();
            if(/^[A-Za-z]$/.test(inner)){const se=sub(g);out.push({s:i,e:se,t:tex.slice(i,se)});i=se}else{out.push({s:i,e:g,t:tex.slice(i,g),word:inner});i=g}continue}i=e;continue}
        if(ACC.has(c)){e=sp(e);if(tex[e]==='{'){const g=grp(e),se=sub(g);out.push({s:i,e:se,t:tex.slice(i,se)});i=se;continue}i=e;continue}
        if(GREEK.has(c)||/^var[A-Z][a-z]+$/.test(c)){const se=sub(e);out.push({s:i,e:se,t:tex.slice(i,se)});i=se;continue}
        if(FUNCS.has(c)){out.push({s:i,e,t:'\\'+c,fn:1});i=e;continue}
        i=e;continue}
      if(/[A-Za-z]/.test(ch)){const se=sub(i+1);out.push({s:i,e:se,t:tex.slice(i,se)});i=se;continue}
      i++}
    return out};
  // the registers
  const SYM=[],sym={},TERM=[],term={},dup=[];
  const acKey=f=>/^[A-Z0-9][A-Z0-9-]+$/.test(f)?f:f.toLowerCase();
  // family:true on an indexed symbol (tex 'x_j') registers the whole family x_1, x_2, x_{n-k}, ...: one meaning, "entry number j of x";
  // a member registered on its own (e.g. 'X_c' with another meaning) takes precedence. pattern:'[IXYZ]+' on a term makes every
  // all-capital word that matches it in full an instance of that term (e.g. Pauli strings such as ZZII), so the check accepts it.
  const fam={},PAT=[];
  const baseOf=k=>{const m=/^(\\[a-zA-Z]+(?:\{[^{}]*\})?|[A-Za-z])_/.exec(k);return m?m[1]:null};
  if(on)SLIDES.forEach((s,i)=>{(s.symbols||[]).forEach(x=>{const k=norm(x.tex);if(sym[k]!==undefined)dup.push(`symbol $${x.tex}$ is registered on slide ${SYM[sym[k]].i+1} and on slide ${i+1}: one symbol, one meaning, one place`);else{sym[k]=SYM.length;SYM.push({...x,i,k});
      if(x.family){const b=baseOf(k);if(!b)dup.push(`symbol $${x.tex}$ on slide ${i+1} is marked family but has no subscript`);else if(fam[b]!==undefined)dup.push(`symbol family of $${b}$ is registered on slide ${SYM[fam[b]].i+1} and on slide ${i+1}`);else fam[b]=sym[k]}}});
    (s.terms||[]).forEach(x=>{const n=TERM.length;TERM.push({...x,i});if(x.pattern)PAT.push({rx:new RegExp('^(?:'+x.pattern+')$'),n});(x.forms&&x.forms.length?x.forms:(x.pattern?[]:[x.name])).forEach(f=>{const k=acKey(f);
      if(term[k]!==undefined)dup.push(`term "${f}" is registered on slide ${TERM[term[k]].i+1} and on slide ${i+1}`);else term[k]=n})})});
  const look=k=>{if(sym[k]!==undefined)return sym[k];const b=baseOf(k);return b&&fam[b]!==undefined?fam[b]:undefined};
  const lookTerm=a=>{if(term[a]!==undefined)return term[a];const p=PAT.find(p=>p.rx.test(a));return p?p.n:undefined};
  const basicSym=new Set([...B.constants.map(x=>norm(x.tex)),...B.functions.map(x=>norm(x.tex))]),units=new Set(B.units),acr=new Set(B.acronyms.map(x=>x.tex));
  const unitOf=w=>w.replace(/\\mu\s*/g,'µ').replace(/\s+/g,'');
  // (1) math: wrap registered symbols so KaTeX marks them (data-sym)
  const wrapTex=tex=>{if(!SYM.length)return tex;let out='',p=0;for(const k of scan(tex)){const j=look(norm(k.t));if(j===undefined)continue;
      out+=tex.slice(p,k.s)+`{\\htmlData{sym=${j}}{${tex.slice(k.s,k.e)}}}`;p=k.e}return out+tex.slice(p)};   // braced, so that \hat x, x^2, \frac\varepsilon2 keep their argument
  // (1) words: wrap registered term forms in text (also inside drawings), skipping formulas, links, buttons and source labels
  const forms=Object.keys(term).sort((a,b)=>b.length-a.length);
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const RX=forms.length?new RegExp('(?<![\\w-])('+forms.map(esc).join('|')+')(?![\\w-])','gi'):null;
  const skip=n=>!n.parentElement||n.parentElement.closest('.katex,a,button,.pg,.defw,.kv,script,style,title,.defbub,.n,.thumbpic,.xref');  // cards of other readings speak their reading's language
  const wrapText=root=>{if(!RX)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];let n;
    while(n=w.nextNode()){if(skip(n))continue;RX.lastIndex=0;if(RX.test(n.textContent))L.push(n)}
    for(const n of L){const s=n.textContent,svg=n.parentElement.namespaceURI==='http://www.w3.org/2000/svg',frag=document.createDocumentFragment();let p=0,m;RX.lastIndex=0;
      while(m=RX.exec(s)){const f=m[1],j=term[term[f]!==undefined?f:f.toLowerCase()];if(j===undefined)continue;
        frag.append(s.slice(p,m.index));const el=svg?document.createElementNS('http://www.w3.org/2000/svg','tspan'):document.createElement('span');el.setAttribute('class','defw');el.dataset.term=j;el.textContent=f;frag.append(el);p=m.index+f.length}
      frag.append(s.slice(p));n.replaceWith(frag)}};
  // (2) source labels: "Smith 2020: δ → d"
  const K=t=>katex.renderToString(t,{throwOnError:false,strict:false,macros:{'\\uppi':'\\text{π}'}});
  const decorate=()=>{if(!SYM.some(x=>x.orig))return;document.querySelectorAll('#slot ol.facts li[data-ref]').forEach(li=>{const i=+li.closest('.slide').dataset.i,f=(SLIDES[i].facts||[]).find(f=>f.ref===li.dataset.ref);if(!f)return;
      const docs=new Set((f.src||[f.ref]).map(id=>REFS[id]&&(REFS[id].doc||MAIN)).filter(Boolean)),used=new Set();li.querySelectorAll('.tex').forEach(e=>scan(e.dataset.tex||'').forEach(k=>used.add(norm(k.t))));
      const notes=[];used.forEach(k=>{const j=look(k);if(j===undefined||!SYM[j].orig)return;for(const d of docs)if(SYM[j].orig[d])notes.push(`${DOCS[d]?DOCS[d].short:d}: ${K(SYM[j].orig[d])} → ${K(SYM[j].tex)}`)});
      const pg=li.querySelector('.pg');if(notes.length&&pg&&!pg.dataset.orig){pg.dataset.orig=1;pg.insertAdjacentHTML('afterend',' <span class="pgorig">'+notes.map(n=>`<span>${n}</span>`).join(' · ')+'</span>')}})};   // its own span, wrapping between notes: inside the one-line .pg a long note widened the whole slide (2026-12-03, qldpc-primer slide 46)
  // the bubble: appears after the pointer rests 0.3 s; stays while the pointer is on it
  let bub=null,tm=0,cur=null;
  const hide=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(bub)bub.classList.remove('on');cur=null},250)};
  const show=el=>{const sl=el.closest('.slide'),here=sl?+sl.dataset.i:si;let head,x;
    if(el.dataset.sym!==undefined){x=SYM[+el.dataset.sym];head=K(x.tex)}else{x=TERM[+el.dataset.term];head=`<b>${x.name}</b>`}
    if(!bub){bub=document.createElement('div');bub.className='defbub';document.body.appendChild(bub);bub.addEventListener('mouseenter',()=>clearTimeout(tm));bub.addEventListener('mouseleave',hide)}
    const D_=SLIDES[x.i],where=x.i===here?'Defined on this slide':`<a class="defgo" data-go="${x.i}" href="#">Defined on slide ${x.i+1}: ${texify(D_.title)} ›</a>`;
    const orig=x.orig?Object.entries(x.orig).map(([d,t])=>`<div class="deforig">${DOCS[d]?DOCS[d].short:d} writes ${K(t)}</div>`).join(''):'';
    const mech=(D_.recaps||[]).map(r=>`<div class="defmech">Mechanism explained in ${xr(r,'')}</div>`).join('');
    bub.innerHTML=`<div class="defhead">${head}</div><div class="defmean">${texify(x.mean||'')}</div>${orig}<div class="defwhere">${where}</div>${mech}`;
    renderTex(bub);if(typeof XR!=='undefined'&&XR.fillIn)XR.fillIn();
    const r=el.getBoundingClientRect();bub.style.left=Math.max(8,Math.min(innerWidth-bub.offsetWidth-8,r.left))+'px';
    const below=r.bottom+8+bub.offsetHeight<innerHeight;bub.style.top=(below?r.bottom+6:r.top-bub.offsetHeight-6)+'px';bub.classList.add('on');cur=el};
  document.addEventListener('mouseover',e=>{if(!on||!e.target.closest)return;const el=e.target.closest('[data-sym],[data-term]');if(!el)return;if(el===cur){clearTimeout(tm);return}clearTimeout(tm);tm=setTimeout(()=>show(el),300)});
  document.addEventListener('mouseout',e=>{if(!on||!e.target.closest)return;if(e.target.closest('[data-sym],[data-term]'))hide()});
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.defgo');if(!a)return;e.preventDefault();const k=+a.dataset.go,i=si;
    if(bub)bub.classList.remove('on');trail.jump(k)});
  // (3) check
  const ahead=(i,x)=>(SLIDES[i].ahead||[]).includes(x.name);   // a term only named before its definition slide: the bubble points ahead to the definition
  // DECK.contentChecks:false turns off the content rules: the definition check here and the referring-words check below.
  // The bubbles still work.
  const check=()=>{if(DECK.contentChecks===false)return;const bad=new Set(dup),txt=new Set();
    document.querySelectorAll('#slot .slide').forEach(sl=>{const i=+sl.dataset.i,nm=`slide ${i+1} (${SLIDES[i].id})`;
      sl.querySelectorAll('.tex').forEach(e=>{if(e.closest('.thumbpic'))return;for(const k of scan(e.dataset.tex||e.textContent)){const key=norm(k.t);
        if(k.word!==undefined){if(units.has(unitOf(k.word))||basicSym.has(key)||look(key)!==undefined)continue;bad.add(`${nm}: upright word $${k.t}$ is neither a unit nor a function in basic-words.js nor registered`);continue}
        if(basicSym.has(key))continue;const j=look(key);
        if(j===undefined)bad.add(`${nm}: symbol $${k.t}$ is not defined: register it on the slide that introduces it (italic symbols are never in basic-words.js)`);
        else if(SYM[j].i>i)bad.add(`${nm}: symbol $${k.t}$ is used before slide ${SYM[j].i+1}, where it is defined`)}});
      const w=document.createTreeWalker(sl,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.parentElement||n.parentElement.closest('.katex,.pg,.thumbpic,.xref,a.xrl,.aitag'))continue;
        for(const m of n.textContent.matchAll(/(?<![\w-])([A-Z][A-Z0-9]*[A-Z][A-Z0-9]*)(?![\w-])/g)){const a=m[1];if(acr.has(a))continue;const j=lookTerm(a);
          if(j===undefined)bad.add(`${nm}: abbreviation "${a}" is not defined: register it as a term form on the slide that introduces it, or ask the reader to add it to basic-words.js`);
          else if(TERM[j].i>i&&!ahead(i,TERM[j]))bad.add(`${nm}: "${a}" is used before slide ${TERM[j].i+1}, where it is defined: rephrase, or list the term in this slide's ahead:[…] if it is only named here as a pointer to its definition slide`)}
        // a symbol written as plain text (f1, h2, x3: one or two letters glued to digits) escapes both the formula check above and the
        // bubble; it must become a formula ($f_1$, then registered) or be spelled out ("face 1").
        const cited=n.textContent.replace(/\b(?:Eqs?|Figs?|Tables?|Secs?|Refs?)\.?\s*[A-Z]?\d+[a-z]?(?:\s*(?:,|and|–|-)\s*[A-Z]?\d+[a-z]?)*/g,' ');   // "Eq. S1", "Figs. S3, S4": a paper's own labels, not symbols
        for(const m of cited.matchAll(/(?<![\w-])([A-Za-z]{1,2}\d+)(?![\w-])/g)){const a=m[1];if(acr.has(a)||units.has(a)||lookTerm(a)!==undefined)continue;
          txt.add(`${nm}: "${a}" in plain text looks like a symbol, which the definition check and the hover bubble cannot see: write it as a formula ($${a.replace(/(\d+)$/,'_{$1}')}$) and register it, or spell it out in words`)}}
      sl.querySelectorAll('.defw').forEach(e=>{const x=TERM[+e.dataset.term];if(x&&x.i>i&&!ahead(i,x))bad.add(`${nm}: term "${e.textContent}" is used before slide ${x.i+1}, where it is defined: rephrase, or list the term in this slide's ahead:[…] if it is only named here as a pointer to its definition slide`)})});
    slideErrors.push(...[...bad].map(s=>'definitions: '+s),...[...txt].map(s=>'symtext: '+s))};   // symtext: older slides can be listed in the deck's symtext-debt.txt
  const init=()=>{if(!on)return;const slot=document.querySelector('#slot');wrapText(slot);decorate();
    new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(x=>{if(x.nodeType===1&&!x.closest('.defw,.defbub'))wrapText(x)})}).observe(slot,{childList:true,subtree:true});
    if(/[?&]check/.test(location.search))check()};
  return {on,wrapTex,scan,init,SYM,TERM}})();
/* ---- cross-reading references ----
   D.xref cards and xr() links carry data-xr="<reading>/<slide id>". A click opens that reading in a layer over this page
   (an iframe at ../<reading>/index.html?embed#go=<slide id>); "Back" or Esc closes it and this page is exactly as it was.
   A link clicked inside the layer replaces the layer's page and "Back" steps back one at a time. Embedded pages hand their
   cross-reading clicks to the page that holds the layer. Under ?check every reference is verified against the other deck.js. */
const XR=(()=>{const embed=/[?&]embed\b/.test(location.search),here=location.pathname.replace(/\/[^/]*$/,'').split('/').pop();
  const get=u=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('GET',location.protocol==='file:'?u:u+(u.includes('?')?'&':'?')+'t='+Date.now());  // XHR, not fetch: check.sh renders from file://, where fetch is refused
    x.onload=()=>x.status===200||(x.status===0&&x.responseText)?ok(x.responseText):no(new Error(u+': '+x.status));x.onerror=()=>no(new Error(u+': unreadable'));x.send()});
  let shelf=null;const projects=()=>shelf||(shelf=get('../projects.js').then(s=>new Function(s+';return PROJECTS')()).catch(()=>[]));
  const decks={},deckOf=dir=>decks[dir]||(decks[dir]=get(`../${dir}/deck.js`).then(s=>new Function(s.replace(/^\s*const\s+DECK\s*=/m,'var DECK=')+';return DECK')()));
  const titles={},titleOf=ref=>{const[dir,id]=ref.split('/');return titles[ref]||(titles[ref]=get(`../${dir}/slides/${id}.js`).then(s=>{const m=s.match(/title:\s*(['`"])((?:\\.|(?!\1).)*)\1/);return m?m[2].replace(/\\\\/g,'\\').replace(/\\'/g,"'"):id}).catch(()=>id))};
  const tabOf=async dir=>((await projects()).find(p=>p.dir===dir)||{}).tab||dir;
  const name=async ref=>{const[dir,id]=ref.split('/'),d=await deckOf(dir).catch(()=>null),k=d?d.slides.indexOf(id):-1;return `${await tabOf(dir)} · slide ${k+1}: ${await titleOf(ref)}`};
  // fill: empty xr() links and the title placeholder in cards get "<tab> · slide n: <title>"
  const fill=()=>document.querySelectorAll('a.xrl[data-xr],[data-xrname]').forEach(async el=>{const ref=el.dataset.xr||el.dataset.xrname;
    if(el.matches('a.xrl')&&el.textContent.trim()!=='↗')return;const n=await name(ref);const t=n.replace(/\[\[([^|\]]+)\|[^\]]*\]\]/g,'$1').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
    el.innerHTML=(el.matches('a.xrl')?'↗ ':'')+t.replace(/\$([^$]+)\$/g,'<span class="tex">$1</span>');renderTex(el)});   // titles of other readings: their TeX rendered, their [[…]] marks reduced to the words
  // the layer
  let layer=null;const stack=[];
  const show=async()=>{const ref=stack[stack.length-1],[dir,id]=ref.split('/');
    if(!layer){layer=document.createElement('div');layer.id='xlayer';layer.innerHTML=`<div class="xbar"><button class="btn xback"></button><b class="xwhere"></b><button class="btn xhome" hidden></button><a class="xtab" target="_blank" rel="noopener">Open in its own tab ↗</a></div><iframe class="xframe" title="Another reading"></iframe>`;
      document.body.appendChild(layer);layer.querySelector('.xback').onclick=back;layer.querySelector('.xhome').onclick=()=>{stack.length=0;close()}}
    const mine=`${DECK.title} · slide ${si+1}`;
    const short=async r=>{const[d,i]=r.split('/'),dk=await deckOf(d).catch(()=>null);return `${await tabOf(d)} · slide ${dk?dk.slides.indexOf(i)+1:'?'}`};
    layer.querySelector('.xback').textContent=stack.length>1?`↩ Back to ${await short(stack[stack.length-2])} (Esc)`:`↩ Back to ${mine} (Esc)`;
    const home=layer.querySelector('.xhome');home.hidden=stack.length<2;home.textContent=`↩↩ Back to ${mine}`;
    layer.querySelector('.xwhere').textContent=await name(ref);layer.querySelector('.xtab').href=`../${dir}/index.html#go=${id}`;
    layer.querySelector('.xframe').src=`../${dir}/index.html?embed#go=${encodeURIComponent(id)}`;
    layer.classList.add('open');document.documentElement.classList.add('xopen')};
  const close=()=>{if(!layer)return;layer.classList.remove('open');document.documentElement.classList.remove('xopen');layer.querySelector('.xframe').src='about:blank'};
  const back=()=>{stack.pop();stack.length?show():close()};
  const open=ref=>{if(embed){parent.postMessage({xr:ref},'*');return}stack.push(ref);show()};
  addEventListener('message',e=>{if(e.data&&typeof e.data.xr==='string'&&layer&&e.source===layer.querySelector('.xframe').contentWindow){stack.push(e.data.xr);show()}});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&layer&&layer.classList.contains('open')){e.stopImmediatePropagation();back()}},true);
  document.addEventListener('click',e=>{const a=e.target.closest('[data-xr]');if(!a)return;e.preventDefault();e.stopPropagation();open(a.dataset.xr)},true);
  // check: the reading is on the shelf, the slide is in its slides list, and it is not this reading
  const check=async()=>{const refs=[...new Set([...document.querySelectorAll('#slot [data-xr]')].map(e=>e.dataset.xr))].concat(SLIDES.flatMap(s=>(s.facts||[]).map(f=>f.xr).filter(Boolean)));
    const P=await projects();
    for(const ref of new Set(refs)){const[dir,id]=ref.split('/');
      if(!dir||!id){slideErrors.push(`cross-reading reference "${ref}" is not "<reading>/<slide id>"`);continue}
      if(dir===here){slideErrors.push(`cross-reading reference "${ref}" points into this reading: use D.thumb for slides of the same reading`);continue}
      if(!P.some(p=>p.dir===dir)){slideErrors.push(`cross-reading reference "${ref}": reading "${dir}" is not on the shelf (projects.js)`);continue}
      const d=await deckOf(dir).catch(()=>null);if(!d||!d.slides.includes(id))slideErrors.push(`cross-reading reference "${ref}": "${id}" is not a slide of ${dir} (its deck.js slides list)`)}};
  let checked=Promise.resolve();
  const init=()=>{fill();if(/[?&]check/.test(location.search))checked=check();XR.checked=checked};
  return {embed,init,checked,open,fillIn:fill}})();
renderSlides();XR.init();DEF.init();
/* link straight to slides: index.html#<slide id or number>[,<more>…] opens the first one and outlines every listed slide as new.
   AI hands these links over after making slides, e.g. #pa-01-trap-power-demand,pa-02-damage-ceilings; numbers (#86) also work but shift when slides are inserted. */
const hashGo=()=>/^go=/.test(decodeURIComponent(location.hash.slice(1)).trim());  // #go=<slide id>: just open there (the shelf's links), no "new" outline
const hashSlides=()=>{const h=decodeURIComponent(location.hash.slice(1)).trim().replace(/^go=/,'');if(!h)return [];
  return h.split(/[,\s]+/).map(t=>/^\d+$/.test(t)?+t-1:DECK.slides.indexOf(t)).filter(i=>i>=0&&i<SLIDES.length)};
const goHash=()=>{const L=hashSlides();if(!L.length)return false;
  document.querySelectorAll('.slide.fresh').forEach(e=>e.classList.remove('fresh'));if(!hashGo())L.forEach(i=>$('#s'+i).classList.add('fresh'));
  const jump=()=>{const e=$('#s'+L[0]);(e.previousElementSibling||e).scrollIntoView({block:'start'});setSlide(L[0])};jump();setTimeout(jump,300);setTimeout(jump,1000);
  if(hashGo())history.replaceState(null,'',location.pathname+location.search);  // a shelf jump is used once; a refresh then returns to where the reader is
  return true};
addEventListener('hashchange',goHash);
/* after a refresh, both sides come back to where the reader was (this browser only) */
let hashUsed=false;  // the link in the address bar was already followed once in this browser: a refresh restores the place instead
(()=>{if(/[?&]check/.test(location.search)||XR.embed)return;  // embedded in another reading's layer: leave this reading's remembered place alone
  const K=DECK.key||'reading-view',R=$('#right'),V=$('#view');let st=null,moved=false;
  try{st=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
  const save=()=>{if(XR.embed)return;try{localStorage.setItem(K,JSON.stringify({r:R.scrollTop,w:scrollY,doc,z:DOCS[doc].zoom,v:V.scrollTop,vl:V.scrollLeft,s:SLIDES[si]&&SLIDES[si].id,h:location.hash,at:Date.now()}))}catch(e){}};
  hashUsed=!!(st&&location.hash&&st.h===location.hash);
  const linked=hashSlides().length>0&&!hashUsed;  // a link to slides wins over the remembered slide position, but only the first time: refreshing the same link keeps the reader's place
  const apply=()=>{if(!st||moved)return;if(!linked){R.scrollTop=st.r||0;scrollTo(0,st.w||0)}
    if(st.z&&Math.abs(st.z-DOCS[doc].zoom)>.01)setZoom(st.z);V.scrollTop=st.v||0;V.scrollLeft=st.vl||0;trackSlide();trackPage()};
  if(st){if(st.doc&&DOCS[st.doc]&&st.doc!==doc)switchDoc(st.doc);apply();setTimeout(apply,900)}  // second pass once PDF pages have their real shape
  let t=0;const later=()=>{clearTimeout(t);t=setTimeout(save,250)};
  ['wheel','touchstart','keydown','mousedown'].forEach(e=>addEventListener(e,()=>{moved=true},{passive:true,once:true}));
  R.addEventListener('scroll',later,{passive:true});V.addEventListener('scroll',later,{passive:true});addEventListener('scroll',later,{passive:true});addEventListener('pagehide',save);
})();
if(!/[?&]check/.test(location.search)&&!hashUsed)goHash();
/* ---- rule check: every number on a drawing or readout is either clickable to its source ([data-ref]) or marked AI ---- */
/* the rule check can be limited to some slides: ?check&only=id1,id2 (engine/check.sh sends the slides that changed since they last
   passed). Loading, the definitions and the PDF page counts are always checked for the whole reading. */
const CHECK_ONLY=(()=>{const m=location.search.match(/[?&]only=([^&]*)/);return m?new Set(decodeURIComponent(m[1]).split(',').filter(Boolean)):null})();
const inScope=sl=>!CHECK_ONLY||!!(sl&&CHECK_ONLY.has(SLIDES[+sl.dataset.i].id));
function numberCheck(){
  const NUM=/\d*\.?\d+\s*(°|%|mm|µm|μm|nm|cm|MHz|kHz|Hz|mrad|rad|ms|µs|μs|ns|m\b|s\b|\/mm|mm⁻¹|grooves)|\d+\.\d+/;
  const ok=el=>el.closest('[data-ref],.ai,.aiv,.aitag,ol.facts,h2,.bar,.axis,.thumb,.xref,.xrl');  // .axis: tick labels are a scale, not claims
  const aiNext=n=>{let x=n.nextSibling;while(x&&x.nodeType===3&&!x.textContent.trim())x=x.nextSibling;return x&&x.nodeType===1&&x.classList.contains('aitg')};
  const bad=[];
  document.querySelectorAll('#slot .slide').forEach((sl,i)=>{if(!inScope(sl))return;
    // svg labels: each <text> / foreignObject is one label
    sl.querySelectorAll('svg text, svg foreignObject').forEach(el=>{if(el.closest('foreignObject')!==el&&el.tagName!=='text')return;
      const txt0=el.tagName==='text'?el.textContent:[...el.querySelectorAll('div')].slice(0,1).map(d=>{const c=d.cloneNode(true);c.querySelectorAll('.katex-mathml').forEach(m=>m.remove());return c.textContent})[0]||'',txt=txt0.replace(/§\s*[\d.]+/g,'');
      if(NUM.test(txt)&&!ok(el)&&!txt.includes('(AI)'))bad.push(`slide ${i+1}: "${txt.trim()}"`)});
    // html outside the fact list (readouts, foot): text nodes and KaTeX blocks
    const walk=document.createTreeWalker(sl,NodeFilter.SHOW_TEXT);let n;
    while(n=walk.nextNode()){const p=n.parentElement;if(p.closest('svg,.katex-mathml'))continue;
      const k=p.closest('.katex'),seg=k||n,txt=k?(()=>{const c=k.cloneNode(true);c.querySelectorAll('.katex-mathml').forEach(m=>m.remove());return c.textContent})():n.textContent.replace(/§\s*[\d.]+/g,'');
      if(NUM.test(txt)&&!ok(p)&&!aiNext(seg))bad.push(`slide ${i+1}: "${txt.trim()}"`)}
  });
  return [...new Set(bad)]}
// rule check 2: a source panel must hold every page of its PDF; check-numbers.sh also checks DOCS.n against the real page count
function pdfCheck(){const bad=[],ids=Object.keys(REFS).filter(id=>REFS[id].page);pdfQuiet=true;
  for(const k of Object.keys(DOCS)){const id=ids.find(i=>(REFS[i].doc||MAIN)===k);if(!id)continue;
    openSplit(groupSources([id]),1);const n=document.querySelectorAll('#split .pane .pstage').length;if(n!==DOCS[k].n)bad.push(`${k}: source panel shows ${n} of ${DOCS[k].n} pages`)}
  closeSplit();pdfQuiet=false;return bad}
// rule check 3 (lines start with "layout:"): in the first state and after every knob is moved, no two labels of a drawing overlap,
// no label touches a knob row, and none leaves the drawing; every knob changes something on its slide; every source badge can be reached by a click.
function layoutCheck(){
  const seen=new Set(),bad={add(m){const k=m.replace(/ \[with .*$/,'');if(!seen.has(k)){seen.add(k);out.push(m)}}},out=[],name=sl=>{const i=+sl.dataset.i;return `layout: slide ${i+1} (${SLIDES[i].id||SLIDES[i].title}):`};
  const shown=el=>{for(let x=el;x&&x.nodeType===1&&!x.classList.contains('slide');x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return false}return true};
  const words=el=>{const c=el.cloneNode(true);c.querySelectorAll('.katex-mathml').forEach(m=>m.remove());return c.textContent.replace(/\s+/g,' ').trim().slice(0,40)};
  // an HTML label is measured by its words (the union of its text runs), not by its container, which is as wide as the drawing
  const box=el=>{if(el.tagName==='text')return el.getBoundingClientRect();let l=1e9,t=1e9,r=-1e9,b=-1e9;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),g=document.createRange();let n;
    while(n=w.nextNode()){if(!n.textContent.trim()||n.parentElement.closest('.katex-mathml'))continue;g.selectNodeContents(n);for(const q of g.getClientRects()){if(q.width<.5||q.height<.5)continue;l=Math.min(l,q.left);t=Math.min(t,q.top);r=Math.max(r,q.right);b=Math.max(b,q.bottom)}}
    return r<l?el.getBoundingClientRect():{left:l,top:t,right:r,bottom:b,width:r-l,height:b-t}};
  const labels=svg=>[...svg.querySelectorAll('text, foreignObject')].filter(el=>!el.closest('.knobs,.thumbpic,.xref')&&!(el.tagName==='text'&&el.closest('foreignObject'))&&shown(el))
    .map(el=>({el,t:words(el),r:box(el)})).filter(o=>o.t&&o.r.width>1&&o.r.height>1)
    .concat([...svg.querySelectorAll('.thumb,.xref')].filter(shown).map(el=>({el,t:el.classList.contains('xref')?`cross-reading card ${el.dataset.xr}`:`thumbnail of ${el.dataset.go}`,r:el.lastElementChild.getBoundingClientRect()})));   // a thumbnail is a box like any label: its last child is the rectangle over frame and label
  const drawing=(svg,state)=>{const sl=svg.closest('.slide');if(!sl)return;const L=labels(svg),f=svg.getBoundingClientRect(),at=state?` [with ${state}]`:'';
    svg.querySelectorAll('*').forEach(e=>{if(e.closest('.knobs'))return;for(const at2 of e.attributes)if(/\b(NaN|undefined)\b/.test(at2.value)){bad.add(`${name(sl)} a <${e.tagName}> has ${at2.name}="${at2.value.slice(0,30)}": a coordinate or value is missing${at}`);break}});
    for(const a of L)if(/\b(undefined|NaN)\b/.test(a.t))bad.add(`${name(sl)} label "${a.t}" shows undefined or NaN: a value is missing (e.g. a source badge whose source is not in this slide's fact list)${at}`);
    for(const a of L)if(a.r.left<f.left-2||a.r.right>f.right+2||a.r.top<f.top-2||a.r.bottom>f.bottom+2)bad.add(`${name(sl)} label "${a.t}" leaves the drawing${at}`);
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.el.contains(b.el)||b.el.contains(a.el))continue;
      const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);
      if(w>2&&h>2)bad.add(`${name(sl)} labels "${a.t}" and "${b.t}" overlap${at}`)}
    // formula leader lines (D.eq): each must have found its term, and may not run through any other label
    {const names=[...svg.querySelectorAll('.eqk')].filter(e=>!e.closest('.thumbpic')).map(e=>[...e.classList].find(c=>c.startsWith('eqk-'))),dup=names.filter((v,i)=>v&&names.indexOf(v)!==i);
     [...new Set(dup)].forEach(d=>bad.add(`${name(sl)} the leader-line target name "${d.slice(4)}" is used twice in one drawing: give each target its own name${at}`))}
    svg.querySelectorAll('.eqline').forEach(ln=>{if(!shown(ln)||ln.closest('.thumbpic'))return;if(!ln.dataset.ok){bad.add(`${name(sl)} note "${ln.dataset.k}" has no target: wrap the target in D.tag('${ln.dataset.k}', …) or \\term{${ln.dataset.k}}{…}${at}`);return}
      const M=ln.parentNode.getScreenCTM(),P=ln.getAttribute('d').match(/-?[\d.]+/g).map(Number),A=new DOMPoint(P[0],P[1]).matrixTransform(M),B=new DOMPoint(P[2],P[3]).matrixTransform(M);
      const tg=svg.querySelector(`.eqk-${ln.dataset.k}`),eqg=tg&&tg.closest('.eq'),own=[...ln.nextElementSibling.querySelectorAll('*'),...(eqg?eqg.querySelectorAll('*'):[]),...(tg?tg.querySelectorAll('*'):[])];
      for(const a of L){if(own.includes(a.el))continue;for(let i=1;i<10;i++){const x=A.x+(B.x-A.x)*i/10,y=A.y+(B.y-A.y)*i/10;if(x>a.r.left+1&&x<a.r.right-1&&y>a.r.top+1&&y<a.r.bottom-1){bad.add(`${name(sl)} the leader line of formula note "${ln.dataset.k}" runs through label "${a.t}": move that note${at}`);break}}}});
    // a knob row (its name, buttons or track, readout) is a solid box: no label may touch it at all, rows may not touch each other, and none leaves the drawing
    const ink=el=>{let l=1e9,t=1e9,r=-1e9,b=-1e9;for(const x of el.querySelectorAll('text,foreignObject,rect,circle,path')){if(x.tagName==='text'&&x.closest('foreignObject'))continue;if(x.tagName==='rect'&&x.getAttribute('fill')==='transparent')continue;   // a LaTeX label is measured by its words, a track by its visible line
        const q=x.tagName==='text'||x.tagName==='foreignObject'?box(x):x.getBoundingClientRect();if(q.width<.5&&q.height<.5)continue;l=Math.min(l,q.left);t=Math.min(t,q.top);r=Math.max(r,q.right);b=Math.max(b,q.bottom)}
      return r<l?el.getBoundingClientRect():{left:l,top:t,right:r,bottom:b,width:r-l,height:b-t}};
    const K=[...svg.querySelectorAll('.knobs .krow')].filter(shown).map(el=>({el,t:`knob "${words(el.firstElementChild||el)}"`,r:ink(el)}));
    const hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>0&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>0;
    for(const k of K){if(k.r.left<f.left-2||k.r.right>f.right+2||k.r.top<f.top-2||k.r.bottom>f.bottom+2)bad.add(`${name(sl)} ${k.t} leaves the drawing${at}`);
      for(const a of L)if(hit(a.r,k.r))bad.add(`${name(sl)} label "${a.t}" overlaps ${k.t}: move the text up or the knobs down${at}`)}
    for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++)if(hit(K[i].r,K[j].r))bad.add(`${name(sl)} ${K[i].t} and ${K[j].t} overlap${at}`);
    // a knob button's words must fit inside the button
    svg.querySelectorAll('.knobs .chc').forEach(c=>{const r=c.querySelector('rect'),t=c.querySelector('text');if(!r||!t||!shown(c))return;const a=r.getBoundingClientRect(),q=t.getBoundingClientRect();
      if(q.width>2&&(q.left<a.left-1||q.right>a.right+1))bad.add(`${name(sl)} knob button "${words(t)}" is wider than its button: shorten it or give the row more room${at}`)})};
  document.querySelectorAll('#slot .slide .dgm svg').forEach(svg=>{if(inScope(svg.closest('.slide')))drawing(svg,'')});
  // the slide must fit a narrow pane: one line that cannot wrap (a long formula, a source label) otherwise widens the whole slide and
  // everything in it, drawing included, which the label checks above cannot see because the drawing grows with it
  document.querySelectorAll('#slot .slide').forEach(sl=>{if(!inScope(sl))return;const w0=sl.style.width,NARROW=520;sl.style.width=NARROW+'px';
    if(sl.scrollWidth>sl.clientWidth+1){const r=sl.getBoundingClientRect(),wide=[...sl.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>r.right+1&&!e.closest('.katex-mathml'));
      const one=wide.filter(e=>!e.closest('svg,.shead')&&getComputedStyle(e).whiteSpace==='nowrap'&&e.getBoundingClientRect().width>NARROW*.6).sort((a,b)=>b.getBoundingClientRect().width-a.getBoundingClientRect().width),leaf=one[0]||wide.filter(e=>!wide.some(o=>o!==e&&e.contains(o)))[0]||wide[0];   /* the culprit is a long line that may not wrap */bad.add(`${name(sl)} the slide is wider than a ${NARROW} px pane (${sl.scrollWidth} px): "${leaf?words(leaf):'?'}" cannot wrap; let it break into lines or make it shorter`)}
    sl.style.width=w0});
  document.querySelectorAll('#slot .slide .thumb > foreignObject > div').forEach(d=>{if(!inScope(d.closest('.slide')))return;if(d.scrollWidth>d.clientWidth+1)bad.add(`${name(d.closest('.slide'))} thumbnail label "${words(d)}" is cut short: it does not fit its box`)});
  const sig=sl=>{let h=sl.innerHTML;for(const k of sl.querySelectorAll('.knobs')){const o=k.outerHTML,i=h.indexOf(o);if(i>=0)h=h.slice(0,i)+h.slice(i+o.length)}for(const k of sl.querySelectorAll('canvas'))h+=k.toDataURL();return h};
  const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return words(d)};
  // every knob test redraws one slide and measures it, which forces the browser to lay the page out again; with all 139 slides
  // shown that cost about 30 ms a time, with only the slide under test shown about 1 ms. So the other slides are hidden meanwhile.
  const allSl=[...document.querySelectorAll('#slot .slide')];let cur=null;allSl.forEach(x=>{x.dataset.dsp=x.style.display;x.style.display='none'});
  for(const k of (window.KNOBS||[])){const sl=k.svg.closest('.slide');if(!sl||!inScope(sl))continue;if(sl!==cur){if(cur)cur.style.display='none';sl.style.display=sl.dataset.dsp;cur=sl}
    for(const d of k.defs){const v0=k.st[d.id],s0=sig(sl),snap=v=>d.step?Math.round(v/d.step)*d.step:v,vals=d.choices?d.choices.map((c,i)=>i):[snap(d.min+.31*(d.max-d.min)),snap(d.min+.73*(d.max-d.min)),d.max];   // uneven test values: a periodic drawing looks the same at round ones
      let moved=false;
      try{for(const v of vals){if(v===v0)continue;k.st[d.id]=v;k.run();if(sig(sl)!==s0)moved=true;drawing(k.svg,`${plain(d.label)} = ${d.choices?plain(d.choices[v]):d.fmt?plain(d.fmt(v)):v}`)}
        if(!moved)bad.add(`${name(sl)} knob "${plain(d.label)}" changes nothing on the slide`)}
      catch(e){bad.add(`${name(sl)} knob "${plain(d.label)}" fails: ${e.message}`)}
      k.st[d.id]=v0;try{k.run()}catch(e){}}}
  allSl.forEach(x=>{x.style.display=x.dataset.dsp;delete x.dataset.dsp});
  // a source is named (e.g. "Smith 2020"), never "this paper" / "the paper" / "the authors": a deck usually holds several documents
  document.querySelectorAll('#slot .slide').forEach(sl=>{if(!inScope(sl))return;const c=sl.cloneNode(true);c.querySelectorAll('.thumbpic,.katex-mathml,.pg,.pgorig').forEach(e=>e.remove());
    const m=c.textContent.match(/\b(this|the) (paper|work|article)\b|\bthe authors\b/i);if(m)bad.add(`${name(sl)} says "${m[0]}" without naming the source: write which one, e.g. "Smith 2020"`)});
  // referring words must say what they refer to: a pronoun, a lone each/this/that, or "the" + a thing without its name
  // is flagged unless marked [[…|>…]], [[…|=…]] or [[…|#reason]]; older slides can be listed in the deck's ref-debt.txt
  if(DECK.contentChecks!==false){const NOUN='atoms?|bits?|checks?|rows?|columns?|codewords?|words?|message|matrix|errors?|answers?|patterns?|sum|count|rule|flips?|entr(?:y|ies)|values?|beams?|spots?|lens(?:es)?|mirrors?|tones?|traps?|tweezers?|qubits?|gates?|setup|device|signal|phase|ones|one|other|same|result|choice|settings?';
   const RX=[[/\b(it|its|they|them|their)\b/gi,'pronoun'],
     [/\b(this|these|those)\b(?=\s*(?:[,.;:!?)]|$|\b(?:is|are|was|were|has|have|does|do|gives|give|makes|make|one|ones)\b))/gi,'this/these/those without a noun'],
     [/\bthat\b(?=\s*(?:[,.;:!?)]|$|\b(?:is|are|was|were|has|does|gives|makes)\b))/gi,'"that" standing for a thing'],
     [/\beach\b(?=\s*(?:[,.;:)]|$|\b(?:is|are|has|have|with|gives|gets|reads|holds)\b))/gi,'"each" without a noun'],
     [/,\s*which\b/gi,'", which" pointing back'],
     [/\bkinds?\b/gi,'"kind" (which kinds? name them, e.g. bit flips and phase flips)'],
     [/\b(the ones|one of (?:these|them|those))\b/gi,'"one/ones" standing for a thing'],
     [new RegExp(`\\bthe (?:\\d+ |two |three |four |five |six |seven )?(?:${NOUN})\\b(?!\\s*(?:\\d|[A-Z]\\b|of\\s+(?:the\\s+)?(?:Hamming|\\d)))`,'gi'),'"the" + a thing without its name']];
   document.querySelectorAll('#slot .slide').forEach(sl=>{if(!inScope(sl))return;const i=+sl.dataset.i,tag=`refer: slide ${i+1} (${SLIDES[i].id||SLIDES[i].title}):`;
     sl.querySelectorAll('.pr[data-to]').forEach(sp=>{if(!sl.querySelector(`.eqk-${CSS.escape(sp.dataset.to)}`))bad.add(`${tag} the leader line of "${sp.textContent}" points at "${sp.dataset.to}", which is not on the slide`)});
     const c=sl.cloneNode(true);c.querySelectorAll('.pr,.prx,.katex-mathml,.katex,.thumbpic,.pg,.knobs,.krow,[data-act],.aitag,.src,.xrl').forEach(e=>e.remove());
     const blocks=[...c.querySelectorAll('h2,.sprop,svg text,foreignObject div,ol.facts li,.sfoot')].map(e=>e.textContent.replace(/\s+/g,' ').trim()).filter(Boolean);
     for(const t of blocks)for(const[rx,what]of RX){rx.lastIndex=0;let m;while(m=rx.exec(t)){if(/^the (Hamming|page)/i.test(m[0]))continue;
       bad.add(`${tag} ${what}: "…${t.slice(Math.max(0,m.index-30),m.index+m[0].length+20)}…" — mark it [[${m[0].replace(/^,\s*/,'')}|>name]] (leader line), [[…|=what it is]] or [[…|#why neither works]]`)}}})}
  // a badge counts as reachable if a click on any of its parts lands on it (its words may let clicks through to the number beside them)
  // scroll only when the next badge lies outside the visible part of the slide column, not once per badge
  const badges=[...document.querySelectorAll('#slot .slide [data-ref]')].filter(el=>inScope(el.closest('.slide'))&&shown(el)).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
  let sc=document.querySelector('#slot');while(sc&&sc!==document.body&&!/(auto|scroll)/.test(getComputedStyle(sc).overflowY))sc=sc.parentElement;
  const view=()=>{const v=sc&&sc!==document.body?sc.getBoundingClientRect():{top:0,bottom:innerHeight,left:0,right:innerWidth};return {top:Math.max(v.top,0)+90,bottom:Math.min(v.bottom,innerHeight)-60,left:Math.max(v.left,0),right:Math.min(v.right,innerWidth)}};
  badges.forEach(el=>{{const q=el.getBoundingClientRect(),v=view();if(q.top<v.top||q.bottom>v.bottom||q.left<v.left||q.right>v.right)el.scrollIntoView({block:'center',inline:'center'})}
    const g=document.createRange(),w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),parts=[...el.querySelectorAll('circle,rect,text')].map(x=>x.getBoundingClientRect());let n;   // test where there is ink: each run of words, each shape
    while(n=w.nextNode()){if(!n.textContent.trim()||n.parentElement.closest('.katex-mathml'))continue;g.selectNodeContents(n);parts.push(...g.getClientRects())}
    if(!el.closest('svg'))parts.push(el.getBoundingClientRect());const P=parts.filter(r=>r.width>=1&&r.height>=1);if(!P.length)return;
    const ok=P.some(r=>{const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return hit&&(el.contains(hit)||hit.closest('[data-ref]')===el)});
    if(!ok)bad.add(`${name(el.closest('.slide'))} source badge "${words(el)}" cannot be clicked: something covers it`)});
  return out}
setTimeout(async()=>{await XR.checked;const b=slideErrors.concat(numberCheck());if(b.length)console.warn('number check: '+b.length+' unsourced numbers\n'+b.join('\n'));
  if(/[?&]check/.test(location.search)){const lay=layoutCheck(),all=b.concat(pdfCheck(),lay)   /* layout first: the PDF check opens every page of every source, and with those open each knob test re-laid out a far larger page */,pre=document.createElement('pre');pre.id='numcheck';pre.textContent=all.length?'FAIL\n'+all.join('\n'):'PASS';document.body.prepend(pre);/* the report is out: stop every animation and timer, so headless Chrome skips the rest of its time budget instead of drawing frames */window.requestAnimationFrame=()=>0;const last=setTimeout(()=>{},0);for(let i=0;i<=last;i++){clearTimeout(i);clearInterval(i)}}},1500);
