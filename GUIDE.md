# Pawprint: guide

This guide has two parts. **Part 1 is for you**, the person who wants to read papers this way: what the tool is for and what it does. **Part 2 is for your AI assistant**, which sets the tool up and makes the slides: give it this whole file and ask it to set the tool up on your computer.

---

# Part 1 · For you

## 1. Why this exists

In the AI era, summaries and second-hand answers are everywhere, so going back to the original matters more than ever: checking a fact against its source is the key skill. Helping someone read the original is better than handing them second-hand material. But an original is static and hard to read. An AI can help take it apart dynamically, in depth and along the reader's own questions, and what was worked out along the way is kept.

Two things carry all the value. Everything else in the tool serves these two:

1. Reading the PDF and, alongside it, understanding it interactively and keeping what was understood.
2. A clear system for checking facts and marking where each one comes from.

## 2. What the page does

- Left: the original PDFs, complete; each one can be paged through from first page to last.
- Right: slides. Each slide has a drawing (usually interactive, computed from the formulas) and a list of facts.
- A fact with a number comes from a source. Click it: the fact lights up, the parts of the drawing that show it light up, and the left side opens the PDF at the passage, marked with a red bar in the margin and a yellow highlight on the key words. Nothing is drawn over the text.
- A fact marked `AI`, and any number tagged `(AI)`, was worked out, estimated or chosen by the AI. It has no source to open.
- A fact with several sources opens them side by side, each one the whole PDF.
- Drawings can be interactive: sliders and buttons change the values, and the drawing is recomputed. A set-up can be a 3D model that you turn by dragging.
- A process plays step by step: each click on “next step” shows one step, with a line saying what happened. An animation never runs on its own.
- A small picture of another slide is a link to it. After any jump (a picture, a definition, the contents, the shelf) a “Back” button returns to where you were reading; after going back, “Forward” returns again.
- Rest the pointer on a symbol or a term that a slide has defined: a bubble says what it means and on which slide it is defined, with a link there.
- “Contents” lists the parts, chapters and slides; “Shelf” lists every deck and every source.
- A link of the form `…/example/#id1,id2` opens the deck at those slides and marks them, so an AI can hand you exactly the slides it has just made.

Open `example/` to see all of this. Its guided tour (18 steps) has you try each feature once, and its first slide animates the workflow in section 3.

## 3. The workflow

1. You hand this guide to your AI; it sets the tool up and opens the page.
2. You name a paper. The AI puts the PDF next to the deck and lists it.
3. The AI reads the paper and makes slides. Facts from the source are linked to their passage; anything the AI adds is marked AI.
4. You read, click facts to check them against the original, and play with the drawings.
5. You discuss with the AI, often by sending a screenshot of the part that is unclear. A new slide is made when one is needed, and existing slides are revised in place; a question does not automatically become a slide.

The AI commits after each round, so the deck's history is the record of your reading.

## 4. What is checked for you

Before the AI hands you a deck, a rule check runs. It always checks the tool itself: every number on a slide either opens its source or is marked AI, every PDF is whole, every slide draws, and labels do not collide. How the slides are written is up to you and your AI: the example switches off the stricter checks on writing (whether every symbol is defined before it is used, and whether words like “it” say what they refer to). Part 2 says how your AI can switch them on.

## 5. Licences and copyright

- The engine and the tools are under the GNU AGPL v3 or any later version (`LICENSE`): you may use and change them, and a changed version that you share, or offer to others over a network, must be shared as source under the same licence.
- This guide and the README are under CC BY-SA 4.0.
- The example is under CC BY-NC-SA 4.0, the licence of the OpenStax books it quotes (`example/LICENSE.md`).

The decks you make are yours. The papers in them are not: PDFs belong to their publishers and authors, so share a deck without its `docs/` folder unless the licence allows redistribution. The example uses OpenStax, *University Physics* Volumes 3 and 1 (2016), licensed CC BY-NC-SA 4.0, free at openstax.org; the example does not ship the PDFs, each reader downloads them from OpenStax (links in `example/deck.js`).

---

# Part 2 · For your AI

