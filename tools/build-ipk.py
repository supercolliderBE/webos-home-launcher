#!/usr/bin/env python3
"""Package launcher/ as a webOS .ipk (no SDK needed).
   python3 -I tools/build-ipk.py   ->  dist/local.home.launcher_<version>_all.ipk
Preview-only icons are left out: the TV has the real ones."""
import io, json, os, tarfile, time

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'launcher')
SKIP = (os.path.join('data', 'icons'), '.DS_Store')

info = json.load(open(os.path.join(SRC, 'appinfo.json')))
app_id, version = info['id'], info['version']
now = int(time.time())

def tar_gz(add):
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode='w:gz', format=tarfile.GNU_FORMAT) as t:
        add(t)
    return buf.getvalue()

def norm(ti):
    ti.uid = ti.gid = 0; ti.uname = ti.gname = 'root'; ti.mtime = now
    ti.mode = 0o755 if ti.isdir() else 0o644
    return ti

def add_dir(t, name):
    ti = tarfile.TarInfo(name); ti.type = tarfile.DIRTYPE; t.addfile(norm(ti))

def data(t):
    base = './usr/palm/applications/' + app_id
    for d in ('./usr', './usr/palm', './usr/palm/applications', base):
        add_dir(t, d)
    for dirpath, dirs, files in os.walk(SRC):
        rel = os.path.relpath(dirpath, SRC)
        dirs[:] = sorted(d for d in dirs if os.path.normpath(os.path.join(rel, d)) not in SKIP)
        if rel != '.':
            add_dir(t, base + '/' + rel)
        for f in sorted(files):
            if f in SKIP or f.startswith('.'): continue
            p = os.path.join(dirpath, f)
            arc = base + '/' + os.path.normpath(os.path.join(rel, f))
            t.add(p, arc, filter=norm)

def control(t):
    body = ('Package: %s\nVersion: %s\nSection: misc\nPriority: optional\nArchitecture: all\n'
            'Installed-Size: 1\nMaintainer: local\nDescription: Home launcher\nwebOS-Package-Format-Version: 2\n'
            'webOS-Packager-Version: x.y.x\n' % (app_id, version)).encode()
    ti = norm(tarfile.TarInfo('./control')); ti.size = len(body); t.addfile(ti, io.BytesIO(body))

def ar_member(name, payload):
    hdr = '%-16s%-12d%-6d%-6d%-8s%-10d`\n' % (name, now, 0, 0, '100644', len(payload))
    return hdr.encode() + payload + (b'\n' if len(payload) % 2 else b'')

out_dir = os.path.join(ROOT, 'dist'); os.makedirs(out_dir, exist_ok=True)
out = os.path.join(out_dir, '%s_%s_all.ipk' % (app_id, version))
with open(out, 'wb') as f:
    f.write(b'!<arch>\n')
    f.write(ar_member('debian-binary', b'2.0\n'))
    f.write(ar_member('control.tar.gz', tar_gz(control)))
    f.write(ar_member('data.tar.gz', tar_gz(data)))
print('%s (%d KB)' % (out, os.path.getsize(out) // 1024))
