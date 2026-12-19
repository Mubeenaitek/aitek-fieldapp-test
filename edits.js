// AITEK InstallPro - Admin edits (Phase 5; Edits.js on the server).
// Edit or cancel a Job, edit a Pickup, edit a past record, and read the History of each.
// Admin only: a technician or driver never gets these buttons, this history or any of its data
// (the five routes are admin-only on the server too).
// Every change needs a typed reason (5+ letters). The old value is written to the history first.
// "Notify crew" is not a switch: the people affected are told automatically and the sheet says who.

const ED_MIN = 5;

function edNames() { return (typeof faUsers !== 'undefined' ? faUsers : []).filter(u => u.role !== 'admin').map(u => u.name); }

function edHas(key) { return !!(typeof FA_I18N !== 'undefined' && FA_I18N.en && FA_I18N.en[key]); }

function edFieldLabel(field) {
  const parts = String(field).split('#'), base = parts[0], key = 'ed_f_' + base.replace(/[^A-Za-z_]/g, '');
  const lab = edHas(key) ? faT(key) : base;
  return parts[1] ? lab + ' (' + faT('ed_task_n', { n: parts[1] }) + ')' : lab;
}

function edVal(v) { return v === '' || v === null || v === undefined ? faT('ed_empty') : String(v); }

function edDate(d) {
  if (!d) return '';
  const loc = { ml: 'ml-IN', bn: 'bn-BD' }[faLang()] || 'en-GB';
  try { return new Date(d + 'T12:00:00+03:00').toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return d; }
}

function edHead(ico, title, sub, cls) {
  return '<div class="f2-head ' + cls + '">' + faIco(ico) + '<div><b>' + faE(title) + '</b>' + (sub ? '<small>' + faE(sub) + '</small>' : '') + '</div></div>';
}

function edChips(o) {
  return (o.cancelled ? '<span class="ed-chip ed-chip-cancelled">' + faE(faT('ed_chip_cancelled')) + '</span>' : '') +
    (o.edited && !o.cancelled ? '<span class="ed-chip ed-chip-edited">' + faE(faT('ed_chip_edited')) + '</span>' : '') +
    (o.check ? '<span class="ed-chip ed-chip-check">' + faIco('lock') + faE(faT('ed_chip_check')) + '</span>' : '');
}

function edBtn(act, ico, label, attrs) {
  return '<button type="button" class="fa-big ed-b" data-ed="' + act + '" ' + (attrs || '') + '>' + faIco(ico) + '<span>' + faE(label) + '</span></button>';
}

// ---------- the Jobs block on the Daily page (one row per person's job) ----------
function edJobsHtml(p, date) {
  if (!faIsAdmin() || !p.jobs || !p.jobs.length) return '';
  return '<h4>' + faE(faT('ed_jobs')) + '</h4><div class="ed-jobs">' + p.jobs.map(j =>
    '<div class="ed-job' + (j.cancelled ? ' ed-job-off' : '') + '" data-job="' + faE(j.jobId) + '">' +
    '<div class="ed-job-top"><b>' + faE(j.person) + '</b><span class="ed-time">' + faE([j.start, j.end].filter(Boolean).join(' - ')) + '</span>' + edChips(j) + '</div>' +
    '<div class="ed-job-sub">' + faE(j.tasks.map(t => t.taskNo + '. ' + (t.en || t.ml || t.bn)).join(' · ')) + '</div>' +
    '<div class="ed-btns">' + (j.cancelled ? '' : edBtn('job', 'note', faT('ed_edit'), 'data-id="' + faE(j.jobId) + '"') + edBtn('cancel', 'cancel', faT('ed_cancel_job'), 'data-id="' + faE(j.jobId) + '"')) +
    (j.edited || j.cancelled ? edBtn('hist', 'doc', faT('ed_history'), 'data-table="Jobs" data-id="' + faE(j.jobId) + '"') : '') + '</div></div>').join('') + '</div>';
}

