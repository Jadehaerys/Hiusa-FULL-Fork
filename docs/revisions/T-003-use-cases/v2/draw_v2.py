"""Draw the HIUSA v2 use case figures in the style of the Proficiency reference (PDF p92 to p118).

Reads v2/design.json only as data. Level 1 (L1-main): one tall rounded boundary with the logo and no
title, one column of ovals, actors left and right, plain solid association lines. Level 2 (L2-nn-slug):
a rounded boundary titled with the use case, main ovals next to their actors, sub use cases in the
columns between, dashed filled-arrow <<includes>> / <<extends>> lines labelled on the line, actors outside.

Layout is computed here (no PlantUML). Every association line ends on the left-most or right-most
point of its oval and every include/extend arrow runs between facing extreme points of ovals in
adjacent columns, so no line can pass through an oval. A geometric check still scans every line and
label against every oval and every other label and prints what it finds.

Run:  python -I draw_v2.py            (all figures)
      python -I draw_v2.py L1 L2-05   (only names starting with these)
Output: v2/L1-main.(svg|png), v2/L2-nn-slug.(svg|png)  (nn = use case number uc01..uc20)
Work files (html, measurements): D:/Claude/scratch/hiusa-v2-draw/work
"""
import base64, html, json, math, os, re, subprocess, sys
from collections import defaultdict

HERE = 'C:/BSIT/React/Hiusa-FULL/docs/revisions/T-003-use-cases/v2'
WORK = 'D:/Claude/scratch/hiusa-v2-draw/work'
LOGO = 'C:/BSIT/React/Hiusa-FULL/client/src/assets/Hiusa Logo.png'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

# colours sampled from the reference render (Figure 23, 300 dpi)
FILL = '#EDF5FD'
NAVY = '#1D4066'
CHAR = '#384048'      # actors, association lines, dashed lines, arrowheads, <<labels>>
INK = '#000000'
FONT = "Georgia, 'Noto Serif', 'Times New Roman', serif"

# ---------------------------------------------------------------- text measurement (Chrome canvas)
_M = {}


def measure_all(strings):
    """Width of every string at 100 px in Georgia, regular and bold (cached in WORK)."""
    os.makedirs(WORK, exist_ok=True)
    cache = f'{WORK}/measure.json'
    have = json.load(open(cache, encoding='utf-8')) if os.path.exists(cache) else {}
    todo = sorted(s for s in strings if s not in have)
    if todo:
        page = (f'<!doctype html><meta charset="utf-8"><pre id="out"></pre><script>'
                f'var S={json.dumps(todo)};var c=document.createElement("canvas").getContext("2d");var R={{}};'
                f'S.forEach(function(s){{c.font="100px Georgia";var a=c.measureText(s).width;c.font="bold 100px Georgia";'
                f'R[s]=[a,c.measureText(s).width];}});document.getElementById("out").textContent=JSON.stringify(R);</script>')
        p = f'{WORK}/measure.html'
        open(p, 'w', encoding='utf-8').write(page)
        out = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=3000', '--dump-dom',
                              'file:///' + p], check=True, capture_output=True, timeout=60).stdout.decode('utf-8')
        m = re.search(r'<pre id="out">(.*?)</pre>', out, re.S)
        have.update(json.loads(html.unescape(m.group(1))))
        json.dump(have, open(cache, 'w', encoding='utf-8'))
    _M.update(have)


def tw(s, size, bold=False):
    return _M[s][1 if bold else 0] * size / 100.0


