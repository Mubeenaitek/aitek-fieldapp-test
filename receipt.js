// ======================================================
// SMART RECEIPT (part B) - phone side
// ======================================================
// 📷 bill photo -> 🤖 the server reads it (Gemini) and proposes the items ->
// review: each line shows ✅ (in the project's pick list), or the 3 best
// matches to tap, or "None of these" (new item for the admin) -> qty and
// price can be changed -> ✅ Confirm. The lines total must equal the bill
// total (± 0.010), else ⚠. Offline: the photo waits in the queue; once read,
// a "📷 Receipt ready to check" card shows on Today.

const RC_TOL = 0.0105;
const RC_NOWAIT_MS = 20000;      // then "Don't wait" shows
const RC_STILL_MS = 6 * 60000;   // a saved photo this young is not "failed" yet
const rcR3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;

// Read a bill. opts: { source: 'GRN'|'PETTY', projectId, photo: { kind, mime, base64, dataUrl? } }
// Resolves the confirmed receipt (fa_receipt_confirm answer) or null.
async function rcScanFlow(opts) {
  const payload = { source: opts.source || 'GRN', projectId: opts.projectId || '', file: opts.photo };
  if (!navigator.onLine) {
    await faEnqueue({ type: 'RECEIPT', source: payload.source, projectId: payload.projectId, files: [opts.photo] }, 'fa_receipt_scan');
    faToast('📴 ' + faT('rc_later'), 'warn');
    return null;
  }
  const wait = faOpenModal('<div class="fa-modal-icon rc-spin">🤖</div><div class="fa-modal-text">' + faE(faT('rc_reading')) + '</div>' +
    '<div class="fa-modal-btns"><button type="button" class="fa-big rc-nowait" hidden>' + faIco('clock') + '<span>' + faE(faT('rc_dont_wait')) + '</span></button></div>');
  // The AI is sometimes very slow. After a while the person may leave; the reading goes on.
  const btn = wait.querySelector('.rc-nowait');
  const timer = setTimeout(() => { btn.hidden = false; }, RC_NOWAIT_MS);
  const call = callAPI('fa_receipt_scan', { body: Object.assign({ clientId: faUid() }, payload) }).catch(() => null);
  const r = await Promise.race([call, new Promise(res => { btn.onclick = () => res('LEFT'); })]);
  clearTimeout(timer);
  faCloseModal(wait);
  if (r === 'LEFT') {
    faToast(faT('rc_goes_on'), 'ok');
    call.then(x => rcArrived(x, payload, opts.photo));
    return null;
  }
  if (!r) return rcKeep(payload, opts.photo);
  if (!r.success) { faToast('❌ ' + (r.error || 'Error'), 'warn'); return null; }
  return rcReview(r, opts.photo && opts.photo.dataUrl);
}

// Network dropped: keep the photo in the queue.
async function rcKeep(payload, photo) {
  await faEnqueue({ type: 'RECEIPT', source: payload.source, projectId: payload.projectId, files: [photo] }, 'fa_receipt_scan');
  faToast('📴 ' + faT('rc_later'), 'warn');
  return null;
}

// The person did not wait: a button stays on screen until they open the result.
function rcArrived(r, payload, photo) {
  if (!r) return rcKeep(payload, photo);
  if (!r.success) { faToast('❌ ' + (r.error || 'Error'), 'warn'); return; }
  const chip = document.createElement('button');
  chip.type = 'button'; chip.className = 'rc-chip';
  chip.innerHTML = faIco('photo') + '<span>' + faE(faT(r.ocr === false ? 'rc_failed' : 'rc_ready')) + '</span>';
  chip.onclick = () => { chip.remove(); rcOpen(r.receiptId); };
  document.body.appendChild(chip);
  if (typeof faRefreshToday === 'function') faRefreshToday();
}

// A photo saved a few minutes ago and not read yet is most likely still being read.
function rcStillReading(x) {
  return x.status === 'NEW' && Date.now() - Date.parse(String(x.at).replace(' ', 'T') + '+03:00') < RC_STILL_MS;
}

