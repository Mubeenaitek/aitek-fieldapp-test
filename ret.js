// ======================================================
// GOODS → 🔙 RETURN FROM SITE (part F)
// ======================================================
// Always against the original Delivery Note: pick the DN, or scan a serial
// to find it. Each line: ✅ Good (back in stock), ⚠️ Faulty (RMA list),
// ❓ Missing (admin is told). Serialized items: tick / scan the serials that
// were delivered on that DN. Customer signature is optional. Saved through
// the offline queue (fa_ret_save); the server gives RN-YYNNNN + a PDF.

let retDnsData = null;  // fa_ret_dns: DNs with what can still come back
let retListData = null; // fa_ret_list: my return notes
const RET_CONDS = [{ k: 'GOOD', icon: '✅', t: 'rt_good' }, { k: 'FAULTY', icon: '⚠️', t: 'rt_faulty' }, { k: 'MISSING', icon: '❓', t: 'rt_missing' }];

async function retLoad() {
  if (!navigator.onLine) return;
  try { const a = await callAPI('fa_ret_dns'); if (a && a.success) retDnsData = a.dns; } catch (e) { /* offline */ }
  try { const b = await callAPI('fa_ret_list'); if (b && b.success) retListData = b.notes; } catch (e) { /* offline */ }
}

function retDn() { return (retDnsData || []).find(d => d.docNo === goodsState.dnNo) || null; }
function retTos() { const admin = faIsAdmin(); return goodsHolders().filter(x => admin || !/^Person:/.test(x) || x === goodsMe()); }

function retFormHtml() {
  const st = goodsState;
  if (!st.ret) st.ret = [];
  if (!st.to) st.to = faIsAdmin() && !faIsTech() ? 'Store' : goodsMe();
  let h = '', n = 0;
  if (!retDnsData) return '<p class="hint">' + faE(navigator.onLine ? '⏳ …' : '📴 ' + faT('rt_offline')) + '</p>';
  const dns = retDnsData;
  h += goodsStep(++n, faT('rt_dn'), (dns.length ? '<select id="rDn" class="g-select"><option value="">— ' + faE(faT('g_choose')) + ' —</option>' +
      dns.map(d => '<option value="' + faE(d.docNo) + '"' + (d.docNo === st.dnNo ? ' selected' : '') + '>' + faE(d.docNo + ' · ' + d.date + ' · ' + d.projectId + (d.customer ? ' · ' + d.customer : '')) + '</option>').join('') + '</select>'
    : '<p class="hint">' + faE(faT('rt_none')) + '</p>') +
    '<button type="button" class="fa-big fa-wide g-scan" id="rScanDn">📷<span>' + faE(faT('lb_find_dn')) + '</span></button>');
  const dn = retDn();
  if (dn) {
    // What the DN delivered and can still come back: tap ➕ to return it.
    h += goodsStep(++n, faT('rt_items'), '<div class="rt-avail">' + dn.lines.map((x, i) => '<button type="button" class="rt-add" data-x="' + i + '"><b>' + faE(x.name) + '</b><small>' +
        faE(faT('rt_left', { n: goodsQ(x.left), unit: x.unit })) + (x.serialized ? ' · 🔢' : '') + '</small><span>➕</span></button>').join('') + '</div>' +
      st.ret.map((l, i) => {
        const x = dn.lines.find(y => y.key === l.key) || {};
        return '<div class="g-line rt-line"><div class="rt-head"><b>' + faE(l.name) + '</b><button type="button" class="g-del rt-del" data-i="' + i + '" aria-label="remove">✖️</button></div>' +
          '<div class="g-chips rt-conds">' + RET_CONDS.map(c => '<button type="button" class="g-chip rt-cond' + (l.cond === c.k ? ' on ' + c.k.toLowerCase() : '') + '" data-i="' + i + '" data-v="' + c.k + '">' +
            c.icon + ' ' + faE(faT(c.t)) + '</button>').join('') + '</div>' +
          (x.serialized ? '<button type="button" class="fa-big fa-wide g-scan rt-sn' + (l.sn.length ? ' ok' : '') + '" data-i="' + i + '">🔢<span>' + faE(faT('rt_pick_serials')) + ' ' + l.sn.length + '</span></button>' +
              (l.sn.length ? '<div class="g-sns">' + l.sn.map(s => '<span>' + faE(s) + '</span>').join('') + '</div>' : '')
            : '<div class="g-qty"><button type="button" class="g-minus rt-minus" data-i="' + i + '">−</button><input type="number" inputmode="decimal" min="0" step="any" class="g-qin rt-qin" data-i="' + i + '" value="' + faE(l.qty) + '">' +
              '<button type="button" class="g-plus rt-plus" data-i="' + i + '">+</button><span class="g-unit">' + faE(l.unit) + '</span></div>') +
          (l.cond === 'FAULTY' || l.cond === 'MISSING' ? '<input class="g-input rt-note" data-i="' + i + '" value="' + faE(l.note) + '" placeholder="' + faE(faT(l.cond === 'FAULTY' ? 'rt_fault_q' : 'rt_missing_q')) + '">' : '') +
          '</div>';
      }).join(''));
    if (st.ret.some(l => l.cond !== 'MISSING')) h += goodsStep(++n, faT('rt_to'), goodsChips('gTo', st.to, retTos()));
    h += goodsStep(++n, faT('g_photo_opt'), '<button type="button" class="fa-big fa-wide g-photo' + (st.photo ? ' on' : '') + '" id="gPhoto">' + (st.photo ? '✅📷' : '📷') +
      '<span>' + faE(st.photo ? faT('g_photo_ok') : faT('g_photo_opt')) + '</span></button>');
    h += goodsStep(++n, faT('rt_sign_opt'),
      '<input id="gCustName" class="g-input" autocomplete="off" value="' + faE(st.customerName) + '" placeholder="' + faE(faT('dn_name')) + '">' +
      '<input id="gCustDes" class="g-input" autocomplete="off" value="' + faE(st.designation) + '" placeholder="' + faE(faT('dn_designation')) + '">' +
      '<input id="gCustMob" class="g-input" type="tel" inputmode="tel" autocomplete="off" value="' + faE(st.mobile) + '" placeholder="' + faE(faT('dn_mobile')) + '">' +
      '<div class="g-sigwrap"><canvas id="gSig" class="g-sig"></canvas><button type="button" class="btn-secondary g-sig-clear" id="gSigClear">🧽 ' + faE(faT('dn_clear')) + '</button></div>');
    h += faNoteBoxHtml('gNote', st.note);
    h += '<div class="pt-msg" id="gMsg">' + faE(goodsMsgText) + '</div>' +
      '<button type="button" class="fa-big fa-wide pt-save" id="rSave">💾<span>' + faE(faT('rt_save')) + '</span></button>';
  }
  return h;
}

