// ======================================================
// ADMIN DASHBOARD (admin home): what needs attention today
// ======================================================
// One call (fa_admin_dashboard). Every box opens the page that has the
// details. Read-only.

let dashData = null;
let dashSaved = '';   // '' = fresh numbers; otherwise when the copy on screen was saved (old numbers)
let dashFailed = false;

const dashKey = () => faStoreKey('fa_dash_' + faSession.name);

const DASH_FUEL = { OVER_TANK: 'more litres than the tank', TOO_FAR: 'km too far for one tank – a fill missing?', KMPL_HIGH: 'km/L unusually high',
  KMPL_LOW: 'km/L unusually low', NO_ODO: 'no odometer', ODO_BACK: 'odometer went back', CAR_GUESSED: 'car not entered (guessed)' };
const DASH_PETTY = { NO_RECEIPT: '📷 no receipt', DUPLICATE: '👯 possible duplicate', HIGH: '📈 unusually high' };
const DASH_REASON = { traffic: '🚗 Traffic', client: '🏢 Client not ready', overran: '⏱️ Previous job overran', car: '⛽ Car / fuel', other: '💬 Other' };

function dashShow() { dashLoad(); }

// The last dashboard kept on this device shows at once; the server answer replaces it when it arrives.
async function dashLoad() {
  const el = document.getElementById('dashApp');
  if (!el || !faSession || !faIsAdmin()) return;
  dashFailed = false;
  if (!dashData) {
    try {
      const c = JSON.parse(localStorage.getItem(dashKey()) || 'null');
      if (c) { dashData = c.data; dashSaved = c.at; dashRender(); dashBadges(dashData); }
    } catch (e) { dashData = null; dashSaved = ''; }   // unreadable copy: wait for the server
    if (!dashData) el.innerHTML = '<p class="hint">⏳ Loading…</p>';
  }
  let r;
  try {
    r = await callAPI('fa_admin_dashboard', { body: {} });
    if (!r || !r.success) throw new Error((r && r.error) || 'Error');
  } catch (e) {
    if (dashData && dashSaved) { dashFailed = true; dashRender(); return; }
    el.innerHTML = '<p class="hint">' + (navigator.onLine ? '❌ ' + faE(e.message) : '📴 ' + faE(faT('offline'))) + '</p>'; return;
  }
  if (!faSession) return;   // signed out while waiting
  dashData = r; dashSaved = '';
  try { localStorage.setItem(dashKey(), JSON.stringify({ at: new Date().toISOString(), data: r })); } catch (e) { /* storage full */ }
  dashBadges(r);
  const open = document.getElementById('dbBillProj'), pid = open ? open.value : '';
  dashRender();
  const again = document.getElementById('dbBillProj');   // keep the project the admin had opened
  if (pid && again) { again.value = pid; dashBilling(pid); }
}

