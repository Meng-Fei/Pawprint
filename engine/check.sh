#!/bin/bash
# Rule checks before every commit:
#  1. every number on a slide drawing or readout is either clickable to its source or marked (AI);
#  2. every evidence PDF can be paged through in full: each source panel holds every page (page check),
#     and docs n in deck.js equals the PDF's real page count (below, read from the PDF file).
#  3. every slide loads and draws (a broken slide is shown as an error card and reported here).
#  4. layout and controls (lines that start with "layout:"): in the first state and after every knob is moved, no two labels
#     overlap, no label touches a knob row (each row of a knob is one solid box), knob rows do not touch, and nothing leaves the drawing; every knob changes something on its slide; every source badge can be clicked.
#     A deck may list older slides by id in layout-debt.txt (skipped for rule 4 only); take a slide off that list when you next work on it.
#  5. definitions (decks with defs:true and content checks on): every symbol in a formula and every all-capital abbreviation is
#     registered; and (lines that start with "symtext:") no symbol is written as plain text (f1, X2): plain text escapes the definition
#     check and the hover bubble.
#     Older slides can be listed the same way: symtext-debt.txt skips the "symtext:" lines, def-debt.txt the definition lines,
#     ref-debt.txt the referring-words lines. Never add a new slide to any of these lists.
# Renders the deck's index.html in headless Chrome (?check) and reads the result the page writes into <pre id="numcheck">.
# Usage: engine/check.sh <deck folder>   (default: the current folder); CHECK_ALL=1 engine/check.sh … checks every slide again
HERE=$(cd "$(dirname "$0")" && pwd)
cd "${1:-.}" || exit 1
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# only the slides that changed since they last passed are checked slide by slide (engine/tools/check-scope.py); CHECK_ALL=1 checks every slide
SCOPE=$(python3 "$HERE/tools/check-scope.py" plan)
if [ "$SCOPE" = SKIP ]; then echo "PASS (nothing changed since the last check that passed)"; exit 0; fi
OUT=$("$CH" --headless=new --disable-gpu --allow-file-access-from-files --window-size=1600,1000 --virtual-time-budget=8000 --dump-dom "file://$PWD/index.html?check$SCOPE" 2>/dev/null | perl -0ne 'print $1 if /<pre id="numcheck">(.*?)<\/pre>/s')
if [ -z "$OUT" ]; then echo "number check: page did not report (render failed?)"; exit 1; fi
# docs n vs real page count, read from the PDF itself with the Python standard library (works on any system and on a file
# that was just downloaded): the largest /Count of a /Type /Pages node, searched in the file and inside compressed object streams
BAD=$(python3 - <<'PY'
import re,zlib,pathlib
def pages(b):
    chunks=[b]
    for m in re.finditer(rb"/Type\s*/ObjStm\b",b):
        k=b.find(b"stream",m.end())
        if k<0: continue
        k+=6; k+=2 if b[k:k+2]==b"\r\n" else 1
        try: chunks.append(zlib.decompressobj().decompress(b[k:k+50_000_000]))
        except zlib.error: pass
    c=[int(x) for ch in chunks for t in re.findall(rb"/Type\s*/Pages\b[^>]*?/Count\s+(\d+)|/Count\s+(\d+)[^>]*?/Type\s*/Pages\b",ch) for x in t if x]
    return max(c) if c else None
s=pathlib.Path('deck.js').read_text()
blk=s[s.index(' docs:{'):]; blk=blk[:blk.index('\n },')]
for k,n,pdf in re.findall(r"^\s+(\w+):\{.*?n:(\d+),.*?pdf:'([^']+)'",blk,re.M):
    p=pathlib.Path(pdf)
    if not p.exists(): print(f"{k}: missing {pdf}"); continue
    real=pages(p.read_bytes())
    if real is None: print(f"{k}: cannot read page count of {pdf}")
    elif real!=int(n): print(f"{k}: deck.js says n={n} but the PDF has {real} pages")
# a source id defined twice in refs.js: the later one silently replaces the earlier, so badges jump to the wrong place
from collections import Counter
r=pathlib.Path('refs.js')
if r.exists():
    for key,c in Counter(re.findall(r"^\s+(\w+):\{",r.read_text(),re.M)).items():
        if c>1: print(f"refs.js: source id {key} is defined {c} times; give each place its own id")
PY
)
if [ -n "$BAD" ]; then OUT=$(printf 'FAIL\n%s\n%s' "$BAD" "${OUT#PASS}"); fi
OUT=$(printf '%s\n' "$OUT" | python3 -c '
import re,sys,os
def load(f): return {l.strip() for l in open(f) if l.strip() and not l.startswith("#")} if os.path.exists(f) else set()
debt={"layout":load("layout-debt.txt"),"refer":load("ref-debt.txt"),"symtext":load("symtext-debt.txt"),"definitions":load("def-debt.txt")}
keep=[l for l in sys.stdin.read().splitlines() if not ((m:=re.match(r"(layout|refer|symtext|definitions): slide \d+ \(([^)]*)\):",l)) and m.group(2) in debt[m.group(1)])]
body=[l for l in keep if l not in ("FAIL","PASS")]
note=", ".join(f"{k} rule skipped on {len(v)} older slides ({k}-debt list)" for k,v in debt.items() if v).replace("layout-debt list","layout-debt.txt").replace("refer-debt list","ref-debt.txt").replace("symtext-debt list","symtext-debt.txt").replace("definitions-debt list","def-debt.txt")
print("\n".join(["FAIL"]+body) if body else "PASS"+(f" ({note})" if note else ""))')
echo "$OUT"
printf '%s\n' "$OUT" | python3 "$HERE/tools/check-scope.py" record
case "$OUT" in PASS*) exit 0;; *) exit 1;; esac
