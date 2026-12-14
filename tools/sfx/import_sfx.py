#!/usr/bin/env python3
"""Turn ripped sound effects (The Sounds Resource packs: .wav, .ogg, .mp3, .flac, .aif, .m4a) into the short files the
game plays in place of its synthesised sounds, and write assets/sfx/sfx.json, which says which file plays for which sound.

  python3 -I tools/sfx/import_sfx.py --list incoming/sfx          every file with its length
  python3 -I tools/sfx/import_sfx.py incoming/sfx tools/sfx/map.json

The map (JSON):
  { "sounds": { "hit": ["Emerald/se_hit.wav"], "ko": ["HGSS/faint.wav"], "ball": ["a.wav", "b.wav"] },
    "gain":   { "hit": 0.8 } }
Each key is one of the game's sound names (below); its files, relative to the source folder, are played in turn at random
(a little faster or slower each time, so a sound heard often does not repeat exactly). gain scales one sound (default 1).
A sound with no file keeps the synthesised one, and so does every sound until its file has loaded.

The game's sounds: pick (menus, a held item, a move learned), swap (sending a Pokemon out), recall (calling it back),
ball (a ball opening in a 1v1 switch), bounce (a ball landing), tick (storm damage), ko (fainting), hit, heavy (a big hit),
block (Protect), status (a status move), dash, dig, swing, charge, shot, pew, beam, boom, ult (an ultimate);
and in the Royale: throw (a Poke Ball thrown), ballin (a wild Pokemon drawn into the ball), wobble (each shake), caught,
breakout (it breaks free), lock and unlock (target lock), door (going in or out of a building), lvl (a level up),
item (an item ball picked up), use (an item used), warp (a wild Pokemon teleporting away).
Each of those falls back on an older sound until it has a file of its own. A hit or heavy hit with a file still layers its
move type's synthesised tone over it. A move with its own Mystery Dungeon sound still plays that one.

Each file becomes mono 16-bit WAV at 22,050 Hz (or 32,000 Hz with --hq), with the silence at either end cut off, the
loudest peak at -1 dBFS, and at most 3 seconds. WAV decodes in every browser with no delay at the start, which matters
for a sound that must land on the hit. Needs ffmpeg. Downloaded files are data: run this with python3 -I.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys

NAMES = ('pick', 'swap', 'recall', 'ball', 'bounce', 'tick', 'ko', 'hit', 'heavy', 'block', 'status', 'dash', 'dig',
         'swing', 'charge', 'shot', 'pew', 'beam', 'boom', 'ult',
         'throw', 'ballin', 'wobble', 'caught', 'breakout', 'lock', 'unlock', 'door', 'lvl', 'item', 'use', 'warp')
EXTS = ('.wav', '.ogg', '.mp3', '.flac', '.aif', '.aiff', '.m4a', '.opus')
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'sfx')
FF = shutil.which('ffmpeg')


def run(args):
    return subprocess.run([FF, '-hide_banner', '-nostdin', '-v', 'info'] + args, capture_output=True, text=True, timeout=60)


def length(path):
    r = run(['-i', path, '-f', 'null', '-'])
    m = re.findall(r'time=(\d+):(\d+):([\d.]+)', r.stderr)
    if not m:
        return None
    h, mi, s = m[-1]
    return int(h) * 3600 + int(mi) * 60 + float(s)


def convert(src, dst, rate):
    trim = ('silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.004,areverse,'
            'silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.02,areverse,'
            'atrim=0:3,aformat=channel_layouts=mono,aresample=%d' % rate)  # (resampled before measuring, so the peak is the final one)
    r = run(['-i', src, '-af', trim + ',volumedetect', '-f', 'null', '-'])
    m = re.search(r'max_volume: (-?[\d.]+) dB', r.stderr)
    if not m:
        raise RuntimeError('could not read it (is it audio?)')
    gain = -1.0 - float(m.group(1))
    r = run(['-y', '-i', src, '-af', trim + ',volume=%.2fdB' % gain, '-ac', '1', '-c:a', 'pcm_s16le',
             '-map_metadata', '-1', '-fflags', '+bitexact', dst])
    if r.returncode or not os.path.exists(dst):
        raise RuntimeError(r.stderr.strip().split('\n')[-1][:200])


def files(src):
    for d, _, fs in os.walk(src):
        for f in sorted(fs):
            if f.lower().endswith(EXTS):
                yield os.path.relpath(os.path.join(d, f), src)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('src', help='folder with the ripped sounds')
    ap.add_argument('map', nargs='?', help='the map (JSON): which file plays for which sound')
    ap.add_argument('--list', action='store_true', help='list the sound files found, with their length')
    ap.add_argument('--hq', action='store_true', help='32,000 Hz instead of 22,050 (DS rips)')
    ap.add_argument('--out', default=OUT, help='where the files and sfx.json go (default assets/sfx)')
    a = ap.parse_args()
    if not FF:
        sys.exit('needs ffmpeg')
    src = os.path.abspath(a.src)
    if a.list or not a.map:
        for rel in files(src):
            n = length(os.path.join(src, rel))
            print('%7s  %s' % ('%.2fs' % n if n is not None else '?', rel))
        return
    spec = json.load(open(a.map, encoding='utf-8'))
    sounds, gains = spec.get('sounds', {}), spec.get('gain', {})
    bad = [k for k in list(sounds) + list(gains) if k not in NAMES]
    if bad:
        sys.exit('not a sound the game plays: ' + ', '.join(bad) + '\n(the sounds: ' + ', '.join(NAMES) + ')')
    os.makedirs(a.out, exist_ok=True)
    for f in os.listdir(a.out):  # files from an earlier run that the map no longer lists would linger
        if f.endswith('.wav') and f.split('.')[0].split('-')[0] in NAMES:
            os.remove(os.path.join(a.out, f))
    man, total, done = {'sounds': {}, 'gain': {}}, 0, {}
    for k in NAMES:
        lst = sounds.get(k) or []
        if isinstance(lst, str):
            lst = [lst]
        outs = []
        for i, rel in enumerate(lst):
            if rel in done:  # a file another sound already uses is written once and listed for both
                outs.append(done[rel])
                print('%-8s %-22s  (the same file)' % (k, done[rel]))
                continue
            name = k + ('-%d' % (i + 1) if len(lst) > 1 else '') + '.wav'
            dst = os.path.join(a.out, name)
            convert(os.path.join(src, rel), dst, 32000 if a.hq else 22050)
            n = os.path.getsize(dst)
            total += n
            outs.append(name)
            done[rel] = name
            print('%-8s %-22s %6.1f KB  <- %s' % (k, name, n / 1024, rel))
        if outs:
            man['sounds'][k] = outs
        if k in gains and gains[k] != 1:
            man['gain'][k] = gains[k]
    with open(os.path.join(a.out, 'sfx.json'), 'w', encoding='utf-8') as f:
        json.dump(man, f, indent=1)
        f.write('\n')
    print('%d sounds, %d files, %.1f KB, written to %s' % (len(man['sounds']), len(done), total / 1024, os.path.relpath(a.out, ROOT)))


if __name__ == '__main__':
    main()