def wrap(text, size, maxw, bold=False):
    words = text.split(' ')
    lines, cur = [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if cur and tw(t, size, bold) > maxw:
            lines.append(cur)
            cur = w
        else:
            cur = t
    lines.append(cur)
    if len(lines) == 2:
        # balance the two lines: smallest widest line over every split point that still fits
        best = lines
        bw = max(tw(x, size, bold) for x in lines)
        for i in range(1, len(words)):
            a, b = ' '.join(words[:i]), ' '.join(words[i:])
            w = max(tw(a, size, bold), tw(b, size, bold))
            if w < bw - 0.5:
                best, bw = [a, b], w
        lines = best
    return lines


def words_of(texts):
    out = set()
    for t in texts:
        out.add(t)
        ws = t.split(' ')
        for i in range(len(ws)):
            for j in range(i + 1, len(ws) + 1):
                out.add(' '.join(ws[i:j]))
    return out


# ---------------------------------------------------------------- svg helpers
def esc(s):
    return html.escape(s, quote=False)


def text_lines(x, y, lines, size, weight='normal', anchor='middle', color=INK, lh=None, halo=0):
    lh = lh or size * 1.22
    hs = f' stroke="#fff" stroke-width="{halo}" stroke-linejoin="round" paint-order="stroke"' if halo else ''
    y0 = y - (len(lines) - 1) * lh / 2
    return '\n'.join(
        f'<text x="{x:.1f}" y="{y0 + i * lh:.1f}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
        f'fill="{color}" text-anchor="{anchor}" dominant-baseline="central"{hs}>{esc(ln)}</text>'
        for i, ln in enumerate(lines))


def halo_text(x, y, lines, size, color=INK, lh=None):
    return text_lines(x, y, lines, size, color=color, lh=lh, halo=3)


def actor_svg(ax, ay, label_lines, k, size, sw, lblsize):
    """Stick figure in the reference proportions. (ax, ay) is the shoulder/hand line. k scales the figure."""
    r = 11.5 * k
    hy = ay - 21 * k
    fork = ay + 19.8 * k
    feet = ay + 53.8 * k
    s = [f'<g stroke="{CHAR}" stroke-width="{sw:.2f}" stroke-linecap="round" fill="none">',
         f'<circle cx="{ax:.1f}" cy="{hy:.1f}" r="{r:.1f}" fill="#fff"/>',
         f'<line x1="{ax:.1f}" y1="{hy + r:.1f}" x2="{ax:.1f}" y2="{fork:.1f}"/>',
         f'<line x1="{ax - 23 * k:.1f}" y1="{ay:.1f}" x2="{ax + 23 * k:.1f}" y2="{ay:.1f}"/>',
         f'<line x1="{ax:.1f}" y1="{fork:.1f}" x2="{ax - 23.6 * k:.1f}" y2="{feet:.1f}"/>',
         f'<line x1="{ax:.1f}" y1="{fork:.1f}" x2="{ax + 23.6 * k:.1f}" y2="{feet:.1f}"/>', '</g>']
    lh = lblsize * 1.2
    s.append(halo_text(ax, feet + 7 * k + lblsize * 0.6 + (len(label_lines) - 1) * lh / 2, label_lines, lblsize,
                        color=INK, lh=lh))
    return '\n'.join(s)


def arrowhead(x, y, fx, fy, L, Wd):
    """Filled triangle with its tip at (x, y), pointing away from (fx, fy)."""
    ang = math.atan2(y - fy, x - fx)
    bx, by = x - L * math.cos(ang), y - L * math.sin(ang)
    nx, ny = -math.sin(ang), math.cos(ang)
    return (f'<polygon points="{x:.1f},{y:.1f} {bx + nx * Wd / 2:.1f},{by + ny * Wd / 2:.1f} '
            f'{bx - nx * Wd / 2:.1f},{by - ny * Wd / 2:.1f}" fill="{CHAR}"/>')


def rel_label(cx, cy, kind, size, halo, anchor='middle'):
    """<<includes>> with the word bold and the brackets regular, as in the reference."""
    word = 'includes' if kind == 'include' else 'extends'
    t = (f'<text x="{cx:.1f}" y="{cy:.1f}" font-family="{FONT}" font-size="{size}" fill="{CHAR}" '
         f'text-anchor="{anchor}" dominant-baseline="central">&lt;&lt;<tspan font-weight="bold">{word}</tspan>&gt;&gt;</text>')
    return t


def label_w(kind, size):
    word = 'includes' if kind == 'include' else 'extends'
    return tw('<<', size) + tw(word, size, True) + tw('>>', size)


def clip(cx, cy, tx, ty, rx, ry):
    """Point where the line from the oval centre (cx, cy) towards (tx, ty) leaves the oval."""
    dx, dy = tx - cx, ty - cy
    k = 1 / math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2)
    return cx + dx * k, cy + dy * k


