"""Packs the guide's Pokémon sprites into one sheet: dist/sprites.png + dist/sprites.json.

Usage: python3 build/sprites.py [path/to/pokecatch-online-guide]
Each entry of sprites.json maps a Pokémon id used in data.json to [x, y, w, h] in the sheet.
"""
import io, json, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('SRC', '/home/user/eeeeeeeedison/pokecatch-online-guide')
DIR = os.path.join(SRC, 'docs/public/sprites/pokemon')
ts = open(os.path.join(SRC, 'docs/.vitepress/theme/utils/sprite.ts'), encoding='utf8').read()
form = {int(a): int(b) for a, b in re.findall(r'^\s*(\d+): (\d+),', ts, re.M)}
poke = json.load(open(os.path.join(HERE, '..', 'dist', 'data.json'), encoding='utf8'))['poke']

ids = {int(i): form.get(int(i), int(i)) for i in poke}
ims = {}
for sid in sorted(set(ids.values())):
    f = os.path.join(DIR, f'{sid}.png')
    if not os.path.exists(f):
        continue
    im = Image.open(f).convert('RGBA')
    bb = im.getbbox()
    ims[sid] = im.crop(bb) if bb else im

# shelf packing, tallest first
W, x, y, rowh, pos = 1024, 0, 0, 0, {}
for sid, im in sorted(ims.items(), key=lambda kv: (-kv[1].size[1], kv[0])):
    w, h = im.size
    if x + w > W:
        x, y, rowh = 0, y + rowh + 1, 0
    pos[sid] = [x, y, w, h]
    x, rowh = x + w + 1, max(rowh, h)
sheet = Image.new('RGBA', (W, y + rowh), (0, 0, 0, 0))
for sid, (x, y, w, h) in pos.items():
    sheet.paste(ims[sid], (x, y))
sheet = sheet.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
out = os.path.join(HERE, '..', 'dist')
sheet.save(os.path.join(out, 'sprites.png'), optimize=True)
json.dump({'w': W, 'h': sheet.size[1], 'pos': {i: pos[s] for i, s in ids.items() if s in pos}},
          open(os.path.join(out, 'sprites.json'), 'w'), separators=(',', ':'))
print(len(pos), 'sprites,', os.path.getsize(os.path.join(out, 'sprites.png')) // 1024, 'KB,', len(ids) - sum(s in pos for s in ids.values()), 'ids without sprite')