// ---------- shared sheet states ----------
function edSheet(m, html, done) {
  m.querySelector('.fa-modal').innerHTML = html;
  m.querySelectorAll('.ed-done').forEach(b => b.onclick = done);
}
function edSending(m) {
  edSheet(m, edHead('clock', faT('ed_saving'), '', 'f2-wait') + '<div class="dsp-wait" role="status" aria-live="polite"><div class="l3-bars" aria-hidden="true"><i></i><i></i><i></i></div></div>');
}
function edWaitState(m, again, done) {
  edSheet(m, edHead('clock', faT('f2_wait'), '', 'f2-wait') + '<p class="f2-next">' + faE(faT('ed_wait_body')) + '</p>' +
    '<div class="fa-modal-btns"><button type="button" class="fa-big ed-try">' + faIco('retry') + '<span>' + faE(faT('f2_try')) + '</span></button>' +
    '<button type="button" class="fa-big ed-done">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button></div>', done);
  m.querySelector('.ed-try').onclick = again;
}
function edProbHtml(list) {
  return list.length ? '<ol class="f2-probs ed-probs">' + list.map((c, i) => '<li class="' + (c.warn ? 'dsp-warn' : '') + '"><span class="f2-n">' + (i + 1) + '</span><span class="f2-why">' +
    faE(typeof dspCheckText === 'function' ? dspCheckText(c) : faT('dsp_c_' + c.code, c.vars || {})) + '</span></li>').join('') + '</ol>' : '';
}
function edDoneBtn(ico, label) { return '<div class="fa-modal-btns"><button type="button" class="fa-big ed-done">' + faIco(ico) + '<span>' + faE(label) + '</span></button></div>'; }

async function edSend(m, cfg, changes, reason, cid, done) {
  edSending(m);
  let res;
  try { res = await callAPI(cfg.route, { body: Object.assign({}, cfg.base, { changes: changes, reason: reason, clientId: cid }) }); }
  catch (e) { return edWaitState(m, () => edSend(m, cfg, changes, reason, cid, done), done); }
  if (res && res.success) {
    const told = (res.notify || []);
    edSheet(m, edHead('yes', cfg.cancel ? faT('ed_cancel_done') : faT('ed_saved'), '', 'f2-ok') +
      (cfg.cancel ? '' : '<ul class="f2-list">' + (res.changes || []).map(c => '<li>' + faE(edFieldLabel(c.field) + ': ' + edVal(c.old) + ' > ' + edVal(c.new)) + '</li>').join('') + '</ul>') +
      '<p class="f2-next">' + faE(told.length ? faT('ed_told_done', { names: told.join(', ') }) : faT('ed_told_none')) + '</p>' +
      (res.calendarFailed ? '<p class="f2-next ed-warn">' + faE(faT('ed_cal_failed')) + '</p>' : '') + edDoneBtn('yes', faT('f2_done')), done);
    return;
  }
  const probs = (res && res.problems) ? res.problems.filter(c => !c.warn) : [];
  edSheet(m, edHead('no', faT('ed_not_saved'), '', 'f2-bad') + '<ol class="f2-probs"><li><span class="f2-n">1</span><span class="f2-why">' + faE((res && res.error) || faErrMsg({ code: 'ERROR' })) + '</span></li>' +
    probs.map((c, i) => '<li><span class="f2-n">' + (i + 2) + '</span><span class="f2-why">' + faE(typeof dspCheckText === 'function' ? dspCheckText(c) : c.code) + '</span></li>').join('') + '</ol>' + edDoneBtn('cancel', faT('f2_close')), done);
}