You are setting up Pawprint for the person who gave you this file and making reading slides with them. Part 1 says what the tool is for. Sections 6 to 8 describe the tool: how to set it up, how to make a deck, and what the rule check requires. Section 9 is advice on writing good slides; the tool does not check it.

## 6. Setting up

What is in the folder:

```
GUIDE.md          this file
README.md         the project page
projects.js       the shelf: which decks it shows, in which order
basic-words.js    upright symbols that need no definition: units, sin, π, … (used when defs:true)
engine/           the engine, shared by every deck; do not copy it per paper
  boot.js         loader: builds the page, then loads everything below in order
  engine.js       PDF side, slide side, linking, definitions, the in-page rule check
  draw.js         drawing kit: D (labels, arrows, formulas with leader arrows, source badges, slide pictures), knobs (sliders and
                  buttons), stepPlayer (step-by-step animation), WV (waves), V3 (3D drawing that turns when dragged)
  tour.js         optional guided tour
  shelf.js, shelf.css   the shelf that opens over the page
  engine.css      styles; colours are the CSS variables at the top
  check.sh        runs the rule check from the command line
  tools/          mkref.py, loc.py, pdfloc.swift, pdftxt.swift: find where a phrase sits on a PDF page
                  thumbs.py: pictures of the slides for the shelf; xthumbs.py: pictures for cards that point into another deck
                  shelf-index.py: list or search what every deck on the shelf already explains
                  record_tour.py, record_workflow.py: record the example's animations; check-scope.py: used by check.sh
  vendor/         PDF.js and KaTeX
example/          a working deck: OpenStax University Physics Vol. 3 and Vol. 1 (CC BY-NC-SA 4.0)
media/            the animations and the logo used by README.md
```

To start:

0. The example's two source PDFs are not shipped; download them from OpenStax. In `example/deck.js` each entry under `docs` has `url` (where to download), `pdf` (where to save it, relative to `example/`) and `sha256` (the file the marked places were located on). If a checksum differs, OpenStax has revised the book and the marks may sit on the wrong lines: run the check, then re-locate the passages in `refs.js` with the locating tool. Until a PDF is there, the page shows a notice with the link in place of that document.
1. Serve the folder that contains `engine/` over local HTTP, from that folder, so a deck can reach `../engine/`. Any static server works, for example `python3 -m http.server 8795 --bind 127.0.0.1`.
2. Open `http://127.0.0.1:8795/example/`.
3. There is no build step. Edit a file, reload the page.

Adapt these to the user's system; they were written on macOS and nothing else has been tried:

- `engine/check.sh` calls Google Chrome at its macOS path and reads PDF page counts with plain Python. What it must do on any system: load `<deck>/index.html?check` in a headless browser, read the text of `<pre id="numcheck">` (it starts with `PASS` or `FAIL`), and compare each `n:` in `deck.js` with the real page count of that PDF.
- `engine/tools/mkref.py` and `loc.py` use PyMuPDF and run anywhere; `pdfloc.swift` and `pdftxt.swift` use macOS PDFKit. What a locating tool must do: given a PDF, a page and a phrase, print the phrase's box as fractions of the page (x, y, width, height, origin at the top left).
- `thumbs.py`, `xthumbs.py` and the two recording scripts call Google Chrome at its macOS path; the recording scripts also need Playwright. `shelf-index.py` uses the JavaScript engine that ships with macOS.

## 7. Making a deck

Copy `example/` to a new folder next to it, edit the files below, and add the new folder to `projects.js` so that it appears on the shelf.

`deck.js`: the sources, the order of the slides, the contents, and two switches.

