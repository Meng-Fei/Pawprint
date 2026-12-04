#!/usr/bin/env python3
"""Which slides the rule check (engine/check.sh) has to look at, and remembering which slides passed.

A slide passed once stays passed until its own file changes, or something every slide shares changes (the engine, the deck's
shared scripts such as kit.js and refs.js, the shelf files). deck.js is not counted as shared: adding a slide changes it, and the
slide order alone does not change what a slide draws.
The memory is a cache (~/.cache/reading-check/), not part of the readings: deleting it only means the next check looks at every slide.

  check-scope.py plan          print the query part for index.html: "&only=id1,id2" (the slides to check), "" for all,
                               or SKIP when no file of the reading changed since the last check that passed
  check-scope.py record        read check.sh's final report on stdin and remember the checked slides that have no failure line
Run in the deck folder. CHECK_ALL=1 in the environment makes "plan" ask for every slide.
"""
import hashlib, json, os, pathlib, re, sys

deck = pathlib.Path.cwd().resolve()
engine = (deck / '..' / 'engine').resolve()
cache_dir = pathlib.Path.home() / '.cache' / 'reading-check'
# READING_CHECK_KEY: the commit hook checks a copy of the staged files in a temporary folder; it passes the real deck
# folder here so the copy shares the real folder's memory (the memory is by file content, so sharing it is safe)
cache_file = cache_dir / (hashlib.sha1(os.environ.get('READING_CHECK_KEY', str(deck)).encode()).hexdigest()[:16] + '.json')
plan_file = cache_dir / (cache_file.stem + '.plan.json')


def sha(*paths):
    h = hashlib.sha1()
    for p in paths:
        h.update(str(p.name).encode())
        h.update(p.read_bytes() if p.exists() else b'-')
    return h.hexdigest()


def keys():
    shared = sorted([*engine.glob('*.js'), *engine.glob('*.css'), *[p for p in deck.glob('*.js') if p.name != 'deck.js'],
                     deck / '..' / 'basic-words.js', deck / '..' / 'projects.js'])
    common = sha(*shared)
    s = (deck / 'deck.js').read_text()
    m = re.search(r"slides:\[([^\]]*)\]", s)
    ids = re.findall(r"'([^']+)'", m.group(1)) if m else []
    # a slide taken off a debt list (layout-debt.txt, ref-debt.txt) must be checked again under that rule
    debt = {f: {l.strip() for l in (deck / f).read_text().splitlines()} if (deck / f).exists() else set() for f in ('layout-debt.txt', 'ref-debt.txt')}
    return {i: hashlib.sha1((common + sha(deck / 'slides' / f'{i}.js') + ''.join(str(i in d) for d in debt.values())).encode()).hexdigest() for i in ids}


def load(f):
    try:
        return json.loads(f.read_text())
    except Exception:
        return {}


if sys.argv[1:] == ['plan']:
    k = keys()
    passed = load(cache_file)
    todo = list(k) if os.environ.get('CHECK_ALL') else [i for i in k if passed.get(i) != k[i]]
    dk = sha(deck / 'deck.js', *sorted((deck / 'slides').glob('*.js')))
    cache_dir.mkdir(parents=True, exist_ok=True)
    plan_file.write_text(json.dumps({'keys': k, 'todo': todo, 'deck': dk}))
    # nothing changed since the last check that passed: no need to open the browser at all
    print('SKIP' if not todo and passed.get('__deck__') == dk else '' if len(todo) == len(k) else '&only=' + ','.join(todo))
elif sys.argv[1:] == ['record']:
    report = sys.stdin.read()
    plan = load(plan_file)
    k, todo = plan.get('keys', {}), plan.get('todo', [])
    failed = set(re.findall(r'slide \d+ \(([^)]*)\)', report))
    passed = load(cache_file)
    if report.startswith('PASS'):
        for i in todo:
            passed[i] = k[i]
        passed['__deck__'] = plan.get('deck')
    else:
        for i in todo:
            if i not in failed:
                passed[i] = k[i]
            else:
                passed.pop(i, None)
    passed = {i: v for i, v in passed.items() if i in k or i == '__deck__'}
    cache_file.write_text(json.dumps(passed, indent=0))
    print(f'{len(todo)} of {len(k)} slides checked this time; the other {len(k) - len(todo)} passed before and have not changed')
else:
    sys.exit(__doc__)
