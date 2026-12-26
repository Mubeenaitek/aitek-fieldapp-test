// ======================================================
// SERVICE REPORT / JOB COMPLETION – technician screen (📋 on the job card)
// ======================================================
// One screen: which report, what the app already knows (crew, tasks,
// photos, SIRs), status (one tap), pending items (who we wait for, text or
// 🎤, expected date), optional note, customer sign-off, AITEK signature.
// Saved through the offline queue (fa_sr_save). The PDF is shared by the
// technician with the 📤 button only - nothing is sent automatically.
// No prices here: the money side is on the admin's internal copy.

const SR_STATUS = [{ k: 'COMPLETED', icon: '✅' }, { k: 'READY_HANDOVER', icon: '🤝' }, { k: 'PENDING_ITEMS', icon: '📌' }, { k: 'ON_HOLD', icon: '⏸️' }, { k: 'REVISIT', icon: '🔁' }];
const SR_WAITING = [{ k: 'MAIN_CONTRACTOR', icon: '🏗️' }, { k: 'CUSTOMER', icon: '🏢' }, { k: 'SUPPLIER', icon: '📦' }, { k: 'OTHER_TRADE', icon: '🔌' }, { k: 'AITEK', icon: '🛠️' }];
const SR_KIND_ICON = { SERVICE: '📋', PROGRESS: '📈', FINAL: '🏁', TIMESHEET: '🕒' };
let srState = null, srMine = null;

async function srFlow(projectId) {
  srState = { projectId: projectId, kind: 'SERVICE', prep: null, status: '', holdReason: '', pending: [], summary: '',
    customerName: '', designation: '', noCustomer: false, noCustomerReason: '', custSig: '', aitekSig: '', loading: true };
  srState.modal = faOpenModal('<div class="sr-body"></div>', 'fa-sr');
  srRender();
  await srLoadPrep();
}

async function srLoadPrep() {
  const st = srState;
  st.loading = true;
  if (navigator.onLine) {
    try { const r = await callAPI('fa_sr_prep', { body: { projectId: st.projectId, kind: st.kind } }); if (r && r.success) st.prep = r; } catch (e) { /* offline */ }
  }
  st.loading = false;
  srRender();
}

function srT(k, v) { return faE(faT(k, v)); }
const srHm = (m) => Math.floor((m || 0) / 60) + 'h ' + ('0' + Math.round((m || 0) % 60)).slice(-2) + 'm';