// Open a receipt from the Today card (read earlier / offline).
async function rcOpen(id) {
  let r;
  try { r = await callAPI('fa_receipt_get', { body: { receiptId: id } }); } catch (e) { r = null; }
  if (!r || !r.success) { faToast('❌ ' + ((r && r.error) || faT('offline')), 'warn'); return; }
  if (rcStillReading(r)) { faToast(faT('rc_reading'), 'ok'); return; }   // do not start a second reading
  if (r.status === 'OCR_FAILED' || r.status === 'NEW') {
    if (!(await faConfirm('🤖', faT('rc_failed')))) return;
    const wait = faOpenModal('<div class="fa-modal-icon rc-spin">🤖</div><div class="fa-modal-text">' + faE(faT('rc_reading')) + '</div>');
    try { r = await callAPI('fa_receipt_retry', { body: { receiptId: id } }); } catch (e) { r = null; }
    faCloseModal(wait);
    if (!r || !r.success) { faToast('❌ ' + ((r && r.error) || faT('offline')), 'warn'); return; }
  }
  const done = await rcReview(r, null);
  if (done && r.source === 'GRN' && typeof rcToGrn === 'function') rcToGrn(done);
  if (typeof faRefreshToday === 'function') faRefreshToday();
}

// Review screen. Resolves the confirm answer, or null (closed).
function rcReview(r, photoUrl) {
  if (r.ocr === false || !r.proposal || !r.proposal.lines) {
    faToast('⚠️ ' + faT('rc_failed') + (r.ocrError ? ' – ' + String(r.ocrError).slice(0, 80) : ''), 'warn');
    if (typeof faRefreshToday === 'function') faRefreshToday();
    return Promise.resolve(null);
  }
  const p = r.proposal;
  const st = {
    supplier: p.supplier || '', billNo: p.billNo || '', date: p.date || '', total: p.total === null ? '' : p.total, vat: p.vat === null ? '' : p.vat,
    lines: p.lines.map(l => ({ lineNo: l.lineNo, rawText: l.rawText, qty: l.qty, unit: l.unit || '', unitPrice: l.unitPrice === null ? '' : l.unitPrice,
      choice: l.match ? Object.assign({ inScope: true }, l.match) : null, suggestions: l.suggestions || [], isNew: false, newName: '', newUnit: l.unit || '' }))
  };
  return new Promise(resolve => {
    const m = faOpenModal('<div class="rc-wrap"></div>', 'rc-modal');
    const wrap = m.querySelector('.rc-wrap');
    const close = (v) => { faCloseModal(m); resolve(v); };
    const sum = () => rcR3(st.lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.unitPrice) || 0), 0));
    const check = () => {
      const t = Number(st.total) || 0, v = Number(st.vat) || 0, s = sum();
      if (!(t > 0)) return { ok: false, s: s };
      return { ok: Math.abs(s - t) <= RC_TOL || Math.abs(s + v - t) <= RC_TOL, s: s };
    };
    const lineHtml = (l, i) => {
      let item;
      if (l.isNew) item = '<div class="rc-new">🆕 <input class="g-input rc-nname" data-i="' + i + '" value="' + faE(l.newName) + '" placeholder="' + faE(faT('rc_new_name')) + '">' +
        '<input class="g-input rc-nunit" data-i="' + i + '" value="' + faE(l.newUnit) + '" placeholder="' + faE(faT('rc_unit')) + '"></div>';
      else if (l.choice) item = '<div class="rc-chosen ' + (l.choice.inScope ? 'ok' : 'wait') + '">' + (l.choice.inScope ? '✅' : '⏳') + ' <b>' + faE(l.choice.name) + '</b>' +
        (l.choice.code ? ' <small>' + faE(l.choice.code) + '</small>' : '') + '<br><small>' + faE(faT(l.choice.inScope ? 'rc_in_list' : 'rc_wait')) + '</small>' +
        ' <button type="button" class="fa-link rc-change" data-i="' + i + '">✏️</button></div>';
      else item = '<div class="rc-pick"><small>' + faE(faT('rc_choose')) + '</small>' + l.suggestions.map((s, j) =>
        '<button type="button" class="rc-sug" data-i="' + i + '" data-j="' + j + '">' + (s.inScope ? '✅ ' : '') + '<b>' + faE(s.name) + '</b>' + (s.code ? ' <small>' + faE(s.code) + '</small>' : '') +
        ' <span class="rc-score">' + Math.round(s.score * 100) + '%</span></button>').join('') +
        '<button type="button" class="rc-sug rc-search" data-i="' + i + '">🔎 ' + faE(faT('rc_other')) + '</button>' +
        '<button type="button" class="rc-sug rc-none" data-i="' + i + '">🆕 ' + faE(faT('rc_none')) + '</button></div>';
      return '<div class="rc-line" data-i="' + i + '"><div class="rc-raw">🧾 ' + faE(l.rawText || '—') + ' <button type="button" class="rc-del" data-i="' + i + '" aria-label="remove">✖️</button></div>' + item +
        '<div class="rc-nums"><label>' + faE(faT('rc_qty')) + '<input type="number" inputmode="decimal" step="any" min="0" class="rc-qty" data-i="' + i + '" value="' + faE(l.qty) + '"></label>' +
        '<label>' + faE(faT('rc_price')) + '<input type="number" inputmode="decimal" step="any" min="0" class="rc-price" data-i="' + i + '" value="' + faE(l.unitPrice) + '"></label>' +
        '<span class="rc-lt">= ' + rcR3((Number(l.qty) || 0) * (Number(l.unitPrice) || 0)).toFixed(3) + '</span></div></div>';
    };
    const render = () => {
      const c = check();
      wrap.innerHTML = '<h3>🧾 ' + faE(faT('rc_check')) + '</h3>' +
        (p.isReceipt === false ? '<div class="rc-warn">⚠️ ' + faE(faT('rc_not_receipt')) + '</div>' : '') +
        (r.samePhoto ? '<div class="rc-warn">⚠️ ' + faE(faT('rc_same_photo', { id: r.samePhoto })) + '</div>' : '') +
        (photoUrl ? '<img class="rc-photo" src="' + faE(photoUrl) + '" alt="bill">' : (r.fileUrl ? '<a class="fa-link" href="' + faE(r.fileUrl) + '" target="_blank" rel="noopener">📄 ' + faE(faT('rc_open_photo')) + '</a>' : '')) +
        '<div class="rc-head"><label>' + faE(faT('rc_supplier')) + '<input class="g-input rc-h" data-k="supplier" value="' + faE(st.supplier) + '"></label>' +
        '<label>' + faE(faT('rc_billno')) + '<input class="g-input rc-h" data-k="billNo" value="' + faE(st.billNo) + '"></label>' +
        '<label>' + faE(faT('rc_date')) + '<input type="date" class="g-input rc-h" data-k="date" value="' + faE(st.date) + '"></label></div>' +
        st.lines.map(lineHtml).join('') +
        '<button type="button" class="fa-big fa-wide rc-add">➕<span>' + faE(faT('rc_add_line')) + '</span></button>' +
        '<div class="rc-tot ' + (c.ok ? 'ok' : 'bad') + '"><div>' + faE(faT('rc_lines_sum')) + ': <b>' + c.s.toFixed(3) + '</b></div>' +
        '<label>' + faE(faT('rc_vat')) + ' <input type="number" step="any" min="0" class="rc-h rc-small" data-k="vat" value="' + faE(st.vat) + '"></label>' +
        '<label>' + faE(faT('rc_total')) + ' <input type="number" step="any" min="0" class="rc-h rc-small" data-k="total" value="' + faE(st.total) + '"></label>' +
        '<div>' + (c.ok ? '✅ ' + faE(faT('rc_total_ok')) : '⚠️ ' + faE(faT('rc_total_diff'))) + '</div></div>' +
        '<div class="rc-msg"></div>' +
        '<div class="fa-modal-btns"><button class="fa-big fa-yes rc-ok">✅<span>' + faE(faT('rc_confirm')) + '</span></button>' +
        '<button class="fa-big fa-no rc-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button></div>';
      bind();
    };
    const bind = () => {
      wrap.querySelectorAll('.rc-h').forEach(inp => inp.onchange = () => { st[inp.dataset.k] = inp.value; if (inp.dataset.k === 'total' || inp.dataset.k === 'vat') render(); });
      wrap.querySelectorAll('.rc-qty').forEach(inp => inp.onchange = () => { st.lines[+inp.dataset.i].qty = inp.value; render(); });
      wrap.querySelectorAll('.rc-price').forEach(inp => inp.onchange = () => { st.lines[+inp.dataset.i].unitPrice = inp.value; render(); });
      wrap.querySelectorAll('.rc-nname').forEach(inp => inp.oninput = () => { st.lines[+inp.dataset.i].newName = inp.value; });
      wrap.querySelectorAll('.rc-nunit').forEach(inp => inp.oninput = () => { st.lines[+inp.dataset.i].newUnit = inp.value; });
      wrap.querySelectorAll('.rc-sug[data-j]').forEach(b => b.onclick = () => { const l = st.lines[+b.dataset.i]; l.choice = l.suggestions[+b.dataset.j]; l.isNew = false; render(); });
      wrap.querySelectorAll('.rc-none').forEach(b => b.onclick = () => { const l = st.lines[+b.dataset.i]; l.isNew = true; l.choice = null; l.newName = l.newName || l.rawText; render(); });
      wrap.querySelectorAll('.rc-change').forEach(b => b.onclick = () => { const l = st.lines[+b.dataset.i]; if (l.choice && l.suggestions.indexOf(l.choice) === -1 && l.choice.inScope) l.suggestions = [Object.assign({ score: 1 }, l.choice)].concat(l.suggestions); l.choice = null; render(); });
      wrap.querySelectorAll('.rc-search').forEach(b => b.onclick = () => rcSearchPick(r.projectId).then(it => { if (it) { const l = st.lines[+b.dataset.i]; l.choice = it; l.isNew = false; render(); } }));
      wrap.querySelectorAll('.rc-del').forEach(b => b.onclick = () => { st.lines.splice(+b.dataset.i, 1); render(); });
      wrap.querySelector('.rc-add').onclick = () => { st.lines.push({ lineNo: 0, rawText: '', qty: 1, unit: '', unitPrice: '', choice: null, suggestions: [], isNew: false, newName: '', newUnit: '' }); render(); };
      wrap.querySelector('.rc-cancel').onclick = () => close(null);
      wrap.querySelector('.rc-ok').onclick = async () => {
        const msg = wrap.querySelector('.rc-msg');
        if (st.lines.some(l => !l.choice && !(l.isNew && String(l.newName).trim() && String(l.newUnit).trim()))) { msg.textContent = '⚠️ ' + faT('rc_need_choice'); return; }
        if (!check().ok && !(await faConfirm('⚠️', faT('rc_total_diff') + ' – ' + faT('rc_confirm') + '?'))) return;
        const body = { receiptId: r.receiptId, supplier: st.supplier, billNo: st.billNo, date: st.date, total: st.total, vat: st.vat,
          lines: st.lines.map(l => l.isNew ? { lineNo: l.lineNo, rawText: l.rawText, code: '', name: String(l.newName).trim(), unit: String(l.newUnit).trim(), qty: l.qty, unitPrice: l.unitPrice }
            : { lineNo: l.lineNo, rawText: l.rawText, code: l.choice.code, name: l.choice.name, unit: l.choice.unit || l.unit, qty: l.qty, unitPrice: l.unitPrice }) };
        const btn = wrap.querySelector('.rc-ok');
        btn.disabled = true;
        let c;
        try { c = await callAPI('fa_receipt_confirm', { body: body }); } catch (e) { c = { success: false, error: faT('offline') }; }
        btn.disabled = false;
        if (!c || !c.success) { msg.textContent = '❌ ' + ((c && c.error) || 'Error'); return; }
        faToast('✅ ' + r.receiptId + (c.waiting ? ' · ⏳ ' + c.waiting + ' ' + faT('rc_wait') : ''), 'ok');
        close(c);
      };
    };
    render();
  });
}

