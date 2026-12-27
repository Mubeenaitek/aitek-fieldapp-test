// ======================================================
// GOODS tab: receive (GRN), move (transfer), return to supplier, stock
// ======================================================
// Big buttons, icons, the person's language, almost no typing. Saves go
// through the offline queue (fa_goods_save); the server gives the
// document number (GRN-YYNNNN / TR-YYNNNN / RT-YYNNNN). Technicians never
// see a cost; the admin sees stock value, cost per project and can type
// the purchase cost of GRN lines.

const GOODS_MODES = [
  { k: 'dn', icon: '🧾', type: 'DN' }, { k: 'site', icon: '🔙', type: 'SITE_RETURN' }, // part F: ret.js
  { k: 'grn', icon: '📥', type: 'GRN' }, { k: 'transfer', icon: '🔄', type: 'TRANSFER' },
  { k: 'return', icon: '↩️', type: 'RETURN' }, { k: 'stock', icon: '📦' }
];
const GOODS_TYPE_ICON = { GRN: '📥', TRANSFER: '🔄', RETURN: '↩️', DN: '🧾', PETTY_PURCHASE: '💵', SITE_RETURN: '🔙' };
let goodsState = null;
let goodsInfoData = null;
let goodsAdminData = null;
let goodsMsgText = '';
let goodsDnData = null; // my delivery notes (fa_dn_list)

const goodsLine = () => ({ code: '', name: '', unit: '', qty: 1, serials: '', unitCost: '', showSer: false, sn: [], snManual: [], barcode: '', labels: [], request: '' });
// GRN: a line takes serials when the item is flagged, or once a label was scanned for it.
const goodsSnLine = (l) => goodsIsSer(l) || !!(l && l.labels && l.labels.length);
const goodsNew = (mode) => ({ mode: mode || 'grn', from: (mode || 'grn') === 'grn' ? '' : goodsMe(),
  // A GRN goes to me (technician) or the Store (admin) unless changed.
  to: (mode || 'grn') === 'grn' ? (faIsAdmin() && !faIsTech() ? 'Store' : goodsMe()) : '', supplier: '', supplierOther: false, projectId: '', lines: [goodsLine()], photo: null,
  customerName: '', designation: '', mobile: '', signature: '', dnNo: '', ret: [],
  // Part C (GRN): payment, bill no / total, reason for typed serials.
  payment: '', billNo: '', billTotal: '', billVat: '', manualReason: '' });
const goodsMe = () => 'Person:' + (faSession ? faSession.name : '');
const goodsKey = (code, name) => String(code || '').trim() ? 'c:' + String(code).trim().toUpperCase() : 'n:' + String(name || '').trim().toLowerCase();
const goodsQ = (n) => Math.round((Number(n) || 0) * 1000) / 1000;
// Part C: serialized items (ItemFlags / Inventory "Serialized", sent by fa_goods_info).
function goodsIsSer(l) {
  const keys = (goodsInfoData && goodsInfoData.serialized) || [];
  if (!l || !l.name) return false;
  return (String(l.code || '').trim() && keys.indexOf('c:' + String(l.code).trim().toUpperCase()) !== -1) || keys.indexOf('n:' + String(l.name).trim().toLowerCase()) !== -1;
}
const GOODS_PAY = [{ k: 'PAID_BY_PERSON', icon: '💵', t: 'g_pay_me' }, { k: 'AITEK', icon: '🏢', t: 'g_pay_aitek' }, { k: 'SUPPLIER_CREDIT', icon: '🧾', t: 'g_pay_credit' }];

function goodsLocLabel(loc) {
  const s = String(loc || '');
  if (s === 'Store') return '🏬 ' + faT('g_store');
  if (s === goodsMe()) return '🙋 ' + faT('g_me');
  const m = s.match(/^(Car|Person|Site|Supplier):(.*)$/);
  if (!m) return s;
  return ({ Car: '🚗 ', Person: '👷 ', Site: '🏗️ ', Supplier: '🏭 ' })[m[1]] + m[2];
}

function goodsShow() {
  if (!goodsState) goodsState = goodsNew('dn');
  goodsRender();
  goodsLoad();
}

