#!/usr/bin/env python3
"""Shelf index: what the readings on the shelf already teach.

Usage (run from anywhere):
  shelf-index.py                    every reading on the shelf: its outline, page by page (id, title, and the
                                    page's registration -- concept, new terms, new symbols -- where it has one)
  shelf-index.py <reading>          the same for one reading, e.g. example
  shelf-index.py --grep <word>      search titles, propositions and registrations on the whole shelf (case-insensitive)
  shelf-index.py --grep <word> --facts
                                    also search the fact lists (slower to read, many more hits)
  shelf-index.py --show <reading>/<page id>
                                    one page in full: title, proposition, registration, every fact as plain text

How it reads the pages: each slide file is evaluated in macOS's own JavaScript engine (jsc), with every
drawing helper stubbed out, so what it prints is exactly what the file says. A file that cannot be evaluated
is listed with its id and the error.

Registration fields in a slide file: concept:'…', terms:[{name,forms,mean}],
symbols:[{tex,mean,orig:{<doc>:'<tex>'}}], recaps:['<reading>/<page id>'].
"""
import json, os, re, subprocess, sys, tempfile

READING = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JSC = '/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc'

HARNESS = r'''
var STUB = new Proxy(function(){}, {get:function(t,k){ if(k===Symbol.toPrimitive) return function(){return ''}; return STUB }, apply:function(){ return STUB }, construct:function(){ return STUB }});
var SCOPE = new Proxy({}, {has:function(t,k){ return !(k in globalThis) }, get:function(t,k){ return STUB }});
var REFS = {}, window = globalThis, document = STUB, DEFS = '', xr = function(r, t){ return '\u2197 ' + (t || r) };
var DIR = %(dir)s, out = {deck:null, slides:[], error:null};
try { eval(read(DIR + '/deck.js').replace(/^\s*const\s+DECK\s*=/m, 'var DECK=')); out.deck = {title:DECK.title, slides:DECK.slides||[], chapters:DECK.chapters||[], planned:DECK.planned||[]}; }
catch(e){ out.error = 'deck.js: ' + e; }
var SLIDES = [];
if (out.deck) out.deck.slides.forEach(function(id){
  var n = SLIDES.length, err = null, src = null;
  try { src = read(DIR + '/slides/' + id + '.js'); } catch(e){ err = 'file not found'; }
  if (src !== null) { try { (function(){ with(SCOPE){ eval(src) } })(); } catch(e){ err = String(e) } }
  var s = SLIDES.length > n ? SLIDES[n] : {};
  var facts = (s.facts||[]).map(function(f){ return typeof f.html === 'string' ? f.html : '' });
  out.slides.push({id:id, title:typeof s.title==='string'?s.title:'', prop:typeof s.prop==='string'?s.prop:'',
    concept:s.concept||'', terms:s.terms||[], symbols:s.symbols||[], recaps:s.recaps||[], facts:facts, error:err});
});
print(JSON.stringify(out));
'''


def shelf():
    src = open(os.path.join(READING, 'projects.js'), encoding='utf-8').read()
    return [(m.group(1), m.group(2)) for m in re.finditer(r"dir:'([^']+)',tab:'([^']+)'", src)]


def load(d):
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f:
        f.write(HARNESS % {'dir': json.dumps(os.path.join(READING, d))})
        path = f.name
    try:
        r = subprocess.run([JSC, path], capture_output=True, text=True, timeout=120)
    finally:
        os.unlink(path)
    try:
        return json.loads(r.stdout.strip().splitlines()[-1])
    except Exception:
        return {'deck': None, 'slides': [], 'error': (r.stderr or r.stdout)[-300:]}


def plain(html):
    t = re.sub(r'<[^>]+>', '', html)
    for a, b in (('&nbsp;', ' '), ('&amp;', '&'), ('&lt;', '<'), ('&gt;', '>'), ('&thinsp;', ' ')):
        t = t.replace(a, b)
    return re.sub(r'\s+', ' ', t).strip()


def reg_lines(s, ind='      '):
    out = []
    if s['concept']:
        out.append(f"{ind}concept: {s['concept']}")
    if s['terms']:
        out.append(ind + 'terms: ' + '; '.join(f"{t.get('name','')} = {t.get('mean','')}" for t in s['terms']))
    if s['symbols']:
        def sym(x):
            o = x.get('orig') or {}
            alias = ''.join(f" [{k}: {v}]" for k, v in o.items())
            return f"${x.get('tex','')}$ = {x.get('mean','')}{alias}"
        out.append(ind + 'symbols: ' + '; '.join(sym(x) for x in s['symbols']))
    if s['recaps']:
        out.append(ind + 'recaps: ' + ', '.join(s['recaps']))
    return out


def outline(d, tab):
    data = load(d)
    if not data['deck']:
        print(f'## {d} ({tab}): could not read: {data["error"]}')
        return
    D, S = data['deck'], data['slides']
    head = {}
    for c in D['chapters']:
        head.setdefault(c.get('at'), []).append(('# ' if c.get('h') == 1 else '## ') + c.get('title', ''))
    nreg = sum(1 for s in S if s['concept'] or s['terms'] or s['symbols'])
    print(f'===== {d} ({tab}): {len(S)} pages' + (f', {nreg} registered' if nreg else ', no registrations yet')
          + (f', {len(D["planned"])} planned' if D['planned'] and not S else ''))
    for i, s in enumerate(S, 1):
        for h in head.get(s['id'], []):
            print('   ' + h)
        print(f"{i:4d}  {s['id']} | {plain(s['title'])}" + (f"   !! {s['error']}" if s['error'] else ''))
        for line in reg_lines(s):
            print(line)


def grep(word, facts):
    w = word.lower()
    for d, tab in shelf():
        data = load(d)
        for i, s in enumerate(data['slides'], 1):
            fields = [('title', plain(s['title'])), ('prop', plain(s['prop']))] + [('reg', l.strip()) for l in reg_lines(s)]
            if facts:
                fields += [('fact', plain(f)) for f in s['facts']]
            for k, v in fields:
                j = v.lower().find(w)
                if j >= 0:
                    print(f"{d}/{s['id']} (p.{i}) [{k}] …{v[max(0, j - 70):j + len(word) + 70]}…")


def show(ref):
    d, pid = ref.split('/', 1)
    data = load(d)
    for i, s in enumerate(data['slides'], 1):
        if s['id'] == pid:
            print(f"{d}/{pid}  (page {i} of {len(data['slides'])})")
            print('title:', plain(s['title']))
            if s['prop']:
                print('prop: ', plain(s['prop']))
            for line in reg_lines(s, ''):
                print(line)
            for k, f in enumerate(s['facts'], 1):
                print(f'{k:3d}. {plain(f)}')
            return
    print(f'{ref}: no such page in the slides list of {d}')


def main(a):
    if not os.path.exists(JSC):
        sys.exit('needs macOS JavaScriptCore (jsc) at ' + JSC)
    if '--grep' in a:
        grep(a[a.index('--grep') + 1], '--facts' in a)
    elif '--show' in a:
        show(a[a.index('--show') + 1])
    elif a:
        tabs = dict(shelf())
        outline(a[0], tabs.get(a[0], '?'))
    else:
        for d, tab in shelf():
            outline(d, tab)


if __name__ == '__main__':
    main(sys.argv[1:])