function srRender() {
  const st = srState;
  if (!st || !st.modal) return;
  const p = st.prep;
  const kinds = (p && p.kinds) || ['SERVICE'];
  let h = '<h3>📋 ' + srT('sr_title') + '</h3><div class="sr-proj"><b>' + faE(st.projectId) + '</b>' + (p && p.name ? ' <small>' + faE(faShortName(st.projectId, p.name)) + '</small>' : '') + '</div>';
  if (kinds.length > 1) h += '<div class="sr-kinds">' + kinds.map(k => '<button type="button" class="sr-kind' + (st.kind === k ? ' on' : '') + '" data-kind="' + k + '">' +
    SR_KIND_ICON[k] + '<span>' + srT('sr_k_' + k.toLowerCase()) + '</span></button>').join('') + '</div>';
  // What the app already knows
  if (st.loading) h += '<p class="hint">⏳ ' + srT('sr_loading') + '</p>';
  else if (!p) h += '<p class="hint">📴 ' + srT('sr_offline') + '</p>';
  else {
    const period = p.from === p.to ? p.to.split('-').reverse().join('/') : p.from.split('-').reverse().join('/') + ' → ' + p.to.split('-').reverse().join('/');
    h += '<div class="sr-known"><div class="sr-known-h">🗓️ ' + faE(period) + (p.days > 1 ? ' · ' + p.days + ' ' + srT('sr_days') : '') + '</div>' +
      '<div class="sr-crew">' + (p.crew.length ? p.crew.map(c => '<span>👷 ' + faE(c.person) + (p.showHours ? ' · ' + srHm(c.minutes) : '') + '</span>').join('') : '<span>👷 –</span>') +
      (p.outside.headcount ? '<span>🧑‍🔧 +' + p.outside.headcount + '</span>' : '') + '</div>' +
      '<div class="sr-chips"><span>✅ ' + p.tasks + '</span><span>❌ ' + p.problems + '</span><span>📷 ' + p.photos + '</span><span>🎤 ' + p.voice + '</span>' +
      (p.sirs ? '<span>⚠️ SIR ' + p.sirs + '</span>' : '') + (p.scopePct !== null ? '<span>📦 ' + p.scopePct + '%</span>' : '') + '</div>' +
      (p.openItems.length ? '<div class="sr-open">📌 ' + srT('sr_open_items', { n: p.openItems.length }) + '<br><small>' + p.openItems.map(i => faE(i.text || '🎤')).join(' · ') + '</small></div>' : '') + '</div>';
  }
  // Status (completion reports only)
  if (st.kind === 'SERVICE' || st.kind === 'FINAL') {
    if (p && p.notFinished && p.notFinished.length) h += '<div class="fa-closing" role="alert">' + faIco('alarm') + '<div><span>' + srT('cl_warn', { names: p.notFinished.join(', '), h: p.graceHours }) + '</span></div></div>';
    h += '<div class="sr-q">' + srT('sr_status_q') + '</div><div class="sr-status">' + SR_STATUS.map(s => '<button type="button" class="sr-st' + (st.status === s.k ? ' on' : '') +
      '" data-st="' + s.k + '"><span>' + s.icon + '</span>' + srT('sr_s_' + s.k.toLowerCase()) + '</button>').join('') + '</div>';
    if (st.status === 'ON_HOLD') h += '<input class="g-input" id="srHold" maxlength="300" placeholder="⏸️ ' + srT('sr_hold_ph') + '" value="' + faE(st.holdReason) + '">';
  }
  // Pending items
  const wantPending = st.kind === 'PROGRESS' || ['PENDING_ITEMS', 'REVISIT', 'ON_HOLD'].indexOf(st.status) !== -1;
  if (wantPending) {
    h += '<div class="sr-q">📌 ' + srT('sr_pending') + (st.status === 'PENDING_ITEMS' ? ' <span class="car-req">*</span>' : '') + '</div>';
    h += st.pending.map((it, i) => '<div class="sr-item"><div class="sr-wait">' + SR_WAITING.map(w => '<button type="button" class="sr-w' + (it.waitingOn === w.k ? ' on' : '') +
        '" data-pi="' + i + '" data-w="' + w.k + '"><span>' + w.icon + '</span>' + srT('sr_w_' + w.k.toLowerCase()) + '</button>').join('') + '</div>' +
      '<input class="g-input" data-ptext="' + i + '" maxlength="500" placeholder="✏️ ' + srT('sr_pending_ph') + '" value="' + faE(it.text) + '">' +
      '<div class="sr-item-row"><button type="button" class="btn-secondary" data-pvoice="' + i + '">🎤 ' + (it.voice ? '✅' : srT('voice')) + '</button>' +
      '<label>' + srT('sr_expected') + ' <input type="date" data-pdate="' + i + '" value="' + faE(it.expected) + '"></label>' +
      '<button type="button" class="pg-del" data-pdel="' + i + '">🗑️</button></div></div>').join('');
    h += '<button type="button" class="fa-big fa-wide pg-add" id="srAddItem">➕<span>' + srT('sr_add_item') + '</span></button>';
  }
  h += faNoteBoxHtml('srSummary', st.summary);
  // Customer sign-off
  h += '<div class="sr-q">✍️ ' + srT('sr_customer') + '</div>';
  h += '<label class="sr-nocust"><input type="checkbox" id="srNoCust"' + (st.noCustomer ? ' checked' : '') + '> ' + srT('sr_no_customer') + '</label>';
  if (st.noCustomer) h += '<input class="g-input" id="srNoCustWhy" maxlength="200" placeholder="' + srT('sr_no_customer_ph') + '" value="' + faE(st.noCustomerReason) + '">';
  else h += '<input id="srCustName" class="g-input" autocomplete="off" value="' + faE(st.customerName) + '" placeholder="' + srT('dn_name') + '">' +
    '<input id="srCustDes" class="g-input" autocomplete="off" value="' + faE(st.designation) + '" placeholder="' + srT('dn_designation') + '">' +
    '<div class="g-sigwrap"><canvas id="srSigC" class="g-sig"></canvas><button type="button" class="btn-secondary g-sig-clear" data-clear="custSig">🧽 ' + srT('dn_clear') + '</button></div>';
  h += '<div class="sr-q">🛠️ ' + srT('sr_aitek_sign', { name: faSession ? faSession.name : '' }) + '</div>' +
    '<div class="g-sigwrap"><canvas id="srSigA" class="g-sig"></canvas><button type="button" class="btn-secondary g-sig-clear" data-clear="aitekSig">🧽 ' + srT('dn_clear') + '</button></div>';
  h += '<div class="pt-msg" id="srMsg"></div><div class="fa-modal-btns"><button class="fa-big fa-yes" id="srSend">✅<span>' + srT('send') + '</span></button>' +
    '<button class="fa-big fa-no" id="srCancel">✖️<span>' + srT('cancel') + '</span></button></div>';
  const body = st.modal.querySelector('.sr-body');
  const keep = st.modal.querySelector('.fa-modal').scrollTop;
  body.innerHTML = h;
  st.modal.querySelector('.fa-modal').scrollTop = keep;
  srBind();
}