async function goodsLoad() {
  const key = faStoreKey('fa_goods_' + (faSession ? faSession.name : ''));
  if (navigator.onLine) {
    try { const r = await callAPI('fa_goods_info'); if (r && r.success) { goodsInfoData = r; localStorage.setItem(key, JSON.stringify(r)); } } catch (e) { /* cache */ }
    try { const d = await callAPI('fa_dn_list'); if (d && d.success) goodsDnData = d.notes; } catch (e) { /* offline */ }
    if (typeof retLoad === 'function') await retLoad();
    if (faIsAdmin()) { try { const a = await callAPI('fa_admin_goods'); if (a && a.success) goodsAdminData = a; } catch (e) { /* offline */ } }
  }
  if (!goodsInfoData) { try { goodsInfoData = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { goodsInfoData = null; } }
  goodsRender();
}

// Called by the offline queue when something was saved / failed.
function goodsOnQueueChange() {
  if (document.getElementById('tab-goods') && document.getElementById('tab-goods').classList.contains('active')) goodsLoad();
}

function goodsHolders() {
  const h = (goodsInfoData && goodsInfoData.holders) || ['Store', goodsMe()];
  const me = goodsMe();
  // Me first, then Store, cars, other people.
  return [me].concat(h.filter(x => x !== me));
}

function goodsHave(loc) {
  const st = (goodsInfoData && goodsInfoData.stock && goodsInfoData.stock[loc]) || [];
  const out = {};
  st.forEach(i => { out[goodsKey(i.code, i.name)] = i; });
  return out;
}

function goodsChips(id, cur, list) {
  return '<div class="g-chips" id="' + id + '">' + list.map(l => '<button type="button" class="g-chip' + (l === cur ? ' on' : '') + '" data-v="' + faE(l) + '">' +
    faE(goodsLocLabel(l)) + '</button>').join('') + '</div>';
}

function goodsSuppliers() {
  return ((typeof dropdownData !== 'undefined' && dropdownData && dropdownData.suppliers) || []).map(s => s.name).filter(Boolean).sort();
}

// Board 1H: three main tiles (Receive, Deliver, Return from site) plus a "More" tile (faulty return, move, stock) = a row of four.
const GOODS_MAIN = ['grn', 'dn', 'site'];
let goodsMoreOpen = false;
function goodsModesHtml(st) {
  const tile = m => '<button type="button" class="g-mode' + (st.mode === m.k ? ' on' : '') + '" data-mode="' + m.k + '">' +
    '<span class="g-mode-ico">' + m.icon + '</span><span>' + faE(faT('g_' + m.k)) + '</span></button>';
  const main = GOODS_MAIN.map(k => GOODS_MODES.find(m => m.k === k)).filter(Boolean);
  const rest = GOODS_MODES.filter(m => GOODS_MAIN.indexOf(m.k) < 0);
  const open = goodsMoreOpen || rest.some(m => m.k === st.mode);
  return '<div class="g-modes">' + main.map(tile).join('') +
    '<button type="button" class="g-more-btn' + (open ? ' on' : '') + '" aria-expanded="' + open + '"><span class="g-mode-ico">' + faIco('add') + '</span><span>' + faE(faT('more')) + '</span></button>' +
    (open ? '<div class="g-more-row">' + rest.map(tile).join('') + '</div>' : '') + '</div>';
}

function goodsRender() {
  const el = document.getElementById('goodsApp');
  if (!el || !faSession) return;
  const st = goodsState;
  let h = (faIsAdmin() ? goodsPendingHtml() + retRmaHtml() : '') + goodsModesHtml(st);
  if (st.mode === 'stock') h += goodsStockHtml();
  else if (st.mode === 'site') h += retFormHtml() + retListHtml();
  else h += goodsFormHtml();
  if (st.mode === 'dn' || st.mode === 'stock') h += goodsDnListHtml();
  h += goodsRecentHtml();
  if (faIsAdmin()) h += goodsAdminHtml();
  el.innerHTML = h;
  goodsBind(el);
}

function goodsStep(n, label, body) {
  return '<div class="pt-step"><div class="pt-q"><b>' + n + '</b> ' + faE(label) + '</div>' + body + '</div>';
}

function goodsFormHtml() {
  const st = goodsState;
  const admin = faIsAdmin();
  let h = '', n = 0;
  const sups = goodsSuppliers();
  const supHtml = () => '<select id="gSupplier" class="g-select"><option value="">— ' + faE(faT('g_choose')) + ' —</option>' +
    sups.map(s => '<option' + (s === st.supplier && !st.supplierOther ? ' selected' : '') + '>' + faE(s) + '</option>').join('') +
    '<option value="__other"' + (st.supplierOther ? ' selected' : '') + '>✏️ ' + faE(faT('g_other')) + '</option></select>' +
    (st.supplierOther ? '<input id="gSupplierOther" class="g-input" value="' + faE(st.supplier) + '" placeholder="' + faE(faT('g_supplier_name')) + '">' : '');
  const photoBtn = (req) => '<button type="button" class="fa-big fa-wide g-photo' + (st.photo ? ' on' : '') + '" id="gPhoto">' + (st.photo ? '✅📷' : '📷') +
    '<span>' + faE(st.photo ? faT('g_photo_ok') : faT(req ? 'g_bill' : 'g_photo_opt')) + '</span></button>';
  if (st.mode === 'dn') {
    h += goodsStep(++n, faT('dn_project'), '<select id="goodsProjectId" class="fa-projectid-select"><option value="">— ' + faE(faT('g_choose')) + ' —</option></select>');
    // Part E: a technician delivers from the Store, a car or his own stock.
    h += goodsStep(++n, faT('g_from'), goodsChips('gFrom', st.from, goodsHolders().filter(x => admin || !/^Person:/.test(x) || x === goodsMe())));
  } else if (st.mode === 'grn') {
    h += goodsStep(++n, faT('g_supplier'), supHtml());
    h += goodsStep(++n, faT('g_bill'), photoBtn(true));
    h += goodsStep(++n, faT('g_project'), '<select id="goodsProjectId" class="fa-projectid-select"><option value="">— ' + faE(faT('g_store_stock')) + ' —</option></select>');
    // 🤖 Smart receipt (receipt.js): read the bill -> the items below are filled in.
    if (st.photo || st.receiptId) h += goodsStep(++n, faT('rc_read'), st.receiptId ? '<div class="rc-chosen ok">✅ ' + faE(st.receiptId) + ' · ' + faE(faT('rc_done')) + '</div>'
      : '<button type="button" class="fa-big fa-wide rc-read" id="gRead">🤖<span>' + faE(faT('rc_read')) + '</span></button>');
    h += goodsStep(++n, faT('g_to'), goodsChips('gTo', st.to, goodsHolders()));
    const pays = GOODS_PAY.filter(p => !(p.k === 'PAID_BY_PERSON' && goodsInfoData && goodsInfoData.noPersonPay));
    h += goodsStep(++n, faT('g_pay'), '<div class="g-chips g-pay" id="gPay">' + pays.map(p => '<button type="button" class="g-chip' + (st.payment === p.k ? ' on' : '') + '" data-v="' + p.k + '">' +
      p.icon + ' ' + faE(faT(p.t)) + '</button>').join('') + '</div>' +
      '<div class="g-bill"><label>' + faE(faT('g_billno')) + '<input id="gBillNo" class="g-input" autocomplete="off" value="' + faE(st.billNo) + '"></label>' +
      '<label>' + faE(faT('g_billtotal')) + '<input id="gBillTotal" class="g-input" type="number" inputmode="decimal" step="0.001" min="0" value="' + faE(st.billTotal) + '"></label></div>');
  } else if (st.mode === 'transfer') {
    h += goodsStep(++n, faT('g_from'), goodsChips('gFrom', st.from, goodsHolders()));
    h += goodsStep(++n, faT('g_to2'), goodsChips('gTo', st.to, goodsHolders().filter(x => x !== st.from)));
  } else {
    h += goodsStep(++n, faT('g_from'), goodsChips('gFrom', st.from, goodsHolders()));
    h += goodsStep(++n, faT('g_supplier'), supHtml());
    h += goodsStep(++n, faT('g_photo_opt'), photoBtn(false));
  }
  const have = st.from ? goodsHave(st.from) : {};
  const left = st.mode === 'dn' ? goodsScopeLeft(st.projectId) : null;
  h += goodsStep(++n, faT('g_items'), st.lines.map((l, i) => {
    const hv = l.name && st.from ? (have[goodsKey(l.code, l.name)] || {}).qty || 0 : null;
    return '<div class="g-line" data-i="' + i + '">' +
      '<button type="button" class="g-item' + (l.name ? ' on' : '') + '" data-pick="' + i + '">' + (l.name ? '<b>' + faE(l.name) + '</b>' + (l.code && l.code !== l.name ? '<small>' + faE(l.code) + '</small>' : '')
        : '<span>📦 ' + faE(faT('g_pick_item')) + '</span>') + '</button>' +
      '<div class="g-qty"><button type="button" class="g-minus" data-i="' + i + '">−</button><input type="number" inputmode="decimal" min="0" step="any" class="g-qin" data-i="' + i + '" value="' + faE(l.qty) + '">' +
      '<button type="button" class="g-plus" data-i="' + i + '">+</button><span class="g-unit">' + faE(l.unit) + '</span>' +
      (st.lines.length > 1 ? '<button type="button" class="g-del" data-i="' + i + '" aria-label="remove">✖️</button>' : '') + '</div>' +
      (left && l.name && goodsOffScope(left, l) ? '<div class="g-appr">⏳ ' + faE(faT('dn_needs_ok')) + '</div>' : '') +
      (hv !== null ? '<div class="g-have' + (hv < l.qty ? ' low' : '') + '">' + faE(faT('g_there', { n: goodsQ(hv) })) + '</div>' : '') +
      (st.mode === 'dn' && !admin && l.name && hv !== null && hv < goodsQ(l.qty) && !(left && goodsOffScope(left, l)) ? '<div class="g-appr">⏳ ' + faE(faT('dn_not_enough')) + '</div>' : '') +
      (st.mode === 'dn' && goodsIsSer(l) ? '<button type="button" class="fa-big fa-wide g-scan g-snpick' + (l.sn.length && l.sn.length === goodsQ(l.qty) ? ' ok' : '') + '" data-i="' + i + '">🔢<span>' + faE(faT('dn_pick_serials')) +
        ' ' + l.sn.length + ' / ' + goodsQ(l.qty) + '</span></button>' + (l.sn.length ? '<div class="g-sns">' + l.sn.map(s => '<span>' + faE(s) + '</span>').join('') + '</div>' : '')
      : (st.mode === 'grn' && goodsSnLine(l) ? '<button type="button" class="fa-big fa-wide g-scan g-lbl' + (l.sn.length === goodsQ(l.qty) ? ' ok' : '') + '" data-i="' + i + '">📷<span>' + faE(faT('lb_scan')) +
        ' ' + l.sn.length + ' / ' + goodsQ(l.qty) + '</span></button>' + (l.request ? '<div class="g-appr">⏳ ' + faE(l.request) + '</div>' : '') +
        (l.sn.length ? '<div class="g-sns">' + l.sn.map((s, k) => '<span>' + (l.snManual.indexOf(s) !== -1 ? '✏️' : '') + faE(s) + ((l.labels.find(x => x.serial === s) || {}).mac ? ' <small>' + faE(l.labels.find(x => x.serial === s).mac) + '</small>' : '') +
          ' <button type="button" class="g-snx" data-i="' + i + '" data-k="' + k + '" aria-label="remove">✖️</button></span>').join('') + '</div>' : '')
      : st.mode === 'grn' ? ''
      : '<button type="button" class="fa-link g-ser-btn" data-i="' + i + '">🔢 ' + faE(faT('g_serials')) + (l.serials ? ' (' + l.serials.split(/[\s,;]+/).filter(Boolean).length + ')' : '') + '</button>' +
      (l.showSer ? '<textarea class="g-ser" data-i="' + i + '" rows="2" placeholder="SN1, SN2 …">' + faE(l.serials) + '</textarea>' : ''))) +
      (admin && st.mode === 'grn' ? '<input type="number" min="0" step="0.001" class="g-cost" data-i="' + i + '" placeholder="Unit cost BHD (admin, optional)" value="' + faE(l.unitCost) + '">' : '') +
      '</div>';
  }).join('') + (st.mode === 'grn' ? '<button type="button" class="fa-big fa-wide g-scan" id="gLblNew">📷<span>' + faE(faT('lb_scan')) + '</span></button>' : '') +
    '<button type="button" class="fa-big fa-wide g-addline" id="gAddLine">➕<span>' + faE(faT('g_add_item')) + '</span></button>');
  if (st.mode === 'dn') {
    h += goodsStep(++n, faT('g_photo_opt'), photoBtn(false));
    h += goodsStep(++n, faT('dn_customer'),
      '<input id="gCustName" class="g-input" autocomplete="off" value="' + faE(st.customerName) + '" placeholder="' + faE(faT('dn_name')) + '">' +
      '<input id="gCustDes" class="g-input" autocomplete="off" value="' + faE(st.designation) + '" placeholder="' + faE(faT('dn_designation')) + '">' +
      '<input id="gCustMob" class="g-input" type="tel" inputmode="tel" autocomplete="off" value="' + faE(st.mobile) + '" placeholder="' + faE(faT('dn_mobile')) + '">');
    h += goodsStep(++n, faT('dn_sign'), '<div class="g-sigwrap"><canvas id="gSig" class="g-sig"></canvas>' +
      '<button type="button" class="btn-secondary g-sig-clear" id="gSigClear">🧽 ' + faE(faT('dn_clear')) + '</button></div>');
  }
  if (st.mode !== 'stock') h += faNoteBoxHtml('gNote', st.note);
  h += '<div class="pt-msg" id="gMsg">' + faE(goodsMsgText) + '</div>' +
    '<button type="button" class="fa-big fa-wide pt-save" id="gSave">💾<span>' + faE(faT('g_save')) + '</span></button>';
  return h;
}

function goodsStockList(loc, open) {
  const st = (goodsInfoData && goodsInfoData.stock && goodsInfoData.stock[loc]) || [];
  return '<details class="g-stock"' + (open ? ' open' : '') + '><summary>' + faE(goodsLocLabel(loc)) + ' <small>(' + st.length + ')</small></summary>' +
    (st.length ? '<table>' + st.map(i => '<tr class="' + (i.qty < 0 ? 'neg' : '') + '"><td>' + faE(i.name) + '</td><td><b>' + goodsQ(i.qty) + '</b> ' + faE(i.unit) + '</td></tr>').join('') + '</table>'
      : '<p class="hint">' + faE(faT('g_nothing')) + '</p>') + '</details>';
}

function goodsStockHtml() {
  if (!goodsInfoData) return '<p class="hint">⏳</p>';
  return '<div class="g-stocks">' + goodsHolders().map((l, i) => goodsStockList(l, i === 0)).join('') + '</div>';
}

function goodsRecentHtml() {
  const q = (typeof faQueueCache !== 'undefined' ? faQueueCache : []).filter(r => r.action === 'fa_goods_save' && r.user === (faSession && faSession.name))
    .sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);
  if (!q.length) return '';
  return '<div class="pt-recent"><h4>🕘 ' + faE(faT('recent')) + '</h4>' + q.map(r => {
    const p = r.payload || {};
    const where = p.type === 'DN' ? goodsLocLabel(p.from) + ' → ' + goodsLocLabel('Site:' + p.projectId) + ' · ' + (p.customerName || '')
      : p.type === 'GRN' ? goodsLocLabel('Supplier:' + p.supplier) + ' → ' + goodsLocLabel(p.to)
      : p.type === 'RETURN' ? goodsLocLabel(p.from) + ' → ' + goodsLocLabel('Supplier:' + p.supplier) : goodsLocLabel(p.from) + ' → ' + goodsLocLabel(p.to);
    return '<div class="pt-rec"><span class="pt-rec-st">' + (FA_STATUS_ICON[r.status] || '') + '</span><span class="pt-rec-ico">' + (GOODS_TYPE_ICON[p.type] || '📦') + '</span>' +
      '<span class="pt-rec-main"><b>' + faE(r.docNo || '…') + '</b> <small>' + faE(where) + ' · ' + (p.lines || []).length + ' ' + faE(faT('g_items_n')) + '</small>' +
      ((r.warnings || []).length ? '<span class="pt-rec-warn">⚠️ ' + r.warnings.map(w => faE(faT('gw_' + w))).join(' · ') + '</span>' : '') +
      (r.status === 'failed' && r.error ? '<span class="pt-rec-warn">❌ ' + faE(r.code ? faErrMsg({ code: r.code }) : r.error) + '</span>' : '') + '</span></div>';
  }).join('') + '</div>';
}

