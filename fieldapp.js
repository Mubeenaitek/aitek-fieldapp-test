// ======================================================
// AITEK FIELD APP v2 - Job Card (Phase 1)
// ======================================================
// Login (name + 4-digit PIN), the "Today" job card, voice/photo capture,
// the offline queue and the admin's Projects & Jobs panel. Uses helpers
// from script.js (callAPI, compressImageForScan, loadDropdowns, escHtml,
// bahrainToday, getAppEnv, API_URLS).
'use strict';

let faSession = null;   // { token, name, role, lang }
let faUsers = [];
let faTodayData = null;
let faLangPreview = null;
let faAdminDate = null;

// Storage is kept apart per backend, so TEST data never mixes with LIVE.
function faStoreKey(k) { return k + '_' + getAppEnv() + (LOCAL_API_OVERRIDE ? '_local' : ''); }
function faGetToken() { return faSession ? faSession.token : ''; }
function faLang() { return (faSession && faSession.lang) || faLangPreview || 'en'; }
function faIsAdmin() { return !!faSession && (faSession.role === 'admin' || faSession.role === 'admin+tech'); }
// Works on site (has a Job Card): technicians, and an admin who is also crew (Mubeen).
function faIsTech() { return !!faSession && (faSession.role === 'tech' || faSession.role === 'admin+tech' || faSession.role === 'engineer'); }
// Engineer (Mubeen's own login): technician screens + Tasks + crew readiness. No admin tabs.
function faIsEngineer() { return !!faSession && faSession.role === 'engineer'; }
// Today shows everyone's day (admin overview) instead of my own Job Card.
// Admin + crew starts on his own Job Card and can switch with one tap.
let faAdminView = false;
function faEveryone() { return faIsAdmin() && (!faIsTech() || faAdminView); }

function faT(key, vars) {
  const table = FA_I18N[faLang()] || FA_I18N.en;
  let s = table[key] !== undefined ? table[key] : FA_I18N.en[key];
  if (s === undefined) s = key;
  if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
}
const faE = (v) => escHtml(v);
// Project names are stored as "ID – name"; the card already shows the ID.
function faShortName(pid, name) {
  name = String(name || '');
  pid = String(pid || '');
  if (name.indexOf(pid) === 0) return name.slice(pid.length).replace(/^\s*[–-]\s*/, '');
  // Old Manager.io names start with the customer code ("SEC1 IH6/7…",
  // "AMBF- RANA VILLA…"); the ID above already shows it.
  const code = pid.slice(0, 4);
  const rest = code && name.toUpperCase().indexOf(code) === 0 ? name.slice(4).replace(/^\s*[–—-]?\s*/, '') : '';
  return rest || name;
}

function faUid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 14);
}

// ------------------------------------------------------
// Toasts, modals, confirm
// ------------------------------------------------------
function faToast(text, kind) {
  let box = document.getElementById('faToasts');
  if (!box) { box = document.createElement('div'); box.id = 'faToasts'; document.body.appendChild(box); }
  const el = document.createElement('div');
  el.className = 'fa-toast ' + (kind || '');
  el.textContent = text;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function faOpenModal(html, cls) {
  const wrap = document.createElement('div');
  wrap.className = 'fa-modal-wrap';
  wrap.innerHTML = '<div class="fa-modal ' + (cls || '') + '">' + html + '</div>';
  // Bottom sheets close when tapping outside them.
  if (/\bfa-sheet\b/.test(cls || '')) wrap.addEventListener('click', e => { if (e.target === wrap) faCloseModal(wrap); });
  document.body.appendChild(wrap);
  return wrap;
}
function faCloseModal(wrap) { if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap); }

function faConfirm(icon, text) {
  return new Promise(resolve => {
    const m = faOpenModal(
      '<div class="fa-modal-icon">' + icon + '</div><div class="fa-modal-text">' + faE(text) + '</div>' +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>' + faE(faT('yes')) + '</span></button>' +
      '<button class="fa-big fa-no">✖️<span>' + faE(faT('no')) + '</span></button></div>');
    m.querySelector('.fa-yes').onclick = () => { faCloseModal(m); resolve(true); };
    m.querySelector('.fa-no').onclick = () => { faCloseModal(m); resolve(false); };
  });
}

// "Press ▶️ Start first", with a big one-tap Start. true = Start tapped.
function faStartFirst() {
  return new Promise(resolve => {
    const m = faOpenModal(
      '<div class="fa-modal-icon">▶️</div><div class="fa-modal-text fa-start-first">' + faE(faT('start_first')) + '</div>' +
      '<button class="fa-big fa-wide fa-start fa-sf-go">▶️<span>' + faE(faT('start')) + '</span></button>' +
      '<button class="fa-big fa-wide fa-sf-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button>');
    m.querySelector('.fa-sf-go').onclick = () => { faCloseModal(m); resolve(true); };
    m.querySelector('.fa-sf-cancel').onclick = () => { faCloseModal(m); resolve(false); };
  });
}

// ------------------------------------------------------
// Offline queue (IndexedDB). Every button press is stored on the phone
// FIRST, then sent; it is only removed from "waiting" once the server
// has confirmed it.
// ------------------------------------------------------
const FAQ = {
  db: null,
  mem: new Map(), // fallback if IndexedDB is unavailable (private mode)
  open() {
    return new Promise(resolve => {
      if (!window.indexedDB) return resolve(null);
      let req;
      try { req = indexedDB.open('aitek-field-app', 1); } catch (e) { return resolve(null); }
      req.onupgradeneeded = () => req.result.createObjectStore('queue', { keyPath: 'clientId' });
      req.onsuccess = () => { FAQ.db = req.result; resolve(FAQ.db); };
      req.onerror = () => resolve(null);
    });
  },
  _store(mode) { return FAQ.db.transaction('queue', mode).objectStore('queue'); },
  put(rec) {
    if (!FAQ.db) { FAQ.mem.set(rec.clientId, rec); return Promise.resolve(); }
    return new Promise((res, rej) => { const r = FAQ._store('readwrite').put(rec); r.onsuccess = () => res(); r.onerror = () => rej(r.error); });
  },
  all() {
    if (!FAQ.db) return Promise.resolve(Array.from(FAQ.mem.values()));
    return new Promise((res, rej) => { const r = FAQ._store('readonly').getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => rej(r.error); });
  },
  del(id) {
    if (!FAQ.db) { FAQ.mem.delete(id); return Promise.resolve(); }
    return new Promise((res, rej) => { const r = FAQ._store('readwrite').delete(id); r.onsuccess = () => res(); r.onerror = () => rej(r.error); });
  }
};
let faQueueCache = [];

async function faMyQueue() {
  faQueueCache = (await FAQ.all()).filter(r => r.env === getAppEnv() && faSession && r.user === faSession.name);
  return faQueueCache;
}

// A random ID for this phone (kept on the phone). Only goes to the
// admin-only AuditLog, never shown anywhere.
function faDeviceId() {
  let id = localStorage.getItem('fa_device_id');
  if (!id) { id = 'dev-' + faUid(); localStorage.setItem('fa_device_id', id); }
  return id;
}

// action: 'fa_event' (Job Card buttons) or another queued save, e.g.
// 'fa_petty_save'. Everything goes through the same offline queue.
async function faEnqueue(payload, action) {
  payload = Object.assign({ deviceId: faDeviceId(), device: String(navigator.userAgent || '').slice(0, 300) }, payload);
  const clientId = faUid();
  const rec = {
    clientId,
    action: action || 'fa_event',
    payload: Object.assign({}, payload, { clientId, clientTime: new Date().toISOString() }),
    status: 'pending',
    tries: 0,
    createdAt: Date.now(),
    env: getAppEnv(),
    user: faSession.name,
    date: bahrainToday(),
    type: payload.type,
    jobId: payload.jobId || '',
    projectId: payload.projectId || '',
    taskNo: payload.taskNo === undefined ? '' : payload.taskNo,
    kinds: (payload.files || []).map(f => f.kind)
  };
  await FAQ.put(rec);
  await faMyQueue();
  faRenderQueueChip();
  faRenderToday();
  faToast(navigator.onLine ? '⏳ ' + faT('sending') : '📴 ' + faT('offline'), navigator.onLine ? '' : 'warn');
  if (typeof faSubmitWatch === 'function') faSubmitWatch(rec);   // submit.js: show the F2 sheet when the answer comes
  faProcessQueue();
  if (!navigator.onLine && typeof faSubmitOutcome === 'function') faSubmitOutcome(rec, 'wait');
  return rec;
}

let faQueueBusy = false;
async function faProcessQueue() {
  if (faQueueBusy || !faSession) return;
  faQueueBusy = true;
  let changed = false, savedNow = 0;
  try {
    const recs = (await faMyQueue()).filter(r => r.status === 'pending').sort((a, b) => a.createdAt - b.createdAt);
    for (const r of recs) {
      if (!navigator.onLine) break;
      let res;
      try {
        res = await callAPI(r.action, { body: r.payload });
      } catch (err) {
        // Network/Google hiccup: keep it waiting and try again later.
        r.tries = (r.tries || 0) + 1;
        r.lastError = String(err && err.message || err);
        await FAQ.put(r);
        changed = true;
        if (typeof faSubmitOutcome === 'function') faSubmitOutcome(r, 'wait');
        break;
      }
      if (res && res.success) {
        r.status = 'saved';
        r.savedAt = Date.now();
        r.fileUrls = res.fileUrls || [];
        r.warnings = res.warnings || [];
        if (res.docNo) r.docNo = res.docNo; // goods: GRN-YYNNNN etc.
        delete r.payload.files; // the server has them now; free phone storage
        await FAQ.put(r);
        changed = true;
        savedNow++;
        if (typeof faSubmitOutcome === 'function') faSubmitOutcome(r, 'ok');
        if (typeof ptOnSaved === 'function') ptOnSaved(r, res);   // points.js: Job finished celebration
      } else if (res && res.code === 'AUTH') {
        if (typeof faSubmitOutcome === 'function') faSubmitOutcome(r, 'auth');
        break; // login expired - keep waiting until they log in again
      } else {
        r.status = 'failed';
        r.error = (res && res.error) || faErrMsg(res);
        r.code = (res && res.code) || 'ERROR';
        await FAQ.put(r);
        changed = true;
        if (typeof faSubmitOutcome === 'function') faSubmitOutcome(r, 'bad');
      }
    }
    // Saved items are only kept for 2 days (for the ✅ marks on the card).
    const old = Date.now() - 2 * 24 * 3600 * 1000;
    for (const r of faQueueCache) if (r.status === 'saved' && r.savedAt < old) { await FAQ.del(r.clientId); changed = true; }
  } finally {
    faQueueBusy = false;
  }
  if (changed) {
    await faMyQueue();
    faRenderQueueChip();
    faRenderToday();
  }
  if (savedNow) faToast('✅ ' + faT('saved'), 'ok');
  if (changed && typeof pettyOnQueueChange === 'function') pettyOnQueueChange();
  if (changed && typeof goodsOnQueueChange === 'function') goodsOnQueueChange();
  if (changed && typeof wkOnQueueChange === 'function' && faQueueCache.some(r => /^fa_worker/.test(r.action))) wkOnQueueChange();
}

function faRenderQueueChip() {
  const chip = document.getElementById('faQueueChip');
  if (!chip) return;
  const pending = faQueueCache.filter(r => r.status === 'pending').length;
  const failed = faQueueCache.filter(r => r.status === 'failed').length;
  chip.className = 'fa-chip ' + (failed ? 'fa-chip-bad' : pending ? 'fa-chip-wait' : 'fa-chip-ok');
  chip.textContent = failed ? '❌ ' + faT('n_failed', { n: failed }) :
    pending ? '⏳ ' + faT('n_waiting', { n: pending }) : '✅ ' + faT('all_saved');
  if (typeof faBadgeSet === 'function') faBadgeSet('user', failed ? '!' : pending);
}

async function faShowQueue() {
  await faMyQueue();
  const open = faQueueCache.filter(r => r.status !== 'saved').sort((a, b) => a.createdAt - b.createdAt);
  const rows = open.map(r => {
    const t = new Date(r.createdAt);
    const hhmm = ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2);
    return '<div class="fa-q-row" data-id="' + faE(r.clientId) + '">' +
      '<span class="fa-q-icon">' + (r.status === 'failed' ? '❌' : '⏳') + '</span>' +
      '<span class="fa-q-text">' + faTypeIcon(r.type, r.kinds) + ' ' + faE(r.projectId || '') + ' · ' + hhmm +
      (r.error ? '<br><small>' + faE(r.code ? faErrMsg({ code: r.code }) : r.error) + '</small>' : '') + '</span>' +
      (r.status === 'failed' ? '<button class="fa-q-retry">🔁</button>' : '') +
      '<button class="fa-q-del">🗑️</button></div>';
  }).join('') || '<p class="fa-muted">' + faE(faT('nothing_waiting')) + '</p>';
  const m = faOpenModal('<h3>' + faE(faT('queue_title')) + '</h3>' + rows +
    '<div class="fa-modal-btns"><button class="fa-big fa-q-send">📤<span>' + faE(faT('retry')) + '</span></button>' +
    '<button class="fa-big fa-q-close">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
  m.querySelector('.fa-q-close').onclick = () => faCloseModal(m);
  m.querySelector('.fa-q-send').onclick = () => { faCloseModal(m); faProcessQueue(); };
  m.querySelectorAll('.fa-q-retry').forEach(b => b.onclick = async () => {
    const r = faQueueCache.find(x => x.clientId === b.closest('.fa-q-row').dataset.id);
    if (r) { r.status = 'pending'; r.error = ''; await FAQ.put(r); }
    faCloseModal(m); faProcessQueue();
  });
  m.querySelectorAll('.fa-q-del').forEach(b => b.onclick = async () => {
    if (!(await faConfirm('🗑️', faT('delete_q')))) return;
    await FAQ.del(b.closest('.fa-q-row').dataset.id);
    await faMyQueue();
    faCloseModal(m); faRenderQueueChip(); faRenderToday();
  });
}

// ------------------------------------------------------
// GPS (optional, never blocks for more than ~4 s)
// ------------------------------------------------------
function faGps(ms) {
  ms = ms || 4000;
  return new Promise(resolve => {
    if (!navigator.geolocation) return resolve({});
    let done = false;
    const timer = setTimeout(() => { done = true; resolve({}); }, ms);
    navigator.geolocation.getCurrentPosition(p => {
      if (done) return;
      done = true; clearTimeout(timer);
      resolve({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), accuracy: Math.round(p.coords.accuracy) });
    }, () => { if (!done) { done = true; clearTimeout(timer); resolve({}); } },
    { enableHighAccuracy: true, timeout: ms, maximumAge: 60000 });
  });
}

// ------------------------------------------------------
// Voice (MediaRecorder, max 2 minutes) and photo (~1600px JPEG)
// ------------------------------------------------------
const FA_MAX_VOICE_SEC = 120;

function faBlobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => { const s = String(r.result || ''); resolve(s.slice(s.indexOf(',') + 1)); };
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

