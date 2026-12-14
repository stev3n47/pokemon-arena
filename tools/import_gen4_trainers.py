#!/usr/bin/env python3
"""Cut Gen 4 overworld trainers from the HeartGold/SoulSilver and Platinum
sheets into the SpriteCollab-shape folders the game reads:
trainers/sprite/<dex>/{Walk,Idle}-Anim.png plus AnimData.xml.

Run it with the two sheets (read only, never changed):

    python3 -I tools/import_gen4_trainers.py \
        --hgss "<...>/Pokemon HeartGold _ SoulSilver - Overworld - Trainers (Overworld).png" \
        --pt   "<...>/Pokemon Platinum - Non-Playable Characters - NPCs.png"

The manifest (tools/gen4_manifest.json) says, for each trainer class, which
sheet and where:

  hgss  "block": [x, y, w, h]  one trainer is 3 x 4 frames of 32 x 32, read
        row by row as f0..f11. Up = f0 f2 f10, down = f5 f8 f11,
        right = f1 f4 f7, left = f6 f3 f9 (stand, step, step). The blocks sit
        a pixel or two off any global grid, so the 32-px grid is found from
        where the sprites are.
  pt    "col": [x, y]  one trainer is a column of 9 frames of 32 x 32:
        down, up, left, up step x2, down step x2, left step x2. Right is left
        mirrored, as on the DS.

Gen 4 draws swimmers only in the water (a head and a splash), which would
look wrong walking on the island, so the two Swimmers are stand-ins: the
nearest summery walkers on the sheets. Trainers not in the manifest keep the
folders they have.

Out: 4 walk frames a facing (step, stand, step, stand, as the DS walks), one
idle frame, 8 facings: down, down-right, right, up-right, up, up-left, left,
down-left. The diagonals show the side view.
"""
import argparse
import json
import statistics
from pathlib import Path

from PIL import Image

