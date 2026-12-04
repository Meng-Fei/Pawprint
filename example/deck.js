/* One paper = one deck: its sources and the order of its slides. Each slide is slides/<id>.js; each cited place is in refs.js. */
const DECK={
 title:'Reading example',
 header:'Example deck: the diffraction grating, read from OpenStax University Physics Vol. 3 and Vol. 1',
 sub:'OpenStax, CC BY-NC-SA 4.0',
 aiModel:'Claude Fable 5.2',
 key:'reading-example',
 main:'ox',
 /* The PDFs are not shipped with the deck: each is downloaded from `url` and saved at `pdf`; `sha256` is the file the marked places were located on (downloaded 2026-11-16). */
 docs:{
  ox:{title:'OpenStax, University Physics Vol. 3 (2016), whole book (CC BY-NC-SA 4.0); interference ch. 3, diffraction ch. 4',short:'OpenStax Vol. 3',n:597,pl:p=>p-10,pdf:'docs/openstax-up3/university-physics-volume-3_-_WEB.pdf',url:'https://assets.openstax.org/oscms-prodcms/media/documents/university-physics-volume-3_-_WEB.pdf',sha256:'311c6beb70bb9cc6073d40a6085d290a82afde2b38e9aaf672ccb6de0542541b',ar:'1275/1650'},
  ox1:{title:'OpenStax, University Physics Vol. 1 (2016), whole book (CC BY-NC-SA 4.0); waves ch. 16, sound ch. 17',short:'OpenStax Vol. 1',n:959,pl:p=>p-12,pdf:'docs/openstax-up1/university-physics-volume-1_-_WEB.pdf',url:'https://assets.openstax.org/oscms-prodcms/media/documents/university-physics-volume-1_-_WEB.pdf',sha256:'93652b69c43197d10dc83438b813b5f7515e61e7ea4336da8636ff902cb4aba8',ar:'612/792'},
 },
 defs:true,   // slides register the terms and symbols they define; hover bubbles are on
 contentChecks:false,   // no content rules (definitions, referring words): the deck checks only that numbers are sourced, PDFs are whole, slides draw and labels do not collide
 chapters:[
  {h:1,title:'How this page works',at:'workflow'},
  {h:1,title:'Opening: the question',at:'o-intro'},
  {h:1,title:'Part 1 · Where do the bright lines sit?',at:'b-superpose'},
  {h:1,title:'Part 2 · Why do more slits make them narrow?',at:'o-outline-2'},
  {h:1,title:'Answer',at:'a-spectrum'},
 ],
 slides:[
  'workflow',
  'o-intro',
  'b-superpose',
  'b-path',
  'o-outline-2',
  'g-arrows',
  'g-phasor',
  'g-many-slits',
  'a-spectrum',
 ],
 /* Guided tour. A step with `do` is an action step: the reader has to do it; `after` says what then happened. */
 tour:[
  // 1. The page: originals on the left, slides on the right
  {at:'#left',side:'right',text:'<b>On the left: the original documents,</b> whole. Every claim on the right leads back to a place in them.'},
  {at:'#shelf .thumb[data-doc="ox1"]',text:'<b>Every source of this deck has a tab here.</b> Click another one to switch to it; each PDF can be paged through from the first page to the last.',do:'Click the second book',after:'The second book is open on the left; the first one keeps its page.'},
  {at:'#s0',side:'left',text:'<b>On the right: the slides.</b> This first one shows the workflow: your AI reads a paper and makes slides like these, and you check them against the original.'},
  // 2. Checking a fact against the original
  {at:'#s3 ol.facts li[data-ref="o_trig"]',with:'#s3 svg',text:'<b>A numbered fact comes from the source.</b> You can check it against the original.',do:'Click this fact',after:'Three places lit up: the fact, its part of the drawing, the passage on the left.'},
  {at:'#s3 svg #a',side:'left',shade:false,text:'<b>The same fact, in the drawing.</b> The parts of the drawing that show this fact lit up with it. Fact, drawing and original always point at each other: click any one of the three and the other two light up.'},
  {at:'#view .mk.on',side:'right',text:'<b>And this is the passage, in the original PDF.</b> The red bar marks where the fact comes from and the key words are highlighted in yellow. Nothing is drawn over the text.'},
  {at:'#s3 ol.facts li[data-ref="bp_ai"]',side:'left',text:'<b>Anything the AI worked out, chose or estimated is marked AI,</b> in the list and in the drawing. It has no source to open, so this is where your own judgement is needed.'},
  {at:'#s3 ol.facts li[data-ref="o_halfwhole"]',side:'left',text:'<b>Some facts rest on more than one passage.</b> This one has two, in two different books.',do:'Click this fact',after:'The source side split in two: both books at once.'},
  {at:'#split',hit:'#split .pbody',side:'right',gesture:'scroll',spot:[.5,.3],text:'<b>Two documents at once, each the whole PDF, opened at its passage.</b> You always get the full document, never only the cited lines.',do:'Scroll inside a panel to read what comes before and after',after:'That panel moved through its book; the other one stayed at its passage.'},
  {at:'#unsplit',text:'<b>One document again.</b>',do:'Click “✕ close”',after:'Back to a single document.'},
  // 3. Reading the drawings: words, processes, set-ups
  {at:'#s3 ol.facts li[data-ref="o_dist"] [data-sym]',side:'left',gesture:'hover',text:'<b>Every symbol and term is defined somewhere.</b> Rest the pointer on one and a bubble says what it means and on which slide it is defined; the link in the bubble takes you there.',do:'Point at this symbol',after:'The bubble names the slide where the symbol is defined.'},
  {at:'#s2 .qk-player [data-act="next"]',with:'#s2 svg',side:'left',text:'<b>Processes play step by step.</b> An animation never runs by itself: each click shows one step, and the line under the buttons says what happened.',do:'Click “next step”',after:'One step further; “back”, “from the start” and “auto-play” are next to it.'},
  {at:'#s1 svg .r3d',with:'#s1 #p3',side:'left',gesture:'drag',spot:[.62,.45],text:'<b>Set-ups can be 3D models.</b> Drag to turn the bench. The buttons under it switch between two slits, a grating and white light; the screen is recomputed each time.',do:'Drag the bench to turn it',after:'The bench turned with the pointer.'},
  {at:'#s1 .p3s',with:'#s1 #p3',side:'left',gesture:'drag',spot:[.38,.5],text:'<b>Drawings are computed from the formulas,</b> so you can try values yourself. This slider sets the distance between neighbouring slits.',do:'Drag the slider',after:'The bench and the two rows below it all changed with the spacing.'},
  // 4. Moving around
  {at:'#s1 .thumb[data-go="a-spectrum"]',with:'#s1 svg #c',side:'left',text:'<b>Pictures of other slides are links.</b> The opening slide shows the plan as three pictures; each one opens its slide.',do:'Click the answer’s picture',after:'The slides scrolled to the answer.'},
  {at:'#sback',text:'<b>A jump leaves a way back.</b> After a jump, or after leafing quickly through several slides, this button returns to where you were reading (Esc does the same); after going back, “Forward” returns again.',do:'Click “Back”',after:'Back on the opening slide.'},
  {at:'.toc',side:'below',text:'<b>Contents.</b> Rest the pointer here for the parts, chapters and slides of the deck; click a line to go there.'},
  {at:'header .home',side:'below',text:'<b>The shelf holds every deck,</b> each slide as a small picture, and opens over this page without leaving it.',do:'Click “Shelf”',after:'That is the whole interface. “Guided tour” at the top right starts this tour again. To read a paper of your own, hand GUIDE.md to your AI.'},
 ],

};
