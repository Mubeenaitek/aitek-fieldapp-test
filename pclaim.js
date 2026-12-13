// ======================================================
// PART D (phone): Petty → Materials = claim your own GRN bills
// ======================================================
// No free typing of materials: the bill is recorded in Goods → Receive
// ("I paid"), then claimed here. Admin: bills to verify, advance /
// reimbursement / opening balance, tally report, Manager.io CSV.

let pcList = null;    // fa_pclaim_list
let pcTally = null;   // fa_ptally
let pcVerify = null;  // fa_admin_billsVerify
let pcMonth = '';
let pcBusy = false;

const pcF = (n) => (n === '' || n === null || n === undefined || isNaN(n) ? '—' : Number(n).toFixed(3));
const pcD = (s) => String(s || '').split('-').reverse().join('-');

async function pcLoad(force) {
  if (pcBusy || !navigator.onLine) return;
  if (!force && pcList && pcTally) return;
  pcBusy = true;
  try {
    const [l, t] = await Promise.all([callAPI('fa_pclaim_list'), callAPI('fa_ptally', { body: { month: pcMonth } })]);
    if (l && l.success) pcList = l;
    if (t && t.success) pcTally = t;
    if (faIsAdmin()) { const v = await callAPI('fa_admin_billsVerify'); if (v && v.success) pcVerify = v; }
  } catch (e) { /* offline */ } finally { pcBusy = false; }
  if (typeof pettyRender === 'function') pettyRender();
}

function pcBillCard(b, btn) {
  return '<div class="pc-bill' + (b.late ? ' late' : '') + '">' +
    '<div class="pc-bill-top"><b>' + pcF(b.amount) + ' BHD</b><span>' + faE(pcD(b.billDate)) + '</span></div>' +
    '<div>🏭 ' + faE(b.supplier) + ' · 🧾 ' + faE(b.billNo) + '</div>' +
    '<div class="hint">' + faE(b.grnNo) + (b.projectId ? ' · 📁 ' + faE(b.projectId) : '') +
    (b.late ? ' · ⏰ ' + faE(faT('pc_days', { n: b.days })) : '') + '</div>' +
    (b.fileUrl ? '<a class="fa-link" href="' + faE(b.fileUrl) + '" target="_blank" rel="noopener">📷 ' + faE(faT('pc_photo')) + '</a>' : '') +
    (btn || '') + '</div>';
}

// Shown instead of the free form when the person taps 🧱 Materials.
function pcClaimHtml() {
  let h = '<div class="pt-step pc-claims"><div class="pt-q"><b>2</b> ' + faE(faT('pc_title')) + '</div>' +
    '<p class="hint">' + faE(faT('pc_how')) + '</p>';
  if (!pcList) return h + '<p class="hint">⏳</p></div>';
  if (!pcList.canClaim) return h + '<p class="hint">' + faE(faT('pc_admin')) + '</p></div>';
  h += pcList.unpaid.length ? pcList.unpaid.map(b => pcBillCard(b, '<button type="button" class="fa-big fa-wide fa-start pc-claim" data-grn="' + faE(b.grnNo) + '">🧾<span>' +
    faE(faT('pc_claim')) + '</span></button>')).join('') : '<p class="hint">✅ ' + faE(faT('pc_none')) + '</p>';
  if (pcList.claimed.length) h += '<h4>⏳ ' + faE(faT('pc_waiting')) + '</h4>' + pcList.claimed.map(b => pcBillCard(b, '<div class="hint">' + faE(b.claimId) + ' · ' + pcF(b.claimed) + '</div>')).join('');
  if (pcList.settled.length) h += '<h4>✅ ' + faE(faT('pc_settled')) + '</h4>' + pcList.settled.map(b => '<div class="pc-mini">✅ ' + faE(b.grnNo) + ' · ' + pcF(b.claimed) + ' · ' + faE(b.supplier) + '</div>').join('');
  return h + '</div>';
}