# ---------------------------------------------------------------- level 2 layout
OH = 62
VGAP = 16
GAP = 84
BOXPADX = 26
HEADER = 64
BOXPADB = 24
FS = 13.5          # oval and actor label text
TITLE_FS = 18.5
LBL_FS = 11.5
ACT_K = 1.0
WRAP_W = 0.80      # share of the oval width a text line may use


def fit_oval(names):
    for ow in range(164, 204, 4):
        if all(len(wrap(n, FS, ow * WRAP_W)) <= 2 for n in names):
            return ow, OH
    return 204, 76


COMPACT = {'on': False}


def layout_l2(m, force_left=False):
    sub = {s['id']: s for s in m['subcases']}
    order = [s['id'] for s in m['subcases']]
    rels = m['relations']
    links = m['links']
    notes = m.get('actor_notes', {})
    OW, OHm = fit_oval([s['name'] for s in m['subcases']])
    vg = VGAP
    if COMPACT['on'] and OHm <= 62:
        OHm, vg = 54, 12
    P = OHm + vg
    HR = P / 2.0

    # actor sides: actors that share a main oval stay on one side (majority of the design sides, ties left)
    design_side = {a: 'L' for a in m['actors_left']}
    design_side.update({a: 'R' for a in m['actors_right']})
    actors = list(m['actors_left']) + list(m['actors_right'])
    uf = {a: a for a in actors}

    def find(a):
        while uf[a] != a:
            uf[a] = uf[uf[a]]
            a = uf[a]
        return a
    by_main = defaultdict(list)
    for a, u in links:
        by_main[u].append(a)
    for u, al in by_main.items():
        for a in al[1:]:
            uf[find(a)] = find(al[0])
    votes = defaultdict(lambda: [0, 0])
    for a in actors:
        votes[find(a)][0 if design_side[a] == 'L' else 1] += 1
    aside = {a: ('R' if votes[find(a)][1] > votes[find(a)][0] and not force_left else 'L') for a in actors}
    if all(v == 'R' for v in aside.values()):
        aside = {k: 'L' for k in aside}
    moved = [a for a in actors if aside[a] != design_side[a]]

    mains = [u for u in order if u in by_main]
    mside = {u: aside[by_main[u][0]] for u in mains}
    lists = {'L': [u for u in mains if mside[u] == 'L'], 'R': [u for u in mains if mside[u] == 'R']}

    # a main that extends or includes another main on the same side goes right after it
    pairs = set()
    for r in rels:
        a, b = r['from'], r['to']
        if a in mside and b in mside and mside[a] == mside[b]:
            lst = lists[mside[a]]
            lst.remove(a)
            lst.insert(lst.index(b) + 1, a)
            pairs.add(frozenset((a, b)))

    # depth of every sub use case from the nearest main (ties go left), and its parent
    adj = defaultdict(list)
    for r in rels:
        adj[r['from']].append(r['to'])
        adj[r['to']].append(r['from'])
    depth = {u: 0 for u in mains}
    side = dict(mside)
    frontier = [u for u in lists['L']] + [u for u in lists['R']]
    d = 0
    while frontier:
        d += 1
        nxt = []
        for u in frontier:
            for v in adj[u]:
                if v not in depth:
                    depth[v] = d
                    side[v] = side[u]
                    nxt.append(v)
        frontier = nxt
    parent = {}
    for v in order:
        if v in mains or v not in depth:
            continue
        cands = [u for u in order if u in adj[v] and depth.get(u) == depth[v] - 1]
        same = [u for u in cands if side[u] == side[v]]
        parent[v] = (same or cands)[0]
    children = defaultdict(list)
    for v in order:
        if v in parent:
            children[parent[v]].append(v)
    dl = max([depth[v] for v in depth if side[v] == 'L'] + [0])
    dr = max([depth[v] for v in depth if side[v] == 'R'] + [0])
    if lists['R']:
        K = max(dl + dr, dl + 1, dr + 1, 1)
    else:
        K = dl
    col = {}
    for v in depth:
        col[v] = depth[v] if side[v] == 'L' else K - depth[v]

    def need(n):
        ch = children[n]
        return 2 if not ch else max(2, sum(need(c) for c in ch))

    occ = defaultdict(list)    # col -> list of (lo, hi) in half rows

    def rel_pos(n, start, pos):
        ch = children[n]
        if not ch:
            pos[n] = start + 1
            return
        cur = start
        for c in ch:
            rel_pos(c, cur, pos)
            cur += need(c)
        pos[n] = sum(pos[c] for c in ch) / len(ch)

    def free(pos):
        for n, c in pos.items():
            lo, hi = c - 1, c + 1
            for a, b in occ[col[n]]:
                if lo < b - 1e-6 and a < hi - 1e-6:
                    return False
        return True

    ypos = {}
    for sd in ('L', 'R'):
        cursor = 0
        lst = lists[sd]
        for i, mn in enumerate(lst):
            r = cursor
            while True:
                pos = {}
                rel_pos(mn, r, pos)
                if free(pos):
                    break
                r += 1
            for n, c in pos.items():
                occ[col[n]].append((c - 1, c + 1))
            ypos.update(pos)
            cursor = r + need(mn)
            if i + 1 < len(lst) and frozenset((mn, lst[i + 1])) in pairs:
                cursor += 1
    maxu = max(c for c in ypos.values()) + 1

    ncols = K + 1
    # actors: label wrapping and geometry
    def alabel(a):
        ls = [a]
        if a in notes:
            ls += wrap('(' + notes[a] + ')', FS, 134)
        return ls
    zone = {}
    for sd in ('L', 'R'):
        al = [a for a in actors if aside[a] == sd]
        zone[sd] = max([max(tw(x, FS) for x in alabel(a)) for a in al] + [92]) + 14 if al else 0

    title_lines = wrap(m['name'], TITLE_FS, ncols * OW + (ncols - 1) * GAP - 20, True)
    colw = ncols * OW + (ncols - 1) * GAP
    box_w = max(colw + 2 * BOXPADX, tw(m['name'], TITLE_FS, True) + 60)
    extra = (box_w - colw - 2 * BOXPADX) / 2
    header = HEADER + (len(title_lines) - 1) * TITLE_FS * 1.2
    box_h = header + maxu * HR + BOXPADB
    lgap = 56 if zone['L'] else 12
    rgap = 56 if zone['R'] else 12
    bx = zone['L'] + lgap
    by = 14
    W = bx + box_w + rgap + zone['R'] + 6
    oval = {}
    for v in ypos:
        x = bx + extra + BOXPADX + OW / 2 + col[v] * (OW + GAP)
        oval[v] = (x, by + header + ypos[v] * HR)

    # actor positions (mean of their mains, stacked with a minimum spacing)
    def block_h(a):
        return 54 * ACT_K + 32 * ACT_K + 7 + len(alabel(a)) * FS * 1.2 + 10
    apos = {}
    canvas_bottom = 0
    for sd in ('L', 'R'):
        al = [a for a in actors if aside[a] == sd]
        want = {}
        for a in al:
            ys = [oval[u][1] for au, u in links if au == a]
            want[a] = sum(ys) / len(ys)
        al.sort(key=lambda a: (want[a], actors.index(a)))
        top = by + header + 4
        ys = {}
        prev = None
        for a in al:
            y = want[a]
            if prev is not None:
                y = max(y, ys[prev] + 54 * ACT_K + 7 + len(alabel(prev)) * FS * 1.2 + 14 + 33 * ACT_K)
            else:
                y = max(y, top + 34 * ACT_K)
            ys[a] = y
            prev = a
        if al:
            shift = sum(want[a] for a in al) / len(al) - sum(ys[a] for a in al) / len(al)
            shift = max(shift, top + 34 * ACT_K - ys[al[0]])
            shift = min(shift, 0) if shift < 0 else 0
            shift = max(shift, top + 34 * ACT_K - ys[al[0]])
            for a in al:
                ys[a] += shift
        for a in al:
            apos[a] = (zone[sd] / 2 + 2 if sd == 'L' else bx + box_w + rgap + zone[sd] / 2, ys[a])
        if al:
            need_bottom = ys[al[-1]] + 54 * ACT_K + 7 + len(alabel(al[-1])) * FS * 1.2 + 8
            canvas_bottom = max(canvas_bottom, need_bottom + 8)
    H = max(by + box_h + 14, canvas_bottom)
    return dict(m=m, sub=sub, oval=oval, OW=OW, OH=OHm, W=W, H=H, bx=bx, by=by, box_w=box_w, box_h=box_h,
                title_lines=title_lines, actors=actors, aside=aside, apos=apos, alabel=alabel, links=links,
                rels=rels, col=col, moved=moved, K=K, pairs=pairs, mains=set(mains), mside=mside)


