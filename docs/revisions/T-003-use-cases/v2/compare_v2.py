"""Side-by-side check images: each v2 figure (left) next to the closest reference page crop (right).

Reference: C:/Users/JM/Downloads/Proficiency_Main & Official & Actual (1).pdf (read only, cropped with pdftoppm).
Output: v2/compare/<name>-compare.png. Work files in D:/Claude/scratch/hiusa-v2-draw/work.
Run after draw_v2.py:  python -I compare_v2.py
"""
import json, os, struct, subprocess, glob

HERE = 'C:/BSIT/React/Hiusa-FULL/docs/revisions/T-003-use-cases/v2'
WORK = 'D:/Claude/scratch/hiusa-v2-draw/work'
PDF = 'C:/Users/JM/Downloads/Proficiency_Main & Official & Actual (1).pdf'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
DPI = 150
K = DPI / 110.0
# page: (x, y, w, h) measured on a 110 dpi render, plus the figure it shows
CROPS = {
    92: ((200, 115, 640, 970), 'Figure 20 (p92)'),
    93: ((160, 105, 680, 330), 'Figure 21 (p93)'),
    97: ((160, 110, 680, 320), 'Figure 23 (p97)'),
    99: ((180, 800, 640, 285), 'Figure 25 (p99)'),
    102: ((160, 555, 680, 500), 'Figure 27 (p102)'),
    107: ((190, 600, 610, 480), 'Figure 30 (p107)'),
    112: ((200, 525, 590, 500), 'Figure 33 (p112)'),
    115: ((160, 110, 680, 380), 'Figure 34 (p115)'),
    118: ((170, 110, 560, 300), 'Figure 36 (p118)'),
}


def png_size(p):
    b = open(p, 'rb').read(32)
    return struct.unpack('>II', b[16:24])


def crop(page):
    out = f'{WORK}/ref-{page}'
    (x, y, w, h), _ = CROPS[page]
    subprocess.run(['pdftoppm', '-r', str(DPI), '-f', str(page), '-l', str(page), '-x', str(int(x * K)), '-y', str(int(y * K)),
                    '-W', str(int(w * K)), '-H', str(int(h * K)), '-png', '-singlefile', PDF, out], check=True)
    return out + '.png'


# figures drawn two-sided by draw_v2.py (actors that share an oval are kept on one side)
TWO_SIDED = {'uc03', 'uc04', 'uc06', 'uc07', 'uc08', 'uc18'}


def pick(m):
    ovals = len(m['subcases'])
    allact = set(m['actors_left']) | set(m['actors_right'])
    two_sided = m['usecase_id'] in TWO_SIDED
    if two_sided:
        return 93
    if len(allact) >= 2:
        return 115 if ovals <= 9 else 112
    return 99 if ovals <= 6 else (102 if ovals <= 9 else 107)


def compare(name, ours, page, label):
    ref = crop(page)
    (ow, oh), (rw, rh) = png_size(ours), png_size(ref)
    half = 1100
    so = min(half / ow, 1500 / oh)
    sr = min(half / rw, 1500 / rh)
    H = int(max(oh * so, rh * sr)) + 70
    html = (f'<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff;font-family:Arial">'
            f'<div style="display:flex;gap:20px;padding:10px">'
            f'<div style="width:{half}px"><div style="font-size:18px;margin-bottom:6px">HIUSA v2: {name}</div>'
            f'<img src="file:///{ours}" style="width:{int(ow * so)}px"></div>'
            f'<div style="width:{half}px;border-left:2px solid #999;padding-left:10px"><div style="font-size:18px;margin-bottom:6px">Reference: {label}</div>'
            f'<img src="file:///{ref}" style="width:{int(rw * sr)}px"></div></div>')
    hp = f'{WORK}/cmp-{name}.html'
    open(hp, 'w', encoding='utf-8').write(html)
    os.makedirs(f'{HERE}/compare', exist_ok=True)
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--screenshot={HERE}/compare/{name}-compare.png',
                    f'--window-size={2 * half + 70},{H}', '--force-device-scale-factor=1', 'file:///' + hp],
                   check=True, capture_output=True, timeout=90)


def main():
    d = json.load(open(f'{HERE}/design.json', encoding='utf-8'))
    os.makedirs(WORK, exist_ok=True)
    compare('L1-main', f'{HERE}/L1-main.png', 92, CROPS[92][1])
    for i, m in enumerate(d['level2'], 1):
        name = [os.path.basename(p)[:-4] for p in glob.glob(f'{HERE}/L2-{i:02d}-*.png')][0]
        pg = pick(m)
        compare(name, f'{HERE}/{name}.png', pg, CROPS[pg][1])
        print(name, '<->', CROPS[pg][1])


if __name__ == '__main__':
    main()
