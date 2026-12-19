// ======================================================
// PETTY CASH - redesigned page (Job Card / Petrol design language).
// Icons first, big tap targets, ml/bn/en labels, almost no typing:
//   what for (icon grid) -> project -> amount (VAT 10% worked out) ->
//   paid with -> 📷 receipt + 🎤 "what did you buy" -> ✅ Save.
// Saves go through the Field App offline queue (fa_petty_save), so they
// show ✅ / ⏳ / ❌ and are retried when the phone is back online.
// Backend: apps-script/Petty.js. The old form stays in the page, hidden
// (#pettyClassic), and still works.
// ======================================================
'use strict';

// project: required | optional (tools: company asset) | none (mobile bill,
// per person per month). Same rules as PETTY.RULES in apps-script/Petty.js.
const PETTY_CATS = [
  { key: 'materials', icon: '🧱', project: 'required' }, { key: 'tools', icon: '🔧', project: 'optional' },
  { key: 'taxi', icon: '🚕', project: 'required' }, { key: 'food', icon: '🍽️', project: 'required' },
  { key: 'communication', icon: '📡', project: 'none' }, { key: 'other', icon: '❓', project: 'optional' }
];
const pettyRule = (cat) => (PETTY_CATS.find(c => c.key === cat) || { project: 'required' }).project;
// Mobile bill month: this month or the one before.
const pettyMonths = () => {
  const t = bahrainToday().slice(0, 7), y = +t.slice(0, 4), m = +t.slice(5, 7);
  return [t, m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0')];
};
const PETTY_METHODS = [{ key: 'cash', icon: '💵' }, { key: 'card', icon: '💳' }, { key: 'transfer', icon: '🏦' }];
const PETTY_GROUP_ICON = { materials: '🧱', tools: '🔧', taxi: '🚕', food: '🍽️', communication: '📡', car: '🚗', other: '❓' };

let pettyState = null;    // the form being filled
let pettySum = null;      // fa_petty insights
let pettyLoading = false;

// VAT follows the receipt currency: BHD = Bahrain 10%, SAR = Saudi 15%.
const PETTY_VAT = { BHD: 0.10, SAR: 0.15 };
const pettyRate = (st) => (st.vatOn ? PETTY_VAT[st.currency] || 0.10 : 0);
const pettyProject = (pid) => (window._faProjects || []).find(x => x.projectId === pid) || null;
const pettyFlag = (pid) => { const p = pettyProject(pid); return p && p.country === 'SA' ? '🇸🇦' : '🇧🇭'; };
// A Saudi project starts in SAR, a Bahrain project in BHD.
const pettyCurrencyFor = (pid) => { const p = pettyProject(pid); return p && p.country === 'SA' ? 'SAR' : 'BHD'; };
const pettyFmt = (n) => (n === null || n === undefined || isNaN(n) ? '—' : Number(n).toFixed(3));
const pettyEl = () => document.getElementById('pettyApp');
const pettyCacheKey = () => faStoreKey('fa_petty_' + (faSession ? faSession.name : ''));

function pettyNewState(keep) {
  const todayJob = typeof faTodayData !== 'undefined' && faTodayData && faTodayData.jobs && faTodayData.jobs[0];
  const projectId = (keep && keep.projectId) || (todayJob && todayJob.projectId) || localStorage.getItem(faStoreKey('fa_petty_pid_' + (faSession ? faSession.name : ''))) || '';
  return {
    cat: '', total: '', currency: pettyCurrencyFor(projectId), vatOn: true, vatAmount: '', photo: null, voice: null, reading: '',
    method: (keep && keep.method) || 'cash',
    projectId: projectId,
    // admin extras
    note: '', billMonth: bahrainToday().slice(0, 7),
    date: bahrainToday(), paidBy: '', supplier: '', supplierVAT: '', notes: '',
    items: [], goesTo: '' // petty <-> goods (materials / tools)
  };
}

// Called whenever the Petty tab is opened.
function pettyShow() {
  if (!faSession || !pettyEl()) return;
  if (!pettyState) pettyState = pettyNewState();
  if (!pettySum) { try { pettySum = JSON.parse(localStorage.getItem(pettyCacheKey()) || 'null'); } catch (e) { pettySum = null; } }
  pettyRender();
  pettyLoad();
  pcLoad(true);
}

async function pettyLoad() {
  try { await pettyLoad_(); } finally { if (typeof faLoadDone === 'function') faLoadDone('bills'); }
}
async function pettyLoad_() {
  if (pettyLoading || !navigator.onLine) return;
  pettyLoading = true;
  try {
    const r = await callAPI('fa_petty');
    if (r && r.success) {
      pettySum = r;
      // Petty tab badge: ! = a recent bill has no receipt photo, ✓ = all have one.
      if (typeof faBadgeSet === 'function' && !faIsAdmin()) faBadgeSet('petty', (r.recent || []).some(x => (x.warnings || []).indexOf('NO_RECEIPT') !== -1) ? '!' : (r.recent || []).length ? 'ok' : '');
      try { localStorage.setItem(pettyCacheKey(), JSON.stringify(r)); } catch (e) { /* full */ }
      pettyRender();
    }
  } catch (e) { /* offline - keep the cached insights */ } finally { pettyLoading = false; }
}

// The offline queue saved / failed something: refresh the numbers.
function pettyOnQueueChange() {
  const fresh = (faQueueCache || []).filter(r => r.action === 'fa_petty_save' && r.status === 'saved' && !r.pettySeen);
  fresh.forEach(r => {
    r.pettySeen = true;
    FAQ.put(r);
    if (r.warnings && r.warnings.length) faToast('⚠️ ' + r.warnings.map(w => faT('w_' + w)).join(' · '), 'warn');
  });
  if (document.getElementById('tab-petty') && document.getElementById('tab-petty').classList.contains('active')) {
    pettyRender();
    pettyLoad();
    if ((faQueueCache || []).some(r => r.action === 'fa_pclaim_save')) pcLoad(true);
  }
}

// ------------------------------------------------------
// Rendering
// ------------------------------------------------------
function pettyInsights() {
  const s = pettySum;
  const card = (v, l, extra, cls) => '<div class="pt-ins' + (cls ? ' ' + cls : '') + '"><div class="pt-ins-v">' + v + '</div>' +
    '<div class="pt-ins-l">' + faE(l) + '</div>' + (extra ? '<div class="pt-ins-x">' + extra + '</div>' : '') + '</div>';
  if (!s) return '<div class="pt-strip">' + card('…', faT('ins_today')) + card('…', faT('ins_week')) + card('…', faT('ins_month')) + '</div>';
  if (faIsAdmin()) {
    const w = (s.warnings || []).length;
    return '<div class="pt-strip">' +
      card(pettyFmt(s.spend.today), 'Today (all)') +
      card(pettyFmt(s.spend.month), 'This month (all)') +
      card('🇧🇭 ' + pettyFmt(s.vat ? s.vat.BH.bhd : s.vatClaimable), 'VAT claimable this month',
        (s.vat ? '🇸🇦 ' + Number(s.vat.SA.sar).toFixed(2) + ' SAR<br>' : '') + 'with receipt') +
      card((w ? '⚠️ ' : '✅ ') + w, 'Warnings (60 days)', '', w ? 'pt-ins-warn' : '') + '</div>';
  }
  const cash = s.cashInHand;
  return '<div class="pt-strip">' +
    card(pettyFmt(s.spend.today), faT('ins_today')) +
    card(pettyFmt(s.spend.week), faT('ins_week')) +
    card(pettyFmt(s.spend.month), faT('ins_month')) +
    card(cash === null ? '—' : pettyFmt(cash), faT('ins_cash'), cash === null ? faE(faT('ins_cash_na')) : 'BHD',
      cash !== null && cash < 0 ? 'pt-ins-warn' : '') + '</div>';
}

function pettyProjectLabel(pid) {
  const p = (window._faProjects || []).find(x => x.projectId === pid);
  return p ? faShortName(p.projectId, p.name) : '';
}

function pettyRender() {
  const el = pettyEl();
  if (!el || !pettyState) return;
  const st = pettyState;
  const admin = faIsAdmin();
  const total = parseFloat(st.total) || 0;
  const rate = pettyRate(st);
  const vat = admin && st.vatAmount !== '' ? Math.min(parseFloat(st.vatAmount) || 0, total) : total - total / (1 + rate);
  const ex = total - vat;

  let h = pettyInsights();
  h += '<form class="pt-form" onsubmit="return false">';

  // 1. What for
  h += '<div class="pt-step"><div class="pt-q"><b>1</b> ' + faE(faT('petty_what')) + '</div><div class="pt-cats">' +
    PETTY_CATS.map(c => '<button type="button" class="pt-cat' + (st.cat === c.key ? ' on' : '') + '" data-cat="' + c.key + '">' +
      '<span class="pt-ico">' + c.icon + '</span><span>' + faE(faT('cat_' + c.key)) + '</span></button>').join('') + '</div></div>';

  // Part D: materials are claimed from GRN bills (pclaim.js) - no free entry.
  if (st.cat === 'materials') {
    h += pcClaimHtml() + '</form>' + pcBalanceHtml() + pettyRecentHtml() + (admin ? pettyAdminHtml() + pcAdminHtml() : '');
    el.innerHTML = h;
    pettyBind();
    return;
  }

  // 2. Project: required / optional (company tool, other) / none = which
  //    month the mobile bill is for.
  const rule = pettyRule(st.cat);
  if (rule === 'none') {
    h += '<div class="pt-step"><div class="pt-q"><b>2</b> ' + faE(faT('bill_month')) + '</div><div class="pt-months">' +
      pettyMonths().map((m, i) => '<button type="button" data-month="' + m + '" class="' + (st.billMonth === m ? 'on' : '') + '">🗓️ ' +
        faE(faT(i ? 'last_month' : 'this_month')) + '<small>' + m.split('-').reverse().join('/') + '</small></button>').join('') + '</div></div>';
  } else {
    h += '<div class="pt-step"><div class="pt-q"><b>2</b> ' + faE(faT('petty_project')) +
      (rule === 'optional' ? ' <small class="pt-opt">' + faE(faT(st.cat === 'tools' ? 'proj_optional_tool' : 'proj_optional')) + '</small>' : '') + '</div>' +
      '<button type="button" class="pt-project' + (st.projectId ? ' on' : '') + '" id="ptProjectBtn">' +
      (st.projectId ? '<b>' + pettyFlag(st.projectId) + ' ' + faE(st.projectId) + '</b><span>' + faE(pettyProjectLabel(st.projectId)) + '</span>'
        : '<span>📁 ' + faE(faT('choose_project')) + '</span>') + '</button>' +
      (rule === 'optional' && st.projectId ? '<button type="button" class="fa-link pt-noproj" id="ptNoProject">✖️ ' + faE(faT('no_project')) + '</button>' : '') +
      '</div>';
  }

  // 3. Amount + VAT
  h += '<div class="pt-step"><div class="pt-q"><b>3</b> ' + faE(faT('petty_amount')) + '</div>' +
    '<div class="pt-amount-row"><input type="number" id="ptTotal" class="pt-amount" inputmode="decimal" min="0" step="0.001" placeholder="0.000" value="' + faE(st.total) + '">' +
    '<div class="pt-cur">' + ['BHD', 'SAR'].map(c => '<button type="button" data-cur="' + c + '" class="' + (st.currency === c ? 'on' : '') + '">' + c + '</button>').join('') + '</div></div>' +
    (st.reading ? '<div class="pt-reading">' + faE(st.reading) + '</div>' : '') +
    '<div class="pt-vat"><button type="button" data-vat="1" class="' + (st.vatOn ? 'on' : '') + '">🧾 ' +
      faE(faT('vat_on', { p: Math.round(PETTY_VAT[st.currency] * 100), c: st.currency === 'SAR' ? '🇸🇦' : '🇧🇭' })) + '</button>' +
    '<button type="button" data-vat="0" class="' + (!st.vatOn ? 'on' : '') + '">🚫 ' + faE(faT('no_vat')) + '</button></div>' +
    (total > 0 ? '<div class="pt-vat-line">' + faE(faT('excl_vat')) + ' ' + pettyFmt(ex) + ' · VAT ' + pettyFmt(vat) + ' ' + faE(st.currency) + '</div>' : '') +
    (admin ? '<label class="pt-admin-vat">VAT amount (edit if the receipt differs) <input type="number" id="ptVatAmount" min="0" step="0.001" value="' + faE(st.vatAmount) + '" placeholder="' + pettyFmt(vat) + '"></label>' : '') +
    '</div>';

  h += pgHtml(st);

  // 4. Paid with
  h += '<div class="pt-step"><div class="pt-q"><b>4</b> ' + faE(faT('paid_with')) + '</div><div class="pt-methods">' +
    PETTY_METHODS.map(m => '<button type="button" class="pt-method' + (st.method === m.key ? ' on' : '') + '" data-method="' + m.key + '">' +
      '<span class="pt-ico">' + m.icon + '</span><span>' + faE(faT('pay_' + m.key)) + '</span></button>').join('') + '</div></div>';

  // 5. Receipt + voice (Other: voice OR a short note is needed)
  h += '<div class="pt-step"><div class="pt-q"><b>5</b> ' + faE(faT('receipt')) + ' · ' + faE(faT('voice_what')) + '</div><div class="pt-media">' +
    '<button type="button" class="pt-media-btn' + (st.photo ? ' on' : '') + '" id="ptPhotoBtn">' +
    (st.photo ? '<img src="data:image/jpeg;base64,' + st.photo.base64 + '" alt="">' : '<span class="pt-ico">📷</span>') +
    '<span>' + faE(faT('receipt')) + (st.photo ? ' ✅' : '') + '</span></button>' +
    '<button type="button" class="pt-media-btn' + (st.voice ? ' on' : '') + '" id="ptVoiceBtn"><span class="pt-ico">🎤</span>' +
    '<span>' + faE(faT('voice')) + (st.voice ? ' ✅' : '') + '</span></button></div>' +
    (st.cat === 'other' ? '<input type="text" id="ptNote" class="pt-note" maxlength="300" placeholder="✏️ ' + faE(faT('note_ph')) + '" value="' + faE(st.note) + '">' : '') +
    '</div>';

  // Admin extras
  if (admin) {
    h += '<details class="pt-more"' + (st.supplier || st.paidBy ? ' open' : '') + '><summary>More (admin): date, paid by, supplier</summary>' +
      '<div class="form-row"><div class="form-group"><label>Date</label><input type="date" id="ptDate" value="' + faE(st.date) + '"></div>' +
      '<div class="form-group"><label>Paid by</label><select id="ptPaidBy">' + pettyPeopleOptions(st.paidBy) + '</select></div></div>' +
      '<div class="form-row"><div class="form-group"><label>Supplier</label><input type="text" id="ptSupplier" value="' + faE(st.supplier) + '"></div>' +
      '<div class="form-group"><label>Supplier VAT no.</label><input type="text" id="ptSupplierVAT" value="' + faE(st.supplierVAT) + '"></div></div></details>';
  }

  h += faNoteBoxHtml('ptNotes', st.notes) + '<div id="ptMsg" class="pt-msg"></div>' +
    '<button type="button" class="fa-big fa-wide fa-start pt-save" id="ptSave">✅<span>' + faE(faT('petty_save')) + '</span></button></form>';

  h += pcBalanceHtml() + pettyRecentHtml();
  if (admin) h += pettyAdminHtml() + pcAdminHtml();
  if (admin) h += '<p class="pt-classic"><a href="#" id="ptClassicLink">Open the old Petty Cash form</a></p>';
  el.innerHTML = h;
  pettyBind();
}

function pettyPeopleOptions(cur) {
  const names = new Set();
  (typeof faUsers !== 'undefined' ? faUsers : []).forEach(u => { if (u.role !== 'admin') names.add(u.name); });
  if (faSession) names.add(faSession.name);
  ((pettySum && pettySum.cash) || []).forEach(c => names.add(c.name));
  return '<option value="">' + faE(faSession ? faSession.name : '') + ' (me)</option>' +
    Array.from(names).filter(n => n && (!faSession || n !== faSession.name)).sort()
      .map(n => '<option' + (n === cur ? ' selected' : '') + '>' + faE(n) + '</option>').join('');
}

function pettyRecentHtml() {
  const q = (faQueueCache || []).filter(r => r.action === 'fa_petty_save' && r.status !== 'saved' && r.user === (faSession && faSession.name));
  const rows = q.map(r => ({
    status: r.status, day: r.date, icon: (PETTY_CATS.find(c => c.key === r.payload.category) || {}).icon || '💰',
    total: (parseFloat(r.payload.total) || 0) / (r.payload.currency === 'SAR' ? fuelRate() : 1), projectId: r.projectId, warnings: [],
    error: r.error
  })).concat(((pettySum && pettySum.recent) || []).map(x => ({
    status: 'saved', day: x.day, icon: PETTY_GROUP_ICON[x.group] || '💰', total: x.total, projectId: x.projectId, warnings: x.warnings || [],
    pettyId: x.pettyId || ''
  })));
  if (!rows.length) return '';
  return '<div class="pt-recent"><h4>🕘 ' + faE(faT('recent')) + '</h4>' + rows.slice(0, 10).map(r =>
    '<div class="pt-rec"><span class="pt-rec-st">' + (FA_STATUS_ICON[r.status] || '') + '</span>' +
    '<span class="pt-rec-ico">' + r.icon + '</span>' +
    '<span class="pt-rec-main"><b>' + pettyFmt(r.total) + '</b> <small>' + faE(String(r.day || '').split('-').reverse().join('-')) + ' · ' + faE(r.projectId || '') + '</small>' +
    (r.warnings.length ? '<span class="pt-rec-warn">⚠️ ' + r.warnings.map(w => faE(faT('w_' + w))).join(' · ') + '</span>' : '') +
    (r.status === 'failed' && r.error ? '<span class="pt-rec-warn">❌ ' + faE(r.error) + '</span>' : '') + '</span>' +
    (faIsAdmin() && r.pettyId && typeof edBtn === 'function' ? edBtn('pet', 'note', faT('ed_edit'), 'data-id="' + faE(r.pettyId) + '"') + edBtn('hist', 'doc', faT('ed_history'), 'data-table="PettyCash_Entries" data-id="' + faE(r.pettyId) + '"') : '') + '</div>').join('') + '</div>';
}

function pettyAdminHtml() {
  const s = pettySum;
  if (!s || !s.byPerson) return '';
  const table = (title, rows, cols) => '<div class="pt-panel"><h4>' + title + '</h4>' + (rows.length ? '<table class="pt-table">' +
    '<tr>' + cols.map(c => '<th>' + c[0] + '</th>').join('') + '</tr>' +
    rows.map(r => '<tr>' + cols.map(c => '<td>' + c[1](r) + '</td>').join('') + '</tr>').join('') + '</table>' : '<p class="hint">Nothing this month.</p>') + '</div>';
  const flagText = f => ({ NO_RECEIPT: '🧾 No receipt', DUPLICATE: '👯 Possible duplicate', HIGH: '📈 Unusually high' }[f] || f);
  let h = '<div class="pt-admin"><h3>📊 Petty cash – ' + faE(s.month) + '</h3>';
  h += table('👤 Per person (this month)', s.byPerson, [['Person', r => faE(r.name)], ['Entries', r => r.count], ['BHD', r => pettyFmt(r.total)]]);
  h += table('📁 Per project (this month)', s.byProject, [['Project', r => r.name === '(none)' ? '<i>No project (tools, communication)</i>' : faE(r.name)], ['Entries', r => r.count], ['BHD', r => pettyFmt(r.total)]]);
  h += '<div class="pt-panel"><h4>💵 Cash in hand</h4><table class="pt-table"><tr><th>Person</th><th>Cash spent (month)</th><th>In hand</th></tr>' +
    (s.cash || []).map(c => '<tr><td>' + faE(c.name) + '</td><td>' + pettyFmt(c.cashSpentMonth) + '</td><td>' +
      (c.cashInHand === null ? '<span class="hint">no cash-given record</span>' : '<b' + (c.cashInHand < 0 ? ' class="pt-neg"' : '') + '>' + pettyFmt(c.cashInHand) + '</b>') +
      '</td></tr>').join('') + '</table>' +
    '<button type="button" class="btn btn-secondary" id="ptFloatBtn">➕ Record cash given to someone</button>' +
    '<p class="hint">In hand = cash given − expenses paid in cash.' +
    ((s.cash || []).some(c => c.cashInHand !== null) ? '' : ' Nobody has a cash-given record yet, so it shows once you record one.') + '</p></div>';
  h += '<div class="pt-panel"><h4>⚠️ Warnings (last 60 days)</h4>' + ((s.warnings || []).length ? '<table class="pt-table"><tr><th>Date</th><th>Who</th><th>BHD</th><th>What</th><th>Check</th></tr>' +
    s.warnings.map(w => '<tr><td>' + faE(String(w.day || '–').split('-').reverse().join('-')) + '</td><td>' + faE(w.paidBy) + '</td><td>' + pettyFmt(w.total) + '</td>' +
      '<td>' + faE(w.category) + (w.projectId ? '<br><small>' + faE(w.projectId) + '</small>' : '') + '</td><td>' + w.flags.map(flagText).join('<br>') + '</td></tr>').join('') + '</table>'
    : '<p class="hint">✅ No warnings.</p>') + '<p class="hint">Sheet row numbers are in PettyCash_Entries; nothing is changed automatically.</p></div>';
  return h + '</div>';
}

// ------------------------------------------------------
// Events
// ------------------------------------------------------
function pettyBind() {
  const el = pettyEl(), st = pettyState;
  const on = (sel, fn) => el.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));
  on('[data-cat]', b => {
    st.cat = b.dataset.cat;
    if (st.cat === 'taxi') st.vatOn = false;
    // Mobile bill: Bahrain, no project. Others: the project's currency.
    st.currency = pettyRule(st.cat) === 'none' ? 'BHD' : pettyCurrencyFor(st.projectId);
    pettyRender();
  });
  on('[data-cur]', b => { st.currency = b.dataset.cur; pettyRender(); });
  on('[data-vat]', b => { st.vatOn = b.dataset.vat === '1'; st.vatAmount = ''; pettyRender(); });
  on('[data-method]', b => { st.method = b.dataset.method; pettyRender(); });
  on('[data-month]', b => { st.billMonth = b.dataset.month; pettyRender(); });
  const np = document.getElementById('ptNoProject');
  if (np) np.onclick = () => { st.projectId = ''; pettyRender(); };
  const note = document.getElementById('ptNote');
  if (note) note.oninput = () => { st.note = note.value; };
  pcBind();
  const total = document.getElementById('ptTotal');
  if (!total) return; // materials: the claim list, no form
  total.oninput = () => { st.total = total.value; st.reading = ''; pettyUpdateVatLine(); };
  total.onchange = () => pettyRender();
  const pb = document.getElementById('ptProjectBtn');
  if (pb) pb.onclick = pettyPickProject;
  document.getElementById('ptPhotoBtn').onclick = pettyTakePhoto;
  document.getElementById('ptVoiceBtn').onclick = async () => {
    const v = await faRecordVoice('voice_what', false);
    if (v) { st.voice = v; pettyRender(); }
  };
  document.getElementById('ptSave').onclick = pettySave;
  pgBind(st);
  const bindInput = (id, key) => { const i = document.getElementById(id); if (i) i.onchange = () => { st[key] = i.value; if (key === 'vatAmount') pettyRender(); }; };
  [['ptDate', 'date'], ['ptPaidBy', 'paidBy'], ['ptSupplier', 'supplier'], ['ptSupplierVAT', 'supplierVAT'], ['ptNotes', 'notes'],
    ['ptNote', 'note'], ['ptVatAmount', 'vatAmount']].forEach(a => bindInput(a[0], a[1]));
  const pn = document.getElementById('ptNotes');
  if (pn) pn.oninput = () => { st.notes = pn.value; };
  const fl = document.getElementById('ptFloatBtn');
  if (fl) fl.onclick = pettyRecordFloat;
  const cl = document.getElementById('ptClassicLink');
  if (cl) cl.onclick = (e) => { e.preventDefault(); const c = document.getElementById('pettyClassic'); c.hidden = !c.hidden; };
}

