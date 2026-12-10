// ======================================================
// OUTSIDE WORKERS (subcontractor / manpower) on site
// ======================================================
// Site lead: on each project card "👷 Outside workers" -> tick who is here,
// time in / out (big "Now" buttons), add a new worker with CPR photos, and
// "🪪 Site pass" (shows that worker's CPR - every tap is logged on the
// server). Technicians never get CPR data otherwise.
// Admin: workers list (CPR, expiry, rate, status), month reports.

let wkData = null;        // { date, workers, companies, attendance }

const wkKey = () => faStoreKey('fa_workers_' + (faSession ? faSession.name : ''));
const wkNow = () => { const d = new Date(Date.now() + 3 * 3600e3); return d.toISOString().slice(11, 16); }; // Bahrain HH:mm

async function wkLoad() {
  if (navigator.onLine) {
    try { const r = await callAPI('fa_workers_site'); if (r && r.success) { wkData = r; localStorage.setItem(wkKey(), JSON.stringify(r)); } } catch (e) { /* cache */ }
  }
  if (!wkData) { try { wkData = JSON.parse(localStorage.getItem(wkKey()) || 'null'); } catch (e) { wkData = null; } }
  if (wkData && wkData.date !== bahrainToday()) wkData.attendance = [];
  return wkData;
}

// Count for the button on the job card (from the last load).
function wkCountFor(pid) {
  if (!wkData) return 0;
  return wkData.attendance.filter(a => a.projectId === pid && a.timeIn).length;
}

function wkThumbHtml(w, big) {
  return w.thumb ? '<img class="wk-face' + (big ? ' big' : '') + '" src="' + faE(w.thumb) + '" alt="">' : '<span class="wk-face wk-noface' + (big ? ' big' : '') + '">👤</span>';
}

