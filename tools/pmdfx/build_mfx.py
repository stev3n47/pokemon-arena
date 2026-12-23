#!/usr/bin/env python3
"""Build the move effect table (MFX) from PMD Origins' own move data.

PMD Origins (github.com/audinowho/PMDODump) keeps, for every move, which Mystery Dungeon effect
graphics it plays and where: its Data/Skill/<move>.json files. This script reads those files for
the game's own moves (DATA.moves in js/core/data.js), sorts each effect by the role it plays in PMD
Origins, and writes a compact table into js/core/movefx.js between the MFX markers. The graphics
themselves are not copied: the game loads them live from the same archive (Content/Particle and
Content/Beam), as it does the move sounds.

Roles (where an effect plays):
  c  cast: on the user as the move starts (charge-ups, PreActions, ActionFX, IntroFX)
  t  travel: the sprite a projectile flies as (ProjectileAction / ThrowAction / DashAction Anim)
  s  stream: particles a projectile sheds along its path (StreamEmitter)
  k  strike: one effect where the move lands (a SingleEmitter on the hitbox: Bite, X-Scissor...)
  a  area: particles spread over the area the move covers (area emitters, tile emitters)
  x  explosion: where a projectile bursts (Explosion emitters, ExplodeFX)
  h  hit: on each Pokemon the move hits (Data.HitFX)
  b  beam: a beam from the user (WaveMotionAction Anim: Hyper Beam, Solar Beam)
  z  column: a column of light or lightning dropped onto the target (ColumnAnim: Thunderbolt)
Wall-breaking effects (Data.OnHitTiles) and full-screen overlays (Content/BG) are left out.

Usage:
  python3 -I tools/pmdfx/build_mfx.py --dump DIR [--check]

DIR is a checkout of github.com/audinowho/DumpAsset holding at least Data/Skill,
Content/Particle and Content/Beam (a sparse checkout of those three folders is enough).
--check prints the table and a summary without writing anything.
"""
import argparse, json, os, re, struct, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_JS = os.path.join(ROOT, 'js', 'core', 'data.js')
OUT_JS = os.path.join(ROOT, 'js', 'core', 'movefx.js')
BEGIN, END = '/* MFX:BEGIN */', '/* MFX:END */'
ROLES = 'ctskaxhbz'
# the hit spark every damaging hit plays in PMD Origins (the engine adds it; no move file names it)
ALWAYS = ['Hit_Neutral', 'Hit_Super_Effective']


def tname(o):
    return (o.get('$type', '') if isinstance(o, dict) else '').split(',')[0].split('.')[-1]


def skill_file(dump, name):
    return os.path.join(dump, 'Data', 'Skill', re.sub(r'[^a-z0-9]+', '_', name.lower()).strip('_') + '.json')


def role_of(path, emitter, wrap, src):
    """Which role an effect reference at this JSON path plays, or None to leave it out."""
    p = '.'.join(path)
    if 'OnHitTiles' in p or src == 'BG':
        return None
    if wrap == 'ColumnAnim':
        return 'z'
    if p.startswith('Data.HitFX'):
        return 'h'
    if p.startswith('Explosion'):
        return 'x'
    if p.startswith(('Data.BeforeTryActions', 'Data.IntroFX', 'HitboxAction.PreActions', 'HitboxAction.ActionFX')):
        return 'c'
    if p == 'HitboxAction.Anim':
        return 'b' if src == 'Beam' else 't'
    if p.startswith('HitboxAction.StreamEmitter'):
        return 's'
    if p.startswith('HitboxAction.Emitter'):
        return 'k' if emitter in ('SingleEmitter', 'MoveToEmitter', 'RepeatEmitter') else 'a'
    if p.startswith('HitboxAction.TileEmitter'):
        return 'a'
    return None