// Live VAT line while typing (without re-rendering and losing focus).
function pettyUpdateVatLine() {
  const st = pettyState, line = pettyEl().querySelector('.pt-vat-line');
  const t = parseFloat(st.total) || 0;
  const vat = t - t / (1 + pettyRate(st));
  if (line) line.textContent = faT('excl_vat') + ' ' + pettyFmt(t - vat) + ' · VAT ' + pettyFmt(vat) + ' ' + st.currency;
}

function pettyPickProject() {
  const projects = (window._faProjects || []).slice().sort((a, b) => a.projectId.localeCompare(b.projectId));
  const todayIds = ((typeof faTodayData !== 'undefined' && faTodayData && faTodayData.jobs) || []).map(j => j.projectId);
  const ordered = projects.filter(p => todayIds.indexOf(p.projectId) !== -1).concat(projects.filter(p => todayIds.indexOf(p.projectId) === -1));
  // Customer chips first (only customers with open projects), then projects.
  const custs = (window._faCustomers || []).filter(c => ordered.some(p => p.customer === c.code));
  const m = faOpenModal('<h3>📁 ' + faE(faT('choose_project')) + '</h3>' +
    (custs.length > 1 ? '<div class="fa-cust-chips"><button class="fa-cust-chip on" data-c="">👤 ' + faE(faT('all_customers')) + '</button>' +
      custs.map(c => '<button class="fa-cust-chip" data-c="' + faE(c.code) + '"><b>' + faE(c.code) + '</b>' + (c.name ? '<small>' + faE(c.name) + '</small>' : '') + '</button>').join('') + '</div>' : '') +
    '<div class="fa-proj-list">' +
    ordered.map((p, i) => '<button class="fa-proj-btn" data-c="' + faE(p.customer || '') + '" data-i="' + i + '"><b>' + (todayIds.indexOf(p.projectId) !== -1 ? '⭐ ' : '') + (p.country === 'SA' ? '🇸🇦 ' : '') + faE(p.projectId) + '</b><span>' +
      faE(faShortName(p.projectId, p.name)) + '</span></button>').join('') + '</div>' +
    // Only my projects (part A); anything else: ➕ Request a project.
    (faIsAdmin() ? '' : '<button type="button" class="fa-big fa-wide fa-pp-req">➕<span>' + faE(faT('req_title')) + '</span></button>') +
    '<button class="fa-big fa-wide fa-pp-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button>');
  const rq = m.querySelector('.fa-pp-req');
  if (rq) rq.onclick = () => { faCloseModal(m); visRequestProject(''); };
  m.querySelectorAll('.fa-proj-btn').forEach(b => b.onclick = () => {
    pettyState.projectId = ordered[+b.dataset.i].projectId;
    pettyState.currency = pettyCurrencyFor(pettyState.projectId);
    localStorage.setItem(faStoreKey('fa_petty_pid_' + (faSession ? faSession.name : '')), pettyState.projectId);
    faCloseModal(m);
    pettyRender();
  });
  m.querySelectorAll('.fa-cust-chip').forEach(ch => ch.onclick = () => {
    m.querySelectorAll('.fa-cust-chip').forEach(x => x.classList.toggle('on', x === ch));
    m.querySelectorAll('.fa-proj-btn').forEach(b => { b.hidden = !!ch.dataset.c && b.dataset.c !== ch.dataset.c; });
  });
  m.querySelector('.fa-pp-cancel').onclick = () => faCloseModal(m);
}