// ---------------- Site screen ----------------
async function wkOpen(pid) {
  const m = faOpenModal('<p class="hint">⏳</p>', 'wk-modal');
  await wkLoad();
  if (!wkData) { m.querySelector('.fa-modal').innerHTML = '<p>📴 ' + faE(faT('offline')) + '</p><button class="fa-big fa-wide fa-pp-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button>';
    m.querySelector('.fa-pp-cancel').onclick = () => faCloseModal(m); return; }
  // Working copy: workerId -> { on, in, out, was }
  const st = {};
  let findQ = '', findMsg = '';
  wkData.workers.forEach(w => { st[w.id] = { on: false, in: '', out: '', was: false }; });
  wkData.attendance.filter(a => a.projectId === pid && a.timeIn).forEach(a => { st[a.workerId] = { on: true, in: a.timeIn, out: a.timeOut, was: true }; });
  const draw = () => {
    const byCo = {};
    wkData.workers.forEach(w => { (byCo[w.company] = byCo[w.company] || []).push(w); });
    const on = Object.values(st).filter(x => x.on).length;
    m.querySelector('.fa-modal').innerHTML = '<h3>👷 ' + faE(faT('wk_title')) + '</h3><p class="hint">' + faE(pid) + ' · ' + faE(bahrainToday()) + '</p>' +
      // Older workers are not in the list: find them by full CPR or mobile.
      '<div class="wk-find"><input class="g-input" id="wkFindQ" type="tel" inputmode="numeric" value="' + faE(findQ) + '" placeholder="🔎 ' + faE(faT('wk_find_ph')) + '" autocomplete="off">' +
      '<button type="button" class="wk-find-btn" aria-label="' + faE(faT('wk_find')) + '">🔎</button></div>' +
      (findMsg ? '<div class="wk-find-msg">' + faE(findMsg) + '</div>' : '') +
      (wkData.workers.length ? Object.keys(byCo).sort().map(co => '<div class="wk-co"><div class="wk-co-name">🏢 ' + faE(co) + '</div>' + byCo[co].map(w => {
        const s = st[w.id];
        return '<div class="wk-row' + (s.on ? ' on' : '') + '" data-id="' + faE(w.id) + '">' +
          '<button type="button" class="wk-tick" data-id="' + faE(w.id) + '">' + wkThumbHtml(w) + '<span class="wk-name"><b>' + faE(w.name) + '</b>' + (w.role ? '<small>' + faE(w.role) + '</small>' : '') + '</span>' +
          '<span class="wk-check">' + (s.on ? '✅' : '⬜') + '</span></button>' +
          (s.on ? '<div class="wk-times"><label>▶️ ' + faE(faT('wk_in')) + ' <input type="time" class="wk-in" data-id="' + faE(w.id) + '" value="' + faE(s.in) + '"></label>' +
            '<button type="button" class="wk-now" data-id="' + faE(w.id) + '" data-k="in">🕐 ' + faE(faT('wk_now')) + '</button>' +
            '<label>⏹️ ' + faE(faT('wk_out')) + ' <input type="time" class="wk-out" data-id="' + faE(w.id) + '" value="' + faE(s.out) + '"></label>' +
            '<button type="button" class="wk-now" data-id="' + faE(w.id) + '" data-k="out">🕐 ' + faE(faT('wk_now')) + '</button></div>' +
            (String(w.id).indexOf('new:') ? '<button type="button" class="fa-link wk-pass" data-id="' + faE(w.id) + '">🪪 ' + faE(faT('wk_pass')) + '</button>' : '') : '') + '</div>';
      }).join('') + '</div>').join('') : '<p class="hint">' + faE(faT('wk_none')) + '</p>') +
      '<div class="wk-allbtns">' + (on ? '<button type="button" class="btn-secondary wk-allnow" data-k="out">⏹️ ' + faE(faT('wk_all_out')) + '</button>' : '') + '</div>' +
      '<button type="button" class="fa-big fa-wide wk-add">➕<span>' + faE(faT('wk_new')) + '</span></button>' +
      '<div class="pt-msg" id="wkMsg"></div>' +
      '<button type="button" class="fa-big fa-wide pt-save wk-save">💾<span>' + faE(faT('g_save')) + (on ? ' (' + on + ')' : '') + '</span></button>' +
      '<button type="button" class="fa-big fa-wide fa-pp-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button>';
    const q = (sel) => m.querySelectorAll(sel);
    q('.wk-tick').forEach(b => b.onclick = () => { const s = st[b.dataset.id]; s.on = !s.on; if (s.on && !s.in) s.in = wkNow(); draw(); });
    q('.wk-in').forEach(i => i.onchange = () => { st[i.dataset.id].in = i.value; });
    q('.wk-out').forEach(i => i.onchange = () => { st[i.dataset.id].out = i.value; });
    q('.wk-now').forEach(b => b.onclick = () => { st[b.dataset.id][b.dataset.k] = wkNow(); draw(); });
    q('.wk-allnow').forEach(b => b.onclick = () => { Object.values(st).forEach(s => { if (s.on && !s.out) s.out = wkNow(); }); draw(); });
    q('.wk-pass').forEach(b => b.onclick = () => wkShowCpr(b.dataset.id, pid));
    const fq = m.querySelector('#wkFindQ');
    fq.oninput = () => { findQ = fq.value; };
    fq.onkeydown = (e) => { if (e.key === 'Enter') m.querySelector('.wk-find-btn').click(); };
    m.querySelector('.wk-find-btn').onclick = async () => {
      const digits = findQ.replace(/\D/g, '');
      if (digits.length < 8) { findMsg = faT('wk_find_short'); draw(); return; }
      if (!navigator.onLine) { findMsg = '📴 ' + faT('offline'); draw(); return; }
      findMsg = '⏳'; draw();
      try {
        const r = await callAPI('fa_worker_find', { body: { q: digits, projectId: pid } });
        if (!r || !r.success) throw new Error((r && r.error) || 'Error');
        const w = r.found.find(x => x.active) || r.found[0];
        if (!w) findMsg = faT('wk_find_none');
        else if (!w.active) findMsg = faT('wk_find_inactive').replace('{name}', w.name);
        else {
          if (!wkData.workers.some(x => x.id === w.id)) wkData.workers.push({ id: w.id, name: w.name, company: w.company, role: w.role, thumb: w.thumb });
          if (!st[w.id] || !st[w.id].on) st[w.id] = Object.assign(st[w.id] || { was: false, out: '' }, { on: true, in: (st[w.id] && st[w.id].in) || wkNow() });
          findMsg = faT('wk_found').replace('{name}', w.name); findQ = '';
        }
      } catch (e) { findMsg = '❌ ' + e.message; }
      draw();
    };
    m.querySelector('.wk-add').onclick = () => wkAddWorker(pid, (w) => { st[w.id] = { on: true, in: wkNow(), out: '', was: false }; draw(); });
    m.querySelector('.fa-pp-cancel').onclick = () => faCloseModal(m);
    m.querySelector('.wk-save').onclick = async () => {
      const entries = [];
      for (const id of Object.keys(st)) {
        const s = st[id];
        const ref = id.indexOf('new:') === 0 ? { workerClientId: id.slice(4) } : { workerId: id };
        if (s.on) {
          if (!s.in) { m.querySelector('#wkMsg').textContent = faT('wk_need_in'); return; }
          entries.push(Object.assign(ref, { timeIn: s.in, timeOut: s.out || '' }));
        } else if (s.was) entries.push(Object.assign(ref, { remove: true }));
      }
      if (!entries.length) { m.querySelector('#wkMsg').textContent = faT('wk_need_tick'); return; }
      // Show it at once; the server copy replaces it on the next load.
      wkData.attendance = wkData.attendance.filter(a => a.projectId !== pid)
        .concat(Object.keys(st).filter(id => st[id].on).map(id => ({ projectId: pid, workerId: id, timeIn: st[id].in, timeOut: st[id].out })));
      localStorage.setItem(wkKey(), JSON.stringify(wkData));
      faCloseModal(m);
      await faEnqueue({ type: 'WORKERS', projectId: pid, date: bahrainToday(), entries: entries }, 'fa_workers_att');
    };
  };
  draw();
}

