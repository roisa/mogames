# Mo Games voice: clips still to make

None. All 1,280 clips are ready (Google Chirp3-HD Algenib, the Baby Mo / Island Craft voice; Arabic phrases in the
Arabic voice).

After changing what a game says:
1. update tools/voice/lines.json;
2. run `node tools/voice/build.js`, adding a pool.json of Baby Mo app clips to reuse them;
3. make any new batch in Google Cloud Shell with `bash tools/voice/cloudshell.sh <n>`.

Audit, 22 Dec 2026: every game's spoken lines (1,100, en and id) were checked.
- 244 lines from games that were not listed were added.
- 8 clips came from the Baby Mo app.
- 50 clips were made in Cloud Shell: Snakes and Ladders, Mo Snake, Mo Puzzle, and the endings after an Arabic phrase.

Arabic phrases: a phrase written in Latin letters (Bismillah, Alhamdulillah, MasyaAllah, SubhanAllah, Allahu Akbar,
Barakallah(u fik), Taqabbalallahu minna wa minkum, Astaghfirullah, …) is played by the Arabic voice, like the Baby Mo app
and Nur Connect, and the rest of the line by its own language.
- It counts when it starts a sentence, also before a comma ("MasyaAllah, great playing!").
- One in the middle of a sentence stays in that sentence's clip.
- The rules are `pieces()` in `voicekey.js` and `mo-voice.js`; the Arabic text for each phrase is `ARABIC` in `build.js`.
