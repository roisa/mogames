#!/usr/bin/env python3
"""Mo Games size fixes: bigger tap targets and text, and iPad layouts.

Writes one block per game, between the markers
  <style>/* mo-fit:start (tools/fit/fit.py) */ ... /* mo-fit:end */</style>
just before the game's mo-time.js line, so it comes after the game's own CSS and wins.
Run from the repo root:  python3 tools/fit/fit.py   (it rewrites the blocks; run it again after editing FIT).
Phone rules have no media query; iPad rules sit in TAB (min-width:700px and min-height:700px).
"""
import re, pathlib

TAB = '@media (min-width:700px) and (min-height:700px)'
FIT = {
  # --- tap targets: at least 44px, the size Apple asks for ---
  'MoSnake': """
#langB{min-height:44px;padding:8px 18px}
.tabs button{min-height:44px;padding:8px 14px}
""",
  'MoFishing': """
.pu{width:max(2.9em,44px);height:max(2.9em,44px)}
#gearBtn{width:max(2.7em,44px);height:max(2.7em,44px)}
.pu b{font-size:max(1em,13px)}
.lv small{font-size:13px}
""",
  'MoStack': """
#musicBtn{min-height:44px;padding-left:16px;padding-right:16px}
.card a.home{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;margin-top:4px}
""",
  'MoBilliards': """
#lv button{min-height:44px}
""",
  'MoHungryFish': """
#opt{height:44px;border-radius:22px}
""",
  'SnakesAndLadders': """
#howBtn{min-height:44px}
""",
  # --- small text ---
  'MoArchery': """
.mode .lbl small{font-size:13px}
.modes .mode.a .lbl small{font-size:clamp(13px,3vw,16px)}
.age button small{font-size:13px}
""",
  'MoBlockPop': ".age button small{font-size:13px}\n.mode .lbl small{font-size:clamp(13px,2vw,15px)}\n#place small{font-size:13px}\n",
  'MoBlockGo': ".age button small{font-size:13px}\n.mode .lbl small{font-size:clamp(13px,2vw,15px)}\n",
  'MoBubbleShot': ".age button small{font-size:13px}\n.mode .lbl small{font-size:clamp(13px,2vw,15px)}\n",
  'MoBubbleCaravan': ".age button small{font-size:13px}\n.mode .lbl small{font-size:clamp(13px,2vw,15px)}\n",
  'MoFactory': "button[data-a]>small{font-size:13px}\n",
}

START, END = '<style>/* mo-fit:start (tools/fit/fit.py) */', '/* mo-fit:end */</style>'
root = pathlib.Path(__file__).resolve().parents[2]
for game, css in FIT.items():
    p = root / game / 'index.html'
    s = p.read_text()
    s = re.sub(re.escape(START) + r'.*?' + re.escape(END) + r'\n?', '', s, flags=re.S)
    css = '\n'.join(l for l in css.strip().splitlines() if l.strip())
    block = START + '\n' + css + '\n' + END + '\n'
    m = re.search(r'^.*<script src="(\.\./)+mo-time\.js', s, flags=re.M)
    assert m, game
    s = s[:m.start()] + block + s[m.start():]
    p.write_text(s)
    print('fit', game)