// ---------- the editor sheet (job, pickup, record) ----------
// cfg: { title, sub, body, route, base, collect(m) -> changes|null, marks(m), done() }
function edEditor(cfg) {
  const m = faOpenModal('<h3>' + faIco(cfg.ico || 'note') + ' ' + faE(cfg.title) + '</h3>' + (cfg.sub ? '<p class="hint">' + faE(cfg.sub) + '</p>' : '') +
    '<div class="ed-form">' + cfg.body + '</div><div class="ed-live" aria-live="polite"></div>' +
    '<label class="tr-lbl" for="edWhy" id="edWhyL">' + faE(faT('ed_why')) + '</label><input type="text" id="edWhy" class="tr-in" maxlength="300" autocomplete="off" placeholder="' + faE(faT('ed_why_hint')) + '">' +
    '<div class="fa-modal-btns"><button type="button" class="fa-big ed-go" disabled>' + faIco('save') + '<span>' + faE(faT('ed_save')) + '</span></button>' +
    '<button type="button" class="fa-big ed-no">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button></div>', 'fa-sheet fa-ed');
  const q = s => m.querySelector(s), cid = faUid();
  let timer = 0, seq = 0, last = null, busy = false;
  const done = () => { faCloseModal(m); if (cfg.done) cfg.done(); };
  function paint() {
    const why = q('#edWhy').value.trim(), pv = last && last.pv, live = q('.ed-live'), go = q('.ed-go');
    const probs = pv && pv.problems ? pv.problems : [];
    const blocked = !!pv && (!pv.success || probs.some(c => c.block));
    const over = probs.some(c => !c.block && !c.warn);
    q('#edWhyL').textContent = over ? faT('ed_why_over') : faT('ed_why');
    let h = '';
    if (!last) h = busy ? '' : '<p class="hint">' + faE(faT('ed_nothing')) + '</p>';
    else if (!pv) h = '<p class="hint">' + faE(faT('ed_wait_body')) + '</p>';
    else {
      if (!pv.success && !probs.length) h += '<p class="dsp-block">' + faIco('lock') + '<span>' + faE(pv.error || faErrMsg({ code: 'ERROR' })) + '</span></p>';
      if (probs.length) h += '<h4 class="dsp-h4">' + faE(faT('ed_checks')) + '</h4>' + edProbHtml(probs);
      if (blocked) h += '<p class="dsp-block">' + faIco('lock') + '<span>' + faE(faT('ed_blocked')) + '</span></p>';
      if (pv.success) {
        if (pv.locked) h += '<p class="ed-locked">' + faIco('lock') + '<span>' + faE(faT('ed_locked')) + '</span></p>';
        if (pv.repend) h += '<p class="ed-note">' + faIco('clock') + '<span>' + faE(faT('ed_repend')) + '</span></p>';
        h += '<p class="ed-note">' + faIco('send') + '<span>' + faE((pv.notify || []).length ? faT('ed_told', { names: pv.notify.join(', ') }) : faT('ed_told_none')) + '</span></p>';
      }
    }
    live.innerHTML = h;
    go.disabled = !(last && pv && pv.success && !blocked && why.length >= ED_MIN);
  }
  async function run() {
    const changes = cfg.collect(m); cfg.marks(m);
    if (!changes || !Object.keys(changes).length) { last = null; busy = false; paint(); return; }
    const my = ++seq; busy = true; let pv = null;
    try { pv = await callAPI(cfg.route, { body: Object.assign({}, cfg.base, { preview: true, changes: changes }) }); } catch (e) { pv = null; }
    if (my !== seq) return;
    busy = false; last = { changes: changes, pv: pv }; paint();
  }
  const touch = () => { clearTimeout(timer); const c = cfg.collect(m); cfg.marks(m); if (!c || !Object.keys(c).length) { seq++; last = null; busy = false; paint(); return; } busy = true; last = null; paint(); timer = setTimeout(run, 300); };
  m.querySelectorAll('.ed-form input, .ed-form select, .ed-form textarea').forEach(el => { el.oninput = touch; el.onchange = touch; });
  q('#edWhy').oninput = paint;
  q('.ed-no').onclick = () => faCloseModal(m);
  q('.ed-go').onclick = () => { if (last && last.pv && last.pv.success) edSend(m, cfg, last.changes, q('#edWhy').value.trim(), cid, done); };
  cfg.marks(m); paint();
  return m;
}