// New worker from site. CPR front photo is required.
function wkAddWorker(pid, done) {
  const d = { name: '', company: '', other: false, role: '', mobile: '', cprNo: '', front: null, back: null, thumb: '' };
  const m = faOpenModal('', 'wk-modal');
  const draw = () => {
    const cos = (wkData && wkData.companies) || [];
    const ph = (k, label, ok) => '<button type="button" class="fa-big fa-wide g-photo' + (ok ? ' on' : '') + '" data-ph="' + k + '">' + (ok ? '✅📷' : '📷') + '<span>' + faE(label) + '</span></button>';
    m.querySelector('.fa-modal').innerHTML = '<h3>➕ ' + faE(faT('wk_new')) + '</h3>' +
      '<input class="g-input" id="wkName" value="' + faE(d.name) + '" placeholder="' + faE(faT('wk_name')) + '" autocomplete="off">' +
      '<select class="g-select" id="wkCo"><option value="">— ' + faE(faT('wk_company')) + ' —</option>' + cos.map(c => '<option' + (c === d.company && !d.other ? ' selected' : '') + '>' + faE(c) + '</option>').join('') +
      '<option value="__other"' + (d.other ? ' selected' : '') + '>✏️ ' + faE(faT('g_other')) + '</option></select>' +
      (d.other ? '<input class="g-input" id="wkCoOther" value="' + faE(d.company) + '" placeholder="' + faE(faT('wk_company')) + '">' : '') +
      ph('front', faT('wk_cpr_front'), d.front) + ph('back', faT('wk_cpr_back'), d.back) + ph('face', faT('wk_face'), d.thumb) +
      '<input class="g-input" id="wkCpr" inputmode="numeric" value="' + faE(d.cprNo) + '" placeholder="' + faE(faT('wk_cpr_no')) + '" autocomplete="off">' +
      '<input class="g-input" id="wkRole" value="' + faE(d.role) + '" placeholder="' + faE(faT('wk_role')) + '" autocomplete="off">' +
      '<input class="g-input" id="wkMob" type="tel" value="' + faE(d.mobile) + '" placeholder="' + faE(faT('dn_mobile')) + '" autocomplete="off">' +
      '<div class="pt-msg" id="wkAddMsg"></div>' +
      '<button type="button" class="fa-big fa-wide pt-save" id="wkAddSave">💾<span>' + faE(faT('g_save')) + '</span></button>' +
      '<button type="button" class="fa-big fa-wide fa-pp-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button>';
    const v = (id, k) => { const i = m.querySelector('#' + id); if (i) i.oninput = () => { d[k] = i.value; }; };
    v('wkName', 'name'); v('wkCoOther', 'company'); v('wkCpr', 'cprNo'); v('wkRole', 'role'); v('wkMob', 'mobile');
    m.querySelector('#wkCo').onchange = (e) => { d.other = e.target.value === '__other'; d.company = d.other ? '' : e.target.value; draw(); };
    m.querySelectorAll('[data-ph]').forEach(b => b.onclick = async () => {
      const p = await faPickPhoto();
      if (!p) return;
      if (b.dataset.ph === 'face') d.thumb = await wkMakeThumb(p.base64); else d[b.dataset.ph] = p;
      draw();
    });
    m.querySelector('.fa-pp-cancel').onclick = () => faCloseModal(m);
    m.querySelector('#wkAddSave').onclick = async () => {
      const msg = (k) => { m.querySelector('#wkAddMsg').textContent = faT(k); };
      if (!d.name.trim()) return msg('wk_need_name');
      if (!d.company.trim()) return msg('wk_need_company');
      if (!d.front) return msg('wk_need_cpr');
      const rec = await faEnqueue({ type: 'WORKER', projectId: pid, name: d.name.trim(), company: d.company.trim(), role: d.role.trim(), mobile: d.mobile.trim(),
        cprNo: d.cprNo.trim(), cprFront: d.front, cprBack: d.back, thumb: d.thumb, files: [] }, 'fa_worker_add');
      // Usable at once (offline too): the server links it by this clientId.
      const w = { id: 'new:' + rec.clientId, name: d.name.trim(), company: d.company.trim(), role: d.role.trim(), thumb: d.thumb };
      wkData.workers.push(w);
      if (wkData.companies.indexOf(w.company) === -1) wkData.companies.push(w.company);
      faCloseModal(m);
      done(w);
    };
  };
  draw();
}