```js
const DECK={
 title:'…',            // browser tab
 header:'…', sub:'…',  // the line at the top of the page
 aiModel:'…',          // shown in the “AI-made” tag on every drawing
 key:'my-paper',       // name under which the browser remembers the reading position
 main:'paper',         // the source a ref points to when it names none
 docs:{
  paper:{title:'full citation',short:'Name 2026',n:21,pdf:'docs/…/file.pdf',ar:'612/792'},
  // n: number of pages (checked against the file); ar: page width/height; optional pl: p=>p-10 turns a PDF page into the printed page number
  // optional url: where the PDF can be downloaded; when the file is missing the page shows this link instead of the document
 },
 defs:true,            // slides register the terms and symbols they define; pointer bubbles are on (see below)
 contentChecks:false,  // the check covers the tool only, not the writing (see below)
 slides:['o-intro','g-grating'],   // slides/o-intro.js, slides/g-grating.js, in this order; an id has a hyphen (see below)
 chapters:[{h:1,title:'Part 1 · …',at:'o-intro'},{h:2,title:'…',at:'g-grating'}],   // the contents: h:1 a part, h:2 a chapter, starting at that slide
};
```

`refs.js`: one entry per cited passage. `engine/tools/mkref.py` writes these lines from a few words of each passage.

```js
const REFS={
 o_order:{doc:'ox',page:123,x:.118,y:.255,w:.765,h:.192,keys:[[.335,.4302,.130,.0148]]},  // d sin θ = mλ; "We call m the order"
};
```

`x, y, w, h` is the passage as fractions of the page; `keys` are the boxes of the key words or numbers inside it, which get the yellow highlight. Get the numbers from a locating tool, then look at the page to confirm the box sits on the passage. Keep the quoted words in the comment.

`slides/<id>.js`: one slide per file.

```js
SLIDES.push({
 title:'…',
 prop:'…',                        // optional: the message of the slide, shown when the reader points at the “Message” button under the title
 wide:true,                       // drawing on top, facts underneath in two columns
 concept:'path difference',       // optional: what this slide establishes, in a few words (listed by shelf-index.py)
 terms:[{name:'path difference',forms:['path difference','extra path'],mean:'how much farther one ray travels'}],  // first defined here
 symbols:[{tex:'d',mean:'distance between neighbouring slits'}],                                                   // first defined here
 facts:[
  {group:'optional heading',ref:'o_order',html:'A fact taken from the source; <b>$d\\sin\\theta=m\\lambda$</b>.'},
  {ref:'both',src:['o_trig','o_order'],html:'A fact that rests on two passages.'},
  {ref:'mine',src:[],html:'Something the AI worked out (AI reading).'},      // src:[] marks it AI
  {ref:'open',q:true,src:[],html:'A question the source does not answer.'},  // shown with “?”
 ],
 svg:()=>`<svg viewBox="0 0 1000 560">${DEFS}<g id="a"></g><g class="knobs"></g></svg>`,
 init:el=>{ /* draw into the svg */ },
 foot:'Scale, simplifications, what the AI chose.'
});
```

`index.html` is the same in every deck apart from its `<title>`.

To mention another slide in any text, write its id in double braces, “slide {{g-grating}}”: the engine shows the slide's current number, so moving slides around never breaks a reference. This is why an id has a hyphen.

After adding or changing slides, `python3 engine/tools/thumbs.py <deck>` makes the small pictures the shelf shows.

A slide file that is missing or broken, a fact that cites a ref which is not in `refs.js`, or an error while drawing shows an error card in place of that slide. The other slides are not affected, and the rule check reports it.

### Drawing tools

All of these are in `engine/draw.js`; each has a short comment there. The example slide named in brackets shows it in use.

