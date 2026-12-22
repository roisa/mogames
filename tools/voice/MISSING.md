# Mo Games voice: clips still to make

37 clips. Until they are made, these lines are spoken by the phone's own voice (Mo Puzzle's "Hore!" stays silent).
- **Snakes and Ladders (30):**
  - the numbers One–Six / Satu–Enam (dice and step counting)
  - "Alhamdulillah, yeay!" (ladder)
  - "Roll again!" / "Lempar lagi!" (bonus tile)
  - the pin names Adam and Hawa
  - the turn lines ("Your turn", "Computer's turn", "Baby Mo's turn", … / "Giliranmu", "Giliran komputer", …)
- **Mo Snake (6):** "Watch out!", "Be careful!", "Careful!" / "Awas!", "Hati-hati!", "Awas, hati-hati!"
- **Mo Puzzle (1):** "Hore!"

Make them in Google Cloud Shell from a clone of this repo with `bash tools/voice/cloudshell.sh all`. Then tell Claude the
branch name, so it can be merged and the manifest rebuilt (`node tools/voice/build.js`).

Audit, 22 Dec 2026: every game's spoken lines (1,100, en and id) were checked against the manifest.
- 244 lines that were not yet in `lines.json` were added. Before, Mo Snake, Mo Tag, Mo Stack, Mo Puzzle, Mo Pipe, Mo Fishing,
  Mo Fruit Merge, Mo Bee Garden, Mo Bumper Cars, Mo Hungry Fish, Mo Billiards, Mo Kite Fight, Mo Marble, Mo Paint Race and
  Baby Mo Music were not listed.
- 4 clips were copied from the Baby Mo app:
  - "Astaghfirullah", the Arabic clip, used by Mo Snake, Mo Tag, Mo Hungry Fish, Mo Billiards and Snakes and Ladders
  - "Hooray"
  - "Two"
  - "Three"
- All other lines have clips. After changing what a game says, update tools/voice/lines.json, run `node tools/voice/build.js`
  (add a pool.json of Baby Mo app clips to reuse them), and make any new batch with `bash tools/voice/cloudshell.sh <n>`.