function srSigPad(cv, key) {
  const st = srState;
  const ratio = Math.max(1, window.devicePixelRatio || 1);
  const w = cv.clientWidth || 300, hgt = cv.clientHeight || 160;
  cv.width = w * ratio; cv.height = hgt * ratio;
  const ctx = cv.getContext('2d');
  ctx.scale(ratio, ratio);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, hgt);
  ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a2a66';
  if (st[key]) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, w, hgt); img.src = st[key]; }
  let drawing = false, moved = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = (e) => { drawing = true; moved = false; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); e.preventDefault(); };
  cv.onpointermove = (e) => { if (!drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); moved = true; e.preventDefault(); };
  cv.onpointerup = cv.onpointercancel = () => { if (!drawing) return; drawing = false; if (moved) st[key] = cv.toDataURL('image/png'); };
  return () => { st[key] = ''; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, hgt); };
}

function srBind() {
  const st = srState, m = st.modal;
  const on = (sel, fn) => m.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));
  const val = (id, key) => { const i = m.querySelector('#' + id); if (i) i.oninput = () => { st[key] = i.value; }; };
  on('[data-kind]', b => { st.kind = b.dataset.kind; st.status = ''; srRender(); srLoadPrep(); });
  on('[data-st]', b => { st.status = b.dataset.st; if (st.status === 'PENDING_ITEMS' && !st.pending.length) st.pending.push(srNewItem()); srRender(); });
  on('[data-w]', b => { st.pending[+b.dataset.pi].waitingOn = b.dataset.w; srRender(); });
  m.querySelectorAll('[data-ptext]').forEach(i => i.oninput = () => { st.pending[+i.dataset.ptext].text = i.value; });
  m.querySelectorAll('[data-pdate]').forEach(i => i.onchange = () => { st.pending[+i.dataset.pdate].expected = i.value; });
  on('[data-pvoice]', async b => { const v = await faRecordVoice('voice_title', false); if (v) { st.pending[+b.dataset.pvoice].voice = v; srRender(); } });
  on('[data-pdel]', b => { st.pending.splice(+b.dataset.pdel, 1); srRender(); });
  const add = m.querySelector('#srAddItem');
  if (add) add.onclick = () => { st.pending.push(srNewItem()); srRender(); };
  val('srHold', 'holdReason'); val('srSummary', 'summary'); val('srCustName', 'customerName'); val('srCustDes', 'designation'); val('srNoCustWhy', 'noCustomerReason');
  const nc = m.querySelector('#srNoCust');
  if (nc) nc.onchange = () => { st.noCustomer = nc.checked; srRender(); };
  const clears = {};
  const cc = m.querySelector('#srSigC'); if (cc) clears.custSig = srSigPad(cc, 'custSig');
  const ca = m.querySelector('#srSigA'); if (ca) clears.aitekSig = srSigPad(ca, 'aitekSig');
  on('[data-clear]', b => clears[b.dataset.clear] && clears[b.dataset.clear]());
  m.querySelector('#srCancel').onclick = () => { faCloseModal(m); srState = null; };
  m.querySelector('#srSend').onclick = srSend;
}

function srNewItem() { return { waitingOn: '', text: '', voice: null, expected: '' }; }

function srMsg(k) { const el = srState.modal.querySelector('#srMsg'); if (el) { el.textContent = k ? '⚠️ ' + faT(k) : ''; el.style.display = k ? '' : 'none'; } return false; }