def draw_l2(L):
    W, H = L['W'], L['H']
    OW, OHm = L['OW'], L['OH']
    s = 432.0 / W                                   # pt per px when placed 6 in wide
    px = lambda pt: pt / s
    sw_box, sw_oval, sw_assoc, sw_dash, sw_actor = px(1.9), px(1.35), px(0.7), px(0.95), px(1.5)
    ahL, ahW = px(5.2), px(4.4)
    dash = f'{px(4.6):.1f} {px(2.6):.1f}'
    oval, sub = L['oval'], L['sub']
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H:.0f}" viewBox="0 0 {W:.1f} {H:.1f}">',
           '<rect width="100%" height="100%" fill="#fff"/>',
           f'<rect x="{L["bx"]:.1f}" y="{L["by"]:.1f}" width="{L["box_w"]:.1f}" height="{L["box_h"]:.1f}" rx="{px(5):.1f}" '
           f'fill="#fff" stroke="{NAVY}" stroke-width="{sw_box:.2f}"/>',
           text_lines(L['bx'] + L['box_w'] / 2, L['by'] + 24 + (len(L['title_lines']) - 1) * TITLE_FS * 0.6,
                      L['title_lines'], TITLE_FS, 'bold', lh=TITLE_FS * 1.2)]
    issues = []
    segs = []      # (kind, ends, p0, p1)
    # association lines
    for a, u in L['links']:
        ax, ay = L['apos'][a]
        ox, oy = oval[u]
        if L['aside'][a] == 'L':
            hx, ex = ax + 23 * ACT_K, ox - OW / 2
        else:
            hx, ex = ax - 23 * ACT_K, ox + OW / 2
        svg.append(f'<line x1="{hx:.1f}" y1="{ay:.1f}" x2="{ex:.1f}" y2="{oy:.1f}" stroke="{CHAR}" stroke-width="{sw_assoc:.2f}"/>')
        segs.append(('assoc ' + a + '->' + u, None, (hx, ay), (ex, oy), {u}))

    # include / extend arrows between facing extreme points
    arrows = []
    for r in L['rels']:
        f, t, kind = r['from'], r['to'], r['type']
        (fx, fy), (tx, ty) = oval[f], oval[t]
        cf, ct = L['col'][f], L['col'][t]
        if cf != ct:
            p0, p1 = clip(fx, fy, tx, ty, OW / 2, OHm / 2), clip(tx, ty, fx, fy, OW / 2, OHm / 2)
        elif ty > fy:
            p0, p1 = (fx, fy + OHm / 2), (tx, ty - OHm / 2)
        else:
            p0, p1 = (fx, fy - OHm / 2), (tx, ty + OHm / 2)
        if abs(cf - ct) > 1:
            issues.append(f'arrow {f}->{t} skips {abs(cf - ct) - 1} column(s)')
        arrows.append((f, t, kind, p0, p1))
        svg.append(f'<line x1="{p0[0]:.1f}" y1="{p0[1]:.1f}" x2="{p1[0]:.1f}" y2="{p1[1]:.1f}" stroke="{CHAR}" '
                   f'stroke-width="{sw_dash:.2f}" stroke-dasharray="{dash}"/>')
        svg.append(arrowhead(p1[0], p1[1], p0[0], p0[1], ahL, ahW))
        segs.append((f'{kind} {f}->{t}', f'{f}->{t}', p0, p1, {f, t}))

    # ovals and their text
    for v, (x, y) in oval.items():
        svg.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{OW / 2}" ry="{OHm / 2}" fill="{FILL}" stroke="{NAVY}" stroke-width="{sw_oval:.2f}"/>')
        lines = wrap(sub[v]['name'], FS, OW * WRAP_W)
        svg.append(text_lines(x, y, lines, FS, lh=FS * 1.22))
        if len(lines) > 2 and OHm < 70:
            issues.append(f'{v} needs {len(lines)} lines')
        if max(tw(ln, FS) for ln in lines) > OW * 0.86:
            issues.append(f'{v} text too wide for the oval')

    # labels: place along each arrow, avoid ovals, other labels and other lines
    placed = []     # rectangles (x0, y0, x1, y1)
    lw_cache = {k: label_w(k, LBL_FS) for k in ('include', 'extend')}

    def ell_hit(px_, py_, margin=1.5, skip=()):
        for v, (x, y) in oval.items():
            if v in skip:
                continue
            if ((px_ - x) / (OW / 2 + margin)) ** 2 + ((py_ - y) / (OHm / 2 + margin)) ** 2 < 1:
                return v
        return None

    def rect_cost(rc, own, halo=False):
        x0, y0, x1, y1 = rc
        cost = 0
        for i in range(0, 11):
            for j in range(0, 3):
                qx, qy = x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * j / 2
                if ell_hit(qx, qy, 2) is not None:
                    cost += 50
        for o in placed:
            if x0 < o[2] + 3 and o[0] < x1 + 3 and y0 < o[3] + 3 and o[1] < y1 + 3:
                cost += 200
        for name, sown, a0, a1, ends in segs:
            if sown == own and not halo:
                continue
            if sown == own:
                continue
            for k in range(0, 21):
                qx, qy = a0[0] + (a1[0] - a0[0]) * k / 20, a0[1] + (a1[1] - a0[1]) * k / 20
                if x0 - 1 < qx < x1 + 1 and y0 - 1 < qy < y1 + 1:
                    cost += 6
                elif x0 - 9 < qx < x1 + 9 and y0 - 9 < qy < y1 + 9:
                    cost += 2
        return cost

    deco = []
    for f, t, kind, p0, p1 in arrows:
        own = f'{f}->{t}'
        lw = lw_cache[kind]
        lh = LBL_FS * 1.15
        dx, dy = p1[0] - p0[0], p1[1] - p0[1]
        horiz = abs(dy) < 3
        vert = abs(dx) < 3
        best = None
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln
        cands = []
        for tpar in (0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8):
            for sd in (-1, 1):
                mx, my = p0[0] + dx * tpar, p0[1] + dy * tpar
                off = lw / 2 * abs(nx) + lh / 2 * abs(ny) + 3.5
                cands.append((mx + nx * sd * off, my + ny * sd * off, abs(tpar - 0.5) * 12 + (0 if sd == -1 or not horiz else 0.5)))
        if ln > lw + 46 and not horiz and not vert:
            for tpar in (0.5, 0.4, 0.6):
                cands.append((p0[0] + dx * tpar, p0[1] + dy * tpar, 14 + abs(tpar - 0.5) * 10, True))
        cands = [c if len(c) == 4 else (c[0], c[1], c[2], False) for c in cands]
        for cx, cy, pen, halo in cands:
            rc = (cx - lw / 2, cy - lh / 2, cx + lw / 2, cy + lh / 2)
            c = rect_cost(rc, own, halo) + pen
            if best is None or c < best[0]:
                best = (c, cx, cy, halo, rc)
            if c < 1:
                break
        c, cx, cy, halo, rc = best
        if c >= 50:
            issues.append(f'label {kind} {own} cost {c:.0f}')
        placed.append(rc)
        if halo:
            deco.append(f'<rect x="{rc[0] - 1.5:.1f}" y="{rc[1] - 0.5:.1f}" width="{lw + 3:.1f}" height="{lh + 1:.1f}" fill="#fff"/>')
        deco.append(rel_label(cx, cy, kind, LBL_FS, halo))
    svg += deco

    # actors
    for a, (ax, ay) in L['apos'].items():
        svg.append(actor_svg(ax, ay, L['alabel'](a), ACT_K, 0, sw_actor, FS))
    svg.append('</svg>')

    # geometry check: every segment against every oval it does not end on
    for name, sown, p0, p1, skip in segs:
        n = max(2, int(math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2))
        for k in range(1, n):
            qx, qy = p0[0] + (p1[0] - p0[0]) * k / n, p0[1] + (p1[1] - p0[1]) * k / n
            h = ell_hit(qx, qy, 0.5, skip)
            if h:
                issues.append(f'line {name} passes through oval {h}')
                break
    # box containment
    for v, (x, y) in oval.items():
        if x - OW / 2 < L['bx'] + 4 or x + OW / 2 > L['bx'] + L['box_w'] - 4 or y + OHm / 2 > L['by'] + L['box_h'] - 4:
            issues.append(f'oval {v} outside the box')
    return '\n'.join(svg), issues


