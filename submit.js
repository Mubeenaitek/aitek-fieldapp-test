// AITEK InstallPro - the sheet after a submit (F2).
//   Green  "Sent"                 what was saved, and who sees it next
//   Red    "Not sent · N problems" what is kept safe, then each problem with its own fix, then Send again
//   Amber  "Waiting for signal"    saved on the phone, sends by itself (Try now / Keep working)
// The queue in fieldapp.js calls faSubmitWatch(rec) when something is saved on the phone
// and faSubmitOutcome(rec, 'ok' | 'bad' | 'auth' | 'wait') when the server (or the signal) answers.
// Single taps (Start, Done, tool ticks) stay quiet when they work or wait: a toast is enough.
// A problem always opens the sheet. The sentences come from errmap.js, never from the server.

const FA_F2_QUIET = ['fa_event', 'fa_pick_set'];
// Only these saves keep their photos in payload.files, so a photo can be added later.
const FA_F2_PHOTO_FIX = ['fa_goods_save', 'fa_petty_save', 'fa_pclaim_save'];
const faF2Watch = {};
let faF2Sheet = null;

function faSubmitWatch(rec) { if (rec && rec.clientId) faF2Watch[rec.clientId] = true; }

function faSubmitOutcome(rec, kind) {
  if (!rec || !faF2Watch[rec.clientId]) return;
  const quiet = FA_F2_QUIET.indexOf(rec.action) >= 0;
  delete faF2Watch[rec.clientId];
  if (quiet && (kind === 'ok' || kind === 'wait')) return;
  faF2Show(rec, kind);
}

function faF2Close() { if (faF2Sheet) { faCloseModal(faF2Sheet); faF2Sheet = null; } }

// What was saved: only things that are true for this record.
function faF2Facts(rec) {
  const p = rec.payload || {}, kinds = rec.kinds || [];
  const photos = kinds.filter(k => k !== 'voice').length, voices = kinds.filter(k => k === 'voice').length;
  const out = [];
  if (rec.docNo) out.push(faT('f2_ref', { id: rec.docNo }));
  if (photos) out.push(faT('f2_photos', { n: photos }));
  if (voices) out.push(faT('f2_voices', { n: voices }));
  if (Array.isArray(p.lines) && p.lines.length) out.push(faT('f2_lines', { n: p.lines.length }));
  if (p.lat !== undefined) out.push(faT('f2_loc'));
  (rec.warnings || []).forEach(w => { if (FA_I18N.en['gw_' + w]) out.push(faT('gw_' + w)); });
  if (!out.length) out.push(faT('f2_saved_plain'));
  return out;
}

function faF2Head(ico, title, sub, cls) {
  return '<div class="f2-head ' + cls + '">' + faIco(ico) + '<div><b>' + faE(title) + '</b>' + (sub ? '<small>' + faE(sub) + '</small>' : '') + '</div></div>';
}


// ---------- The red sheet: a numbered list of problems, each with its own fix ----------
// Problems come from (a) the server answer (the error code) and (b) simple checks the phone can
// do itself on the saved record (job not started, photo missing). The server still answers one
// problem at a time; the list is as long as the phone can honestly make it.
const FA_F2_NEEDS_START = ['DONE', 'PROBLEM', 'CHANGE'];

function faF2Checks(rec) {
  const out = [], p = rec.payload || {}, kinds = rec.kinds || [];
  if (rec.action === 'fa_event' && FA_F2_NEEDS_START.indexOf(rec.type) >= 0 && rec.projectId && typeof faEventsToday === 'function') {
    const started = faEventsToday().some(e => e.type === 'START' && e.projectId === rec.projectId && e.status !== 'failed');
    if (!started) out.push({ code: 'NOT_STARTED' });
  }
  const photos = kinds.filter(k => k !== 'voice').length;
  if (rec.action === 'fa_goods_save' && p.type === 'GRN' && !photos) out.push({ code: 'NEED_PHOTO' });
  if (rec.action === 'fa_petty_save' && !kinds.length) out.push({ code: 'NEED_RECEIPT' });
  return out;
}

// [{ code }] with no repeats: same code once, and one photo fix is enough.
function faF2Problems(rec, kind) {
  const list = [{ code: kind === 'auth' ? 'AUTH' : (rec.code || 'ERROR') }].concat(kind === 'auth' ? [] : faF2Checks(rec));
  const seen = {}, out = [];
  list.forEach(pr => {
    const fix = faErrFix(pr), key = fix === 'photo' ? 'photo' : pr.code;
    if (seen[key]) return;
    seen[key] = true; out.push(pr);
  });
  return out;
}

const FA_F2_FIX_ICON = { login: 'lock', photo: 'photo', start: 'start', scan: 'scan', pick: 'projects', open: 'goods' };
const FA_F2_FIX_LABEL = { login: 'f2_fix_login', photo: 'f2_fix_photo', start: 'f2_fix_start', scan: 'f2_fix_scan', pick: 'f2_fix_pick', open: 'f2_fix_open' };
const FA_F2_TAB = { fa_goods_save: 'goods', fa_petty_save: 'petty', fa_pclaim_save: 'petty' };