async function pettyTakePhoto() {
  const p = await faPickPhoto();
  if (!p) return;
  pettyState.photo = p;
  pettyRender();
  // Read the amount from the receipt (AI) when online; never saves by itself.
  if (!navigator.onLine) return;
  pettyState.reading = '🔎 ' + faT('reading_receipt');
  pettyRender();
  try {
    const r = await callAPI('extractReceipt', { method: 'POST', body: { base64: p.base64, type: 'pettyCash' } });
    const d = (r && r.success && r.data) || {};
    const st = pettyState;
    if (st.photo !== p) return; // another photo was taken meanwhile
    st.reading = '';
    if (d.totalAmount && !(parseFloat(st.total) > 0)) { st.total = String(d.totalAmount); st.reading = '✅ ' + faT('read_ok'); }
    if (d.totalAmount && (d.vatAmount === 0 || d.vatAmount === '0')) st.vatOn = false;
    if (faIsAdmin()) {
      if (d.supplier && !st.supplier) st.supplier = d.supplier;
      if (d.supplierVATNumber && !st.supplierVAT) st.supplierVAT = d.supplierVATNumber;
      if (d.date && /^\d{4}-\d{2}-\d{2}$/.test(d.date)) st.date = d.date;
    }
  } catch (e) { pettyState.reading = ''; }
  pettyRender();
}