# ---------------------------------------------------------------- level 1
def draw_l1(d):
    l1 = d['level1']
    ucs = l1['usecases']
    n = len(ucs)
    K = 1.5                                  # drawing unit = 1 pt, canvas px = pt * K
    OW, OHt, PITCH = 156.0, 21.5, 26.2
    FS1 = 6.8
    BOXW = 196.0
    HEAD = 50.0
    top = 12.0
    box_h = HEAD + n * PITCH + 8
    ZONE = 104.0
    bx = ZONE
    W = bx + BOXW + ZONE
    H = top + box_h + 12
    cx = bx + BOXW / 2
    pos = {u['id']: (cx, top + HEAD + PITCH / 2 + i * PITCH - 1) for i, u in enumerate(ucs)}
    kk = 0.74
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W * K:.0f}" height="{H * K:.0f}" viewBox="0 0 {W * K:.1f} {H * K:.1f}">',
           '<rect width="100%" height="100%" fill="#fff"/>', f'<g transform="scale({K})">',
           f'<rect x="{bx}" y="{top}" width="{BOXW}" height="{box_h:.1f}" rx="4" fill="#fff" stroke="{NAVY}" stroke-width="1.8"/>']
    logo = base64.b64encode(open(LOGO, 'rb').read()).decode()
    lw_, tw_ = 34, 62
    lx = cx - (lw_ + 6 + tw_) / 2
    svg.append(f'<image x="{lx:.1f}" y="{top + 11}" width="{lw_}" height="{lw_}" href="data:image/png;base64,{logo}"/>')
    svg.append(f'<text x="{lx + lw_ + 6:.1f}" y="{top + 11 + lw_ / 2:.1f}" font-family="Arial, Helvetica, sans-serif" font-size="19" '
               f'font-weight="800" fill="{NAVY}" dominant-baseline="central">HIUSA</text>')
    left, right = l1['actors_left'], l1['actors_right']

    def spread(lst, x):
        a, b = top + HEAD + 10, top + box_h - 70
        if len(lst) == 1:
            return {lst[0]: (x, (a + b) / 2)}
        return {t: (x, a + i * (b - a) / (len(lst) - 1)) for i, t in enumerate(lst)}
    apos = spread(left, ZONE / 2 - 4)
    apos.update(spread(right, bx + BOXW + ZONE / 2 + 4))
    side = {a: 'L' for a in left}
    side.update({a: 'R' for a in right})
    for a, u in l1['links']:
        ax, ay = apos[a]
        ox, oy = pos[u]
        if side[a] == 'L':
            hx, ex = ax + 23 * kk, ox - OW / 2
        else:
            hx, ex = ax - 23 * kk, ox + OW / 2
        svg.append(f'<line x1="{hx:.1f}" y1="{ay:.1f}" x2="{ex:.1f}" y2="{oy:.1f}" stroke="{CHAR}" stroke-width="0.6"/>')
    for u in ucs:
        x, y = pos[u['id']]
        svg.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{OW / 2}" ry="{OHt / 2}" fill="{FILL}" stroke="{NAVY}" stroke-width="1.2"/>')
        svg.append(text_lines(x, y + 0.2, [u['name']], FS1))
    for a, (x, y) in apos.items():
        svg.append(actor_svg(x, y, [a], kk, 0, 1.4, 8.2))
    svg.append('</g></svg>')
    issues = []
    for u in ucs:
        if tw(u['name'], FS1) > OW * 0.88:
            issues.append(f'L1 text too wide: {u["name"]}')
    # actor labels must stay inside the canvas
    for a, (x, y) in apos.items():
        if y + 54 * kk + 14 > H:
            issues.append(f'L1 actor {a} label below the canvas')
    return '\n'.join(svg), W * K, H * K, issues


