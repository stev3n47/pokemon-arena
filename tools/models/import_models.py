#!/usr/bin/env python3
"""Turn ripped 3D models (The Models Resource: .dae, .obj, .gltf/.glb; .fbx/.3ds if the `assimp` tool is installed)
into the small .glb files the Royale's 3D view loads, and write assets/models/models.json, which says what each one
stands in for.

  python3 -I tools/models/import_models.py --list incoming/models          what is there: size, triangles, textures
  python3 -I tools/models/import_models.py incoming/models tools/models/map.json

The map (JSON) lists the models to use, each with:
  src     the ripped file, relative to the source folder
  out     the .glb name to write in assets/models/
  keys    what it replaces: a scenery key from the game's sprite atlas (ATL in index.html: sv_tree1, cp_lantern, ...)
          or bld:<kind> for a building (bld:center, bld:mart, bld:gym, bld:house, bld:lab, ...)
  up      "y" (default) or "z": the axis that is up in the ripped file (most DS rips are Y-up)
  yaw     degrees to turn it so its front faces the camera (south, +Z)
  w       its width in world pixels (default: the width of what it replaces), scale: a factor on that
  y       a lift above the ground, in world pixels
  anchor  "front" to stand its front edge on the prop's foot (buildings), else its middle
Run with --check to convert nothing and only say what the map would do.

The game fits each model to the prop's width, so the ripped file's units do not matter. Textures are kept (embedded in
the .glb); the game draws them unfiltered, like the sprites. Downloaded files are data: run this with python3 -I.
"""
import argparse
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile

try:
    import numpy as np
    import trimesh
except ImportError:  # pragma: no cover
    sys.exit('needs trimesh and pycollada: pip install trimesh pycollada pillow')

EXTS = ('.dae', '.obj', '.gltf', '.glb', '.fbx', '.3ds', '.ply', '.stl', '.off')
NATIVE = ('.dae', '.obj', '.gltf', '.glb', '.ply', '.stl', '.off')
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'models')


def load(path):
    """The file as a trimesh Scene, through assimp for the formats trimesh cannot read."""
    ext = os.path.splitext(path)[1].lower()
    if ext not in NATIVE:
        tool = shutil.which('assimp')
        if not tool:
            raise RuntimeError(ext + ' needs the assimp tool (apt-get install assimp-utils), or convert it to .dae/.glb first')
        tmp = tempfile.mkdtemp()
        dst = os.path.join(tmp, 'm.glb')
        subprocess.run([tool, 'export', path, dst], check=True, capture_output=True, timeout=120)
        path = dst
    s = trimesh.load(path, force='scene', process=False)
    if not isinstance(s, trimesh.Scene):
        s = trimesh.Scene(s)
    return s


def info(s):
    tris, tex, mats = 0, 0, set()
    for g in s.geometry.values():
        if not isinstance(g, trimesh.Trimesh):
            continue
        tris += len(g.faces)
        v = getattr(g, 'visual', None)
        m = getattr(v, 'material', None)
        if m is not None:
            mats.add(id(m))
            img = getattr(m, 'image', None) or getattr(m, 'baseColorTexture', None)
            if img is not None:
                tex += 1
    b = s.bounds if len(s.geometry) else np.zeros((2, 3))
    ext = (b[1] - b[0]).tolist()
    return {'triangles': tris, 'materials': len(mats), 'textured_parts': tex, 'size_xyz': [round(x, 3) for x in ext]}


def files(src):
    for d, _, fs in os.walk(src):
        for f in sorted(fs):
            if f.lower().endswith(EXTS):
                yield os.path.relpath(os.path.join(d, f), src)


def to_glb(s, up):
    """Y-up, every part placed where its node puts it, as .glb bytes (the game turns it with yaw and merges the parts)."""
    M = np.eye(4)
    if up == 'z':
        M = trimesh.transformations.rotation_matrix(-math.pi / 2, [1, 0, 0])
    parts = []
    for node in s.graph.nodes_geometry:
        T, gname = s.graph[node]
        g = s.geometry[gname]
        if not isinstance(g, trimesh.Trimesh) or not len(g.faces):
            continue
        g = g.copy()
        g.apply_transform(M @ T)
        parts.append(g)
    if not parts:
        raise RuntimeError('no triangles in it')
    out = trimesh.Scene()
    for i, g in enumerate(parts):
        out.add_geometry(g, geom_name='part%d' % i)
    return out.export(file_type='glb')


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('src', help='folder with the ripped models')
    ap.add_argument('map', nargs='?', help='the map (JSON): which file stands in for what')
    ap.add_argument('--list', action='store_true', help='list the models found, with their size and triangle count')
    ap.add_argument('--check', action='store_true', help='with a map: say what it would do, write nothing')
    ap.add_argument('--out', default=OUT, help='where the .glb files and models.json go (default assets/models)')
    a = ap.parse_args()
    src = os.path.abspath(a.src)
    if a.list or not a.map:
        rows = []
        for rel in files(src):
            try:
                rows.append(dict(file=rel, **info(load(os.path.join(src, rel)))))
            except Exception as e:  # a broken rip is reported, not fatal
                rows.append({'file': rel, 'error': str(e)[:200]})
        print(json.dumps(rows, indent=1))
        return
    spec = json.load(open(a.map, encoding='utf-8'))
    os.makedirs(a.out, exist_ok=True)
    entries, total = [], 0
    for m in spec.get('models', []):
        rel, name = m['src'], m['out']
        if not name.endswith('.glb') or os.path.basename(name) != name:
            sys.exit('out must be a plain .glb file name: ' + name)
        keys = m.get('keys') or ([m['key']] if m.get('key') else [])
        if not keys:
            sys.exit('no keys for ' + rel)
        s = load(os.path.join(src, rel))
        i = info(s)
        print('%-40s -> %-20s %6d tris  %d textured  keys %s' % (rel[-40:], name, i['triangles'], i['textured_parts'], ','.join(keys)))
        if i['textured_parts'] == 0:
            print('   (no textures found: are the image files next to it, under the names the file asks for?)')
        if a.check:
            continue
        data = to_glb(s, m.get('up', 'y'))
        with open(os.path.join(a.out, name), 'wb') as f:
            f.write(data)
        total += len(data)
        e = {'keys': keys, 'file': name}
        for k in ('yaw', 'w', 'scale', 'y', 'anchor'):
            if m.get(k) not in (None, 0, ''):
                e[k] = m[k]
        entries.append(e)
    if a.check:
        return
    with open(os.path.join(a.out, 'models.json'), 'w', encoding='utf-8') as f:
        json.dump({'models': entries}, f, indent=1)
        f.write('\n')
    print('%d models, %.1f KB, written to %s' % (len(entries), total / 1024, os.path.relpath(a.out, ROOT)))


if __name__ == '__main__':
    main()