function retListHtml() {
  const notes = retListData || [];
  if (!notes.length) return '';
  const icon = { GOOD: '✅', FAULTY: '⚠️', MISSING: '❓' };
  return '<div class="pt-recent g-dnlist"><h4>🔙 ' + faE(faT('rt_my')) + '</h4>' + notes.slice(0, 12).map(n =>
    '<div class="g-dn"><div class="g-dn-head"><b>' + faE(n.docNo) + '</b> <small>' + faE(n.date) + ' · ' + faE(n.projectId) + ' · ← ' + faE(n.dnNo) +
      (faIsAdmin() && n.person !== (faSession && faSession.name) ? ' · 👷 ' + faE(n.person) : '') + '</small></div>' +
    '<div class="rt-sum">' + n.lines.map(l => icon[l.cond] + ' ' + faE(l.name) + ' ' + goodsQ(l.qty) + ' ' + faE(l.unit)).join('<br>') + '</div>' +
    '<div class="g-dn-btns"><button type="button" class="fa-big rt-share" data-doc="' + faE(n.docNo) + '">📤<span>' + faE(faT('dn_share')) + '</span></button></div></div>').join('') + '</div>';
}

// Serials of one return line: the DN's delivered serials (tick or scan).
function retPickSerials(l) {
  const dn = retDn();
  const x = dn && dn.lines.find(y => y.key === l.key);
  if (!x) return;
  const others = [].concat.apply([], goodsState.ret.filter(r => r !== l).map(r => r.sn));
  const avail = x.serials.filter(s => others.indexOf(s) === -1);
  const m = faOpenModal('<h3>🔢 ' + faE(l.name) + '</h3><p class="hint">' + faE(faT('rt_serials_on', { dn: dn.docNo, n: avail.length })) + '</p>' +
    '<button type="button" class="fa-big fa-wide g-scan" id="gSnScan">📷<span>' + faE(faT('lb_by_photo')) + '</span></button>' +
    '<div class="g-snlist">' + avail.map(s => '<label class="g-sn"><input type="checkbox" value="' + faE(s) + '"' + (l.sn.indexOf(s) !== -1 ? ' checked' : '') + '> ' + faE(s) + '</label>').join('') +
    '</div><div class="pt-msg" id="gSnMsg"></div>' +
    '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>' + faE(faT('sc_done')) + '</span></button><button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
  const tick = (s) => { const c = Array.from(m.querySelectorAll('.g-sn input')).find(i => i.value === s); if (c) c.checked = true; return !!c; };
  m.querySelector('#gSnScan').onclick = async () => {
    const r = await lblScan({ mode: 'ret', title: l.name, pickable: avail.map(s => ({ sn: s })), taken: others, multi: true });
    if (!r) return;
    const bad = r.units.map(u => u.serial).filter(s => !tick(s));
    const msg = m.querySelector('#gSnMsg');
    msg.textContent = bad.length ? '⚠️ ' + faT('rt_not_on_dn', { list: bad.join(', ') }) : ''; msg.style.display = bad.length ? 'block' : 'none';
  };
  m.querySelector('.fa-no').onclick = () => faCloseModal(m);
  m.querySelector('.fa-yes').onclick = () => {
    l.sn = Array.from(m.querySelectorAll('.g-sn input:checked')).map(c => c.value);
    l.qty = l.sn.length;
    faCloseModal(m);
    goodsRender();
  };
}

// 📷 Scan a serial -> the DN it was delivered on (and the line, ticked).
async function retScanFindDn() {
  const all = [].concat.apply([], (retDnsData || []).map(d => [].concat.apply([], d.lines.map(y => y.serials))));
  const r = await lblScan({ mode: 'ret', title: faT('lb_find_dn'), pickable: all.map(s => ({ sn: s })) });
  if (!r || !r.units.length) return;
  const sn = String(r.units[0].serial).trim().toUpperCase();
  for (const d of (retDnsData || [])) {
    const x = d.lines.find(y => y.serials.indexOf(sn) !== -1);
    if (!x) continue;
    const st = goodsState;
    if (st.dnNo !== d.docNo) { st.dnNo = d.docNo; st.ret = []; }
    let l = st.ret.find(y => y.key === x.key && y.cond === 'GOOD');
    if (!l) { l = retNewLine(x); st.ret.push(l); }
    if (l.sn.indexOf(sn) === -1) { l.sn.push(sn); l.qty = l.sn.length; }
    goodsMsgText = '';
    goodsRender();
    return;
  }
  faToast('⚠️ ' + faT('rt_sn_unknown', { sn: sn }), 'warn');
}

function retNewLine(x) { return { key: x.key, code: x.code, name: x.name, unit: x.unit, qty: x.serialized ? 0 : x.left, sn: [], cond: 'GOOD', note: '' }; }

function retBind(el) {
  const st = goodsState;
  const sel = el.querySelector('#rDn');
  if (sel) sel.onchange = () => { st.dnNo = sel.value; st.ret = []; goodsMsgText = ''; goodsRender(); };
  const sc = el.querySelector('#rScanDn');
  if (sc) sc.onclick = retScanFindDn;
  const dn = retDn();
  el.querySelectorAll('.rt-add').forEach(b => b.onclick = () => { const x = dn.lines[+b.dataset.x]; st.ret.push(retNewLine(x)); goodsRender(); if (x.serialized) retPickSerials(st.ret[st.ret.length - 1]); });
  el.querySelectorAll('.rt-del').forEach(b => b.onclick = () => { st.ret.splice(+b.dataset.i, 1); goodsRender(); });
  el.querySelectorAll('.rt-cond').forEach(b => b.onclick = () => { st.ret[+b.dataset.i].cond = b.dataset.v; goodsRender(); });
  el.querySelectorAll('.rt-sn').forEach(b => b.onclick = () => retPickSerials(st.ret[+b.dataset.i]));
  el.querySelectorAll('.rt-qin').forEach(i => i.onchange = () => { st.ret[+i.dataset.i].qty = i.value; goodsRender(); });
  el.querySelectorAll('.rt-minus').forEach(b => b.onclick = () => { const l = st.ret[+b.dataset.i]; l.qty = Math.max(0, goodsQ(l.qty) - 1); goodsRender(); });
  el.querySelectorAll('.rt-plus').forEach(b => b.onclick = () => { const l = st.ret[+b.dataset.i]; l.qty = goodsQ(l.qty) + 1; goodsRender(); });
  el.querySelectorAll('.rt-note').forEach(i => i.oninput = () => { st.ret[+i.dataset.i].note = i.value; });
  const sv = el.querySelector('#rSave');
  if (sv) sv.onclick = retSave;
  el.querySelectorAll('.rt-share').forEach(b => b.onclick = () => retShare(b.dataset.doc));
}

async function retSave() {
  const st = goodsState;
  const dn = retDn();
  if (!dn) return goodsMsg('rt_need_dn');
  if (!st.ret.length) return goodsMsg('g_need_items');
  // Same item more than its "left" (good + faulty + missing together)?
  const sum = {};
  for (const l of st.ret) {
    const x = dn.lines.find(y => y.key === l.key);
    if (x.serialized ? !l.sn.length : !(goodsQ(l.qty) > 0)) return goodsMsg(x.serialized ? 'rt_need_serials' : 'g_need_qty');
    sum[l.key] = goodsQ((sum[l.key] || 0) + goodsQ(l.qty));
    if (sum[l.key] > x.left) { goodsMsgText = faT('rt_too_many', { name: x.name, n: goodsQ(x.left) }); goodsMsg2(); return; }
  }
  if (st.ret.some(l => l.cond !== 'MISSING') && !st.to) return goodsMsg('rt_need_to');
  goodsMsg('');
  const save = document.getElementById('rSave');
  if (save) save.disabled = true;
  const gps = await faGps(4000);
  const payload = {
    dnNo: dn.docNo, projectId: dn.projectId, to: st.ret.some(l => l.cond !== 'MISSING') ? st.to : '',
    lines: st.ret.map(l => ({ code: l.code, name: l.name, unit: l.unit, qty: goodsQ(l.qty), serials: l.sn, cond: l.cond, note: (l.note || '').trim() })),
    customerName: (st.customerName || '').trim(), designation: (st.designation || '').trim(), mobile: (st.mobile || '').trim(), signature: st.signature || '',
    lat: gps.lat === undefined ? '' : gps.lat, lng: gps.lng === undefined ? '' : gps.lng,
    note: (st.note || '').trim(), files: [st.photo].filter(Boolean)
  };
  goodsState = goodsNew('site');
  await faEnqueue(payload, 'fa_ret_save');
  goodsRender();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function retShare(docNo) {
  if (!navigator.onLine) { faToast('📴 ' + faT('offline'), 'warn'); return; }
  faToast('⏳ ' + docNo, 'ok');
  let r;
  try { r = await callAPI('fa_ret_pdf', { body: { docNo: docNo } }); } catch (e) { faToast('📴 ' + faT('offline'), 'warn'); return; }
  if (!r || !r.success) { faToast('❌ ' + ((r && r.error) || 'Error'), 'warn'); return; }
  const bin = atob(r.base64), arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  const file = new File([arr], r.name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: r.name }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = r.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

// ---------------- Admin: faulty goods (RMA) ----------------
function retRmaHtml() {
  const list = (goodsAdminData && goodsAdminData.rma) || [];
  if (!list.length) return '';
  const open = list.filter(x => x.status !== 'Closed');
  return '<div class="g-pending rt-rma"><h3>⚠️ Faulty goods – RMA (' + open.length + ' open)</h3>' +
    '<p class="hint">Returned from site as faulty. Not counted as usable stock. Set the status as the supplier handles it.</p>' +
    list.map(x => '<div class="g-pline"><span><b>' + faE(x.name) + '</b> ' + goodsQ(x.qty) + ' ' + faE(x.unit) + (x.serial ? ' · SN ' + faE(x.serial) : '') +
      '<br><small>' + faE([x.date, x.projectId, x.returnNo + ' ← ' + x.dnNo, '👷 ' + x.person, 'held by ' + x.heldBy, x.fault].filter(Boolean).join(' · ')) + '</small></span>' +
      '<select class="g-select rt-rmast" data-row="' + x.row + '">' + ['Open', 'Sent to supplier', 'Repaired', 'Replaced', 'Written off', 'Closed']
        .map(s => '<option' + (s === x.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>').join('') + '</div>';
}

function retRmaBind(el) {
  el.querySelectorAll('.rt-rmast').forEach(s => s.onchange = async () => {
    s.disabled = true;
    try {
      const r = await callAPI('fa_admin_rmaSet', { body: { row: +s.dataset.row, status: s.value } });
      faToast(r && r.success ? '✅ ' + r.status : '❌ ' + ((r && r.error) || 'Error'), r && r.success ? 'ok' : 'warn');
    } catch (e) { faToast('📴 ' + faT('offline'), 'warn'); }
    goodsLoad();
  });
}
