"""One-off import from the research folder into src/data and src/assets/media/refs.

Run: python3 -I scripts/import_research.py <research-dir> [<originals-dir>]
  research-dir   the internetaesthetics research folder (has prototype/data.js, research/catalog/aesthetics.json)
  originals-dir  optional folder with the full-size public domain downloads (pd_dl*, pd_tools/manifest*.json)

The output is committed, so the site builds without either folder.
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = sys.argv[1]
ORIG = sys.argv[2] if len(sys.argv) > 2 else None
DATA = os.path.join(ROOT, 'src/data')
REFS = os.path.join(ROOT, 'src/assets/media/refs')
os.makedirs(DATA, exist_ok=True)
os.makedirs(REFS, exist_ok=True)

raw = open(os.path.join(RES, 'prototype/data.js')).read()
IA = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
catalog = {a['slug']: a for a in json.load(open(os.path.join(RES, 'research/catalog/aesthetics.json')))['aesthetics']}

FAMILY_NOTES = {
    'early-internet-and-y2k': 'Looks born on screens between the late 1990s and early 2010s: glossy operating systems, chrome, translucent plastic and the early web.',
    'corporate-and-tech': 'The visual language of software companies and offices, from skeuomorphic apps to flat illustration and brutalist web design.',
    'nostalgia-and-dream': 'Looks built from memory: empty malls and hallways, VHS haze, dream logic and the late-night city.',
    'futures-and-sci-fi': 'Futures imagined at different times: atomic age optimism, cassette-era machines, neon dystopias and green utopias.',
    'nature-and-soft-life': 'Slow, natural and handmade: cottages, moss, linen, pale wood and warm daylight.',
    'dark-and-gothic': 'Night, ruins, candles and black lace, from Romantic painting to mall goth and analog horror.',
    'club-rave-and-music': 'Looks that came out of music scenes: rave flyers, club photography, city pop sleeves and internet microgenres.',
    'games-and-3d': 'Looks defined by the limits of game hardware: pixels, dithering, low polygon counts and early 3D.',
    'craft-and-print': 'Looks made with paper, ink and scissors: zines, risograph, pulp covers and shop signage.',
    'art-and-design-history': 'Movements from art and design history that the internet keeps reviving, from Bauhaus to Memphis.',
    'kid-and-teen-pop': 'Bright, cute and loud: toy colours, kawaii characters, stickers and neon.',
    'fashion-led': 'Looks that started on social feeds as ways of dressing and spread into interiors and graphics.',
}

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

# aesthetics
out = []
for a in IA['aesthetics']:
    c = catalog.get(a['slug'], {})
    cari = c.get('cari') or {}
    coined = (cari.get('coined_by') or '').strip()
    out.append({
        'id': a['slug'], 'name': a['name'], 'aliases': a.get('aliases') or [], 'family': a['family'],
        'era': a['era'], 'start': int(a['start']), 'end': int(a['end']),
        'summary': a['summary'], 'origin': a['origin'], 'markers': a['markers'], 'motifs': a['motifs'],
        'palette': [p.lower() for p in a['palette']], 'type': a['type'], 'lighting': a.get('lighting') or '',
        'avoid': a.get('avoid') or [], 'related': a.get('related') or [], 'sources': a.get('sources') or [],
        'popularity': a.get('popularity') or 1, 'confidence': c.get('confidence', 'medium'),
        'coinedBy': coined, 'displayFont': a.get('displayFont') or None,
    })
ids = {a['id'] for a in out}
for a in out:
    a['related'] = [r for r in a['related'] if r in ids and r != a['id']]
json.dump(out, open(os.path.join(DATA, 'aesthetics.json'), 'w'), ensure_ascii=False, indent=1)

fams = [{'id': f['slug'], 'name': f['name'], 'note': FAMILY_NOTES.get(f['slug'], '')} for f in IA['families']]
json.dump(fams, open(os.path.join(DATA, 'families.json'), 'w'), ensure_ascii=False, indent=1)

PAIR_NOTES = {  # written for the site where the prototype had none
    'vaporwave|miami-vice': [
        "Both lean on palm trees, pink and cyan, and the 1980s.",
        "Miami Vice is the real thing: a 1984 TV show shot on location, with pastel Art Deco hotels, linen suits, sports cars and speedboats in hot sun.",
        "Vaporwave came 25 years later and works from screens and samples: classical busts, Windows 95 windows, 3D grids, VHS glitches and Japanese text, collaged with a wink.",
    ],
}
notes = {**IA['pairNotes'], **PAIR_NOTES}
pairs = [{'a': a, 'b': b, 'notes': notes.get(f'{a}|{b}') or notes.get(f'{b}|{a}') or []} for a, b in IA['pairs']]
json.dump(pairs, open(os.path.join(DATA, 'pairs.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(IA['trending'], open(os.path.join(DATA, 'trending.json'), 'w'), ensure_ascii=False, indent=1)

# originals: commons title -> raw file, so images can come from the 1100px downloads instead of the 760px prototype copies
orig = {}
if ORIG:
    for mf, folder in (('manifest.json', 'pd_dl'), ('manifest2.json', 'pd_dl2'), ('manifest3.json', 'pd_dl3')):
        p = os.path.join(ORIG, 'pd_tools', mf)
        if os.path.exists(p):
            for m in json.load(open(p)):
                orig.setdefault(m['title'], os.path.join(ORIG, folder, m['raw']))
pdmeta = {r['img']: r for r in json.load(open(os.path.join(RES, 'pd_refs.json')))}
HW = {  # first research pass, Wikimedia Commons
    'img/hw-dreamcast-console.jpg': ('Sega Dreamcast console', 'Evan Amos', '1998', 'PD', 'https://commons.wikimedia.org/wiki/File:Sega-Dreamcast-Console-FL.jpg'),
    'img/hw-dreamcast-vmu-blue.jpg': ('Sega Dreamcast VMU, clear blue', 'Evan Amos', '1998', 'PD', 'https://commons.wikimedia.org/wiki/File:Sega-Dreamcast-VMU-Blue.jpg'),
    'img/hw-wii-remote-nunchuk.jpg': ('Wii Remote with Nunchuk', 'Evan Amos', '2006', 'PD', 'https://commons.wikimedia.org/wiki/File:Nintendo-Wii-Remote-wNunchuk.jpg'),
    'img/keitai-infobar-nishikigoi.jpg': ('au INFOBAR NISHIKIGOI, design Naoto Fukasawa', 'SuFlyer', '2003', 'CC0', 'https://commons.wikimedia.org/wiki/File:KDDI_au_INFOBAR_A5307ST_NISHIKIGOI.jpg'),
}

def save(src, dst, width):
    subprocess.run(['ffmpeg', '-hide_banner', '-v', 'error', '-y', '-i', src, '-vf', f"scale='min({width},iw)':-2,format=yuvj420p", '-q:v', '3', dst], check=True, stdin=subprocess.DEVNULL)

refs = []
for r in IA['refs']:
    name = os.path.basename(r['img']).replace('pd-', '')
    dst = os.path.join(REFS, name)
    meta = pdmeta.get(r['img'])
    src = orig.get(meta['commons_title']) if meta else None
    src = src if src and os.path.exists(src) else os.path.join(RES, 'prototype', r['img'])
    save(src, dst, 1400)
    if r['img'] in HW:
        t, by, yr, lic, page = HW[r['img']]
    else:
        t, by, yr, lic, page = r['title'], r['by'], r['year'], r['rights'], r['src']
    refs.append({'id': os.path.splitext(name)[0], 'file': name, 'title': t, 'by': by, 'year': str(yr or ''),
                 'licence': 'CC0' if lic == 'CC0' else 'Public domain', 'source': page, 'aesthetics': r['a']})
json.dump(refs, open(os.path.join(DATA, 'refs.json'), 'w'), ensure_ascii=False, indent=1)

covers = {a['slug']: os.path.splitext(os.path.basename(a['cover']).replace('pd-', ''))[0] for a in IA['aesthetics'] if a.get('cover')}
json.dump(covers, open(os.path.join(DATA, 'covers.json'), 'w'), ensure_ascii=False, indent=1)

sky = IA['sky']
skysrc = os.path.join(ORIG, 'pd_dl/sky_big.jpg') if ORIG and os.path.exists(os.path.join(ORIG, 'pd_dl/sky_big.jpg')) else os.path.join(RES, 'prototype', sky['img'])
save(skysrc, os.path.join(REFS, 'sky.jpg'), 2000)
json.dump({'id': 'sky', 'file': 'sky.jpg', 'title': sky['title'], 'by': sky['by'], 'year': sky['year'], 'licence': 'CC0', 'source': sky['src']},
          open(os.path.join(DATA, 'sky.json'), 'w'), ensure_ascii=False, indent=1)
print(len(out), 'aesthetics', len(fams), 'families', len(pairs), 'pairs', len(refs), 'refs', len(covers), 'covers')