// Small face photo (~160 px) kept with the worker so the lead recognises him.
function wkMakeThumb(b64) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const s = 160 / Math.max(img.width, img.height);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => resolve('');
    img.src = 'data:image/jpeg;base64,' + b64;
  });
}

// "Show for site pass" - online only, logged by the server.
async function wkShowCpr(id, pid) {
  if (!navigator.onLine) { faToast('📴 ' + faT('offline'), 'warn'); return; }
  if (!(await faConfirm('🪪', faT('wk_pass_q')))) return;
  let r;
  try { r = await callAPI('fa_worker_cpr', { body: { workerId: id, projectId: pid } }); } catch (e) { faToast('📴 ' + faT('offline'), 'warn'); return; }
  if (!r || !r.success) { faToast('❌ ' + ((r && r.error) || 'Error'), 'warn'); return; }
  const m = faOpenModal('<h3>🪪 ' + faE(r.name) + '</h3><p class="hint">' + faE(r.company) + '</p>' +
    '<div class="wk-cprno">' + faE(r.cprNo || '—') + '</div>' + (r.cprExpiry ? '<p>📅 ' + faE(r.cprExpiry) + '</p>' : '') +
    (r.image ? '<img class="wk-cprimg" src="' + r.image + '" alt="">' : '') +
    '<button type="button" class="fa-big fa-wide fa-pp-cancel">✖️<span>' + faE(faT('close')) + '</span></button>', 'wk-modal');
  const close = () => faCloseModal(m);
  m.querySelector('.fa-pp-cancel').onclick = close;
  setTimeout(close, 120000); // never left open on the phone
}