function dashSavedHtml() {
  if (!dashSaved) return '';
  const t = new Date(dashSaved).toLocaleString('en-GB', { timeZone: 'Asia/Bahrain', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return '<p class="hint db-saved" role="status">' + faIco('clock') + ' ' + faE(faT(dashFailed ? 'db_saved_old' : 'db_saved_updating', { t: t })) + '</p>';
}

// Tab badges from the dashboard numbers (admin). ! = needs a look, number = waiting.
function dashBadges(r) {
  if (typeof faBadgeSet !== 'function') return;
  const n = (v) => (typeof v === 'number' ? v : 0);
  faBadgeSet('dash', r.jobs && n(r.jobs.problems) ? '!' : '');
  faBadgeSet('admin', r.leave ? n(r.leave.pending) : 0);
  faBadgeSet('goods', r.waiting ? n(r.waiting.deliveryNotes) : 0);
  faBadgeSet('tasks', r.waiting && n(r.waiting.blockedTasks) ? '!' : '');
  faBadgeSet('petty', r.petty && n(r.petty.noReceipt) ? '!' : 'ok');
  faBadgeSet('petrol', r.fuel && n(r.fuel.count) ? '!' : '');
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

// Closed without a Finish (Closing.js): the admin enters the real time, with a reason.
function dashFinishHtml(list) {
  if (!list || !list.length) return '';
  return '<div class="db-finish"><h3>' + faIco('clock') + '<span>' + faE(faT('cl_need_title')) + '</span></h3>' + list.map(x =>
    '<div class="db-fin-row"><div><b>' + faE(x.person) + '</b> · ' + faE(x.projectId) + '<br><small>' + faE(x.date) + ' · ' + faE(faT('cl_row', { s: x.started, name: x.closedBy, t: x.closedAt })) + '</small></div>' +
    '<button type="button" class="btn-secondary db-fin-btn" data-id="' + faE(x.id) + '">' + faE(faT('cl_enter')) + '</button></div>').join('') + '</div>';
}
function dashFinishSheet(row) {
  const m = faOpenModal('<h3>' + faIco('clock') + ' ' + faE(row.person) + ' · ' + faE(row.projectId) + '</h3>' +
    '<label class="tr-lbl">' + faE(faT('cl_date')) + '<input type="date" class="tr-in cl-date" value="' + faE(row.date) + '"></label>' +
    '<label class="tr-lbl">' + faE(faT('cl_time')) + '<input type="time" class="tr-in cl-time"></label>' +
    '<label class="tr-lbl">' + faE(faT('tr_fix_why')) + '<input type="text" class="tr-in cl-why" maxlength="200" autocomplete="off"></label>' +
    '<div class="fa-modal-btns"><button class="fa-big tr-go" disabled>' + faIco('yes') + '<span>' + faE(faT('cl_enter')) + '</span></button>' +
    '<button class="fa-big tr-no">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button></div>', 'fa-sheet');
  const go = m.querySelector('.tr-go'), d = m.querySelector('.cl-date'), t = m.querySelector('.cl-time'), w = m.querySelector('.cl-why'), clientId = faUid();
  d.oninput = t.oninput = w.oninput = () => { go.disabled = !(d.value && t.value && w.value.trim().length >= 5); };
  m.querySelector('.tr-no').onclick = () => faCloseModal(m);
  go.onclick = async () => {
    go.disabled = true;
    let res;
    try { res = await callAPI('fa_admin_finishEnter', { body: { id: row.id, date: d.value, time: t.value, reason: w.value.trim(), clientId: clientId } }); } catch (e) { res = null; }
    if (!res || !res.success) { faToast(res ? faErrMsg(res) : faT('offline'), 'bad'); go.disabled = false; return; }
    faCloseModal(m); faToast(faT('tr_saved')); dashLoad();
  };
}

function dashRender() {
  const el = document.getElementById('dashApp');
  const r = dashData;
  const c = r.crew || {}, j = r.jobs || {}, u = r.unbilled || {}, w = r.waiting || {};
  const attention = (r.changes.count || 0) + (r.changes.missing || 0) + (r.fuel.count || 0) + (r.petty.noReceipt || 0) + (w.deliveryNotes || 0) + (w.cprExpiring || 0) + (w.blockedTasks || 0) + ((r.leave && r.leave.pending) || 0) + ((r.reports && r.reports.overdue) || 0) + ((r.voice && r.voice.checkCount) || 0);
  let h = dashSavedHtml() + faGoLiveHtml(r.goLive) + dashFinishHtml(r.finishNeeded) + '<div class="db-head"><h3>📊 ' + faE(r.date.split('-').reverse().join('-')) + '</h3><button type="button" class="btn-secondary db-refresh">🔄 Refresh</button></div>' +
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

  // Pick lists: ready for site, purchase list, ♻️ to approve (pick.js)
  if (typeof pkAdminBoxHtml === 'function') h += pkAdminBoxHtml(r.picks);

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

  // Service reports: invoice-ready (mark invoiced – nothing goes to Manager.io from here) and pending items
  const sr = r.reports || {};
  const srWait = { MAIN_CONTRACTOR: '🏗️ main contractor', CUSTOMER: '🏢 customer', SUPPLIER: '📦 supplier', OTHER_TRADE: '🔌 other trade', AITEK: '🛠️ AITEK' };
  const srSt = { COMPLETED: '✅ completed', READY_HANDOVER: '🤝 ready for handover', PENDING_ITEMS: '📌 with pending items', ON_HOLD: '⏸️ on hold', REVISIT: '🔁 revisit', IN_PROGRESS: '📈 in progress' };
  const srBill = { CALLOUT: 'call-out', PER_HOUR: 'per hour', PER_DAY: 'per day', FIXED: 'fixed scope', AMC: 'AMC (no charge)' };
  const srKind = { SERVICE: '📋', PROGRESS: '📈', FINAL: '🏁', TIMESHEET: '🕒' };
  h += dashBox('🧾 Invoice-ready (' + (sr.readyCount || 0) + ')', '', dashNA(sr) || ((sr.ready || []).length ? sr.ready.map(x => '<div class="db-row">' + srKind[x.kind] + ' <b>' + faE(x.srNo) + '</b> ' + faE(x.projectId) +
      ' · ' + faE(x.to.split('-').reverse().join('/')) + (x.status ? ' · ' + (srSt[x.status] || faE(x.status)) : '') + ' · ' + faE(srBill[x.billingType] || x.billingType) +
      ' · <b>' + (x.amount === null ? '<span class="db-chip bad">no rate</span>' : 'BHD ' + x.amount.toFixed(3)) + '</b>' + (x.cost !== null && x.amount !== null ? ' <small>(cost ' + x.cost.toFixed(3) + ')</small>' : '') +
      '<div class="db-btns"><button type="button" class="btn-secondary" data-srpdf="' + faE(x.srNo) + '" data-which="internal">📄 Internal</button>' +
      '<button type="button" class="btn-secondary" data-srpdf="' + faE(x.srNo) + '" data-which="">📤 Customer copy</button>' +
      '<button type="button" class="btn-secondary" data-srinv="' + faE(x.srNo) + '">🧾 Invoiced</button>' +
      '<button type="button" class="btn-secondary" data-srnb="' + faE(x.srNo) + '">🚫 Not billable</button></div></div>').join('')
    : '<p class="hint">Nothing waiting to be invoiced.</p>') + '<p class="hint">Make the invoice in Manager.io yourself, then press 🧾 Invoiced.</p>', sr.readyCount ? 'db-warn' : '');
  h += dashBox('📌 Pending items to follow up (' + (sr.pendingCount || 0) + ')', '', dashNA(sr) || ((sr.pending || []).length ? sr.pending.map(x => '<div class="db-row">' + (x.overdue ? '<span class="db-chip bad">overdue</span> ' : '') +
      '<b>' + faE(x.projectId) + '</b> ' + (srWait[x.waitingOn] || faE(x.waitingOn)) + ': ' + faE(x.text || '') + (x.voiceUrl ? ' <a href="' + faE(x.voiceUrl) + '" target="_blank" rel="noopener">🎤 voice</a>' : '') +
      '<br><small>' + faE(x.srNo) + ' · ' + faE(x.by) + (x.expected ? ' · expected ' + faE(x.expected.split('-').reverse().join('/')) : ' · no date, ' + x.age + ' day(s)') + '</small>' +
      '<div class="db-btns"><button type="button" class="btn-secondary" data-srclose="' + faE(x.itemId) + '">✅ Done – close</button></div></div>').join('')
    : '<p class="hint">✅ No open items.</p>'), sr.overdue ? 'db-warn' : '');
  // Voice notes (Gemini): listen to the CHECK ones, correct the English if needed
  const vc = r.voice || {};
  const vSrc = { EVENT: '📋 job', LEAVE: '🗓️ leave', PETTY: '💰 petty', GOODS: '📦 goods', SR_PENDING: '📌 pending item' };
  h += dashBox('🎤 Voice notes – check (' + (vc.checkCount || 0) + ')', '', dashNA(vc) || (
    (vc.keySet ? '' : '<p class="db-chip bad">⚠️ GEMINI_API_KEY is not set in Script Properties – voice notes wait untranslated.' + ((vc.keyNames || []).length ? ' Found instead: ' + vc.keyNames.map(faE).join(', ') : ' No property with a similar name.') + '</p>') +
    '<div class="db-row"><small>' + (vc.done || 0) + ' translated · ' + (vc.pending || 0) + ' waiting · ' + (vc.failedCount || 0) + ' failed' + (vc.model ? ' · ' + faE(vc.model) : '') + '</small>' +
    ' <button type="button" class="btn-secondary db-voice-run">🔄 Translate now</button> <button type="button" class="btn-secondary db-voice-old">📥 Older voice notes</button></div>' +
    (vc.check || []).map(x => '<div class="db-row"><b>' + faE(x.projectId || '–') + '</b> ' + (vSrc[x.source] || faE(x.source)) + ' · ' + faE(x.person) + ' · ' + faE(x.at) +
      ' <a href="' + faE(x.fileUrl) + '" target="_blank" rel="noopener">▶️ listen</a><br><span class="db-chip warn">' + faE(x.reason) + '</span>' +
      (x.transcript ? '<div class="db-vt">' + faE(x.transcript) + '</div>' : '') + '<div><b>EN:</b> ' + faE(x.english || '–') + '</div>' +
      '<div class="db-btns"><button type="button" class="btn-secondary" data-vok="' + faE(x.voiceId) + '">✅ OK</button>' +
      '<button type="button" class="btn-secondary" data-vfix="' + faE(x.voiceId) + '" data-ven="' + faE(x.english) + '">✏️ Correct English</button></div></div>').join('') +
    (vc.failed || []).map(x => '<div class="db-row"><span class="db-chip bad">failed</span> ' + faE(x.projectId || '–') + ' · ' + faE(x.person) + ' · ' + faE(x.at) +
      ' <a href="' + faE(x.fileUrl) + '" target="_blank" rel="noopener">▶️</a><br><small>' + faE(x.error) + '</small>' +
      '<div class="db-btns"><button type="button" class="btn-secondary" data-vretry="' + faE(x.voiceId) + '">🔁 Try again</button></div></div>').join('') +
    (!(vc.check || []).length && !(vc.failed || []).length ? '<p class="hint">✅ Nothing to check.</p>' : '')), vc.checkCount || !vc.keySet ? 'db-warn' : '');
  h += dashBox('💼 Project billing (Service Report)', '', '<div class="db-bill"><select id="dbBillProj"><option value="">— project —</option>' +
    (window._faProjects || []).map(p => '<option value="' + faE(p.projectId) + '">' + faE(p.projectId + ' · ' + faShortName(p.projectId, p.name)) + '</option>').join('') + '</select><div id="dbBillForm"></div></div>');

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
  el.querySelectorAll('.db-fin-btn').forEach(b => b.onclick = () => dashFinishSheet(r.finishNeeded.find(x => x.id === b.dataset.id)));
  if (typeof pkAdminLoad === 'function') pkAdminLoad();
  el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => dashGo(b.dataset.go));
  el.querySelectorAll('[data-sir]').forEach(b => b.onclick = () => dashSirStatus(b.dataset.sir, b.dataset.st));
  el.querySelectorAll('[data-leave]').forEach(b => b.onclick = () => dashLeaveDecide(b.dataset.leave, b.dataset.lst));
  el.querySelectorAll('[data-srpdf]').forEach(b => b.onclick = () => srShare(b.dataset.srpdf, b.dataset.which));
  el.querySelectorAll('[data-srinv]').forEach(b => b.onclick = () => dashSrInvoiced(b.dataset.srinv, false));
  el.querySelectorAll('[data-srnb]').forEach(b => b.onclick = () => dashSrInvoiced(b.dataset.srnb, true));
  el.querySelectorAll('[data-srclose]').forEach(b => b.onclick = () => dashSrClose(b.dataset.srclose));
  el.querySelectorAll('[data-vok]').forEach(b => b.onclick = () => dashVoice('fa_admin_voiceReview', { voiceId: b.dataset.vok }));
  el.querySelectorAll('[data-vretry]').forEach(b => b.onclick = () => dashVoice('fa_admin_voiceRetry', { voiceId: b.dataset.vretry }));
  el.querySelectorAll('[data-vfix]').forEach(b => b.onclick = async () => {
    const en = await dashAsk('✏️', 'Correct English (it goes next to the record; the first translation is kept)', b.dataset.ven, true);
    if (en !== null) dashVoice('fa_admin_voiceReview', { voiceId: b.dataset.vfix, english: en });
  });
  const vr = el.querySelector('.db-voice-run');
  if (vr) vr.onclick = () => { vr.disabled = true; vr.textContent = '⏳ Translating…'; dashVoice('fa_admin_voiceRun', {}); };
  const vo = el.querySelector('.db-voice-old');
  if (vo) vo.onclick = () => { vo.disabled = true; dashVoice('fa_admin_voiceBackfill', {}); };
  const bp = el.querySelector('#dbBillProj');
  if (bp) bp.onchange = () => dashBilling(bp.value);
  const cu = el.querySelector('.db-sir-catch');
  if (cu) cu.onclick = async () => {
    cu.disabled = true; cu.textContent = '⏳ Making SIRs…';
    const r = await callAPI('fa_admin_sirCatchUp', { body: {} }).catch(e => ({ error: e.message }));
    faToast(r && r.success ? '✅ ' + r.made.length + ' SIR(s) made' + (r.left ? ', ' + r.left + ' left' : '') : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'err');
    dashLoad();
  };
}

async function dashVoice(action, body) {
  const r = await callAPI(action, { body: body }).catch(e => ({ error: e.message }));
  const msg = !r || r.error ? '❌ ' + ((r && r.error) || 'Error') : r.skipped === 'NO_KEY' ? '⚠️ GEMINI_API_KEY not set' : r.skipped === 'BUSY' ? '⏳ Already running – try in a few minutes'
    : r.done !== undefined ? '✅ ' + r.done + ' translated' + (r.failed ? ', ' + r.failed + ' failed' : '') : r.added !== undefined ? '✅ ' + r.added + ' older voice note(s) queued' + (r.more ? ' – press again for more' : '') : '✅ Saved';
  faToast(msg, r && r.success ? 'ok' : 'err');
  dashLoad();
}

// Service report invoiced (number of the Manager.io invoice typed by the admin) or not billable.
async function dashSrInvoiced(srNo, notBillable) {
  const ref = notBillable ? await dashAsk('🚫', srNo + ' is not billable – why?', 'e.g. warranty', true) : await dashAsk('🧾', 'Manager.io invoice number for ' + srNo, 'e.g. INV-2026-123', true);
  if (ref === null) return;
  const r = await callAPI('fa_admin_srInvoiced', { body: { srNo: srNo, ref: ref, notBillable: notBillable } }).catch(e => ({ error: e.message }));
  faToast(r && r.success ? '✅ ' + srNo : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'err');
  dashLoad();
}

async function dashSrClose(itemId) {
  const note = await dashAsk('✅', 'Close ' + itemId + ' – what happened?', 'e.g. cameras installed 14/12', false);
  if (note === null) return;
  const r = await callAPI('fa_admin_srPendingClose', { body: { itemId: itemId, note: note } }).catch(e => ({ error: e.message }));
  faToast(r && r.success ? '✅ ' + itemId + ' closed' : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'err');
  dashLoad();
}

// Billing type + rates per project (admin only; never shown to technicians).
async function dashBilling(pid, set) {
  const box = document.getElementById('dbBillForm');
  if (!box) return;
  if (!pid) { box.innerHTML = ''; return; }
  box.innerHTML = '<p class="hint">⏳</p>';
  const r = await callAPI('fa_admin_projectBilling', { body: set ? { projectId: pid, set: set } : { projectId: pid } }).catch(e => ({ error: e.message }));
  if (!r || !r.success) { box.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'Error') + '</p>'; return; }
  if (set) faToast('✅ ' + pid + ' billing saved', 'ok');
  const v = x => x === null || x === undefined ? '' : x;
  const opt = (list, cur) => list.map(o => '<option value="' + o[0] + '"' + (o[0] === cur ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  box.innerHTML = '<div class="form-row"><div class="form-group"><label>Billing type</label><select id="dbbType">' + opt([['', '—'], ['CALLOUT', 'Call-out / visit'], ['PER_HOUR', 'Per hour'], ['PER_DAY', 'Per day (manpower)'], ['FIXED', 'Fixed scope'], ['AMC', 'AMC visit']], r.billingType) + '</select></div>' +
    '<div class="form-group"><label>Progress report</label><select id="dbbProg">' + opt([['', 'none (one Service Report)'], ['daily', 'daily'], ['weekly', 'weekly'], ['milestone', 'milestone']], r.progress) + '</select></div></div>' +
    '<div class="form-row"><div class="form-group"><label>Hour rate, BHD</label><input id="dbbHour" type="number" step="0.001" min="0" value="' + v(r.hourRate) + '" placeholder="person BillRate"></div>' +
    '<div class="form-group"><label>Day rate, BHD</label><input id="dbbDay" type="number" step="0.001" min="0" value="' + v(r.dayRate) + '"></div></div>' +
    '<div class="form-row"><div class="form-group"><label>Fixed amount, BHD</label><input id="dbbFixed" type="number" step="0.001" min="0" value="' + v(r.fixedAmount) + '"></div>' +
    '<div class="form-group"><label>Call-out fee, BHD</label><input id="dbbCall" type="number" step="0.001" min="0" value="' + v(r.calloutFee) + '"></div></div>' +
    '<button type="button" class="btn" id="dbbSave">💾 Save</button>';
  box.querySelector('#dbbSave').onclick = () => dashBilling(pid, { billingType: box.querySelector('#dbbType').value, progressReport: box.querySelector('#dbbProg').value,
    hourRate: box.querySelector('#dbbHour').value, dayRate: box.querySelector('#dbbDay').value, fixedAmount: box.querySelector('#dbbFixed').value, calloutFee: box.querySelector('#dbbCall').value });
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