// Resolves { base64, mime } or null (cancel / skip).
function faRecordVoice(titleKey, allowSkip) {
  return new Promise(resolve => {
    const m = faOpenModal(
      '<h3>🎤 ' + faE(faT(titleKey || 'voice_title')) + '</h3>' +
      '<button class="fa-rec-btn" aria-label="record">🎤</button>' +
      '<div class="fa-rec-label">' + faE(faT('record')) + '</div>' +
      '<div class="fa-rec-timer">0:00 / 2:00</div>' +
      '<audio class="fa-rec-audio" controls style="display:none"></audio>' +
      '<div class="fa-modal-btns">' +
      '<button class="fa-big fa-rec-send" disabled>✅<span>' + faE(faT('send')) + '</span></button>' +
      '<button class="fa-big fa-rec-redo" style="display:none">🔁<span>' + faE(faT('redo')) + '</span></button>' +
      (allowSkip ? '<button class="fa-big fa-rec-skip">⏭️<span>' + faE(faT('skip')) + '</span></button>' : '') +
      '<button class="fa-big fa-rec-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button></div>' +
      '<div class="fa-rec-msg"></div>', 'fa-modal-rec');
    const btn = m.querySelector('.fa-rec-btn');
    const label = m.querySelector('.fa-rec-label');
    const timerEl = m.querySelector('.fa-rec-timer');
    const audio = m.querySelector('.fa-rec-audio');
    const sendBtn = m.querySelector('.fa-rec-send');
    const redoBtn = m.querySelector('.fa-rec-redo');
    let recorder = null, stream = null, chunks = [], blob = null, timer = null, secs = 0, mime = '';

    const stopStream = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
    const finish = (val) => { clearInterval(timer); if (recorder && recorder.state === 'recording') recorder.stop(); stopStream(); faCloseModal(m); resolve(val); };
    const fmt = s => Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        m.querySelector('.fa-rec-msg').textContent = '⚠️ ' + faT('mic_denied');
        return;
      }
      mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
        .find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
      recorder = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
      chunks = []; blob = null; secs = 0;
      recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        stopStream();
        blob = new Blob(chunks, { type: (recorder.mimeType || mime || 'audio/webm') });
        audio.src = URL.createObjectURL(blob);
        audio.style.display = 'block';
        sendBtn.disabled = blob.size === 0;
        redoBtn.style.display = '';
        btn.classList.remove('on');
        btn.style.display = 'none';
        label.textContent = '';
      };
      recorder.start(1000);
      btn.classList.add('on');
      label.textContent = faT('recording');
      timer = setInterval(() => {
        secs++;
        timerEl.textContent = fmt(secs) + ' / 2:00';
        if (secs >= FA_MAX_VOICE_SEC) { clearInterval(timer); recorder.stop(); }
      }, 1000);
    }
    btn.onclick = () => {
      if (recorder && recorder.state === 'recording') { clearInterval(timer); recorder.stop(); }
      else start();
    };
    redoBtn.onclick = () => {
      audio.style.display = 'none'; redoBtn.style.display = 'none'; btn.style.display = '';
      sendBtn.disabled = true; timerEl.textContent = '0:00 / 2:00'; label.textContent = faT('record');
      start();
    };
    sendBtn.onclick = async () => {
      if (!blob) return;
      const base64 = await faBlobToBase64(blob);
      finish({ base64, mime: (blob.type || 'audio/webm').split(';')[0], kind: 'voice' });
    };
    m.querySelector('.fa-rec-cancel').onclick = () => finish(null);
    const skip = m.querySelector('.fa-rec-skip');
    if (skip) skip.onclick = () => finish(null);
  });
}

// Opens the camera (or gallery). Resolves { base64, mime, kind } or null.
function faPickPhoto() {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    let settled = false;
    input.onchange = async () => {
      settled = true;
      const f = input.files && input.files[0];
      if (!f) return resolve(null);
      const base64 = await compressImageForScan(f, 1600, 0.8);
      resolve({ base64, mime: 'image/jpeg', kind: 'photo' });
    };
    input.addEventListener('cancel', () => { if (!settled) { settled = true; resolve(null); } });
    input.click();
  });
}

// ------------------------------------------------------
// Login
// ------------------------------------------------------
function faSaveSession() {
  if (faSession) localStorage.setItem(faStoreKey('fa_session'), JSON.stringify(faSession));
  else localStorage.removeItem(faStoreKey('fa_session'));
}

async function faBoot() {
  faApplyEnvBadge();
  await FAQ.open();
  try { faSession = JSON.parse(localStorage.getItem(faStoreKey('fa_session')) || 'null'); } catch (e) { faSession = null; }
  window.addEventListener('online', () => faProcessQueue());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    faProcessQueue();
    // App left open past midnight: load the new day's cards.
    if (faSession && !faEveryone() && faTodayData && faTodayData.date !== bahrainToday()) { faTodayData = null; faRefreshToday(); }
  });
  setInterval(faProcessQueue, 20000);
  if (faSession && faSession.token) faStartApp();
  else faShowLogin();
}

function faApplyEnvBadge() {
  const env = LOCAL_API_OVERRIDE ? 'LOCAL TEST' : getAppEnv();
  const badge = document.getElementById('faEnvBadge');
  document.body.classList.toggle('fa-env-test', env !== 'LIVE');
  if (badge) { badge.textContent = env === 'LIVE' ? '' : 'TEST'; badge.style.display = env === 'LIVE' ? 'none' : ''; }
}

async function faShowLogin(message) {
  document.body.classList.add('fa-logged-out');
  const box = document.getElementById('faLogin');
  box.style.display = '';
  try {
    const r = await callAPI('fa_users');
    if (r && r.success) {
      faUsers = r.users;
      localStorage.setItem(faStoreKey('fa_users'), JSON.stringify(faUsers));
    }
  } catch (e) { /* offline: use the cached list below */ }
  if (!faUsers.length) { try { faUsers = JSON.parse(localStorage.getItem(faStoreKey('fa_users')) || '[]'); } catch (e) { faUsers = []; } }

  const remembered = localStorage.getItem(faStoreKey('fa_name'));
  const known = faUsers.find(u => u.name === remembered);
  if (known) faShowPin(known, message);
  else faShowNames(message);
}

// The same flat person for every user. Only the company login (role exactly 'admin', the "Admin" login,
// never a person) also carries the small office badge. Not keyed to the name, language or to technician /
// engineer / admin+tech.
function faNameAvatar(u) {
  const co = u && u.role === 'admin';
  const label = co ? [FA_I18N.en, FA_I18N.ml, FA_I18N.bn].map(t => t.company_login).join(' · ') : '';
  return '<span class="ic fa-name-av' + (co ? ' fa-name-co' : '') + '"' + (co ? ' role="img" aria-label="' + faE(label) + '"' : ' aria-hidden="true"') + '>' +
    '<svg viewBox="0 0 48 48"><use href="#ic-' + (co ? 'personAdmin' : 'person') + '"/></svg></span>';
}

function faShowNames(message) {
  faLangPreview = null;
  const box = document.getElementById('faLogin');
  box.innerHTML = '<div class="ip-login-brand"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#ic-logo"/></svg><b>AITEK <span>InstallPro</span></b></div>' +
    '<h2>👋 ' + faE(FA_I18N.en.who) + ' · ' + faE(FA_I18N.ml.who) + ' · ' + faE(FA_I18N.bn.who) + '</h2>' +
    (message ? '<div class="fa-login-msg">' + faE(message) + '</div>' : '') +
    (faUsers.length ? '' : '<div class="fa-login-msg">📶 ' + faE(FA_I18N.en.need_internet_login) + '</div>') +
    '<div class="fa-names">' + faUsers.map((u, i) =>
      '<button class="fa-name-btn" data-i="' + i + '">' + faNameAvatar(u) +
      '<span>' + faE(u.name) + '</span></button>').join('') + '</div>';
  box.querySelectorAll('.fa-name-btn').forEach(b => b.onclick = () => faShowPin(faUsers[+b.dataset.i]));
}

// PIN pad: tap the keys, or type on a desktop keyboard (digits, Backspace,
// Esc = back). After a wrong PIN the small dots show the tries left; at 0
// the server locks that user for 5 minutes and the pad shows a countdown.
let faPinKeyHandler = null;
function faShowPin(user, message) {
  faLangPreview = localStorage.getItem(faStoreKey('fa_lang_' + user.name)) || user.lang;
  const box = document.getElementById('faLogin');
  let pin = '', busy = false, locked = false, lockTimer = null;
  box.innerHTML = '<div class="fa-pin-who">👤 ' + faE(user.name) + '</div>' +
    '<h2>🔒 ' + faE(faT('pin')) + '</h2>' +
    '<div class="fa-pin-dots"><i></i><i></i><i></i><i></i></div>' +
    '<div class="fa-tries" aria-live="polite" hidden></div>' +
    '<div class="fa-login-msg">' + faE(message || '') + '</div>' +
    '<div class="fa-pinpad">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⬅️', '0', '⌫']
      .map(k => '<button class="fa-key" data-k="' + k + '">' + k + '</button>').join('') + '</div>' +
    '<button class="fa-link fa-switch">🔄 ' + faE(faT('switch_user')) + '</button>';
  const dots = box.querySelectorAll('.fa-pin-dots i');
  const msg = box.querySelector('.fa-login-msg');
  const tries = box.querySelector('.fa-tries');
  const keys = box.querySelectorAll('.fa-key');
  const paint = () => dots.forEach((d, i) => d.classList.toggle('on', i < pin.length));
  const showTries = (left) => {
    tries.hidden = false;
    tries.innerHTML = '<span>' + faE(faT('tries_left')) + '</span> ' +
      [0, 1, 2, 3, 4].map(i => '<b class="' + (i < left ? 'on' : '') + '"></b>').join('');
  };
  const lockFor = (sec) => {
    clearInterval(lockTimer);
    const until = Date.now() + sec * 1000;
    locked = true;
    keys.forEach(k => { if (k.dataset.k !== '⬅️') k.disabled = true; });
    showTries(0);
    const tick = () => {
      const left = Math.ceil((until - Date.now()) / 1000);
      if (!document.body.contains(msg)) return clearInterval(lockTimer);
      if (left <= 0) {
        clearInterval(lockTimer);
        locked = false;
        keys.forEach(k => { k.disabled = false; });
        tries.hidden = true;
        msg.textContent = '';
        return;
      }
      msg.textContent = '⏳ ' + faT('locked') + ' ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    };
    tick();
    lockTimer = setInterval(tick, 1000);
  };
  const back = () => { clearInterval(lockTimer); localStorage.removeItem(faStoreKey('fa_name')); faShowNames(); };
  const press = async (k) => {
    if (k === '⬅️') return back();
    if (busy || locked) return;
    if (k === '⌫') { pin = pin.slice(0, -1); return paint(); }
    if (!/^\d$/.test(k) || pin.length >= 4) return;
    pin += k; paint();
    if (pin.length < 4) return;
    busy = true;
    msg.textContent = '⏳';
    let r;
    try {
      r = await callAPI('fa_login', { body: { name: user.name, pin, deviceId: faDeviceId(),
        device: String(navigator.userAgent || '').slice(0, 300), clientTime: new Date().toISOString() } });
    } catch (e) { r = { success: false, code: 'NET' }; }
    busy = false;
    if (r.success) {
      faSession = { token: r.token, name: r.name, role: r.role, lang: r.lang, ownLang: r.ownLang || r.lang, usesCar: !!r.usesCar };
      faSaveSession();
      localStorage.setItem(faStoreKey('fa_lang_' + r.name), r.lang);
      localStorage.setItem(faStoreKey('fa_name'), r.name);
      faStartApp();
      return;
    }
    pin = ''; paint();
    box.querySelector('.fa-pin-dots').classList.add('shake');
    setTimeout(() => { const d = box.querySelector('.fa-pin-dots'); if (d) d.classList.remove('shake'); }, 500);
    if (r.code === 'LOCKED') return lockFor(r.waitSec || 300);
    msg.textContent = '❌ ' + faT({ NO_PIN: 'no_pin', NET: 'need_internet_login' }[r.code] || 'wrong_pin');
    if (typeof r.triesLeft === 'number') showTries(r.triesLeft);
  };
  box.querySelector('.fa-switch').onclick = back;
  keys.forEach(b => b.onclick = () => press(b.dataset.k));
  // Desktop keyboard (and number pad) while this PIN screen is showing.
  if (faPinKeyHandler) document.removeEventListener('keydown', faPinKeyHandler);
  faPinKeyHandler = (e) => {
    if (!document.body.contains(msg) || box.style.display === 'none') {
      document.removeEventListener('keydown', faPinKeyHandler); faPinKeyHandler = null; return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) { e.preventDefault(); press(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); press('⌫'); }
    else if (e.key === 'Escape') { e.preventDefault(); press('⬅️'); }
  };
  document.addEventListener('keydown', faPinKeyHandler);
}

function faOnAuthLost() {
  if (!faSession) return;
  faSession = null;
  faSaveSession();
  faShowLogin('🔒');
}

function faLogout() {
  faAdminView = false;
  if (faSession) localStorage.removeItem(faStoreKey('fa_dash_' + faSession.name));   // office numbers do not stay after sign-out
  faSession = null;
  faSaveSession();
  localStorage.removeItem(faStoreKey('fa_name'));
  location.reload();
}

// ------------------------------------------------------
// App shell
// ------------------------------------------------------
const FA_TECH_TABS = ['today', 'petrol', 'petty', 'goods', 'points']; // the old Serial form is folded inside Goods

// If the server has not answered after about 25 s, say so in plain words with Try again (never a blank screen).
let faSlowTimer = null;
function faSlowClear() { clearTimeout(faSlowTimer); faSlowTimer = null; const b = document.getElementById('faSlowBox'); if (b) b.remove(); }
function faSlowWatch() {
  clearTimeout(faSlowTimer);
  faSlowTimer = setTimeout(() => {
    if (!faSession || document.getElementById('faSlowBox')) return;
    const host = document.getElementById('tab-today') || document.body;
    const b = document.createElement('div');
    b.id = 'faSlowBox'; b.className = 'fa-slow'; b.setAttribute('role', 'status');
    b.innerHTML = '<p>' + faE(faT('slow_server')) + '</p><button type="button" class="fa-big fa-wide">' + faIco('retry') + '<span>' + faE(faT('retry')) + '</span></button>';
    b.querySelector('button').onclick = () => { faSlowClear(); faRefreshToday(); };
    host.insertBefore(b, host.firstChild);
  }, 25000);
}

function faStartApp() {
  document.body.classList.remove('fa-logged-out');
  document.getElementById('faLogin').style.display = 'none';
  const lang = faLang();
  document.documentElement.lang = lang;
  document.body.dataset.lang = lang;
  document.body.classList.toggle('fa-admin', faIsAdmin());
  document.getElementById('faTitle').innerHTML = 'AITEK <span>InstallPro</span>';
  const uc = document.getElementById('faUserChip');
  uc.textContent = (faSession.name || '?').trim().charAt(0).toUpperCase();
  uc.setAttribute('aria-label', faSession.name);
  faRenderLangSwitch();
  faSendLangChoice();

  if (typeof faStartupBegin === 'function') faStartupBegin();   // startup.js: ONE call for the start-up reads (old separate calls are the fallback)
  // Technicians: Job Card + Petrol/Petty/Serial. The old Daily tab and the
  // other office tabs are admin-only.
  document.querySelectorAll('.tab-btn').forEach(b => {
    const tab = b.dataset.tab;
    // Car tab: only technicians marked UsesCar in the Users sheet (admins always)
    // Technicians: Today, Petty, Goods (+ Car only if UsesCar). Engineer: + Tasks and Car. Admin: all.
    const show = faIsAdmin() || (FA_TECH_TABS.indexOf(tab) !== -1 && (tab !== 'petrol' || (faSession && faSession.usesCar))) || (faIsEngineer() && (tab === 'tasks' || tab === 'petrol'));
    b.style.display = show ? '' : 'none';
    if (!faIsAdmin() && FA_I18N[lang]['tab_' + tab]) b.textContent = faT('tab_' + tab);
  });
  faTabBar();
  if (typeof trInit === 'function') trInit();
  if (typeof pushInit === 'function') pushInit();   // push.js: phone alerts card
  if (typeof ptInit === 'function') ptInit();   // points.js: team ring + thank-you on Today   // transport.js: crew card + countdown, driver tab
  // Admin home = Dashboard (Mubeen: his own Job Card is one tap away on Today).
  faSelectTab(faIsAdmin() ? 'dash' : 'today');

  faMyQueue().then(() => { faRenderQueueChip(); faProcessQueue(); });
  if (typeof faLoadStart === 'function') faLoadStart({ admin: faIsAdmin() });   // loading.js: L3 step list
  faRefreshToday();
  faLoadProjectsForForms();
  if (typeof loadDropdowns === 'function') loadDropdowns(); // old tabs' lists
  if (typeof fuelInit === 'function') fuelInit();          // cars, fuel prices, mileage
  if (faIsAdmin()) faRenderAdminPanel();
  // Badges for the tab bar (admin: from the dashboard numbers).
  if (!faIsAdmin()) {
    if (typeof pettyLoad === 'function') pettyLoad();
    const car = document.querySelector('.tab-btn[data-tab="petrol"]');
    if (car && car.style.display !== 'none' && typeof carBadgeLoad === 'function') carBadgeLoad();
  }
}

