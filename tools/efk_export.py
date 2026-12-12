#!/usr/bin/env python3
"""Export the Effekseer effects the game plays into assets/efk/.

The effects come from the CC0 sample set that ships with the Effekseer editor (see assets/efk/README.md). The editor
project files (.efkproj / .efkefc) are turned into runtime .efk files with the editor's own command line, then each
effect's textures, models and materials are copied next to it, keeping the relative paths the .efk file stores.
Textures are halved until they fit in TEX_MAX pixels: the game draws effects at one pixel per world pixel, so the
editor's 512-1024px textures would only cost download time.

Usage:
  1. Download and unzip the editor for Linux, e.g.
     https://github.com/effekseer/Effekseer/releases/download/1808/Effekseer1.80.8Linux.zip
     It needs libopengl0 and libglu1-mesa (apt), but no display: -cui runs headless.
  2. python3 tools/efk_export.py <unzipped Effekseer folder>
"""
import os, re, shutil, subprocess, sys
from PIL import Image

# name in assets/efk -> sample project inside the editor's Sample folder
EFFECTS = {
    'ns/MagicThunder': '01_NextSoft01/MagicThunder.efkproj',
    'ns/MagicTornade': '01_NextSoft01/MagicTornade.efkproj',
    'ns/MagicSword': '01_NextSoft01/MagicSword.efkproj',
    'ns/MagicDark': '01_NextSoft01/MagicDark.efkproj',
    'ns/MagicHeal2': '01_NextSoft01/MagicHeal2.efkproj',
    'ns/MagicCold': '01_NextSoft01/MagicCold.efkproj',
    'ns/MagicMeteo': '01_NextSoft01/MagicMeteo.efkproj',
    'ns/PowerUp': '01_NextSoft01/PowerUp.efkproj',
    'tk/ToonWater': '02_Tktk03/ToonWater.efkefc',
    'tk/ToonHit': '02_Tktk03/ToonHit.efkefc',
    'v16/Aura01': '00_Version16/Aura01.efkefc',
    'v16/Barrior01': '00_Version16/Barrior01.efkefc',
    'afm/actionLines_radial2': '01_AndrewFM01/actionLines_radial2.efkproj',
    'afm/fire': '01_AndrewFM01/fire.efkproj',
    'pr/Benediction': '01_Pierre02/Benediction.efkproj',
}
TEX_MAX = 256
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'efk')


def deps(path):
    """Resource paths stored in an .efk file (UTF-16 strings ending in a resource extension)."""
    data = open(path, 'rb').read()
    found = []
    for m in re.finditer(rb'(?:[\x20-\x7e]\x00){3,}', data):
        s = m.group().decode('utf-16le')
        if re.search(r'\.(png|dds|efkmodel|efkmat)$', s, re.I):
            found.append(s.replace('\\', '/'))
    return found


def shrink(path):
    im = Image.open(path)
    w, h = im.size
    if max(w, h) <= TEX_MAX:
        return
    while max(w, h) > TEX_MAX and w % 2 == 0 and h % 2 == 0:
        w, h = w // 2, h // 2
    im.resize((w, h), Image.LANCZOS).save(path, optimize=True)


def main(editor):
    tool = os.path.join(editor, 'Tool', 'Effekseer')
    sample = os.path.join(editor, 'Sample')
    if os.path.isdir(OUT):
        for d in os.listdir(OUT):
            if os.path.isdir(os.path.join(OUT, d)):
                shutil.rmtree(os.path.join(OUT, d))
    for name, src in EFFECTS.items():
        src = os.path.abspath(os.path.join(sample, src))
        dst = os.path.join(OUT, name + '.efk')
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        # the editor resolves paths from its own folder, so both have to be absolute
        subprocess.run([tool, '-cui', '-in', src, '-e', os.path.abspath(dst)], cwd=os.path.dirname(src),
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
        if not os.path.getsize(dst):
            sys.exit('export failed: ' + src)
        for rel in deps(dst):
            a = os.path.normpath(os.path.join(os.path.dirname(src), rel))
            b = os.path.normpath(os.path.join(os.path.dirname(dst), rel))
            if not os.path.exists(a):
                print('  missing', rel, 'for', name)
                continue
            os.makedirs(os.path.dirname(b), exist_ok=True)
            shutil.copyfile(a, b)
            if b.lower().endswith('.png'):
                shrink(b)
        print('exported', name)
    total = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(OUT) for f in fs)
    print('assets/efk: %d KB' % (total // 1024))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
