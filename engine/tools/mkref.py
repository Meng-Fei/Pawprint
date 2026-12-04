"""Make refs.js lines from phrases.
Usage: python mkref.py <deck folder> <queries.json>
queries.json: {"ref_key": ["doc key in deck.js", page (1-based), "phrase to highlight", optional "second phrase", ...], ...}
For each key prints one line  key:{doc,page,x,y,w,h,keys:[...]},  // quoted phrases
The passage box is the text block (paragraph) that contains the first phrase (or a few lines around it when the PDF stores one block per line);
keys are the boxes of the phrases inside that passage. Always look at the page afterwards to confirm the box sits on the passage.
A phrase that is not found is reported as NOT FOUND (search is exact; try a shorter phrase without line breaks or ligatures)."""
import sys,re,json,pathlib,fitz
deck=pathlib.Path(sys.argv[1]); Q=json.load(open(sys.argv[2]))
src=(deck/'deck.js').read_text()
pdf={k:p for k,p in re.findall(r"^\s+(\w+):\{.*?pdf:'([^']+)'",src,re.M)}
main=re.search(r"main:'(\w+)'",src).group(1)
f=lambda v,n=4:('%.*f'%(n,v)).rstrip('0').rstrip('.') or '0'
for key,(doc,pg,*phr) in Q.items():
    p=fitz.open(deck/pdf[doc])[pg-1]; W,H=p.rect.width,p.rect.height
    hits=[(ph,p.search_for(ph)) for ph in phr]
    miss=[ph for ph,r in hits if not r]
    if miss: print(f'// {key}: NOT FOUND on {doc} p.{pg}: {miss}'); continue
    r0=hits[0][1][0]
    blk=[b for b in p.get_text('blocks') if b[6]==0 and fitz.Rect(b[:4]).intersects(r0)]
    B=fitz.Rect(blk[0][:4]) if blk else fitz.Rect(r0)
    if B.height<.03*H:   # a PDF whose blocks are single lines: take the lines around the phrase, across the text column
        xs=[b for b in p.get_text('blocks') if b[6]==0]
        B=fitz.Rect(min(b[0] for b in xs),max(0,B.y0-.03*H),max(b[2] for b in xs),min(H,B.y1+.03*H))
    keys=','.join('[%s,%s,%s,%s]'%(f(r.x0/W),f(r.y0/H),f((r.x1-r.x0)/W),f((r.y1-r.y0)/H)) for ph,rs in hits for r in ([q for q in rs if q.intersects(B)] or rs[:1])[:3])
    d='' if doc==main else f"doc:'{doc}',"
    print(f" {key}:{{{d}page:{pg},x:{f(B.x0/W,3)},y:{f(B.y0/H,3)},w:{f(B.width/W,3)},h:{f(B.height/H,3)},keys:[{keys}]}},  // {' | '.join(phr)}")
