"""Mo glossy pill buttons: the look of Bubble Shot's painted pill (art/ui/pill-green.webp) in CSS, in any colour.
Thin dark outline, light-to-deep body, white shine with a small dot at the top left, a light rim along the
bottom and a darker edge underneath that presses down on tap.

  python3 tools/gloss/gloss.py            rewrites the block between the mo-gloss markers in every game below
Each game keeps its own button colours: the table says which selector gets which base colour."""
import re, os, sys

def mix(a, b, t):
    a = [int(a[i:i+2], 16) for i in (1, 3, 5)]; b = [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(a, b))

def rule(sel, c, edge=None, text=None):
    """CSS for one selector with base colour c (#rrggbb). edge: outline colour; text: text colour."""
    light = mix(c, '#ffffff', .38); deep = mix(c, '#000000', .16); edge = edge or mix(c, '#000000', .45)
    tsh = 'none' if text else f'0 2px 0 {edge},0 0 2px {edge}'
    shine = ('radial-gradient(15px 6px at 30px 32%,rgba(255,255,255,.95),rgba(255,255,255,.55) 55%,rgba(255,255,255,0) 100%),'
             'radial-gradient(3.5px 3.5px at 17px 52%,rgba(255,255,255,.9),rgba(255,255,255,0) 100%)')
    body = f'linear-gradient(180deg,{light} 0%,{c} 58%,{deep} 100%)'
    sh = f'inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 4px 0 {edge},0 8px 14px rgba(0,0,0,.22)'
    sha = f'inset 0 3px 0 rgba(255,255,255,.38),inset 0 -4px 0 rgba(255,255,255,.2),0 1px 0 {edge}'
    out = (f'{sel}{{background:{shine},{body};border:3px solid {edge};border-radius:999px;box-shadow:{sh};text-shadow:{tsh}'
           + (f';color:{text}' if text else '') + '}\n')
    act = ','.join(s.strip() + ':active' for s in sel.split(','))
    out += f'{act}{{transform:translateY(3px);box-shadow:{sha}}}\n'
    return out

ARCADE = [('.big', '#ff6a00'), ('.big.alt', '#ffffff', '#d6c2a2', '#12324a')]
GAMES = {
  'MoBeeGarden/index.html': ARCADE, 'MoBumperCars/index.html': ARCADE, 'MoMarble/index.html': ARCADE,
  'MoPaintRace/index.html': ARCADE, 'MoKiteFight/index.html': ARCADE, 'MoTag/index.html': ARCADE,
  'MoHungryFish/index.html': ARCADE,
  'MoSnake/index.html': [('.big', '#ff6a00'), ('.big.alt', '#ffffff', '#d6c2a2', '#0b3a17')],
  'MoBilliards/index.html': [('.big', '#ff6a00'), ('.big.g', '#16b53a'), ('.big.b', '#2a7fe0'), ('.big.alt', '#ffffff', '#d6c2a2', '#0b3a17')],
  'MoBlockGo/index.html': [('.bigbtn', '#22bf89'), ('.bigbtn.y', '#ffc21f', '#b06a00', '#6b3a00')],
  'MoBlockPop/index.html': [('.bigbtn', '#22bf89'), ('.bigbtn.y', '#ffc21f', '#b06a00', '#6b3a00')],
  'MoColorAndDraw/index.html': [('.bigbtn', '#22bf89'), ('.bigbtn.y', '#ffc21f', '#b06a00', '#6b3a00')],
  'MoFishing/index.html': [('.b1', '#ffc93c', '#b07c00', '#0b2a4a'), ('.b2', '#bfebcb', '#5fa877', '#0b2a4a')],
  'MoPipe/hose/index.html': [('.btn', '#ffd43b', '#b88a00', '#1d2a6b'), ('.btn.alt', '#ffffff', '#b9c2ee', '#1d2a6b')],
  'MoPipe/twist/index.html': [('.btn', '#ff6a00'), ('.btn.alt', '#fff8ee', '#d6c2a2', '#12204f')],
  'SnakesAndLadders/index.html': [('.btn', '#ffb321', '#b86300', '#5a2c00'), ('.btn.alt', '#ffffff', '#9db7e6', '#1d4fa8')],
}
A, B = '<style>/* mo-gloss:start (tools/gloss/gloss.py) */\n', '/* mo-gloss:end */</style>\n'

def main(root):
    for f, rows in GAMES.items():
        p = os.path.join(root, f); s = open(p).read()
        css = A + ''.join(rule(*r) for r in rows) + B
        s = re.sub(re.escape(A) + r'.*?' + re.escape(B), '', s, flags=re.S)
        i = s.rindex('<script src="../'); i = s.rfind('\n', 0, i) + 1
        s = s[:i] + css + s[i:]
        open(p, 'w').write(s); print('ok', f)

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..'))