function pettyMsg(text) {
  const m = document.getElementById('ptMsg');
  if (m) { m.textContent = text ? '⚠️ ' + text : ''; m.style.display = text ? '' : 'none'; }
}

async function pettySave() {
  const st = pettyState;
  if (!st.cat) return pettyMsg(faT('need_cat'));
  const rule = pettyRule(st.cat);
  if (rule === 'required' && !st.projectId) return pettyMsg(faT('need_project'));
  if (st.cat === 'other' && !st.voice && !String(st.note || '').trim()) return pettyMsg(faT('need_voice_or_note'));
  if (!(parseFloat(st.total) > 0)) return pettyMsg(faT('need_amount'));
  const pgErr = pgCheck(st);
  if (pgErr) return pettyMsg(pgErr);
  pettyMsg('');
  const admin = faIsAdmin();
  const payload = {
    type: 'PETTY', category: st.cat, projectId: rule === 'none' ? '' : st.projectId,
    billMonth: rule === 'none' ? st.billMonth : '', note: st.cat === 'other' ? st.note : '', total: parseFloat(st.total), currency: st.currency,
    vatRate: pettyRate(st), method: st.method, notes: (st.notes || '').trim(), files: [st.photo, st.voice].filter(Boolean)
  };
  Object.assign(payload, pgPayload(st));
  if (admin) Object.assign(payload, {
    vatAmount: st.vatAmount, date: st.date, paidBy: st.paidBy, supplier: st.supplier, supplierVAT: st.supplierVAT,
    notes: st.notes
  });
  pettyState = pettyNewState(st);
  await faEnqueue(payload, 'fa_petty_save');
  pettyRender();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Admin: record cash handed to someone (for "cash in hand").
function pettyRecordFloat() {
  const m = faOpenModal('<h3>💵 Cash given</h3>' +
    '<div class="form-group"><label>To</label><select id="ptFlPerson">' + pettyPeopleOptions('').replace(/^<option value="">[^<]*<\/option>/, '') + '</select></div>' +
    '<div class="form-row"><div class="form-group"><label>Amount</label><input type="number" id="ptFlAmount" min="0" step="0.001" inputmode="decimal"></div>' +
    '<div class="form-group"><label>Currency</label><select id="ptFlCur"><option>BHD</option><option>SAR</option></select></div></div>' +
    '<div class="form-row"><div class="form-group"><label>Date</label><input type="date" id="ptFlDate" value="' + bahrainToday() + '"></div>' +
    '<div class="form-group"><label>Note</label><input type="text" id="ptFlNote"></div></div>' +
    '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>Save</span></button><button class="fa-big fa-no">✖️<span>Cancel</span></button></div>' +
    '<div class="pt-msg" id="ptFlMsg"></div>');
  m.querySelector('.fa-no').onclick = () => faCloseModal(m);
  m.querySelector('.fa-yes').onclick = async () => {
    const body = { person: m.querySelector('#ptFlPerson').value, amount: m.querySelector('#ptFlAmount').value,
      currency: m.querySelector('#ptFlCur').value, date: m.querySelector('#ptFlDate').value, note: m.querySelector('#ptFlNote').value };
    try {
      const r = await callAPI('fa_admin_pettyFloat', { body });
      if (!r || !r.success) { m.querySelector('#ptFlMsg').textContent = '❌ ' + ((r && r.error) || 'Error'); return; }
      faCloseModal(m);
      faToast('✅ ' + faT('saved'), 'ok');
      pettyLoad();
    } catch (e) { m.querySelector('#ptFlMsg').textContent = '📴 ' + faT('offline'); }
  };
}

// ------------------------------------------------------
// Petty cash <-> goods: optional item lines (materials / tools) and where
// the goods go. Saved as a Goods movement linked to the petty entry.
// ------------------------------------------------------
const PG_CATS = ['materials', 'tools'];
const pgNum = (v) => { const n = parseFloat(v); return isNaN(n) ? null : n; };

function pgSum(st) {
  const lines = st.items || [];
  if (!lines.length || lines.some(l => !(pgNum(l.qty) > 0) || pgNum(l.unitPrice) === null)) return null;
  return lines.reduce((s, l) => s + pgNum(l.qty) * pgNum(l.unitPrice), 0);
}

// Same tolerance as the server: the total or the amount without VAT, +-0.05 or 2 %.
function pgMatches(st, sum) {
  const total = parseFloat(st.total) || 0;
  if (!(total > 0) || sum === null) return null;
  const ex = total / (1 + pettyRate(st));
  const tol = Math.max(0.05, total * 0.02);
  return Math.abs(sum - total) <= tol || Math.abs(sum - ex) <= tol;
}

function pgHolders(st) {
  const me = 'Person:' + (faSession ? faSession.name : '');
  const h = (typeof goodsInfoData !== 'undefined' && goodsInfoData && goodsInfoData.holders) || ['Store', me];
  const out = [];
  if (st.projectId) out.push('Site:' + st.projectId);
  [me, 'Store'].concat(h).forEach(x => { if (out.indexOf(x) === -1) out.push(x); });
  return out;
}

function pgHtml(st) {
  if (PG_CATS.indexOf(st.cat) === -1) return '';
  st.items = st.items || [];
  const sum = pgSum(st), ok = pgMatches(st, sum);
  let h = '<div class="pt-step pg-step"><div class="pt-q">📦 ' + faE(faT('pg_items_opt')) + '</div>';
  h += st.items.map((l, i) => '<div class="pg-line"><div class="pg-name"><b>' + faE(l.name) + '</b>' + (l.code && l.code !== l.name ? ' <small>' + faE(l.code) + '</small>' : '') +
      (l.isNew ? ' <span class="pg-new">🆕</span>' : '') + '<button type="button" class="pg-del" data-pgdel="' + i + '" aria-label="delete">🗑️</button></div>' +
    '<div class="pg-nums"><label>' + faE(faT('pg_qty')) + '<input type="number" inputmode="decimal" min="0" step="any" data-pgq="' + i + '" value="' + faE(l.qty) + '"></label>' +
    '<label>' + faE(faT('pg_unit')) + (l.isNew ? '<input type="text" maxlength="20" data-pgu="' + i + '" value="' + faE(l.unit) + '">' : '<span class="pg-unit">' + faE(l.unit || '–') + '</span>') + '</label>' +
    '<label>' + faE(faT('pg_price')) + '<input type="number" inputmode="decimal" min="0" step="0.001" data-pgp="' + i + '" value="' + faE(l.unitPrice) + '"></label>' +
    '<span class="pg-total" data-pgt="' + i + '">' + (pgNum(l.qty) > 0 && pgNum(l.unitPrice) !== null ? pettyFmt(pgNum(l.qty) * pgNum(l.unitPrice)) : '–') + '</span></div></div>').join('');
  h += '<button type="button" class="fa-big fa-wide pg-add" id="pgAdd">➕<span>' + faE(faT(st.items.length ? 'g_add_item' : 'g_pick_item')) + '</span></button>';
  if (st.items.length) {
    h += '<div class="pg-sum ' + (ok === false ? 'bad' : ok ? 'ok' : '') + '" id="pgSum">' + pgSumText(st) + '</div>';
    h += '<div class="pt-q pg-to-q">' + faE(faT('g_to')) + '</div><div class="pg-to">' + pgHolders(st).map(loc => '<button type="button" class="pg-dest' + (st.goesTo === loc ? ' on' : '') +
      '" data-pgto="' + faE(loc) + '">' + faE(typeof goodsLocLabel === 'function' ? goodsLocLabel(loc) : loc) + '</button>').join('') + '</div>';
  }
  return h + '</div>';
}

function pgSumText(st) {
  const sum = pgSum(st), ok = pgMatches(st, sum);
  if (sum === null) return '';
  return faE(faT('pg_sum')) + ' ' + pettyFmt(sum) + ' · ' + faE(faT('pg_receipt')) + ' ' + pettyFmt(parseFloat(st.total) || 0) + ' ' + faE(st.currency) +
    (ok === false ? '<br>⚠️ ' + faE(faT('w_LINES_DIFF')) : ok ? ' ✅' : '');
}

function pgBind(st) {
  const el = pettyEl();
  if (!el) return;
  const add = document.getElementById('pgAdd');
  if (add) add.onclick = () => pgPickItem(st);
  const live = () => {
    (st.items || []).forEach((l, i) => { const t = el.querySelector('[data-pgt="' + i + '"]'); if (t) t.textContent = pgNum(l.qty) > 0 && pgNum(l.unitPrice) !== null ? pettyFmt(pgNum(l.qty) * pgNum(l.unitPrice)) : '–'; });
    const s = document.getElementById('pgSum');
    if (s) { const ok = pgMatches(st, pgSum(st)); s.className = 'pg-sum ' + (ok === false ? 'bad' : ok ? 'ok' : ''); s.innerHTML = pgSumText(st); }
  };
  el.querySelectorAll('[data-pgq]').forEach(x => x.oninput = () => { st.items[+x.dataset.pgq].qty = x.value; live(); });
  el.querySelectorAll('[data-pgp]').forEach(x => x.oninput = () => { st.items[+x.dataset.pgp].unitPrice = x.value; live(); });
  el.querySelectorAll('[data-pgu]').forEach(x => x.oninput = () => { st.items[+x.dataset.pgu].unit = x.value; });
  el.querySelectorAll('[data-pgdel]').forEach(b => b.onclick = () => { st.items.splice(+b.dataset.pgdel, 1); pettyRender(); });
  el.querySelectorAll('[data-pgto]').forEach(b => b.onclick = () => { st.goesTo = b.dataset.pgto; pettyRender(); });
  // People / cars for "Where does it go?" (from the Goods tab data).
  if (st.items && st.items.length && typeof goodsInfoData !== 'undefined' && !goodsInfoData && !window._pgLoading && navigator.onLine) {
    window._pgLoading = true;
    callAPI('fa_goods_info').then(r => { if (r && r.success) { goodsInfoData = r; pettyRender(); } }).catch(() => {});
  }
}

function pgPickItem(st) {
  const items = (window._inventoryData || []).map(i => ({ code: i.code || '', name: i.name || i.code, unit: i.unit || '' }));
  const m = faOpenModal('<h3>📦 ' + faE(faT('g_pick_item')) + '</h3>' +
    '<input class="g-input" id="pgSearch" placeholder="🔎 ' + faE(faT('g_search')) + '">' +
    '<div class="g-pick-list">' + items.map((it, n) => '<button type="button" class="g-pick" data-n="' + n + '"><b>' + faE(it.name) + '</b><small>' +
      faE(it.code !== it.name ? it.code : '') + '</small></button>').join('') + '</div>' +
    '<button type="button" class="fa-big fa-wide g-new-item">✏️<span>' + faE(faT('g_not_listed')) + '</span></button>' +
    '<button class="fa-big fa-wide fa-pp-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button>');
  const take = (it, isNew) => {
    st.items.push({ code: it.code, name: it.name, unit: it.unit, qty: '1', unitPrice: '', isNew: !!isNew });
    if (!st.goesTo) st.goesTo = pgHolders(st)[0];
    faCloseModal(m); pettyRender();
  };
  m.querySelectorAll('.g-pick').forEach(b => b.onclick = () => take(items[+b.dataset.n], false));
  m.querySelector('#pgSearch').oninput = (e) => {
    const q = e.target.value.trim().toLowerCase();
    m.querySelectorAll('.g-pick').forEach(b => { const it = items[+b.dataset.n]; b.hidden = !!q && (it.name + ' ' + it.code).toLowerCase().indexOf(q) === -1; });
  };
  m.querySelector('.g-new-item').onclick = () => {
    const name = (m.querySelector('#pgSearch').value || '').trim();
    if (!name) { m.querySelector('#pgSearch').focus(); return; }
    take({ code: '', name: name, unit: '' }, true);
  };
  m.querySelector('.fa-pp-cancel').onclick = () => faCloseModal(m);
}

// Checks before saving; returns an error text or ''.
function pgCheck(st) {
  if (PG_CATS.indexOf(st.cat) === -1 || !(st.items || []).length) return '';
  if (st.items.some(l => !(pgNum(l.qty) > 0))) return faT('g_need_qty');
  if (st.items.some(l => l.isNew && !String(l.unit || '').trim())) return faT('pg_need_unit');
  if (!st.goesTo) return faT('g_need_to');
  return '';
}

function pgPayload(st) {
  if (PG_CATS.indexOf(st.cat) === -1 || !(st.items || []).length) return {};
  return { goesTo: st.goesTo, items: st.items.map(l => ({ code: l.code, name: l.name, unit: l.unit, qty: pgNum(l.qty), unitPrice: pgNum(l.unitPrice) === null ? '' : pgNum(l.unitPrice) })) };
}
