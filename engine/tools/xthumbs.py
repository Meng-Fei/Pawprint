#!/usr/bin/env python3
"""Pictures for cross-reading cards (D.xref): one PNG of the drawing of every slide of another reading that this reading points to.

  python3 xthumbs.py <reading folder name>

Finds every '<reading>/<slide id>' written in this reading's slides as D.xref(...) or xr(...) or a fact's xr:'...', and saves the drawing of
that slide (title, facts and knobs hidden, see boot.js ?shot=<id>&pic) as <this reading>/xthumbs/<reading>__<slide id>.png. A picture older
than its slide file is made again; the others are kept. Needs Google Chrome and Pillow.
"""
import re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageChops

READING = Path(__file__).resolve().parents[2]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PAT = re.compile(r"""(?:D\.xref\(|xr\(|\bxr:)\s*['"`]([a-z0-9][\w-]*)/([\w.-]+)['"`]""")


def refs(deck):
    out = set()
    for f in (READING / deck / "slides").glob("*.js"):
        out.update(PAT.findall(f.read_text(encoding="utf-8")))
    return sorted(out)


def shoot(dir_, sid, out):
    raw = out.with_suffix(".raw.png")
    url = f"file://{READING / dir_}/index.html?shot={sid}&pic"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--hide-scrollbars",
                    "--window-size=1000,3000", "--force-device-scale-factor=1", "--virtual-time-budget=20000",
                    f"--screenshot={raw}", url], capture_output=True, timeout=180)
    if not raw.exists():
        return False
    im = Image.open(raw).convert("RGB")
    bg = Image.new("RGB", im.size, im.getpixel((2, im.height - 3)))
    box = ImageChops.difference(im, bg).getbbox()
    if box:
        im = im.crop((max(0, box[0] - 6), max(0, box[1] - 6), min(im.width, box[2] + 6), min(im.height, box[3] + 6)))
    im.save(out)
    raw.unlink()
    return True


def main(deck):
    outdir = READING / deck / "xthumbs"
    outdir.mkdir(exist_ok=True)
    for dir_, sid in refs(deck):
        src = READING / dir_ / "slides" / f"{sid}.js"
        out = outdir / f"{dir_}__{sid}.png"
        if not src.exists():
            print(f"{dir_}/{sid}: no such slide file (the rule check reports it too)")
            continue
        if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
            print(f"{dir_}/{sid}: up to date")
            continue
        print(f"{dir_}/{sid}: {'made' if shoot(dir_, sid, out) else 'FAILED (Chrome made no picture)'}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
