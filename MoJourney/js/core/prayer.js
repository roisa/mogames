/* Journey to Jannah – prayer pause.
   Same calculation as Nur Connect, Mo Color & Draw, Mo Factory and the other Mo games:
   Kemenag RI method, Fajr 20°, Isha 18°, Asr Shafi'i, +2 min ihtiyat. Worked out on the device;
   nothing is sent anywhere. The city and the "I have prayed" record are shared with the other
   Mo games (localStorage keys nur:settings and nur:prayed), so a child who has prayed is not
   asked again in the next game. */
(function () {
  const MJ = window.MJ, $ = MJ.$;
  const t = (k, v) => MJ.i18n.t(k, v);

  const CITIES = [
    ['malang', 'Malang', -7.9797, 112.6304, 'Asia/Jakarta'], ['jakarta', 'Jakarta', -6.2088, 106.8456, 'Asia/Jakarta'], ['bandung', 'Bandung', -6.9175, 107.6191, 'Asia/Jakarta'],
    ['semarang', 'Semarang', -6.9667, 110.4167, 'Asia/Jakarta'], ['yogyakarta', 'Yogyakarta', -7.7956, 110.3695, 'Asia/Jakarta'], ['surabaya', 'Surabaya', -7.2575, 112.7521, 'Asia/Jakarta'],
    ['medan', 'Medan', 3.5952, 98.6722, 'Asia/Jakarta'], ['bandaaceh', 'Banda Aceh', 5.5483, 95.3238, 'Asia/Jakarta'], ['palembang', 'Palembang', -2.9761, 104.7754, 'Asia/Jakarta'],
    ['pekanbaru', 'Pekanbaru', 0.5071, 101.4478, 'Asia/Jakarta'], ['pontianak', 'Pontianak', -0.0263, 109.3425, 'Asia/Jakarta'], ['banjarmasin', 'Banjarmasin', -3.3194, 114.5908, 'Asia/Makassar'],
    ['balikpapan', 'Balikpapan', -1.2379, 116.8529, 'Asia/Makassar'], ['makassar', 'Makassar', -5.1477, 119.4327, 'Asia/Makassar'], ['denpasar', 'Denpasar', -8.6705, 115.2126, 'Asia/Makassar'],
    ['mataram', 'Mataram', -8.5833, 116.1167, 'Asia/Makassar'], ['manado', 'Manado', 1.4748, 124.8421, 'Asia/Makassar'], ['ambon', 'Ambon', -3.6954, 128.1814, 'Asia/Jayapura'],
    ['jayapura', 'Jayapura', -2.5337, 140.7181, 'Asia/Jayapura'], ['kl', 'Kuala Lumpur', 3.139, 101.6869, 'Asia/Kuala_Lumpur'], ['singapore', 'Singapore', 1.3521, 103.8198, 'Asia/Singapore'],
    ['bsb', 'Bandar Seri Begawan', 4.9031, 114.9398, 'Asia/Brunei'], ['makkah', 'Makkah', 21.3891, 39.8579, 'Asia/Riyadh'], ['madinah', 'Madinah', 24.5247, 39.5692, 'Asia/Riyadh'],
    ['dubai', 'Dubai', 25.2048, 55.2708, 'Asia/Dubai'], ['istanbul', 'Istanbul', 41.0082, 28.9784, 'Europe/Istanbul'], ['custom', '', 0, 0, '']];

  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const nurGet = (k, d) => lsGet('nur:' + k, d), nurSet = (k, v) => lsSet('nur:' + k, v);

  const PS = (() => {
    const n = nurGet('settings', {}) || {};
    const o = Object.assign({ city: n.city, lat: n.lat, lng: n.lng, wait: n.wait || 10 }, lsGet('mojj.prayer', {}) || {});
    if (n.city) Object.assign(o, { city: n.city, lat: n.lat, lng: n.lng });
    if (!o.city) { let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} const c = CITIES.find((x) => x[4] === tz); o.city = c ? c[0] : 'malang'; }
    return o;
  })();
  let pCache = {};
  function savePS() {
    lsSet('mojj.prayer', PS);
    const n = nurGet('settings', null); if (n) { n.city = PS.city; n.lat = PS.lat; n.lng = PS.lng; nurSet('settings', n); }
    pCache = {};
  }

  const R2D = 180 / Math.PI, D2R = Math.PI / 180, sn = (d) => Math.sin(d * D2R), cs = (d) => Math.cos(d * D2R), tn = (d) => Math.tan(d * D2R), fix = (a, b) => a - b * Math.floor(a / b);
  function julian(y, m, d) { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
  function sunPos(jd) {
    const D = jd - 2451545, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360), L = fix(q + 1.915 * sn(g) + 0.02 * sn(2 * g), 360), e = 23.439 - 0.00000036 * D;
    const RA = Math.atan2(cs(e) * sn(L), cs(L)) * R2D / 15; return { decl: Math.asin(sn(e) * sn(L)) * R2D, eqt: q / 15 - fix(RA, 24) };
  }
  function prayerTimes(y, m, d, lat, lng) {
    const jd = julian(y, m, d) - lng / (15 * 24), mid = (p) => fix(12 - sunPos(jd + p).eqt, 24);
    const ang = (a, p, ccw) => { const dc = sunPos(jd + p).decl, n = mid(p), T = Math.acos((-sn(a) - sn(dc) * sn(lat)) / (cs(dc) * cs(lat))) * R2D / 15; return n + (ccw ? -T : T); };
    const asr = (p) => { const dc = sunPos(jd + p).decl, a = -Math.atan(1 / (1 + tn(Math.abs(lat - dc)))) * R2D; return ang(a, p); };
    let h = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
    for (let i = 0; i < 2; i++) { const p = (k) => h[k] / 24; h = { fajr: ang(20, p('fajr'), 1), sunrise: ang(0.833, p('sunrise'), 1), dhuhr: mid(p('dhuhr')), asr: asr(p('asr')), maghrib: ang(0.833, p('maghrib')), isha: ang(18, p('isha')) }; }
    const base = Date.UTC(y, m - 1, d), out = {};
    for (const k in h) { const adj = k === 'sunrise' ? -2 / 60 : 2 / 60; out[k] = isFinite(h[k]) ? base + (h[k] - lng / 15 + adj) * 3600e3 : null; }
    return out;
  }
  function cityInfo() {
    const c = CITIES.find((x) => x[0] === PS.city) || CITIES[0];
    if (c[0] === 'custom') { let tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) {} return { name: t('customCity'), lat: +PS.lat || 0, lng: +PS.lng || 0, tz }; }
    return { name: c[1], lat: c[2], lng: c[3], tz: c[4] };
  }
  function localYMD(tz, off) {
    const s = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now()));
    const [y, m, d] = s.split('-').map(Number); const dt = new Date(Date.UTC(y, m - 1, d + (off || 0))); return [dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()];
  }
  const fmtT = (ms, tz) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(new Date(ms));
  function sched(off) { const c = cityInfo(), ymd = localYMD(c.tz, off), k = PS.city + PS.lat + PS.lng + ymd.join('-'); if (!pCache[k]) pCache[k] = { key: ymd.join('-'), t: prayerTimes(ymd[0], ymd[1], ymd[2], c.lat, c.lng) }; return pCache[k]; }
  const FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  function activePrayer(now) {
    const td = sched(0), T0 = td.t;
    if (T0.fajr && now < T0.fajr) { const yd = sched(-1); return yd.t.isha ? { p: 'isha', start: yd.t.isha, key: yd.key + ':isha' } : null; }
    if (T0.sunrise && now < T0.sunrise) return { p: 'fajr', start: T0.fajr, key: td.key + ':fajr' };
    let a = null; for (const p of ['dhuhr', 'asr', 'maghrib', 'isha']) if (T0[p] && now >= T0[p]) a = { p, start: T0[p], key: td.key + ':' + p }; return a;
  }
  function nextPrayer(now) { const td = sched(0).t; for (const p of FIVE) if (td[p] && td[p] > now) return { p, at: td[p] }; return { p: 'fajr', at: sched(1).t.fajr }; }
  const prayedNow = () => nurGet('prayed', {}) || {};
  function markPrayed(key) { const pr = prayedNow(); pr[key] = 1; const keep = {}, today = sched(0).key, yest = sched(-1).key; for (const k in pr) if (k.startsWith(today) || k.startsWith(yest)) keep[k] = 1; nurSet('prayed', keep); }
  const dur = (ms) => { const m = Math.max(0, Math.ceil(ms / 60000)), h = Math.floor(m / 60); return h ? `${h}h ${m % 60}m` : `${m}m`; };
  const pn = (p) => t('P.' + p);

  let lock = null, lastCheck = 0; window.praying = false;
  function tick(now) {
    if (now - lastCheck > 5000 || lock) {
      if (!lock || !lock.demo) {
        lastCheck = now; const a = activePrayer(now);
        if (a && !prayedNow()[a.key]) { if (!lock || lock.key !== a.key) { lock = Object.assign({}, a, { demo: false }); openLock(); } }
        else if (lock) closeLock(false);
      }
    }
    if (lock) renderLock(now);
    if (MJ.scene === 'home') renderChip(now);
  }
  function openLock() {
    window.praying = true; MJ.Audio.musicOff(); MJ.Audio.hush(); MJ.emit('prayer:start');
    $('#lock').classList.add('on');
    /* no bell or voice if the pause opens before the player has touched the page (e.g. opened during prayer time) */
    const loud = (!navigator.userActivation||navigator.userActivation.hasBeenActive); if (loud) MJ.Audio.sfx.bell();
    const name = pn(lock.p);
    setTimeout(() => { if (lock && loud) MJ.Audio.say(t('sayPray', { p: name }), true); }, 900);
    renderLock(Date.now());
  }
  function renderLock(now) {
    const p = pn(lock.p);
    $('#lockRib').textContent = t('pray'); $('#lockTitle').textContent = t('lockT', { p }); $('#lockBody').textContent = t('lockB', { p });
    const ready = lock.demo ? lock.readyAt : lock.start + (+PS.wait || 10) * 60000, rem = ready - now, b = $('#bPrayed');
    b.textContent = '✓ ' + t('prayed', { p });
    if (rem > 0) { b.disabled = true; const s = Math.ceil(rem / 1000); $('#lockCount').textContent = t('lockWait', { m: Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }); }
    else { b.disabled = false; $('#lockCount').textContent = t('lockReady'); }
  }
  function closeLock(thanks) {
    $('#lock').classList.remove('on'); lock = null; window.praying = false;
    if (thanks) { MJ.Audio.say(t('taq')); MJ.UI.toast(t('taq')); MJ.UI.confetti(); MJ.Audio.sfx.win(); }
    setTimeout(() => MJ.Audio.musicOn(), 1500); MJ.emit('prayer:end'); renderChip(Date.now());
  }
  function renderChip(now) {
    try {
      const a = activePrayer(now), nx = nextPrayer(now), c = cityInfo(), el = $('#pchip'); if (!el) return;
      el.innerHTML = (a && prayedNow()[a.key] ? '✓ ' + pn(a.p) + ' · ' : '') + `<img src="art/masjid-icon.webp" alt=""> ${t('nextP')}: <b>${pn(nx.p)}</b> ${nx.at ? fmtT(nx.at, c.tz) : '—'} · ${nx.at ? dur(nx.at - now) : ''} · ${c.name}`;
    } catch (e) {}
  }
  function renderSettings() {
    $('#citySel').innerHTML = CITIES.map((c) => `<option value="${c[0]}"${c[0] === PS.city ? ' selected' : ''}>${c[0] === 'custom' ? t('customCity') : c[1]}</option>`).join('');
    $('#llRow').classList.toggle('on', PS.city === 'custom'); $('#latIn').value = PS.lat || ''; $('#lngIn').value = PS.lng || '';
    $('#segWait').innerHTML = [5, 10, 15, 20].map((m) => `<button data-v="${m}" class="${+PS.wait === m ? 'on' : ''}">${m} min</button>`).join('');
    const now = Date.now(), T0 = sched(0).t, c = cityInfo(), a = activePrayer(now);
    $('#ptimes').innerHTML = FIVE.map((p) => `<div class="${a && a.p === p && a.key.startsWith(sched(0).key) ? 'now' : ''}"><b>${T0[p] ? fmtT(T0[p], c.tz) : '—'}</b>${pn(p)}</div>`).join('');
  }
  function init() {
    $('#bPrayed').onclick = () => { if (!lock || $('#bPrayed').disabled) return; if (!lock.demo) markPrayed(lock.key); closeLock(true); lastCheck = 0; };
    $('#citySel').onchange = (e) => { PS.city = e.target.value; savePS(); renderSettings(); };
    ['latIn', 'lngIn'].forEach((id) => $('#' + id).addEventListener('change', () => { PS.lat = $('#latIn').value.trim(); PS.lng = $('#lngIn').value.trim(); savePS(); renderSettings(); }));
    $('#segWait').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; PS.wait = +b.dataset.v; savePS(); renderSettings(); });
    $('#bPreview').onclick = () => { MJ.UI.ov('parents', false); lock = { p: 'asr', demo: true, readyAt: Date.now() + 10000, key: 'demo' }; openLock(); };
    setInterval(() => tick(Date.now()), 1000); setTimeout(() => tick(Date.now()), 300);
  }
  MJ.Prayer = { init, renderSettings, renderChip, recheck() { lastCheck = 0; }, prayerTimes, _state: () => lock };
})();