// ML / BN / EN switch (top of every screen). Remembered on this phone and in
// the Users sheet (UiLang); the person's own language stays the default.
const FA_LANGS = [['ml', 'മ ML', 'മലയാളം'], ['bn', 'বা BN', 'বাংলা'], ['en', 'EN', 'English']];
// Header: one small chip with the language now in use; tapping it shows the three languages
// in their own script (big buttons).
function faRenderLangSwitch() {
  const box = document.getElementById('faLangSwitch');
  if (!box) return;
  const cur = FA_LANGS.find(l => l[0] === faLang()) || FA_LANGS[2];
  box.innerHTML = '<button type="button" class="fa-lang-cur" aria-label="Language: ' + cur[2] + '">' + cur[0].toUpperCase() + '</button>';
  box.querySelector('.fa-lang-cur').onclick = () => {
    const m = faOpenModal('<div class="fa-lang-pick">' + FA_LANGS.map(([k, label, full]) => '<button type="button" class="fa-lang-btn' + (k === faLang() ? ' active' : '') +
      '" data-lang="' + k + '" title="' + full + '" aria-label="' + full + '"><b>' + full + '</b><small>' + k.toUpperCase() + '</small></button>').join('') + '</div>', 'fa-sheet');
    m.querySelectorAll('.fa-lang-btn').forEach(b => b.onclick = () => { faCloseModal(m); faSetLang(b.dataset.lang); });
  };
}

// Header user circle: name, refresh, waiting list, switch user.
function faUserMenu() {
  if (!faSession) return;
  const pending = (faQueueCache || []).filter(r => r.status !== 'saved').length;
  const m = faOpenModal('<div class="ip-menu"><div class="ip-menu-who"><span class="ip-av">' + faE(faSession.name.charAt(0).toUpperCase()) + '</span><b>' + faE(faSession.name) + '</b></div>' +
    '<button type="button" class="ip-mi" data-m="refresh">🔄<span>' + faE(faT('refresh')) + '</span></button>' +
    '<button type="button" class="ip-mi" data-m="queue">📤<span>' + faE(faT(pending ? 'n_waiting' : 'all_saved', { n: pending })) + '</span></button>' +
    '<button type="button" class="ip-mi" data-m="user">👤<span>' + faE(faT('switch_user')) + '</span></button>' +
    '<button type="button" class="ip-mi ip-mi-close" data-m="close">✖️<span>' + faE(faT('cancel')) + '</span></button></div>', 'fa-sheet');
  m.querySelectorAll('.ip-mi').forEach(b => b.onclick = () => {
    faCloseModal(m);
    const k = b.dataset.m;
    if (k === 'refresh') { faRefreshToday(); if (typeof loadDropdowns === 'function') loadDropdowns(); }
    if (k === 'queue') faShowQueue();
    if (k === 'user') faConfirm('👤', faT('switch_user') + '?').then(ok => ok && faLogout());
  });
}

// Bottom tab bar: at most 5 places. Admin: Dashboard, Today, Goods, Admin + More (the rest).
const FA_BAR_ADMIN = ['dash', 'today', 'goods', 'admin'];
function faTabBar() {
  const nav = document.getElementById('tabNav');
  if (!nav) return;
  const vis = [...nav.querySelectorAll('.tab-btn')].filter(b => b.style.display !== 'none');
  const inMore = vis.length > 5 ? vis.filter(b => FA_BAR_ADMIN.indexOf(b.dataset.tab) === -1) : [];
  nav.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('tab-in-more', inMore.indexOf(b) !== -1));
  let more = nav.querySelector('.tab-more');
  if (!inMore.length) { if (more) more.remove(); return; }
  if (!more) {
    more = document.createElement('button');
    more.type = 'button';
    more.className = 'tab-more';
    more.innerHTML = '<span class="ic" aria-hidden="true"><svg viewBox="0 0 48 48"><use href="#ic-other"/></svg></span>' + faE(faT('more'));
    nav.appendChild(more);
  }
  more.onclick = () => {
    const m = faOpenModal('<div class="ip-more">' + [...nav.querySelectorAll('.tab-btn.tab-in-more')].map(b =>
      '<button type="button" class="ip-more-btn" data-go="' + b.dataset.tab + '">' + b.innerHTML + '</button>').join('') + '</div>', 'fa-sheet');
    m.querySelectorAll('.ip-more-btn').forEach(x => x.onclick = () => { faCloseModal(m); faSelectTab(x.dataset.go); });
  };
}

function faSetLang(lang) {
  if (!faSession || lang === faLang()) return;
  faSession.lang = lang;
  faSaveSession();
  localStorage.setItem(faStoreKey('fa_lang_' + faSession.name), lang);
  localStorage.setItem(faStoreKey('fa_lang_unsent'), lang); // sent to the sheet when online
  location.reload();
}

async function faSendLangChoice() {
  const lang = localStorage.getItem(faStoreKey('fa_lang_unsent'));
  if (!lang || !faSession) return;
  try {
    const r = await callAPI('fa_setLang', { body: { lang: lang } });
    if (r && r.success) localStorage.removeItem(faStoreKey('fa_lang_unsent'));
  } catch (e) { /* offline: try again next start */ }
}

function faSelectTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  const more = document.querySelector('.tab-more');
  if (more) more.classList.toggle('active', !!document.querySelector('.tab-btn.tab-in-more[data-tab="' + tab + '"]'));
  window.scrollTo(0, 0);
  document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === 'tab-' + tab));
  if (tab === 'petty' && typeof pettyShow === 'function') pettyShow();
  if (tab === 'petrol' && typeof carShow === 'function') carShow();
  if (tab === 'goods' && typeof goodsShow === 'function') goodsShow();
  if (tab === 'daily' && typeof dailyShow === 'function') dailyShow();
  if (tab === 'tasks' && typeof tasksShow === 'function') tasksShow();
  if (tab === 'export' && typeof exportShow === 'function') exportShow();
  if (tab === 'dash' && typeof dashShow === 'function') dashShow();
  if (tab === 'transport' && typeof transportShow === 'function') transportShow();
  if (tab === 'points' && typeof pointsShow === 'function') pointsShow();   // points.js   // transport.js
}

