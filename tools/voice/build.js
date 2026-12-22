/* Mo Games voice: from tools/voice/lines.json (every line the games speak; game, lang, text, when) make
   voice/manifest.js and the list of clips still missing (tools/voice/missing.json, in batches for Cloud Shell).
     node tools/voice/build.js [pool.json]
   A line is played by mo-voice.js as one clip, or sentence by sentence when every sentence has a clip. So:
     1. the whole line already recorded (here, or in the pool) -> that clip;
     2. otherwise each sentence: its own clip; or, for an Arabic phrase written in Latin letters ("Bismillah!",
        "MasyaAllah!"), the Arabic-voice clip (key tr|…, like the Baby Mo app); or it goes on the missing list.
   pool.json: an index of existing Algenib clips from the Baby Mo app and Island Craft (key -> {file}); a clip found
   there is copied into voice/ instead of being made again. Ids: mo-<sha1(key)[:8]>, files voice/<id>.mp3. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { norm, trKey, AR, pieces } = require('./voicekey.js');
const ROOT = path.join(__dirname, '..', '..'), VOICE = path.join(ROOT, 'voice'), BATCH = 150;
const lines = JSON.parse(fs.readFileSync(path.join(__dirname, 'lines.json'), 'utf8'));
const pool = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : {};
// Arabic phrases the games say in Latin letters -> the Arabic the Arabic voice reads (exact, with harakat)
const ARABIC = {
  bismillah: 'بِسْمِ اللهِ', alhamdulillah: 'الْحَمْدُ لِلَّهِ', masyaallah: 'مَا شَاءَ اللهُ', mashaallah: 'مَا شَاءَ اللهُ',
  subhanallah: 'سُبْحَانَ اللهِ', allahuakbar: 'اللهُ أَكْبَرُ', barakallah: 'بَارَكَ اللهُ', barakallahufiikum: 'بَارَكَ اللهُ فِيكُمْ',
  taqabbalallahuminnawaminkum: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ', astaghfirullah: 'أَسْتَغْفِرُ اللهَ', insyaallah: 'إِنْ شَاءَ اللهُ',
  assalamualaikum: 'السَّلَامُ عَلَيْكُمْ', barakallahufik: 'بَارَكَ اللَّهُ فِيكَ', barakallahufiik: 'بَارَكَ اللَّهُ فِيكَ',
  barakallahufeek: 'بَارَكَ اللَّهُ فِيكَ', barakallahufeekum: 'بَارَكَ اللَّهُ فِيكُمْ', tawakkaltualallah: 'تَوَكَّلْتُ عَلَى اللَّهِ',
  shallallahualaihiwasallam: 'صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ', sallallahualaihiwasallam: 'صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ',
  inshaallah: 'إِنْ شَاءَ اللهُ', astagfirullah: 'أَسْتَغْفِرُ اللهَ', subhaanallah: 'سُبْحَانَ اللهِ', aamiin: 'آمِينَ', amin: 'آمِينَ',
  jazakallahkhairan: 'جَزَاكَ اللَّهُ خَيْرًا',
};
const keyOf = (t, l) => { const lang = AR.test(t) ? 'ar' : l; return lang + '|' + norm(t, lang); };
const idOf = k => 'mo-' + crypto.createHash('sha1').update(k).digest('hex').slice(0, 8);
const sentences = t => (String(t).match(/[^.!?…؟]+[.!?…؟]*/g) || []).filter(p => norm(p, 'id'));
fs.mkdirSync(VOICE, { recursive: true });
const man = {}, miss = new Map(); let reused = 0;
// make sure key k has a clip: already here, copy from the pool, or add to the missing list (unless dry)
function need(k, text, lang, games, dry) {
  const id = idOf(k), f = path.join(VOICE, id + '.mp3');
  // a Baby Mo clip for the same text; for an Arabic phrase (tr|…) also the Baby Mo clip of its Arabic text
  const pk = pool[k] || (k.startsWith('tr|') && pool['ar|' + norm(text, 'ar')]);
  if (!fs.existsSync(f) && pk) { fs.copyFileSync(pk.file, f); reused++; }
  if (fs.existsSync(f)) { man[k] = id + '.mp3?v=algenib'; return true; }
  if (dry) return false;
  const m = miss.get(k) || { id, key: k, lang, text, games: [] }; games.forEach(g => m.games.includes(g) || m.games.push(g)); miss.set(k, m);
  return false;
}
function sentence(s, lang, games) {
  const k = keyOf(s, lang);
  if (need(k, s, k.split('|')[0], games, true)) return;
  const tk = trKey(s);
  if (!k.startsWith('ar|') && ARABIC[tk.slice(3)]) { need(tk, ARABIC[tk.slice(3)], 'ar', games, false); return; }
  need(k, s, k.split('|')[0], games, false);
}
let n = 0;
for (const x of lines) {
  const k = keyOf(x.text, x.lang); if (!k.split('|')[1]) continue; n++;
  // a line with an Arabic phrase: the phrase by the Arabic voice, the rest by the line's language (whole-line clip kept as fallback)
  const ps = pieces(x.text, s => !!ARABIC[trKey(s).slice(3)]);
  if (ps) {
    need(k, x.text, x.lang, [x.game], true);
    for (const p of ps) { const tk = trKey(p); if (ARABIC[tk.slice(3)]) need(tk, ARABIC[tk.slice(3)], 'ar', [x.game], false); else sentence(p, x.lang, [x.game]); }
    continue;
  }
  if (need(k, x.text, x.lang, [x.game], true)) continue;                 // the whole line is recorded
  const parts = sentences(x.text);
  if (parts.length < 2) { sentence(x.text, x.lang, [x.game]); continue; }
  parts.forEach(p => sentence(p, x.lang, [x.game]));
}
const sorted = Object.fromEntries(Object.keys(man).sort().map(k => [k, man[k]]));
fs.writeFileSync(path.join(VOICE, 'manifest.js'), '/* Mo Games recorded clips: "lang|normalised text" -> file (tools/voice/build.js; Google TTS Chirp3-HD Algenib, the Baby Mo voice) */\nwindow.BM_VOICE=' + JSON.stringify(sorted) + ';\n');
const missing = [...miss.values()].sort((a, b) => a.games[0].localeCompare(b.games[0]) || a.key.localeCompare(b.key));
// keep each clip in the batch it was first given, so "cloudshell.sh 3" always means the same clips
let prev = {}; try { for (const m of JSON.parse(fs.readFileSync(path.join(__dirname, 'missing.json'), 'utf8'))) prev[m.id] = m.batch; } catch (e) {}
let next = Math.max(0, ...Object.values(prev)), fresh = 0;
missing.forEach(m => { if (prev[m.id]) m.batch = prev[m.id]; else { if (fresh % BATCH === 0) next++; m.batch = next; fresh++; } });
fs.writeFileSync(path.join(__dirname, 'missing.json'), JSON.stringify(missing, null, 1));
const nb = [...new Set(missing.map(m => m.batch))].sort((a, b) => a - b);
console.log(`${n} lines · ${Object.keys(man).length} clips ready (${reused} copied from Baby Mo / Island Craft now) · ${missing.length} clips to make` + (nb.length ? ` (batches ${nb.join(', ')})` : ''));