def refs(obj, files):
    """Every effect reference in a move file: (role, name, frame time, start, end, dir, under)."""
    out = []

    def walk(o, path, emitter, wrap, action):
        if isinstance(o, dict):
            t = tname(o)
            if t.endswith('Emitter'):
                emitter = t
            if t.endswith('Anim') and 'Anim' in o:
                wrap = t
            if t.endswith('Action') and path and path[-1] == 'HitboxAction':
                action = t
            nm = o.get('AnimIndex')
            if nm and nm in files:
                r = role_of(path, emitter, wrap, files[nm][0])
                if r == 'a' and action == 'SelfAction':
                    r = 'c'  # a move used on oneself plays its area on the user
                if r:
                    back = bool(path) and path[-1] == 'AnimBack' or (len(path) > 1 and path[-2] == 'AnimBack')
                    out.append((r, nm, max(1, int(o.get('FrameTime', 1) or 1)), int(o.get('StartFrame', -1)), int(o.get('EndFrame', -1)), int(o.get('AnimDir', -1)), back))
            for k, v in o.items():
                if k != '$type':
                    walk(v, path + [k], emitter, wrap, action)
        elif isinstance(o, list):
            for v in o:
                walk(v, path, emitter, wrap, action)

    walk(obj, [], '', '', '')
    return out


