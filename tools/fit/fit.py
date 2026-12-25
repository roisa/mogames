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

# --- iPad: the start, result and exit cards of the arcade games grow with the screen ---
ARC = TAB + '{.ov .card{zoom:1.45;max-height:calc((100dvh - 24px)/1.45)}}' + \
      '@media (min-width:700px) and (min-height:1000px){.ov .card{zoom:1.65;max-height:calc((100dvh - 24px)/1.65)}}'
for g in ['MoBeeGarden','MoBumperCars','MoKiteFight','MoMarble','MoPaintRace','MoTag','MoHungryFish','MoBilliards']:
    FIT[g] = FIT.get(g, '') + '\n' + ARC + '\n'

# --- iPad: Mo Factory's Factories screen, centred, with Mo and a fruit belt ---
FIT['MoFactory'] += '' + TAB + '{#worlds .scroll{display:flex;flex-direction:column;align-items:center;padding-bottom:calc(110px + var(--safeB))}#worlds .scroll::before{content:"";flex:none;margin-top:auto;width:min(40vw,300px);height:min(30vh,320px);background:url(art/mo/mo-cheer.webp) 50% 100%/contain no-repeat;filter:drop-shadow(0 8px 0 rgba(74,44,20,.18))}#worlds .wlist{zoom:1.45;width:min(560px,calc((100vw - 48px)/1.45));margin-bottom:auto;padding-top:14px}#worlds::after{content:"";position:absolute;left:-20px;right:-20px;bottom:calc(14px + var(--safeB));height:86px;pointer-events:none;background:url(art/products/apple.webp),url(art/products/banana.webp),url(art/products/strawberry.webp),url(art/products/grapes.webp),url(art/products/orange.webp),url(art/products/watermelon.webp),url(art/products/pear.webp),url(art/products/cherry.webp),url(art/products/mango.webp),url(art/products/pineapple.webp) ,repeating-linear-gradient(90deg,#5b6472 0 18px,#444c58 18px 36px);background-size:54px 54px,54px 54px,54px 54px,54px 54px,54px 54px,54px 54px,54px 54px,54px 54px,54px 54px,54px 54px,auto 26px;background-position:5% 0,15% 0,25% 0,35% 0,45% 0,55% 0,65% 0,75% 0,85% 0,95% 0,0 100%;background-repeat:no-repeat;border-bottom:none}#worlds::before{content:"";position:absolute;left:-20px;right:-20px;bottom:calc(10px + var(--safeB));height:26px;border-radius:14px;border:5px solid var(--brown);pointer-events:none;z-index:1;box-sizing:content-box;margin-bottom:-5px}}\n'

# --- Mo Pipe menu: the two game cards side by side on wide screens, bigger on iPad ---
FIT['MoPipe'] = ('@media (min-width:700px){main{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;max-width:940px;align-items:start}'
  'main>*{grid-column:1/-1}main>.card{grid-column:auto;margin:10px 0}main>.card .in{min-height:110px}}'
  + TAB + '{main{min-height:100dvh;align-content:center}h1{font-size:64px}.sub{font-size:19px}.card h2{font-size:30px}.card p{font-size:17px}.card .go{font-size:19px;padding:10px 20px}.chip{font-size:16px;max-width:520px;margin:12px auto 0;min-height:44px}.val{font-size:16px}}')

# --- Hose Rush and Pipe Twist: the garden around the board instead of plain navy; bigger start screen on iPad ---
for g, ink in [('MoPipe/hose', '29,42,107'), ('MoPipe/twist', '18,32,79')]:
    FIT[g] = ('body{background:linear-gradient(rgba(%s,.38),rgba(%s,.38)),#1d2a6b url(../../home/bg-garden-p.webp) center/cover no-repeat}' % (ink, ink) +
      '@media (orientation:landscape){body{background-image:linear-gradient(rgba(%s,.38),rgba(%s,.38)),url(../../home/bg-garden.webp)}}' % (ink, ink) +
      'canvas{box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
      TAB + '{#start>*{zoom:1.4}}')

# --- Mo Stack: a bigger start card on iPad ---
FIT['MoStack'] += TAB + '{#start .card{zoom:1.3}}@media (min-width:700px) and (min-height:1000px){#start .card{zoom:1.5}}\n'
# --- Mo Fishing: the start panel in two columns on iPad (how to play on the left, choices on the right), larger ---
FIT['MoFishing'] += (TAB + '{#start .card{zoom:1.25;max-width:calc(94vw/1.25);width:calc(94vw/1.25);max-height:calc((100dvh - 24px)/1.25);'
  'display:grid;grid-template-columns:1fr 1fr;column-gap:28px;align-content:start}'
  '#start .card>*{grid-column:2}#start .card>h2,#start .card>.btns{grid-column:1/-1}'
  '#start .card>ol{grid-column:1;grid-row:2/span 30;text-align:left;margin:0;align-self:start}'
  '#start .card>ol li{margin-bottom:10px}}\n'
  '@media (min-width:1000px) and (min-height:700px){#start .card{max-width:calc(min(1000px,94vw)/1.25)}}\n')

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