const edSel = (id, label, opts, cur, attrs) => '<label class="tr-lbl">' + faE(label) + '<select id="' + id + '" class="tr-in"' + (attrs || '') + '>' + opts.map(o =>
  '<option value="' + faE(o.v) + '"' + (o.v === cur ? ' selected' : '') + '>' + faE(o.t) + '</option>').join('') + '</select><small class="ed-was" data-was="' + id + '"></small></label>';
const edIn = (id, label, type, val, attrs) => '<label class="tr-lbl">' + faE(label) + '<input type="' + type + '" id="' + id + '" class="tr-in" value="' + faE(val) + '" autocomplete="off"' + (attrs || '') + '><small class="ed-was" data-was="' + id + '"></small></label>';

function edMark(m, id, now, was) {
  const el = m.querySelector('[data-was="' + id + '"]');
  if (el) el.textContent = String(now) !== String(was) ? faT('ed_was', { v: edVal(was) }) : '';
}

// ---------- JOB ----------
function edJobOpen(jobId, projectId, date, done) {
  const j = ((typeof dailyData !== 'undefined' && dailyData && dailyData.projects) || []).reduce((a, p) => a || (p.jobs || []).find(x => x.jobId === jobId), null);
  if (!j) return;
  const names = edNames();
  const body = edSel('edPerson', faT('ed_person'), names.map(n => ({ v: n, t: n })), j.person) + edIn('edDate', faT('ed_date'), 'date', date) +
    edIn('edStart', faT('ed_start'), 'time', j.start || '') + edIn('edEnd', faT('ed_end'), 'time', j.end || '') +
    '<h4 class="dsp-h4">' + faE(faT('ed_tasks')) + '</h4>' + j.tasks.map(t => '<div class="ed-task" data-n="' + t.taskNo + '"><b>' + faE(faT('ed_task_n', { n: t.taskNo })) + '</b>' +
      ['en', 'ml', 'bn'].map(l => edIn('edT' + l + t.taskNo, faT('ed_lang_' + l), 'text', t[l] || '', ' maxlength="500"')).join('') +
      '<label class="tr-opt"><input type="checkbox" id="edP' + t.taskNo + '"' + (t.photo ? ' checked' : '') + '><span>' + faE(faT('ed_photo')) + '</span></label><small class="ed-was" data-was="edP' + t.taskNo + '"></small></div>').join('') +
    edSel('edAdd', faT('ed_add_person'), [{ v: '', t: faT('ed_none') }].concat(names.filter(n => n !== j.person).map(n => ({ v: n, t: n }))), '');
  const v = (m, id) => m.querySelector('#' + id).value;
  edEditor({ title: faT('ed_job_title'), sub: j.person + ' · ' + edDate(date) + ' · ' + projectId, ico: 'note', body: body, route: 'fa_admin_jobEdit', base: { jobId: jobId }, done: done,
    collect: (m) => {
      const c = {};
      if (v(m, 'edPerson') !== j.person) c.assignedTo = v(m, 'edPerson');
      if (v(m, 'edDate') && v(m, 'edDate') !== date) c.date = v(m, 'edDate');
      if (v(m, 'edStart') !== (j.start || '')) c.start = v(m, 'edStart');
      if (v(m, 'edEnd') !== (j.end || '')) c.end = v(m, 'edEnd');
      const tasks = [];
      j.tasks.forEach(t => {
        const o = { taskNo: t.taskNo };
        ['en', 'ml', 'bn'].forEach(l => { const x = v(m, 'edT' + l + t.taskNo); if (x !== (t[l] || '')) o[l] = x; });
        const ph = m.querySelector('#edP' + t.taskNo).checked; if (ph !== !!t.photo) o.photo = ph;
        if (Object.keys(o).length > 1) tasks.push(o);
      });
      if (tasks.length) c.tasks = tasks;
      if (v(m, 'edAdd')) c.addPersons = [v(m, 'edAdd')];
      return c;
    },
    marks: (m) => {
      edMark(m, 'edPerson', v(m, 'edPerson'), j.person); edMark(m, 'edDate', v(m, 'edDate'), date); edMark(m, 'edStart', v(m, 'edStart'), j.start || ''); edMark(m, 'edEnd', v(m, 'edEnd'), j.end || '');
      j.tasks.forEach(t => {
        ['en', 'ml', 'bn'].forEach(l => edMark(m, 'edT' + l + t.taskNo, v(m, 'edT' + l + t.taskNo), t[l] || ''));
        edMark(m, 'edP' + t.taskNo, m.querySelector('#edP' + t.taskNo).checked, !!t.photo);
      });
    } });
}

