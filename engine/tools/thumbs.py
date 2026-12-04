#!/usr/bin/env python3
"""Thumbnails for the shelf: one small picture of the drawing of every slide (title, facts, notes and knobs left out).

  python3 thumbs.py                    every reading on the shelf (projects.js)
  python3 thumbs.py <reading> ...      only these readings
  python3 thumbs.py <reading>/<slide id> ...   only these slides (made again even if up to date)

Saves <reading>/thumbs/<slide id>.webp, 480 px wide. A picture older than its slide file is made again; the others are kept;
a picture of a slide that is no longer in the deck is deleted. The drawing is taken like xthumbs.py does it (boot.js ?shot=<id>&pic),
four slides at a time. Needs Google Chrome and Pillow; Chrome does not start inside the command sandbox.
"""
import re, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from xthumbs import READING, shoot  # noqa: E402

WIDTH = 480


def slides_of(deck):
    t = (READING / deck / "deck.js").read_text(encoding="utf-8")
    m = re.search(r"\bslides\s*:\s*\[(.*?)\]", t, re.S)
    return re.findall(r"""['"`]([\w.-]+)['"`]""", m.group(1)) if m else []


def shelf():
    t = (READING / "projects.js").read_text(encoding="utf-8")
    return re.findall(r"""dir\s*:\s*['"`]([\w.-]+)['"`]""", t)


def make(deck, sid, tmp):
    out = READING / deck / "thumbs" / f"{sid}.webp"
    raw = Path(tmp) / f"{deck}__{sid}.png"
    if not shoot(deck, sid, raw):
        return f"{deck}/{sid}: FAILED (Chrome made no picture)"
    im = Image.open(raw).convert("RGB")
    if im.width > WIDTH:
        im = im.resize((WIDTH, max(1, round(im.height * WIDTH / im.width))), Image.LANCZOS)
    im.save(out, "WEBP", quality=78, method=6)
    raw.unlink()
    return f"{deck}/{sid}: made"


def main(args):
    jobs = []
    for a in args or shelf():
        deck, _, one = a.partition("/")
        ids = slides_of(deck)
        d = READING / deck / "thumbs"
        d.mkdir(exist_ok=True)
        if one:
            jobs += [(deck, one)]
            continue
        for f in d.glob("*.webp"):
            if f.stem not in ids:
                f.unlink()
                print(f"{deck}/{f.stem}: removed (not in the deck)")
        for sid in ids:
            src, out = READING / deck / "slides" / f"{sid}.js", d / f"{sid}.webp"
            if src.exists() and not (out.exists() and out.stat().st_mtime >= src.stat().st_mtime):
                jobs.append((deck, sid))
    print(f"{len(jobs)} thumbnails to make")
    bad = 0
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda j: make(*j, tmp), jobs):
            bad += "FAILED" in r
            print(r, flush=True)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(sys.argv[1:])
