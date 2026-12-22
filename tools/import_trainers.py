#!/usr/bin/env python3
"""SUPERSEDED: the Royale now uses Gen 5 sprites (tools/import_gen5_trainers.py); this built the
earlier Gen 3 set and is kept for reference.

Import trainer overworld sprites from the pokeemerald disassembly into
`trainers/sprite/<dex>/` folders shaped like a SpriteCollab Pokémon, so the
engine's existing sprite loader (`js/core/sprites.js`) can draw them with no changes
beyond a path dispatch.

Usage:
    git clone --depth 1 https://github.com/pret/pokeemerald /tmp/pe
    python3 tools/import_trainers.py --source /tmp/pe
"""
import argparse
import json
import sys
from pathlib import Path
from PIL import Image

# (pokeemerald filename stem, trainer class display name)
TRAINERS = [
    ("youngster",    "Youngster"),
    ("lass",         "Lass"),
    ("bug_catcher",  "Bug Catcher"),
    ("hiker",        "Hiker"),
    ("fisherman",    "Fisherman"),
    ("camper",       "Camper"),
    ("picnicker",    "Picnicker"),
    ("black_belt",   "Black Belt"),
    ("swimmer_m",    "Swimmer"),
    ("swimmer_f",    "Swimmer"),
    ("beauty",       "Beauty"),
    ("gentleman",    "Gentleman"),
    ("hex_maniac",   "Hex Maniac"),
    ("expert_m",     "Expert"),
    ("expert_f",     "Expert"),
    ("psychic_m",    "Psychic"),
    ("sailor",       "Sailor"),
    ("rich_boy",     "Rich Boy"),
    ("pokefan_m",    "Pokéfan"),
    ("pokefan_f",    "Pokéfan"),
    ("maniac",       "Ruin Maniac"),
    ("school_kid_m", "School Kid"),
    ("ninja_boy",    "Ninja Boy"),
    ("tuber_m",      "Tuber"),
    ("artist",       "Artist"),
    ("cameraman",    "Cameraman"),
]

BASE_DEX = 30001
SRC_SUB = "graphics/object_events/pics/people"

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


def convert(src_png: Path, dst_dir: Path) -> tuple[int, int]:
    """Read a pokeemerald 9-frame sheet, write SpriteCollab Walk + Idle + AnimData.xml.
    Returns (frame_width, frame_height). Raises ValueError on an unexpected layout."""
    im = Image.open(src_png).convert("RGBA")
    w, h = im.size
    if w % 9 != 0 or w < 72:
        raise ValueError(f"{src_png.name}: width {w} is not a standard 9-frame GBA sheet")
    fw, fh = w // 9, h

    def frame(i):
        return im.crop((i * fw, 0, (i + 1) * fw, fh))

    down = [frame(0), frame(1), frame(2)]
    up = [frame(3), frame(4), frame(5)]
    right = [frame(6), frame(7), frame(8)]
    left = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in right]

    # SpriteCollab row order: down, down-right, right, up-right, up, up-left, left, down-left.
    # Pokeemerald only ships cardinal directions, so diagonals reuse the adjacent cardinal.
    walk_rows = [down, right, right, up, up, left, left, down]
    walk = Image.new("RGBA", (fw * 3, fh * 8), (0, 0, 0, 0))
    for r, row in enumerate(walk_rows):
        for c, img in enumerate(row):
            walk.paste(img, (c * fw, r * fh), img)

    dst_dir.mkdir(parents=True, exist_ok=True)
    walk.save(dst_dir / "Walk-Anim.png", optimize=True)

    idle_rows = [down[0], right[0], right[0], up[0], up[0], left[0], left[0], down[0]]
    idle = Image.new("RGBA", (fw, fh * 8), (0, 0, 0, 0))
    for r, img in enumerate(idle_rows):
        idle.paste(img, (0, r * fh), img)
    idle.save(dst_dir / "Idle-Anim.png", optimize=True)

    (dst_dir / "AnimData.xml").write_text(ANIM_XML.format(fw=fw, fh=fh))
    return fw, fh


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--source", required=True,
                    help="path to a local clone of pret/pokeemerald")
    ap.add_argument("--out", default="trainers",
                    help="output directory (default: trainers/)")
    args = ap.parse_args()

    src_root = Path(args.source) / SRC_SUB
    if not src_root.is_dir():
        sys.exit(f"not found: {src_root}")

    out_root = Path(args.out)
    out_root.mkdir(exist_ok=True)
    registry = {}
    for i, (fname, display) in enumerate(TRAINERS):
        dex = BASE_DEX + i
        src = src_root / f"{fname}.png"
        if not src.exists():
            print(f"  skip  {fname}.png not in source", file=sys.stderr)
            continue
        dst = out_root / "sprite" / str(dex)
        try:
            fw, fh = convert(src, dst)
        except ValueError as e:
            print(f"  skip  {e}", file=sys.stderr)
            continue
        registry[str(dex)] = {"name": display, "src": fname, "fw": fw, "fh": fh}
        print(f"  {dex}  {display:14s}  {fname}.png  ({fw}x{fh} per frame)")

    (out_root / "trainers.json").write_text(json.dumps(registry, indent=2) + "\n")
    credits = ("Pokémon (Game Freak / Nintendo / Creatures Inc.) overworld "
               "trainer sprites, from the pokeemerald disassembly at "
               "https://github.com/pret/pokeemerald.")
    (out_root / "credits.txt").write_text(credits + "\n")
    readme = (
        "# Trainer sprites\n\n"
        "Generated by `tools/import_trainers.py` from the pokeemerald "
        "disassembly (https://github.com/pret/pokeemerald). Each folder "
        "under `sprite/<dex>/` holds a SpriteCollab-shape sheet usable by "
        "the existing sprite loader (`js/core/sprites.js`), keyed by a dex id in "
        "the 30001+ range (separate from Pokémon 1-963 and crossover "
        "fighters 20001+).\n\n"
        "See `trainers.json` for the dex → class mapping.\n\n"
        "The sprites are reshaped from the Gen 3 GBA 9-frame layout "
        "(3 down + 3 up + 3 right, left = horizontal flip) into the 8-row "
        "SpriteCollab layout (down, down-right, right, up-right, up, "
        "up-left, left, down-left) with 3 walk frames per row.\n\n"
        f"Attribution: {credits}\n"
    )
    (out_root / "README.md").write_text(readme)
    print(f"\nWrote {len(registry)} trainers to {out_root}/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