// What a fix button really does for this record. 'open' = no in-sheet fix is possible, so it opens the screen.
function faF2FixKind(fix, rec) {
  if (!fix) return '';
  const p = rec.payload || {};
  if (fix === 'photo' && FA_F2_PHOTO_FIX.indexOf(rec.action) < 0) return 'open';
  if (fix === 'start' && !rec.projectId) return 'open';
  if (fix === 'scan' && !(rec.action === 'fa_goods_save' && p.type === 'GRN' && Array.isArray(p.lines) && p.lines.length)) return 'open';
  if (fix === 'pick' && !((typeof window !== 'undefined' && window._faProjects) || []).length) return 'open';
  return fix;
}

// The button for one problem. Every fix name in errmap.js gets a button that works.
function faF2FixBtn(fix, rec) {
  const kind = faF2FixKind(fix, rec);
  if (!kind) return '';
  const label = FA_F2_FIX_LABEL[kind];
  return '<button class="f2-fix" data-fix="' + kind + '">' + faIco(FA_F2_FIX_ICON[kind]) + '<span>' + faE(faT(label)) + '</span></button>';
}

function faF2Done(btn, key) {
  btn.disabled = true; btn.classList.add('is-done');
  const ic = btn.querySelector('.ic'); if (ic) ic.outerHTML = faIco('yes');
  btn.querySelector('span:last-child').textContent = faT(key);
}

function faF2OpenScreen(rec) {
  faF2Close();
  const tab = FA_F2_TAB[rec.action] || 'today';
  const b = document.querySelector('.tab-btn[data-tab="' + tab + '"]');
  if (b) b.click();
}

// Old values are kept on the record (never sent, never deleted).
function faF2Log(rec, what, before) { (rec.fixLog = rec.fixLog || []).push({ at: Date.now(), what: what, before: before }); }

function faF2PickProject(rec) {
  return new Promise(resolve => {
    const projects = (window._faProjects || []).slice().sort((a, b) => a.projectId.localeCompare(b.projectId));
    const m = faOpenModal('<h3>' + faE(faT('choose_project')) + '</h3><div class="fa-proj-list">' +
      projects.map((p, i) => '<button class="fa-proj-btn" data-i="' + i + '"><b>' + faE(p.projectId) + '</b><span>' + faE(faShortName(p.projectId, p.name)) + '</span></button>').join('') +
      '</div><button class="fa-big fa-wide f2-pick-cancel">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button>', 'fa-sheet');
    m.querySelectorAll('.fa-proj-btn').forEach(b => b.onclick = () => { faCloseModal(m); resolve(projects[+b.dataset.i].projectId); });
    m.querySelector('.f2-pick-cancel').onclick = () => { faCloseModal(m); resolve(null); };
  });
}

function faF2PickLine(lines) {
  return new Promise(resolve => {
    const m = faOpenModal('<h3>' + faE(faT('f2_fix_line')) + '</h3><div class="fa-proj-list">' +
      lines.map((l, i) => '<button class="fa-proj-btn" data-i="' + i + '"><b>' + faE(l.name || l.code || String(i + 1)) + '</b></button>').join('') +
      '</div><button class="fa-big fa-wide f2-pick-cancel">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button>', 'fa-sheet');
    m.querySelectorAll('.fa-proj-btn').forEach(b => b.onclick = () => { faCloseModal(m); resolve(+b.dataset.i); });
    m.querySelector('.f2-pick-cancel').onclick = () => { faCloseModal(m); resolve(-1); };
  });
}

