"""Draw the HIUSA use case figures in the group's sample style (Proficiency, pages 92-93).

Reads the PlantUML sources only as data (actors, ovals, links, include/extend) and lays
them out by hand: one boundary box, ovals in columns, actors outside on both sides,
straight lines. Writes SVG + HTML, then PNG through headless Chrome.
"""
import base64, math, os, re, subprocess, sys
from html import escape

SRC = 'C:/BSIT/React/Hiusa-FULL/docs/revisions/T-003-use-cases'
OUT = 'D:/Claude/scratch/hiusa-uc'
LOGO = 'C:/BSIT/React/Hiusa-FULL/client/src/assets/Hiusa Logo.png'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

FONT = "'Segoe UI', Arial, sans-serif"
NAVY = '#2B4A6F'
FILL = '#EAF2FC'
LINE = '#5A5A5A'
INK = '#1E2A3A'
LEFT_ORDER = ['STU', 'ANY', 'OFF', 'TRE', 'ADM']
RIGHT_ORDER = ['DH', 'SAO']

OW, OH = 204, 52          # oval size
VGAP = 16                 # vertical gap between ovals
COLGAP = 46               # gap between oval columns
BOXPAD_X, BOXPAD_TOP, BOXPAD_BOT = 28, 58, 26
ACTOR_GAP = 120           # actor centre to box edge


def parse(path):
    t = open(path, encoding='utf-8').read()
    actors = {a: n.replace('\\n', '\n') for n, a in re.findall(r'actor\s+"([^"]+)"\s+as\s+(\w+)', t)}
    ucs = {}
    for n, a in re.findall(r'usecase\s+"([^"]+)"\s+as\s+(\w+)', t):
        ucs[a] = n.replace('\\n', '\n')
    title = (re.findall(r'rectangle\s+"([^"]+)"', t) or ['HIUSA'])[0]
    links = []
    for a, b in re.findall(r'^\s*(\w+)\s+--+\s+(\w+)\s*$', t, re.M):
        if a in actors and b in ucs:
            links.append((a, b))
        elif b in actors and a in ucs:
            links.append((b, a))
    rels = []
    for a, arrow, b, kind in re.findall(r'^\s*(\w+)\s+(<\.+|\.+(?:\w+\.)?>)\s+(\w+)\s*:\s*<<(\w+)>>', t, re.M):
        # "A ..> B" points at B; "A <.. B" points at A
        frm, to = (a, b) if arrow.endswith('>') else (b, a)
        rels.append((frm, to, kind))
    return title, actors, ucs, links, rels


def text_block(x, y, label, size=13.5, weight='normal', anchor='middle', color=INK):
    lines = label.split('\n')
    lh = size * 1.22
    y0 = y - (len(lines) - 1) * lh / 2
    out = []
    for i, ln in enumerate(lines):
        out.append(f'<text x="{x:.1f}" y="{y0 + i * lh:.1f}" font-family="{FONT}" font-size="{size}" '
                   f'font-weight="{weight}" fill="{color}" text-anchor="{anchor}" dominant-baseline="central">{escape(ln)}</text>')
    return '\n'.join(out)


def actor_svg(cx, cy, name):
    # cy is the shoulder line; the hand point is (cx +- 18, cy)
    s = [f'<g stroke="{INK}" stroke-width="1.8" fill="none">',
         f'<circle cx="{cx}" cy="{cy - 22}" r="11" fill="#fff"/>',
         f'<line x1="{cx}" y1="{cy - 11}" x2="{cx}" y2="{cy + 20}"/>',
         f'<line x1="{cx - 18}" y1="{cy}" x2="{cx + 18}" y2="{cy}"/>',
         f'<line x1="{cx}" y1="{cy + 20}" x2="{cx - 15}" y2="{cy + 44}"/>',
         f'<line x1="{cx}" y1="{cy + 20}" x2="{cx + 15}" y2="{cy + 44}"/>', '</g>']
    n_lines = name.count('\n') + 1
    s.append(text_block(cx, cy + 60 + (n_lines - 1) * 8, name, size=13.5, weight='bold'))
    return '\n'.join(s)


