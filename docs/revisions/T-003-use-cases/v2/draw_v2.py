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


def actor_label_box(ax, ay, label_lines, k, lblsize, ldx):
    """Bounding box (x0, y0, x1, y1) of the label drawn by actor_svg."""
    lh = lblsize * 1.2
    w = max(tw(x, lblsize) for x in label_lines) + 3
    y0 = ay + 53.8 * k + 7 * k
    n = len(label_lines)
    return (ax + ldx - w / 2, y0, ax + ldx + w / 2, y0 + 0.6 * lblsize + (n - 1) * lh + 0.6 * lblsize)


def seg_hits_box(p0, p1, bx_, pad=1.0):
    n = max(2, int(math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 1.5))
    x0, y0, x1, y1 = bx_
    for k in range(n + 1):
        qx, qy = p0[0] + (p1[0] - p0[0]) * k / n, p0[1] + (p1[1] - p0[1]) * k / n
        if x0 - pad < qx < x1 + pad and y0 - pad < qy < y1 + pad:
            return True
    return False


def actor_svg(ax, ay, label_lines, k, size, sw, lblsize, ldx=0.0):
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
    s.append(halo_text(ax + ldx, feet + 7 * k + lblsize * 0.6 + (len(label_lines) - 1) * lh / 2, label_lines, lblsize,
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
BOXPADX = 20
HEADER = 44
BOXPADB = 10
FS = 14.0          # oval and actor label text
TITLE_FS = 19.0
LBL_FS = 11.5
ACT_K = 0.75
HAND_GAP = 56      # horizontal space between an actor's hand and the boundary
# One scale for every level 2 model: 150 px per inch, so oval text prints at FS * 0.48 = 6.7 pt in every figure.
PX_IN = 150.0
PT_PX = 72.0 / PX_IN
MAX_W = 900        # 6.0 in, the text block
MAX_H = 690        # 4.6 in
# (oval height, vertical gap, column gap) tried in turn until the model fits the page
SETTINGS = [(62, 16, 100), (58, 14, 100), (54, 12, 100), (50, 10, 100), (48, 8, 100), (46, 8, 100), (46, 6, 100)]


def fits(lines, OW, OHm):
    """Every line of text must sit inside the ellipse (corners of each line's box tested)."""
    lh = FS * 1.22
    n = len(lines)
    for i, ln in enumerate(lines):
        yo = (i - (n - 1) / 2) * lh
        hw = tw(ln, FS) / 2
        if (hw / (OW / 2)) ** 2 + ((abs(yo) + FS * 0.56) / (OHm / 2)) ** 2 > 0.88:
            return False
    return True


def oval_lines(name, OW, OHm):
    for c in ([name],) + tuple(wrap(name, FS, OW * f) for f in (0.84, 0.78, 0.72, 0.66, 0.6)):
        if len(c) <= 2 and fits(c, OW, OHm):
            return c
    return None


def fit_oval(names, OHm):
    for ow in range(150, 300, 4):
        if all(oval_lines(n, ow, OHm) for n in names):
            return ow
    raise SystemExit('no oval width fits ' + str(names))


def label_shift(side, lines, size, k):
    """Labels sit centred under their stick figure; the collision check reports any line that crosses one."""
    return 0.0


def seg_box(p0, p1, bx_, pad):
    """True when the segment p0-p1 touches the box grown by pad (Liang-Barsky clip)."""
    x0, y0, x1, y1 = bx_[0] - pad, bx_[1] - pad, bx_[2] + pad, bx_[3] + pad
    t0, t1 = 0.0, 1.0
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    for p, q in ((-dx, p0[0] - x0), (dx, x1 - p0[0]), (-dy, p0[1] - y0), (dy, y1 - p0[1])):
        if p == 0:
            if q < 0:
                return False
        else:
            r = q / p
            if p < 0:
                if r > t1:
                    return False
                t0 = max(t0, r)
            else:
                if r < t0:
                    return False
                t1 = min(t1, r)
    return True


def settle_actors(names, want, minsp, ylo, yhi, lines_of, box_of, step=3.0, pad=2.5, compact=False):
    """Vertical positions for the actors of one side, in the given top to bottom order, so that no association
    line of any actor runs through the (centred) label of any actor, its own included. Picks the placement with the
    smallest total distance from `want` (the mean of the actor's mains), keeping `minsp(a)` between neighbours.
    lines_of(a, y) -> [(p0, p1)], box_of(a, y) -> label box. compact also pulls the lowest actor up (a shorter
    figure). Returns None when no placement is clear."""
    n = len(names)

    def cost_of(a, y):
        return abs(y - want[a]) + (6.0 * y if compact and a == names[-1] else 0.0)
    cands = {}
    for a in names:
        ys, y = [], ylo
        while y <= yhi:
            ys.append(y)
            y += step
        ys.append(min(max(want[a], ylo), yhi))
        ok = []
        for y in ys:
            bb = box_of(a, y)
            if not any(seg_box(p0, p1, bb, pad) for p0, p1 in lines_of(a, y)):
                ok.append(y)
        cands[a] = sorted(set(ok), key=lambda y: (cost_of(a, y), y))
        if not cands[a]:
            return None
    memo = {}

    def clear(a, ya, b, yb):
        key = (a, ya, b, yb)
        if key not in memo:
            bb, la = box_of(b, yb), lines_of(a, ya)
            memo[key] = not any(seg_box(p0, p1, bb, pad) for p0, p1 in la)
        return memo[key]

    best = [float('inf'), None]

    def rec(i, placed, cost, live):
        """live[j] = candidates of names[j] (j >= i) still compatible with everything placed so far."""
        if i == n:
            best[0], best[1] = cost, dict(placed)
            return
        a = names[i]
        for y in live[i]:
            c = cost + cost_of(a, y)
            if c >= best[0]:
                break
            nl = {}
            for j in range(i + 1, n):
                b = names[j]
                floor = y + minsp(a) if j == i + 1 else None
                nl[j] = [yb for yb in live[j] if (floor is None or yb >= floor) and clear(a, y, b, yb) and clear(b, yb, a, y)]
                if not nl[j]:
                    break
            else:
                placed[a] = y
                rec(i + 1, placed, c, nl)
                del placed[a]
    rec(0, {}, 0.0, {j: cands[names[j]] for j in range(n)})
    return best[1]


def layout_l2(m, OHs=62, vgs=16, GAPs=84, kx=0, cap=None, hg=HAND_GAP, lw=100, compact=False):
    sub = {s['id']: s for s in m['subcases']}
    order = [s['id'] for s in m['subcases']]
    rels = m['relations']
    links = m['links']
    notes = m.get('actor_notes', {})
    OHm, vg = OHs, vgs
    OW = fit_oval([s['name'] for s in m['subcases']], OHm)
    GAP = GAPs
    olines = {s['name']: oval_lines(s['name'], OW, OHm) for s in m['subcases']}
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
    # a group of actors that share a main oval stands on the right only if the design puts all of them on the
    # right; a group that mixes the two sides stands on the left with the acting party
    right_only = defaultdict(lambda: True)
    for a in actors:
        if design_side[a] == 'L':
            right_only[find(a)] = False
    aside = {a: ('R' if right_only[find(a)] else 'L') for a in actors}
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
    cdepth = {v: (depth[v] if cap is None else min(depth[v], cap)) for v in depth}
    dl = max([cdepth[v] for v in depth if side[v] == 'L'] + [0])
    dr = max([cdepth[v] for v in depth if side[v] == 'R'] + [0])
    if lists['R']:
        # right mains sit in the last column, their children one column in; the columns may be shared with the left side
        K = max(dl, dr, 1) + kx
    else:
        K = dl
    col = {}
    for v in depth:
        col[v] = cdepth[v] if side[v] == 'L' else K - cdepth[v]

    def need(n):
        tmp = {}
        return rel_pos(n, 0, tmp)

    occ = defaultdict(list)    # col -> list of (lo, hi) in half rows

    def rel_pos(n, start, pos):
        """Place n and its descendants from half row `start`; returns the first free half row after them.
        Children in the next column are centred on n; children that share n's column (a depth cap) go below it."""
        nxt = [c for c in children[n] if col[c] != col[n]]
        same = [c for c in children[n] if col[c] == col[n]]
        cur = start
        for c in nxt:
            cur = rel_pos(c, cur, pos)
        pos[n] = sum(pos[c] for c in nxt) / len(nxt) if nxt else start + 1
        cur = max(cur, start + 2, int(math.ceil(pos[n])) + 1)
        for c in same:
            cur = rel_pos(c, cur + 1, pos)
        return cur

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
                endr = rel_pos(mn, r, pos)
                if free(pos):
                    break
                r += 1
            for n, c in pos.items():
                occ[col[n]].append((c - 1, c + 1))
            ypos.update(pos)
            cursor = endr
            if i + 1 < len(lst) and frozenset((mn, lst[i + 1])) in pairs:
                cursor += 1
    maxu = max(c for c in ypos.values()) + 1

    ncols = K + 1
    # actors: label wrapping and geometry
    def alabel(a):
        ls = wrap(a, FS, lw) if tw(a, FS) > lw else [a]
        if a in notes:
            ls += wrap('(' + notes[a] + ')', FS, 128)
        return ls
    ext = {}      # distance from the actor centre to the canvas edge on its side
    for sd in ('L', 'R'):
        al = [a for a in actors if aside[a] == sd]
        ext[sd] = max([max(24 * ACT_K, (max(tw(x, FS) for x in alabel(a)) + 3) / 2) for a in al] + [0]) + 5 if al else 0

    title_lines = wrap(m['name'], TITLE_FS, ncols * OW + (ncols - 1) * GAP - 20, True)
    colw = ncols * OW + (ncols - 1) * GAP
    box_w = max(colw + 2 * BOXPADX, tw(m['name'], TITLE_FS, True) + 60)
    extra = (box_w - colw - 2 * BOXPADX) / 2
    header = HEADER + (len(title_lines) - 1) * TITLE_FS * 1.2
    box_h = header + maxu * HR + BOXPADB
    lax = ext['L'] + 2                                  # left actor centre
    bx = lax + 23 * ACT_K + hg if ext['L'] else 12
    by = 10
    rax = bx + box_w + hg + 23 * ACT_K            # right actor centre
    W = (rax + ext['R'] + 2) if ext['R'] else bx + box_w + 12
    oval = {}
    for v in ypos:
        x = bx + extra + BOXPADX + OW / 2 + col[v] * (OW + GAP)
        oval[v] = (x, by + header + ypos[v] * HR)

    # actor positions (mean of their mains, stacked with a minimum spacing)
    apos = {}
    clear = True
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
        # the labels stay centred, so the actors are moved until no association line runs through a label
        axs = lax if sd == 'L' else rax
        hxs = axs + 23 * ACT_K if sd == 'L' else axs - 23 * ACT_K
        ends = {a: [((oval[u][0] + (-1 if sd == 'L' else 1) * OW / 2), oval[u][1]) for au, u in links if au == a]
                for a in al}
        if al:
            ok = settle_actors(
                al, want, lambda a: 54 * ACT_K + 7 + len(alabel(a)) * FS * 1.2 + 14 + 33 * ACT_K,
                top + 34 * ACT_K, max(oval[u][1] for u in oval) + 160,
                lambda a, y: [((hxs, y), e) for e in ends[a]],
                lambda a, y: actor_label_box(axs, y, alabel(a), ACT_K, FS, label_shift(sd, alabel(a), FS, ACT_K)),
                compact=compact)
            if ok:
                ys = ok
            else:
                clear = False
        for a in al:
            apos[a] = (axs, ys[a])
        if al:
            need_bottom = ys[al[-1]] + 54 * ACT_K + 7 + len(alabel(al[-1])) * FS * 1.2 + 8
            canvas_bottom = max(canvas_bottom, need_bottom + 8)
    H = max(by + box_h + 10, canvas_bottom)
    return dict(m=m, sub=sub, oval=oval, OW=OW, OH=OHm, W=W, H=H, bx=bx, by=by, box_w=box_w, box_h=box_h,
                title_lines=title_lines, actors=actors, aside=aside, apos=apos, alabel=alabel, links=links,
                rels=rels, col=col, moved=moved, K=K, pairs=pairs, mains=set(mains), mside=mside, olines=olines,
                GAP=GAP, clear=clear, hg=hg, lw=lw)


# (hand gap, label wrap width) tried in turn: labels stay centred, so when no placement of the actors keeps every
# association line off every label, the boundary moves away from the hands (flatter lines) before anything else
CLEAR_STEPS = [(HAND_GAP, 100), (72, 100), (88, 100), (104, 100), (124, 100), (148, 100), (176, 100), (210, 100), (250, 100)]


def layout_clear(m, OHs, vgs, GAPs, cap):
    """First layout of CLEAR_STEPS whose actor labels no association line crosses and that fits the page (the
    compact placement, lowest actor pulled up, is tried when the nearest placement is too tall); the smallest clear
    one when none fits, the unmodified layout when none is clear (the collision check then reports it)."""
    base = layout_l2(m, OHs, vgs, GAPs, 0, cap)
    best = None
    for hg, lw in CLEAR_STEPS:
        c = base if (hg, lw) == (HAND_GAP, 100) else layout_l2(m, OHs, vgs, GAPs, 0, cap, hg, lw)
        if c['W'] > MAX_W:
            break
        if c['clear'] and c['H'] > MAX_H:
            alt = layout_l2(m, OHs, vgs, GAPs, 0, cap, hg, lw, True)
            if alt['clear'] and alt['H'] < c['H']:
                c = alt
        if c['clear']:
            if c['H'] <= MAX_H:
                return c
            if best is None or c['H'] < best['H']:
                best = c
    return best or base


def draw_l2(L):
    W, H = L['W'], L['H']
    OW, OHm = L['OW'], L['OH']
    s = PT_PX                                       # pt per px at the one scale used for every model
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
        lines = L['olines'][sub[v]['name']]
        svg.append(text_lines(x, y, lines, FS, lh=FS * 1.22))
        if not fits(lines, OW, OHm):
            issues.append(f'{v} text does not fit the oval')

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
    lboxes = {}
    for a, (ax, ay) in L['apos'].items():
        ls = L['alabel'](a)
        ldx = label_shift(L['aside'][a], ls, FS, ACT_K)
        lboxes[a] = actor_label_box(ax, ay, ls, ACT_K, FS, ldx)
        svg.append(actor_svg(ax, ay, ls, ACT_K, 0, sw_actor, FS, ldx))
    svg.append('</svg>')
    # every association line against every actor label (own label included)
    for name, sown, p0, p1, skip in segs:
        if not name.startswith('assoc'):
            continue
        for a, bb in lboxes.items():
            if seg_hits_box(p0, p1, bb):
                issues.append(f'line {name} crosses the label of {a}')
        if not (0 <= p0[0] <= W and 0 <= p1[0] <= W):
            issues.append(f'line {name} leaves the canvas')
    for a, bb in lboxes.items():
        if bb[0] < 0 or bb[2] > W or bb[3] > H:
            issues.append(f'label of {a} outside the canvas')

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
    LS = 8.2
    alines = {a: (wrap(a, LS, 50) if tw(a, LS) > 50 else [a]) for a in list(left) + list(right)}
    apos = spread(left, ZONE / 2 - 4)
    apos.update(spread(right, bx + BOXW + ZONE / 2 + 4))
    side = {a: 'L' for a in left}
    side.update({a: 'R' for a in right})

    # labels stay centred under the figure, so each side's actors slide until no association line runs through a label
    def lines_of(a, y):
        ax = apos[a][0]
        if side[a] == 'L':
            return [((ax + 23 * kk, y), (pos[u][0] - OW / 2, pos[u][1])) for b, u in l1['links'] if b == a]
        return [((ax - 23 * kk, y), (pos[u][0] + OW / 2, pos[u][1])) for b, u in l1['links'] if b == a]
    for lst in (left, right):
        if not lst:
            continue
        ys = settle_actors(
            list(lst), {a: apos[a][1] for a in lst},
            lambda a: 54 * kk + 7 * kk + 1.2 * LS * len(alines[a]) + 6 + 33 * kk,
            top + HEAD + 10, H - 54 * kk - 7 * kk - 1.2 * LS * 3 - 2,
            lines_of, lambda a, y: actor_label_box(apos[a][0], y, alines[a], kk, LS, label_shift(side[a], alines[a], LS, kk)),
            step=1.0)
        if ys:
            for a in lst:
                apos[a] = (apos[a][0], ys[a])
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
    lboxes = {}
    for a, (x, y) in apos.items():
        ldx = label_shift(side[a], alines[a], LS, kk)
        lboxes[a] = actor_label_box(x, y, alines[a], kk, LS, ldx)
        svg.append(actor_svg(x, y, alines[a], kk, 0, 1.4, LS, ldx))
    svg.append('</g></svg>')
    issues = []
    # every association line against every actor label (own label included)
    for a, u in l1['links']:
        ax, ay = apos[a]
        ox, oy = pos[u]
        p0 = (ax + 23 * kk, ay) if side[a] == 'L' else (ax - 23 * kk, ay)
        p1 = (ox - OW / 2, oy) if side[a] == 'L' else (ox + OW / 2, oy)
        for b, bb in lboxes.items():
            if seg_hits_box(p0, p1, bb):
                issues.append(f'L1 line {a}->{u} crosses the label of {b}')
    for b, bb in lboxes.items():
        if bb[0] < 0 or bb[2] > W or bb[3] > H:
            issues.append(f'L1 label of {b} outside the canvas')
    for u in ucs:
        if tw(u['name'], FS1) > OW * 0.88:
            issues.append(f'L1 text too wide: {u["name"]}')
    # actor labels must stay inside the canvas
    for a, (x, y) in apos.items():
        if y + 54 * kk + 14 > H:
            issues.append(f'L1 actor {a} label below the canvas')
    return '\n'.join(svg), W * K, H * K, issues


# ---------------------------------------------------------------- output
def render(name, svg, W, H, dpi=300.0, px_in=PX_IN):
    os.makedirs(WORK, exist_ok=True)
    open(f'{HERE}/{name}.svg', 'w', encoding='utf-8').write(svg)
    h = f'{WORK}/{name}.html'
    open(h, 'w', encoding='utf-8').write(
        f'<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;padding:0;background:#fff}}svg{{display:block}}</style></head><body>{svg}</body></html>')
    dsf = dpi / px_in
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
    strings |= words_of(list(d['level1']['actors_left']) + list(d['level1']['actors_right']))
    for m in d['level2']:
        strings |= words_of([s['name'] for s in m['subcases']] + [m['name']] + list(m['actors_left']) + list(m['actors_right']))
        strings |= words_of(['(' + v + ')' for v in m.get('actor_notes', {}).values()])
        for a, v in m.get('actor_notes', {}).items():
            strings |= words_of([a])
    measure_all(strings)
    total = {'n': 0, 'figs': 0}
    sizes_path = f'{HERE}/figure-sizes.json'
    sizes = json.load(open(sizes_path, encoding='utf-8')) if os.path.exists(sizes_path) else {}
    if not only or any('L1-main'.startswith(o) for o in only):
        svg, W, H, issues = draw_l1(d)
        render('L1-main', svg, W, H, 300.0, 108.0)          # canvas px = 1.5 per pt, printed at 1 pt per drawing unit
        sizes['L1-main.png'] = {'width_in': round(W / 108.0, 2), 'height_in': round(H / 108.0, 2)}
        total['n'] += len(issues)
        total['figs'] += 1
        print('L1-main', int(W), int(H), f'print {W / 108.0:.2f} x {H / 108.0:.2f} in', 'issues:', issues or 'none')
    for i, m in enumerate(d['level2'], 1):
        name = f'L2-{i:02d}-{slug(m["name"])}'
        if only and not any(name.startswith(o) for o in only):
            continue
        L, best = None, None
        for cap in (None, 1):
            for OHs, vgs, GAPs in SETTINGS:
                c = layout_clear(m, OHs, vgs, GAPs, cap)
                over = max(c['W'] / MAX_W, c['H'] / MAX_H)
                if best is None or over < best[0]:
                    best = (over, c)
                if over <= 1:
                    L = c
                    break
            if L:
                break
        L = L or best[1]
        svg, issues = draw_l2(L)
        if L['W'] > MAX_W or L['H'] > MAX_H:
            issues.append(f'size {L["W"] / PX_IN:.2f} x {L["H"] / PX_IN:.2f} in over the limit')
        render(name, svg, L['W'], L['H'])
        sizes[name + '.png'] = {'width_in': round(L['W'] / PX_IN, 2), 'height_in': round(L['H'] / PX_IN, 2)}
        total['n'] += len(issues)
        total['figs'] += 1
        sd = lambda s_: [a for a in L['actors'] if L['aside'][a] == s_]
        print(name, f'fig{m["figure"]}', int(L['W']), int(L['H']), f'print {L["W"] / PX_IN:.2f} x {L["H"] / PX_IN:.2f} in',
              f'oval {L["OW"]}x{L["OH"]} text {FS * PT_PX:.2f}pt', f'cols={L["K"] + 1} gap={L["hg"]}', f'left={sd("L")} right={sd("R")}',
              'issues:', issues or 'none')
    print(f'CHECK: {total["n"]} collisions (line vs oval, line vs actor label, label vs label, text vs oval, size) over {total["figs"]} figures')
    json.dump(dict(sorted(sizes.items())), open(sizes_path, 'w', encoding='utf-8'), indent=1)


if __name__ == '__main__':
    main()