// Runs one fix. Returns true when it worked (the row is ticked), false when the person cancelled.
async function faF2RunFix(kind, rec, btn) {
  if (kind === 'login') { faF2Close(); if (typeof faOnAuthLost === 'function') faOnAuthLost(); return false; }
  if (kind === 'open') { faF2OpenScreen(rec); return false; }
  if (kind === 'photo') {
    const ph = await faPickPhoto();
    if (!ph) return false;
    rec.payload.files = (rec.payload.files || []).concat([ph]);
    rec.kinds = (rec.kinds || []).concat(['photo']);
    await FAQ.put(rec);
    faF2Done(btn, 'f2_fix_taken');
    return true;
  }
  if (kind === 'start') {
    if (typeof pkStartOk === 'function' && !(await pkStartOk(rec.projectId))) return false;
    await faSend({ jobId: rec.jobId || '', projectId: rec.projectId, type: 'START' });
    rec.startFixAt = Date.now(); await FAQ.put(rec);
    faF2Done(btn, 'f2_fix_started');
    return true;
  }
  if (kind === 'pick') {
    const pid = await faF2PickProject(rec);
    if (!pid) return false;
    faF2Log(rec, 'projectId', rec.payload.projectId || rec.projectId || '');
    rec.payload.projectId = pid; rec.projectId = pid;
    await FAQ.put(rec);
    faF2Done(btn, 'f2_fix_picked');
    return true;
  }
  if (kind === 'scan') {
    const lines = rec.payload.lines;
    let i = 0;
    if (lines.length > 1) { i = await faF2PickLine(lines); if (i < 0) return false; }
    const l = lines[i];
    const r = await lblScan({ mode: 'grn', projectId: rec.payload.projectId || '', title: l.name || faT('lb_title'), multi: true,
      item: l.code || l.name ? { code: l.code, name: l.name, unit: l.unit, request: l.request || '' } : null });
    if (!r || !r.units || !r.units.length) return false;
    faF2Log(rec, 'line ' + (i + 1) + ' serials', { serials: l.serials, manualSerials: l.manualSerials, labels: l.labels, barcode: l.barcode });
    l.serials = r.units.map(u => u.serial);
    l.manualSerials = r.units.filter(u => u.manual).map(u => u.serial);
    l.labels = r.units.map(u => ({ serial: u.serial, mac: u.mac, ean: u.ean, partNumber: u.partNumber, photoUrl: u.photoUrl, photo: u.photo || undefined }));
    if (r.units[0] && r.units[0].ean) l.barcode = r.units[0].ean;
    if ((Number(l.qty) || 0) < l.serials.length) l.qty = l.serials.length;
    await FAQ.put(rec);
    faF2Done(btn, 'f2_fix_scanned');
    return true;
  }
  return false;
}

function faF2Show(rec, kind) {
  faF2Close();
  let html;
  if (kind === 'ok') {
    const approval = (rec.warnings || []).indexOf('NEEDS_APPROVAL') >= 0;
    html = faF2Head('yes', faT('f2_sent'), '', 'f2-ok') +
      '<ul class="f2-list">' + faF2Facts(rec).map(t => '<li>' + faE(t) + '</li>').join('') + '</ul>' +
      '<p class="f2-next">' + faE(faT(approval ? 'f2_next_approval' : 'f2_next_admin')) + '</p>' +
      '<div class="fa-modal-btns"><button class="fa-big f2-close">' + faIco('yes') + '<span>' + faE(faT('f2_done')) + '</span></button></div>';
  } else if (kind === 'wait') {
    const n = (typeof faQueueCache !== 'undefined' ? faQueueCache : []).filter(r => r.status === 'pending').length || 1;
    html = faF2Head('clock', faT('f2_wait'), faT('f2_n_waiting', { n: n }), 'f2-wait') +
      '<p class="f2-next">' + faE(faT('f2_wait_body')) + '</p>' +
      '<div class="fa-modal-btns"><button class="fa-big f2-try">' + faIco('retry') + '<span>' + faE(faT('f2_try')) + '</span></button>' +
      '<button class="fa-big f2-close">' + faIco('next') + '<span>' + faE(faT('f2_keep')) + '</span></button></div>';
  } else {
    // 'bad' (the server refused it) or 'auth' (login expired): a numbered list, each problem with its own fix.
    const probs = faF2Problems(rec, kind);
    const rows = probs.map((pr, i) => '<li><span class="f2-n">' + (i + 1) + '</span><span class="f2-why">' + faE(faErrMsg(pr)) + '</span>' +
      faF2FixBtn(faErrFix(pr), rec) + '</li>').join('');
    html = faF2Head('no', faT(probs.length === 1 ? 'f2_bad_one' : 'f2_bad_n', { n: probs.length }), faT('f2_kept'), 'f2-bad') +
      '<ol class="f2-probs">' + rows + '</ol>' +
      '<div class="fa-modal-btns"><button class="fa-big f2-again">' + faIco('send') + '<span>' + faE(faT('f2_again')) + '</span></button>' +
      '<button class="fa-big f2-close">' + faIco('cancel') + '<span>' + faE(faT('f2_close')) + '</span></button></div>';
  }
  const m = faOpenModal(html, 'fa-sheet fa-f2 fa-f2-' + kind);
  faF2Sheet = m;
  m.querySelectorAll('.f2-close').forEach(b => { b.onclick = faF2Close; });
  const again = m.querySelector('.f2-again');
  if (again) again.onclick = async () => {
    rec.status = 'pending'; rec.error = ''; rec.code = '';
    if (rec.startFixAt) rec.createdAt = Date.now();   // after the Start it was waiting for, so the server sees them in order
    await FAQ.put(rec);
    faSubmitWatch(rec);
    faF2Close();
    faProcessQueue();
  };
  const tryNow = m.querySelector('.f2-try');
  if (tryNow) tryNow.onclick = () => { faF2Close(); faSubmitWatch(rec); faProcessQueue(); };
  m.querySelectorAll('.f2-fix').forEach(b => b.onclick = async () => {
    if (b.disabled) return;
    try { await faF2RunFix(b.dataset.fix, rec, b); } catch (e) { /* keep the sheet; the record is untouched */ }
  });
}