// ---------------- Admin ----------------
function goodsAdminHtml() {
  const a = goodsAdminData;
  if (!a) return '';
  const bhd = (v) => v === null || v === undefined ? '–' : Number(v).toFixed(3);
  let h = '<div class="g-admin"><h3>📦 Stock everywhere (admin)</h3>';
  h += a.stock.length ? a.stock.map(s => '<details class="g-stock"><summary>' + faE(goodsLocLabel(s.location)) + ' <small>(' + s.items.length + ' items · BHD ' + bhd(s.value) +
    (s.noCost ? ' · ' + s.noCost + ' without cost' : '') + ')</small></summary><table><tr><th>Item</th><th>Qty</th><th>Avg cost</th><th>Value</th></tr>' +
    s.items.map(i => '<tr class="' + (i.qty < 0 ? 'neg' : '') + '"><td>' + faE(i.name) + (i.code && i.code !== i.name ? ' <small>' + faE(i.code) + '</small>' : '') + '</td><td>' + goodsQ(i.qty) + ' ' + faE(i.unit) +
      '</td><td>' + bhd(i.avgCost) + '</td><td>' + (i.avgCost !== null && i.qty > 0 ? bhd(i.qty * i.avgCost) : '–') + '</td></tr>').join('') + '</table></details>').join('')
    : '<p class="hint">No movements yet.</p>';
  h += '<p class="hint">A minus quantity = more went out than was recorded coming in (opening stock not entered yet, or a missing GRN).</p>';
  h += '<h3>🏗️ Material per project</h3>' + (a.projects.length ? '<div class="fa-scope-wrap"><table class="fuel-table"><tr><th>Project</th><th>Bought for it (BHD)</th><th>Delivered to site (BHD)</th><th>Scope delivered</th></tr>' +
    a.projects.map(p => '<tr><td>' + faE(p.projectId) + '</td><td>' + bhd(p.bought) + (p.boughtNoCost ? ' <small>(' + p.boughtNoCost + ' line(s) without cost)</small>' : '') +
      '</td><td>' + bhd(p.delivered) + (p.deliveredNoCost ? ' <small>(' + p.deliveredNoCost + ' line(s) without cost)</small>' : '') +
      '</td><td>' + (p.scopePct === null ? '–' : p.scopePct + '% · ' + p.linesDone + '/' + p.scopeLines + ' lines') + '</td></tr>').join('') + '</table></div>' : '<p class="hint">No project material yet.</p>');
  // Tools register (bought with petty cash): who holds each tool now.
  h += '<h3>🔧 Tools register</h3>' + ((a.tools || []).length ? '<table class="fuel-table"><tr><th>Tool</th><th>Bought</th><th>Who has it now</th><th>Bought (petty)</th></tr>' +
    a.tools.map(t => '<tr><td>' + faE(t.name) + (t.code && t.code !== t.name ? ' <small>' + faE(t.code) + '</small>' : '') + '</td><td>' + goodsQ(t.bought) + ' ' + faE(t.unit) + '</td><td>' +
      (t.holders.length ? t.holders.map(x => faE(goodsLocLabel(x.location)) + ' × ' + goodsQ(x.qty)).join('<br>') : '<span class="car-due">not found</span>') + '</td><td><small>' +
      t.purchases.map(p => faE(p.on) + ' ' + faE(p.by) + ' · ' + faE(p.pettyId) + ' / ' + faE(p.docNo) + (p.price !== null ? ' · BHD ' + bhd(p.price) : '')).join('<br>') + '</small></td></tr>').join('') + '</table>' +
    '<p class="hint">To hand a tool to someone else, use 🔄 Move.</p>' : '<p class="hint">No tools bought with petty cash yet.</p>');
  // New items typed by technicians: confirm (and give the item code) - never sent to Manager.io.
  h += '<h3>🆕 New items to confirm' + ((a.newItems || []).length ? ' (' + a.newItems.length + ')' : '') + '</h3>' + ((a.newItems || []).length ? a.newItems.map(n =>
    '<div class="db-row g-newitem"><b>' + faE(n.name) + '</b> · ' + faE(n.unit) + ' <small>' + faE(n.by) + ' ' + faE(n.at) + ' · ' + faE(n.pettyId) + ' / ' + faE(n.docNo) + '</small>' +
    '<div class="g-newitem-row"><input type="text" class="g-input g-newcode" placeholder="Item code (optional)" data-name="' + faE(n.name) + '">' +
    '<button type="button" class="btn-secondary g-newok" data-name="' + faE(n.name) + '">✅ Confirm</button></div></div>').join('') +
    '<p class="hint">Add the item in Manager.io yourself if you want it there; the app never writes to Manager.io.</p>' : '<p class="hint">Nothing to confirm.</p>');
  // New items from 📷 Scan label: the code is made in Manager.io (outside the app), imported, then linked here.
  const irq = a.itemRequests || [];
  h += '<h3>🆕 ' + 'New item requests (from labels)' + (irq.length ? ' (' + irq.length + ')' : '') + '</h3>' + (irq.length ? irq.map(q =>
    '<div class="db-row g-newitem"><b>' + faE(q.requestId) + '</b> ' + faE([q.brand, q.description, q.model].filter(Boolean).join(' ')) +
    ' <small>' + faE([q.partNumber ? 'P/N ' + q.partNumber : '', q.ean ? 'EAN ' + q.ean : '', q.person, q.at, q.projectId, q.status, q.waiting + ' waiting'].filter(Boolean).join(' · ')) + '</small>' +
    q.photoUrls.map((u, k) => ' <a href="' + faE(u) + '" target="_blank" rel="noopener">📷' + (k + 1) + '</a>').join('') +
    '<div class="g-newitem-row"><input type="text" class="g-input g-irqcode" placeholder="' + 'Item code from Manager.io' + '">' +
    '<button type="button" class="btn-secondary g-irq" data-id="' + faE(q.requestId) + '" data-do="link">🔗 ' + 'Link to item code' + '</button>' +
    (q.status === 'REQUESTED' ? '<button type="button" class="btn-secondary g-irq" data-id="' + faE(q.requestId) + '" data-do="approve">✅ ' + 'Approve' + '</button>' : '') +
    '<button type="button" class="btn-secondary g-irq" data-id="' + faE(q.requestId) + '" data-do="reject">✖️ ' + 'Reject' + '</button></div></div>').join('') +
    '<p class="hint">Create the item in Manager.io (AITEK inventory code standard v2), import the item list, then link: the waiting GRN lines and serials get the code. The app never creates item codes.</p>'
    : '<p class="hint">Nothing waiting.</p>');
  h += '<h3>🧾 Recent documents</h3>' + (a.recent.length ? a.recent.map((d, di) => {
    const needCost = d.type === 'GRN' && d.lines.some(l => l.unitCost === null);
    return '<details class="g-doc"><summary>' + (GOODS_TYPE_ICON[d.type] || '') + ' <b>' + faE(d.docNo) + '</b> · ' + faE(d.date) + ' · ' + faE(goodsLocLabel(d.from)) + ' → ' + faE(goodsLocLabel(d.to)) +
      (d.projectId ? ' · ' + faE(d.projectId) : '') + ' · ' + faE(d.person) + (needCost ? ' · <span class="car-due">cost missing</span>' : '') + '</summary>' +
      (d.fileUrl ? '<p><a href="' + faE(d.fileUrl) + '" target="_blank" rel="noopener">📎 Bill / photo</a></p>' : '') + (d.notes ? '<p class="hint">' + faE(d.notes) + '</p>' : '') +
      '<table class="fuel-table"><tr><th>#</th><th>Item</th><th>Qty</th><th>Serials</th>' + (d.type === 'GRN' ? '<th>Unit cost BHD</th>' : '') + '</tr>' +
      d.lines.map(l => '<tr><td>' + l.lineNo + '</td><td>' + faE(l.name) + '</td><td>' + goodsQ(l.qty) + ' ' + faE(l.unit) + '</td><td><small>' + faE(l.serials) + '</small></td>' +
        (d.type === 'GRN' ? '<td><input type="number" min="0" step="0.001" class="g-dcost" data-line="' + l.lineNo + '" value="' + (l.unitCost === null ? '' : l.unitCost) + '"></td>' : '') + '</tr>').join('') + '</table>' +
      (d.type === 'GRN' ? '<button type="button" class="btn-secondary g-dcost-save" data-d="' + di + '">💾 Save costs</button>' : '') + '</details>';
  }).join('') : '<p class="hint">No documents yet.</p>');
  return h + '</div>';
}