async function srSend() {
  const st = srState;
  const completion = st.kind === 'SERVICE' || st.kind === 'FINAL';
  if (completion && !st.status) return srMsg('sr_need_status');
  if (st.status === 'ON_HOLD' && !st.holdReason.trim()) return srMsg('sr_need_hold');
  const items = st.pending.filter(i => i.waitingOn || i.text.trim() || i.voice);
  if (items.some(i => !i.waitingOn)) return srMsg('sr_need_waiting');
  if (items.some(i => !i.text.trim() && !i.voice)) return srMsg('sr_need_pending_text');
  if (st.status === 'PENDING_ITEMS' && !items.length) return srMsg('sr_need_pending');
  if (st.noCustomer && !st.noCustomerReason.trim()) return srMsg('sr_need_no_customer');
  if (!st.noCustomer && (!st.customerName.trim() || !st.designation.trim())) return srMsg('dn_need_customer');
  if (!st.noCustomer && !st.custSig) return srMsg('dn_need_sign');
  if (!st.aitekSig) return srMsg('sr_need_aitek_sign');
  srMsg('');
  const btn = st.modal.querySelector('#srSend');
  btn.disabled = true;
  const gps = await faGps(4000);
  const payload = {
    type: 'REPORT', projectId: st.projectId, kind: st.kind, status: completion ? st.status : '', holdReason: st.holdReason.trim(),
    pending: items.map(i => ({ waitingOn: i.waitingOn, text: i.text.trim(), expected: i.expected, voice: i.voice || null })),
    summary: st.summary.trim(), customerName: st.noCustomer ? '' : st.customerName.trim(), designation: st.noCustomer ? '' : st.designation.trim(),
    customerSignature: st.noCustomer ? '' : st.custSig, noCustomerReason: st.noCustomer ? st.noCustomerReason.trim() : '', aitekSignature: st.aitekSig,
    lat: gps.lat === undefined ? '' : gps.lat, lng: gps.lng === undefined ? '' : gps.lng
  };
  faCloseModal(st.modal);
  srState = null;
  await faEnqueue(payload, 'fa_sr_save');
  faToast('📋 ' + faT('sr_sent'), 'ok');
  setTimeout(srLoadMine, 6000);
}

// ---------------- My reports (Today, under the leave list) ----------------
async function srLoadMine() {
  if (!faSession || faEveryone() || !navigator.onLine) return srRenderMine();
  try { const r = await callAPI('fa_sr_mine'); if (r && r.success) srMine = r.reports; } catch (e) { /* keep */ }
  srRenderMine();
}

function srRenderMine() {
  const el = document.getElementById('faSrList');
  if (!el) return;
  const list = (srMine || []).slice(0, 5);
  el.innerHTML = list.length ? '<div class="sr-mine-h">📋 ' + srT('sr_mine') + '</div>' + list.map(r => '<div class="sr-mine">' + SR_KIND_ICON[r.kind] + ' <b>' + faE(r.srNo) + '</b> · ' +
    faE(r.projectId) + ' · ' + faE(r.to.split('-').reverse().slice(0, 2).join('/')) + (r.status ? ' · ' + srT('sr_s_' + r.status.toLowerCase()) : '') +
    '<button type="button" class="btn-secondary sr-share" data-sr="' + faE(r.srNo) + '">📤 ' + srT('dn_share') + '</button></div>').join('') : '';
  el.querySelectorAll('[data-sr]').forEach(b => b.onclick = () => srShare(b.dataset.sr, ''));
}

// Customer copy -> phone share sheet (WhatsApp / e-mail); admin internal copy -> download.
async function srShare(srNo, which) {
  if (!navigator.onLine) { faToast('📴 ' + faT('offline'), 'warn'); return; }
  faToast('⏳ ' + srNo, 'ok');
  let r;
  try { r = await callAPI('fa_sr_pdf', { body: { srNo: srNo, which: which } }); } catch (e) { faToast('📴 ' + faT('offline'), 'warn'); return; }
  if (!r || !r.success) { faToast('❌ ' + ((r && r.error) || 'Error'), 'warn'); return; }
  const bin = atob(r.base64), arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  const file = new File([arr], r.name, { type: 'application/pdf' });
  if (which !== 'internal' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: r.name }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = r.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