// "🔎 another item": search the item list (pick list first).
function rcSearchPick(projectId) {
  const scope = ((window._faScope || {})[projectId] || []).filter(s => !s.tool);
  return ipPick({ title: faT('rc_other'), top: scope.map(s => ({ code: s.code || '', name: s.name, unit: s.unit || '', inScope: true })) });
}

// Today: receipts read and waiting for me to check them.
function rcRenderToday() {
  const el = document.getElementById('faRcList');
  if (!el) return;
  const list = (typeof faTodayData !== 'undefined' && faTodayData && faTodayData.receipts) || [];
  el.innerHTML = list.map(x => '<button type="button" class="fa-leave-item rc-card" data-id="' + faE(x.receiptId) + '">' +
    (x.status === 'SCANNED' ? '📷 <b>' + faE(faT('rc_ready')) + '</b>' : rcStillReading(x) ? '<b>' + faE(faT('rc_reading')) + '</b>' : '⚠️ <b>' + faE(faT('rc_failed')) + '</b>') +
    '<br><small>' + faE([x.supplier, x.billNo, x.projectId, x.at].filter(Boolean).join(' · ')) + '</small></button>').join('');
  el.querySelectorAll('.rc-card').forEach(b => b.onclick = () => rcOpen(b.dataset.id));
}