// ---------- CANCEL JOB ----------
async function edCancelOpen(jobId, done) {
  const j = ((typeof dailyData !== 'undefined' && dailyData && dailyData.projects) || []).reduce((a, p) => a || (p.jobs || []).find(x => x.jobId === jobId), null);
  if (!j) return;
  const m = faOpenModal('<h3>' + faIco('cancel') + ' ' + faE(faT('ed_cancel_q')) + '</h3><p class="hint">' + faE(j.person + ' · ' + (j.tasks.length ? j.tasks.map(t => t.en || t.ml || t.bn).join(', ') : '')) + '</p>' +
    '<p class="ed-note">' + faIco('doc') + '<span>' + faE(faT('ed_cancel_note')) + '</span></p><div class="ed-live" aria-live="polite">' + faSkeleton(1) + '</div>' +
    '<label class="tr-lbl" for="edWhy">' + faE(faT('ed_why')) + '</label><input type="text" id="edWhy" class="tr-in" maxlength="300" autocomplete="off" placeholder="' + faE(faT('ed_why_hint')) + '">' +
    '<div class="fa-modal-btns"><button type="button" class="fa-big ed-go" disabled>' + faIco('cancel') + '<span>' + faE(faT('ed_cancel_go')) + '</span></button>' +
    '<button type="button" class="fa-big ed-no">' + faIco('back') + '<span>' + faE(faT('ed_cancel_keep')) + '</span></button></div>', 'fa-sheet fa-ed');
  const q = s => m.querySelector(s), cid = faUid(); let pv = null;
  const fin = () => { faCloseModal(m); if (done) done(); };
  const paint = () => { q('.ed-go').disabled = !(pv && pv.success && q('#edWhy').value.trim().length >= ED_MIN); };
  q('.ed-no').onclick = () => faCloseModal(m);
  q('#edWhy').oninput = paint;
  q('.ed-go').onclick = () => edSend(m, { route: 'fa_admin_jobCancel', base: { jobId: jobId }, cancel: true }, {}, q('#edWhy').value.trim(), cid, fin);
  try { pv = await callAPI('fa_admin_jobCancel', { body: { jobId: jobId, preview: true } }); } catch (e) { pv = null; }
  q('.ed-live').innerHTML = !pv ? '<p class="hint">' + faE(faT('ed_wait_body')) + '</p>' : !pv.success ? '<p class="dsp-block">' + faIco('lock') + '<span>' + faE(pv.error) + '</span></p>' :
    '<p class="ed-note">' + faIco('send') + '<span>' + faE(pv.notify.length ? faT('ed_told', { names: pv.notify.join(', ') }) : faT('ed_told_none')) + '</span></p>' + (pv.locked ? '<p class="ed-locked">' + faIco('lock') + '<span>' + faE(faT('ed_locked')) + '</span></p>' : '');
  paint();
}