// ---------------- Item picker ----------------
function goodsItemsFor() {
  const st = goodsState;
  const out = [], seen = {};
  const add = (i, extra) => { const k = goodsKey(i.code, i.name); if (seen[k]) return; seen[k] = true; out.push(Object.assign({ code: i.code || '', name: i.name || i.code, unit: i.unit || '' }, extra || {})); };
  const scope = st.projectId ? (window._faScope || {})[st.projectId] : null;
  const mats = scope ? scope.filter(i => !i.tool) : null; // tools are carried, never moved as goods
  // Part E: a delivery note offers what "from" holds AND the project's scope has;
  // everything else is still possible but waits for the admin.
  if (st.mode === 'dn' && st.from) {
    const have = goodsHave(st.from);
    const inScope = (i) => !mats || !mats.length || mats.some(m => goodsKey(m.code, m.name) === goodsKey(i.code, i.name));
    Object.values(have).filter(i => i.qty > 0 && inScope(i)).forEach(i => add(i, { have: i.qty }));
    Object.values(have).filter(i => i.qty > 0 && !inScope(i)).forEach(i => add(i, { have: i.qty, wait: true }));
    (mats || []).forEach(i => add(i, { have: 0, wait: true }));
    return { items: out, scoped: !!(mats && mats.length), dn: true };
  }
  // What is at "from" first (with how many), then the project's scope, then everything.
  if (st.from) Object.values(goodsHave(st.from)).filter(i => i.qty > 0).forEach(i => add(i, { have: i.qty }));
  if (mats && mats.length) mats.forEach(i => add(i, { scope: true }));
  return { items: out, scoped: !!(mats && mats.length) };
}