// After a confirmed GRN receipt: fill Goods > Receive with its items.
function rcToGrn(c) {
  if (typeof goodsNew !== 'function') return;
  goodsState = goodsNew('grn');
  goodsState.projectId = c.projectId || '';
  goodsState.supplier = c.supplier || '';
  goodsState.supplierOther = !!c.supplier && goodsSuppliers().indexOf(c.supplier) === -1;
  goodsState.receiptId = c.receiptId;
  goodsState.billPhotoUrl = c.fileUrl || '';
  goodsState.lines = c.lines.map(l => Object.assign(goodsLine(), { code: l.code, name: l.name, unit: l.unit, qty: l.qty }));
  goodsState.billNo = c.billNo || ''; goodsState.billTotal = c.total || ''; goodsState.billVat = c.vat || '';
  faSelectTab('goods');
  goodsRender();
}

// ---------- Admin: lines waiting (not in the pick list / new items) ----------
function rcAdminHtml() {
  return '<h3>🧾 Bill lines to check <span id="rcAdmCount"></span></h3>' +
    '<p class="hint">Lines from scanned bills that are not in the project pick list, or are new items. Approve (give a code to new items) or reject with a reason. Codes are never made up by the app.</p>' +
    '<div id="rcAdmList"><p class="hint">Loading…</p></div>';
}

