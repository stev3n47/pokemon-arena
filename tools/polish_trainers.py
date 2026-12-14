#!/usr/bin/env python3
"""SUPERSEDED: written for the Gen 3 trainer set and not used for the current Gen 5 sheets
(tools/import_gen5_trainers.py). Kept for reference.

Polish every trainer sprite sheet under trainers/sprite/300xx/ in place:

- Upscale 2x with nearest-neighbor so each 16×32 Gen-3 Emerald sprite becomes
  a crisp 32×64 one at the same pixel-art style.
- Add a 1-pixel black outline on the alpha edge of every frame so the trainer
  silhouettes read against the 3D grass the way the PMDCollab Pokémon do.
- Lift saturation and darken shadows slightly so flat Gen-3 palettes feel
  closer to the shaded PMDCollab look.
- Rewrite AnimData.xml with the new 32/64 frame dims — the engine reads those
  at load time, so no index.html change is needed for sprite size.

Idempotent: a sheet already containing the outline sentinel (a stored flag in
a sidecar `.polished` file) is skipped so repeated runs stay cheap.

Usage:
    python3 tools/polish_trainers.py           # polish all
    python3 tools/polish_trainers.py --force   # repolish even if sentinel present
"""
import argparse
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1] / "trainers" / "sprite"
ANIM_XML = """<?xml version="1.0" encoding="utf-8"?>
<AnimData>
    <ShadowSize>1</ShadowSize>
    <Anims>
        <Anim>
            <Name>Walk</Name>
            <FrameWidth>{fw}</FrameWidth>
            <FrameHeight>{fh}</FrameHeight>
            <Durations><Duration>10</Duration><Duration>10</Duration><Duration>10</Duration></Durations>
        </Anim>
        <Anim>
            <Name>Idle</Name>
            <FrameWidth>{fw}</FrameWidth>
            <FrameHeight>{fh}</FrameHeight>
            <Durations><Duration>40</Duration></Durations>
        </Anim>
        <Anim><Name>Attack</Name><CopyOf>Walk</CopyOf></Anim>
        <Anim><Name>Shoot</Name><CopyOf>Walk</CopyOf></Anim>
        <Anim><Name>Charge</Name><CopyOf>Idle</CopyOf></Anim>
        <Anim><Name>Hurt</Name><CopyOf>Idle</CopyOf></Anim>
        <Anim><Name>Sleep</Name><CopyOf>Idle</CopyOf></Anim>
        <Anim><Name>Hop</Name><CopyOf>Walk</CopyOf></Anim>
    </Anims>
</AnimData>
"""


def strip_chromakey(im: Image.Image, tol: int = 24) -> Image.Image:
    """The pokeemerald sprite sheets use a solid GBA chromakey color (a specific
    teal, ~RGB 115,197,164) in place of a real alpha channel — `import_trainers.py`
    kept it as is. Make every pixel within `tol` of the top-left color fully
    transparent so the sheets behave like SpriteCollab PNGs."""
    im = im.convert("RGBA")
    px = im.load()
    kr, kg, kb, _ = px[0, 0]
    tol2 = tol * tol
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            dr, dg, db = r - kr, g - kg, b - kb
            if dr * dr + dg * dg + db * db < tol2:
                px[x, y] = (0, 0, 0, 0)
    return im


def outline_and_saturate(im: Image.Image) -> Image.Image:
    """Add a 1-pixel black outline on the alpha edge, then bump color saturation
    a touch. Operates on the whole sheet frame-by-frame-agnostic — it works per
    pixel from alpha, so sheets with multiple frames side-by-side stay correct
    as long as frames are separated by transparent pixels."""
    w, h = im.size
    alpha = im.split()[-1]
    # Dilate the alpha mask by 1 pixel in each direction — gives us the outline mask
    # (new opaque pixels wherever a neighbor was opaque but this pixel wasn't)
    dilated = alpha.filter(ImageFilter.MaxFilter(3))
    # Outline = dilated - original
    outline = Image.eval(dilated, lambda v: 255 if v >= 128 else 0)
    orig = Image.eval(alpha, lambda v: 255 if v >= 128 else 0)
    # pixels in outline but not in orig → black
    out = im.copy()
    px_out = out.load()
    px_out_mask = outline.load()
    px_orig_mask = orig.load()
    for y in range(h):
        for x in range(w):
            if px_out_mask[x, y] and not px_orig_mask[x, y]:
                px_out[x, y] = (0, 0, 0, 230)  # soft black outline
    # Lift saturation of the originally opaque pixels a touch, darken deepest shadows
    px = out.load()
    for y in range(h):
        for x in range(w):
            if not px_orig_mask[x, y]:
                continue
            r, g, b, a = px[x, y]
            mx, mn = max(r, g, b), min(r, g, b)
            if mx == mn:
                # grey — leave alone
                continue
            # bump saturation ~12%
            avg = (r + g + b) / 3
            nr = int(min(255, max(0, avg + (r - avg) * 1.12)))
            ng = int(min(255, max(0, avg + (g - avg) * 1.12)))
            nb = int(min(255, max(0, avg + (b - avg) * 1.12)))
            px[x, y] = (nr, ng, nb, a)
    return out


def polish_sheet(src_path: Path) -> tuple[int, int]:
    """Strip the pokeemerald chromakey, upscale 2x nearest, add outline + saturate, save back.
    Returns the sheet's post-upscale (width, height)."""
    im = Image.open(src_path).convert("RGBA")
    im = strip_chromakey(im)
    w, h = im.size
    upscaled = im.resize((w * 2, h * 2), Image.NEAREST)
    polished = outline_and_saturate(upscaled)
    polished.save(src_path, optimize=True)
    return upscaled.size


def polish_trainer(folder: Path, force: bool) -> bool:
    sentinel = folder / ".polished"
    if sentinel.exists() and not force:
        return False
    walk = folder / "Walk-Anim.png"
    idle = folder / "Idle-Anim.png"
    xml = folder / "AnimData.xml"
    if not (walk.exists() and idle.exists() and xml.exists()):
        return False
    polish_sheet(walk)
    polish_sheet(idle)
    # Walk sheet is fw*3 wide, fh*8 tall. Idle is fw wide, fh*8 tall. Upscaling doubled both.
    # New fw = old fw * 2, new fh = old fh * 2 → 32 × 64 for the standard GBA layout.
    idle_im = Image.open(idle)
    new_fw = idle_im.size[0]  # idle is 1 frame wide
    new_fh = idle_im.size[1] // 8
    xml.write_text(ANIM_XML.format(fw=new_fw, fh=new_fh))
    sentinel.write_text("1\n")
    return True


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--force", action="store_true", help="repolish even if sentinel is present")
    args = ap.parse_args()
    if not ROOT.is_dir():
        print(f"not found: {ROOT}"); return 1
    done, skipped = 0, 0
    for folder in sorted(ROOT.iterdir()):
        if not folder.is_dir(): continue
        if polish_trainer(folder, args.force):
            print(f"  polished  {folder.name}")
            done += 1
        else:
            skipped += 1
    print(f"\n{done} polished, {skipped} skipped")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
