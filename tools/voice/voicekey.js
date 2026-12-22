/* The clip key normalising, shared by the build scripts (node). The same rules live in www/bm-voice.js (norm)
   and tools/voice/gen.py (norm); tools/voice/test-keys.js checks that all three agree.
     - Unicode NFC; emoji, pictographs, arrows, variation selectors and joiners removed;
     - curly quotes → straight, dashes → "—", whitespace collapsed, no space before , . ! ? ; : …;
     - Arabic: tatweel removed, harakat KEPT;
     - leading and trailing punctuation / quotes trimmed, repeated end marks ("!!", "?!") folded;
     - Latin lower-cased. */
const EMO = /\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDEFF]|\uDB40[\uDC20-\uDC7F]|[\u2190-\u21FF\u2300-\u23FF\u25A0-\u25FF\u2600-\u27BF\u2B00-\u2BFF\uFE00-\uFE0F\u200D\u20E3\u00A9\u00AE\u2122\u2139\u3030\u303D\u3297\u3299]/g;
const AR = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const EDGE = "\\s.,!?;:…،؛؟۔。'\"()\\[\\]\\-—•·*~_";
const LEAD = new RegExp('^[' + EDGE + ']+'), TRAIL = new RegExp('[' + EDGE + ']+$');
function speakable(t) {
  let s = String(t == null ? '' : t);
  try { s = s.normalize('NFC'); } catch (e) {}
  return s.replace(EMO, '').replace(/[‘’ʼ`´]/g, "'").replace(/[“”„«»]/g, '"').replace(/[‒–―]/g, '—')
    .replace(/\s+/g, ' ').replace(/ ([,.!?;:…])/g, '$1').replace(/\s*—\s*/g, ' — ')
    .replace(/([.!?…؟])[.!?…؟]+/g, '$1').trim();
}
function norm(t, lang) {
  let s = speakable(t).replace(/ـ/g, '');
  s = s.replace(LEAD, '').replace(TRAIL, '');
  return lang === 'ar' ? s : s.toLowerCase();
}
function trKey(t) {
  let s = String(t == null ? '' : t);
  try { s = s.normalize('NFD'); } catch (e) {}
  return 'tr|' + s.replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}
/* A line that says an Arabic phrase in Latin letters ("Barakallahu fik!", "MasyaAllah, great playing!") is played in
   pieces, like the Baby Mo app: each Arabic phrase by the Arabic voice, the rest by the line's own language.
   Sentences first, then a phrase that opens a sentence before a comma (a phrase in the middle stays in its sentence). isAr(piece) says whether a piece is an Arabic phrase.
   Returns the pieces, or null when the line has no Arabic phrase. Same code in mo-voice.js (pieces). */
function pieces(text, isAr) {
  const sents = (String(text).match(/[^.!?…؟]+[.!?…؟]*/g) || []).filter(p => norm(p, 'id'));
  const out = []; let any = false;
  for (const s of sents) {
    const segs = s.match(/[^,،]+[,،]?/g) || [s];
    const flags = segs.map((x, i) => i === 0 && !!norm(x, 'id') && isAr(x));   // only a phrase that opens the sentence
    if (!flags.some(Boolean)) { out.push(s.trim()); continue; }
    any = true; let buf = '';
    segs.forEach((x, i) => { if (flags[i]) { if (norm(buf, 'id')) out.push(buf.trim()); buf = ''; out.push(x.trim()); } else buf += x; });
    if (norm(buf, 'id')) out.push(buf.trim());
  }
  return any ? out : null;
}
module.exports = { norm, trKey, speakable, AR, pieces };