async function rcAdminLoad() {
  const el = document.getElementById('rcAdmList');
  if (!el) return;
  let r;
  try { r = await callAPI('fa_admin_receiptLines', { body: {} }); } catch (e) { r = { success: false, error: e.message }; }
  if (!r || !r.success) { el.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'failed') + '</p>'; return; }
  document.getElementById('rcAdmCount').textContent = r.pending ? '(' + r.pending + ')' : '';
  el.innerHTML = r.lines.length ? r.lines.map((l, i) => '<div class="db-row rc-adm" data-i="' + i + '"><b>' + faE(l.name || l.code) + '</b> ' + (l.code ? '<small>' + faE(l.code) + '</small> ' : '') +
    '× ' + faE(l.qty) + ' ' + faE(l.unit) + (l.unitPrice !== null ? ' @ ' + Number(l.unitPrice).toFixed(3) : '') + ' · ' + (l.matchType === 'new' ? '🆕 new item' : '📚 not in pick list') +
    '<br><small>' + faE([l.projectId || 'no project', l.person, l.supplier, l.billNo, l.at].filter(Boolean).join(' · ')) + ' · “' + faE(l.rawText) + '”</small>' +
    (l.fileUrl ? ' <a href="' + faE(l.fileUrl) + '" target="_blank" rel="noopener">📄 bill</a>' : '') +
    '<div class="db-sir-btns">' + (l.matchType === 'new' ? '<input class="g-input rc-adm-code" placeholder="Item code (optional)">' : '') +
    '<button type="button" class="rc-adm-ok">✅ Approve</button><button type="button" class="rc-adm-no">✖️ Reject…</button></div></div>').join('')
    : '<p class="hint">Nothing waiting.</p>';
  el.querySelectorAll('.rc-adm').forEach(row => {
    const l = r.lines[+row.dataset.i];
    const send = async (body) => {
      let x;
      try { x = await callAPI('fa_admin_receiptLineDecide', { body: Object.assign({ receiptId: l.receiptId, lineNo: l.lineNo }, body) }); } catch (e) { x = { error: e.message }; }
      faToast(x && x.success ? '✅ ' + x.status : '❌ ' + ((x && x.error) || 'Error'), x && x.success ? 'ok' : 'warn');
      rcAdminLoad();
    };
    row.querySelector('.rc-adm-ok').onclick = () => { const c = row.querySelector('.rc-adm-code'); send({ decision: 'APPROVED', code: c ? c.value.trim() : '' }); };
    row.querySelector('.rc-adm-no').onclick = () => {
      const note = window.prompt('Why? (the technician sees this)');
      if (note && note.trim()) send({ decision: 'REJECTED', note: note.trim() });
    };
  });
}
