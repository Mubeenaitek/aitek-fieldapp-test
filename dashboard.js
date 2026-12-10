// ======================================================
// ADMIN DASHBOARD (admin home): what needs attention today
// ======================================================
// One call (fa_admin_dashboard). Every box opens the page that has the
// details. Read-only.

let dashData = null;

const DASH_FUEL = { OVER_TANK: 'more litres than the tank', TOO_FAR: 'km too far for one tank – a fill missing?', KMPL_HIGH: 'km/L unusually high',
  KMPL_LOW: 'km/L unusually low', NO_ODO: 'no odometer', ODO_BACK: 'odometer went back', CAR_GUESSED: 'car not entered (guessed)' };
const DASH_PETTY = { NO_RECEIPT: '📷 no receipt', DUPLICATE: '👯 possible duplicate', HIGH: '📈 unusually high' };
const DASH_REASON = { traffic: '🚗 Traffic', client: '🏢 Client not ready', overran: '⏱️ Previous job overran', car: '⛽ Car / fuel', other: '💬 Other' };

function dashShow() { dashLoad(); }

async function dashLoad() {
  const el = document.getElementById('dashApp');
  if (!el || !faSession || !faIsAdmin()) return;
  if (!dashData) el.innerHTML = '<p class="hint">⏳ Loading…</p>';
  try {
    const r = await callAPI('fa_admin_dashboard', { body: {} });
    if (!r || !r.success) throw new Error((r && r.error) || 'Error');
    dashData = r;
  } catch (e) { el.innerHTML = '<p class="hint">' + (navigator.onLine ? '❌ ' + faE(e.message) : '📴 ' + faE(faT('offline'))) + '</p>'; return; }
  dashRender();
}

function dashGo(tab) {
  if (tab === 'everyone') { faSelectTab('today'); faSwitchView(true); return; }
  faSelectTab(tab);
}

function dashBox(title, tab, body, cls) {
  return '<div class="db-box' + (cls ? ' ' + cls : '') + '"><div class="db-box-head"><h4>' + title + '</h4>' +
    (tab ? '<button type="button" class="db-open" data-go="' + tab + '">Open ›</button>' : '') + '</div>' + body + '</div>';
}

const dashNA = (b) => b && b.error ? '<p class="hint">Not available: ' + faE(b.error) + '</p>' : null;