// Part E: pick the serials of one DN line from what is In Stock at "from" (tick or scan).
function goodsPickSerials(l) {
  const st = goodsState;
  const all = ((goodsInfoData && goodsInfoData.serialStock && goodsInfoData.serialStock[st.from]) || []);
  const k = goodsKey(l.code, l.name), kn = goodsKey('', l.name);
  const others = [].concat.apply([], st.lines.filter(x => x !== l).map(x => x.sn));
  const avail = all.filter(x => (x.key === k || x.key === kn || String(x.name).toLowerCase() === String(l.name).toLowerCase()) && others.indexOf(x.sn) === -1).map(x => x.sn);
  const chosen = l.sn.filter(s => avail.indexOf(s) !== -1);
  const m = faOpenModal('<h3>🔢 ' + faE(l.name) + '</h3><p class="hint">' + faE(faT('dn_serials_at', { where: goodsLocLabel(st.from), n: avail.length })) + '</p>' +
    '<button type="button" class="fa-big fa-wide g-scan" id="gSnScan">📷<span>' + faE(faT('lb_by_photo')) + '</span></button>' +
    '<div class="g-snlist">' + (avail.length ? avail.map(s => '<label class="g-sn"><input type="checkbox" value="' + faE(s) + '"' + (chosen.indexOf(s) !== -1 ? ' checked' : '') + '> ' + faE(s) + '</label>').join('')
      : '<p class="hint">' + faE(faT('dn_no_serials')) + '</p>') + '</div><div class="pt-msg" id="gSnMsg"></div>' +
    '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>' + faE(faT('sc_done')) + '</span></button><button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
  const tick = (s) => { const c = m.querySelector('.g-sn input[value="' + s.replace(/"/g, '') + '"]'); if (c) c.checked = true; return !!c; };
  m.querySelector('#gSnScan').onclick = async () => {
    const macs = all.filter(x => avail.indexOf(x.sn) !== -1).map(x => ({ sn: x.sn, mac: x.mac || '' }));
    const r = await lblScan({ mode: 'dn', projectId: st.projectId, title: l.name, pickable: macs, taken: others, multi: true });
    if (!r) return;
    const bad = r.units.map(u => u.serial).filter(s => !tick(s));
    const msg = m.querySelector('#gSnMsg');
    msg.textContent = bad.length ? '⚠️ ' + faT('dn_not_here', { list: bad.join(', ') }) : ''; msg.style.display = bad.length ? 'block' : 'none';
  };
  m.querySelector('.fa-no').onclick = () => faCloseModal(m);
  m.querySelector('.fa-yes').onclick = () => {
    l.sn = Array.from(m.querySelectorAll('.g-sn input:checked')).map(c => c.value);
    l.qty = l.sn.length || l.qty;
    faCloseModal(m);
    goodsRender();
  };
}

function goodsPickItem(i) {
  const { items, scoped, dn } = goodsItemsFor();
  if (!scoped && !dn) {
    ipPick({ allowNew: true, top: items }).then(it => {
      if (!it) return;
      Object.assign(goodsState.lines[i], { code: it.code, name: it.name, unit: it.unit });
      goodsRender();
    });
    return;
  }
  const m = faOpenModal('<h3>📦 ' + faE(faT('g_pick_item')) + '</h3>' +
    (scoped ? '<p class="hint">📋 ' + faE(faT('g_scope_only')) + '</p>' : '') +
    '<input class="g-input" id="gSearch" placeholder="🔎 ' + faE(faT('g_search')) + '">' +
    '<div class="g-pick-list">' + items.map((it, n) => '<button type="button" class="g-pick" data-n="' + n + '"><b>' + faE(it.name) + '</b>' +
      '<small>' + faE([it.code !== it.name ? it.code : '', it.have !== undefined ? faT('g_there', { n: goodsQ(it.have) }) : '', it.wait ? '⏳ ' + faT('dn_needs_ok') : ''].filter(Boolean).join(' · ')) + '</small></button>').join('') + '</div>' +
    '<button type="button" class="fa-big fa-wide g-new-item">✏️<span>' + faE(faT('g_not_listed')) + '</span></button>' +
    '<button class="fa-big fa-wide fa-pp-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button>');
  const setLine = (it) => { Object.assign(goodsState.lines[i], { code: it.code, name: it.name, unit: it.unit }); faCloseModal(m); goodsRender(); };
  m.querySelectorAll('.g-pick').forEach(b => b.onclick = () => setLine(items[+b.dataset.n]));
  m.querySelector('#gSearch').oninput = (e) => {
    const q = e.target.value.trim().toLowerCase();
    m.querySelectorAll('.g-pick').forEach(b => { const it = items[+b.dataset.n]; b.hidden = !!q && (it.name + ' ' + it.code).toLowerCase().indexOf(q) === -1; });
  };
  m.querySelector('.g-new-item').onclick = () => {
    const name = (m.querySelector('#gSearch').value || '').trim();
    if (!name) { m.querySelector('#gSearch').focus(); return; }
    setLine({ code: '', name: name, unit: '' });
  };
  m.querySelector('.fa-pp-cancel').onclick = () => faCloseModal(m);
}

// ---------------- Events ----------------
function goodsBind(el) {
  const st = goodsState;
  el.querySelectorAll('.g-more-btn').forEach(b => b.onclick = () => { goodsMoreOpen = !goodsMoreOpen; goodsRender(); });
  el.querySelectorAll('.g-mode').forEach(b => b.onclick = () => {
    const mode = b.dataset.mode;
    goodsMsgText = '';
    if (mode === 'stock') { st.mode = 'stock'; goodsRender(); goodsLoad(); return; }
    goodsState = goodsNew(mode);
    goodsRender();
  });
  el.querySelectorAll('#gFrom .g-chip').forEach(b => b.onclick = () => { st.from = b.dataset.v; if (st.to === st.from) st.to = ''; goodsRender(); });
  el.querySelectorAll('#gTo .g-chip').forEach(b => b.onclick = () => { st.to = b.dataset.v; goodsRender(); });
  const sup = el.querySelector('#gSupplier');
  if (sup) sup.onchange = () => { st.supplierOther = sup.value === '__other'; st.supplier = st.supplierOther ? '' : sup.value; goodsRender(); };
  const supO = el.querySelector('#gSupplierOther');
  if (supO) supO.oninput = () => { st.supplier = supO.value; };
  const ph = el.querySelector('#gPhoto');
  if (ph) ph.onclick = async () => { const p = await faPickPhoto(); if (p) { st.photo = p; st.receiptId = ''; goodsRender(); } };
  const rd = el.querySelector('#gRead');
  if (rd) rd.onclick = async () => {
    const c = await rcScanFlow({ source: 'GRN', projectId: st.projectId, photo: Object.assign({ dataUrl: 'data:' + st.photo.mime + ';base64,' + st.photo.base64 }, st.photo) });
    if (!c) return;
    st.receiptId = c.receiptId;
    if (c.supplier && !st.supplier) { st.supplier = c.supplier; st.supplierOther = goodsSuppliers().indexOf(c.supplier) === -1; }
    st.lines = c.lines.map(l => Object.assign(goodsLine(), { code: l.code, name: l.name, unit: l.unit, qty: l.qty }));
    if (c.billNo) st.billNo = c.billNo;
    if (c.total) st.billTotal = c.total;
    if (c.vat) st.billVat = c.vat;
    goodsRender();
  };
  const ps = el.querySelector('#goodsProjectId');
  if (ps) {
    if (typeof faCascadeSet === 'function') faCascadeSet(ps, st.projectId);
    ps.addEventListener('change', () => { if (st.projectId !== ps.value) { st.projectId = ps.value; goodsRender(); } });
  }
  el.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => goodsPickItem(+b.dataset.pick));
  el.querySelectorAll('.g-qin').forEach(inp => inp.onchange = () => { st.lines[+inp.dataset.i].qty = inp.value; goodsRender(); });
  el.querySelectorAll('.g-minus').forEach(b => b.onclick = () => { const l = st.lines[+b.dataset.i]; l.qty = Math.max(0, goodsQ(l.qty) - 1); goodsRender(); });
  el.querySelectorAll('.g-plus').forEach(b => b.onclick = () => { const l = st.lines[+b.dataset.i]; l.qty = goodsQ(l.qty) + 1; goodsRender(); });
  el.querySelectorAll('.g-del').forEach(b => b.onclick = () => { st.lines.splice(+b.dataset.i, 1); goodsRender(); });
  el.querySelectorAll('.g-ser-btn').forEach(b => b.onclick = () => { const l = st.lines[+b.dataset.i]; l.showSer = !l.showSer; goodsRender(); });
  el.querySelectorAll('.g-ser').forEach(t => t.oninput = () => { st.lines[+t.dataset.i].serials = t.value; });
  el.querySelectorAll('#gPay .g-chip').forEach(b => b.onclick = () => { st.payment = b.dataset.v; goodsRender(); });
  const bn = el.querySelector('#gBillNo'); if (bn) bn.oninput = () => { st.billNo = bn.value; };
  const bt = el.querySelector('#gBillTotal'); if (bt) bt.oninput = () => { st.billTotal = bt.value; };
  el.querySelectorAll('.g-lbl').forEach(b => b.onclick = () => goodsLabelScan(st.lines[+b.dataset.i]));
  const lblNew = el.querySelector('#gLblNew'); if (lblNew) lblNew.onclick = () => goodsLabelScan(null);
  el.querySelectorAll('.g-snx').forEach(b => b.onclick = () => {
    const l = st.lines[+b.dataset.i], s = l.sn[+b.dataset.k];
    l.sn.splice(+b.dataset.k, 1); l.snManual = l.snManual.filter(x => x !== s); l.labels = l.labels.filter(x => x.serial !== s);
    goodsRender();
  });
  el.querySelectorAll('.g-snpick').forEach(b => b.onclick = () => goodsPickSerials(st.lines[+b.dataset.i]));
  el.querySelectorAll('.g-cost').forEach(t => t.oninput = () => { st.lines[+t.dataset.i].unitCost = t.value; });
  [['gCustName', 'customerName'], ['gCustDes', 'designation'], ['gCustMob', 'mobile']].forEach(([id, k]) => { const i = el.querySelector('#' + id); if (i) i.oninput = () => { st[k] = i.value; }; });
  const sig = el.querySelector('#gSig');
  if (sig) goodsSigInit(sig);
  el.querySelectorAll('.g-share').forEach(b => b.onclick = () => goodsDnShare(b.dataset.doc, b.dataset.which || ''));
  el.querySelectorAll('.g-dec').forEach(b => b.onclick = () => { b.parentNode.querySelectorAll('.g-dec').forEach(x => x.classList.toggle('on', x === b)); });
  el.querySelectorAll('.g-dec-save').forEach(b => b.onclick = () => goodsDnDecide(b));
  const add = el.querySelector('#gAddLine');
  if (add) add.onclick = () => { st.lines.push(goodsLine()); goodsRender(); };
  const save = el.querySelector('#gSave');
  if (save) save.onclick = goodsSave;
  const gn = el.querySelector('#gNote');
  if (gn) gn.oninput = () => { st.note = gn.value; };
  el.querySelectorAll('.g-newok').forEach(b => b.onclick = async () => {
    const inp = b.parentNode.querySelector('.g-newcode');
    b.disabled = true;
    const r = await callAPI('fa_admin_newItem', { body: { name: b.dataset.name, code: inp.value.trim() } }).catch(e => ({ error: e.message }));
    faToast(r && r.success ? '✅ ' + b.dataset.name + ' confirmed' + (r.updated ? ' · ' + r.updated + ' line(s) coded' : '') : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'err');
    goodsLoad();
  });
  el.querySelectorAll('.g-irq').forEach(b => b.onclick = async () => {
    const code = (b.parentNode.querySelector('.g-irqcode') || {}).value || '';
    if (b.dataset.do === 'link' && !code.trim()) { faToast('⚠️ ' + 'Item code from Manager.io', 'warn'); return; }
    b.disabled = true;
    const r = await callAPI('fa_admin_itemReq', { body: { requestId: b.dataset.id, do: b.dataset.do, itemCode: code.trim() } }).catch(e => ({ error: e.message }));
    faToast(r && r.success ? '✅ ' + b.dataset.id + (r.moves !== undefined ? ' · ' + r.moves + ' line(s), ' + r.serials + ' serial(s)' : '') : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'err');
    goodsLoad();
  });
  el.querySelectorAll('.g-dcost-save').forEach(b => b.onclick = async () => {
    const d = goodsAdminData.recent[+b.dataset.d];
    const costs = {};
    b.parentNode.querySelectorAll('.g-dcost').forEach(inp => { if (inp.value !== '') costs[inp.dataset.line] = inp.value; });
    try {
      const r = await callAPI('fa_admin_goodsCost', { body: { docNo: d.docNo, costs } });
      faToast(r && r.success ? '✅ ' + r.updated + ' cost(s) saved' : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'warn');
      goodsLoad();
    } catch (e) { faToast('📴 ' + faT('offline'), 'warn'); }
  });
  // Part F (ret.js) last: its lines share the .g-qin / .g-minus / .g-del look, its handlers win.
  retBind(el); retRmaBind(el);
}

function goodsMsg2() { const m = document.getElementById('gMsg'); if (m) m.textContent = goodsMsgText; }

// SHA-256 of the photo bytes (same as the server) for the duplicate-bill check.
async function goodsHash(b64) {
  const bin = atob(b64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const d = await crypto.subtle.digest('SHA-256', u);
  return Array.from(new Uint8Array(d)).map(b => ('0' + b.toString(16)).slice(-2)).join('');
}

// Serials typed by hand: one reason for the GRN (AuditLog).
function goodsAskReason() {
  return new Promise(resolve => {
    const m = faOpenModal('<h3>✏️ ' + faE(faT('sc_reason_title')) + '</h3><textarea class="g-input" id="gWhy" rows="3" placeholder="' + faE(faT('sc_reason_ph')) + '"></textarea>' +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>' + faE(faT('rc_confirm')) + '</span></button><button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
    m.querySelector('.fa-yes').onclick = () => { const v = m.querySelector('#gWhy').value.trim(); if (v.length < 3) return; faCloseModal(m); resolve(v); };
    m.querySelector('.fa-no').onclick = () => { faCloseModal(m); resolve(''); };
  });
}

function goodsMsg(key) { goodsMsgText = key ? faT(key) : ''; const m = document.getElementById('gMsg'); if (m) m.textContent = goodsMsgText; return false; }

// 📷 Scan label on Receive. l = the line (its item is known), or null = a new
// item from the label (matched by the server, or a new-item request).
async function goodsLabelScan(l) {
  const st = goodsState;
  const taken = [].concat.apply([], st.lines.map(x => x.sn));
  const r = await lblScan({ mode: 'grn', projectId: st.projectId || '', title: l ? l.name : faT('lb_title'), multi: true, taken: taken,
    item: l ? { code: l.code, name: l.name, unit: l.unit, request: l.request || '' } : null });
  if (!r || !r.units.length || !r.item) return;
  if (!l) {
    const it = r.item;
    l = st.lines.find(x => x.name && (it.code ? x.code === it.code : x.name === it.name) && (x.request || '') === (it.request || ''));
    if (!l) {
      l = st.lines.find(x => !x.name);
      if (!l) { l = goodsLine(); st.lines.push(l); }
      Object.assign(l, { code: it.code || '', name: it.name, unit: it.unit || l.unit || '', request: it.request || '', qty: 0 });
    }
  }
  r.units.forEach(u => {
    if (l.sn.indexOf(u.serial) !== -1) return;
    l.sn.push(u.serial);
    if (u.manual) l.snManual.push(u.serial);
    l.labels.push({ serial: u.serial, mac: u.mac, ean: u.ean, partNumber: u.partNumber, photoUrl: u.photoUrl, photo: u.photo || undefined });
    if (!l.barcode && u.ean) l.barcode = u.ean;
  });
  if (goodsQ(l.qty) < l.sn.length) l.qty = l.sn.length;
  goodsRender();
}

async function goodsSave() {
  const st = goodsState;
  const type = (GOODS_MODES.find(m => m.k === st.mode) || {}).type;
  if (type === 'DN') return goodsDnSave();
  if ((type === 'GRN' || type === 'RETURN') && !String(st.supplier || '').trim()) return goodsMsg('g_need_supplier');
  if (type === 'GRN' && !st.photo && !st.receiptId) return goodsMsg('g_need_bill');
  if (type !== 'GRN' && !st.from) return goodsMsg('g_need_from');
  if (type !== 'RETURN' && !st.to) return goodsMsg('g_need_to');
  const lines = st.lines.filter(l => l.name);
  if (!lines.length) return goodsMsg('g_need_items');
  if (lines.some(l => !(goodsQ(l.qty) > 0))) return goodsMsg('g_need_qty');
  if (type === 'GRN') {
    const ser = lines.filter(goodsSnLine);
    if (ser.some(l => Math.round(goodsQ(l.qty)) !== goodsQ(l.qty) || l.sn.length !== goodsQ(l.qty))) return goodsMsg('sc_need_serials');
    if (!st.payment) return goodsMsg('g_need_pay');
    if (!String(st.billNo || '').trim()) return goodsMsg('g_need_billno');
    if (!(Number(st.billTotal) > 0)) return goodsMsg('g_need_total');
    if (ser.some(l => l.snManual.length) && String(st.manualReason || '').trim().length < 3) {
      const why = await goodsAskReason();
      if (!why) return goodsMsg('sc_need_reason');
      st.manualReason = why;
    }
    // Same bill already on a GRN? (online only - the server checks again)
    if (navigator.onLine) {
      try {
        const hash = st.photo ? await goodsHash(st.photo.base64) : '';
        const c = await callAPI('fa_grn_check', { body: { supplier: st.supplier.trim(), billNo: st.billNo.trim(), photoHash: hash } });
        if (c && c.success && c.duplicate) { goodsMsgText = '⛔ ' + faT('g_dup_bill', { doc: c.duplicate }); goodsMsg2(); return false; }
      } catch (e) { /* offline: the server checks */ }
    }
  }
  goodsMsg('');
  const payload = {
    type: type, from: type === 'GRN' ? '' : st.from, to: type === 'RETURN' ? '' : st.to, supplier: st.supplier.trim(),
    projectId: type === 'GRN' ? st.projectId : '',
    lines: lines.map(l => ({ code: l.code, name: l.name, unit: l.unit, qty: goodsQ(l.qty), serials: type === 'GRN' && goodsSnLine(l) ? l.sn : l.serials,
      manualSerials: type === 'GRN' ? l.snManual : [], barcode: type === 'GRN' ? l.barcode : '', unitCost: faIsAdmin() ? l.unitCost : '',
      labels: type === 'GRN' ? l.labels : [], request: type === 'GRN' ? (l.request || '') : '' })),
    note: (st.note || '').trim(),
    receiptId: type === 'GRN' ? (st.receiptId || '') : '',
    payment: type === 'GRN' ? st.payment : '', billNo: type === 'GRN' ? String(st.billNo || '').trim() : '', billTotal: type === 'GRN' ? st.billTotal : '',
    billVat: type === 'GRN' ? st.billVat : '', manualReason: type === 'GRN' ? (st.manualReason || '') : '',
    files: [st.photo].filter(Boolean)
  };
  goodsState = goodsNew(st.mode);
  if (st.mode === 'grn') { goodsState.to = st.to; goodsState.supplier = st.supplier; goodsState.supplierOther = st.supplierOther; goodsState.payment = st.payment; }
  else goodsState.from = st.from;
  await faEnqueue(payload, 'fa_goods_save');
  goodsRender();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ======================================================
// Delivery Note (DN-YYNNNN): project -> from -> items -> customer signs
// ======================================================
// Lines inside the project's approved scope are fine; an item not in the
// scope, or more than is left of it, is marked "⏳ needs admin approval"
// (saved anyway - the admin decides). The customer PDF is made by the
// server and only shared when a person presses Share (WhatsApp / e-mail
// via the phone's own share sheet). Nothing is ever sent automatically.

// What is left of each scope item for a project: { key: qty left } (null = no scope known)
function goodsScopeLeft(pid) {
  const sc = pid ? (window._faScope || {})[pid] : null;
  if (!sc) return null;
  const out = {};
  sc.forEach(i => { if (!i.tool) out[goodsKey(i.code, i.name)] = Math.max(0, (Number(i.qty) || 0) - (Number(i.done) || 0)); });
  return out;
}

// True when this line (together with earlier lines of the same item) goes past the scope.
function goodsOffScope(left, line) {
  const k = goodsKey(line.code, line.name);
  if (!(k in left)) return true;
  let used = 0;
  for (const l of goodsState.lines) {
    if (goodsKey(l.code, l.name) !== k) continue;
    used += goodsQ(l.qty);
    if (l === line) break;
  }
  return used > left[k];
}

// ---------------- Signature pad ----------------
function goodsSigInit(cv) {
  const st = goodsState;
  const ratio = Math.max(1, window.devicePixelRatio || 1);
  const w = cv.clientWidth || 300, hgt = cv.clientHeight || 180;
  cv.width = w * ratio; cv.height = hgt * ratio;
  const ctx = cv.getContext('2d');
  ctx.scale(ratio, ratio);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, hgt);
  ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a2a66';
  if (st.signature) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, w, hgt); img.src = st.signature; }
  let drawing = false, moved = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = (e) => { drawing = true; moved = false; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); e.preventDefault(); };
  cv.onpointermove = (e) => { if (!drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); moved = true; e.preventDefault(); };
  cv.onpointerup = cv.onpointercancel = () => { if (!drawing) return; drawing = false; if (moved) st.signature = cv.toDataURL('image/png'); };
  const clr = document.getElementById('gSigClear');
  if (clr) clr.onclick = () => { st.signature = ''; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, hgt); };
}