function wkOnQueueChange() {
  if (document.getElementById('tab-today') && document.getElementById('tab-today').classList.contains('active')) wkLoad().then(() => { if (typeof faRenderToday === 'function') faRenderToday(); });
}

// ---------------- Admin ----------------
function wkAdminHtml() {
  return '<h3>👷 Outside workers (subcontractors)</h3>' +
    '<p class="hint">CPR numbers, expiry and photos are admin-only. Technicians see name, company and face photo; a "Site pass" tap shows one CPR and is logged in AuditLog.</p>' +
    '<div id="wkAdminList" class="fa-scope-wrap"><p class="hint">Loading…</p></div>' +
    '<h4>📊 Month report</h4><div class="form-row"><div class="form-group"><input type="month" id="wkMonth" value="' + bahrainToday().slice(0, 7) + '"></div></div>' +
    '<div id="wkReport" class="fa-scope-wrap"><p class="hint">Loading…</p></div>';
}

function wkAdminInit() {
  if (!document.getElementById('wkAdminList')) return;
  wkAdminLoad();
  document.getElementById('wkMonth').onchange = (e) => wkReportLoad(e.target.value);
  wkReportLoad(document.getElementById('wkMonth').value);
}

async function wkAdminLoad() {
  const el = document.getElementById('wkAdminList');
  let r;
  try { r = await callAPI('fa_admin_workers'); } catch (e) { el.innerHTML = '<p class="hint">📴 ' + faE(faT('offline')) + '</p>'; return; }
  if (!r || !r.success) { el.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'Error') + '</p>'; return; }
  if (!r.workers.length) { el.innerHTML = '<p class="hint">No workers yet. Site leads add them from the job card (👷 Outside workers ➕).</p>'; return; }
  const exp = (w) => w.daysLeft === null ? '<span class="car-due">no expiry</span>' : w.daysLeft < 0 ? '<span class="car-due">expired</span>' : w.daysLeft <= 30 ? '<span class="car-due">' + w.daysLeft + ' days</span>' : w.daysLeft + ' days';
  el.innerHTML = '<p class="hint">Default rate when blank: BHD ' + Number(r.defaultRate).toFixed(3) + '/h (Script Property SUBCON_RATE).</p>' +
    '<table class="fuel-table wk-table"><tr><th></th><th>ID / name</th><th>Company</th><th>CPR No</th><th>CPR expiry</th><th>Rate BHD/h</th><th>Status</th><th>Site pass notes</th><th>CPR</th><th></th></tr>' +
    r.workers.map(w => '<tr data-id="' + faE(w.id) + '"><td>' + wkThumbHtml(w) + '</td><td><b>' + faE(w.id) + '</b><br><input class="wk-e" data-k="name" value="' + faE(w.name) + '"><br><input class="wk-e" data-k="mobile" value="' + faE(w.mobile) + '" placeholder="mobile"></td>' +
      '<td><input class="wk-e" data-k="company" value="' + faE(w.company) + '"><br><input class="wk-e" data-k="role" value="' + faE(w.role) + '" placeholder="role"></td>' +
      '<td><input class="wk-e" data-k="cprNo" value="' + faE(w.cprNo) + '" size="10"></td>' +
      '<td><input class="wk-e" type="date" data-k="cprExpiry" value="' + faE(w.cprExpiry) + '"><br><small>' + exp(w) + '</small></td>' +
      '<td><input class="wk-e" type="number" min="0" step="0.001" data-k="rate" value="' + faE(w.rate) + '" placeholder="' + Number(r.defaultRate).toFixed(3) + '" style="width:80px"></td>' +
      '<td><select class="wk-e" data-k="status"><option' + (w.status === 'Active' ? ' selected' : '') + '>Active</option><option' + (w.status === 'Inactive' ? ' selected' : '') + '>Inactive</option></select></td>' +
      '<td><textarea class="wk-e" data-k="sitePass" rows="2">' + faE(w.sitePass) + '</textarea></td>' +
      '<td>' + (w.cprFront ? '<a href="' + faE(w.cprFront) + '" target="_blank" rel="noopener">front</a>' : '') + (w.cprBack ? ' · <a href="' + faE(w.cprBack) + '" target="_blank" rel="noopener">back</a>' : '') + '</td>' +
      '<td><button type="button" class="btn-secondary wk-esave">💾</button></td></tr>').join('') + '</table>';
  el.querySelectorAll('.wk-esave').forEach(b => b.onclick = async () => {
    const tr = b.closest('tr');
    const body = { id: tr.dataset.id };
    tr.querySelectorAll('.wk-e').forEach(i => { body[i.dataset.k] = i.value; });
    b.disabled = true;
    try {
      const s = await callAPI('fa_admin_workerSave', { body: body });
      faToast(s && s.success ? '✅ Saved' : '❌ ' + ((s && s.error) || 'Error'), s && s.success ? 'ok' : 'warn');
    } catch (e) { faToast('📴 ' + faT('offline'), 'warn'); }
    wkAdminLoad();
  });
}