// ---------- PICKUP ----------
function edPickupOpen(row, done) {
  const names = edNames(), cur = { date: row.date, time: row.time, place: row.place, driver: row.driver, passengers: row.passengers.slice(), car: row.car || '', bringNote: row.bringNote || '' };
  const body = edIn('edpDate', faT('tr_date'), 'date', cur.date) + edIn('edpTime', faT('tr_time'), 'time', cur.time) + edIn('edpPlace', faT('tr_place_l'), 'text', cur.place, ' maxlength="120"') +
    edSel('edpDriver', faT('tr_driver_l'), names.map(n => ({ v: n, t: n })), cur.driver) +
    '<div class="tr-lbl">' + faE(faT('tr_people_l')) + '<div class="tr-pax">' + names.map(n => '<label class="tr-opt"><input type="checkbox" class="edpPax" value="' + faE(n) + '"' + (cur.passengers.indexOf(n) !== -1 ? ' checked' : '') + '><span>' + faE(n) + '</span></label>').join('') + '</div><small class="ed-was" data-was="edpPax"></small></div>' +
    edIn('edpBring', faT('tr_bring_l'), 'text', cur.bringNote, ' maxlength="300"') + edIn('edpCar', faT('tr_car_l'), 'text', cur.car, ' maxlength="60"');
  const v = (m, id) => m.querySelector('#' + id).value.trim();
  const pax = (m) => [...m.querySelectorAll('.edpPax:checked')].map(x => x.value).filter(n => n !== v(m, 'edpDriver'));
  const was = cur.passengers.filter(n => n !== cur.driver);
  edEditor({ title: faT('ed_pickup_title'), sub: edDate(cur.date) + ' · ' + cur.time + ' · ' + row.projectId, ico: 'transport', body: body, route: 'fa_admin_pickupEdit', base: { transportId: row.transportId }, done: done,
    collect: (m) => {
      const c = {};
      if (v(m, 'edpDate') && v(m, 'edpDate') !== cur.date) c.date = v(m, 'edpDate');
      if (v(m, 'edpTime') && v(m, 'edpTime') !== cur.time) c.time = v(m, 'edpTime');
      if (v(m, 'edpPlace') !== cur.place) c.place = v(m, 'edpPlace');
      if (v(m, 'edpDriver') !== cur.driver) c.driver = v(m, 'edpDriver');
      if (pax(m).slice().sort().join() !== was.slice().sort().join()) c.passengers = pax(m);
      if (v(m, 'edpBring') !== cur.bringNote) c.bringNote = v(m, 'edpBring');
      if (v(m, 'edpCar') !== cur.car) c.car = v(m, 'edpCar');
      return c;
    },
    marks: (m) => {
      edMark(m, 'edpDate', v(m, 'edpDate'), cur.date); edMark(m, 'edpTime', v(m, 'edpTime'), cur.time); edMark(m, 'edpPlace', v(m, 'edpPlace'), cur.place); edMark(m, 'edpDriver', v(m, 'edpDriver'), cur.driver);
      edMark(m, 'edpPax', pax(m).slice().sort().join(', '), was.slice().sort().join(', ')); edMark(m, 'edpBring', v(m, 'edpBring'), cur.bringNote); edMark(m, 'edpCar', v(m, 'edpCar'), cur.car);
    } });
}

// ---------- PAST RECORD (petty cash entry) ----------
function edRecordOpen(spec, done) {
  // spec: { table, recordId, title, sub, fields: [{ key, label, value }] }
  const body = spec.fields.map((f, i) => edIn('edr' + i, f.label, 'text', f.value || '', ' maxlength="500"')).join('');
  const v = (m, i) => m.querySelector('#edr' + i).value.trim();
  edEditor({ title: spec.title, sub: spec.sub, ico: 'note', body: body, route: 'fa_admin_recordEdit', base: { table: spec.table, recordId: spec.recordId }, done: done,
    collect: (m) => { const c = {}; spec.fields.forEach((f, i) => { if (v(m, i) !== (f.value || '')) c[f.key] = v(m, i); }); return c; },
    marks: (m) => spec.fields.forEach((f, i) => edMark(m, 'edr' + i, v(m, i), f.value || '')) });
}