async function goodsDnSave() {
  const st = goodsState;
  if (!st.projectId) return goodsMsg('dn_need_project');
  if (!st.from) return goodsMsg('g_need_from');
  const lines = st.lines.filter(l => l.name);
  if (!lines.length) return goodsMsg('g_need_items');
  if (lines.some(l => !(goodsQ(l.qty) > 0))) return goodsMsg('g_need_qty');
  if (lines.some(l => goodsIsSer(l) && l.sn.length !== goodsQ(l.qty))) return goodsMsg('dn_need_serials');
  if (!st.customerName.trim() || !st.designation.trim()) return goodsMsg('dn_need_customer');
  if (String(st.mobile).replace(/\D/g, '').length < 8) return goodsMsg('dn_need_mobile');
  if (!st.signature) return goodsMsg('dn_need_sign');
  goodsMsg('');
  const save = document.getElementById('gSave');
  if (save) save.disabled = true;
  const gps = await faGps(4000);
  const payload = {
    type: 'DN', projectId: st.projectId, from: st.from, customerName: st.customerName.trim(), designation: st.designation.trim(), mobile: st.mobile.trim(),
    signature: st.signature, lat: gps.lat === undefined ? '' : gps.lat, lng: gps.lng === undefined ? '' : gps.lng, accuracy: gps.accuracy === undefined ? '' : gps.accuracy,
    lines: lines.map(l => ({ code: l.code, name: l.name, unit: l.unit, qty: goodsQ(l.qty), serials: goodsIsSer(l) ? l.sn : l.serials })),
    note: (st.note || '').trim(),
    files: [st.photo].filter(Boolean)
  };
  // Next note: same project and same "from", new customer details.
  goodsState = goodsNew('dn');
  goodsState.projectId = st.projectId; goodsState.from = st.from;
  await faEnqueue(payload, 'fa_goods_save');
  goodsRender();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goodsDnListHtml() {
  const notes = goodsDnData || [];
  if (!notes.length) return '';
  const admin = faIsAdmin();
  return '<div class="pt-recent g-dnlist"><h4>🧾 ' + faE(faT('dn_my')) + '</h4>' + notes.slice(0, 12).map(n => {
    const ready = n.status === 'Ready';
    const waiting = n.lines.filter(l => l.status === 'PENDING').length;
    return '<div class="g-dn"><div class="g-dn-head"><b>' + faE(n.docNo) + '</b> <small>' + faE(n.date) + ' · ' + faE(n.projectId) +
      ' · ' + faE(n.customer) + (admin && n.person !== (faSession && faSession.name) ? ' · 👷 ' + faE(n.person) : '') + '</small></div>' +
      '<div class="g-dn-st ' + (ready ? 'ok' : 'wait') + '">' + (ready ? '✅ ' + faE(faT('dn_ready')) : '⏳ ' + faE(faT('dn_waiting')) + ' (' + waiting + ')') + '</div>' +
      '<div class="g-dn-btns">' + // Signed = PDF + Share for the person who made it, in every language (the
      // server makes the PDF on demand if it is not there yet).
      '<button type="button" class="fa-big g-share" data-doc="' + faE(n.docNo) + '">📤<span>' + faE(faT('dn_share')) + '</span></button>' +
      (admin ? '<button type="button" class="btn-secondary g-share" data-doc="' + faE(n.docNo) + '" data-which="internal">🔒 Internal DN (with cost)</button>' : '') + '</div></div>';
  }).join('') + '</div>';
}

// Share = the phone's own share sheet (WhatsApp, e-mail ...) chosen by the person.
async function goodsDnShare(docNo, which) {
  if (!navigator.onLine) { faToast('📴 ' + faT('offline'), 'warn'); return; }
  faToast('⏳ ' + docNo, 'ok');
  let r;
  try { r = await callAPI('fa_dn_pdf', { body: { docNo: docNo, which: which } }); } catch (e) { faToast('📴 ' + faT('offline'), 'warn'); return; }
  if (!r || !r.success) { faToast('❌ ' + ((r && r.error) || 'Error'), 'warn'); return; }
  const bin = atob(r.base64), arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  const file = new File([arr], r.name, { type: 'application/pdf' });
  if (which !== 'internal' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: r.name }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  // No share sheet (desktop): download the PDF.
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = r.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

// ---------------- Admin: lines waiting for approval ----------------
function goodsPendingHtml() {
  const p = (goodsAdminData && goodsAdminData.pending) || [];
  if (!p.length) return '';
  return '<div class="g-pending"><h3>⏳ Needs approval (' + p.reduce((s, d) => s + d.lines.length, 0) + ' line(s))</h3>' +
    '<p class="hint">Delivered outside the approved scope. Approve = kept as "Possible variation - bill" and added to the customer DN. Refuse = not delivered (stays with the holder).</p>' +
    p.map((d, di) => '<div class="g-pdoc"><div><b>' + faE(d.docNo) + '</b> · ' + faE(d.date) + ' · ' + faE(d.projectId) + ' · 👷 ' + faE(d.person) + ' · signed by ' + faE(d.customer) + '</div>' +
      d.lines.map(l => '<div class="g-pline"><span><b>' + faE(l.name) + '</b> ' + goodsQ(l.qty) + ' ' + faE(l.unit) + '<br><small>' + faE(l.reason) + '</small></span>' +
        '<span class="g-decs"><button type="button" class="g-dec" data-row="' + l.row + '" data-v="APPROVED">✅ Approve</button>' +
        '<button type="button" class="g-dec" data-row="' + l.row + '" data-v="REJECTED">❌ Refuse</button></span></div>').join('') +
      '<button type="button" class="fa-big g-dec-save" data-d="' + di + '">💾 Save decisions</button></div>').join('') + '</div>';
}

async function goodsDnDecide(btn) {
  const d = goodsAdminData.pending[+btn.dataset.d];
  const decisions = {};
  btn.parentNode.querySelectorAll('.g-dec.on').forEach(b => { decisions[b.dataset.row] = b.dataset.v; });
  if (!Object.keys(decisions).length) { faToast('Choose ✅ or ❌ for at least one line', 'warn'); return; }
  btn.disabled = true;
  try {
    const r = await callAPI('fa_admin_dnDecide', { body: { docNo: d.docNo, decisions: decisions } });
    faToast(r && r.success ? '✅ ' + r.approved + ' approved, ' + r.rejected + ' refused' + (r.waiting ? ' · ' + r.waiting + ' still waiting' : '') : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'warn');
  } catch (e) { faToast('📴 ' + faT('offline'), 'warn'); }
  goodsLoad();
}
