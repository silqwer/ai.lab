# tokens.mjs 결과(JSON)를 레퍼런스와 비교해 표로 낸다.
#   python3 score.py ref.json canvas.json a.json b.json [--tol 3] [--skip controlHeight] > result.md
#   (이미지 레퍼런스처럼 CSS 실측값이 없으면 ref 자리에 canvas.json 을 넣는다)
# - "레퍼런스 일치": 화면이 쓴 서로 다른 값 중 레퍼런스에도 있는 값의 수 / 사용 횟수 비중
# - "규칙 밖 값": 레퍼런스에도, 캔버스에도 없는 값 (색은 채널 ±3, 알파 ±2%p 허용)
import json, re, sys

args = sys.argv[1:]
TOL = 3
if '--tol' in args:
    i = args.index('--tol'); TOL = int(args[i + 1]); del args[i:i + 2]
SKIP = set()
if '--skip' in args:
    i = args.index('--skip'); SKIP = set(args[i + 1].split(',')); del args[i:i + 2]

CATS = [
    ('color', '글자 색'), ('background', '배경 색'), ('border', '테두리'),
    ('fontSize', '글자 크기'), ('fontWeight', '굵기'), ('lineHeight', '행간'), ('letterSpacing', '자간'),
    ('fontFamily', '글꼴'), ('radius', '라운드'), ('shadow', '그림자'), ('spacing', '간격(패딩·마진·gap)'),
    ('controlHeight', '컨트롤 높이'),
]

def parse_color(v):
    m = re.search(r'#([0-9a-f]{6})(?:/([\d.]+)%)?', v)
    if not m:
        return None
    h = m.group(1)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (float(m.group(2)) / 100 if m.group(2) else 1.0,)

def same(cat, a, b):
    if a == b:
        return True
    if cat in ('color', 'background', 'border'):
        if cat == 'border' and a.split(' ')[0] != b.split(' ')[0]:
            return False
        ca, cb = parse_color(a), parse_color(b)
        return bool(ca and cb) and all(abs(x - y) <= TOL for x, y in zip(ca[:3], cb[:3])) and abs(ca[3] - cb[3]) <= 0.02
    if cat == 'shadow':
        # 그림자는 위치·흐림·퍼짐·inset 은 정확히, 색만 허용 오차로 비교
        def parts(v):
            out = []
            for p in re.split(r',(?![^(]*\))', v):
                m = re.match(r'\s*rgba?\(([^)]*)\)\s*(.*)', p)
                if not m:
                    return None
                ch = [float(x) for x in m.group(1).split(',')]
                out.append((tuple(ch[:3]), ch[3] if len(ch) > 3 else 1.0, m.group(2).strip()))
            return out
        pa, pb = parts(a), parts(b)
        return bool(pa and pb) and len(pa) == len(pb) and all(
            ga == gb and abs(aa - ab) <= 0.02 and all(abs(x - y) <= TOL for x, y in zip(ca, cb))
            for (ca, aa, ga), (cb, ab, gb) in zip(pa, pb))
    return False

def inset(cat, v, pool):
    return any(same(cat, v, p) for p in pool)

def main():
    ref, canvas, *screens = [json.load(open(p)) for p in args]
    names = ['A · 캔버스 없음', 'B · 캔버스 사용'][:len(screens)]
    rows, offs = [], {n: {} for n in names}
    tot = {n: [0, 0, 0, 0, 0] for n in names}  # distinct, distinct-match, uses, uses-match, off
    for cat, label in [c for c in CATS if c[0] not in SKIP]:
        rset = list(ref['tokens'][cat])
        allowed = rset + list(canvas['tokens'][cat]) if cat != 'controlHeight' else rset
        cells = []
        for n, s in zip(names, screens):
            vals = s['tokens'][cat]
            d = len(vals)
            dm = sum(1 for v in vals if inset(cat, v, rset))
            u = sum(vals.values())
            um = sum(c for v, c in vals.items() if inset(cat, v, rset))
            off = [v for v in vals if not inset(cat, v, allowed)]
            offs[n][label] = off
            for i, x in enumerate([d, dm, u, um, len(off)]):
                tot[n][i] += x
            cells.append(f'{dm}/{d} · {round(100 * um / u) if u else 0}% · {len(off)}')
        rows.append(f'| {label} | {len(rset)} | ' + ' | '.join(cells) + ' |')
    print('| 토큰 | 레퍼런스 값 수 | ' + ' | '.join(names) + ' |')
    print('|---|---|' + '---|' * len(names))
    print('\n'.join(rows))
    print('| **합계** | | ' + ' | '.join(f'**{t[1]}/{t[0]} · {round(100 * t[3] / t[2])}% · {t[4]}**' for t in tot.values()) + ' |')
    print('\n칸 읽는 법: `레퍼런스에 있는 값 수/쓴 값 수 · 사용 횟수 기준 일치율 · 규칙 밖 값 수`\n')
    for n in names:
        print(f'**{n} — 규칙 밖 값**\n')
        for label, off in offs[n].items():
            if off:
                print(f'- {label}: ' + ', '.join(f'`{v}`' for v in off))
        print()

main()