# ---------------------------------------------------------------- output
def render(name, svg, W, H, target_w=2400):
    os.makedirs(WORK, exist_ok=True)
    open(f'{HERE}/{name}.svg', 'w', encoding='utf-8').write(svg)
    h = f'{WORK}/{name}.html'
    open(h, 'w', encoding='utf-8').write(
        f'<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;padding:0;background:#fff}}svg{{display:block}}</style></head><body>{svg}</body></html>')
    dsf = target_w / W
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--screenshot={HERE}/{name}.png',
                    f'--window-size={math.ceil(W)},{math.ceil(H)}', f'--force-device-scale-factor={dsf:.4f}',
                    'file:///' + h], check=True, capture_output=True, timeout=90)


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def main():
    d = json.load(open(f'{HERE}/design.json', encoding='utf-8'))
    only = sys.argv[1:]
    strings = set(['<<', '>>', 'includes', 'extends'])
    strings |= words_of([u['name'] for u in d['level1']['usecases']])
    for m in d['level2']:
        strings |= words_of([s['name'] for s in m['subcases']] + [m['name']] + list(m['actors_left']) + list(m['actors_right']))
        strings |= words_of(['(' + v + ')' for v in m.get('actor_notes', {}).values()])
        for a, v in m.get('actor_notes', {}).items():
            strings |= words_of([a])
    measure_all(strings)
    if not only or any('L1-main'.startswith(o) for o in only):
        svg, W, H, issues = draw_l1(d)
        render('L1-main', svg, W, H, 2400 * W / 630)
        print('L1-main', int(W), int(H), 'issues:', issues or 'none')
    for i, m in enumerate(d['level2'], 1):
        name = f'L2-{i:02d}-{slug(m["name"])}'
        if only and not any(name.startswith(o) for o in only):
            continue
        COMPACT['on'] = False
        L = layout_l2(m)
        if L['H'] / L['W'] > 1.25:
            COMPACT['on'] = True
            L = layout_l2(m)
        if L['W'] > 1150:
            L = layout_l2(m, True)
            if L['H'] / L['W'] > 1.25:
                COMPACT['on'] = True
                L = layout_l2(m, True)
        svg, issues = draw_l2(L)
        render(name, svg, L['W'], L['H'])
        print(name, f'fig{m["figure"]}', int(L['W']), int(L['H']), f'cols={L["K"] + 1}', f'moved={L["moved"]}',
              'issues:', issues or 'none')


if __name__ == '__main__':
    main()