- Text and LaTeX: `$…$` and `$$…$$` are LaTeX anywhere. `D.t(x,y,text,{s,b,c,a})` puts a label in a drawing.
- Sources: `D.ref(id,[x,y],inner)` puts the fact's number badge at `[x,y]` and makes `inner` clickable; `cite(id,text)` does the same for text; `ai(text)` appends the `(AI)` tag.
- Sliders and buttons: `knobs(svg,[…],state=>{…})`. A def with `min`, `max` is a slider (it gets play, slower and faster buttons for an automatic scan); a def with `choices:[…]` is a row of buttons. The rows sit under the drawing. (`g-many-slits`)
- A formula with labelled parts: `D.eq(x,y,'\\term{pd}{d\\sin\\theta}=m\\lambda',{s},[{k:'pd',x,y,t:'path difference'}])`. Each `\term{key}{…}` gets a label at the given place and an arrow from the label to that part; a part of more than one symbol, such as $d\sin\theta$, also gets a bracket along it, and the arrow points at the bracket. `D.tag(key,svg)` and `D.note(key,x,y,text)` do the same for any part of a drawing. The engine measures the rendered formula, so arrows always land on their part. (`b-path`)
- A picture of another slide that opens it when clicked: `D.thumb(id,x,y,w,h,{label,c})`. (`o-intro`)
- A step-by-step animation: `stepPlayer(svg,{y,n,dur,step:(k,ph)=>…,say:k=>'…'})` adds the buttons (from the start, back, next step, auto-play, speed) and calls `step` with the step number `k` and the progress `ph` from 0 to 1 within that step. (`b-superpose`)
- 3D: `V3` projects world points to the drawing, draws boxes, lines, axes and labels, and `V3.drag(svg,view,redraw)` turns the view when the reader drags. (`o-intro`, panel a)
- Waves: `WV.path`, `WV.grat` (brightness of N slits), `WV.chain` (arrows head to tail). (`g-phasor`)
- Another deck on the same shelf: `D.xref('<deck>/<slide id>',x,y,w,h,{label})` draws a card that opens that slide over the page, and `xr('<deck>/<slide id>','words')` does the same from text; “Back” closes it. `engine/tools/xthumbs.py <deck>` makes the pictures on the cards.

### Terms and symbols (`defs:true`)

Each slide lists the terms and symbols it defines for the first time: `terms` (a name, the forms it takes in the text, one line of meaning) and `symbols` (the TeX, one line of meaning). The engine then shows a bubble when the reader rests the pointer on that term or symbol anywhere in the deck, with the slide where it is defined and a link there. Registering is worth doing even when nothing is checked, because the bubbles are what lets a reader jump into the middle of a deck.

### What `contentChecks:false` does