// "My balance" card (technicians / engineers): their own row only.
function pcBalanceHtml() {
  if (!pcTally || faIsAdmin() || !pcTally.people.length) return '';
  const p = pcTally.people[0];
  const row = (l, v, cls) => '<div class="pc-bal-row' + (cls ? ' ' + cls : '') + '"><span>' + faE(faT(l)) + '</span><b>' + pcF(v) + '</b></div>';
  return '<div class="pc-bal"><h4>💼 ' + faE(faT('pc_balance_title', { m: pcTally.month })) + '</h4>' +
    row('pc_opening', p.opening) + row('pc_given', p.advances) + row('pc_settled_amt', -p.settled) + row('pc_other', -p.other) +
    row(p.balance < 0 ? 'pc_owed_you' : 'pc_you_hold', Math.abs(p.balance), p.balance < 0 ? 'neg' : 'pos') +
    (p.pending ? '<div class="hint">⏳ ' + faE(faT('pc_pending', { a: pcF(p.pending) })) + '</div>' : '') + '</div>';
}

function pcClaimAsk(b) {
  return new Promise(resolve => {
    const m = faOpenModal('<h3>🧾 ' + faE(faT('pc_claim')) + '</h3>' + pcBillCard(b) +
      '<label>' + faE(faT('pc_amount')) + '<input class="g-input" id="pcAmt" type="number" inputmode="decimal" step="0.001" min="0" value="' + b.amount + '"></label>' +
      '<div id="pcWhyBox" hidden><label>' + faE(faT('pc_reason')) + '<textarea class="g-input" id="pcWhy" rows="2"></textarea></label></div>' +
      '<div class="pt-msg" id="pcMsg"></div>' +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>' + faE(faT('rc_confirm')) + '</span></button><button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
    const amt = m.querySelector('#pcAmt'), box = m.querySelector('#pcWhyBox');
    amt.oninput = () => { box.hidden = !(Number(amt.value) < b.amount - 0.0005); };
    m.querySelector('.fa-no').onclick = () => { faCloseModal(m); resolve(null); };
    m.querySelector('.fa-yes').onclick = () => {
      const a = Number(amt.value), why = m.querySelector('#pcWhy').value.trim();
      const msg = m.querySelector('#pcMsg');
      const show = (k) => { msg.textContent = '⚠️ ' + faT(k); msg.style.display = 'block'; };
      if (!(a > 0) || a > b.amount + 0.0005) return show('pc_bad_amount');
      if (a < b.amount - 0.0005 && why.length < 3) return show('pc_need_reason');
      faCloseModal(m); resolve({ amount: a, reason: why });
    };
  });
}

async function pcClaim(grnNo) {
  const b = pcList.unpaid.find(x => x.grnNo === grnNo);
  if (!b) return;
  const a = await pcClaimAsk(b);
  if (!a) return;
  const payload = { grnNo: grnNo, amount: a.amount, reason: a.reason };
  if (!navigator.onLine) {
    await faEnqueue(payload, 'fa_pclaim_save');
    faToast('⏳ ' + faT('pc_queued'));
    return;
  }
  try {
    const r = await callAPI('fa_pclaim_save', { body: Object.assign({ clientId: faUid() }, payload) });
    if (r && r.success) faToast('✅ ' + faT('pc_done', { id: r.claimId || '' }));
    else faToast('❌ ' + ((r && r.error) || 'failed'), 'warn');
  } catch (e) { await faEnqueue(payload, 'fa_pclaim_save'); faToast('⏳ ' + faT('pc_queued')); }
  pcLoad(true);
}

// ------------------------------------------------------
// Admin
// ------------------------------------------------------
function pcAdminHtml() {
  let h = '<div class="pt-admin pc-admin"><h3>🧾 Bills to verify</h3>';
  const v = pcVerify && pcVerify.bills;
  h += !v ? '<p class="hint">⏳</p>' : !v.length ? '<p class="hint">✅ Nothing waiting.</p>' : v.map(b => pcBillCard(b,
    '<div class="hint">' + (b.status === 'Claimed' ? '👤 ' + faE(b.paidBy) + ' claims <b>' + pcF(b.claimed) + '</b> (' + faE(b.claimId) + ')' : '🏢 AITEK paid – recorded by ' + faE(b.recordedBy)) + '</div>' +
    '<table class="pt-table">' + b.lines.map(l => '<tr><td>' + faE(l.code || '') + ' ' + faE(l.name) + '</td><td>' + faE(String(l.qty)) + ' ' + faE(l.unit) + '</td><td>' + (l.unitCost === '' || l.unitCost === undefined ? '' : pcF(l.unitCost)) + '</td></tr>').join('') + '</table>' +
    (b.notes ? '<div class="hint">📝 ' + faE(b.notes) + '</div>' : '') +
    '<div class="pc-dec"><button type="button" class="btn btn-primary" data-dec="approve" data-grn="' + faE(b.grnNo) + '">✅ Approve (settled)</button>' +
    '<button type="button" class="btn btn-secondary" data-dec="reject" data-grn="' + faE(b.grnNo) + '">✖️ Reject</button></div>')).join('');

  // Advance / reimbursement / opening balance
  const people = (typeof faUsers !== 'undefined' ? faUsers : []).filter(u => u.role !== 'admin').map(u => u.name).sort();
  h += '<h3>💵 Advance / reimburse</h3><div class="pc-move">' +
    '<select id="pcMvPerson"><option value="">Person…</option>' + people.map(n => '<option>' + faE(n) + '</option>').join('') + '</select>' +
    '<select id="pcMvType"><option value="ADVANCE">Advance (cash given)</option><option value="REIMBURSEMENT">Reimbursement (AITEK paid them back)</option><option value="OPENING">Opening balance (+ holds AITEK cash, − AITEK owes)</option></select>' +
    '<input id="pcMvAmt" type="number" step="0.001" inputmode="decimal" placeholder="Amount BHD">' +
    '<select id="pcMvMethod"><option value="cash">Cash</option><option value="transfer">Bank transfer</option></select>' +
    '<input id="pcMvDate" type="date" value="' + bahrainToday() + '"><input id="pcMvNote" type="text" placeholder="Note">' +
    '<button type="button" class="btn btn-primary" id="pcMvSave">💾 Save</button><span id="pcMvMsg" class="hint"></span></div>';

  // Tally
  const t = pcTally;
  h += '<h3>📒 Petty tally <input type="month" id="pcMonth" value="' + faE((t && t.month) || pcMonth) + '"></h3>';
  if (t && t.people) {
    h += (t.from ? '<p class="hint">Counting from ' + faE(t.from) + ' (Script Property PETTY_TALLY_START).</p>' : '<p class="pt-neg">⚠️ All petty history is counted. Set the Script Property PETTY_TALLY_START (a date) and enter opening balances to start clean.</p>') +
      '<p class="hint">Balance = opening + given − settled claims − other petty. + = holds AITEK cash, − = AITEK owes the person. Claims waiting are not in the balance yet.</p>' +
      '<table class="pt-table"><tr><th>Person</th><th>Opening</th><th>Given</th><th>Settled</th><th>Other</th><th>Balance</th><th>Waiting</th></tr>' +
      t.people.map(p => '<tr><td>' + faE(p.name) + '</td><td>' + pcF(p.opening) + '</td><td>' + pcF(p.advances) + '</td><td>' + pcF(p.settled) + '</td><td>' + pcF(p.other) +
        '</td><td><b' + (p.balance < 0 ? ' class="pt-neg"' : '') + '>' + pcF(p.balance) + '</b></td><td>' + (p.pending ? pcF(p.pending) : '') + '</td></tr>').join('') + '</table>';
    if (t.aitek) h += '<table class="pt-table"><tr><td>🏢 AITEK paid – awaiting confirmation</td><td>' + pcF(t.aitek.aitekAwaiting) + '</td></tr>' +
      '<tr><td>🏢 AITEK paid – confirmed</td><td>' + pcF(t.aitek.aitekSettled) + '</td></tr>' +
      '<tr><td>🧾 Supplier credit</td><td>' + pcF(t.aitek.supplierCredit) + '</td></tr>' +
      '<tr><td>👤 Staff bills not claimed yet</td><td>' + pcF(t.aitek.unclaimedStaffBills) + '</td></tr>' +
      '<tr><td>⏳ Claims waiting</td><td>' + pcF(t.aitek.claimsWaiting) + '</td></tr>' +
      '<tr><td><b>Owed to staff</b></td><td><b>' + pcF(t.aitek.owedToStaff) + '</b></td></tr></table>';
    if (t.check) h += '<p class="' + (t.check.mismatches.length ? 'pt-neg' : 'hint') + '">' + (t.check.mismatches.length ? '⚠️ ' : '✅ ') +
      'Check: settled bills ' + pcF(t.check.billsSettled) + ' = Petty claim rows ' + pcF(t.check.pettySettled) + '</p>' +
      t.check.mismatches.map(x => '<div class="pt-neg">⚠️ ' + faE(x.grnNo) + ': ' + faE(x.why) + '</div>').join('');
    h += '<h4>Bill status</h4><table class="pt-table"><tr><th>GRN</th><th>Supplier / bill</th><th>Paid by</th><th>BHD</th><th>Status</th><th>Days</th></tr>' +
      t.bills.slice(0, 60).map(b => '<tr' + (b.late ? ' class="pc-late"' : '') + '><td>' + faE(b.grnNo) + '</td><td>' + faE(b.supplier) + '<br><small>' + faE(b.billNo) + '</small></td><td>' +
        faE(b.paidBy || b.paymentMode) + '</td><td>' + pcF(b.amount) + '</td><td>' + faE(b.status) + '</td><td>' + (b.late ? '⏰ ' : '') + b.days + '</td></tr>').join('') + '</table>';
  }
  h += '<div class="pc-dec"><button type="button" class="btn btn-secondary" data-csv="claims">⬇️ CSV: staff claims (Manager.io)</button>' +
    '<button type="button" class="btn btn-secondary" data-csv="credit">⬇️ CSV: supplier credit invoices</button></div>' +
    '<p class="hint">CSV files are for importing into Manager.io by hand – the app never connects to Manager.io.</p>';
  return h + '</div>';
}

function pcBind() {
  const el = pettyEl();
  if (!el) return;
  el.querySelectorAll('.pc-claim').forEach(b => b.onclick = () => pcClaim(b.dataset.grn));
  el.querySelectorAll('[data-dec]').forEach(b => b.onclick = async () => {
    let reason = '';
    if (b.dataset.dec === 'reject') { reason = (window.prompt('Why is it rejected? (goes back to Unpaid)') || '').trim(); if (reason.length < 3) return; }
    b.disabled = true;
    const r = await callAPI('fa_admin_billDecide', { body: { grnNo: b.dataset.grn, decision: b.dataset.dec, reason: reason } });
    faToast(r && r.success ? '✅ ' + b.dataset.grn + ' → ' + r.status : '❌ ' + ((r && r.error) || 'failed'), r && r.success ? '' : 'warn');
    pcLoad(true);
  });
  const sv = document.getElementById('pcMvSave');
  if (sv) sv.onclick = async () => {
    const g = (id) => document.getElementById(id).value;
    const msg = document.getElementById('pcMvMsg');
    sv.disabled = true; msg.textContent = '⏳';
    const r = await callAPI('fa_admin_pettyMove', { body: { clientId: faUid(), person: g('pcMvPerson'), type: g('pcMvType'), amount: g('pcMvAmt'), method: g('pcMvMethod'), date: g('pcMvDate'), note: g('pcMvNote') } });
    sv.disabled = false;
    msg.textContent = r && r.success ? '✅ ' + r.pettyId : '❌ ' + ((r && r.error) || 'failed');
    if (r && r.success) pcLoad(true);
  };
  const mo = document.getElementById('pcMonth');
  if (mo) mo.onchange = () => { pcMonth = mo.value; pcLoad(true); };
  el.querySelectorAll('[data-csv]').forEach(b => b.onclick = async () => {
    const r = await callAPI('fa_admin_pettyCsv', { body: { kind: b.dataset.csv, month: (pcTally && pcTally.month) || pcMonth } });
    if (!r || !r.success) { faToast('❌ ' + ((r && r.error) || 'failed'), 'warn'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + r.csv], { type: 'text/csv;charset=utf-8' }));
    a.download = r.filename;
    document.body.appendChild(a); a.click(); a.remove();
    faToast('⬇️ ' + r.count + ' line(s)');
  });
}
