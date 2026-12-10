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
  const attention = (r.changes.count || 0) + (r.fuel.count || 0) + (r.petty.noReceipt || 0) + (w.deliveryNotes || 0) + (w.cprExpiring || 0) + (w.blockedTasks || 0);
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
      NO_JOB: '<span class="db-chip off">— no job today</span>' }[p.state];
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

  // Site changes (SIR)
  const ch = r.changes;
  h += dashBox('⚠️ Site changes – confirm with customer (' + (ch.count || 0) + ')', 'daily', dashNA(ch) || ((ch.list.length ? ch.list.map(x => '<div class="db-row"><b>' + faE(x.date) + '</b> ' + faE(x.time) + ' · ' + faE(x.projectId) + ' · ' + faE(x.person) +
    (x.file ? ' <a href="' + faE(x.file) + '" target="_blank" rel="noopener">📎</a>' : '') + (x.notes ? '<br><small>' + faE(x.notes) + '</small>' : '') + '</div>').join('') : '<p class="hint">None in the last 30 days.</p>') +
    (ch.sirAutomated === false ? '<p class="hint">SIR documents are not made automatically yet – these are the raw site changes of the last 30 days.</p>' : '')), ch.count ? 'db-warn' : '');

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
}