async function wkReportLoad(month) {
  const el = document.getElementById('wkReport');
  el.innerHTML = '<p class="hint">Loading…</p>';
  let r;
  try { r = await callAPI('fa_admin_workersReport', { body: { month: month } }); } catch (e) { el.innerHTML = '<p class="hint">📴</p>'; return; }
  if (!r || !r.success) { el.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'Error') + '</p>'; return; }
  const h = (v) => Number(v).toFixed(2);
  const tot = r.companies.reduce((s, c) => ({ hours: s.hours + c.hours, cost: s.cost + c.cost }), { hours: 0, cost: 0 });
  el.innerHTML =
    '<h4>🏢 Subcontractor hours per company</h4>' + (r.companies.length ? '<table class="fuel-table"><tr><th>Company</th><th>Workers</th><th>Days</th><th>Hours</th><th>Cost BHD</th></tr>' +
      r.companies.map(c => '<tr><td>' + faE(c.company) + '</td><td>' + c.workers + '</td><td>' + c.days + '</td><td>' + h(c.hours) + '</td><td>' + Number(c.cost).toFixed(3) + '</td></tr>').join('') +
      '<tr><td><b>Total</b></td><td></td><td></td><td><b>' + h(tot.hours) + '</b></td><td><b>' + tot.cost.toFixed(3) + '</b></td></tr></table>' : '<p class="hint">No outside workers this month.</p>') +
    '<h4>🏗️ Man-hours per project per day</h4>' + (r.manHours.length ? '<table class="fuel-table"><tr><th>Date</th><th>Project</th><th>AITEK staff h</th><th>Outside h</th><th>Total h</th><th>People</th></tr>' +
      r.manHours.map(x => '<tr><td>' + faE(x.date) + '</td><td>' + faE(x.projectId) + '</td><td>' + h(x.staffHours) + '</td><td>' + h(x.outsideHours) + '</td><td><b>' + h(x.totalHours) + '</b></td><td>' + x.people + '</td></tr>').join('') + '</table>'
      : '<p class="hint">No hours this month.</p>') +
    '<h4>🪪 CPR expiring (30 days) / expired / missing</h4>' + (r.expiries.length ? '<table class="fuel-table"><tr><th>Worker</th><th>Company</th><th>Expiry</th><th></th></tr>' +
      r.expiries.map(x => '<tr><td>' + faE(x.id + ' ' + x.name) + '</td><td>' + faE(x.company) + '</td><td>' + faE(x.cprExpiry || '—') + '</td><td><span class="car-due">' +
        (x.daysLeft === null ? 'no expiry entered' : x.daysLeft < 0 ? 'expired ' + (-x.daysLeft) + ' d ago' : x.daysLeft + ' d left') + '</span></td></tr>').join('') + '</table>'
      : '<p class="hint">✅ All CPRs valid for 30+ days.</p>') +
    '<p class="hint">E-mail alert: run installWorkersTriggers() once in Apps Script (daily 08:00, once per worker and expiry date).</p>';
}