async function faLoadProjectsForForms() {
  try { await faLoadProjectsForForms_(); } finally { if (typeof faLoadDone === 'function') faLoadDone('scope'); }
}
async function faLoadProjectsForForms_() {
  let r = null;
  try { r = await callAPI('fa_projects'); } catch (e) { /* offline: last copy */ }
  const key = faStoreKey('fa_projects_cache');
  if (r && r.success) localStorage.setItem(key, JSON.stringify(r));
  else { try { r = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { r = null; } }
  if (!r || !r.success) return;
  // Admin: A-Z. Technicians / engineer: the server's order (today's job first).
  window._faProjects = faIsAdmin() ? r.projects.slice().sort((a, b) => a.projectId.localeCompare(b.projectId)) : r.projects.slice();
  window._faCustomers = r.customers || [];
  window._faScope = r.scope || {};
  faCascadeAll();
  if (typeof faTodayData !== 'undefined' && faTodayData && document.getElementById('faTodayList')) faRenderToday();
}

// ------------------------------------------------------
// Customer -> Project -> Items (every form with a Project ID dropdown)
// ------------------------------------------------------
// A Customer dropdown is put in front of each .fa-projectid-select; picking
// a customer leaves only their projects (one project = chosen for you).
// Picking a project fills in its customer. On Daily and Serial the item
// lists then show only that project's approved scope (ProjectItems tab),
// with a "Show all items" link; a project with no scope loaded keeps the
// full item list.
const FA_ITEM_FORMS = { dailyProjectId: 'daily', serialProjectId: 'serial' };
const faShowAllItems = {};
const faCustLabel = (c) => c.code + (c.name ? ' · ' + c.name : '');
const faProjOf = (pid) => (window._faProjects || []).find(p => p.projectId === pid) || null;

function faCascadeAll() { document.querySelectorAll('.fa-projectid-select').forEach(faCascadeInit); }

function faCascadeInit(sel) {
  if (!sel || !window._faProjects) return;
  if (sel.dataset.ph === undefined) sel.dataset.ph = sel.options[0] ? sel.options[0].textContent : '— none —';
  let cs = sel.previousElementSibling;
  if (!cs || !cs.classList.contains('fa-customer-select')) {
    cs = document.createElement('select');
    cs.className = 'fa-customer-select';
    cs.setAttribute('aria-label', 'Customer');
    sel.parentNode.insertBefore(cs, sel);
    cs.addEventListener('change', () => faFillProjects(sel, cs.value, true));
  }
  if (!sel.dataset.cascade) {
    sel.dataset.cascade = '1';
    sel.addEventListener('change', () => {
      const p = faProjOf(sel.value);
      if (p && cs.value !== p.customer) { cs.value = p.customer; faFillProjects(sel, p.customer, false); }
      faScopeApply(sel);
    });
  }
  const cur = sel.value || '';
  const cust = (faProjOf(cur) || {}).customer || cs.value || '';
  cs.innerHTML = '<option value="">👤 ' + faE(faT('all_customers')) + '</option>' +
    (window._faCustomers || []).map(c => '<option value="' + faE(c.code) + '">' + faE(faCustLabel(c)) + '</option>').join('');
  cs.value = cust;
  faFillProjects(sel, cust, false);
  sel.value = cur;
  faScopeApply(sel);
  visPickerRequestLink(sel);
}

// Put a project into a (freshly drawn) picker, customer included.
function faCascadeSet(sel, pid) {
  if (!sel) return;
  faCascadeInit(sel);
  const p = faProjOf(pid), cs = sel.previousElementSibling;
  if (p && cs && cs.classList.contains('fa-customer-select')) { cs.value = p.customer; faFillProjects(sel, p.customer, false); }
  sel.value = pid || '';
  faScopeApply(sel);
}

function faFillProjects(sel, cust, userChange) {
  const cur = sel.value;
  const list = (window._faProjects || []).filter(p => !cust || p.customer === cust);
  sel.innerHTML = '<option value="">' + faE(sel.dataset.ph || '— none —') + '</option>' + list.map(p =>
    '<option value="' + faE(p.projectId) + '">' + faE(p.projectId + ' · ' + faShortName(p.projectId, p.name)) + '</option>').join('');
  sel.value = list.some(p => p.projectId === cur) ? cur : '';
  if (userChange && list.length === 1) sel.value = list[0].projectId;
  if (userChange) sel.dispatchEvent(new Event('change'));
}

// Items for a form: the chosen project's approved scope, else everything.
function faItemsFor(form) {
  const inv = window._inventoryData || [];
  const sel = document.getElementById(form + 'ProjectId');
  const scope = sel && sel.value ? ((window._faScope || {})[sel.value] || []).filter(s => !s.tool) : null;
  if (!scope || !scope.length || faShowAllItems[form]) return [];   // whole catalogue: the picker (itempick.js)
  const byCode = {};
  inv.forEach(i => { if (i.code) byCode[String(i.code).toUpperCase()] = i; });
  return scope.map(s => {
    const i = s.code ? byCode[s.code.toUpperCase()] : null;
    return { code: s.code || s.name, name: (i ? i.name : s.name), key: i ? i.key : '' };
  });
}

function faScopeApply(sel) {
  const form = FA_ITEM_FORMS[sel.id];
  if (!form) return;
  const items = faItemsFor(form);
  const opts = items.map(i => ({ value: i.code || i.name, label: i.name + (i.code && i.code !== i.name ? ' (' + i.code + ')' : '') }));
  if (form === 'daily') document.querySelectorAll('#materialContainer .material-search').forEach(inp => { inp.dataset.options = JSON.stringify(opts); });
  if (form === 'serial' && typeof refreshSerialItemDropdowns === 'function') refreshSerialItemDropdowns(items);
  let hint = sel.parentNode.querySelector('.fa-scope-hint');
  if (!hint) { hint = document.createElement('div'); hint.className = 'fa-scope-hint'; sel.insertAdjacentElement('afterend', hint); }
  const scope = sel.value ? ((window._faScope || {})[sel.value] || []).filter(s => !s.tool) : null;
  if (!sel.value) { hint.innerHTML = ''; return; }
  if (!scope || !scope.length) { hint.innerHTML = '📦 ' + faE(faT('scope_none')); return; }
  hint.innerHTML = (faShowAllItems[form] ? '📦 ' + faE(faT('scope_all')) : '📋 ' + faE(faT('scope_only', { n: scope.length }))) +
    ' · <a href="#" class="fa-link">' + faE(faT(faShowAllItems[form] ? 'scope_back' : 'scope_show_all')) + '</a>';
  hint.querySelector('a').onclick = (e) => { e.preventDefault(); faShowAllItems[form] = !faShowAllItems[form]; faScopeApply(sel); };
}

// Old Manager.io customer search on Daily / Serial: keep the new picker in step.
function faSyncCustomerFromLegacy(searchInputId, code) {
  const sel = document.getElementById(String(searchInputId).replace('ProjectSearch', 'ProjectId'));
  if (!sel || !window._faProjects) return;
  const cs = sel.previousElementSibling;
  const c = String(code || '').trim().toUpperCase();
  if (!cs || !cs.classList.contains('fa-customer-select') || !(window._faCustomers || []).some(x => x.code === c)) return;
  if (cs.value !== c) { cs.value = c; faFillProjects(sel, c, true); }
}

// ------------------------------------------------------
// Today
// ------------------------------------------------------
let faTodayTried = false;   // the first load has finished (or failed): stop showing the skeleton
async function faRefreshToday() {
  try { await faRefreshToday_(); } finally {
    faSlowClear(); faTodayTried = true; if (typeof faLoadDone === 'function') faLoadDone('jobs'); }
}
async function faRefreshToday_() {
  faSlowWatch();
  const cacheKey = faStoreKey('fa_today_' + (faSession ? faSession.name : '') + (faEveryone() ? '_all' : ''));
  const date = faEveryone() ? (faAdminDate || bahrainToday()) : bahrainToday();
  // Show the copy saved on this phone straight away; the server answer replaces it quietly.
  if (!faTodayData) {
    try { const c = JSON.parse(localStorage.getItem(cacheKey) || 'null'); if (c && c.date === date) { faTodayData = c; faTodayTried = true; faRenderToday(); if (typeof faLoadEnd === 'function') faLoadEnd(true); } } catch (e) { /* none */ }
  }
  if (navigator.onLine) {
    try {
      const r = await callAPI('fa_today', { body: { all: faEveryone(), date } });
      if (r && r.success) {
        faTodayData = r;
        localStorage.setItem(cacheKey, JSON.stringify(r));
      }
    } catch (e) { /* fall back to cache */ }
  }
  if (!faTodayData) {
    try { faTodayData = JSON.parse(localStorage.getItem(cacheKey) || 'null'); } catch (e) { faTodayData = null; }
    // A cached screen from another day is not today's job list.
    if (faTodayData && faTodayData.date !== date) faTodayData = { date, jobs: [], events: [], projects: faTodayData.projects || [] };
  }
  faTodayTried = true;
  faRenderToday();
  if (!faEveryone()) { faLoadMyMonth(); faLoadLeave(); if (typeof srLoadMine === 'function') srLoadMine(); }
}

// ------------------------------------------------------
// My Month: own numbers only (fa_my_month), shown under the job cards.
// ------------------------------------------------------
let faMonthData = null;
const faHm = (min) => Math.floor((min || 0) / 60) + 'h ' + ('0' + Math.round((min || 0) % 60)).slice(-2) + 'm';

async function faLoadMyMonth() {
  const key = faStoreKey('fa_month_' + (faSession ? faSession.name : ''));
  if (navigator.onLine) {
    try { const r = await callAPI('fa_my_month'); if (r && r.success) { faMonthData = r; localStorage.setItem(key, JSON.stringify(r)); } } catch (e) { /* cache */ }
  }
  if (!faMonthData) { try { faMonthData = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { faMonthData = null; } }
  faRenderMyMonth();
}

// Day-by-day colour bar (shared with the admin table).
function faMonthBar(m, small) {
  const leave = m.leave || [];
  return '<div class="fa-mbar' + (small ? ' small' : '') + '">' + m.days.map(d => '<i class="' + (d.level || (d.leave ? 'leave' : d.absent ? 'absent' : 'off')) +
    (d.friday ? ' fri' : '') + (d.holiday ? ' hol' : '') + '" title="' + d.date + (d.worked ? ' · ' + faHm(d.min) : d.absent ? ' · absent' : '') + '"></i>').join('') +
    // rest of the month (future days) as empty cells so the bar is the full month
    Array.from({ length: Math.max(0, new Date(+m.month.slice(0, 4), +m.month.slice(5, 7), 0).getDate() - m.days.length) }, (_, i) => {
      const date = m.month + '-' + String(m.days.length + i + 1).padStart(2, '0');
      return '<i class="future' + (leave.indexOf(date) !== -1 ? ' leave' : '') + '" title="' + date + '"></i>';
    }).join('') + '</div>';
}

function faRenderMyMonth() {
  const list = document.getElementById('faTodayList');
  if (!list || faEveryone()) return;
  let el = document.getElementById('faMyMonth');
  if (!el) { el = document.createElement('div'); el.id = 'faMyMonth'; el.className = 'fa-month'; list.appendChild(el); }
  const m = faMonthData;
  if (!m || !m.days) { el.innerHTML = ''; return; }
  const t = m.totals;
  const diff = m.prev ? t.minutes - m.prev.minutes : 0;
  const stat = (v, l) => '<div class="fa-mstat"><b>' + v + '</b><span>' + faE(l) + '</span></div>';
  const chip = (ico, n, l) => '<span class="fa-mchip">' + ico + ' ' + n + ' <small>' + faE(l) + '</small></span>';
  const first = (faSession && faSession.name) || '';
  el.innerHTML = '<div class="fa-month-head">📅 ' + faE(faT('my_month')) + ' <small>' + faE(m.month.split('-').reverse().join('/')) + '</small></div>' +
    '<div class="fa-mstats">' + stat(t.daysWorked, faT('days_worked')) + stat(faHm(t.minutes), faT('total_hours')) +
      stat(faHm(t.avgMin), faT('avg_day')) + stat(faHm(t.overMin), faT('over_8')) + '</div>' +
    '<div class="fa-mchips">' + chip('🌅', t.earlyDays, faT('early_days')) + chip('🌙', t.lateDays, faT('late_days')) +
      chip('🕌', t.fridayDays, faT('friday_days')) + chip('🎉', t.holidayDays, faT('holiday_days')) + (t.leaveDays ? chip('🗓️', t.leaveDays, faT('leave_days')) : '') + '</div>' +
    faMonthBar(m) +
    '<div class="fa-mlegend"><span><i class="light"></i>' + faE(faT('lv_light')) + '</span><span><i class="normal"></i>' + faE(faT('lv_normal')) +
      '</span><span><i class="heavy"></i>' + faE(faT('lv_heavy')) + '</span>' + (t.leaveDays ? '<span><i class="leave"></i>' + faE(faT('leave_days')) + '</span>' : '') + '</div>' +
    (m.prev && (m.prev.minutes || t.minutes) ? '<div class="fa-mvs">' + (diff >= 0 ? '▲ ' : '▼ ') + faHm(Math.abs(diff)) + ' ' + faE(faT('vs_last')) + '</div>' : '') +
    (t.paidMin !== undefined ? '<div class="fa-mpay">💵 ' + faE(faT('paid_hours')) + ': <b>' + faHm(t.paidMin) + '</b></div>' : '') +
    '<div class="fa-mthanks">' + faE(faT(t.daysWorked ? 'thanks' : 'thanks_none', { name: first })) + '</div>';
}

function faTaskText(t) {
  const lang = faLang();
  return (lang === 'ml' && t.ml) || (lang === 'bn' && t.bn) || t.en || t.ml || t.bn || '';
}

function faTypeIcon(type, kinds) {
  if (type === 'NOTE') return (kinds || []).indexOf('voice') !== -1 ? '🎤' : '📷';
  return { START: '▶️', FINISH: '⏹️', DONE: '✅', PROBLEM: '❌', CHANGE: '⚠️', ABSENT: '🚫', LEAVE: '🗓️', REPORT: '📋', UNDO: '↩️', PETTY: '💰', DELAY: '⏱️', PICK: '📋' }[type] || '•';
}

// Arrival: reasons asked (one tap, neutral wording) when START is later
// than the customer's timing + 10 min.
const FA_DELAY_REASONS = [{ key: 'traffic', icon: '🚗' }, { key: 'client', icon: '🏢' }, { key: 'overrun', icon: '⏱️' },
  { key: 'car', icon: '⛽' }, { key: 'other', icon: '🎤' }];
const faMin = (hhmm) => { const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
function faDelayOf(card, st) {
  if (!card.scheduledStart || !st) return null;
  const a = faMin(st.time), p = faMin(card.scheduledStart);
  return a === null || p === null ? null : a - p;
}

// Worked minutes today from this person's own START / FINISH (server +
// queue); an open START counts up to now.
function faWorkedMin(events) {
  const me = faSession ? faSession.name : '';
  const list = events.filter(e => (e.type === 'START' || e.type === 'FINISH') && (!e.person || e.person === me))
    .map(e => ({ type: e.type, m: faMin(e.time) })).filter(e => e.m !== null).sort((a, b) => a.m - b.m);
  let total = 0, open = null;
  list.forEach(e => {
    if (e.type === 'START') { if (open === null) open = e.m; } else if (open !== null) { total += e.m - open; open = null; }
  });
  if (open !== null) { const n = new Date(Date.now() + 3 * 3600000); total += n.getUTCHours() * 60 + n.getUTCMinutes() - open; }
  return Math.max(0, total);
}
const FA_STATUS_ICON = { saved: '✅', pending: '⏳', failed: '❌' };

// Server events + this phone's queue (not yet on the server), one list.
function faEventsToday() {
  const date = faTodayData ? faTodayData.date : bahrainToday();
  const server = (faTodayData && faTodayData.events || []).map(e => Object.assign({}, e, { status: 'saved' }));
  const ids = new Set(server.map(e => e.clientId));
  const local = faQueueCache.filter(r => (r.action || 'fa_event') === 'fa_event' && r.date === date && !ids.has(r.clientId)).map(r => {
    const t = new Date(r.createdAt);
    return {
      type: r.type, jobId: r.jobId, projectId: r.projectId, taskNo: r.taskNo, clientId: r.clientId, notes: (r.payload && r.payload.notes) || '',
      time: ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2), status: r.status,
      kinds: r.kinds, person: r.user
    };
  });
  return server.map(e => Object.assign(e, { kinds: e.fileUrl ? (/voice/i.test(e.fileUrl) ? ['voice'] : ['photo']) : [] }))
    .concat(local);
}

function faAdhocKey() { return faStoreKey('fa_adhoc_' + (faSession ? faSession.name : '') + '_' + bahrainToday()); }
function faAdhocList() { try { return JSON.parse(localStorage.getItem(faAdhocKey()) || '[]'); } catch (e) { return []; } }

// Badge on the Today tab: ! = a task has a problem, number = tasks still open, ✓ = all done.
function faTodayBadge(list) {
  if (typeof faBadgeSet !== 'function' || (typeof faEveryone === 'function' && faEveryone())) return;
  const tasks = list.querySelectorAll('.fa-task');
  const open = list.querySelectorAll('.fa-task:not(.is-done)').length;
  faBadgeSet('today', list.querySelector('.fa-task.is-problem') ? '!' : open ? open : tasks.length ? 'ok' : '');
}

function faRenderToday() {
  const list = document.getElementById('faTodayList');
  if (!list || !faSession) return;
  if (faEveryone()) return faRenderAdminToday();
  if (!faTodayData && !faTodayTried && typeof faSkeleton === 'function') { list.innerHTML = faSkeleton(2); return; }
  // Outside workers list (for the 👷 count on each card): load once.
  if (typeof wkLoad === 'function' && !window._wkLoading && faIsTech()) { window._wkLoading = true; wkLoad().then(() => faRenderToday()); }

  const events = faEventsToday();
  const date = faTodayData ? faTodayData.date : bahrainToday();
  document.getElementById('faTodayTitle').innerHTML = '📅 ' + faE(faT('today')) + ' · ' + faE(date.split('-').reverse().join('-')) +
    (faIsAdmin() ? ' <button class="fa-view-switch" id="faViewSwitch">👥 Everyone</button>' : '');
  if (faIsAdmin()) document.getElementById('faViewSwitch').onclick = () => faSwitchView(true);
  document.getElementById('faOtherBtn').style.display = '';

  const absent = events.find(e => e.type === 'ABSENT');
  const absentBtn = document.getElementById('faAbsentBtn');
  absentBtn.style.display = absent ? 'none' : '';
  absentBtn.innerHTML = '🚫<span>' + faE(faT('absent')) + '</span>';
  document.getElementById('faOtherBtn').innerHTML = '➕<span>' + faE(faT('other_project')) + '</span>';
  const lvBtn = document.getElementById('faLeaveBtn');
  if (lvBtn) { lvBtn.style.display = faIsTech() ? '' : 'none'; lvBtn.innerHTML = '🗓️<span>' + faE(faT('leave_btn')) + '</span>'; }
  faRenderLeave();
  visRenderRequests();
  rcRenderToday();

  // Cards: assigned jobs, then projects started without a job.
  const cards = (faTodayData && faTodayData.jobs || []).map(j => Object.assign({ adhoc: false }, j));
  const seen = new Set(cards.map(c => c.projectId));
  const projects = (faTodayData && faTodayData.projects) || [];
  const adhocIds = faAdhocList().concat(events.filter(e => !e.jobId && e.projectId).map(e => e.projectId));
  adhocIds.forEach(pid => {
    if (seen.has(pid)) return;
    seen.add(pid);
    const p = projects.find(x => x.projectId === pid) || {};
    cards.push({ adhoc: true, jobId: '', projectId: pid, projectName: p.name || '', customer: p.customer || '', tasks: [] });
  });

  let html = '';
  // A project closed while I am still on it (server: Closing.js).
  const closing = ((faTodayData && faTodayData.closing) || []).filter(x => !events.some(e => e.type === 'FINISH' && e.projectId === x.projectId && (!e.person || e.person === faSession.name) && e.status !== 'failed'));
  html += closing.map((x, i) => '<div class="fa-closing" role="alert">' + faIco('alarm') + '<div><b>' + faE(x.projectId) + '</b><span>' + faE(faT('cl_banner', { name: x.by, t: x.until })) + '</span></div>' +
    '<button type="button" class="fa-big fa-wide fa-closing-btn" data-cl="' + i + '">' + faIco('yes') + '<span>' + faE(faT('finish')) + '</span></button></div>').join('');
  // Hours today vs 8 h
  const worked = faWorkedMin(events), dayMin = ((faTodayData && faTodayData.dayHours) || 8) * 60;
  if (!absent && events.some(e => e.type === 'START' && (!e.person || e.person === faSession.name))) {
    html += '<div class="fa-hours"><div class="fa-hours-top"><span>⏱️ ' + faE(faT('hours_today')) + '</span><b>' + Math.floor(worked / 60) + 'h ' +
      ('0' + worked % 60).slice(-2) + 'm / ' + (dayMin / 60) + 'h</b></div><div class="fa-hours-bar"><i style="width:' +
      Math.min(100, Math.round(worked / dayMin * 100)) + '%" class="' + (worked > dayMin ? 'over' : '') + '"></i></div></div>';
  }
  if (absent) html += '<div class="fa-absent-banner">🚫 ' + faE(faT('absent_done')) + ' ' + (FA_STATUS_ICON[absent.status] || '') + '</div>';
  if (!cards.length) html += '<div class="fa-empty">📭<br>' + faE(faT('no_jobs')) + '</div>';

  cards.forEach((c, ci) => {
    // Own events for this job + (joint job) the Team's events. Start/Finish
    // are always only this person's own.
    const evs = events.filter(e => e.projectId === c.projectId && (c.adhoc ? !e.jobId
      : (e.jobId === c.jobId || (c.team && e.jobId === c.teamJobId) || !e.jobId)));
    const last = type => evs.filter(e => e.type === type).slice(-1)[0];
    const st = last('START'), fin = last('FINISH');
    c.started = !!st;
    html += '<div class="fa-card' + (c.team ? ' fa-team' : '') + '" data-ci="' + ci + '">' +
      '<div class="fa-card-head"><div class="fa-pid">' + faE(c.projectId) +
      (c.team ? ' <span class="fa-team-badge">👥 ' + faE(faT('team')) + '</span>' : '') + '</div>' +
      '<div class="fa-pname">' + faE(faShortName(c.projectId, c.projectName)) + '</div>' +
      (c.scheduledStart ? '<div class="fa-planned">🕗 ' + faE(faT('planned', { t: c.scheduledStart })) + '</div>' : '') + '</div>' +
      '<div class="fa-state">' +
      (st ? '<span>▶️ ' + faE(faT('started', { t: st.time })) + ' ' + FA_STATUS_ICON[st.status] + '</span>' : '') +
      (fin ? '<span>⏹️ ' + faE(faT('finished', { t: fin.time })) + ' ' + FA_STATUS_ICON[fin.status] + '</span>' : '') +
      '</div>' + faDelayHtml(c, st, evs) +
      '<div class="fa-row2">' +
      '<button class="fa-big fa-start' + (st && !fin ? ' fa-dim' : '') + '" data-act="START">▶️<span>' + faE(faT('start')) + '</span></button>' +
      '<button class="fa-big fa-finish' + (!st ? ' fa-dim' : '') + '" data-act="FINISH">⏹️<span>' + faE(faT('finish')) + '</span></button>' +
      '</div>';
    if (c.tasks.length) {
      html += '<ol class="fa-tasks">' + c.tasks.map(t => {
        // Latest of DONE / PROBLEM / UNDO decides; UNDO puts the task back to open.
        const te = evs.filter(e => String(e.taskNo) === String(t.taskNo) &&
          (e.type === 'DONE' || e.type === 'PROBLEM' || e.type === 'UNDO')).slice(-1)[0];
        const state = te ? (te.type === 'UNDO' ? '' : te.type)
          : (t.status === 'Done' ? 'DONE' : t.status === 'Problem' ? 'PROBLEM' : '');
        // Joint job: "✅ Done (team) 10:42" - never who tapped it.
        const mark = te && te.type !== 'UNDO'
          ? ' <small>' + (te.type === 'DONE' ? '✅' : '❌') +
            (c.team ? ' ' + faE(faT(te.type === 'DONE' ? 'done' : 'problem')) + ' (' + faE(faT('team')) + ')' : '') +
            ' ' + faE(te.time) + ' ' + FA_STATUS_ICON[te.status] + '</small>' : '';
        // A done task is locked: no second ✅, only "Undo".
        const btns = state === 'DONE'
          ? '<button class="fa-ok fa-locked" disabled aria-label="' + faE(faT('done')) + '">✅🔒</button>' +
            '<button class="fa-undo" data-act="UNDO" data-task="' + t.taskNo + '">↩️<span>' + faE(faT('undo')) + '</span></button>'
          : '<button class="fa-ok" data-act="DONE" data-task="' + t.taskNo + '" aria-label="' + faE(faT('done')) + '">✅</button>' +
            '<button class="fa-bad" data-act="PROBLEM" data-task="' + t.taskNo + '" aria-label="' + faE(faT('problem')) + '">❌</button>';
        const tnote = '<button class="fa-tnote" data-act="TNOTE" data-task="' + t.taskNo + '" aria-label="' + faE(faT('note_task', { n: t.taskNo })) + '">📝</button>';
        return '<li class="fa-task' + (state === 'DONE' ? ' is-done' : state === 'PROBLEM' ? ' is-problem' : '') + '">' +
          '<div class="fa-task-text"><b>' + t.taskNo + '</b> ' + faE(faTaskText(t)) + mark + '</div>' +
          '<div class="fa-task-btns">' + btns + tnote + '</div></li>';
      }).join('') + '</ol>';
    }
    html += '<div class="fa-row3">' +
      '<button class="fa-mid" data-act="VOICE">🎤<span>' + faE(faT('voice')) + '</span></button>' +
      '<button class="fa-mid" data-act="PHOTO">📷<span>' + faE(faT('photo')) + '</span></button>' +
      '<button class="fa-mid fa-warn" data-act="CHANGE">⚠️<span>' + faE(faT('change')) + '</span></button>' +
      '<button class="fa-mid fa-note" data-act="NOTE">📝<span>' + faE(faT('note_btn')) + '</span></button>' +
      '</div>' + (typeof srFlow === 'function' ? '<button class="fa-big fa-wide sr-btn" data-act="REPORT">📋<span>' + faE(faT('sr_btn')) + '</span></button>' : '') + (typeof wkOpen === 'function' && faIsTech() ? '<button class="fa-big fa-wide wk-btn" data-wk="1">👷<span>' + faE(faT('wk_btn')) +
        (typeof wkCountFor === 'function' && wkCountFor(c.projectId) ? ' (' + wkCountFor(c.projectId) + ')' : '') + '</span></button>' : '') + faScopeCardHtml(c.projectId);
    const notes = evs.filter(e => e.type === 'NOTE' || e.type === 'CHANGE');
    if (notes.length) {
      html += '<div class="fa-log">' + notes.map(e => '<span>' + faTypeIcon(e.type, e.kinds) + ' ' + faE(e.time) + ' ' +
        FA_STATUS_ICON[e.status] + '</span>').join('') + '</div>';
    }
    html += '</div>';
  });
  html += faUpcomingHtml();
  if (faIsEngineer()) html += '<div id="faEngReady" class="fa-eng-ready"></div>';
  list.innerHTML = html;
  list.querySelectorAll('.fa-closing-btn').forEach(b => b.onclick = () => faAction(closing[+b.dataset.cl], 'FINISH'));
  faTodayBadge(list);
  if (faIsEngineer() && typeof pkEngLoad === 'function') pkEngLoad();
  pkWire(list);
  if (faMonthData) faRenderMyMonth();
  list.querySelectorAll('.fa-card').forEach(el => {
    const card = cards[+el.dataset.ci];
    el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => faAction(card, b.dataset.act, b.dataset.task));
    el.querySelectorAll('[data-reason]').forEach(b => b.onclick = () => faDelayReason(card, b.dataset.reason));
    const wb = el.querySelector('[data-wk]');
    if (wb) wb.onclick = () => wkOpen(card.projectId);
  });
}

// "+X min" after START, and the one-tap reason (once per job).
function faDelayHtml(c, st, evs) {
  const late = faDelayOf(c, st);
  const limit = (faTodayData && faTodayData.lateMin) || 15;
  if (late === null || late <= limit) return '';
  // The driver was late: not the technician's fault, so no question (transport.js).
  if (typeof trNotFault === 'function' && trNotFault()) return '<div class="fa-late done">⏱️ +' + late + ' min · ' + faE(faT('tr_not_fault')) + '</div>';
  const given = evs.filter(e => e.type === 'DELAY' && e.jobId === c.jobId).slice(-1)[0];
  if (given) {
    const r = FA_DELAY_REASONS.find(x => x.key === given.notes) || { icon: '⏱️', key: '' };
    return '<div class="fa-late done">⏱️ +' + late + ' min' + (r.key ? ' · ' + r.icon + ' ' + faE(faT('r_' + r.key)) : '') + ' ' + (FA_STATUS_ICON[given.status] || '') + '</div>';
  }
  return '<div class="fa-late"><div class="fa-late-q">⏱️ +' + late + ' min · ' + faE(faT('late_q')) + '</div><div class="fa-reasons">' +
    FA_DELAY_REASONS.map(r => '<button type="button" data-reason="' + r.key + '"><span>' + r.icon + '</span>' + faE(faT('r_' + r.key)) + '</button>').join('') +
    '</div></div>';
}

async function faDelayReason(card, reason) {
  let files = [];
  if (reason === 'other') {
    const v = await faRecordVoice('late_q', false);
    if (v) files = [v];
  } else if (typeof trDelayPhotoAsk === 'function') {
    const p = await trDelayPhotoAsk();   // transport.js: optional photo, one more tap
    if (p === false) return;
    if (p) files = [p];
  }
  // Notes holds the reason code (traffic / client / overrun / car / other).
  return faSend({ jobId: card.jobId || '', projectId: card.projectId, type: 'DELAY', notes: reason, files });
}

async function faAction(card, act, taskNo) {
  const base = { jobId: card.jobId || '', projectId: card.projectId };
  if (act === 'REPORT') return srFlow(card.projectId);
  if (act === 'START') { if (!(await pkStartOk(card.projectId))) return; return faSend(Object.assign(base, { type: 'START' })); }
  if (act === 'FINISH') {
    if (!(await faConfirm('⏹️', faT('finish_q')))) return;
    return faSend(Object.assign(base, { type: 'FINISH' }));
  }
  if (act === 'UNDO') {
    if (!(await faConfirm('↩️', faT('undo_q')))) return;
    return faSend(Object.assign(base, { type: 'UNDO', taskNo: Number(taskNo) }));
  }
  // 📝 Note: never needs Start (writing a note must not start the work clock).
  if (act === 'NOTE' || act === 'TNOTE') {
    const text = await faNoteModal(act === 'TNOTE' ? faT('note_task', { n: taskNo }) : faT('note_opt'));
    if (text) return faSend(Object.assign(base, { type: 'NOTE', notes: text }, act === 'TNOTE' ? { taskNo: Number(taskNo) } : {}));
    return;
  }
  // ✅ ❌ 🎤 📷 ⚠️ before ▶️ Start: ask for Start first (one tap), then carry on.
  if (!card.started) {
    if (!(await faStartFirst())) return;
    if (!(await pkStartOk(card.projectId))) return;
    await faSend(Object.assign({}, base, { type: 'START' }));
    card.started = true;
  }
  if (act === 'DONE') return faSend(Object.assign(base, { type: 'DONE', taskNo: Number(taskNo) }));
  if (act === 'PROBLEM') {
    const voice = await faRecordVoice('problem_voice', true);
    return faSend(Object.assign(base, { type: 'PROBLEM', taskNo: Number(taskNo), files: voice ? [voice] : [] }));
  }
  if (act === 'VOICE') {
    const voice = await faRecordVoice('voice_title', false);
    if (voice) faSend(Object.assign(base, { type: 'NOTE', files: [voice] }));
    return;
  }
  if (act === 'PHOTO') {
    const photo = await faPickPhoto();
    if (photo) faSend(Object.assign(base, { type: 'NOTE', files: [photo] }));
    return;
  }
  if (act === 'CHANGE') return faChangeFlow(base);
}

// Optional note: a text box (or the 🎤 button for voice). Never required.
function faNoteBoxHtml(id, value) {
  return '<div class="form-group fa-notebox"><label for="' + id + '">' + faE(faT('note_opt')) + '</label>' +
    '<textarea id="' + id + '" rows="2" maxlength="500" placeholder="' + faE(faT('note_hint')) + '">' + faE(value || '') + '</textarea></div>';
}

function faNoteModal(title) {
  return new Promise(resolve => {
    const m = faOpenModal('<h3>📝 ' + faE(title) + '</h3>' + faNoteBoxHtml('faNoteText', '') +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>' + faE(faT('send')) + '</span></button>' +
      '<button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
    const ta = m.querySelector('#faNoteText');
    ta.focus();
    m.querySelector('.fa-yes').onclick = () => { const v = ta.value.trim(); if (!v) { ta.focus(); return; } faCloseModal(m); resolve(v); };
    m.querySelector('.fa-no').onclick = () => { faCloseModal(m); resolve(null); };
  });
}

async function faSend(payload) {
  const gps = await faGps(4000);
  return faEnqueue(Object.assign(payload, gps));
}

// "Change on site": photo + voice in one record.
function faChangeFlow(base) {
  let photo = null, voice = null;
  const m = faOpenModal('<h3>⚠️ ' + faE(faT('change')) + '</h3>' +
    '<button class="fa-big fa-wide fa-ch-photo">📷<span>' + faE(faT('change_photo')) + '</span></button>' +
    '<img class="fa-ch-thumb" style="display:none" alt="">' +
    '<button class="fa-big fa-wide fa-ch-voice">🎤<span>' + faE(faT('change_voice')) + '</span></button>' +
    '<div class="fa-ch-voice-ok" style="display:none">🎤 ✅</div>' + faNoteBoxHtml('faChNote', '') +
    '<div class="fa-modal-btns"><button class="fa-big fa-ch-send" disabled>✅<span>' + faE(faT('send')) + '</span></button>' +
    '<button class="fa-big fa-ch-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button></div>' +
    '<div class="fa-rec-msg">' + faE(faT('need_one')) + '</div>');
  const sendBtn = m.querySelector('.fa-ch-send');
  const refresh = () => { sendBtn.disabled = !(photo || voice); m.querySelector('.fa-rec-msg').style.display = photo || voice ? 'none' : ''; };
  m.querySelector('.fa-ch-photo').onclick = async () => {
    const p = await faPickPhoto();
    if (p) {
      photo = p;
      const img = m.querySelector('.fa-ch-thumb');
      img.src = 'data:image/jpeg;base64,' + p.base64;
      img.style.display = 'block';
    }
    refresh();
  };
  m.querySelector('.fa-ch-voice').onclick = async () => {
    const v = await faRecordVoice('change_voice', false);
    if (v) { voice = v; m.querySelector('.fa-ch-voice-ok').style.display = ''; }
    refresh();
  };
  m.querySelector('.fa-ch-cancel').onclick = () => faCloseModal(m);
  sendBtn.onclick = () => {
    faCloseModal(m);
    const note = (m.querySelector('#faChNote').value || '').trim();
    faSend(Object.assign(base, { type: 'CHANGE', files: [photo, voice].filter(Boolean) }, note ? { notes: note } : {}));
  };
}

async function faAbsentToday() {
  if (!(await faConfirm('🚫', faT('absent_q')))) return;
  faSend({ type: 'ABSENT', jobId: '', projectId: '' });
}

// 🗓️ Request leave (one day or a range). The admin approves on the Dashboard.
const FA_LEAVE_REASONS = [{ k: 'SICK', icon: '🤒' }, { k: 'PERSONAL', icon: '👤' }, { k: 'EMERGENCY', icon: '🚨' }, { k: 'OTHER', icon: '📝' }];
let faLeaveData = null;

function faLeaveFlow() {
  const tomorrow = new Date(new Date(bahrainToday() + 'T12:00:00Z').getTime() + 864e5).toISOString().slice(0, 10);
  let reason = '', voice = null;
  const m = faOpenModal('<h3>🗓️ ' + faE(faT('leave_btn')) + '</h3>' +
    '<div class="fa-leave-dates"><label>' + faE(faT('leave_from')) + '<input type="date" id="faLvFrom" value="' + tomorrow + '"></label>' +
    '<label>' + faE(faT('leave_to')) + '<input type="date" id="faLvTo" value="' + tomorrow + '"></label></div>' +
    '<div class="fa-leave-q">' + faE(faT('leave_reason')) + '</div><div class="fa-leave-reasons">' +
    FA_LEAVE_REASONS.map(x => '<button type="button" class="fa-lv-r" data-r="' + x.k + '"><span>' + x.icon + '</span>' + faE(faT('lr_' + x.k.toLowerCase())) + '</button>').join('') + '</div>' +
    '<button class="fa-big fa-wide fa-lv-voice">🎤<span>' + faE(faT('voice')) + '</span></button>' +
    '<div class="fa-lv-voice-ok" style="display:none">🎤 ✅</div>' + faNoteBoxHtml('faLvNote', '') +
    '<div class="fa-rec-msg fa-lv-msg" style="display:none"></div>' +
    '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>' + faE(faT('send')) + '</span></button>' +
    '<button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
  const from = m.querySelector('#faLvFrom'), to = m.querySelector('#faLvTo'), msg = m.querySelector('.fa-lv-msg');
  from.onchange = () => { if (!to.value || to.value < from.value) to.value = from.value; };
  m.querySelectorAll('.fa-lv-r').forEach(b => b.onclick = () => { reason = b.dataset.r; m.querySelectorAll('.fa-lv-r').forEach(x => x.classList.toggle('on', x === b)); });
  m.querySelector('.fa-lv-voice').onclick = async () => {
    const v = await faRecordVoice('voice_title', false);
    if (v) { voice = v; m.querySelector('.fa-lv-voice-ok').style.display = ''; }
  };
  m.querySelector('.fa-no').onclick = () => faCloseModal(m);
  m.querySelector('.fa-yes').onclick = async () => {
    const err = !from.value ? 'leave_need_date' : to.value && to.value < from.value ? 'leave_bad_range' : !reason ? 'leave_need_reason' : '';
    if (err) { msg.textContent = faT(err); msg.style.display = ''; return; }
    faCloseModal(m);
    await faEnqueue({ type: 'LEAVE', from: from.value, to: to.value || from.value, reason: reason, note: m.querySelector('#faLvNote').value.trim(), files: voice ? [voice] : [] }, 'fa_leave_request');
    faToast('🗓️ ' + faT('leave_sent'), 'ok');
    setTimeout(faLoadLeave, 4000);
  };
}

async function faLoadLeave() {
  if (!faSession || faEveryone() || !navigator.onLine) return faRenderLeave();
  try { const r = await callAPI('fa_leave_mine'); if (r && r.success) faLeaveData = r.requests; } catch (e) { /* keep last */ }
  faRenderLeave();
}

// Own requests (upcoming / recent) under the button.
function faRenderLeave() {
  const el = document.getElementById('faLeaveList');
  if (!el) return;
  const today = bahrainToday();
  const list = (faLeaveData || []).filter(x => x.to >= today || x.status === 'PENDING').slice(0, 5);
  const st = { PENDING: '⏳ ' + faT('leave_pending'), APPROVED: '✅ ' + faT('leave_approved'), REJECTED: '✖️ ' + faT('leave_rejected') };
  const d = s => s.split('-').reverse().slice(0, 2).join('/');
  el.innerHTML = list.map(x => '<div class="fa-leave-item ' + x.status.toLowerCase() + '">🗓️ <b>' + d(x.from) + (x.to !== x.from ? ' → ' + d(x.to) : '') + '</b> · ' +
    faE(faT('lr_' + x.reason.toLowerCase())) + ' <span>' + faE(st[x.status] || x.status) + '</span></div>').join('');
}

// My projects only (server: jobs 7 days back .. 7 ahead + crew), today's first;
// search inside this short list; ➕ Request a project for anything else.
function faPickOtherProject() {
  const projects = (window._faProjects || (faTodayData && faTodayData.projects) || []).slice();
  if (faIsAdmin()) projects.sort((a, b) => a.projectId.localeCompare(b.projectId));
  const m = faOpenModal('<h3>➕ ' + faE(faT('choose_project')) + '</h3>' +
    (projects.length > 6 ? '<input class="g-input fa-pp-q" placeholder="🔎 ' + faE(faT('g_search')) + '">' : '') + '<div class="fa-proj-list">' +
    projects.map((p, i) => '<button class="fa-proj-btn" data-i="' + i + '"><b>' + faE(p.projectId) + (p.why === 'today' ? ' 📍' : '') + '</b><span>' +
      faE(faShortName(p.projectId, p.name)) + '</span></button>').join('') + '</div>' +
    (projects.length ? '' : '<p class="hint">' + faE(faT('req_none')) + '</p>') +
    (faIsAdmin() ? '' : '<button type="button" class="fa-big fa-wide fa-pp-req">➕<span>' + faE(faT('req_title')) + '</span></button>') +
    '<div class="fa-modal-btns"><button class="fa-big fa-pp-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
  m.querySelector('.fa-pp-cancel').onclick = () => faCloseModal(m);
  const rq = m.querySelector('.fa-pp-req');
  if (rq) rq.onclick = () => { faCloseModal(m); visRequestProject(''); };
  const q = m.querySelector('.fa-pp-q');
  if (q) q.oninput = () => { const v = q.value.trim().toLowerCase(); m.querySelectorAll('.fa-proj-btn').forEach(b => { b.style.display = !v || b.textContent.toLowerCase().indexOf(v) !== -1 ? '' : 'none'; }); };
  m.querySelectorAll('.fa-proj-btn').forEach(b => b.onclick = () => {
    const pid = projects[+b.dataset.i].projectId;
    const ids = faAdhocList();
    if (ids.indexOf(pid) === -1) ids.push(pid);
    localStorage.setItem(faAdhocKey(), JSON.stringify(ids));
    faCloseModal(m);
    faRenderToday();
  });
}

// ------------------------------------------------------
// Admin: everyone's day (read-only)
// ------------------------------------------------------
// Admin + crew (Mubeen): switch Today between his own Job Card and everyone.
function faSwitchView(everyone) {
  faAdminView = everyone;
  faTodayData = null;
  faRefreshToday();
}

// Admin: planned vs actual start and the reason given (neutral).
function faAdminArrival(j, pe) {
  if (!j.scheduledStart) return '';
  const st = pe.filter(e => e.type === 'START' && e.jobId === j.jobId)[0];
  const late = faDelayOf(j, st);
  const why = pe.filter(e => e.type === 'DELAY' && e.jobId === j.jobId).slice(-1)[0];
  const r = why && FA_DELAY_REASONS.find(x => x.key === why.notes);
  return '<div class="fa-arrival">🕗 planned ' + faE(j.scheduledStart) + (st ? ' · ▶️ ' + faE(st.time) : ' · not started') +
    (late !== null && late > ((faTodayData && faTodayData.lateMin) || 15) ? ' · <b>+' + late + ' min</b>' +
      (r ? ' · ' + r.icon + ' ' + faE(FA_I18N.en['r_' + r.key]) : ' · no reason yet') +
      (why && why.fileUrl ? ' <a href="' + faE(why.fileUrl) + '" target="_blank" rel="noopener">🎤</a>' : '') : '') + '</div>';
}

function faRenderAdminToday() {
  const list = document.getElementById('faTodayList');
  const date = faTodayData ? faTodayData.date : bahrainToday();
  document.getElementById('faTodayTitle').innerHTML = '📅 Everyone · <input type="date" id="faAdminDate" value="' + faE(date) + '">' +
    (faIsTech() ? ' <button class="fa-view-switch" id="faViewSwitch">👤 My jobs</button>' : '');
  document.getElementById('faAdminDate').onchange = (e) => { faAdminDate = e.target.value; faTodayData = null; faRefreshToday(); };
  if (faIsTech()) document.getElementById('faViewSwitch').onclick = () => faSwitchView(false);
  document.getElementById('faAbsentBtn').style.display = 'none';
  document.getElementById('faOtherBtn').style.display = 'none';
  const events = (faTodayData && faTodayData.events) || [];
  const jobs = (faTodayData && faTodayData.jobs) || [];
  const people = Array.from(new Set(jobs.map(j => j.person).concat(events.map(e => e.person))));
  if (!people.length) { list.innerHTML = '<div class="fa-empty">📭<br>No jobs or activity on this day.</div>'; return; }
  list.innerHTML = people.map(person => {
    const pj = jobs.filter(j => j.person === person);
    const pe = events.filter(e => e.person === person);
    const absent = pe.find(e => e.type === 'ABSENT');
    return '<div class="fa-card fa-admin-card"><div class="fa-card-head"><div class="fa-pid">' + (person === 'Team' ? '👥 ' : '👤 ') + faE(person) + '</div>' +
      (absent ? '<div class="fa-pname">🚫 Absent ' + faE(absent.time) + '</div>' : '') + '</div>' +
      pj.map(j => '<div class="fa-admin-job"><b>' + faE(j.projectId) + '</b> ' + faE(j.projectName) + faAdminArrival(j, pe) +
        '<ol>' + j.tasks.map(t => '<li>' + (t.status === 'Done' ? '✅' : t.status === 'Problem' ? '❌' : '⬜') + ' ' + faE(t.en || t.ml || t.bn) + '</li>').join('') + '</ol></div>').join('') +
      '<div class="fa-log">' + pe.map(e => '<span>' + faTypeIcon(e.type, e.fileUrl ? (/voice/i.test(e.fileUrl) ? ['voice'] : ['photo']) : []) + ' ' +
        faE(e.time) + ' ' + faE(e.projectId) + (e.taskNo !== '' ? ' #' + faE(e.taskNo) : '') +
        (e.fileUrl ? ' ' + e.fileUrl.split('\n').map(u => '<a href="' + faE(u) + '" target="_blank" rel="noopener">📎</a>').join('') : '') +
        '</span>').join('') + '</div></div>';
  }).join('');
}

// ------------------------------------------------------
// Admin panel: backend switch, new project, assign job, PINs
// ------------------------------------------------------
// ------------------------------------------------------
// Admin: project scope (ProjectItems) - import, add, edit, remove
// ------------------------------------------------------
let faScopeRows = [];
let faScopePreview = null;

// Admin: projects – requests, all projects, open / close, crew (vis.js).
function faProjOpenAdminHtml() { return visAdminHtml(); }
function faProjOpenAdminInit() { visAdminInit(); }

function faScopeAdminHtml() {
  return '<h3>📋 Project pick list (items + tools)</h3>' +
    '<p class="hint">Everything the technicians need for each project: the quoted items, the extra materials, and the tools to carry. Technicians see items and quantities only, never prices. Only lines set to <b>Show</b> appear on the customer’s delivery note.</p>' +
    '<div class="form-group"><select id="faScopeProject" class="fa-projectid-select"><option value="">— choose project —</option></select></div>' +
    '<div id="faScopeList"></div>' +
    '<details class="fa-scope-import"><summary>📥 Import / update the pick list (paste)</summary>' +
    '<p class="hint">Paste the quote lines or a whole pick list, with its header line (#, Item, Qty…). ' +
    'A line like <b>B. Containment</b> starts a section; a section with “tools” in its name is a list of tools to carry (no quantity needed). ' +
    '“10 (30 m)” and “1 pkt” are understood. Columns found by name: Item / Item code / Description, Qty, Unit, Type, Show, Section. Prices are ignored. ' +
    'Same item again = updated, nothing duplicated. You choose Show / Hide per line after 👀 Check.</p>' +
    '<div class="form-group"><input id="faScopeQuote" placeholder="Quote no. (e.g. Q-2601164B)"></div>' +
    '<div class="form-group"><textarea id="faScopeText" rows="6" placeholder="Item&#9;Description&#9;Qty&#9;Unit price&#10;CAM-4MP - 4MP Dome camera&#9;&#9;6&#9;25.000"></textarea></div>' +
    '<label class="fa-check"><input type="checkbox" id="faScopeReplace"> Replace the whole list (lines not in this paste are removed; kept in the sheet as history; delivered lines stay)</label>' +
    '<button type="button" class="btn-secondary" id="faScopePrev">👀 Check</button>' +
    '<div id="faScopePrevOut"></div></details>' +
    '<details class="fa-scope-add"><summary>➕ Add one item</summary>' +
    '<div class="form-row"><div class="form-group"><input id="faScopeName" placeholder="Item (name or code)"></div>' +
    '<div class="form-group"><input id="faScopeQty" type="number" min="0" step="any" placeholder="Qty"></div>' +
    '<div class="form-group"><input id="faScopeUnit" placeholder="Unit (pcs, m…)"></div></div>' +
    '<div class="form-row"><div class="form-group"><input id="faScopeSection" list="faScopeSections" placeholder="Section (e.g. B. Containment)"><datalist id="faScopeSections"></datalist></div>' +
    '<div class="form-group"><select id="faScopeKind"><option value="MATERIAL">Material</option><option value="TOOL">🧰 Tool to carry</option></select></div></div>' +
    '<div class="form-row"><div class="form-group"><select id="faScopeType"><option>Inventory</option><option>Non-inventory</option></select></div>' +
    '<div class="form-group"><select id="faScopeShow"><option value="Y">Show on customer DN</option><option value="N">Hide (shown as “Installation materials”)</option></select></div></div>' +
    '<button type="button" class="btn-secondary" id="faScopeAddBtn">➕ Add</button> <span id="faScopeAddMsg"></span></details>';
}

function faScopeAdminInit() {
  const sel = document.getElementById('faScopeProject');
  if (!sel) return;
  faCascadeInit(sel);
  sel.addEventListener('change', () => faScopeLoad(sel.value));
  document.getElementById('faScopeName').onchange = (e) => {
    const inv = window._inventoryData || [];
    const v = e.target.value.trim().toUpperCase();
    const hit = inv.find(i => String(i.code).toUpperCase() === v || String(i.name).toUpperCase() === v);
    document.getElementById('faScopeType').value = hit ? 'Inventory' : 'Non-inventory';
    document.getElementById('faScopeShow').value = hit ? 'Y' : 'N';
  };
  document.getElementById('faScopePrev').onclick = () => faScopeImport(false);
  document.getElementById('faScopeAddBtn').onclick = faScopeAddOne;
}

async function faScopeLoad(pid) {
  const el = document.getElementById('faScopeList');
  faScopeRows = [];
  if (!pid) { el.innerHTML = ''; return; }
  el.innerHTML = '<p class="hint">Loading…</p>';
  let r;
  try { r = await callAPI('fa_admin_scope', { body: { projectId: pid } }); } catch (e) { r = { success: false, error: e.message }; }
  if (!r || !r.success) { el.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'failed') + '</p>'; return; }
  faScopeRender(r.items);
}

function faScopeRender(items) {
  faScopeRows = items || [];
  const el = document.getElementById('faScopeList');
  if (!faScopeRows.length) { el.innerHTML = '<p class="hint">No scope loaded for this project yet. Import it below or add items one by one.</p>'; return; }
  const secs = faScopeSections(faScopeRows);
  document.getElementById('faScopeSections').innerHTML = secs.map(s => '<option value="' + faE(s) + '">').join('');
  const order = faScopeRows.map((i, n) => n).sort((a, b) => faScopeSecRank(faScopeRows[a], secs) - faScopeSecRank(faScopeRows[b], secs) || a - b);
  let lastSec = null;
  el.innerHTML = '<div class="fa-scope-wrap"><table class="fuel-table fa-scope-table"><tr><th>Item</th><th>Unit</th><th>Qty</th><th>Delivered</th><th>Left</th><th>Type</th><th>Customer DN</th><th>Section</th><th></th></tr>' +
    order.map(n => { const i = faScopeRows[n], sec = i.kind === 'TOOL' ? '🧰 ' + (i.section || 'Tools to carry') : (i.section || '');
      const head = sec !== lastSec ? '<tr class="fa-scope-sec"><td colspan="9">' + faE(sec || 'No section') + '</td></tr>' : ''; lastSec = sec;
      return head + '<tr data-n="' + n + '"><td><b>' + faE(i.name) + '</b>' + (i.code && i.code !== i.name ? '<br><small>' + faE(i.code) + '</small>' : '') +
      '<br><small class="hint">' + faE([i.quoteRef, i.approvedBy, i.approvedAt].filter(Boolean).join(' · ')) + '</small></td>' +
      '<td>' + faE(i.unit) + '</td><td><input type="number" min="0" step="any" class="fa-sq" value="' + i.qty + '"></td>' +
      (i.kind === 'TOOL' ? '<td>–</td><td>–</td><td>🧰 Tool</td><td>never</td>' :
      '<td>' + i.delivered + '</td><td>' + (i.remaining ? i.remaining : '✅ 0') + '</td>' +
      '<td>' + (i.type === 'Non-inventory' ? 'Non-inv.' : 'Inventory') + '</td>' +
      '<td><select class="fa-ss"><option value="Y"' + (i.show === 'Y' ? ' selected' : '') + '>Show</option><option value="N"' + (i.show === 'N' ? ' selected' : '') + '>Hide</option></select></td>') +
      '<td><input class="fa-sc" list="faScopeSections" value="' + faE(i.section || '') + '"></td>' +
      '<td class="fa-scope-btns"><button type="button" class="fa-link fa-sv" title="Save">💾</button><button type="button" class="fa-link fa-rm" title="Remove">🗑️</button></td></tr>'; }).join('') +
    '</table></div>';
  el.querySelectorAll('tr[data-n]').forEach(tr => {
    const i = faScopeRows[+tr.dataset.n];
    tr.querySelector('.fa-sv').onclick = () => faScopeSave({ row: i.row, code: i.code, name: i.name, unit: i.unit, type: i.type, kind: i.kind,
      section: tr.querySelector('.fa-sc').value, qty: tr.querySelector('.fa-sq').value, show: i.kind === 'TOOL' ? 'N' : tr.querySelector('.fa-ss').value });
    tr.querySelector('.fa-rm').onclick = () => { if (confirm('Remove "' + i.name + '" from this project\'s scope? (The line is kept in the sheet, marked removed.)')) faScopeSave({ row: i.row, remove: true }); };
  });
}

async function faScopeSave(body) {
  const pid = document.getElementById('faScopeProject').value;
  let r;
  try { r = await callAPI('fa_admin_scopeSave', { body: Object.assign({ projectId: pid }, body) }); } catch (e) { r = { success: false, error: e.message }; }
  if (!r || !r.success) { alert('❌ ' + ((r && r.error) || 'failed')); return null; }
  faScopeRender(r.items);
  faLoadProjectsForForms(); // job cards and item lists pick up the change
  return r;
}

async function faScopeAddOne() {
  const msg = document.getElementById('faScopeAddMsg');
  const v = document.getElementById('faScopeName').value.trim();
  if (!document.getElementById('faScopeProject').value) { msg.textContent = '❌ Choose a project first'; return; }
  await ipCatalog();
  const inv = (window._inventoryData || []).find(i => String(i.code).toUpperCase() === v.toUpperCase() || String(i.name).toUpperCase() === v.toUpperCase());
  const r = await faScopeSave({ code: inv ? inv.code : '', name: inv ? inv.name : v, qty: document.getElementById('faScopeQty').value,
    unit: document.getElementById('faScopeUnit').value || (inv && inv.unit) || '', type: document.getElementById('faScopeType').value, show: document.getElementById('faScopeShow').value,
    section: document.getElementById('faScopeSection').value, kind: document.getElementById('faScopeKind').value });
  if (r) { msg.textContent = '✅ Added'; ['faScopeName', 'faScopeQty', 'faScopeUnit'].forEach(id => { document.getElementById(id).value = ''; }); }
}

// faScopePreview (declared above): // last 👀 Check result (rows with keys) - Show / Hide chosen there

// Section names in first-seen order; tools last.
function faScopeSections(rows) { const s = []; rows.forEach(i => { const v = i.section || ''; if (v && s.indexOf(v) === -1) s.push(v); }); return s; }
function faScopeSecRank(i, secs) { return (i.kind === 'TOOL' ? 1000 : 0) + (i.section ? secs.indexOf(i.section) + 1 : 0); }

async function faScopeImport(commit) {
  const out = document.getElementById('faScopePrevOut');
  const pid = document.getElementById('faScopeProject').value;
  if (!pid) { out.innerHTML = '<p class="hint">❌ Choose a project first</p>'; return; }
  const overrides = commit ? faScopeOverrides() : {}; // read before the preview table is replaced
  out.innerHTML = '<p class="hint">' + (commit ? 'Saving…' : 'Checking…') + '</p>';
  let r;
  try { r = await callAPI('fa_admin_scopeImport', { body: { projectId: pid, text: document.getElementById('faScopeText').value,
    quoteRef: document.getElementById('faScopeQuote').value, replace: document.getElementById('faScopeReplace').checked, overrides: overrides, commit: commit } }); } catch (e) { r = { success: false, error: e.message }; }
  if (!r || !r.success) { out.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'failed') + '</p>'; return; }
  const issues = (r.issues || []).length ? '<ul class="fa-scope-issues">' + r.issues.map(i => '<li>⚠️ ' + faE(i) + '</li>').join('') + '</ul>' : '';
  if (commit) {
    out.innerHTML = '<p>✅ Saved: ' + r.added + ' added, ' + r.updated + ' updated, ' + (r.removed ? r.removed + ' removed, ' : '') + r.same + ' unchanged.</p>' + issues;
    document.getElementById('faScopeText').value = '';
    document.getElementById('faScopeReplace').checked = false;
    faScopePreview = null;
    faScopeRender(r.items);
    faLoadProjectsForForms();
    return;
  }
  faScopePreview = r;
  faScopePreviewRender();
}

function faScopeOverrides() {
  const o = {};
  document.querySelectorAll('#faScopePrevOut select.fa-ps').forEach(s => { o[s.dataset.k] = s.value; });
  return o;
}

function faScopePreviewRender() {
  const r = faScopePreview, out = document.getElementById('faScopePrevOut');
  if (!r) return;
  const issues = (r.issues || []).length ? '<ul class="fa-scope-issues">' + r.issues.map(i => '<li>⚠️ ' + faE(i) + '</li>').join('') + '</ul>' : '';
  const act = { add: '➕ new', update: '✏️ change', same: '= same' };
  const rem = r.remove || [];
  const changes = r.rows.filter(x => x.action !== 'same').length + rem.length;
  let lastSec = null;
  out.innerHTML = issues + (r.rows.length ? '<p class="hint">Set <b>Show</b> for the lines the customer should see on the delivery note (usually only the quoted items).</p>' +
    '<div class="fa-scope-wrap"><table class="fuel-table fa-scope-table"><tr><th></th><th>Item</th><th>Unit</th><th>Qty</th><th>Type</th><th>Customer DN</th></tr>' +
    r.rows.map(x => { const sec = x.kind === 'TOOL' ? '🧰 ' + (x.section || 'Tools to carry') : (x.section || '');
      const head = sec !== lastSec ? '<tr class="fa-scope-sec"><td colspan="5">' + faE(sec || 'No section') + '</td><td>' +
        (x.kind === 'TOOL' ? '' : '<button type="button" class="fa-link fa-secall" data-v="Y">Show all</button> · <button type="button" class="fa-link fa-secall" data-v="N">Hide all</button>') + '</td></tr>' : ''; lastSec = sec;
      return head + '<tr><td>' + act[x.action] + '</td><td>' + faE(x.name) + (x.code && x.code !== x.name ? ' <small>(' + faE(x.code) + ')</small>' : '') +
      (x.known || x.kind === 'TOOL' ? '' : ' <small class="hint">not in Inventory</small>') + '</td><td>' + faE(x.unit) + '</td><td>' +
      (x.action === 'update' && x.oldQty !== x.qty ? '<s>' + x.oldQty + '</s> → ' : '') + x.qty + '</td><td>' + (x.kind === 'TOOL' ? '🧰 Tool' : x.type === 'Non-inventory' ? 'Non-inv.' : 'Inventory') + '</td><td>' +
      (x.kind === 'TOOL' ? 'never' : '<select class="fa-ps" data-k="' + faE(x.key) + '"><option value="Y"' + (x.show === 'Y' ? ' selected' : '') + '>Show</option><option value="N"' + (x.show === 'N' ? ' selected' : '') + '>Hide</option></select>') + '</td></tr>'; }).join('') +
    rem.map(x => '<tr class="fa-scope-rm"><td>🗑️ remove</td><td><s>' + faE(x.name) + '</s></td><td></td><td>' + x.qty + '</td><td></td><td></td></tr>').join('') +
    '</table></div>' + '<button type="button" class="btn-primary" id="faScopeCommit">✅ Save to the pick list</button>' : '<p class="hint">No item lines found.</p>');
  // Show all / Hide all: every line under this section heading.
  out.querySelectorAll('.fa-secall').forEach(btn => btn.onclick = () => {
    for (let tr = btn.closest('tr').nextElementSibling; tr && !tr.classList.contains('fa-scope-sec'); tr = tr.nextElementSibling) { const sel = tr.querySelector('select.fa-ps'); if (sel) sel.value = btn.dataset.v; }
  });
  const b = document.getElementById('faScopeCommit');
  if (b) b.onclick = () => faScopeImport(true);
  // A changed Show / Hide counts as a change even when the rest is the same.
  if (!changes && b) b.textContent = '✅ Save (only Show / Hide changes)';
}

// Today > Coming up: the next days' jobs (tasks, sub-tasks, pick list, tools)
// so technicians can prepare - read-only, no buttons.
function faDayLabel(date) {
  const today = faTodayData ? faTodayData.date : bahrainToday();
  const tom = new Date(new Date(today + 'T12:00:00Z').getTime() + 864e5).toISOString().slice(0, 10);
  const loc = { ml: 'ml-IN', bn: 'bn-BD' }[faLang()] || 'en-GB';
  let d = date;
  try { d = new Date(date + 'T12:00:00Z').toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch (e) { /* plain date */ }
  return (date === tom ? faT('up_tomorrow') + ' · ' : '') + d;
}

function faUpcomingHtml() {
  const up = faTodayData && faTodayData.upcoming;
  if (!up || !up.jobs || !up.jobs.length) return '';
  const today = faTodayData.date;
  const tom = new Date(new Date(today + 'T12:00:00Z').getTime() + 864e5).toISOString().slice(0, 10);
  let lastDate = '';
  return '<div class="fa-upcoming"><h3>🗓️ ' + faE(faT('up_title')) + '</h3><p class="hint">' + faE(faT('up_hint')) + '</p>' +
    up.jobs.map(j => {
      const head = j.date !== lastDate ? '<div class="fa-up-day">' + faE(faDayLabel(j.date)) + '</div>' : '';
      lastDate = j.date;
      const subs = (up.subtasks || {})[j.projectId] || [];
      const others = (j.crew || []).filter(n => n !== (faSession && faSession.name));
      return head + '<details class="fa-up-card"' + (j.date === tom ? ' open' : '') + '><summary><b>' + faE(j.projectId) + '</b> <span>' + faE(faShortName(j.projectId, j.projectName)) + '</span>' +
        (j.scheduledStart ? ' <span class="fa-up-time">🕗 ' + faE(j.scheduledStart) + '</span>' : '') + '</summary>' +
        (j.location ? '<div class="fa-up-meta">📍 ' + faE(j.location) + '</div>' : '') +
        (others.length ? '<div class="fa-up-meta">👥 ' + faE(others.join(', ')) + '</div>' : '') +
        '<ol class="fa-up-tasks">' + j.tasks.map(t => '<li>' + faE(faTaskText(t)) + '</li>').join('') + '</ol>' +
        (subs.length ? '<details class="fa-up-subs"><summary>📋 ' + faE(faT('up_subtasks')) + ' (' + subs.length + ')</summary><ul>' +
          subs.map(s => '<li>' + (s.system ? '<small>' + faE(s.system) + ' › </small>' : '') + faE(s.path.join(' › ')) +
            (s.status === 'On Hold' ? ' ⏸️' : s.status === 'In Progress' ? ' ▶️' : '') + '</li>').join('') + '</ul></details>' : '') +
        faScopeCardHtml(j.projectId, up.scope) + '</details>';
    }).join('') + '</div>';
}

// Job card: "Our scope" - items + quantities (quoted / delivered / left), no prices.
function faScopeCardHtml(pid, scopeMap) {
  const all = (scopeMap || window._faScope || {})[pid];
  if (!all || !all.length) return '';
  const sc = all.filter(i => !i.tool), tools = all.filter(i => i.tool);
  const left = sc.filter(i => i.qty - (i.done || 0) > 0).length;
  const secs = faScopeSections(sc);
  let lastSec = null;
  const rows = sc.map((i, n) => n).sort((a, b) => faScopeSecRank(sc[a], secs) - faScopeSecRank(sc[b], secs) || a - b).map(n => { const i = sc[n];
    const l = Math.max(0, i.qty - (i.done || 0));
    const head = i.section && i.section !== lastSec ? '<tr class="sec"><td colspan="5">' + faE(i.section || '') + '</td></tr>' : ''; lastSec = i.section || '';
    return head + '<tr class="' + (l ? '' : 'done') + '"><td class="pk-td">' + pkBoxHtml(pid, i) + '</td><td>' + faE(i.name || i.code) + '</td><td>' + i.qty + ' ' + faE(i.unit) +
      '</td><td>' + (i.done || 0) + '</td><td>' + (l ? '<b>' + l + '</b>' : '✅') + '</td></tr>'; }).join('');
  const okey = pid + (scopeMap ? '|up' : ''), sum = pkSummary(all);
  // Open until the list is green (unless the user closed / opened it).
  const open = window._pkOpen[okey] !== undefined ? window._pkOpen[okey] : !sum.green;
  return '<details class="fa-ourscope' + (sum.green ? ' pk-green' : '') + '" data-pk-open="' + faE(okey) + '"' + (open ? ' open' : '') + '><summary>📋 ' + faE(faT('our_scope')) + ' <small>(' + sc.length + ' · ' + faE(faT('sc_open', { n: left })) +
    (tools.length ? ' · 🧰 ' + tools.length : '') + ')</small> ' + (sum.green ? '🟢' : '🔴') + '</summary>' + pkBarHtml(all) +
    '<p class="hint pk-hint">' + faE(faT('pk_hint')) + '</p>' +
    (sc.length ? '<table><tr><th></th><th></th><th>' + faE(faT('sc_quoted')) + '</th><th>' + faE(faT('sc_delivered')) + '</th><th>' + faE(faT('sc_left')) + '</th></tr>' + rows + '</table>' : '') +
    (tools.length ? '<div class="fa-tools"><b>🧰 ' + faE(faT('sc_tools')) + '</b><ul>' + tools.map(i => '<li>' + pkBoxHtml(pid, i) + ' ' + faE(i.name || i.code) + (i.qty > 1 ? ' × ' + i.qty : '') + '</li>').join('') + '</ul></div>' : '') +
    '</details>';
}

// Admin: everyone's month in one table (hours only; pay hours for hourly-paid).
async function faLoadMonthAll(month) {
  const el = document.getElementById('faMonthAll');
  if (!el) return;
  let r;
  try { r = await callAPI('fa_admin_month', { body: { month } }); } catch (e) { r = { success: false, error: e.message }; }
  if (!r || !r.success) { el.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'not available') + '</p>'; return; }
  const vs = p => { const d = p.totals.minutes - p.prev.minutes; return (d >= 0 ? '▲ ' : '▼ ') + faHm(Math.abs(d)); };
  el.innerHTML = '<table class="fuel-table fa-month-table"><tr><th>Person</th><th>Days</th><th>Hours</th><th>Per day</th><th>&gt; 8 h</th>' +
    '<th>🌅 &lt; 7:00</th><th>🌙 &gt; 18:00</th><th>🕌 Fri</th><th>🎉 Hol.</th><th>🚫 Absent</th><th>⚠️ No Finish</th><th>💵 Paid h</th><th>vs last month' +
    (r.people[0] && r.people[0].prev.sameDays ? ' (same days)' : '') + '</th></tr>' +
    r.people.map(p => { const t = p.totals; return '<tr><td><b>' + faE(p.name) + '</b>' + faMonthBar(p, true) + '</td><td>' + t.daysWorked + '</td><td>' + faHm(t.minutes) +
      '</td><td>' + faHm(t.avgMin) + '</td><td>' + faHm(t.overMin) + '</td><td>' + t.earlyDays + '</td><td>' + t.lateDays + '</td><td>' + t.fridayDays +
      '</td><td>' + t.holidayDays + '</td><td>' + t.absentDays + '</td><td>' + (t.noFinishDays ? '<b class="car-due">' + t.noFinishDays + '</b>' : 0) +
      '</td><td>' + (t.paidMin !== undefined ? faHm(t.paidMin) : '–') + '</td><td>' + vs(p) + '</td></tr>'; }).join('') + '</table>' +
    '<p class="hint">Colours: light &lt; 6 h, normal 6–9 h, heavy &gt; 9 h. Holidays come from the Holidays tab. 💵 Paid h only for people with PayBasis = hourly in Users; ' +
    'technicians see it on their own card only when Script Property SHOW_PAY_HOURS = on (now: off unless set).</p>';
}

// Go-live reminders (GoLive.js): initial PIN still set, ENFORCE_AUTH countdown.
// 📥 Approved proposals waiting (Setup.js): rows the Claude skill put in the
// ProjectSetupQueue tab. Admin checks the preview, then ✅ Set up or ✖️ Reject.
async function faSetupQLoad() {
  const el = document.getElementById('faSetupQ');
  if (!el) return;
  let r = null;
  try { r = await callAPI('fa_admin_setupQueue'); } catch (e) { r = null; }
  if (!r || !r.success) { el.innerHTML = ''; return; }
  const bhd = (v) => v === '' || v === null || v === undefined ? '' : Number(v).toFixed(3);
  const card = (q) => {
    const p = q.plan || {};
    const bill = p.billing ? [p.billing.billingType, p.billing.fixedAmount !== '' ? 'Fixed BHD ' + bhd(p.billing.fixedAmount) : '', p.billing.dayRate !== '' ? 'Day ' + bhd(p.billing.dayRate) : '',
      p.billing.hourRate !== '' ? 'Hour ' + bhd(p.billing.hourRate) : '', p.billing.calloutFee !== '' ? 'Call-out ' + bhd(p.billing.calloutFee) : '', p.billing.progressReport ? 'Progress: ' + p.billing.progressReport : ''].filter(Boolean).join(' · ') : '–';
    return '<details class="fa-sq' + (q.ok ? '' : ' bad') + '" open><summary><b>' + faE(p.projectId || '?') + '</b> – ' + faE(p.name || '') +
      ' <small>' + faE([p.quoteRef, q.createdAt, q.createdBy, q.status === 'FAILED' ? '❌ FAILED before' : ''].filter(Boolean).join(' · ')) + '</small></summary>' +
      (q.status === 'FAILED' && q.result ? '<div class="fa-golive err">' + faE(q.result) + '</div>' : '') +
      q.errors.map(e => '<div class="fa-golive err">❌ ' + faE(e) + '</div>').join('') +
      q.warnings.map(w => '<div class="fa-golive warn">⚠️ ' + faE(w) + '</div>').join('') +
      '<p>Customer <b>' + faE(p.customer || '') + '</b>' + (p.country ? ' · ' + faE(p.country) : '') + (p.location ? ' · 📍 ' + faE(p.location) : '') + (p.poRef ? ' · PO ' + faE(p.poRef) : '') +
      (p.attachToExisting ? ' · <i>existing project row – folder will be attached</i>' : '') + '</p>' +
      '<p>💰 ' + faE(bill) + ' &nbsp; 👷 ' + faE((p.crew || []).join(', ') || '–') + '</p>' +
      ((p.scope || []).length ? '<div class="fa-scope-wrap"><table class="fuel-table"><tr><th>Item</th><th>Qty</th><th>Section</th></tr>' + p.scope.map(s =>
        '<tr><td>' + faE(s.name) + (s.code && s.code !== s.name ? ' <small>' + faE(s.code) + '</small>' : '') + (s.known ? '' : ' <small>🆕 no code yet</small>') + (s.kind === 'TOOL' ? ' 🔧' : '') +
        '</td><td>' + faE(s.qty) + ' ' + faE(s.unit) + '</td><td>' + faE(s.section || '') + '</td></tr>').join('') + '</table></div>' : '<p class="hint">No pick list.</p>') +
      '<div class="fa-sq-btns"><button type="button" class="btn btn-success fa-sq-run" data-id="' + faE(q.queueId) + '"' + (q.ok ? '' : ' disabled') + '>✅ Set up project</button>' +
      '<input class="g-input fa-sq-note" placeholder="Reason (if rejecting)"><button type="button" class="btn fa-sq-rej" data-id="' + faE(q.queueId) + '">✖️ Reject</button></div>' +
      '<div class="message fa-sq-msg"></div></details>';
  };
  el.innerHTML = '<h3>📥 Approved proposals waiting' + (r.waiting.length ? ' (' + r.waiting.length + ')' : '') + '</h3>' +
    (r.waiting.length ? r.waiting.map(card).join('') : '<p class="hint">Nothing waiting. The Claude skill "aitek-proposal-to-fieldapp" adds a row here when a proposal is approved.</p>') +
    (r.recent.length ? '<details><summary>Recently done</summary>' + r.recent.map(x => '<div class="db-row"><b>' + faE(x.projectId) + '</b> ' + faE(x.status) + ' <small>' +
      faE([x.quoteRef, x.decidedBy, x.decidedAt].filter(Boolean).join(' · ')) + '</small><br><small>' + faE(x.result) + '</small></div>').join('') + '</details>' : '') + '<hr>';
  const go = async (b, body) => {
    const box = b.closest('details'), msg = box.querySelector('.fa-sq-msg');
    box.querySelectorAll('button').forEach(x => { x.disabled = true; });
    msg.textContent = '⏳ ' + (body.do === 'run' ? 'Creating the project, folder and pick list…' : 'Rejecting…'); msg.className = 'message info'; msg.style.display = 'block';
    let res;
    try { res = await callAPI('fa_admin_setupRun', { body: body }); } catch (e) { res = { error: e.message }; }
    if (res && res.success) {
      faToast('✅ ' + (res.projectId ? res.projectId + ' set up' : body.queueId + ' rejected'), 'ok');
      if (res.projectId && typeof faLoadProjectsForForms === 'function') faLoadProjectsForForms();
      faSetupQLoad();
    } else {
      msg.textContent = '❌ ' + ((res && res.error) || 'Error'); msg.className = 'message error';
      setTimeout(faSetupQLoad, 2500);
    }
  };
  el.querySelectorAll('.fa-sq-run').forEach(b => b.onclick = () => go(b, { queueId: b.dataset.id, do: 'run' }));
  el.querySelectorAll('.fa-sq-rej').forEach(b => b.onclick = () => {
    const note = b.parentNode.querySelector('.fa-sq-note').value.trim();
    if (!note) { faToast('⚠️ Type the reason first', 'warn'); return; }
    go(b, { queueId: b.dataset.id, do: 'reject', note: note });
  });
}

function faGoLiveHtml(list) {
  if (!Array.isArray(list) || !list.length) return '';
  return list.map(a => '<div class="fa-golive ' + (a.level === 'err' ? 'err' : 'warn') + '">' + (a.level === 'err' ? '🚨 ' : '⏳ ') + faE(a.text) + '</div>').join('');
}

async function faRenderAdminPanel() {
  const el = document.getElementById('faAdminPanel');
  if (!el) return;
  if (!faUsers.length) {
    try { const r = await callAPI('fa_users'); if (r && r.success) faUsers = r.users; } catch (e) { /* offline */ }
  }
  const env = getAppEnv();
  // Only people who work on site (tech, or admin + tech) can be given a job.
  const techs = faUsers.filter(u => u.role !== 'admin');
  let goLive = [];
  try { const g = await callAPI('fa_admin_golive'); if (g && g.success) goLive = g.alerts; } catch (e) { /* offline */ }
  el.innerHTML = faGoLiveHtml(goLive) + '<div id="faSetupQ"></div><div id="faDispatchQ"></div>' +
    '<h3>🧪 Backend</h3>' +
    '<p>Now using: <b>' + faE(LOCAL_API_OVERRIDE ? 'LOCAL TEST (dev/server.js)' : env) + '</b></p>' +
    '<p class="hint">This is the phone-test copy: it only works on the TEST Sheet and TEST Drive folder.</p>' +
    '<hr>' +
    '<h3>🏗️ New Project</h3>' +
    '<p class="hint">Creates the Projects row and copies the Drive template folder as "ProjectID – Name".</p>' +
    '<div class="form-row"><div class="form-group"><label>Project ID</label><input id="faNpId" placeholder="BTEA-2601164B" autocapitalize="characters"></div>' +
    '<div class="form-group"><label>Customer code</label><input id="faNpCust" placeholder="from the ID" maxlength="4" autocapitalize="characters"></div></div>' +
    '<div class="form-group"><label>Short name</label><input id="faNpName" placeholder="e.g. Hall 1 office CCTV"></div>' +
    '<button type="button" class="btn" id="faNpBtn">+ New Project</button><div id="faNpMsg" class="message"></div>' +
    '<hr>' +
    '<h3>📋 Assign job</h3>' +
    '<div class="form-row"><div class="form-group"><label>Date</label><input type="date" id="faJobDate" value="' + bahrainToday() + '"></div>' +
    '<div class="form-group"><label>Project</label><select id="faJobProject" class="fa-projectid-select"><option value="">— choose —</option></select></div></div>' +
    '<div class="form-group"><label>Who</label><div class="crew-checkboxes" id="faJobPeople">' +
    techs.map(u => '<label class="fa-job-person"><input type="checkbox" value="' + faE(u.name) + '"> ' + faE(u.name) + ' (' + faE(u.lang) + ')' +
      ' <input type="time" class="fa-job-time" data-person="' + faE(u.name) + '" title="Customer timing (start)"></label>').join('') + '</div>' +
    '<div class="form-group"><label>Billing type (for the Service Report)</label><select id="faJobBilling"><option value="">— as the project —</option>' +
      [['CALLOUT', 'Call-out / visit'], ['PER_HOUR', 'Per hour'], ['PER_DAY', 'Per day (manpower)'], ['FIXED', 'Fixed scope'], ['AMC', 'AMC visit']].map(b => '<option value="' + b[0] + '">' + b[1] + '</option>').join('') + '</select></div>' +
    '<p class="hint">🕗 Start time = the customer\'s timing for that person (optional). It goes into the shared "AITEK Jobs" calendar with a reminder; ☕ a break alert is added 4 h after they press Start.</p></div>' +
    '<div class="form-group"><label>Tasks – English (one per line)</label><textarea id="faJobEn" rows="4" placeholder="Install 4 cameras in hall 1&#10;Pull Cat6 to rack"></textarea></div>' +
    '<div id="faJobPhoto" class="pt-photo-boxes"></div>' +
    '<div class="form-row"><div class="form-group"><label>Malayalam (optional, same lines)</label><textarea id="faJobMl" rows="4"></textarea></div>' +
    '<div class="form-group"><label>Bengali (optional, same lines)</label><textarea id="faJobBn" rows="4"></textarea></div></div>' +
    '<button type="button" class="btn" id="faJobBtn">Assign</button><div id="faJobMsg" class="message"></div>' +
    '<hr>' +
    faScopeAdminHtml() + '<hr>' + faProjOpenAdminHtml() + '<hr>' + rcAdminHtml() + '<hr>' + scanAdminHtml() + '<hr>' +
    (typeof wkAdminHtml === 'function' ? wkAdminHtml() + '<hr>' : '') +
    '<h3>📅 Month – everyone</h3>' +
    '<div class="form-row"><div class="form-group"><input type="month" id="faMonthSel" value="' + bahrainToday().slice(0, 7) + '"></div></div>' +
    '<div id="faMonthAll" class="fa-month-all"><p class="hint">Loading…</p></div>' +
    '<hr>' +
    '<h3>📅 AITEK Jobs calendar</h3>' +
    '<p class="hint">Shares the calendar (read-only) with each person\'s CalendarEmail in the Users tab. Run again after adding an email.</p>' +
    '<button type="button" class="btn" id="faCalBtn">Share calendar</button><div id="faCalMsg" class="message"></div>' +
    '<hr>' +
    '<h3>🔑 Users & PINs</h3>' +
    '<p class="hint">Names, roles and languages are in the "Users" tab of the Sheet.</p>' +
    '<div class="form-row"><div class="form-group"><select id="faPinUser">' + techs.map(u => '<option>' + faE(u.name) + '</option>').join('') + '</select></div>' +
    '<div class="form-group"><input id="faPinVal" inputmode="numeric" maxlength="4" placeholder="4-digit PIN"></div></div>' +
    '<button type="button" class="btn" id="faPinBtn">Set PIN</button><div id="faPinMsg" class="message"></div>' +
    '<hr>' +
    '<div id="faFuelPrices"></div>' +
    '<hr>';
  if (typeof fuelRenderAdminPrices === 'function') fuelRenderAdminPrices();

  faLoadProjectsForForms();
  document.getElementById('faNpId').oninput = (e) => {
    const c = document.getElementById('faNpCust');
    if (!c.dataset.touched) c.value = e.target.value.toUpperCase().slice(0, 4);
  };
  document.getElementById('faNpCust').oninput = (e) => { e.target.dataset.touched = '1'; };
  document.getElementById('faNpBtn').onclick = async (e) => {
    e.target.disabled = true;
    showMessage('faNpMsg', '⏳ Creating project and copying folder…', 'info');
    try {
      const r = await callAPI('fa_admin_createProject', { body: {
        projectId: document.getElementById('faNpId').value.trim(),
        customer: document.getElementById('faNpCust').value.trim(),
        name: document.getElementById('faNpName').value.trim() } });
      if (r.success) {
        document.getElementById('faNpMsg').innerHTML = '';
        showMessage('faNpMsg', '✅ ' + r.projectId + ' created – folder: ' + r.folderUrl, 'success');
        ['faNpId', 'faNpCust', 'faNpName'].forEach(id => { document.getElementById(id).value = ''; });
        delete document.getElementById('faNpCust').dataset.touched;
        faLoadProjectsForForms();
      } else showMessage('faNpMsg', '❌ ' + r.error, 'error');
    } catch (err) { showMessage('faNpMsg', '❌ ' + err.message, 'error'); }
    e.target.disabled = false;
  };
  // Photo required: one tick box per task line (default off). Only ticked tasks can earn or lose points for photos.
  document.getElementById('faJobEn').oninput = () => {
    const box = document.getElementById('faJobPhoto'), keep = {};
    box.querySelectorAll('input').forEach(c => { keep[c.dataset.i] = c.checked; });
    box.innerHTML = document.getElementById('faJobEn').value.split('\n').map((t, i) => t.trim() ? '<label class="pt-photo-box"><input type="checkbox" data-i="' + i + '"' + (keep[i] ? ' checked' : '') + '><span>' + faE(faT('pt_photo_req')) + ': ' + faE(t.trim().slice(0, 40)) + '</span></label>' : '').join('');
  };
  document.getElementById('faJobBtn').onclick = async (e) => {
    const lines = id => document.getElementById(id).value.split('\n').map(s => s.trim());
    const en = lines('faJobEn'), ml = lines('faJobMl'), bn = lines('faJobBn');
    const n = Math.max(en.length, ml.length, bn.length);
    const tasks = [];
    const photoOn = {}; document.querySelectorAll('#faJobPhoto input:checked').forEach(c => { photoOn[c.dataset.i] = true; });
    for (let i = 0; i < n; i++) if (en[i] || ml[i] || bn[i]) tasks.push({ en: en[i] || '', ml: ml[i] || '', bn: bn[i] || '', photo: !!photoOn[i] });
    const persons = Array.from(document.querySelectorAll('#faJobPeople input[type=checkbox]:checked')).map(c => c.value);
    const starts = {};
    document.querySelectorAll('#faJobPeople .fa-job-time').forEach(t => { if (t.value && persons.indexOf(t.dataset.person) !== -1) starts[t.dataset.person] = t.value; });
    e.target.disabled = true;
    try {
      const body = { date: document.getElementById('faJobDate').value, projectId: document.getElementById('faJobProject').value, persons, tasks, starts, billingType: document.getElementById('faJobBilling').value };
      let r = await callAPI('fa_admin_addJob', { body: body });
      // Approved leave on that day: warn, assign only if the admin says so.
      if (!r.success && r.code === 'ON_LEAVE') {
        if (await faConfirm('🗓️', 'On approved leave on ' + r.date + ': ' + r.onLeave.join(', ') + '. Assign anyway?')) r = await callAPI('fa_admin_addJob', { body: Object.assign({ allowLeave: true }, body) });
        else r = { success: false, error: 'Not assigned – on approved leave: ' + r.onLeave.join(', ') };
      }
      if (r.success) {
        const cal = (r.calendar || []).filter(Boolean);
        const calErr = cal.filter(c => c.error);
        showMessage('faJobMsg', '✅ ' + r.message + (cal.length ? ' · 📅 ' + (cal.length - calErr.length) + ' calendar event(s)' : '') +
          (calErr.length ? ' · ⚠️ calendar: ' + calErr[0].error : '') +
          (r.shortNotice ? ' · ⚠️ Short notice: this job is for today – technicians normally see jobs a day before (Today > Coming up).' : ''), calErr.length || r.shortNotice ? 'error' : 'success');
        ['faJobEn', 'faJobMl', 'faJobBn'].forEach(id => { document.getElementById(id).value = ''; });
        document.getElementById('faJobPhoto').innerHTML = '';
        faRefreshToday();
      } else showMessage('faJobMsg', '❌ ' + r.error, 'error');
    } catch (err) { showMessage('faJobMsg', '❌ ' + err.message, 'error'); }
    e.target.disabled = false;
  };
  faCascadeInit(document.getElementById('faJobProject'));
  faScopeAdminInit();
  faProjOpenAdminInit();
  faSetupQLoad();
  if (typeof dispatchLoad === 'function') dispatchLoad();
  rcAdminLoad();
  scanAdminBind();
  if (typeof wkAdminInit === 'function') wkAdminInit();
  document.getElementById('faMonthSel').onchange = (e) => faLoadMonthAll(e.target.value);
  faLoadMonthAll(document.getElementById('faMonthSel').value);
  document.getElementById('faCalBtn').onclick = async (e) => {
    e.target.disabled = true;
    showMessage('faCalMsg', '⏳ Sharing…', 'info');
    try {
      const r = await callAPI('fa_admin_calendarSetup');
      showMessage('faCalMsg', r.success ? '✅ Shared with: ' + (r.shared.join(', ') || 'nobody new') +
        (r.already.length ? ' · already: ' + r.already.join(', ') : '') + (r.noEmail.length ? ' · no CalendarEmail yet: ' + r.noEmail.join(', ') : '')
        : '❌ ' + r.error, r.success ? 'success' : 'error');
    } catch (err) { showMessage('faCalMsg', '❌ ' + err.message, 'error'); }
    e.target.disabled = false;
  };
  document.getElementById('faPinBtn').onclick = async () => {
    const r = await callAPI('fa_admin_setPin', { body: {
      name: document.getElementById('faPinUser').value, pin: document.getElementById('faPinVal').value.trim() } });
    showMessage('faPinMsg', r.success ? '✅ ' + r.message : '❌ ' + r.error, r.success ? 'success' : 'error');
    if (r.success) document.getElementById('faPinVal').value = '';
  };
}