FW = 32
ANIM_XML = """<?xml version="1.0" encoding="utf-8"?>
<AnimData>
    <ShadowSize>1</ShadowSize>
    <Anims>
        <Anim>
            <Name>Walk</Name>
            <FrameWidth>32</FrameWidth>
            <FrameHeight>32</FrameHeight>
            <Durations><Duration>8</Duration><Duration>8</Duration><Duration>8</Duration><Duration>8</Duration></Durations>
        </Anim>
        <Anim>
            <Name>Idle</Name>
            <FrameWidth>32</FrameWidth>
            <FrameHeight>32</FrameHeight>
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
ROWS = ('down', 'right', 'right', 'right', 'up', 'left', 'left', 'left')
HGSS_DIRS = {'up': (0, 2, 10), 'down': (5, 8, 11), 'right': (1, 4, 7), 'left': (6, 3, 9)}
PT_DIRS = {'down': (0, 5, 6), 'up': (1, 3, 4), 'left': (2, 7, 8)}


def clear_bg(im, bg):
    """Every pixel of the background colour becomes fully clear."""
    px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            p = px[x, y]
            if p[3] == 0 or p[:3] == bg[:3]:
                px[x, y] = (0, 0, 0, 0)
    return im


def longest_run(vals):
    best = cur = 0
    for v in vals:
        cur = cur + 1 if v else 0; best = max(best, cur)
    return best


def drop_lines(im):
    """The HGSS sheet has thin coloured rules between some blocks: a row or
    column with an unbroken run over 90% of the block's width or height is
    one (sprites always leave gaps between frames)."""
    px = im.load(); w, h = im.size
    for y in range(h):
        if longest_run(px[x, y][3] for x in range(w)) >= 0.9 * w:
            for x in range(w): px[x, y] = (0, 0, 0, 0)
    for x in range(w):
        if longest_run(px[x, y][3] for y in range(h)) >= 0.9 * h:
            for y in range(h): px[x, y] = (0, 0, 0, 0)
    return im


def hgss_frames(sheet, x, y, w, h):
    blk = sheet.crop((x, y, x + w, y + h))
    blk = drop_lines(clear_bg(blk, blk.getpixel((1, 1))))
    cw, ch = w / 3, h / 4; dx, bot = [], []
    for r in range(4):
        for c in range(3):
            bb = blk.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch))).getbbox()
            if not bb: raise SystemExit(f'empty frame {r * 3 + c} in block at ({x},{y})')
            dx.append(round(c * cw) + (bb[0] + bb[2]) / 2 - FW * c - FW / 2)
            bot.append(round(r * ch) + bb[3] - FW * r)
    ox, oy = round(statistics.median(dx)), max(bot) - FW  # the grid: sprites centred, the lowest feet on the frame's last row
    out = []
    for r in range(4):
        for c in range(3):
            f = Image.new('RGBA', (FW, FW), (0, 0, 0, 0))
            f.paste(blk.crop((ox + FW * c, oy + FW * r, ox + FW * c + FW, oy + FW * r + FW)), (0, 0))
            out.append(f)
    return {d: [out[i] for i in ix] for d, ix in HGSS_DIRS.items()}


def pt_frames(sheet, x, y):
    out = []
    for i in range(9):
        f = sheet.crop((x, y + FW * i, x + FW, y + FW * i + FW))
        out.append(clear_bg(f, f.getpixel((0, 0))))
    d = {k: [out[i] for i in ix] for k, ix in PT_DIRS.items()}
    d['right'] = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in d['left']]
    return d


def write_trainer(dirs, dst):
    walk = Image.new('RGBA', (FW * 4, FW * 8), (0, 0, 0, 0))
    idle = Image.new('RGBA', (FW, FW * 8), (0, 0, 0, 0))
    for r, name in enumerate(ROWS):
        stand, a, b = dirs[name]
        for c, f in enumerate((a, stand, b, stand)): walk.paste(f, (c * FW, r * FW))
        idle.paste(stand, (0, r * FW))
    dst.mkdir(parents=True, exist_ok=True)
    walk.save(dst / 'Walk-Anim.png', optimize=True)
    idle.save(dst / 'Idle-Anim.png', optimize=True)
    (dst / 'AnimData.xml').write_text(ANIM_XML)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--hgss', required=True, help='HGSS Trainers (Overworld) sheet')
    ap.add_argument('--pt', required=True, help='Platinum NPCs sheet')
    ap.add_argument('--manifest', default=str(Path(__file__).with_name('gen4_manifest.json')))
    ap.add_argument('--out', default='trainers', help='output root (default: trainers/)')
    a = ap.parse_args()
    sheets = {'hgss': Image.open(a.hgss).convert('RGBA'), 'pt': Image.open(a.pt).convert('RGBA')}
    if sheets['hgss'].size != (957, 1101) or sheets['pt'].size != (575, 1955):
        raise SystemExit('these are not the sheets the manifest was made for (HGSS 957x1101, Platinum 575x1955)')
    out = Path(a.out); reg_path = out / 'trainers.json'
    reg = json.loads(reg_path.read_text()) if reg_path.exists() else {}
    for e in json.loads(Path(a.manifest).read_text()):
        dex, src = int(e['dex']), e['sheet']
        if src == 'hgss':
            dirs = hgss_frames(sheets['hgss'], *e['block']); where = 'hgss@({},{})'.format(*e['block'][:2])
        else:
            dirs = pt_frames(sheets['pt'], *e['col']); where = 'pt@({},{})'.format(*e['col'])
        write_trainer(dirs, out / 'sprite' / str(dex))
        reg[str(dex)] = {'name': e['name'], 'slug': e['slug'], 'fw': FW, 'fh': FW, 'src': where}
        print(f"  {dex}  {e['name']:12s} {e['slug']:12s} {where}")
    reg_path.write_text(json.dumps(dict(sorted(reg.items())), indent=2) + '\n')


if __name__ == '__main__':
    main()