def read_files(dump):
    """name -> (src, info) for every particle (.dir) and beam (.beam) in the archive."""
    files = {}
    for sub, ext, src in (('Particle', '.dir', 'P'), ('Beam', '.beam', 'Beam')):
        d = os.path.join(dump, 'Content', sub)
        for f in sorted(os.listdir(d)):
            if not f.endswith(ext):
                continue
            b = open(os.path.join(d, f), 'rb').read()
            n = struct.unpack('<q', b[:8])[0]
            t = b[8 + n:]
            w, h = struct.unpack('>II', b[8 + 16:8 + 24])  # the PNG's IHDR
            if src == 'P':
                fw, fh, dt, fc = struct.unpack('<4i', t[:16])
                cols = max(1, w // max(1, fw))
                files[f[:-len(ext)]] = (src, (fw, fh, dt, max(1, min(fc if fc > 0 else cols, cols))))
            else:
                k = struct.unpack('<i', t[:4])[0]
                rc = [struct.unpack('<4i', t[4 + 16 * i:20 + 16 * i]) for i in range(k)]
                fr = struct.unpack('<i', t[4 + 16 * k:8 + 16 * k])[0]
                g = k // 3  # head, body and tail frames, each a row of equal cells
                sz = [rc[0][2:], rc[g][2:], rc[2 * g][2:]]
                ok = k == 3 * g and fr == g and all(rc[q * g + i] == (i * sz[q][0], [0, sz[0][1], sz[0][1] + sz[1][1]][q], sz[q][0], sz[q][1]) for q in range(3) for i in range(g))
                if not ok:
                    print('skipping beam with an unexpected layout:', f, file=sys.stderr)
                    continue
                files[f[:-len(ext)]] = (src, (g,) + sz[0] + sz[1] + sz[2])
    return files


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dump', required=True, help='DumpAsset checkout (Data/Skill, Content/Particle, Content/Beam)')
    ap.add_argument('--check', action='store_true', help='print the table, write nothing')
    a = ap.parse_args()
    m = re.search(r'^const DATA = (\{.*\});\s*$', open(DATA_JS, encoding='utf-8').read(), re.M)
    src_js = open(OUT_JS, encoding='utf-8').read()
    moves = [mv[0] for mv in json.loads(m.group(1))['moves']]
    files = read_files(a.dump)

    used, table, nodata, empty = list(ALWAYS), {}, [], []
    for name in dict.fromkeys(moves):
        f = skill_file(a.dump, name)
        if not os.path.exists(f):
            nodata.append(name)
            continue
        j = json.load(open(f, encoding='utf-8-sig'))['Object']
        per = {}
        for r, nm, ft, s, e, d, back in refs(j, files):
            lst = per.setdefault(r, [])
            hit = next((x for x in lst if x[0] == nm), None)
            if hit:  # the same graphic again (Ember lists each still of its fireball): play it whole
                if (hit[2], hit[3]) != (s, e):
                    hit[2] = hit[3] = -1
                continue
            lst.append([nm, ft, s, e, d, back])
        if not per:
            empty.append(name)
            continue
        for lst in per.values():
            for x in lst:
                if x[0] not in used:
                    used.append(x[0])
        table[name] = per

    idx = {n: i for i, n in enumerate(used)}

    def b36(v):
        s, v = '', int(v)
        while True:
            s = '0123456789abcdefghijklmnopqrstuvwxyz'[v % 36] + s
            v //= 36
            if not v:
                return s

    def enc(x):  # file.frametime[.start.end][.dDIR][.u]
        nm, ft, s, e, d, back = x
        o = b36(idx[nm]) + '.' + b36(ft)
        if s >= 0 or e >= 0:
            o += '.' + str(max(s, 0)) + '.' + str(e)
        if d >= 0:
            o += '.d' + str(d)
        if back:
            o += '.u'
        return o

    flist = []
    for n in used:
        src, info = files[n]
        flist.append(n + ':' + ('b' if src == 'Beam' else 'p') + ':' + ','.join(str(v) for v in info))
    rows = []
    for name, per in table.items():
        rows.append(name + '=' + ';'.join(r + ':' + ','.join(enc(x) for x in per[r]) for r in ROLES if r in per))

    block = (BEGIN + '\n'
             '// Mystery Dungeon move effects, as PMD Origins assigns them in its Data/Skill files (built by tools/pmdfx/build_mfx.py).\n'
             '// MFX_F: name:p:frameW,frameH,dirType,frames (a particle strip) or name:b:frames,headW,headH,bodyW,bodyH,tailW,tailH (a beam).\n'
             '// MFX[move] = { role: [[file, frameTime, start, end, dir, under]] }, roles c t s k a x h b z (see the tool).\n'
             "const MFX_F = '" + '|'.join(flist) + "'.split('|').map(function (s) { const q = s.split(':'), v = q[2].split(',').map(Number); return { n: q[0], b: q[1] === 'b', v: v }; });\n"
             "const MFX = {}; '" + '|'.join(rows) + "'.split('|').forEach(function (e) { const k = e.split('='), o = MFX[k[0]] = {}; k[1].split(';').forEach(function (r) { o[r[0]] = r.slice(2).split(',').map(function (a) { const q = a.split('.'), d = q.find(function (x) { return x[0] === 'd'; }); return [parseInt(q[0], 36), parseInt(q[1], 36), q.length > 3 && q[2][0] !== 'd' && q[2] !== 'u' ? +q[2] : -1, q.length > 3 && q[3][0] !== 'd' && q[3] !== 'u' ? +q[3] : -1, d ? +d.slice(1) : -1, q.indexOf('u') > 0]; }); }); });\n"
             + END)

    cover = len(table)
    print(f'{len(moves)} moves: {cover} with Mystery Dungeon effects, {len(empty)} with PMD Origins data but no effect '
          f'(contact moves: they show the hit spark alone), {len(nodata)} not in PMD Origins: {", ".join(nodata)}')
    print(f'{len(used)} effect files, table {len(block)} bytes')
    if a.check:
        print(block)
        return
    if BEGIN not in src_js:
        sys.exit('markers not found in js/core/movefx.js: add ' + BEGIN + ' / ' + END + ' where the table goes')
    src_js = re.sub(re.escape(BEGIN) + r'.*?' + re.escape(END), lambda _: block, src_js, flags=re.S)
    open(OUT_JS, 'w', encoding='utf-8').write(src_js)
    print('written into js/core/movefx.js')


if __name__ == '__main__':
    main()