// ---------- HISTORY (read only) ----------
async function edHistoryOpen(table, recordId) {
  const m = faOpenModal('<h3>' + faIco('doc') + ' ' + faE(faT('ed_hist_title')) + '</h3><p class="hint">' + faE(recordId) + '</p><div class="ed-live">' + faSkeleton(2) + '</div>' +
    '<p class="hint">' + faE(faT('ed_hist_readonly')) + '</p><div class="fa-modal-btns"><button type="button" class="fa-big ed-no">' + faIco('cancel') + '<span>' + faE(faT('f2_close')) + '</span></button></div>', 'fa-sheet fa-ed');
  m.querySelector('.ed-no').onclick = () => faCloseModal(m);
  let r = null;
  try { r = await callAPI('fa_admin_editHistory', { body: { table: table, recordId: recordId } }); } catch (e) { r = null; }
  const box = m.querySelector('.ed-live');
  if (!r || !r.success) { box.innerHTML = '<p class="hint">' + faE(faT('ed_wait_body')) + '</p>'; return; }
  if (!r.rows.length) { box.innerHTML = '<p class="hint">' + faE(faT('ed_hist_none')) + '</p>'; return; }
  box.innerHTML = r.rows.map(x => '<div class="ed-h">' +
    '<div class="ed-h-top"><b>' + faE(edFieldLabel(x.field)) + '</b>' + (x.flag === 'LOCKED_OVERRIDE' ? '<span class="ed-chip ed-chip-check">' + faIco('lock') + faE(faT('ed_chip_check')) + '</span>' : '') + '</div>' +
    '<div class="ed-h-sub">' + faE(faT('ed_hist_by', { name: x.by, at: x.at })) + '</div>' +
    (x.field === 'EDIT_NOT_APPLIED' ? '<div class="ed-h-line">' + faE(x.new) + '</div>' : '<div class="ed-h-line"><span>' + faE(faT('ed_hist_old')) + '</span><b>' + faE(edVal(x.old)) + '</b></div><div class="ed-h-line"><span>' + faE(faT('ed_hist_new')) + '</span><b>' + faE(edVal(x.new)) + '</b></div>') +
    '<div class="ed-h-line"><span>' + faE(faT('ed_hist_reason')) + '</span><b>' + faE(x.reason) + '</b></div></div>').join('');
}

// ---------- one click handler for every Edit / Cancel / History button ----------
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('[data-ed]');
  if (!b || typeof faIsAdmin !== 'function' || !faIsAdmin()) return;
  const a = b.dataset.ed, id = b.dataset.id;
  const reloadDaily = () => { if (typeof dailyLoad === 'function') dailyLoad(); };
  if (a === 'job') { const p = dailyData.projects.find(x => (x.jobs || []).some(j => j.jobId === id)); edJobOpen(id, p.projectId, dailyData.date, reloadDaily); }
  else if (a === 'cancel') edCancelOpen(id, reloadDaily);
  else if (a === 'hist') edHistoryOpen(b.dataset.table, id);
  else if (a === 'pk') { const row = (typeof trAdm !== 'undefined' && trAdm ? trAdm.rows : []).find(x => x.transportId === id); if (row) edPickupOpen(row, () => trLoadAdmin()); }
  else if (a === 'pet') {
    const x = ((typeof pettySum !== 'undefined' && pettySum && pettySum.recent) || []).find(r => r.pettyId === id); if (!x) return;
    edRecordOpen({ table: 'PettyCash_Entries', recordId: id, title: faT('ed_record_title'), sub: x.day + ' · ' + (x.projectId || ''), fields: [
      { key: 'Description', label: faT('ed_f_Description'), value: x.description }, { key: 'ProjectID', label: faT('ed_f_ProjectID'), value: x.projectIdRaw },
      { key: 'Supplier (if any)', label: faT('ed_f_Supplier'), value: x.supplier }, { key: 'Additional Notes', label: faT('ed_f_Notes'), value: x.notes }] }, () => { if (typeof pettyLoad === 'function') pettyLoad(); });
  }
});