def ellipse_point(cx, cy, tx, ty, rx=OW / 2, ry=OH / 2):
    dx, dy = tx - cx, ty - cy
    if dx == 0 and dy == 0:
        return cx, cy
    k = 1 / math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2)
    return cx + dx * k, cy + dy * k


def arrowhead(x, y, fx, fy, size=9):
    ang = math.atan2(y - fy, x - fx)
    p1 = (x - size * math.cos(ang - 0.4), y - size * math.sin(ang - 0.4))
    p2 = (x - size * math.cos(ang + 0.4), y - size * math.sin(ang + 0.4))
    return f'<polygon points="{x:.1f},{y:.1f} {p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}" fill="{INK}"/>'


def order_ovals(ucs, links, rels):
    """Puml order for ovals that have actors; each helper oval goes right under its first base."""
    has_actor = {u for _, u in links}
    main = [u for u in ucs if u in has_actor]
    helpers = [u for u in ucs if u not in has_actor]
    order = list(main)
    for h in helpers:
        partners = [b for a, b, _ in rels if a == h] + [a for a, b, _ in rels if b == h]
        bases = [p for p in partners if p in order]
        i = order.index(bases[0]) + 1 if bases else len(order)
        while i < len(order) and order[i] in helpers:
            i += 1
        order.insert(i, h)
    return order