function dashRender() {
  const el = document.getElementById('dashApp');
  const r = dashData;
  const c = r.crew || {}, j = r.jobs || {}, u = r.unbilled || {}, w = r.waiting || {};
  const attention = (r.changes.count || 0) + (r.changes.missing || 0) + (r.fuel.count || 0) + (r.petty.noReceipt || 0) + (w.deliveryNotes || 0) + (w.cprExpiring || 0) + (w.blockedTasks || 0) + ((r.leave && r.leave.pending) || 0);
  let h = '<div class="db-head"><h3>📊 ' + faE(r.date.split('-').reverse().join('-')) + '</h3><button type="button" class="btn-secondary db-refresh">🔄 Refresh</button></div>' +
    '<div class="pt-strip">' +
    '<div class="pt-ins"><div class="pt-ins-v">▶️ ' + (c.working || 0) + '</div><div class="pt-ins-l">working · ✅ ' + (c.finished || 0) + ' done</div></div>' +
    '<div class="pt-ins' + (c.notStarted ? ' pt-ins-warn' : '') + '"><div class="pt-ins-v">⏳ ' + (c.notStarted || 0) + '</div><div class="pt-ins-l">not started' + (c.absent ? ' · 🚫 ' + c.absent + ' absent' : '') + '</div></div>' +
    '<div class="pt-ins' + (attention ? ' pt-ins-warn' : '') + '"><div class="pt-ins-v">⚠️ ' + attention + '</div><div class="pt-ins-l">need attention</div></div>' +
    '<div class="pt-ins"><div class="pt-ins-v">' + (u.amount !== undefined ? Number(u.amount).toFixed(3) : '–') + '</div><div class="pt-ins-l">BHD unbilled · ' + (u.hours || 0).toFixed(1) + ' h</div></div></div>';

  // Crew today
  h += '<div class="db-grid">' + dashBox('👷 Crew today', 'everyone', dashNA(c) || (c.list.length ? c.list.map(p => {
    const st = { WORKING: '<span class="db-chip work">▶️ working since ' + faE(p.start) + '</span>', FINISHED: '<span class="db-chip ok">✅ ' + faE(p.start) + '–' + faE(p.finish) + '</span>',
      ABSENT: '<span class="db-chip off">🚫 absent</span>', NOT_STARTED: '<span class="db-chip bad">⏳ not started' + (p.planned ? ' (planned ' + faE(p.planned) + ')' : '') + '</span>',
      LEAVE: '<span class="db-chip off">🗓️ on leave</span>', NO_JOB: '<span class="db-chip off">— no job today</span>' }[p.state];
    return '<div class="db-row"><b>' + faE(p.person) + '</b> ' + st + (p.projects.length ? ' <small>' + p.projects.map(faE).join(', ') + '</small>' : '') +
      (p.delayMin ? ' <span class="db-chip warn">+' + p.delayMin + ' min' + (p.reason ? ' · ' + faE(DASH_REASON[p.reason] || p.reason) : '') + '</span>' : '') + '</div>';
  }).join('') : '<p class="hint">No technicians.</p>'));

  // Open jobs today
  h += dashBox('🗓️ Jobs today', 'tasks', dashNA(j) || (j.list.length ? j.list.map(p => '<div class="db-row' + (p.problem ? ' db-bad' : '') + '"><b>' + faE(p.projectId) + '</b> <small>' + faE(faShortName(p.projectId, p.name)) + '</small><br>' +
    '✅ ' + p.done + '/' + p.tasks + (p.problem ? ' · ❌ ' + p.problem : '') + ' · 👷 ' + p.crew.map(faE).join(', ') + '</div>').join('') : '<p class="hint">No jobs today.</p>'));

  // Unbilled hours
  h += dashBox('💰 Unbilled hours this month', 'export', dashNA(u) || ('<div class="db-big">' + (u.hours || 0).toFixed(2) + ' h · BHD ' + Number(u.amount || 0).toFixed(3) + '</div>' +
    '<div class="db-row">✅ ready to export: ' + Number(u.readyHours || 0).toFixed(2) + ' h · BHD ' + Number(u.readyAmount || 0).toFixed(3) + '</div>' +
    (u.problems ? '<div class="db-row db-bad">⚠️ ' + u.problems + ' line(s) to fix first</div>' : '') + '<div class="db-row"><small>📤 ' + (u.exported || 0) + ' already exported</small></div>'));

  // Site Instruction Records waiting for the customer (Sir.js)
  const ch = r.changes;
  const sirSt = { AWAITING_APPROVAL: '📝 Draft e-mailed to you – check and send', SENT: '📤 Sent – waiting for customer' };
  h += dashBox('⚠️ Site changes (SIR) – awaiting customer (' + (ch.count || 0) + ')', 'daily', dashNA(ch) || ((ch.list && ch.list.length ? ch.list.map(x => '<div class="db-row db-sir">' +
      '<b>' + faE(x.sirNo) + '</b> · ' + faE(x.date) + ' ' + faE(x.time) + ' · ' + faE(x.projectId) + ' · ' + faE(x.person) +
      (x.pdfUrl ? ' <a href="' + faE(x.pdfUrl) + '" target="_blank" rel="noopener">📄 PDF</a>' : '') +
      '<br><small>' + faE(sirSt[x.status] || x.status) + (x.description ? ' – ' + faE(x.description.slice(0, 160)) : '') + '</small>' +
      '<div class="db-sir-btns">' + (x.status === 'AWAITING_APPROVAL' ? '<button type="button" data-sir="' + faE(x.sirNo) + '" data-st="SENT">📤 I sent it</button>' : '') +
      '<button type="button" data-sir="' + faE(x.sirNo) + '" data-st="CONFIRMED">✅ Customer confirmed</button>' +
      '<button type="button" data-sir="' + faE(x.sirNo) + '" data-st="REJECTED">❌ Rejected</button>' +
      '<button type="button" data-sir="' + faE(x.sirNo) + '" data-st="CANCELLED">🗑️ Not needed</button></div></div>').join('')
    : '<p class="hint">✅ Nothing waiting.</p>') +
    (ch.missing ? '<div class="db-row"><button type="button" class="db-link db-sir-catch">🛠️ ' + ch.missing + ' site change(s) without a SIR – make them now</button></div>' : '') +
    '<p class="hint">Nothing is ever sent to the customer by the app: you get each SIR by e-mail with a draft text, and send it yourself.</p>'), (ch.count || ch.missing) ? 'db-warn' : '');

  // Leave requests (Leave.js): approve / reject; approved leave goes to the calendar.
  const lv = r.leave || {};
  const lvSt = { PENDING: '<span class="db-chip warn">⏳ waiting</span>', APPROVED: '<span class="db-chip ok">✅ approved</span>', REJECTED: '<span class="db-chip off">✖️ not approved</span>' };
  const lvDay = s => s.split('-').reverse().slice(0, 2).join('/');
  h += dashBox('🗓️ Leave requests' + (lv.pending ? ' – ' + lv.pending + ' waiting' : ''), '', dashNA(lv) || ((lv.requests || []).length ? lv.requests.slice(0, 12).map(x => '<div class="db-row db-leave">' +
      '<b>' + faE(x.person) + '</b> · ' + lvDay(x.from) + (x.to !== x.from ? ' → ' + lvDay(x.to) : '') + ' (' + x.days + ' day' + (x.days > 1 ? 's' : '') + ') · ' + faE(x.reason.toLowerCase()) + ' ' + (lvSt[x.status] || '') +
      (x.note ? '<br><small>📝 ' + faE(x.note) + '</small>' : '') + (x.voiceUrl ? ' <a href="' + faE(x.voiceUrl) + '" target="_blank" rel="noopener">🎤 voice</a>' : '') +
      (x.jobsOnDays && x.jobsOnDays.length && x.status !== 'REJECTED' ? '<br><small class="db-bad">⚠️ already has jobs: ' + x.jobsOnDays.map(faE).join(', ') + (x.status === 'PENDING' ? ' – move them if you approve' : x.status === 'APPROVED' ? ' – move them to someone else' : '') + '</small>' : '') +
      (x.status === 'PENDING' ? '<div class="db-sir-btns"><button type="button" data-leave="' + faE(x.leaveId) + '" data-lst="APPROVED">✅ Approve</button>' +
        '<button type="button" data-leave="' + faE(x.leaveId) + '" data-lst="REJECTED">✖️ Reject</button></div>' :
        (x.decidedBy ? '<br><small>' + faE(x.decidedBy) + ' ' + faE(x.decidedAt) + (x.adminNote ? ' – ' + faE(x.adminNote) : '') + '</small>' : '')) + '</div>').join('')
    : '<p class="hint">No leave requests.</p>'), lv.pending ? 'db-warn' : '');

  // Fuel
  const f = r.fuel;
  h += dashBox('⛽ Fuel – unusual fills (30 days)', 'petrol', dashNA(f) || (f.list.length ? f.list.map(x => '<div class="db-row"><b>' + faE(x.car) + '</b> ' + faE(x.date) + ' · ' +
    x.flags.map(k => faE(DASH_FUEL[k] || k)).join(', ') + (x.kmpl ? ' <small>(' + x.kmpl + ' km/L' + (x.typical ? ', usual ' + x.typical : '') + ')</small>' : '') + '</div>').join('') : '<p class="hint">✅ Nothing unusual.</p>'), f.count ? 'db-warn' : '');

  // Petty
  const p = r.petty;
  h += dashBox('💵 Petty cash this month', 'petty', dashNA(p) || ('<div class="db-row">' + (p.noReceipt ? '<span class="db-chip bad">📷 ' + p.noReceipt + ' without receipt · BHD ' + Number(p.noReceiptBhd).toFixed(3) + '</span>' : '<span class="db-chip ok">📷 all receipts in</span>') +
    (p.duplicate ? ' <span class="db-chip warn">👯 ' + p.duplicate + ' possible duplicate</span>' : '') + (p.high ? ' <span class="db-chip warn">📈 ' + p.high + ' unusually high</span>' : '') + '</div>' +
    p.list.map(x => '<div class="db-row"><b>' + faE(x.date) + '</b> ' + faE(x.person) + ' · ' + faE(x.category) + ' · BHD ' + Number(x.total || 0).toFixed(3) + (x.projectId ? ' · ' + faE(x.projectId) : '') +
      '<br><small>' + x.warnings.map(k => DASH_PETTY[k] || k).join(', ') + '</small></div>').join('')), p.noReceipt || p.duplicate ? 'db-warn' : '');

  // Waiting elsewhere
  h += dashBox('📥 Waiting for you', '', dashNA(w) || ('<button type="button" class="db-link" data-go="goods">📦 Delivery notes to approve: <b>' + (w.deliveryNotes || 0) + '</b></button>' +
    '<button type="button" class="db-link" data-go="admin">🪪 Worker CPRs expiring / expired: <b>' + (w.cprExpiring || 0) + '</b></button>' +
    '<button type="button" class="db-link" data-go="tasks">🚫 Blocked / ❌ tasks: <b>' + (w.blockedTasks || 0) + '</b></button>'));

  // Month per person
  const m = r.month;
  h += dashBox('📅 Hours this month', '', dashNA(m) || ('<table class="fuel-table"><tr><th>Person</th><th>Days</th><th>Hours</th><th>Above 8 h</th></tr>' +
    m.people.map(x => '<tr><td>' + faE(x.person) + '</td><td>' + x.days + '</td><td>' + x.hours.toFixed(1) + '</td><td>' + (x.over8 ? x.over8.toFixed(1) : '–') + '</td></tr>').join('') + '</table>'));
  h += '</div>';
  el.innerHTML = h;
  el.querySelector('.db-refresh').onclick = () => dashLoad();
  el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => dashGo(b.dataset.go));
  el.querySelectorAll('[data-sir]').forEach(b => b.onclick = () => dashSirStatus(b.dataset.sir, b.dataset.st));
  el.querySelectorAll('[data-leave]').forEach(b => b.onclick = () => dashLeaveDecide(b.dataset.leave, b.dataset.lst));
  const cu = el.querySelector('.db-sir-catch');
  if (cu) cu.onclick = async () => {
    cu.disabled = true; cu.textContent = '⏳ Making SIRs…';
    const r = await callAPI('fa_admin_sirCatchUp', { body: {} }).catch(e => ({ error: e.message }));
    faToast(r && r.success ? '✅ ' + r.made.length + ' SIR(s) made' + (r.left ? ', ' + r.left + ' left' : '') : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'err');
    dashLoad();
  };
}

