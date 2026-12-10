#!/usr/bin/env python3
"""Slice Gen-5 (BW/B2W2) overworld trainer sprites from the Spriters Resource
sheet into the SpriteCollab-shape per-dex folders our engine already reads.

Input: a single PNG sheet. Output: /trainers/sprite/300xx/{Walk,Idle}-Anim.png
plus AnimData.xml, one folder per dex.

The sheet packs each trainer as a block of 3 columns × 4 rows (BW NPC) or
3 × 5 (player-char style) with 16×16 or 32×32 pixel frames. BW row order is
Up, Down, Left, Right (plus an optional 5th alt-pose row we ignore).
SpriteCollab needs 8 rows: down, down-right, right, up-right, up, up-left,
left, down-left — diagonals reuse their nearest cardinal, mirroring the
convention in `import_trainers.py`.

Each block uses its own unique background color as the GBA-style chromakey;
we sample the block's top-left corner and alpha-erase every pixel within tol.

Usage:
    python3 tools/import_gen5_trainers.py \
        --sheet /tmp/.../gen5_sheet.png \
        --manifest tools/gen5_manifest.json
"""
import argparse
import json
from pathlib import Path
from PIL import Image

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
    """Make every pixel within `tol` of the top-left color fully transparent."""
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


def slice_trainer(sheet: Image.Image, x: int, y: int, w: int, h: int,
                  cols: int, rows: int, frame_w: int, frame_h: int,
                  upscale: int = 2) -> tuple[Image.Image, Image.Image, int, int]:
    """Carve out one trainer block and return (walk_sheet, idle_sheet, fw, fh)
    in SpriteCollab 8-row layout. The input block has BW row order
    (Up, Down, Left, Right) and 3 walk frames per row.
    Upscale each frame to match the existing 2x-polished Gen-3 pipeline."""
    block = sheet.crop((x, y, x + w, y + h))
    block = strip_chromakey(block, tol=24)
    if upscale > 1:
        block = block.resize((w * upscale, h * upscale), Image.NEAREST)
        frame_w *= upscale; frame_h *= upscale

    def frame(col: int, row: int) -> Image.Image:
        return block.crop((col * frame_w, row * frame_h, (col + 1) * frame_w, (row + 1) * frame_h))

    # BW row order: 0=Up, 1=Down, 2=Left, 3=Right
    up = [frame(c, 0) for c in range(3)]
    down = [frame(c, 1) for c in range(3)]
    left = [frame(c, 2) for c in range(3)]
    right = [frame(c, 3) for c in range(3)]

    # SpriteCollab row order: down, down-right, right, up-right, up, up-left, left, down-left
    walk_rows = [down, right, right, up, up, left, left, down]
    walk = Image.new("RGBA", (frame_w * 3, frame_h * 8), (0, 0, 0, 0))
    for r, row in enumerate(walk_rows):
        for c, img in enumerate(row):
            walk.paste(img, (c * frame_w, r * frame_h), img)

    idle_rows = [down[0], right[0], right[0], up[0], up[0], left[0], left[0], down[0]]
    idle = Image.new("RGBA", (frame_w, frame_h * 8), (0, 0, 0, 0))
    for r, img in enumerate(idle_rows):
        idle.paste(img, (0, r * frame_h), img)

    return walk, idle, frame_w, frame_h


def _after_upscale_frame_fns():
    pass  # placeholder — slice_trainer updates frame_w/frame_h in place


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--sheet", required=True, help="path to the Gen-5 Overworld Entities PNG")
    ap.add_argument("--manifest", required=True, help="JSON file of 26 trainer specs")
    ap.add_argument("--out", default="trainers", help="output root (default: trainers/)")
    args = ap.parse_args()

    sheet = Image.open(args.sheet).convert("RGBA")
    manifest = json.loads(Path(args.manifest).read_text())
    out_root = Path(args.out)
    out_root.mkdir(exist_ok=True)
    registry = {}

    for entry in manifest:
        dex = int(entry["dex"])
        name = entry["name"]
        slug = entry.get("slug", "")
        x, y, w, h = entry["x"], entry["y"], entry["w"], entry["h"]
        cols, rows = entry.get("cols", 3), entry.get("rows", 4)
        fw, fh = w // cols, h // rows

        dst = out_root / "sprite" / str(dex)
        dst.mkdir(parents=True, exist_ok=True)
        # 32×32 Gen-5 "player-size" blocks already carry enough pixel density; 16×32 NPC blocks still get 2× upscaled.
        upscale = 1 if fw >= 32 else 2
        walk, idle, fw2, fh2 = slice_trainer(sheet, x, y, w, h, cols, rows, fw, fh, upscale=upscale)
        walk.save(dst / "Walk-Anim.png", optimize=True)
        idle.save(dst / "Idle-Anim.png", optimize=True)
        (dst / "AnimData.xml").write_text(ANIM_XML.format(fw=fw2, fh=fh2))
        # Remove the old polish sentinel; these sheets are already final
        sentinel = dst / ".polished"
        if sentinel.exists(): sentinel.unlink()
        registry[str(dex)] = {"name": name, "slug": slug, "fw": fw2, "fh": fh2, "src": f"gen5@({x},{y})"}
        print(f"  {dex}  {name:16s}  {fw2}×{fh2}  from ({x},{y}) {w}×{h}")

    (out_root / "trainers.json").write_text(json.dumps(registry, indent=2) + "\n")
    credits = ("Pokémon (Game Freak / Nintendo / Creatures Inc.) Gen-5 (Black/White, "
               "Black 2/White 2) overworld trainer sprites, sliced from The Spriters "
               "Resource Overworld Entities sheet (sheet #48049, uploaded by various "
               "contributors to spriters-resource.com).")
    (out_root / "credits.txt").write_text(credits + "\n")
    print(f"\n{len(manifest)} trainers imported")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