def draw(name, title, actors, ucs, links, rels, level1=False):
    left = [a for a in LEFT_ORDER if a in actors]
    right = [a for a in RIGHT_ORDER if a in actors]
    if not right and len(left) > 1:
        right = [left.pop()]
    order = order_ovals(ucs, links, rels)
    idx = {u: i for i, u in enumerate(order)}
    lanes = [r for r in rels if abs(idx[r[0]] - idx[r[1]]) != 1]
    lane_w = (30 * len(lanes) + 74) if lanes else 0
    header = 96 if level1 else 62
    n = len(order)
    col_h = n * OH + (n - 1) * VGAP
    box_w = OW + 2 * BOXPAD_X + lane_w
    if not level1:
        box_w = max(box_w, len(title) * 9.6 + 64)
    box_h = header + col_h + BOXPAD_BOT
    margin = ACTOR_GAP + 62
    W, H = box_w + 2 * margin, box_h + 34
    bx, by = margin, 16
    cx = bx + BOXPAD_X + OW / 2
    pos = {u: (cx, by + header + OH / 2 + i * (OH + VGAP)) for i, u in enumerate(order)}

    def spread(lst, x):
        top, bot = by + header + 24, by + box_h - 84
        if len(lst) == 1:
            return {lst[0]: (x, (top + bot) / 2)}
        return {a: (x, top + i * (bot - top) / (len(lst) - 1)) for i, a in enumerate(lst)}
    apos = spread(left, bx - ACTOR_GAP) | spread(right, bx + box_w + ACTOR_GAP)

    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H:.0f}" viewBox="0 0 {W:.0f} {H:.0f}">',
           '<rect width="100%" height="100%" fill="#fff"/>',
           f'<rect x="{bx}" y="{by}" width="{box_w}" height="{box_h}" rx="8" fill="#fff" stroke="{NAVY}" stroke-width="2.2"/>']
    if level1:
        logo = base64.b64encode(open(LOGO, 'rb').read()).decode()
        lw, tw = 50, 96
        lx = bx + box_w / 2 - (lw + 10 + tw) / 2
        svg.append(f'<image x="{lx:.1f}" y="{by + 22}" width="{lw}" height="{lw}" href="data:image/png;base64,{logo}"/>')
        svg.append(f'<text x="{lx + lw + 10:.1f}" y="{by + 48}" font-family="{FONT}" font-size="28" font-weight="800" '
                   f'fill="{NAVY}" dominant-baseline="central">HIUSA</text>')
    else:
        svg.append(text_block(bx + box_w / 2, by + 30, title, size=16, weight='bold'))

    for a, u in links:
        ax, ay = apos[a]
        ox, oy = pos[u]
        if ax < bx:
            hx, ex = ax + 18, ox - OW / 2
        else:
            hx, ex = ax - 18, ox + OW / 2
        svg.append(f'<line x1="{hx:.1f}" y1="{ay:.1f}" x2="{ex:.1f}" y2="{oy:.1f}" stroke="{LINE}" stroke-width="1.1"/>')

    deco = []
    k = 0
    used = {}
    for frm, to, kind in rels:
        fx, fy = pos[frm]
        tx, ty = pos[to]
        lab = f'<<{kind}>>'
        if abs(idx[frm] - idx[to]) == 1:
            sy = fy + (OH / 2 if ty > fy else -OH / 2)
            ey = ty + (-OH / 2 if ty > fy else OH / 2)
            svg.append(f'<line x1="{fx:.1f}" y1="{sy:.1f}" x2="{tx:.1f}" y2="{ey:.1f}" stroke="{INK}" stroke-width="1.2" stroke-dasharray="6 4"/>')
            svg.append(arrowhead(tx, ey, fx, sy))
            deco.append(f'<text x="{fx + 8:.1f}" y="{(sy + ey) / 2:.1f}" font-family="{FONT}" font-size="11" font-weight="bold" fill="{INK}" dominant-baseline="central">{escape(lab)}</text>')
        else:
            lx = cx + OW / 2 + 44 + 30 * k
            k += 1
            used[frm] = used.get(frm, 0) + 1
            used[to] = used.get(to, 0) + 1
            a1 = math.radians((-1 if ty < fy else 1) * (14 + 16 * (used[frm] - 1)))
            a2 = math.radians((1 if ty < fy else -1) * (14 + 16 * (used[to] - 1)))
            sx, sy = fx + OW / 2 * math.cos(a1), fy + OH / 2 * math.sin(a1)
            ex, ey = tx + OW / 2 * math.cos(a2), ty + OH / 2 * math.sin(a2)
            svg.append(f'<polyline points="{sx:.1f},{sy:.1f} {lx:.1f},{sy:.1f} {lx:.1f},{ey:.1f} {ex:.1f},{ey:.1f}" fill="none" stroke="{INK}" stroke-width="1.2" stroke-dasharray="6 4"/>')
            svg.append(arrowhead(ex, ey, lx, ey))
            my = (sy + ey) / 2 + (k - 1) * 18
            deco.append(f'<rect x="{lx - 34:.1f}" y="{my - 8:.1f}" width="68" height="16" fill="#fff"/>')
            deco.append(f'<text x="{lx:.1f}" y="{my:.1f}" font-family="{FONT}" font-size="11" font-weight="bold" fill="{INK}" text-anchor="middle" dominant-baseline="central">{escape(lab)}</text>')

    for u, (x, y) in pos.items():
        svg.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{OW / 2}" ry="{OH / 2}" fill="{FILL}" stroke="{NAVY}" stroke-width="1.6"/>')
        svg.append(text_block(x, y, ucs[u]))
    svg += deco
    for a, (x, y) in apos.items():
        svg.append(actor_svg(x, y, actors[a]))
    svg.append('</svg>')
    return '\n'.join(svg), W, H


def render(name, svg, W, H):
    svg_path = f'{OUT}/{name}.svg'
    html_path = f'{OUT}/{name}.html'
    png_path = f'{OUT}/{name}.png'
    open(svg_path, 'w', encoding='utf-8').write(svg)
    open(html_path, 'w', encoding='utf-8').write(
        f'<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;padding:0;background:#fff}}svg{{display:block}}</style></head><body>{svg}</body></html>')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--screenshot={png_path}',
                    f'--window-size={int(W)},{int(H)}', '--force-device-scale-factor=2',
                    'file:///' + html_path], check=True, capture_output=True, timeout=60)
    return png_path


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:]
    for f in sorted(os.listdir(SRC)):
        if not f.endswith('.puml'):
            continue
        name = f[:-5]
        if only and not any(name.startswith(o) for o in only):
            continue
        title, actors, ucs, links, rels = parse(f'{SRC}/{f}')
        svg, W, H = draw(name, title, actors, ucs, links, rels, level1=name.startswith('L1'))
        print(render(name, svg, W, H), int(W), int(H), f'actors={len(actors)} ovals={len(ucs)} links={len(links)} rels={len(rels)}')