In the example the content rules are off; without the line (the engine's default) they are on.

The rule check (section 8) has two kinds of rule. Tool rules make sure the page works and the sources can be trusted: every number is sourced or marked AI, every PDF is whole, every slide draws, labels do not collide. Content rules judge the writing: every symbol in a formula must be registered before it is used, a term must not be registered twice, and words like “it”, “this” or “the beam” must say what they refer to.

The content rules come from one reader's way of writing and are strict; how a deck is written is its author's business. So the example sets `contentChecks:false`, which turns the content rules off and keeps every tool rule. A deck copied from the example carries the switch with it. The bubbles keep working either way. Delete the line (or set it to `true`) to have the content rules checked as well.

### If you turn the content rules on

Without the `contentChecks` line, the rule check also reports the two content rules. What an AI needs to know to satisfy them:

Symbols (only in a deck with `defs:true`):
- Every italic symbol in a formula must be registered in `symbols:[{tex,mean}]` on the slide that defines it or on an earlier slide. A family with a subscript is registered once: `{tex:'x_j',mean:'…',family:true}` covers `x_1`, `x_2` and so on.
- Upright symbols are looked up in `basic-words.js` (next to `engine/`): units, function names such as `\sin`, and the constants `\uppi` (an upright π), `\mathrm{e}`, `\mathrm{i}`, `\mathrm{d}` and `\Delta` (a change). A physical quantity is italic and is registered by the deck; an italic capital Greek letter used as a quantity is written `\varDelta`, `\varOmega`.
- An all-capital abbreviation (PBS, AOD) must be a registered term form (`forms:['polarizing beam splitter','PBS']`) or be in `basic-words.js`.
- Nothing is used before the slide that registers it, and nothing is registered twice. A slide that only names a term before its definition slide lists it in `ahead:['term name']`; the bubble then points ahead.
- A symbol is never written as plain text (“f1”, “X2”): write it as a formula (`$f_1$`) and register it, or spell it out (“face 1”).
- When a source writes a symbol differently, add `orig:{<doc>:'<TeX in that source>'}` to the registration; the source label of a fact that cites it then shows, for example, “Smith 2020: δ → d”.

Referring words:
- “it”, “its”, “they”, “them”, “their”; “this”, “these”, “those”, “that” or “each” standing alone; and “the” followed by a thing (“the beam”, “the atoms”) without saying which one, are reported.
- Either rewrite the sentence so that it names the thing, or mark the phrase in the text: `[[the beam|>beam]]` draws a line, when the reader points at the phrase, to the part of the drawing wrapped in `D.tag('beam',…)`; `[[it|=the second beam]]` shows the phrase followed by “(the second beam)”; `[[it|#reason]]` accepts the phrase and keeps the reason in the source only.

Older slides can be exempted while a deck is being cleaned up: list their ids in `ref-debt.txt`, `symtext-debt.txt` or `def-debt.txt` in the deck folder. Never add a new slide to these lists.

### Guided tour

Optional: add `tour:[…]` to `deck.js`. Each step points at one element. An information step has `at` (a CSS selector) and `text`. An action step also has `do` (what the reader should do) and `after` (what then happened): the page waits until the reader has done it. Next can always be clicked; on an information step, and after the action on an action step, it counts down 5 seconds and then moves on. `gesture:'drag'`, `'scroll'` or `'hover'` asks for a drag, a scroll or resting the pointer instead of a click; `with` names what must be on screen together with the target (for example the set-up a slider changes); `side` places the popup; `spot` says where in the element the pointer shows. The full list of options is at the top of `engine/tour.js`, and `example/deck.js` has a tour of 18 steps.

## 8. The rule check

`engine/check.sh <deck>` runs the check; the browser console shows the same result. A deck that fails is not finished.

Always checked (tool rules):

1. Every number on a drawing or a readout either opens its source when clicked or is marked `(AI)`.
2. Every source PDF can be paged through in full, and its page count in `deck.js` is right.
3. Every slide loads and draws.
4. Layout, in the first state and after every slider and button has been moved: no two labels overlap, no label leaves the drawing or touches a row of sliders, every slider and button changes something, every source badge can be clicked, and every formula arrow has found its part.
5. A source is named (“Smith 2020”), never “this paper” or “the authors”: a deck usually holds several documents.

Checked only when `contentChecks` is not `false` (content rules, see section 7): every symbol and every all-capital abbreviation in a formula is registered on that slide or an earlier one, nothing is used before the slide that defines it or registered twice, and referring words say what they refer to.

## 9. Advice on writing slides (not checked)

The tool checks none of this; the quality of the writing is up to the deck's author. These points come from corrections made while reading real papers with an AI, and an AI that follows them makes decks that are easier to read.

Facts and sources
- Keep what the source says apart from what the AI says. Copied numbers and facts open their passage; whatever the AI computed, estimated or chose is marked AI. An explanation with no source is marked AI, not given a number.
- Show all the evidence for a number. If it rests on several passages, list every one.
- A from-scratch schematic that only helps understanding needs no citation; do not force one onto it.
- Before stating a fact, look it up in the sources at hand, then on the web; do not answer from memory.

Explanation
- Follow the path a good textbook takes for the concept, and cite the textbook.
- One device or one idea per slide. How the pieces fit together gets its own slide.
- Do not skip steps. A new concept or formula is explained before it is used. The step the reader cares about most gets a slide of its own.
- When the answer has many intermediate steps, propose several slides instead of forcing it into one.
- Use the paper's own symbols; do not invent new ones unless there is no way around it.
- A title is one plain sentence that says what the slide establishes, not a topic. Read in order, the titles should tell the whole argument.

Drawings
- Draw the real device and the real fields, not boxes joined by arrows.
- Label every arrow and every quantity on the drawing itself. A 3D drawing has labelled axes and a reference plane.
- Put related quantities in one drawing, as an engineering drawing does. A long optical path takes the full width, with the text underneath.
- A schematic may exaggerate scale but must not change the physics.
- Formulas are rendered LaTeX. A derivation is laid out as formulas with arrows and boxes, not as a paragraph.
- Every adjustable quantity has a visible control: buttons for a few discrete choices, a slider for a continuous quantity.
- Show a process as a step-by-step animation, slow enough to follow. Rebuild only what moves on each frame; draw the still parts once per step.
- Before delivering, check the physics in the picture: signs, directions, and that every readout agrees with its formula.