// Leave: approve (goes to the AITEK Jobs calendar, blocks jobs on those days) or reject.
async function dashLeaveDecide(id, st) {
  if (!(await faConfirm(st === 'APPROVED' ? '✅' : '✖️', (st === 'APPROVED' ? 'Approve ' : 'Reject ') + id + '?'))) return;
  const note = await dashAsk('🗒️', 'Note to keep with it (optional)', '', false);
  if (note === null) return;
  const r = await callAPI('fa_admin_leaveDecide', { body: { leaveId: id, status: st, note: note } }).catch(e => ({ error: e.message }));
  faToast(r && r.success ? '✅ ' + id + ' ' + st.toLowerCase() + (r.calendar === 'added' ? ' · 📅 in calendar' : r.calendar ? ' · ⚠️ calendar: ' + r.calendar : '') : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'err');
  dashLoad();
}

// Admin records what happened with the customer (nothing is sent by the app).
async function dashSirStatus(sirNo, st) {
  const label = { SENT: 'Mark ' + sirNo + ' as sent to the customer?', REJECTED: 'Mark ' + sirNo + ' as rejected by the customer?', CANCELLED: 'Mark ' + sirNo + ' as not needed?' }[st];
  let customerRef = '', note = '';
  if (st === 'CONFIRMED') {
    customerRef = await dashAsk('✅', 'Who confirmed ' + sirNo + ', and how?', 'e.g. Ali Hassan – e-mail 12/12', true);
    if (customerRef === null) return;
  } else {
    if (!(await faConfirm('⚠️', label))) return;
    if (st !== 'SENT') { note = await dashAsk('🗒️', 'Reason (optional)', '', false); if (note === null) return; }
  }
  const r = await callAPI('fa_admin_sirStatus', { body: { sirNo: sirNo, status: st, customerRef: customerRef, note: note } }).catch(e => ({ error: e.message }));
  faToast(r && r.success ? '✅ ' + sirNo + ' updated' : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'err');
  dashLoad();
}

// Small text question in the app's own pop-up. null = cancelled.
function dashAsk(icon, text, ph, required) {
  return new Promise(resolve => {
    const m = faOpenModal('<div class="fa-modal-icon">' + icon + '</div><div class="fa-modal-text">' + faE(text) + '</div>' +
      '<input type="text" class="db-ask" maxlength="200" placeholder="' + faE(ph) + '" style="width:100%;font-size:16px;padding:10px;margin:10px 0">' +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>OK</span></button><button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
    const inp = m.querySelector('.db-ask');
    inp.focus();
    m.querySelector('.fa-yes').onclick = () => { const v = inp.value.trim(); if (required && !v) { inp.focus(); return; } faCloseModal(m); resolve(v); };
    m.querySelector('.fa-no').onclick = () => { faCloseModal(m); resolve(null); };
  });
}
